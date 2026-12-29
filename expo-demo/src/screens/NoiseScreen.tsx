import React, { useMemo } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  type DimensionValue,
} from 'react-native';
import { ScreenHeader } from '../components/ScreenHeader';
import { AppIcon } from '../components/AppIcon';
import { EmptyState } from '../components/EmptyState';
import { colors, radius, spacing } from '../theme';
import type { AppSummary } from '../types';

type Props = {
  summaries: AppSummary[];
  icons: Record<string, string>;
};

/** Per-app noise overview: how many notifications each app sent today and this week. */
export function NoiseScreen({ summaries, icons }: Props) {
  const totals = useMemo(() => {
    let today = 0;
    let week = 0;
    let all = 0;
    let maxWeek = 0;
    for (const summary of summaries) {
      today += summary.today;
      week += summary.week;
      all += summary.total;
      maxWeek = Math.max(maxWeek, summary.week);
    }
    return { today, week, all, maxWeek };
  }, [summaries]);

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Noise"
        subtitle="Which apps send the most notifications."
      />

      <View style={styles.totals}>
        <Total label="Today" value={totals.today} />
        <View style={styles.totalDivider} />
        <Total label="7 days" value={totals.week} />
        <View style={styles.totalDivider} />
        <Total label="All time" value={totals.all} />
      </View>

      <FlatList
        data={summaries}
        keyExtractor={item => item.packageName}
        renderItem={({ item }) => (
          <AppNoiseRow
            summary={item}
            iconUri={icons[item.packageName]}
            maxWeek={totals.maxWeek}
          />
        )}
        ItemSeparatorComponent={Separator}
        ListEmptyComponent={
          <EmptyState
            title="No apps yet"
            message="Once notifications are saved, each app shows up here with its count."
          />
        }
        ListFooterComponent={
          summaries.length > 0 ? (
            <Text style={styles.footer}>
              Counts include repeat notifications. Saved on this phone only.
            </Text>
          ) : undefined
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

function Total({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.total}>
      <Text style={styles.totalValue}>{value}</Text>
      <Text style={styles.totalLabel}>{label}</Text>
    </View>
  );
}

function AppNoiseRow({
  summary,
  iconUri,
  maxWeek,
}: {
  summary: AppSummary;
  iconUri?: string;
  maxWeek: number;
}) {
  const ratio = maxWeek > 0 ? summary.week / maxWeek : 0;
  const width = `${Math.max(4, Math.round(ratio * 100))}%` as DimensionValue;

  return (
    <View style={styles.row}>
      <AppIcon
        packageName={summary.packageName}
        appLabel={summary.appLabel}
        iconUri={iconUri}
        size={40}
      />
      <View style={styles.rowBody}>
        <View style={styles.rowTop}>
          <Text style={styles.appName} numberOfLines={1}>
            {summary.appLabel}
          </Text>
          <Text style={styles.todayCount}>
            {summary.today}
            <Text style={styles.todayUnit}> today</Text>
          </Text>
        </View>
        <Text style={styles.rowMeta}>
          {`7 days: ${summary.week} · All time: ${summary.total}`}
        </Text>
        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width }]} />
        </View>
      </View>
    </View>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  totals: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
  },
  total: {
    flex: 1,
    alignItems: 'center',
  },
  totalValue: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
  },
  totalLabel: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  totalDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
  listContent: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
  separator: {
    height: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  rowBody: {
    flex: 1,
    marginLeft: spacing.md,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
    marginRight: spacing.sm,
  },
  todayCount: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.accent,
  },
  todayUnit: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
  },
  rowMeta: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  barTrack: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  barFill: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  footer: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
