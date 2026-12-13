# Pozora Android preflight

This Android port uses the existing application ID, `com.ugurbilgin.poz`. It is an **unsigned engineering build**, not a release.

- Build Web/TypeScript: `bun install --frozen-lockfile && bun run lint && bun run test && bun run build`.
- Synchronize web assets: `bunx cap sync android`.
- With JDK 21 and Android SDK API 36 installed, run `cd android && ./gradlew bundleRelease`. The output is unsigned by design.
- On a physical phone verify cold launch, camera permission denial and retry, switching cameras and background/return, manual gallery save, opt-in autosave, and the share sheet. Also exercise API 28 or lower if those devices are supported. Verify closing the share sheet doesn't report a save.
- Do not disclose a photo to the app's filesystem reader or request broad read access. Android 10+ adds only the current JPEG using MediaStore; Android 7–9 requests legacy write permission only for an explicit export or opt-in.
- Still required before Play upload: use the intended Play Console record and its authorized upload key; agree the Android offer, implement Play Billing with pricing, three-day eligibility, pending/cancelled purchases, verification, and restore; verify with an internal test account. Google Play Data safety, policy URL, listing, and target-market release checks are separate. iOS StoreKit remains unchanged.
