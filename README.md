# AirNano 4-Channel Airlift Controller (`rudysoobran/aeronano-apk`)

4-relay Arduino Uno and M5Stack Core2 AWS Bluetooth air suspension controller dashboard with interactive chassis controls, wiring schematic, and separate M5 Core2 and Arduino Uno `.ino` firmware downloads.

## Direct Android Debug APK Download

Once pushed to GitHub, the workflow automatically builds and publishes the debug APK:

- **Direct Latest Debug APK**: https://github.com/rudysoobran/aeronano-apk/releases/latest/download/AeroNano-8CH-debug.apk
- **GitHub Releases**: https://github.com/rudysoobran/aeronano-apk/releases
- **GitHub Actions Builds**: https://github.com/rudysoobran/aeronano-apk/actions/workflows/build-debug-apk.yml

## Automated APK Build Workflow

The workflow at `.github/workflows/build-debug-apk.yml` triggers automatically on:
- Every push to `main` or `master`
- Every version tag (`v*`)
- Manual trigger via **Actions → Build & Release Android Debug APK → Run workflow**

Each build:
1. Builds the Vite production bundle (`npm run build`)
2. Syncs the Capacitor Android project (`npx cap sync android`)
3. Compiles the debug APK (`./gradlew assembleDebug`)
4. Uploads `AeroNano-8CH-debug.apk` to GitHub Actions Artifacts and publishes it to GitHub Releases.
