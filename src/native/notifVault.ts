import { NativeEventEmitter, NativeModules } from 'react-native';
import type { NotificationRecord } from '../types';

/**
 * The Kotlin bridge (NotifVaultModule.kt) exposes these methods.
 * The TypeScript app never touches the database directly.
 */
type NotifVaultNativeModule = {
  hasNotificationAccess(): Promise<boolean>;
  openNotificationAccessSettings(): void;
  getNotifications(): Promise<NotificationRecord[]>;
  setImportant(id: number, important: boolean): Promise<void>;
  getAppIcons(packages: string[]): Promise<Record<string, string>>;
  addListener(eventName: string): void;
  removeListeners(count: number): void;
};

export const VAULT_CHANGED_EVENT = 'NotifVault:changed';

const nativeModule = NativeModules.NotifVault as
  | NotifVaultNativeModule
  | undefined;

const emitter = nativeModule ? new NativeEventEmitter(nativeModule) : null;

export const notifVault = {
  isAvailable(): boolean {
    return nativeModule != null;
  },

  async hasNotificationAccess(): Promise<boolean> {
    if (!nativeModule) {
      return false;
    }
    try {
      return await nativeModule.hasNotificationAccess();
    } catch {
      return false;
    }
  },

  openNotificationAccessSettings(): void {
    nativeModule?.openNotificationAccessSettings();
  },

  async getNotifications(): Promise<NotificationRecord[]> {
    if (!nativeModule) {
      return [];
    }
    const rows = await nativeModule.getNotifications();
    return Array.isArray(rows) ? rows : [];
  },

  async setImportant(id: number, important: boolean): Promise<void> {
    if (!nativeModule) {
      return;
    }
    await nativeModule.setImportant(id, important);
  },

  async getAppIcons(
    packages: string[],
  ): Promise<Record<string, string>> {
    if (!nativeModule || packages.length === 0) {
      return {};
    }
    try {
      return (await nativeModule.getAppIcons(packages)) ?? {};
    } catch {
      return {};
    }
  },

  /** Subscribe to "a notification was saved or changed". Returns an unsubscribe function. */
  addChangeListener(listener: () => void): () => void {
    if (!emitter) {
      return () => {};
    }
    const subscription = emitter.addListener(VAULT_CHANGED_EVENT, listener);
    return () => subscription.remove();
  },
};
