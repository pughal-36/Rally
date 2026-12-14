export const CLOSING_SOON_WINDOW_MS = 48 * 60 * 60 * 1000;

/**
 * Returns true when an event's registration deadline has already passed.
 */
export function isRegistrationClosed(
  registrationDeadline: string,
  now: number = Date.now()
): boolean {
  const deadlineMs = new Date(registrationDeadline).getTime();
  if (Number.isNaN(deadlineMs)) {
    return false;
  }
  return deadlineMs <= now;
}

/**
 * Returns true when registration is still open and closes within the next 48 hours.
 */
export function isClosingSoon(
  registrationDeadline: string,
  now: number = Date.now()
): boolean {
  const deadlineMs = new Date(registrationDeadline).getTime();
  if (Number.isNaN(deadlineMs)) {
    return false;
  }
  const remainingMs = deadlineMs - now;
  return remainingMs > 0 && remainingMs <= CLOSING_SOON_WINDOW_MS;
}

/**
 * Formats an ISO timestamp into a compact student-friendly date and time string.
 */
export function formatEventDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Date TBA';
  }
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Formats a short, readable label showing how much time remains before registration closes.
 */
export function formatDeadlineLabel(
  registrationDeadline: string,
  now: number = Date.now()
): string {
  const deadlineMs = new Date(registrationDeadline).getTime();
  if (Number.isNaN(deadlineMs)) {
    return 'Deadline TBA';
  }

  const remainingMs = deadlineMs - now;
  if (remainingMs <= 0) {
    return 'Registration closed';
  }

  const totalMinutes = Math.floor(remainingMs / (60 * 1000));
  const totalHours = Math.floor(remainingMs / (60 * 60 * 1000));
  const totalDays = Math.floor(remainingMs / (24 * 60 * 60 * 1000));

  if (totalHours < 1) {
    const mins = Math.max(1, totalMinutes);
    return `Closes in ${mins}m`;
  }
  if (totalHours < 48) {
    return `Closes in ${totalHours}h`;
  }
  return `Closes in ${totalDays}d`;
}

/**
 * Maps `AppError.code` values from `data-contract.md` to friendly messages.
 * Never exposes raw backend or exception strings to the user.
 */
export function getFriendlyEventsErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : 'UNKNOWN';

  switch (code) {
    case 'NETWORK':
      return 'Unable to connect right now. Check your internet connection and try again.';
    case 'EXPIRED':
      return 'Your session has expired. Please sign in again.';
    default:
      return 'We could not load campus events right now. Please try again.';
  }
}
