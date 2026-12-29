import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors, radius, spacing } from '../theme';
import type { AppSummary } from '../types';

type Props = {
  summaries: AppSummary[];
  selected: string | null;
  total: number;
  onSelect: (packageName: string | null) => void;
};

/** Horizontal row of app chips: "All" plus one chip per app with its total count. */
export function AppFilterChips({
  summaries,
  selected,
  total,
  onSelect,
}: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      keyboardShouldPersistTaps="handled">
      <Chip
        label={`All · ${total}`}
        active={selected === null}
        onPress={() => onSelect(null)}
      />
      {summaries.map(summary => (
        <Chip
          key={summary.packageName}
          label={`${summary.appLabel} · ${summary.total}`}
          active={selected === summary.packageName}
          onPress={() =>
            onSelect(
              selected === summary.packageName
                ? null
                : summary.packageName,
            )
          }
        />
      ))}
    </ScrollView>
  );
}

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        active && styles.chipActive,
        pressed && !active && styles.chipPressed,
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}>
      <Text
        numberOfLines={1}
        style={[styles.chipText, active && styles.chipTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: spacing.xs,
    paddingRight: spacing.lg,
  },
  chip: {
    maxWidth: 220,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  chipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipPressed: {
    backgroundColor: colors.pressed,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  chipTextActive: {
    color: colors.onAccent,
  },
});
