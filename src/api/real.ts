import { AppError, toAppError } from './errors';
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
  Student,
  WinnerInput,
} from './types';
import { getSupabaseClient } from '../lib/supabase';
import {
  normalizeNotificationPrefs,
  parseNotificationPrefs,
} from './notifications';

type RecordValue = Record<string, unknown>;

const PROFILE_COLUMNS =
  'id,roll_no,full_name,email,department,year,college,role';
const COUPON_SELECT =
  'id,code,status,issued_at,redeemed_at,offer:offers!inner(id,event_id,title,description,partner_name,discount_text,valid_until,event:events!inner(title))';

function isRecord(value: unknown): value is RecordValue {
  return typeof value === 'object' && value !== null;
}

function requiredString(row: RecordValue, key: string): string {
  const value = row[key];
  if (typeof value !== 'string') {
    throw new AppError('UNKNOWN');
  }
  return value;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function mapStudent(row: RecordValue): Student {
  if (
    typeof row.year !== 'number' ||
    (row.college !== null && typeof row.college !== 'string') ||
    (row.role !== 'student' && row.role !== 'admin')
  ) {
    throw new AppError('UNKNOWN');
  }
  return {
    id: requiredString(row, 'id'),
    rollNo: requiredString(row, 'roll_no'),
    fullName: requiredString(row, 'full_name'),
    email: requiredString(row, 'email'),
    department: requiredString(row, 'department'),
    year: row.year,
    college: row.college,
    role: row.role,
  };
}

function mapEvent(row: RecordValue): EventItem {
  if (row.banner_url !== null && typeof row.banner_url !== 'string') {
    throw new AppError('UNKNOWN');
  }
  return {
    id: requiredString(row, 'id'),
    title: requiredString(row, 'title'),
    description: requiredString(row, 'description'),
    category: requiredString(row, 'category'),
    venue: requiredString(row, 'venue'),
    startsAt: requiredString(row, 'starts_at'),
    registrationDeadline: requiredString(row, 'registration_deadline'),
    registrationUrl: requiredString(row, 'registration_url'),
    bannerUrl: typeof row.banner_url === 'string' ? row.banner_url : null,
  };
}

function mapOffer(row: RecordValue): Offer {
  return {
    id: requiredString(row, 'id'),
    eventId: requiredString(row, 'event_id'),
    title: requiredString(row, 'title'),
    description: requiredString(row, 'description'),
    partnerName: requiredString(row, 'partner_name'),
    discountText: requiredString(row, 'discount_text'),
    validUntil: requiredString(row, 'valid_until'),
  };
}

function mapCoupon(row: RecordValue): Coupon {
  if (
    row.status !== 'issued' &&
    row.status !== 'redeemed' &&
    row.status !== 'expired'
  ) {
    throw new AppError('UNKNOWN');
  }
  const offerRow = isRecord(row.offer) ? row.offer : null;
  const eventRow =
    offerRow && isRecord(offerRow.event) ? offerRow.event : null;
  if (!offerRow || !eventRow) {
    throw new AppError('UNKNOWN');
  }
  if (row.redeemed_at !== null && typeof row.redeemed_at !== 'string') {
    throw new AppError('UNKNOWN');
  }
  const offer = mapOffer(offerRow);
  const status = row.status;
  const expired =
    status === 'issued' &&
    Number.isFinite(Date.parse(offer.validUntil)) &&
    Date.parse(offer.validUntil) <= Date.now();

  return {
    id: requiredString(row, 'id'),
    code: requiredString(row, 'code'),
    status: expired
      ? 'expired'
      : status === 'redeemed' || status === 'expired'
        ? status
        : 'issued',
    issuedAt: requiredString(row, 'issued_at'),
    redeemedAt: row.redeemed_at,
    offer,
    eventTitle: requiredString(eventRow, 'title'),
  };
}

function mapPrefs(row: RecordValue): NotificationPrefs {
  return parseNotificationPrefs(row.notif_enabled, row.notif_slots);
}

async function getCurrentUserId(): Promise<string> {
  const { data, error } = await getSupabaseClient().auth.getUser();
  if (error) {
    throw toAppError(error, 'INVALID_CREDENTIALS');
  }
  if (!data.user) {
    throw new AppError('INVALID_CREDENTIALS');
  }
  return data.user.id;
}

async function getProfile(userId: string): Promise<Student> {
  const { data, error } = await getSupabaseClient()
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .single();
  if (error) {
    throw toAppError(error);
  }
  if (!isRecord(data)) {
    throw new AppError('UNKNOWN');
  }
  return mapStudent(data);
}

async function requireAdmin(): Promise<void> {
  const userId = await getCurrentUserId();
  const { data, error } = await getSupabaseClient()
    .from('profiles')
    .select('role')
    .eq('id', userId)
    .single();
  if (error) {
    throw toAppError(error);
  }
  if (!isRecord(data) || data.role !== 'admin') {
    throw new AppError('NOT_ADMIN');
  }
}

export async function registerStudent(input: RegisterInput): Promise<Student> {
  try {
    const { data, error } = await getSupabaseClient().auth.signUp({
      email: input.email.trim().toLowerCase(),
      password: input.password,
      options: {
        data: {
          full_name: input.fullName.trim(),
          roll_no: input.rollNo.trim().toUpperCase(),
          department: input.department.trim(),
          year: input.year,
          college: input.college?.trim() || null,
        },
      },
    });
    if (error) {
      throw toAppError(error);
    }
    if (!data.user) {
      throw new AppError('UNKNOWN');
    }
    if (!data.session) {
      throw new AppError(
        'UNKNOWN',
        'Your account was created, but email confirmation is still enabled. Ask the project owner to turn it off, then sign in.'
      );
    }
    return await getProfile(data.user.id);
  } catch (error) {
    throw toAppError(error);
  }
}

export async function signIn(
  email: string,
  password: string
): Promise<Student> {
  try {
    const { data, error } = await getSupabaseClient().auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) {
      throw toAppError(error, 'INVALID_CREDENTIALS');
    }
    return await getProfile(data.user.id);
  } catch (error) {
    throw toAppError(error, 'INVALID_CREDENTIALS');
  }
}

export async function signOut(): Promise<void> {
  try {
    const { error } = await getSupabaseClient().auth.signOut();
    if (error) {
      throw toAppError(error);
    }
  } catch (error) {
    throw toAppError(error);
  }
}

export async function getSession(): Promise<Student | null> {
  try {
    const { data, error } = await getSupabaseClient().auth.getSession();
    if (error) {
      throw toAppError(error);
    }
    if (!data.session) {
      return null;
    }
    return await getProfile(data.session.user.id);
  } catch (error) {
    throw toAppError(error);
  }
}

export async function updateProfile(patch: ProfilePatch): Promise<Student> {
  try {
    const userId = await getCurrentUserId();
    const updates: RecordValue = {};
    if (patch.fullName !== undefined) {
      updates.full_name = patch.fullName.trim();
    }
    if (patch.department !== undefined) {
      updates.department = patch.department.trim();
    }
    if (patch.year !== undefined) {
      updates.year = patch.year;
    }
    if (patch.college !== undefined) {
      updates.college = patch.college?.trim() || null;
    }
    if (Object.keys(updates).length === 0) {
      return await getProfile(userId);
    }

    const { data, error } = await getSupabaseClient()
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select(PROFILE_COLUMNS)
      .single();
    if (error) {
      throw toAppError(error);
    }
    if (!isRecord(data)) {
      throw new AppError('UNKNOWN');
    }
    return mapStudent(data);
  } catch (error) {
    throw toAppError(error);
  }
}

export async function listEvents(
  options?: ListEventsOptions
): Promise<EventItem[]> {
  try {
    const { data, error } = await getSupabaseClient()
      .from('events')
      .select(
        'id,title,description,category,venue,starts_at,registration_deadline,registration_url,banner_url'
      )
      .order('starts_at', { ascending: true });
    if (error) {
      throw toAppError(error);
    }
    const category = options?.category?.trim().toLowerCase();
    const query = options?.query?.trim().toLowerCase();
    return (data ?? [])
      .map((row: RecordValue) => mapEvent(row))
      .filter((event: EventItem) => {
        if (category && event.category.toLowerCase() !== category) {
          return false;
        }
        if (!query) {
          return true;
        }
        const searchable =
          `${event.title} ${event.description} ${event.venue} ${event.category}`.toLowerCase();
        return searchable.includes(query);
      });
  } catch (error) {
    throw toAppError(error);
  }
}

export async function getEvent(id: string): Promise<EventItem> {
  try {
    const { data, error } = await getSupabaseClient()
      .from('events')
      .select(
        'id,title,description,category,venue,starts_at,registration_deadline,registration_url,banner_url'
      )
      .eq('id', id)
      .maybeSingle();
    if (error) {
      throw toAppError(error);
    }
    if (!isRecord(data)) {
      throw new AppError('UNKNOWN', 'We could not find that event.');
    }
    return mapEvent(data);
  } catch (error) {
    throw toAppError(error);
  }
}

export async function listMyCoupons(): Promise<Coupon[]> {
  try {
    const userId = await getCurrentUserId();
    const { data, error } = await getSupabaseClient()
      .from('coupons')
      .select(COUPON_SELECT)
      .eq('student_id', userId)
      .order('issued_at', { ascending: false });
    if (error) {
      throw toAppError(error);
    }
    return (data ?? []).map((row: RecordValue) => mapCoupon(row));
  } catch (error) {
    throw toAppError(error);
  }
}

export async function getCoupon(id: string): Promise<Coupon> {
  try {
    const userId = await getCurrentUserId();
    const { data, error } = await getSupabaseClient()
      .from('coupons')
      .select(COUPON_SELECT)
      .eq('id', id)
      .eq('student_id', userId)
      .maybeSingle();
    if (error) {
      throw toAppError(error);
    }
    if (!isRecord(data)) {
      throw new AppError('COUPON_NOT_FOUND');
    }
    return mapCoupon(data);
  } catch (error) {
    throw toAppError(error);
  }
}

export async function listOffersForEvent(eventId: string): Promise<Offer[]> {
  try {
    await requireAdmin();
    const { data, error } = await getSupabaseClient()
      .from('offers')
      .select('id,event_id,title,description,partner_name,discount_text,valid_until')
      .eq('event_id', eventId)
      .order('valid_until', { ascending: true });
    if (error) {
      throw toAppError(error);
    }
    return (data ?? []).map((row: RecordValue) => mapOffer(row));
  } catch (error) {
    throw toAppError(error);
  }
}

export async function declareWinners(
  eventId: string,
  offerId: string,
  winners: WinnerInput[]
): Promise<DeclareWinnersResult> {
  try {
    const { data, error } = await getSupabaseClient().rpc('declare_winners', {
      p_event_id: eventId,
      p_offer_id: offerId,
      p_winners: winners.map(({ rollNo, position }) => ({
        rollNo: rollNo.trim().toUpperCase(),
        position,
      })),
    });
    if (error) {
      throw toAppError(error);
    }
    if (!isRecord(data)) {
      throw new AppError('UNKNOWN');
    }
    if (
      typeof data.issued !== 'number' ||
      !isStringArray(data.unknownRollNos)
    ) {
      throw new AppError('UNKNOWN');
    }
    return {
      issued: data.issued,
      unknownRollNos: data.unknownRollNos,
    };
  } catch (error) {
    throw toAppError(error);
  }
}

export async function redeemCoupon(code: string): Promise<RedeemResult> {
  try {
    const { data, error } = await getSupabaseClient().rpc('redeem_coupon', {
      p_code: code.trim().toUpperCase(),
    });
    if (error) {
      throw toAppError(error);
    }
    if (!isRecord(data)) {
      throw new AppError('UNKNOWN');
    }
    return {
      code: requiredString(data, 'code'),
      studentName: requiredString(data, 'studentName'),
      rollNo: requiredString(data, 'rollNo'),
      offerTitle: requiredString(data, 'offerTitle'),
      partnerName: requiredString(data, 'partnerName'),
    };
  } catch (error) {
    throw toAppError(error);
  }
}

export async function getNotificationPrefs(): Promise<NotificationPrefs> {
  try {
    const userId = await getCurrentUserId();
    const { data, error } = await getSupabaseClient()
      .from('profiles')
      .select('notif_enabled,notif_slots')
      .eq('id', userId)
      .single();
    if (error) {
      throw toAppError(error);
    }
    if (!isRecord(data)) {
      throw new AppError('UNKNOWN');
    }
    return mapPrefs(data);
  } catch (error) {
    throw toAppError(error);
  }
}

export async function saveNotificationPrefs(
  prefs: NotificationPrefs
): Promise<NotificationPrefs> {
  try {
    const normalized = normalizeNotificationPrefs(prefs);
    const userId = await getCurrentUserId();
    const { data, error } = await getSupabaseClient()
      .from('profiles')
      .update({
        notif_enabled: normalized.enabled,
        notif_slots: normalized.slots,
      })
      .eq('id', userId)
      .select('notif_enabled,notif_slots')
      .single();
    if (error) {
      throw toAppError(error);
    }
    if (!isRecord(data)) {
      throw new AppError('UNKNOWN');
    }
    return mapPrefs(data);
  } catch (error) {
    throw toAppError(error);
  }
}
