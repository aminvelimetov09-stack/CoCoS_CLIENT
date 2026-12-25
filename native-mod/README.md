# CoCoS_CLIENT native loader probe

This is the first native integration slice for LeviLauncher Android. It is deliberately
only a loader/UI-registration probe; it is **not** a working gameplay cheat and does
not yet implement the required coconut menu or the 66 gameplay modules.

## Build target

- Android NDK with CMake 3.22+
- Android ABI: arm64-v8a
- Preloader SDK: pinned to 0.2.2
- Minecraft target declared in manifest: 1.21.80

Build from this directory with the Android NDK CMake toolchain and package the
resulting `libcocos_native.so` beside `manifest.json` as a `.levipack`.
The SDK release does not expose the menu-open/menu-visibility methods documented
on its moving main branch, so this probe does not call those unavailable APIs.

A successful compile proves only that the native module builds. Actual loading,
UI visibility on the Minecraft main menu, touch interaction, and game-version
compatibility still require an Android device running the target Minecraft build.
