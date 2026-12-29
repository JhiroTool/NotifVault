# NotifVault

A private notification vault for Android. NotifVault listens to every incoming notification and saves a full local copy: app, icon, title, text and time. Clear your notification shade, and your copy stays.

Everything stays on the phone. No backend, no account, no internet permission needed for the vault.

## Download the APK

Get the installable APK from the [Releases page](https://github.com/JhiroTool/NotifVault/releases/latest). It is attached to the release as `NotifVault-v1.1.0.apk`, under **Assets**. The `Release APK` GitHub Actions workflow builds it from source and uploads it to the release.

## What it does

- **Saves every notification** through Android's `NotificationListenerService`. Clearing or dismissing a notification from the shade does not delete it from the vault.
- **Local database (Room / SQLite).** Rows are kept in `notifvault.db` in the app's private storage.
- **Folds repeats.** If the same app sends the same title and body again within 6 hours, the saved row is updated and its `repeatCount` goes up (shown as `3×` on the card).
- **History tab.** All notifications, newest first. Search by title, body or app name. Filter by app with the chips row. Each chip shows that app's total count.
- **Important tab.** Tap the star on any card. "Starred" shows only starred items. "Ranked" shows everything with starred items first, then newest.
- **Noise tab.** Each app with how many notifications it sent today, in the last 7 days, and all time, sorted by today's count, with a bar for the 7-day count.
- **Calm UI.** One accent colour, one star colour, no clutter.
- **Onboarding screen.** Explains what notification access is for and what happens to the data, with a button that opens the right system settings page.

## How it is built

| Layer | Where | What it does |
|---|---|---|
| App (TypeScript + React Native) | `App.tsx`, `src/` | All screens, search, app filter, per-app counts, ranking, star state |
| Native bridge (Kotlin) | `android/app/src/main/java/com/notifvault/NotifVaultModule.kt` | Checks access, opens settings, reads saved rows, toggles stars, returns app icons |
| Listener (Kotlin) | `android/app/src/main/java/com/notifvault/vault/VaultListenerService.kt` | Receives posted notifications and hands them to the repository |
| Storage (Room / SQLite) | `android/app/src/main/java/com/notifvault/vault/` | `NotificationEntity`, `NotificationDao`, `VaultDatabase`, `VaultRepository` |

Android only allows a native service to read notifications, so that small part is Kotlin. The app itself, including all logic for search, filters, counts and ranking, is TypeScript.

## Expo Go demo

`expo-demo/` is a separate Expo project that runs in **Expo Go** with sample notifications. It shows the same History, Important and Noise screens. It cannot read real phone notifications. Steps: see [expo-demo/README.md](expo-demo/README.md).

## Real app: Expo Go is not supported

NotifVault does **not** run in Expo Go. Expo Go only runs JavaScript and the modules built into it. It cannot load custom Kotlin code, and Android needs custom Kotlin code (`NotificationListenerService`) to read notifications. This project is a plain React Native app, so it runs as a normal Android app: with `npm run android` or from an APK. To use Expo tooling later, you would need an Expo development build, not Expo Go.

## Install on your phone

### Option A: use the built APK

1. Open the [Releases page](https://github.com/JhiroTool/NotifVault/releases/latest) on your phone and download `NotifVault-v1.1.0.apk` from **Assets**. Or build it yourself (see below).
2. Open the APK file on your phone. Allow "Install unknown apps" for the file manager or browser if Android asks.
3. Open NotifVault.

### Option B: build and install from your computer

Requirements: Node 20+, JDK 17, Android SDK (platform 36, build tools 36.0.0), and either a phone with USB debugging on or an Android Studio emulator.

```bash
npm install
npm run android        # builds, installs on the connected device and starts Metro
```

For a standalone APK that does not need Metro:

```bash
npm run apk            # debug APK -> android/app/build/outputs/apk/debug/app-debug.apk
cd android && ./gradlew assembleRelease   # release APK -> android/app/build/outputs/apk/release/app-release.apk
```

The release build is signed with the debug key from the template. Make your own keystore before you publish it anywhere.

## Grant notification access

You must grant this once. Android revokes it if you uninstall the app.

1. Open NotifVault. The onboarding screen explains why the access is needed.
2. Tap **Open notification access settings**.
3. Find **NotifVault** in the list and turn it on. Confirm the Android warning.
4. Go back to NotifVault. The History tab opens.

Where the setting lives on most phones: **Settings → Notifications → Special app access → Notification access** (Samsung: Settings → Notifications → Advanced settings → Notification access; some phones: Settings → Apps → Special access → Notification access).

**Android 13 and newer, sideloaded APK:** Android may grey out the toggle with the text "Restricted setting". To unlock it: open **Settings → Apps → NotifVault → ⋮ (top right) → Allow restricted settings**, then try the toggle again.

## Privacy

- No network calls. No analytics. No accounts.
- The release manifest still has React Native's default `INTERNET` permission; the app does not use it for data. Remove it only if you are sure you do not need Metro or dev tools.
- Saved data lives in the app's private database. Uninstalling the app deletes it.

## Tests and checks

```bash
npm run typecheck      # TypeScript
npm test               # Jest: domain logic + onboarding render
cd android && ./gradlew assembleDebug
```

## Limits to know

- Group summary notifications ("3 new messages") are skipped, so the real messages are not counted twice.
- Notifications with no title and no text (for example ongoing download progress) are skipped.
- Repeats are folded only when app, title and body are the same and the last one was within 6 hours. Chat messages with new text each time appear as separate rows.
- Notifications sent while notification access is off are not saved. Android does not replay them.

## Project layout

```
App.tsx                     App shell, tabs, loading and onboarding switch
src/
  domain/notifications.ts   Pure logic: search, filter, counts, ranking, time labels
  native/notifVault.ts      Typed wrapper around the Kotlin bridge
  hooks/useVault.ts         Loads data, listens for changes, toggles stars
  screens/                  Onboarding, History, Important, Noise
  components/               Cards, search bar, chips, tab bar, app icon
  theme.ts                  Colours, spacing, radii
android/app/src/main/java/com/notifvault/
  NotifVaultModule.kt       Bridge methods for the TypeScript app
  vault/                    Listener service, Room database, repository
__tests__/                  Jest tests
.github/workflows/
  release-apk.yml           Builds the release APK and attaches it to the GitHub release
scripts/
  make-icons.mjs            Generates the PNG launcher icons
```
