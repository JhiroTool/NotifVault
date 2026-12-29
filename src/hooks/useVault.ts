import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { notifVault } from '../native/notifVault';
import { sortNewestFirst } from '../domain/notifications';
import type { NotificationRecord } from '../types';

export type VaultState = {
  /** null while the first check runs, then true/false. */
  access: boolean | null;
  records: NotificationRecord[];
  /** package name -> PNG data URI of the app icon. */
  icons: Record<string, string>;
  loading: boolean;
  refresh: () => Promise<void>;
  openAccessSettings: () => void;
  toggleImportant: (record: NotificationRecord) => Promise<void>;
};

/**
 * Loads the saved notifications from the native vault and keeps them fresh:
 * on start, when a new notification is saved, and when the app comes back
 * to the foreground (for example after the user grants access).
 */
export function useVault(): VaultState {
  const [access, setAccess] = useState<boolean | null>(null);
  const [records, setRecords] = useState<NotificationRecord[]>([]);
  const [icons, setIcons] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const requestedIcons = useRef<Set<string>>(new Set());

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const granted = await notifVault.hasNotificationAccess();
      setAccess(granted);
      if (!granted) {
        setRecords([]);
        return;
      }
      const rows = sortNewestFirst(await notifVault.getNotifications());
      setRecords(rows);

      const missing = Array.from(
        new Set(rows.map(record => record.packageName)),
      ).filter(pkg => !requestedIcons.current.has(pkg));
      if (missing.length > 0) {
        missing.forEach(pkg => requestedIcons.current.add(pkg));
        const found = await notifVault.getAppIcons(missing);
        if (Object.keys(found).length > 0) {
          setIcons(previous => ({ ...previous, ...found }));
        }
      }
    } catch {
      // Keep the last good state when a read fails.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const unsubscribe = notifVault.addChangeListener(() => {
      refresh();
    });
    const appState = AppState.addEventListener('change', state => {
      if (state === 'active') {
        refresh();
      }
    });
    return () => {
      unsubscribe();
      appState.remove();
    };
  }, [refresh]);

  const openAccessSettings = useCallback(() => {
    notifVault.openNotificationAccessSettings();
  }, []);

  const toggleImportant = useCallback(
    async (record: NotificationRecord) => {
      const next = !record.important;
      // Update the screen right away, then save.
      setRecords(previous =>
        previous.map(item =>
          item.id === record.id ? { ...item, important: next } : item,
        ),
      );
      try {
        await notifVault.setImportant(record.id, next);
      } catch {
        // The save failed. Put the star back.
        setRecords(previous =>
          previous.map(item =>
            item.id === record.id
              ? { ...item, important: record.important }
              : item,
          ),
        );
      }
    },
    [],
  );

  return {
    access,
    records,
    icons,
    loading,
    refresh,
    openAccessSettings,
    toggleImportant,
  };
}
