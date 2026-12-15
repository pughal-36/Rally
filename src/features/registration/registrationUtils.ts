import { AppError } from '../../api';

export const DEPARTMENTS = [
  'CSE',
  'ECE',
  'EEE',
  'IT',
  'MECH',
  'CIVIL',
  'AI & DS',
  'BBA',
  'MBA',
  'Other',
] as const;

export const YEARS = [1, 2, 3, 4] as const;

export type RegisterFormValues = {
  fullName: string;
  rollNo: string;
  email: string;
  department: string;
  year: number | null;
  college: string;
  password: string;
  confirmPassword: string;
};

export type RegisterFormErrors = Partial<
  Record<keyof RegisterFormValues, string>
>;

export type LoginFormValues = {
  email: string;
  password: string;
};

export type LoginFormErrors = Partial<Record<keyof LoginFormValues, string>>;

export type ProfileFormValues = {
  fullName: string;
  department: string;
  year: number | null;
  college: string;
};

export type ProfileFormErrors = Partial<
  Record<keyof ProfileFormValues, string>
>;

const ROLL_NO_PATTERN = /^[A-Z0-9]+$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeRollNo(value: string): string {
  return value.toUpperCase();
}

export function isValidRollNo(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length > 0 && ROLL_NO_PATTERN.test(trimmed);
}

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export function hasErrors<T extends Record<string, string | undefined>>(
  errors: T
): boolean {
  return Object.values(errors).some(Boolean);
}

export function validateRegisterForm(
  values: RegisterFormValues
): RegisterFormErrors {
  const errors: RegisterFormErrors = {};
  const fullName = values.fullName.trim();
  const rollNo = values.rollNo.trim();
  const email = values.email.trim();
  const department = values.department.trim();

  if (!fullName) {
    errors.fullName = 'Enter your full name.';
  }

  if (!rollNo) {
    errors.rollNo = 'Enter your roll number.';
  } else if (!ROLL_NO_PATTERN.test(rollNo)) {
    errors.rollNo =
      'Use uppercase letters and numbers only (no spaces or symbols).';
  }

  if (!email) {
    errors.email = 'Enter your college email.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!department) {
    errors.department = 'Select your department.';
  }

  if (values.year === null || values.year < 1 || values.year > 4) {
    errors.year = 'Select your year (1 to 4).';
  }

  if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateLoginForm(values: LoginFormValues): LoginFormErrors {
  const errors: LoginFormErrors = {};
  const email = values.email.trim();

  if (!email) {
    errors.email = 'Enter your email address.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.password) {
    errors.password = 'Enter your password.';
  }

  return errors;
}

export function validateProfileForm(
  values: ProfileFormValues
): ProfileFormErrors {
  const errors: ProfileFormErrors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Enter your full name.';
  }

  if (!values.department.trim()) {
    errors.department = 'Select your department.';
  }

  if (values.year === null || values.year < 1 || values.year > 4) {
    errors.year = 'Select your year (1 to 4).';
  }

  return errors;
}

export function getFriendlyAuthErrorMessage(error: unknown): string {
  if (error instanceof AppError) {
    switch (error.code) {
      case 'ALREADY_REGISTERED':
        return 'This roll number or email is already registered. Try logging in.';
      case 'INVALID_CREDENTIALS':
        return 'That email and password do not match. Please try again.';
      case 'NETWORK':
        return 'Unable to connect right now. Check your internet connection and try again.';
      default:
        return 'Something went wrong. Please try again.';
    }
  }
  return 'Something went wrong. Please try again.';
}
