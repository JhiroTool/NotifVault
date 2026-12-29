import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useDemoVault } from './src/hooks/useDemoVault';
import { appSummaries } from './src/domain/notifications';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { ImportantScreen } from './src/screens/ImportantScreen';
import { NoiseScreen } from './src/screens/NoiseScreen';
import { TabBar, type TabKey } from './src/components/TabBar';
import { colors, spacing } from './src/theme';

/** Re-render every minute so "12m ago" style labels stay fresh. */
function useNow(intervalMs: number = 60 * 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/**
 * Expo Go demo. Same screens as NotifVault, with sample notifications.
 * It cannot read real phone notifications.
 */
export default function App() {
  const vault = useDemoVault();
  const now = useNow();
  const [tab, setTab] = useState<TabKey>('history');

  const summaries = useMemo(
    () => appSummaries(vault.records, now),
    [vault.records, now],
  );

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={styles.root}>
        <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
          <View style={styles.banner}>
            <Text style={styles.bannerText}>
              Demo mode · sample notifications only
            </Text>
          </View>
          {tab === 'history' && (
            <HistoryScreen
              records={vault.records}
              icons={vault.icons}
              summaries={summaries}
              now={now}
              onToggleImportant={vault.toggleImportant}
            />
          )}
          {tab === 'important' && (
            <ImportantScreen
              records={vault.records}
              icons={vault.icons}
              now={now}
              onToggleImportant={vault.toggleImportant}
            />
          )}
          {tab === 'noise' && (
            <NoiseScreen summaries={summaries} icons={vault.icons} />
          )}
        </SafeAreaView>
        <TabBar active={tab} onChange={setTab} />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  banner: {
    backgroundColor: colors.accentSoft,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  bannerText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.accent,
  },
});
