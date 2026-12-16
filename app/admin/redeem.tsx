import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import {
  CameraView,
  useCameraPermissions,
  type BarcodeScanningResult,
} from 'expo-camera';
import { useRouter } from 'expo-router';

import {
  AppError,
  getSession,
  redeemCoupon,
  type RedeemResult,
} from '../../src/api';
import { Badge, Button, Card, Screen, TextField } from '../../src/components/ui';
import { colors, fontSizes, radius, spacing } from '../../src/theme';

function getRedeemErrorMessage(error: unknown): string {
  if (error instanceof AppError) {
    switch (error.code) {
      case 'COUPON_NOT_FOUND':
        return 'Coupon not found. Check the code and try again.';
      case 'ALREADY_REDEEMED':
        return 'Already redeemed. This coupon can only be used once.';
      case 'EXPIRED':
        return 'This coupon has expired and can no longer be redeemed.';
      case 'NOT_ADMIN':
        return 'Only organizers with admin access can redeem coupons.';
      case 'NETWORK':
        return 'Unable to connect right now. Check your internet connection and try again.';
      default:
        return 'Could not redeem coupon right now. Please try again.';
    }
  }
  return 'Could not redeem coupon right now. Please try again.';
}

/**
 * Admin Redeem Coupon screen (`app/admin/redeem.tsx`).
 * Scans coupon QR codes via `expo-camera` or accepts manual code entry.
 */
export default function RedeemCouponScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();

  const [checkingAccess, setCheckingAccess] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [scannerPaused, setScannerPaused] = useState(false);
  const [result, setResult] = useState<RedeemResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const scanLockRef = useRef(false);

  const checkAccess = useCallback(async () => {
    setCheckingAccess(true);
    try {
      const student = await getSession();
      setIsAdmin(Boolean(student && student.role === 'admin'));
    } catch {
      setIsAdmin(false);
    } finally {
      setCheckingAccess(false);
    }
  }, []);

  useEffect(() => {
    void checkAccess();
  }, [checkAccess]);

  const handleRedeemCode = async (rawCode: string) => {
    const code = rawCode.trim();
    if (!code) {
      setErrorMessage('Enter or scan a coupon code first.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);
    setResult(null);

    try {
      const redeemed = await redeemCoupon(code);
      setResult(redeemed);
      setManualCode('');
    } catch (error) {
      setErrorMessage(getRedeemErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleBarcodeScanned = (event: BarcodeScanningResult) => {
    if (scanLockRef.current || scannerPaused || submitting) {
      return;
    }
    scanLockRef.current = true;
    setScannerPaused(true);
    void handleRedeemCode(event.data);
  };

  const handleScanNext = () => {
    scanLockRef.current = false;
    setScannerPaused(false);
    setResult(null);
    setErrorMessage(null);
  };

  if (checkingAccess) {
    return (
      <Screen>
        <View style={styles.stateBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.stateTitle}>Checking organizer access...</Text>
        </View>
      </Screen>
    );
  }

  if (!isAdmin) {
    return (
      <Screen>
        <View style={styles.stateBox}>
          <Text style={styles.stateTitle}>Admin access required</Text>
          <Text style={styles.stateSubtitle}>
            Only event organizers can scan and redeem student coupons.
          </Text>
          <Button title="Back" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.container}>
      <View style={styles.topRow}>
        <Button
          title="Back"
          variant="secondary"
          onPress={() => router.back()}
          style={styles.backButton}
        />
        <Badge label="Admin" variant="primary" />
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>Redeem coupon</Text>
        <Text style={styles.subtitle}>
          Scan a student's coupon QR code or enter the code manually.
        </Text>
      </View>

      <Card style={styles.scannerCard}>
        {!permission ? (
          <View style={styles.cameraPlaceholder}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.cameraHint}>Checking camera permission...</Text>
          </View>
        ) : !permission.granted ? (
          <View style={styles.cameraPlaceholder}>
            <Text style={styles.cameraTitle}>Camera access needed</Text>
            <Text style={styles.cameraHint}>
              Allow camera access to scan student coupon QR codes, or type the
              code below.
            </Text>
            <Button
              title="Enable camera"
              onPress={() => void requestPermission()}
            />
          </View>
        ) : scannerPaused ? (
          <View style={styles.cameraPlaceholder}>
            <Text style={styles.cameraTitle}>Scanner paused</Text>
            <Text style={styles.cameraHint}>
              Review the result below, then tap "Scan next" for the next student.
            </Text>
            <Button title="Scan next" onPress={handleScanNext} />
          </View>
        ) : (
          <View style={styles.cameraWrapper}>
            <CameraView
              style={styles.camera}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={handleBarcodeScanned}
            />
          </View>
        )}
      </Card>

      {result ? (
        <Card style={styles.successCard}>
          <Badge label="Redeemed" variant="success" />
          <Text style={styles.successTitle}>{result.offerTitle}</Text>
          <Text style={styles.successMeta}>Partner: {result.partnerName}</Text>
          <Text style={styles.successMeta}>
            Student: {result.studentName} ({result.rollNo})
          </Text>
          <Text style={styles.successMeta}>Code: {result.code}</Text>
          <Button title="Scan next" onPress={handleScanNext} />
        </Card>
      ) : null}

      {errorMessage ? (
        <Card style={styles.errorCard}>
          <Text style={styles.errorText}>{errorMessage}</Text>
          {scannerPaused ? (
            <Button
              title="Scan next"
              variant="secondary"
              onPress={handleScanNext}
            />
          ) : null}
        </Card>
      ) : null}

      <Card style={styles.manualCard}>
        <Text style={styles.manualTitle}>Manual code entry</Text>
        <TextField
          label="Coupon code"
          value={manualCode}
          onChangeText={(text) => {
            setManualCode(text.toUpperCase());
            if (errorMessage) {
              setErrorMessage(null);
            }
          }}
          placeholder="e.g. RALLY-1234ABCD"
          autoCapitalize="characters"
          autoCorrect={false}
        />
        <Button
          title="Redeem code"
          loading={submitting}
          onPress={() => void handleRedeemCode(manualCode)}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
  },
  header: {
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSizes.xl,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  scannerCard: {
    padding: 0,
    overflow: 'hidden',
  },
  cameraWrapper: {
    height: 240,
    width: '100%',
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  camera: {
    flex: 1,
  },
  cameraPlaceholder: {
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 180,
  },
  cameraTitle: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  cameraHint: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    textAlign: 'center',
  },
  successCard: {
    borderColor: colors.success,
    gap: spacing.xs,
  },
  successTitle: {
    marginTop: spacing.xs,
    fontSize: fontSizes.lg,
    fontWeight: '700',
    color: colors.success,
  },
  successMeta: {
    fontSize: fontSizes.sm,
    color: colors.text,
  },
  errorCard: {
    borderColor: colors.danger,
    gap: spacing.sm,
  },
  errorText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.danger,
  },
  manualCard: {
    gap: spacing.md,
  },
  manualTitle: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.text,
  },
  stateBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  stateTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  stateSubtitle: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
