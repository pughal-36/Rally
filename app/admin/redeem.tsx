import { useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';

import { AppError, redeemCoupon } from '../../src/api';
import type { RedeemResult } from '../../src/api/types';
import { Badge, Button, Card, Screen, TextField } from '../../src/components/ui';
import { colors, fontSizes, radius, spacing, typography } from '../../src/theme';

export default function RedeemCouponScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [code, setCode] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanPaused, setScanPaused] = useState(false);
  const scanLock = useRef(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RedeemResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const redeem = async (rawCode = code) => {
    const normalizedCode = rawCode.trim().toUpperCase();
    if (!normalizedCode) {
      setErrorMessage('Enter or scan a coupon code first.');
      return;
    }

    setLoading(true);
    setResult(null);
    setErrorMessage('');
    try {
      const redeemed = await redeemCoupon(normalizedCode);
      setResult(redeemed);
    } catch (error) {
      setErrorMessage(
        error instanceof AppError
          ? error.message
          : 'We could not redeem this coupon. Please check the code and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const openScanner = async () => {
    setErrorMessage('');
    if (permission?.granted) {
      scanLock.current = false;
      setScanPaused(false);
      setScannerOpen(true);
      return;
    }

    try {
      const nextPermission = await requestPermission();
      if (nextPermission.granted) {
        scanLock.current = false;
        setScanPaused(false);
        setScannerOpen(true);
      } else {
        setErrorMessage(
          'Camera access is off. You can still enter the coupon code manually.'
        );
      }
    } catch {
      setErrorMessage(
        'We could not open the camera. You can still enter the coupon code manually.'
      );
    }
  };

  const onBarcodeScanned = ({ data }: { data: string }) => {
    if (scanLock.current) return;
    scanLock.current = true;
    setScanPaused(true);
    setCode(data);
    void redeem(data);
  };

  const scanNext = () => {
    scanLock.current = false;
    setScanPaused(false);
    setCode('');
    setResult(null);
    setErrorMessage('');
    setScannerOpen(true);
  };

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to coupons"
          onPress={() => router.replace('/coupons')}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.backArrow}>‹</Text>
        </Pressable>
        <Badge variant="accent">ORGANIZER</Badge>
      </View>

      <Text style={styles.kicker}>A QUICK CHECK AT THE DOOR</Text>
      <Text style={styles.title}>Redeem a coupon.</Text>
      <Text style={styles.intro}>
        Scan a winner’s code, or enter it below to confirm their reward.
      </Text>

      {scannerOpen ? (
        <View style={styles.cameraFrame}>
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={scanPaused ? undefined : onBarcodeScanned}
          />
          <View pointerEvents="none" style={styles.scanGuide}>
            <View style={styles.scanCornerTopLeft} />
            <View style={styles.scanCornerTopRight} />
            <View style={styles.scanCornerBottomLeft} />
            <View style={styles.scanCornerBottomRight} />
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => setScannerOpen(false)}
            style={styles.closeCamera}
          >
            <Text style={styles.closeCameraText}>Close camera</Text>
          </Pressable>
        </View>
      ) : (
        <Card style={styles.scannerCard}>
          <View style={styles.scannerIcon}>
            <View style={styles.scannerInner} />
          </View>
          <View style={styles.scannerCopy}>
            <Text style={styles.scannerTitle}>Scan a QR code</Text>
            <Text style={styles.scannerNote}>
              Camera access is used only while this scanner is open.
            </Text>
          </View>
          <Button
            label={permission?.granted ? 'Open scanner' : 'Allow camera'}
            variant="secondary"
            onPress={() => void openScanner()}
            style={styles.cameraButton}
          />
        </Card>
      )}

      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerLabel}>OR TYPE THE CODE</Text>
        <View style={styles.dividerLine} />
      </View>

      <Card style={styles.codeCard}>
        <TextField
          label="Coupon code"
          placeholder="e.g. RALLY-AB12CD34"
          autoCapitalize="characters"
          autoCorrect={false}
          value={code}
          onChangeText={(value) => {
            setCode(value.toUpperCase());
            setErrorMessage('');
          }}
          editable={!loading}
          style={styles.codeInput}
        />
        <Button
          label="Redeem code"
          loading={loading}
          disabled={loading}
          onPress={() => void redeem()}
        />
      </Card>

      {errorMessage ? (
        <Card style={styles.errorCard}>
          <Badge variant="error">NOT REDEEMED</Badge>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </Card>
      ) : null}

      {scannerOpen && scanPaused && !result ? (
        <Button
          label="Scan next"
          variant="secondary"
          onPress={scanNext}
          style={styles.scanNextStandalone}
        />
      ) : null}

      {result ? (
        <Card style={styles.successCard}>
          <Badge variant="success">REDEEMED</Badge>
          <Text style={styles.successTitle}>A reward well earned.</Text>
          <Detail label="STUDENT" value={result.studentName} />
          <Detail label="ROLL NUMBER" value={result.rollNo} mono />
          <Detail label="OFFER" value={result.offerTitle} />
          <Detail label="PARTNER" value={result.partnerName} />
          {scannerOpen ? (
            <Button
              label="Scan next"
              variant="secondary"
              onPress={scanNext}
              style={styles.scanNext}
            />
          ) : null}
        </Card>
      ) : null}
    </Screen>
  );
}

function Detail({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <View style={styles.detail}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, mono && styles.mono]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  topBar: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  backArrow: {
    color: colors.ink,
    fontSize: 28,
    lineHeight: 32,
    marginTop: -4,
  },
  pressed: {
    opacity: 0.65,
  },
  kicker: {
    color: colors.accent,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  title: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.display,
    lineHeight: typography.lineHeight.display,
    marginTop: spacing.xs,
  },
  intro: {
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
    lineHeight: typography.lineHeight.body,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  cameraFrame: {
    height: 300,
    overflow: 'hidden',
    borderRadius: radius.lg,
    backgroundColor: colors.ink,
  },
  camera: {
    flex: 1,
  },
  scanGuide: {
    position: 'absolute',
    top: 50,
    left: '18%',
    right: '18%',
    bottom: 60,
  },
  scanCornerTopLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 34,
    height: 34,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: colors.surface,
  },
  scanCornerTopRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 34,
    height: 34,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: colors.surface,
  },
  scanCornerBottomLeft: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 34,
    height: 34,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: colors.surface,
  },
  scanCornerBottomRight: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 34,
    height: 34,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: colors.surface,
  },
  closeCamera: {
    position: 'absolute',
    bottom: spacing.md,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  closeCameraText: {
    color: colors.ink,
    fontSize: fontSizes.xs,
    fontWeight: '600',
  },
  scannerCard: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  scannerIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  scannerInner: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  scannerCopy: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  scannerTitle: {
    color: colors.ink,
    fontFamily: typography.fontFamily.display,
    fontSize: fontSizes.md,
  },
  scannerNote: {
    color: colors.textSecondary,
    fontSize: fontSizes.xs,
    textAlign: 'center',
  },
  cameraButton: {
    minWidth: 160,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginVertical: spacing.xl,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerLabel: {
    color: colors.textMuted,
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 0.9,
  },
  codeCard: {
    gap: spacing.md,
    padding: spacing.lg,
  },
  codeInput: {
    fontFamily: typography.fontFamily.mono,
    fontVariant: ['tabular-nums'],
  },
  errorCard: {
    gap: spacing.sm,
    marginTop: spacing.lg,
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerSoft,
  },
  errorText: {
    color: colors.danger,
    fontSize: fontSizes.sm,
    lineHeight: typography.lineHeight.body,
  },
  successCard: {
    gap: spacing.md,
    marginTop: spacing.lg,
    backgroundColor: colors.successSoft,
    borderColor: colors.successSoft,
  },
  successTitle: {
    color: colors.success,
    fontFamily: typography.fontFamily.display,
    fontSize: typography.fontSize.subtitle,
  },
  detail: {
    gap: spacing.xxs,
  },
  detailLabel: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  detailValue: {
    color: colors.ink,
    fontSize: fontSizes.sm,
  },
  mono: {
    fontFamily: typography.fontFamily.mono,
    fontVariant: ['tabular-nums'],
  },
  scanNext: {
    width: '100%',
  },
  scanNextStandalone: {
    marginTop: spacing.md,
  },
});
