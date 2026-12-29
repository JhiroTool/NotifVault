import type { AppSummary, NotificationRecord } from '../types';

export const MINUTE_MS = 60 * 1000;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;
export const WEEK_MS = 7 * DAY_MS;

/** Local midnight at the start of the day that contains [now]. */
export function startOfDay(now: number): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Newest first. Rows that arrive later sit on top. */
export function sortNewestFirst(
  records: NotificationRecord[],
): NotificationRecord[] {
  return [...records].sort(
    (a, b) => b.lastSeen - a.lastSeen || b.id - a.id,
  );
}

/** Smart ranking: starred notifications first, then newest first. */
export function rankByImportance(
  records: NotificationRecord[],
): NotificationRecord[] {
  return [...records].sort((a, b) => {
    if (a.important !== b.important) {
      return a.important ? -1 : 1;
    }
    return b.lastSeen - a.lastSeen || b.id - a.id;
  });
}

export type HistoryFilter = {
  query?: string;
  appPackage?: string | null;
};

/**
 * Keep records that match the search text and the selected app.
 * Search looks at title, body and app name, and ignores letter case.
 */
export function filterNotifications(
  records: NotificationRecord[],
  filter: HistoryFilter = {},
): NotificationRecord[] {
  const query = (filter.query ?? '').trim().toLowerCase();
  const appPackage = filter.appPackage ?? null;

  return records.filter(record => {
    if (appPackage && record.packageName !== appPackage) {
      return false;
    }
    if (!query) {
      return true;
    }
    return (
      record.title.toLowerCase().includes(query) ||
      record.body.toLowerCase().includes(query) ||
      record.appLabel.toLowerCase().includes(query)
    );
  });
}

/**
 * Count notifications per app: total, today and the last 7 days.
 * A folded repeat counts as many notifications as it says in repeatCount.
 * Sorted by today's count, then the 7-day count, then the total.
 */
export function appSummaries(
  records: NotificationRecord[],
  now: number = Date.now(),
): AppSummary[] {
  const dayStart = startOfDay(now);
  const weekStart = now - WEEK_MS;
  const byPackage = new Map<string, AppSummary>();

  for (const record of records) {
    let summary = byPackage.get(record.packageName);
    if (!summary) {
      summary = {
        packageName: record.packageName,
        appLabel: record.appLabel,
        total: 0,
        today: 0,
        week: 0,
        lastSeen: record.lastSeen,
      };
      byPackage.set(record.packageName, summary);
    }
    summary.total += record.repeatCount;
    if (record.lastSeen >= dayStart) {
      summary.today += record.repeatCount;
    }
    if (record.lastSeen >= weekStart) {
      summary.week += record.repeatCount;
    }
    if (record.lastSeen > summary.lastSeen) {
      summary.lastSeen = record.lastSeen;
    }
    summary.appLabel = record.appLabel;
  }

  return [...byPackage.values()].sort(
    (a, b) =>
      b.today - a.today ||
      b.week - a.week ||
      b.total - a.total ||
      a.appLabel.localeCompare(b.appLabel),
  );
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

function clockTime(date: Date): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** Short, friendly time label: "Just now", "12m ago", "3h ago", "Yesterday 21:40", "Dec 3, 09:15". */
export function formatRelative(
  timestamp: number,
  now: number = Date.now(),
): string {
  const diff = Math.max(0, now - timestamp);
  if (diff < MINUTE_MS) {
    return 'Just now';
  }
  if (diff < HOUR_MS) {
    return `${Math.floor(diff / MINUTE_MS)}m ago`;
  }
  if (diff < DAY_MS) {
    return `${Math.floor(diff / HOUR_MS)}h ago`;
  }
  const date = new Date(timestamp);
  const dayDiff = Math.round((startOfDay(now) - startOfDay(timestamp)) / DAY_MS);
  if (dayDiff === 1) {
    return `Yesterday ${clockTime(date)}`;
  }
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${clockTime(date)}`;
}
