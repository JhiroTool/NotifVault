# NotifVault v1.1.0

NotifVault keeps a local copy of every Android notification: app, icon, title, text and time. Clear your notification shade and your copy stays. Everything is stored on the phone in a local Room/SQLite database. No accounts, no backend, no analytics.

## Download

**NotifVault-v1.1.0.apk** — the installable Android app (debug-signed release build, about 47 MB). It is attached to this release below under **Assets**.

## Install

1. Tap **NotifVault-v1.1.0.apk** below and download it to your Android phone.
2. Open the file. If Android asks, allow "Install unknown apps" for your browser or file manager.
3. Open NotifVault, tap **Open notification access settings**, find **NotifVault** in the list and turn it on.
   Android 13+: if the toggle is greyed out ("Restricted setting"), open **Settings -> Apps -> NotifVault -> top-right menu -> Allow restricted settings**, then try again.
4. Go back to NotifVault. New notifications are saved to History.

## What is inside

- History tab: all saved notifications, newest first, with search and per-app filter chips.
- Important tab: star what matters; Ranked view puts starred items first.
- Noise tab: per-app counts for today, the last 7 days and all time.
- Repeat folding: the same notification from the same app within 6 hours becomes one row with a repeat count.
- Onboarding screen that explains the access and opens the right settings page.
- A separate `expo-demo/` project with sample data that runs in Expo Go.

## Source

The full source code is in the repository: TypeScript screens and logic, and a small Kotlin bridge (`NotificationListenerService`, Room, app icons).

The APK is built by the "Release APK" GitHub Actions workflow from this tag.
