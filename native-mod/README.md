# CoCoS_CLIENT native loader prototype

This branch contains the first native integration path for LeviLauncher Android.

## Implemented native UI functions

- A native Preloader mod entry built for Android `arm64-v8a`.
- A branded cyan/brown coconut floating button registered through the in-game Mod Menu API. Clicking it requests the host Mod Menu to open.
- **CoCoS Settings:** its module toggle shows or hides the floating coconut button through the native Mod Menu API.
- **Client Branding:** an independently switchable native HUD watermark that submits a CoCoS_CLIENT text draw command to the in-game HUD.
- Five categories: Combat, Movement, Render, Player, and World.
- All 66 planned feature names remain visible in the catalogue. Entries other than the two native UI functions above are still disabled informational placeholders until their gameplay implementations exist.

The native HUD watermark is a client-side display feature; it does not modify combat, movement, player state, or server data. The settings toggle and watermark are the only gameplay-adjacent functions implemented in this slice.

## Build target

- Android NDK 28.2.13676358 with CMake 3.22+
- Android ABI: arm64-v8a
- Preloader SDK: pinned to the exact source revision bundled by LeviLauncher Android v1.7.8
- Minecraft target declared in manifest: 1.21.80

Build from this directory with the Android NDK CMake toolchain and package the
resulting `libcocos_native.so` with `manifest.json` as a `.levipack`.

Run `python3 validate_package.py` to validate the source manifest and feature
catalog. Run `python3 validate_package.py path/to/package.levipack` to also
validate the archive layout and ARM64 ELF header.

A successful compile and package validation prove only that the native module
builds and is structurally packaged. Actual loading, visibility on the Minecraft
main menu, touch interaction, and game-version compatibility still require an
Android device running the target Minecraft build. This slice is not the finished
CoCoS_CLIENT launcher and does not contain 66 working gameplay modules.
