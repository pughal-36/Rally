import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

import { AppError } from './errors';
import type {
  Coupon,
  DeclareWinnersResult,
  EventItem,
  ListEventsOptions,
  NotificationPrefs,
  Offer,
  ProfilePatch,
  RedeemResult,
  RegisterInput,
  Slot,
  Student,
  WinnerInput,
} from './types';
import { MOCK_EVENTS, mockListEvents } from '../mocks/events';
import {
  normalizeNotificationPrefs,
  parseNotificationPrefs,
} from './notifications';

type MockAccount = {
  student: Student;
  passwordDigest: string;
};

type MockWinner = {
  eventId: string;
  studentId: string;
};

const ACCOUNTS_KEY = 'rally.mock.accounts.v1';
const SESSION_KEY = 'rally.mock.session.v1';
const WINNERS_KEY = 'rally.mock.winners.v1';
const PREFS_PREFIX = 'rally.mock.notification-prefs.v1.';
const COUPONS_PREFIX = 'rally.mock.coupons.v1.';
const DEFAULT_SLOTS: Slot[] = ['morning', 'afternoon', 'evening', 'night'];
const MOCK_OFFER: Offer = {
  id: 'offer-demo-coffee',
  eventId: 'evt-hack-campus',
  title: 'Free Coffee Combo',
  description: 'Valid at the campus cafe on any weekday.',
  partnerName: 'Campus Cafe',
  discountText: '100% off combo',
  validUntil: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
};

function isStudent(value: unknown): value is Student {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === 'string' &&
    typeof row.rollNo === 'string' &&
    typeof row.fullName === 'string' &&
    typeof row.email === 'string' &&
    typeof row.department === 'string' &&
    typeof row.year === 'number' &&
    (row.college === null || typeof row.college === 'string') &&
    (row.role === 'student' || row.role === 'admin')
  );
}

function isMockAccount(value: unknown): value is MockAccount {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const row = value as Record<string, unknown>;
  return (
    isStudent(row.student) && typeof row.passwordDigest === 'string'
  );
}

function isMockWinner(value: unknown): value is MockWinner {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const row = value as Record<string, unknown>;
  return typeof row.eventId === 'string' && typeof row.studentId === 'string';
}

function isCoupon(value: unknown): value is Coupon {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const row = value as Record<string, unknown>;
  if (
    typeof row.id !== 'string' ||
    typeof row.code !== 'string' ||
    (row.status !== 'issued' &&
      row.status !== 'redeemed' &&
      row.status !== 'expired') ||
    typeof row.issuedAt !== 'string' ||
    !(row.redeemedAt === null || typeof row.redeemedAt === 'string') ||
    typeof row.eventTitle !== 'string' ||
    typeof row.offer !== 'object' ||
    row.offer === null
  ) {
    return false;
  }
  const offer = row.offer as Record<string, unknown>;
  return (
    typeof offer.id === 'string' &&
    typeof offer.eventId === 'string' &&
    typeof offer.title === 'string' &&
    typeof offer.description === 'string' &&
    typeof offer.partnerName === 'string' &&
    typeof offer.discountText === 'string' &&
    typeof offer.validUntil === 'string' &&
    Number.isFinite(Date.parse(offer.validUntil))
  );
}

async function readAccounts(): Promise<MockAccount[]> {
  const raw = await AsyncStorage.getItem(ACCOUNTS_KEY);
  if (!raw) {
    return [];
  }

  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new AppError('UNKNOWN', 'Saved demo accounts could not be read.');
  }
  if (!parsed.every(isMockAccount)) {
    throw new AppError('UNKNOWN', 'Saved demo accounts could not be read.');
  }
  return parsed;
}

async function writeAccounts(accounts: MockAccount[]): Promise<void> {
  await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

async function readCurrentStudent(): Promise<Student | null> {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  if (!raw) {
    return null;
  }
  const student: unknown = JSON.parse(raw);
  if (!isStudent(student)) {
    throw new AppError('UNKNOWN', 'Saved demo session could not be read.');
  }
  return student;
}

async function requireCurrentStudent(): Promise<Student> {
  const student = await readCurrentStudent();
  if (!student) {
    throw new AppError('INVALID_CREDENTIALS');
  }
  return student;
}

async function requireAdmin(): Promise<Student> {
  const student = await requireCurrentStudent();
  if (student.role !== 'admin') {
    throw new AppError('NOT_ADMIN');
  }
  return student;
}

async function hashPassword(email: string, password: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${email.toLowerCase()}\u0000${password}`
  );
}

async function readCoupons(studentId: string): Promise<Coupon[]> {
  const raw = await AsyncStorage.getItem(`${COUPONS_PREFIX}${studentId}`);
  if (!raw) {
    return [];
  }
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new AppError('UNKNOWN', 'Saved demo coupons could not be read.');
  }
  if (!parsed.every(isCoupon)) {
    throw new AppError('UNKNOWN', 'Saved demo coupons could not be read.');
  }
  return parsed;
}

async function writeCoupons(
  studentId: string,
  coupons: Coupon[]
): Promise<void> {
  await AsyncStorage.setItem(
    `${COUPONS_PREFIX}${studentId}`,
    JSON.stringify(coupons)
  );
}

function effectiveCoupon(coupon: Coupon): Coupon {
  if (
    coupon.status === 'issued' &&
    Date.parse(coupon.offer.validUntil) <= Date.now()
  ) {
    return { ...coupon, status: 'expired' };
  }
  return coupon;
}

function newDemoCoupon(studentId: string, eventTitle: string): Coupon {
  return {
    id: `demo-coupon-${studentId}`,
    code: `RALLY-${studentId.slice(0, 8).toUpperCase()}`,
    status: 'issued',
    issuedAt: new Date().toISOString(),
    redeemedAt: null,
    offer: {
      ...MOCK_OFFER,
      validUntil: new Date(
        Date.now() + 60 * 24 * 60 * 60 * 1000
      ).toISOString(),
    },
    eventTitle,
  };
}

export async function registerStudent(input: RegisterInput): Promise<Student> {
  const email = input.email.trim().toLowerCase();
  const rollNo = input.rollNo.trim().toUpperCase();
  const accounts = await readAccounts();
  if (
    accounts.some(
      ({ student }) =>
        student.email.toLowerCase() === email || student.rollNo === rollNo
    )
  ) {
    throw new AppError('ALREADY_REGISTERED');
  }

  const student: Student = {
    id: Crypto.randomUUID(),
    rollNo,
    fullName: input.fullName.trim(),
    email,
    department: input.department.trim(),
    year: input.year,
    college: input.college?.trim() || null,
    role: 'student',
  };
  const passwordDigest = await hashPassword(email, input.password);
  await writeAccounts([...accounts, { student, passwordDigest }]);
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(student));

  const event = MOCK_EVENTS.find(({ id }) => id === MOCK_OFFER.eventId);
  if (event) {
    await writeCoupons(student.id, [newDemoCoupon(student.id, event.title)]);
  }

  return student;
}

export async function signIn(
  emailInput: string,
  password: string
): Promise<Student> {
  const email = emailInput.trim().toLowerCase();
  const accounts = await readAccounts();
  const account = accounts.find(
    ({ student }) => student.email.toLowerCase() === email
  );
  if (!account || (await hashPassword(email, password)) !== account.passwordDigest) {
    throw new AppError('INVALID_CREDENTIALS');
  }
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(account.student));
  return account.student;
}

export async function signOut(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_KEY);
}

export async function getSession(): Promise<Student | null> {
  return readCurrentStudent();
}

export async function updateProfile(patch: ProfilePatch): Promise<Student> {
  const student = await requireCurrentStudent();
  const updated: Student = {
    ...student,
    ...patch,
    fullName: patch.fullName?.trim() ?? student.fullName,
    department: patch.department?.trim() ?? student.department,
    college:
      patch.college === undefined ? student.college : patch.college?.trim() || null,
  };
  const accounts = await readAccounts();
  const accountIndex = accounts.findIndex(
    ({ student: accountStudent }) => accountStudent.id === student.id
  );
  if (accountIndex < 0) {
    throw new AppError('INVALID_CREDENTIALS');
  }
  accounts[accountIndex] = { ...accounts[accountIndex], student: updated };
  await writeAccounts(accounts);
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(updated));
  return updated;
}

export async function listEvents(
  options?: ListEventsOptions
): Promise<EventItem[]> {
  return mockListEvents(options);
}

export async function getEvent(id: string): Promise<EventItem> {
  const event = MOCK_EVENTS.find((item) => item.id === id);
  if (!event) {
    throw new AppError('UNKNOWN', 'We could not find that event.');
  }
  return event;
}

export async function listMyCoupons(): Promise<Coupon[]> {
  const student = await requireCurrentStudent();
  return (await readCoupons(student.id)).map(effectiveCoupon);
}

export async function getCoupon(id: string): Promise<Coupon> {
  const student = await requireCurrentStudent();
  const coupon = (await readCoupons(student.id)).find((item) => item.id === id);
  if (!coupon) {
    throw new AppError('COUPON_NOT_FOUND');
  }
  return effectiveCoupon(coupon);
}

export async function listOffersForEvent(eventId: string): Promise<Offer[]> {
  await requireAdmin();
  return eventId === MOCK_OFFER.eventId ? [{ ...MOCK_OFFER }] : [];
}

export async function declareWinners(
  eventId: string,
  offerId: string,
  winners: WinnerInput[]
): Promise<DeclareWinnersResult> {
  await requireAdmin();
  const event = MOCK_EVENTS.find(({ id }) => id === eventId);
  if (!event || offerId !== MOCK_OFFER.id || MOCK_OFFER.eventId !== eventId) {
    throw new AppError('UNKNOWN', 'That demo offer is not available for this event.');
  }
  const accounts = await readAccounts();
  const storedWinnersRaw = await AsyncStorage.getItem(WINNERS_KEY);
  const storedWinners: unknown = storedWinnersRaw
    ? JSON.parse(storedWinnersRaw)
    : [];
  if (!Array.isArray(storedWinners)) {
    throw new AppError('UNKNOWN', 'Saved demo winners could not be read.');
  }
  if (
    !storedWinners.every(
      (row) =>
        typeof row === 'object' &&
        row !== null &&
        'eventId' in row &&
        typeof row.eventId === 'string' &&
        'studentId' in row &&
        typeof row.studentId === 'string'
    )
  ) {
    throw new AppError('UNKNOWN', 'Saved demo winners could not be read.');
  }
  const knownWinners = storedWinners.filter(isMockWinner);
  const unknownRollNos: string[] = [];
  let issued = 0;

  for (const winner of winners) {
    const rollNo = winner.rollNo.trim().toUpperCase();
    const account = accounts.find(
      ({ student }) => student.rollNo === rollNo
    );
    if (!account) {
      unknownRollNos.push(winner.rollNo);
      continue;
    }

    const alreadyDeclared = knownWinners.some(
      (row) => row.eventId === eventId && row.studentId === account.student.id
    );
    if (alreadyDeclared) {
      continue;
    }

    const coupons = await readCoupons(account.student.id);
    coupons.push({
      ...newDemoCoupon(account.student.id, event.title),
      id: `winner-${eventId}-${account.student.id}`,
      code: `WIN-${Crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      offer: { ...MOCK_OFFER, id: offerId },
    });
    await writeCoupons(account.student.id, coupons);
    knownWinners.push({ eventId, studentId: account.student.id });
    issued += 1;
  }

  await AsyncStorage.setItem(WINNERS_KEY, JSON.stringify(knownWinners));
  return { issued, unknownRollNos };
}

export async function redeemCoupon(code: string): Promise<RedeemResult> {
  await requireAdmin();
  const accounts = await readAccounts();
  const normalizedCode = code.trim().toUpperCase();

  for (const { student } of accounts) {
    const coupons = await readCoupons(student.id);
    const index = coupons.findIndex(
      (coupon) => coupon.code.toUpperCase() === normalizedCode
    );
    if (index < 0) {
      continue;
    }

    const coupon = effectiveCoupon(coupons[index]);
    if (coupon.status === 'redeemed') {
      throw new AppError('ALREADY_REDEEMED');
    }
    if (coupon.status === 'expired') {
      throw new AppError('EXPIRED');
    }

    coupons[index] = {
      ...coupon,
      status: 'redeemed',
      redeemedAt: new Date().toISOString(),
    };
    await writeCoupons(student.id, coupons);
    return {
      code: coupon.code,
      studentName: student.fullName,
      rollNo: student.rollNo,
      offerTitle: coupon.offer.title,
      partnerName: coupon.offer.partnerName,
    };
  }

  throw new AppError('COUPON_NOT_FOUND');
}

export async function getNotificationPrefs(): Promise<NotificationPrefs> {
  const student = await requireCurrentStudent();
  const raw = await AsyncStorage.getItem(`${PREFS_PREFIX}${student.id}`);
  if (!raw) {
    return { enabled: true, slots: [...DEFAULT_SLOTS] };
  }
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null || !('enabled' in parsed) || !('slots' in parsed)) {
    throw new AppError('UNKNOWN', 'Saved demo notification settings could not be read.');
  };
  return parseNotificationPrefs(parsed.enabled, parsed.slots);
}

export async function saveNotificationPrefs(
  prefs: NotificationPrefs
): Promise<NotificationPrefs> {
  const student = await requireCurrentStudent();
  const normalized = normalizeNotificationPrefs(prefs);
  await AsyncStorage.setItem(
    `${PREFS_PREFIX}${student.id}`,
    JSON.stringify(normalized)
  );
  return normalized;
}
