# Natarajan Pookkadai Mobile App (Android & iOS via Expo)

This mobile wrapper loads the exact same React + Node.js + MongoDB application (`நடராஜன் பூக்கடை`) as a native installable Android APK / Play Store AAB and Apple iPhone App!

## Steps to Run & Build APK
1. Deploy the `client/` website first (e.g., on Vercel for free) and copy your live HTTPS URL.
2. Open `mobile/App.js` and update `WEB_APP_URL` to your live URL.
3. Run:
   ```bash
   cd mobile
   npm install
   npx expo start
   ```
4. Scan the QR code using the **Expo Go** app on Android or iPhone!
5. To build an installable **Android APK**:
   ```bash
   npm install -g eas-cli
   eas login
   eas build -p android --profile preview
   ```
6. Note: Google Play Store requires a one-time $25 fee and Apple App Store requires $99/year. Meanwhile, the built-in **PWA Install App** button works **100% FREE** on Android, iPhone, and Laptop!
