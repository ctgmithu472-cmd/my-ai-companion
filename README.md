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
- Dress Studio with preset outfit labels and a custom outfit text field.
- PWA manifest and SVG app icon.

## Configure real AI (requires an AI provider account and may cost money)
1. Create a **separate** Cloudflare Worker for this My AI Companion project. Do not reuse a Worker belonging to another project.
2. Copy `worker/worker.js` into the new Worker and deploy it.
3. In Worker Settings, add the secret `AI_API_KEY` with your provider API key. Never put this key in `index.html`, GitHub, or the chat app.
4. Add the Worker variable `ALLOWED_ORIGIN` with the exact published origin of this GitHub Pages site, for example `https://YOUR-USERNAME.github.io` (no trailing slash). If the site uses a repository subpath, the origin still ends at the host.
5. Optionally set `AI_MODEL` and `AI_API_URL`. Defaults are `gpt-4o-mini` and the OpenAI-compatible Chat Completions endpoint.
6. In the app, paste the Worker URL ending in `/chat` into Online AI সংযোগ, press Save, then Test. The test calls `/health` and reports whether the Worker and AI secret are configured. Finally switch to Online mode.

The Worker accepts only the configured browser origin, validates message size/history, and never returns the provider secret. This starter has no persistent per-user rate limiter; configure Cloudflare rate limiting before public production use. The proxy is OpenAI-compatible, so another provider must support the same request/response format or the Worker code must be adapted.

## Important limitations
- Real AI remains inactive until a separate Worker is deployed and its provider secret is configured.
- The avatar is a CSS illustration with simple blinking and mouth animation; it is not a photorealistic generated person or real video call.
- Camera preview is local to the device; it does not record or upload video.
- Outfit selection saves a label; it does not generate or change an avatar image.
- No account login or cloud sync.
- No Android APK has been built from this repository yet.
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
