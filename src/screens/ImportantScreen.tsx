import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ScreenHeader } from '../components/ScreenHeader';
import { SearchBar } from '../components/SearchBar';
import { NotificationCard } from '../components/NotificationCard';
import { EmptyState } from '../components/EmptyState';
import {
  filterNotifications,
  rankByImportance,
} from '../domain/notifications';
import { colors, radius, spacing } from '../theme';
import type { NotificationRecord } from '../types';

type Mode = 'starred' | 'ranked';

type Props = {
  records: NotificationRecord[];
  icons: Record<string, string>;
  now: number;
  onToggleImportant: (record: NotificationRecord) => void;
};

/**
 * Starred view: only the notifications the user starred.
 * Ranked view: everything, with starred ones first, then newest.
 */
export function ImportantScreen({
  records,
  icons,
  now,
  onToggleImportant,
}: Props) {
  const [mode, setMode] = useState<Mode>('starred');
  const [query, setQuery] = useState('');

  const starredCount = useMemo(
    () => records.filter(record => record.important).length,
    [records],
  );

  const visible = useMemo(() => {
    const base =
      mode === 'starred'
        ? records.filter(record => record.important)
        : rankByImportance(records);
    return filterNotifications(base, { query });
  }, [records, mode, query]);

  const searching = query.trim().length > 0;

  let emptyTitle = '';
  let emptyMessage = '';
  if (records.length === 0) {
    emptyTitle = 'Nothing to show yet';
    emptyMessage =
      'When notifications arrive, star the important ones here so they are easy to find.';
  } else if (searching) {
    emptyTitle = 'No matches';
    emptyMessage = 'Try another word, or clear the search.';
  } else if (mode === 'starred') {
    emptyTitle = 'No starred notifications';
    emptyMessage =
      'Tap the star on any notification in History to keep it here.';
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader
        title="Important"
        subtitle="Star what matters. Ranked view puts it first."
      />

      <View style={styles.segment}>
        <SegmentButton
          label="Starred"
          active={mode === 'starred'}
          onPress={() => setMode('starred')}
        />
        <SegmentButton
          label="Ranked"
          active={mode === 'ranked'}
          onPress={() => setMode('ranked')}
        />
      </View>

      <View style={styles.searchWrap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search important notifications"
        />
      </View>

      <Text style={styles.summary}>
        {mode === 'starred'
          ? `${visible.length} starred`
          : `Starred first, then newest · ${visible.length} shown`}
      </Text>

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
          emptyTitle ? (
            <EmptyState title={emptyTitle} message={emptyMessage} />
          ) : undefined
        }
        ListFooterComponent={
          starredCount > 0 ? (
            <Text style={styles.footer}>
              {starredCount} starred on this phone. Stars are saved locally.
            </Text>
          ) : undefined
        }
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

function SegmentButton({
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
      style={[styles.segmentItem, active && styles.segmentItemActive]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}>
      <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
        {label}
      </Text>
    </Pressable>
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
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    padding: 4,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  segmentItemActive: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.muted,
  },
  segmentTextActive: {
    color: colors.accent,
    fontWeight: '700',
  },
  searchWrap: {
    marginTop: spacing.md,
  },
  summary: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
    marginTop: spacing.md,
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
