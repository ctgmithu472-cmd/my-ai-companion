# My AI Companion

A mobile-friendly, age-appropriate Bangla companion starter/PWA.

## Implemented in the current demo
- Responsive Bangla chat interface with simple scripted replies in Offline mode.
- Browser speech recognition and text-to-speech where the browser supports them.
- Optional hands-free browser voice chat mode; Offline mode uses scripted replies.
- Configurable Online mode that sends recent chat messages to a user-configured HTTPS Worker endpoint.
- Cloudflare Worker proxy template in `worker/worker.js`; provider API key stays server-side as a Worker Secret.
- Offline app-shell caching with a service worker.
- Local browser storage for the demo chat, selected outfit, and Worker URL.
- Korean-drama-inspired fictional avatar with blinking and speech-synchronized mouth animation, plus a local camera preview.
- Dress Studio with modest preset outfit labels and a custom outfit text field.
- Three.js GLB/GLTF 3D viewer with touch orbit and zoom controls.
- User-selected GLB model stored locally in browser IndexedDB; model is not uploaded to the server.
- PWA manifest and SVG app icon.

## Configure free-tier Cloudflare Workers AI (no provider API key)
1. Open the **separate** `my-ai-companion` Worker in Cloudflare. Do not reuse a Worker belonging to another project.
2. Replace its code with the current `worker/worker.js` from this repository and deploy it.
3. In the Worker settings, open **Bindings** (sometimes shown under Settings → Bindings and Resources), choose **Add binding → Workers AI**, and set the variable name to exactly `AI`. Save the binding and deploy if Cloudflare asks.
4. Keep the Worker variable `ALLOWED_ORIGIN` set to the exact published origin `https://ctgmithu472-cmd.github.io` (no trailing slash).
5. No `AI_API_KEY` secret is needed when the `AI` binding is active. The default model is `@cf/qwen/qwen3.8-27b`.
6. In the app, paste the Worker URL ending in `/chat`, press Save, then Test. The health test should report that AI is configured. Switch to Online mode and send a short test message.

Cloudflare Workers AI currently documents a free allocation of 10,000 Neurons per day on Workers Free; usage above this requires a paid plan, and some models may have additional restrictions. Availability and quotas can change. See https://developers.cloudflare.com/workers-ai/platform/pricing/ and https://developers.cloudflare.com/workers-ai/configuration/bindings/.

The legacy `AI_API_KEY` secret mode remains supported as an optional fallback. Never put a provider key in `index.html`, GitHub, or the chat app. The Worker checks the configured browser origin and validates message size/history. Add Cloudflare rate limiting before public production use.

## Important limitations
- Real AI remains inactive until the separate Worker has a working Workers AI binding or optional provider secret configured.
- The 3D viewer can display a user-selected GLB/GLTF file. The included Hana model must be selected once on each device unless a hosted asset is added to the site.
- The uploaded GLB contains no embedded animation; 3D lip-sync/blinking is not implemented yet. The CSS fallback avatar still has simple blinking and mouth animation; it is not a real video call.
- Camera preview is local to the device; it does not record or upload video.
- Outfit selection saves a label; it does not generate or change an avatar image.
- No account login or cloud sync.
- An Android debug APK build workflow is now included at `.github/workflows/build-android-apk.yml`; it must complete successfully before an installable APK artifact exists.\n- The current avatar call is turn-by-turn browser speech recognition + text-to-speech, not a continuous real-time WebRTC video call. Speech recognition availability depends on the browser/device; test in Android Chrome. The optional camera preview is local only.
- External AI/video services may have usage limits or costs; a free unlimited service cannot be promised.

## Run
Enable GitHub Pages for the main branch and root folder, then open the published HTTPS site in Android Chrome. Use the browser's Add to Home screen / Install app option when available.

## Safety and privacy
Online messages are sent to the configured Worker and AI provider. Do not send passwords, private documents, or other sensitive information. The demo stores chat locally in this browser; use the clear-chat control to remove the displayed chat and its saved chat copy. The saved Worker URL is also stored locally and can be cleared from browser site data.

## Next engineering steps
1. Add account/security and clear-data controls before any cloud conversation storage.
2. Select and integrate a compliant avatar/video provider; test consent, latency, and cost.
3. Add an Android wrapper/build workflow and test the APK on a real device.
4. Test online/offline behavior, CORS, voice support, and accessibility on Android browsers.

This is a starter/PWA, not a finished production AI service.
