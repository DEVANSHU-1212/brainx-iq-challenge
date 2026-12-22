# BRAINX – IQ CHALLENGE: Android Build Guide

The Capacitor Android project is configured in `android/` and synced from Vite's `dist/` build output.

## App Details
- **App Name:** BRAINX – IQ CHALLENGE
- **Application ID:** `com.brainx.iqchallenge`
- **Web Dir:** `dist`
- **Orientation:** Portrait (mobile-first `390×844` scaled with `Phaser.Scale.FIT`)

## Prerequisites (for compiling APK / AAB)
1. Install **Android Studio** (includes the Android SDK and JDK).
2. Set `ANDROID_HOME` (usually `%LOCALAPPDATA%\Android\Sdk`) and ensure `java` is on `PATH`.

## Sync Latest Web Changes into Android
Whenever you update the game code, run:
```bash
npm run android:sync
```

## Build APK / AAB in Android Studio
1. Open the Android project:
   ```bash
   npm run android:open
   ```
2. Wait for Gradle Sync to finish.
3. For a debug APK: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. For Google Play release: **Build → Generate Signed Bundle / APK → Android App Bundle (AAB)**.
