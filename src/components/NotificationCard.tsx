import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from './AppIcon';
import { formatRelative } from '../domain/notifications';
import { colors, radius, spacing } from '../theme';
import type { NotificationRecord } from '../types';

type Props = {
  record: NotificationRecord;
  iconUri?: string;
  now: number;
  onToggleImportant: (record: NotificationRecord) => void;
};

export function NotificationCard({
  record,
  iconUri,
  now,
  onToggleImportant,
}: Props) {
  const repeats = record.repeatCount > 1;

  return (
    <View style={[styles.card, record.important && styles.cardImportant]}>
      <View style={styles.topRow}>
        <AppIcon
          packageName={record.packageName}
          appLabel={record.appLabel}
          iconUri={iconUri}
          size={36}
        />
        <View style={styles.meta}>
          <Text style={styles.appLabel} numberOfLines={1}>
            {record.appLabel}
          </Text>
          <Text style={styles.time}>
            {formatRelative(record.lastSeen, now)}
          </Text>
        </View>
        {repeats && (
          <View
            style={styles.countPill}
            accessibilityLabel={`Sent ${record.repeatCount} times`}>
            <Text style={styles.countText}>{record.repeatCount}×</Text>
          </View>
        )}
        <Pressable
          onPress={() => onToggleImportant(record)}
          hitSlop={8}
          style={({ pressed }) => [
            styles.starButton,
            pressed && styles.starButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            record.important
              ? `Remove star from ${record.appLabel} notification`
              : `Star ${record.appLabel} notification`
          }>
          <Text style={[styles.star, record.important && styles.starOn]}>
            {record.important ? '★' : '☆'}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {record.title}
      </Text>
      {record.body.length > 0 && (
        <Text style={styles.body} numberOfLines={4}>
          {record.body}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  cardImportant: {
    borderColor: colors.star,
    backgroundColor: '#FFFBF4',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  meta: {
    flex: 1,
    marginLeft: spacing.md,
  },
  appLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  time: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  countPill: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginLeft: spacing.sm,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.inkSoft,
  },
  starButton: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs,
  },
  starButtonPressed: {
    backgroundColor: colors.starSoft,
  },
  star: {
    fontSize: 22,
    color: colors.muted,
    lineHeight: 26,
  },
  starOn: {
    color: colors.star,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
    marginTop: spacing.md,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkSoft,
    marginTop: spacing.xs,
  },
});
