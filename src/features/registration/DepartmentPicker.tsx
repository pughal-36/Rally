import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button, TextField } from '../../components/ui';
import { colors, fontSizes, radius, spacing } from '../../theme';
import { DEPARTMENTS } from './registrationUtils';

export interface DepartmentPickerProps {
  label?: string;
  value: string;
  onChange: (department: string) => void;
  error?: string;
}

/**
 * Tappable department selector that opens a clean modal list of departments,
 * with an inline option to type a custom department when "Other" is picked.
 */
export function DepartmentPicker({
  label = 'Department',
  value,
  onChange,
  error,
}: DepartmentPickerProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [customMode, setCustomMode] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [customError, setCustomError] = useState<string | undefined>();

  const openModal = () => {
    const isPreset = DEPARTMENTS.some(
      (item) => item !== 'Other' && item === value
    );
    if (value && !isPreset) {
      setCustomMode(true);
      setCustomInput(value);
    } else {
      setCustomMode(false);
      setCustomInput('');
    }
    setCustomError(undefined);
    setModalVisible(true);
  };

  const handleSelectOption = (option: (typeof DEPARTMENTS)[number]) => {
    if (option === 'Other') {
      setCustomMode(true);
      setCustomError(undefined);
      return;
    }
    onChange(option);
    setModalVisible(false);
  };

  const handleApplyCustom = () => {
    const trimmed = customInput.trim();
    if (!trimmed) {
      setCustomError('Enter your department name.');
      return;
    }
    onChange(trimmed);
    setModalVisible(false);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>

      <Pressable
        onPress={openModal}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value || 'Select your department'}`}
        style={({ pressed }) => [
          styles.trigger,
          Boolean(error) && styles.triggerError,
          pressed && styles.pressed,
        ]}
      >
        <Text
          style={[styles.valueText, !value && styles.placeholderText]}
          numberOfLines={1}
        >
          {value || 'Select your department'}
        </Text>
        <Text style={styles.chevron}>▼</Text>
      </Pressable>

      {error ? (
        <Text style={styles.errorText} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.backdrop}>
          <Pressable
            style={[StyleSheet.absoluteFill, styles.backdropTint]}
            onPress={() => setModalVisible(false)}
            accessibilityLabel="Close department picker"
          />
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Choose department</Text>
              <Pressable
                onPress={() => setModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Close department picker"
                hitSlop={8}
              >
                <Text style={styles.closeText}>Close</Text>
              </Pressable>
            </View>

            <ScrollView style={styles.optionsList}>
              {DEPARTMENTS.map((option) => {
                const isSelected =
                  option === 'Other' ? customMode : value === option && !customMode;
                return (
                  <Pressable
                    key={option}
                    onPress={() => handleSelectOption(option)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    style={[
                      styles.optionRow,
                      isSelected && styles.optionRowSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        isSelected && styles.optionTextSelected,
                      ]}
                    >
                      {option}
                    </Text>
                    {isSelected ? (
                      <Text style={styles.selectedTag}>Selected</Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>

            {customMode ? (
              <View style={styles.customBox}>
                <TextField
                  label="Department name"
                  value={customInput}
                  onChangeText={(text) => {
                    setCustomInput(text);
                    if (customError) {
                      setCustomError(undefined);
                    }
                  }}
                  placeholder="e.g. Biotechnology"
                  error={customError}
                  autoCapitalize="words"
                />
                <Button title="Use this department" onPress={handleApplyCustom} />
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs,
  },
  label: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.text,
  },
  trigger: {
    minHeight: 48,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  triggerError: {
    borderColor: colors.danger,
  },
  pressed: {
    opacity: 0.85,
  },
  valueText: {
    flex: 1,
    fontSize: fontSizes.md,
    color: colors.text,
  },
  placeholderText: {
    color: colors.textMuted,
  },
  chevron: {
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  errorText: {
    fontSize: fontSizes.xs,
    color: colors.danger,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  backdropTint: {
    backgroundColor: colors.text,
    opacity: 0.45,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    maxHeight: '80%',
    gap: spacing.md,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    color: colors.text,
  },
  closeText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.primary,
  },
  optionsList: {
    maxHeight: 280,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  optionRowSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  optionText: {
    fontSize: fontSizes.md,
    color: colors.text,
    fontWeight: '500',
  },
  optionTextSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
  selectedTag: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    color: colors.primary,
  },
  customBox: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
