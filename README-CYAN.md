# CoCoS_CLIENT — Cyan Edition

Android launcher foundation for Minecraft Bedrock.

## Implemented
- Native Android launcher with the current dark navy / cyan foundation.
- Five-category module menu with 66 catalog labels.
- Opens the installed Minecraft Bedrock app.
- Detects and displays the installed Minecraft package version when Android exposes it.
- Stores local UI preferences in SharedPreferences.
- A separate LeviLauncher native-mod probe builds for Android ARM64.

## Version and runtime status
The Android package-version display recognizes 1.21.x, 1.26.x, and 26.x strings. This is package-version detection only, not proof of gameplay compatibility.
The native probe targets Bedrock 1.21.80, but its menu hooks are not verified on that build. See `native-mod/COMPATIBILITY.md` before device testing.

## Not implemented / not verified
- The key-entry/server activation flow requires a configured key-validation backend.
- Most module labels are catalog entries, not active gameplay implementations.
- Launcher switches do not inject code into Minecraft. The native probe and the Android companion app are separate build outputs.
- No end-to-end test has been completed on a physical Android device or Phoenix server.

Do not advertise a module as working in-game until its implementation and runtime testing exist.

## Build
The single-APK workflow is `.github/workflows/build-cyan-apk.yml` and runs on pushes to `native-levilauncher-prototype` (or can be started manually from that branch). Its APK artifact is separate from the native LeviLauncher probe artifact.
