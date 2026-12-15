import type { RegisterInput, Student } from '../api/types';

/**
 * Sample student and registration form values owned by Member 2 for local
 * previews, onboarding tests, and demo reference when mocks are enabled.
 */
export const MOCK_DEMO_STUDENT: Student = {
  id: 'mock-student-1',
  rollNo: '22CS104',
  fullName: 'Aarav Sharma',
  email: 'aarav.sharma@campus.edu',
  department: 'CSE',
  year: 2,
  college: 'Main Engineering Campus',
  role: 'student',
};

export const MOCK_REGISTER_SAMPLE: RegisterInput = {
  fullName: MOCK_DEMO_STUDENT.fullName,
  rollNo: MOCK_DEMO_STUDENT.rollNo,
  email: MOCK_DEMO_STUDENT.email,
  password: 'password123',
  department: MOCK_DEMO_STUDENT.department,
  year: MOCK_DEMO_STUDENT.year,
  college: MOCK_DEMO_STUDENT.college ?? undefined,
};
