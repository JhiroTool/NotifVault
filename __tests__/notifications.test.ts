import {
  appSummaries,
  filterNotifications,
  formatRelative,
  rankByImportance,
  sortNewestFirst,
} from '../src/domain/notifications';
import type { NotificationRecord } from '../src/types';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const NOW = new Date(2026, 11, 29, 12, 0, 0).getTime();

function make(
  id: number,
  patch: Partial<NotificationRecord> = {},
): NotificationRecord {
  return {
    id,
    packageName: 'com.example.chat',
    appLabel: 'Chat',
    title: 'Title',
    body: 'Body',
    timestamp: NOW - HOUR,
    lastSeen: NOW - HOUR,
    repeatCount: 1,
    important: false,
    ...patch,
  };
}

describe('filterNotifications', () => {
  const records = [
    make(1, { title: 'Mama', body: 'Call me when you can' }),
    make(2, {
      packageName: 'com.example.bank',
      appLabel: 'Bank',
      title: 'Payment received',
      body: 'PHP 500 was credited',
    }),
    make(3, { title: 'Group chat', body: 'See you at 6' }),
  ];

  it('returns everything when there is no query and no app filter', () => {
    expect(filterNotifications(records)).toHaveLength(3);
    expect(filterNotifications(records, { query: '   ' })).toHaveLength(3);
  });

  it('matches title, body and app name without caring about case', () => {
    expect(filterNotifications(records, { query: 'MAMA' }).map(r => r.id)).toEqual([1]);
    expect(filterNotifications(records, { query: 'credited' }).map(r => r.id)).toEqual([2]);
    expect(filterNotifications(records, { query: 'bank' }).map(r => r.id)).toEqual([2]);
  });

  it('filters by app package', () => {
    expect(
      filterNotifications(records, { appPackage: 'com.example.chat' }).map(r => r.id),
    ).toEqual([1, 3]);
  });

  it('combines search and app filter', () => {
    expect(
      filterNotifications(records, {
        query: '6',
        appPackage: 'com.example.chat',
      }).map(r => r.id),
    ).toEqual([3]);
  });

  it('returns nothing when no record matches', () => {
    expect(filterNotifications(records, { query: 'zzz' })).toEqual([]);
  });
});

describe('ordering', () => {
  it('sortNewestFirst puts the latest lastSeen on top', () => {
    const records = [
      make(1, { lastSeen: NOW - 3 * HOUR }),
      make(2, { lastSeen: NOW - 5 * MINUTE }),
      make(3, { lastSeen: NOW - HOUR }),
    ];
    expect(sortNewestFirst(records).map(r => r.id)).toEqual([2, 3, 1]);
  });

  it('sortNewestFirst does not change the input order', () => {
    const records = [make(1, { lastSeen: 1 }), make(2, { lastSeen: 2 })];
    sortNewestFirst(records);
    expect(records.map(r => r.id)).toEqual([1, 2]);
  });

  it('rankByImportance puts starred first, then newest', () => {
    const records = [
      make(1, { lastSeen: NOW - MINUTE }),
      make(2, { lastSeen: NOW - 5 * HOUR, important: true }),
      make(3, { lastSeen: NOW - 2 * HOUR }),
      make(4, { lastSeen: NOW - 3 * HOUR, important: true }),
    ];
    expect(rankByImportance(records).map(r => r.id)).toEqual([4, 2, 1, 3]);
  });
});

describe('appSummaries', () => {
  it('counts repeats, today, the last 7 days and the total per app', () => {
    const records = [
      // Chat: 2 repeats this morning, 1 repeat three days ago, 1 ten days ago.
      make(1, { lastSeen: NOW - HOUR, repeatCount: 2 }),
      make(2, { lastSeen: NOW - 3 * 24 * HOUR, repeatCount: 1 }),
      make(3, { lastSeen: NOW - 10 * 24 * HOUR, repeatCount: 1 }),
      // Bank: one notification today.
      make(4, {
        packageName: 'com.example.bank',
        appLabel: 'Bank',
        lastSeen: NOW - 2 * HOUR,
        repeatCount: 1,
      }),
    ];
    const [chat, bank] = appSummaries(records, NOW);
    expect(chat).toMatchObject({
      packageName: 'com.example.chat',
      appLabel: 'Chat',
      today: 2,
      week: 3,
      total: 4,
    });
    expect(bank).toMatchObject({
      packageName: 'com.example.bank',
      appLabel: 'Bank',
      today: 1,
      week: 1,
      total: 1,
    });
  });

  it('sorts by today, then week, then total', () => {
    const records = [
      make(1, { packageName: 'a', appLabel: 'A', lastSeen: NOW - 10 * 24 * HOUR }),
      make(2, { packageName: 'b', appLabel: 'B', lastSeen: NOW - HOUR }),
      make(3, { packageName: 'c', appLabel: 'C', lastSeen: NOW - 2 * HOUR, repeatCount: 3 }),
    ];
    expect(appSummaries(records, NOW).map(s => s.packageName)).toEqual(['c', 'b', 'a']);
  });

  it('returns an empty list for no records', () => {
    expect(appSummaries([], NOW)).toEqual([]);
  });
});

describe('formatRelative', () => {
  it('formats recent times', () => {
    expect(formatRelative(NOW - 10 * 1000, NOW)).toBe('Just now');
    expect(formatRelative(NOW - 5 * MINUTE, NOW)).toBe('5m ago');
    expect(formatRelative(NOW - 3 * HOUR, NOW)).toBe('3h ago');
  });

  it('formats yesterday and older dates', () => {
    const yesterday = new Date(2026, 11, 28, 9, 0, 0).getTime();
    expect(formatRelative(yesterday, NOW)).toBe('Yesterday 09:00');
    const older = new Date(2026, 11, 3, 9, 15, 0).getTime();
    expect(formatRelative(older, NOW)).toBe('Dec 3, 09:15');
  });
});
