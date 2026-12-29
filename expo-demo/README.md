# NotifVault Demo (Expo Go)

This is a demo of NotifVault that runs inside **Expo Go**. It shows the same screens as the real app: History, Important and Noise.

The data is sample data kept in memory. This demo **cannot read real phone notifications**. Expo Go cannot load the custom Kotlin listener that the real app uses. Stars reset when you close the demo.

## Run it in Expo Go

```bash
cd expo-demo
npm install
npx expo start
```

1. Install **Expo Go** from the Play Store on your Android phone.
2. Make sure the phone and the computer are on the same Wi-Fi.
3. Open Expo Go and scan the QR code from the terminal.
4. If the phone cannot reach the computer, run `npx expo start --tunnel` instead.

## What to try

- **History:** search for "mama" or "OTP". Tap a chip to filter by app. The chips show each app's total.
- **Important:** switch between "Starred" and "Ranked". Tap a star on a card to see it move in Ranked.
- **Noise:** see which sample apps sent the most notifications today and in the last 7 days.

## Real app

To capture real notifications, install the real NotifVault app from the parent folder. See `../README.md`.
