# CoCoS_CLIENT native loader probe

This is the first native integration slice for LeviLauncher Android. It is deliberately
only a loader/UI-registration probe; it is **not** a working gameplay cheat and does
not yet implement the complete five-section menu or the 66 gameplay modules.

## Build target

- Android NDK 28.2.13676358 with CMake 3.22+
- Android ABI: arm64-v8a
- Preloader SDK: pinned to the exact source revision bundled by LeviLauncher Android v1.7.8
- Minecraft target declared in manifest: 1.21.80

The native lifecycle registers a CoCoS_CLIENT module and a branded vector coconut
button through the Preloader Mod Menu API. The button callback requests that the
host Mod Menu open. This is a native-loader UI integration path, not an Android
SYSTEM_ALERT_WINDOW bubble.

Build from this directory with the Android NDK CMake toolchain and package the
resulting `libcocos_native.so` with `manifest.json` as a `.levipack`.
Run `python3 validate_package.py` to validate the source manifest and
`python3 validate_package.py path/to/package.levipack` to validate the archive
layout and ARM64 ELF header.

A successful compile and package validation prove only that the native module
builds and is structurally packaged. Actual loading, visibility on the Minecraft
main menu, touch interaction, and game-version compatibility still require an
Android device running the target Minecraft build.
