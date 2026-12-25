# My AI Companion

A mobile-friendly, age-appropriate Bangla companion starter/PWA.

## Implemented in the current demo
- Responsive Bangla chat interface with simple scripted replies (not a real AI model).
- Browser speech recognition and text-to-speech where the browser supports them.
- Optional hands-free browser voice chat mode using speech recognition and spoken scripted replies (not a real AI conversation).
- Offline app-shell caching with a service worker.
- Local browser storage for the demo chat and selected outfit.
- Korean-drama-inspired avatar placeholder and a call-preview panel.
- Dress Studio with preset outfit labels and a custom outfit text field.
- PWA manifest and SVG app icon.

## Not implemented yet
- No real AI backend or online model connection.
- No generated photorealistic talking avatar.
- User-controlled local camera preview is available after browser permission; it is not a live video call and does not record or upload video.
- Outfit selection currently saves a label; it does not generate or change an avatar image.
- No account login or cloud sync.
- No Android APK has been built from this repository yet.

## Run
Enable GitHub Pages for the main branch and root folder, then open the published HTTPS site in Android Chrome. Use the browser's Add to Home screen / Install app option when available.

## Next engineering steps
1. Add a server-side AI endpoint and configure its secret safely (never put API keys in index.html).
2. Add optional user-controlled account/security and clear-data controls before storing personal conversations online.
3. Select and integrate a compliant avatar/video provider; test latency, consent, and cost.
4. Add an Android wrapper/build workflow and test the APK on a real device.
5. Test offline caching, voice support, and accessibility on Android browsers.

This is a demo/PWA starter, not a finished production AI service. Features that require external AI/video services may have usage limits or costs; a fully free unlimited service cannot be promised.
