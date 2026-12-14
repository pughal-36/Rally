import { toAppError } from './errors';
import * as mock from './mock';
import * as real from './real';
import { USE_MOCKS } from './config';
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

export * from './types';
export { AppError } from './errors';

async function dispatch<T>(
  mockCall: () => Promise<T>,
  realCall: () => Promise<T>
): Promise<T> {
  try {
    return await (USE_MOCKS ? mockCall() : realCall());
  } catch (error) {
    throw toAppError(error);
  }
}

export function registerStudent(input: RegisterInput): Promise<Student> {
  return dispatch(
    () => mock.registerStudent(input),
    () => real.registerStudent(input)
  );
}

export function signIn(email: string, password: string): Promise<Student> {
  return dispatch(
    () => mock.signIn(email, password),
    () => real.signIn(email, password)
  );
}

export function signOut(): Promise<void> {
  return dispatch(() => mock.signOut(), () => real.signOut());
}

export function getSession(): Promise<Student | null> {
  return dispatch(() => mock.getSession(), () => real.getSession());
}

export function updateProfile(patch: ProfilePatch): Promise<Student> {
  return dispatch(
    () => mock.updateProfile(patch),
    () => real.updateProfile(patch)
  );
}

export function listEvents(
  options?: ListEventsOptions
): Promise<EventItem[]> {
  return dispatch(
    () => mock.listEvents(options),
    () => real.listEvents(options)
  );
}

export function getEvent(id: string): Promise<EventItem> {
  return dispatch(() => mock.getEvent(id), () => real.getEvent(id));
}

export function listMyCoupons(): Promise<Coupon[]> {
  return dispatch(() => mock.listMyCoupons(), () => real.listMyCoupons());
}

export function getCoupon(id: string): Promise<Coupon> {
  return dispatch(() => mock.getCoupon(id), () => real.getCoupon(id));
}

export function listOffersForEvent(eventId: string): Promise<Offer[]> {
  return dispatch(
    () => mock.listOffersForEvent(eventId),
    () => real.listOffersForEvent(eventId)
  );
}

export function declareWinners(
  eventId: string,
  offerId: string,
  winners: WinnerInput[]
): Promise<DeclareWinnersResult> {
  return dispatch(
    () => mock.declareWinners(eventId, offerId, winners),
    () => real.declareWinners(eventId, offerId, winners)
  );
}

export function redeemCoupon(code: string): Promise<RedeemResult> {
  return dispatch(
    () => mock.redeemCoupon(code),
    () => real.redeemCoupon(code)
  );
}

export function getNotificationPrefs(): Promise<NotificationPrefs> {
  return dispatch(
    () => mock.getNotificationPrefs(),
    () => real.getNotificationPrefs()
  );
}

export async function saveNotificationPrefs(
  prefs: NotificationPrefs
): Promise<NotificationPrefs> {
  const savedPrefs = await dispatch(
    () => mock.saveNotificationPrefs(prefs),
    () => real.saveNotificationPrefs(prefs)
  );
  await syncReminders();
  return savedPrefs;
}

export async function syncReminders(): Promise<{ scheduled: number }> {
  try {
    const scheduler = await import('../features/notifications/scheduler');
    return await scheduler.syncReminders();
  } catch (error) {
    throw toAppError(error);
  }
}
