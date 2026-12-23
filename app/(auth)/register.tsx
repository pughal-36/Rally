import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { AppError, registerStudent } from '../../src/api';
import type { RegisterInput } from '../../src/api/types';
import {
  Button,
  Card,
  Screen,
  SelectField,
  TextField,
} from '../../src/components/ui';
import { colors, spacing, typography } from '../../src/theme';

type FormValues = Omit<RegisterInput, 'college' | 'year'> & {
  college: string;
  year: string;
  confirmPassword: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const initialValues: FormValues = {
  fullName: '',
  rollNo: '',
  email: '',
  department: '',
  year: '',
  college: '',
  password: '',
  confirmPassword: '',
};

const departments = [
  'Computer Science and Engineering',
  'Information Technology',
  'Electronics and Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Business Administration',
  'Arts and Humanities',
  'Other (enter your own)',
];

const OTHER_DEPARTMENT = 'Other (enter your own)';

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (!values.fullName.trim()) errors.fullName = 'Enter your full name.';
  if (!values.rollNo.trim()) {
    errors.rollNo = 'Enter your roll number.';
  } else if (!/^[A-Z0-9]+$/.test(values.rollNo)) {
    errors.rollNo = 'Use letters and numbers only.';
  }
  if (!values.email.trim()) {
    errors.email = 'Enter your college email.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.department.trim()) errors.department = 'Enter your department.';
  if (!/^[1-4]$/.test(values.year)) errors.year = 'Choose a year from 1 to 4.';
  if (values.password.length < 6) {
    errors.password = 'Use at least 6 characters.';
  }
  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}

export default function RegisterScreen() {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [customDepartment, setCustomDepartment] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);

  const updateField = (field: keyof FormValues, value: string) => {
    const nextValues = {
      ...values,
      [field]: field === 'rollNo' ? value.toUpperCase() : value,
    };
    setValues(nextValues);
    if (errors[field]) {
      const fieldErrors = validate(nextValues);
      setErrors((current) => ({ ...current, [field]: fieldErrors[field] }));
    }
  };

  const validateField = (field: keyof FormValues) => {
    const fieldErrors = validate(values);
    setErrors((current) => ({ ...current, [field]: fieldErrors[field] }));
  };

  const submit = async () => {
    const validationErrors = validate(values);
    setErrors(validationErrors);
    setSubmitError('');
    setAlreadyRegistered(false);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    try {
      const input: RegisterInput = {
        fullName: values.fullName.trim(),
        rollNo: values.rollNo.trim(),
        email: values.email.trim(),
        password: values.password,
        department: values.department.trim(),
        year: Number(values.year),
        ...(values.college.trim() ? { college: values.college.trim() } : {}),
      };
      await registerStudent(input);
      router.replace('/(tabs)');
    } catch (error) {
      if (error instanceof AppError) {
        setSubmitError(error.message);
        setAlreadyRegistered(error.code === 'ALREADY_REGISTERED');
      } else {
        setSubmitError('We could not create your account. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll={false} contentStyle={styles.screen}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.kicker}>YOUR CAMPUS, YOUR ACCOUNT</Text>
          <Text style={styles.title}>A place for your{'\n'}next good thing.</Text>
          <Text style={styles.intro}>
            Add your student details once. You can update your profile later.
          </Text>

          <Card style={styles.formCard}>
            <Text style={styles.sectionTitle}>Student details</Text>
            {submitError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{submitError}</Text>
                {alreadyRegistered ? (
                  <Button
                    label="Go to login"
                    onPress={() => router.push('/(auth)/login')}
                    variant="text"
                    style={styles.loginButton}
                  />
                ) : null}
              </View>
            ) : null}
            <TextField
              label="Full name"
              placeholder="Your name"
              autoCapitalize="words"
              returnKeyType="next"
              value={values.fullName}
              onChangeText={(value) => updateField('fullName', value)}
              onBlur={() => validateField('fullName')}
              error={errors.fullName}
            />
            <TextField
              label="Roll number"
              placeholder="e.g. 24CSE102"
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="next"
              value={values.rollNo}
              onChangeText={(value) => updateField('rollNo', value)}
              onBlur={() => validateField('rollNo')}
              error={errors.rollNo}
            />
            <TextField
              label="College email"
              placeholder="you@college.edu"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
              returnKeyType="next"
              value={values.email}
              onChangeText={(value) => updateField('email', value)}
              onBlur={() => validateField('email')}
              error={errors.email}
            />
            {customDepartment ? (
              <>
                <TextField
                  label="Department"
                  placeholder="Enter your department"
                  autoCapitalize="words"
                  returnKeyType="next"
                  value={values.department}
                  onChangeText={(value) => updateField('department', value)}
                  onBlur={() => validateField('department')}
                  error={errors.department}
                />
                <Button
                  label="Choose a listed department"
                  variant="text"
                  onPress={() => {
                    setCustomDepartment(false);
                    updateField('department', '');
                  }}
                  style={styles.departmentBack}
                />
              </>
            ) : (
              <SelectField
                label="Department"
                placeholder="Choose your department"
                value={values.department}
                options={departments}
                error={errors.department}
                onChange={(value) => {
                  if (value === OTHER_DEPARTMENT) {
                    setCustomDepartment(true);
                    updateField('department', '');
                  } else {
                    updateField('department', value);
                  }
                }}
              />
            )}
            <TextField
              label="Year of study"
              placeholder="1 to 4"
              keyboardType="number-pad"
              returnKeyType="next"
              value={values.year}
              onChangeText={(value) => updateField('year', value)}
              onBlur={() => validateField('year')}
              error={errors.year}
            />
            <TextField
              label="College (optional)"
              placeholder="Your college"
              autoCapitalize="words"
              returnKeyType="next"
              value={values.college}
              onChangeText={(value) => updateField('college', value)}
              onBlur={() => validateField('college')}
              error={errors.college}
            />
            <TextField
              label="Password"
              placeholder="At least 6 characters"
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
              textContentType="newPassword"
              returnKeyType="next"
              value={values.password}
              onChangeText={(value) => updateField('password', value)}
              onBlur={() => validateField('password')}
              error={errors.password}
            />
            <TextField
              label="Confirm password"
              placeholder="Enter your password again"
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
              textContentType="newPassword"
              returnKeyType="done"
              value={values.confirmPassword}
              onChangeText={(value) => updateField('confirmPassword', value)}
              onBlur={() => validateField('confirmPassword')}
              error={errors.confirmPassword}
            />
            <Button
              label="Create my account"
              loading={loading}
              disabled={loading}
              onPress={() => void submit()}
              style={styles.submitButton}
            />
          </Card>
          <View style={styles.bottomLink}>
            <Text style={styles.bottomText}>Already registered?</Text>
            <Button
              label="Log in"
              variant="text"
              onPress={() => router.push('/(auth)/login')}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  keyboard: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  kicker: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: typography.letterSpacing.label,
  },
  title: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.display,
    lineHeight: typography.lineHeight.display,
    marginTop: spacing.sm,
  },
  intro: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.body,
    lineHeight: typography.lineHeight.body,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  formCard: {
    gap: spacing.md,
    padding: spacing.lg,
  },
  sectionTitle: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.subtitle,
    marginBottom: spacing.xs,
  },
  errorBox: {
    padding: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.dangerSoft,
  },
  errorText: {
    color: colors.danger,
    fontSize: typography.fontSize.small,
    lineHeight: typography.lineHeight.body,
  },
  loginButton: {
    alignSelf: 'flex-start',
    marginLeft: -spacing.xs,
  },
  submitButton: {
    marginTop: spacing.xs,
  },
  departmentBack: {
    alignSelf: 'flex-start',
    marginTop: -spacing.xs,
  },
  bottomLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  bottomText: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.small,
  },
});
