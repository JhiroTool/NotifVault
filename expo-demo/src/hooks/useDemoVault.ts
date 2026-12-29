import { useCallback, useState } from 'react';
import { sortNewestFirst } from '../domain/notifications';
import type { NotificationRecord } from '../types';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

type Seed = {
  id: number;
  packageName: string;
  appLabel: string;
  title: string;
  body: string;
  /** How long ago it was last seen, relative to the moment the demo opens. */
  ago: number;
  repeatCount?: number;
  important?: boolean;
};

/** Sample notifications for the Expo Go demo. They look like a normal phone day. */
const SEEDS: Seed[] = [
  {
    id: 1,
    packageName: 'com.example.chat',
    appLabel: 'Chat',
    title: 'Mama',
    body: 'Call me when you can. We need to talk about the weekend.',
    ago: 4 * MINUTE,
    repeatCount: 3,
  },
  {
    id: 2,
    packageName: 'com.example.bank',
    appLabel: 'Bank',
    title: 'Payment received',
    body: 'PHP 2,500.00 was credited to your account ending in 4821.',
    ago: 35 * MINUTE,
    important: true,
  },
  {
    id: 3,
    packageName: 'com.example.shop',
    appLabel: 'Shopee',
    title: 'Your parcel is out for delivery',
    body: 'The rider will arrive today. Keep your phone nearby.',
    ago: 2 * HOUR,
  },
  {
    id: 4,
    packageName: 'com.example.social',
    appLabel: 'Social',
    title: 'Aira tagged you in a photo',
    body: 'You were tagged in a photo from the CS block party.',
    ago: 3 * HOUR,
    repeatCount: 12,
  },
  {
    id: 5,
    packageName: 'com.example.mail',
    appLabel: 'Mail',
    title: 'Scholarship application received',
    body: 'We received your application for the BSIT scholarship. Expect an email within 5 working days.',
    ago: 5 * HOUR,
    important: true,
  },
  {
    id: 6,
    packageName: 'com.example.chat',
    appLabel: 'Chat',
    title: 'Thesis Group',
    body: 'Jhiro: I pushed the Chapter 3 draft. Please review tonight.',
    ago: 7 * HOUR,
    repeatCount: 8,
  },
  {
    id: 7,
    packageName: 'com.example.news',
    appLabel: 'Daily News',
    title: 'Morning briefing',
    body: 'Fuel prices go up again next week. Here is what it means for commuters.',
    ago: 1 * DAY + 2 * HOUR,
    repeatCount: 5,
  },
  {
    id: 8,
    packageName: 'com.example.social',
    appLabel: 'Social',
    title: 'Kim posted a new story',
    body: 'Tap to see the story.',
    ago: 1 * DAY + 6 * HOUR,
    repeatCount: 21,
  },
  {
    id: 9,
    packageName: 'com.example.delivery',
    appLabel: 'Food Delivery',
    title: '50% off your next order',
    body: 'Use the code SAVE50 before midnight.',
    ago: 2 * DAY,
    repeatCount: 4,
  },
  {
    id: 10,
    packageName: 'com.example.bank',
    appLabel: 'Bank',
    title: 'One-time password',
    body: 'Your OTP is 482913. Do not share it with anyone.',
    ago: 3 * DAY,
    repeatCount: 2,
  },
  {
    id: 11,
    packageName: 'com.example.shop',
    appLabel: 'Shopee',
    title: 'Flash sale starts now',
    body: 'Up to 70% off on gadgets until 2 PM.',
    ago: 4 * DAY,
    repeatCount: 9,
  },
  {
    id: 12,
    packageName: 'com.example.news',
    appLabel: 'Daily News',
    title: 'Classes suspended tomorrow',
    body: 'Malacañang suspends classes in Metro Manila due to heavy rain.',
    ago: 1 * DAY + 10 * HOUR,
    important: true,
  },
  {
    id: 13,
    packageName: 'com.example.mail',
    appLabel: 'Mail',
    title: 'Your monthly statement is ready',
    body: 'View your e-statement for November.',
    ago: 9 * DAY,
  },
  {
    id: 14,
    packageName: 'com.example.delivery',
    appLabel: 'Food Delivery',
    title: 'Your order arrived',
    body: 'Enjoy your meal! Rate your rider.',
    ago: 8 * DAY,
    repeatCount: 2,
  },
];

function seedRecords(now: number): NotificationRecord[] {
  const records = SEEDS.map(seed => {
    const lastSeen = now - seed.ago;
    const repeatCount = seed.repeatCount ?? 1;
    return {
      id: seed.id,
      packageName: seed.packageName,
      appLabel: seed.appLabel,
      title: seed.title,
      body: seed.body,
      // The first one came in a little before the last one for folded repeats.
      timestamp: lastSeen - (repeatCount - 1) * 20 * MINUTE,
      lastSeen,
      repeatCount,
      important: seed.important ?? false,
    };
  });
  return sortNewestFirst(records);
}

export type DemoVault = {
  records: NotificationRecord[];
  icons: Record<string, string>;
  toggleImportant: (record: NotificationRecord) => void;
};

/**
 * In-memory stand-in for useVault. Same shape as the real hook, but the data is
 * sample data and stars live only until the app closes.
 */
export function useDemoVault(): DemoVault {
  const [records, setRecords] = useState<NotificationRecord[]>(() =>
    seedRecords(Date.now()),
  );

  const toggleImportant = useCallback((record: NotificationRecord) => {
    setRecords(previous =>
      previous.map(item =>
        item.id === record.id
          ? { ...item, important: !item.important }
          : item,
      ),
    );
  }, []);

  return { records, icons: {}, toggleImportant };
}
