/** One saved notification, as stored in the local Room database. */
export type NotificationRecord = {
  id: number;
  packageName: string;
  appLabel: string;
  title: string;
  body: string;
  /** When the notification was first seen (ms since epoch). */
  timestamp: number;
  /** When the notification, or its latest repeat, was last seen. */
  lastSeen: number;
  /** How many times the same notification was sent inside the repeat window. */
  repeatCount: number;
  important: boolean;
};

/** Per-app counts for the noise overview. */
export type AppSummary = {
  packageName: string;
  appLabel: string;
  total: number;
  today: number;
  week: number;
  lastSeen: number;
};
