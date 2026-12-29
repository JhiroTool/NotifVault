import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useVault } from './src/hooks/useVault';
import { appSummaries } from './src/domain/notifications';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { ImportantScreen } from './src/screens/ImportantScreen';
import { NoiseScreen } from './src/screens/NoiseScreen';
import { TabBar, type TabKey } from './src/components/TabBar';
import { colors } from './src/theme';

/** Re-render every minute so "12m ago" style labels stay fresh. */
function useNow(intervalMs: number = 60 * 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

function App() {
  const vault = useVault();
  const now = useNow();
  const [tab, setTab] = useState<TabKey>('history');

  const summaries = useMemo(
    () => appSummaries(vault.records, now),
    [vault.records, now],
  );

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bg} />
      <View style={styles.root}>
        {vault.access === null ? (
          <View style={styles.center}>
            <ActivityIndicator color={colors.accent} />
          </View>
        ) : !vault.access ? (
          <OnboardingScreen
            onOpenSettings={vault.openAccessSettings}
            onCheckAgain={vault.refresh}
            checking={vault.loading}
          />
        ) : (
          <View style={styles.root}>
            <SafeAreaView
              style={styles.root}
              edges={['top', 'left', 'right']}>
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
        )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default App;
