# CoCoS_CLIENT — Cyan Edition

Android launcher foundation for Minecraft Bedrock.

## Implemented
- Native Android launcher with the dark navy / cyan visual theme.
- Crown + K branding and the five-category module menu (66 module labels).
- Opens the installed Minecraft Bedrock app.
- Detects and displays the installed Minecraft package version when Android exposes it.
- Stores local UI preferences in SharedPreferences.

## Version numbering
Minecraft changed its version numbering in 2026: Bedrock releases use the year prefix (for example, 26.x) rather than continuing the old 1.21.x series. The launcher recognizes version strings containing 1.21.x, 1.26.x, or 26.x for display purposes. This is package-version detection only; it is **not** proof that gameplay modules work on those versions.

## Not implemented yet
- The key-entry/server activation flow is unavailable until a real key-validation backend is configured.
- Module switches and settings are local UI preferences. They do not inject code into Minecraft or change gameplay.
- No compatibility matrix or in-game module integration has been tested on every Bedrock build/device.

Do not advertise any module as working in-game until its implementation and runtime testing exist.

## Build
GitHub Actions workflow: `.github/workflows/build-cyan-apk.yml`.
