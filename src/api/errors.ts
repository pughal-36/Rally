export type AppErrorCode =
  | 'ALREADY_REGISTERED'
  | 'INVALID_CREDENTIALS'
  | 'NOT_ADMIN'
  | 'UNKNOWN_ROLL_NO'
  | 'COUPON_NOT_FOUND'
  | 'ALREADY_REDEEMED'
  | 'EXPIRED'
  | 'NETWORK'
  | 'UNKNOWN';

const FRIENDLY_MESSAGES: Record<AppErrorCode, string> = {
  ALREADY_REGISTERED:
    'This roll number or email is already registered. Try logging in.',
  INVALID_CREDENTIALS: 'That email and password do not match. Please try again.',
  NOT_ADMIN: 'You do not have permission to do that.',
  UNKNOWN_ROLL_NO: 'One or more roll numbers could not be found.',
  COUPON_NOT_FOUND: 'We could not find that coupon. Check the code and try again.',
  ALREADY_REDEEMED: 'This coupon has already been redeemed.',
  EXPIRED: 'This coupon has expired.',
  NETWORK: 'Unable to connect right now. Check your internet connection and try again.',
  UNKNOWN: 'Something went wrong. Please try again.',
};

export class AppError extends Error {
  readonly code: AppErrorCode;

  constructor(code: AppErrorCode, message: string = FRIENDLY_MESSAGES[code]) {
    super(message);
    this.name = 'AppError';
    this.code = code;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

function getErrorText(error: unknown): string {
  if (typeof error === 'string') {
    return error;
  }
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = error.message;
    return typeof message === 'string' ? message : '';
  }
  return '';
}

export function toAppError(
  error: unknown,
  fallbackCode: AppErrorCode = 'UNKNOWN'
): AppError {
  if (isAppError(error)) {
    return error;
  }

  const text = getErrorText(error).toUpperCase();
  if (text.includes('NOT_ADMIN')) {
    return new AppError('NOT_ADMIN');
  }
  if (text.includes('COUPON_NOT_FOUND')) {
    return new AppError('COUPON_NOT_FOUND');
  }
  if (text.includes('ALREADY_REDEEMED')) {
    return new AppError('ALREADY_REDEEMED');
  }
  if (text.includes('EXPIRED')) {
    return new AppError('EXPIRED');
  }
  if (text.includes('UNKNOWN_ROLL_NO')) {
    return new AppError('UNKNOWN_ROLL_NO');
  }
  if (
    text.includes('ALREADY REGISTERED') ||
    text.includes('USER ALREADY EXISTS') ||
    text.includes('DUPLICATE KEY') ||
    text.includes('23505')
  ) {
    return new AppError('ALREADY_REGISTERED');
  }
  if (
    text.includes('INVALID LOGIN CREDENTIALS') ||
    text.includes('INVALID CREDENTIALS')
  ) {
    return new AppError('INVALID_CREDENTIALS');
  }
  if (
    text.includes('NETWORK') ||
    text.includes('FETCH FAILED') ||
    text.includes('FAILED TO FETCH') ||
    text.includes('TIMEOUT')
  ) {
    return new AppError('NETWORK');
  }

  return new AppError(fallbackCode);
}
