import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { ScreenHeader } from '../components/ScreenHeader';
import { SearchBar } from '../components/SearchBar';
import { AppFilterChips } from '../components/AppFilterChips';
import { NotificationCard } from '../components/NotificationCard';
import { EmptyState } from '../components/EmptyState';
import { filterNotifications } from '../domain/notifications';
import { colors, spacing } from '../theme';
import type { AppSummary, NotificationRecord } from '../types';

type Props = {
  records: NotificationRecord[];
  icons: Record<string, string>;
  summaries: AppSummary[];
  now: number;
  onToggleImportant: (record: NotificationRecord) => void;
};

/** All saved notifications, newest first, with search and an app filter. */
export function HistoryScreen({
  records,
  icons,
  summaries,
  now,
  onToggleImportant,
}: Props) {
  const [query, setQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState<string | null>(null);

  // Ignore a selected app that no longer exists in the data.
  const appPackage =
    selectedApp && summaries.some(s => s.packageName === selectedApp)
      ? selectedApp
      : null;

  const visible = useMemo(
    () => filterNotifications(records, { query, appPackage }),
    [records, query, appPackage],
  );

  const isFiltering = query.trim().length > 0 || appPackage !== null;
  const summaryText = isFiltering
    ? `Showing ${visible.length} of ${records.length}`
    : `${records.length} ${
        records.length === 1 ? 'notification' : 'notifications'
      } saved`;

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="History"
        subtitle="Every notification, kept on this phone."
      />

      <SearchBar value={query} onChangeText={setQuery} />

      <View style={styles.chips}>
        <AppFilterChips
          summaries={summaries}
          selected={appPackage}
          total={records.length}
          onSelect={setSelectedApp}
        />
      </View>

      <Text style={styles.summary}>{summaryText}</Text>

      <FlatList
        data={visible}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => (
          <NotificationCard
            record={item}
            iconUri={icons[item.packageName]}
            now={now}
            onToggleImportant={onToggleImportant}
          />
        )}
        ItemSeparatorComponent={Separator}
        ListEmptyComponent={
          records.length === 0 ? (
            <EmptyState
              title="Nothing saved yet"
              message="New notifications will appear here as apps send them. You can clear your notification shade — your copy stays."
            />
          ) : (
            <EmptyState
              title="No matches"
              message="Try another word, or pick a different app above."
            />
          )
        }
        ListFooterComponent={
          <Text style={styles.footer}>
            Saved on this phone only. Nothing is uploaded.
          </Text>
        }
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />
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
  chips: {
    marginHorizontal: -spacing.lg,
    paddingLeft: spacing.lg,
    marginTop: spacing.md,
  },
  summary: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
    letterSpacing: 0.2,
  },
  listContent: {
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
  separator: {
    height: spacing.md,
  },
  footer: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
