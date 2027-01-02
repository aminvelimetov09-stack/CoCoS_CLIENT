# CoCoS_CLIENT native loader prototype

This branch contains the first native integration path for LeviLauncher Android.

## What is implemented in this slice

- A native Preloader mod entry built for Android `arm64-v8a`.
- A branded cyan/brown coconut floating button registered through the in-game Mod Menu API.
- The button requests the host Mod Menu to open; this is not an Android `SYSTEM_ALERT_WINDOW` overlay.
- A separate `CoCoS Settings` module owns the button, so disabling that module hides the floating button and re-enabling it restores the button through the host Mod Menu's native module state.
- A native Mod Menu V2 schema with the five requested categories: Combat, Movement, Render, Player, and World.
- The native Custom Crosshair is implemented as a centered four-segment HUD overlay, with size, gap, and thickness settings; its module toggle clears/restores the overlay.
- The remaining catalog entries are registered as disabled informational entries until each gameplay implementation is separately connected and tested. They do not pretend to be working toggles.

See [COMPATIBILITY.md](COMPATIBILITY.md) for the important Minecraft 1.21.80 runtime-signature gap and the required device checks.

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
Android device running the target Minecraft build. The current slice is not the
finished CoCoS_CLIENT launcher and does not contain working gameplay modules.


## CoCoS_CLIENT APK handoff

The single-APK workflow now compiles this ARM64 Preloader module, validates the
`.levipack` package, and embeds it in the CoCoS_CLIENT APK. On first Play, the
app hands that package to LeviLauncher for import. After the user confirms that
the mod is installed and enabled for the intended Minecraft instance, Play opens
the `minecraft://` Quick Launch URI handled by LeviLauncher. This is a one-time
import step; subsequent launches use the selected LeviLauncher instance.
LeviLauncher must be installed separately and the user must select a compatible
Minecraft version.

This handoff does not prove that the in-game button or menu is visible on every
Minecraft build. The runtime-signature gap described in `COMPATIBILITY.md` and
real-device verification still apply.

## Automated Android build

The repository workflow `build-native-cocos.yml` compiles `libcocos_native.so` for `arm64-v8a`, packages it as `CoCoS_CLIENT-native-arm64.levipack`, and validates the package layout and ELF architecture. Importing this package and loading it in Minecraft requires the Android LeviLauncher host. This package does not turn the standalone CoCoS_CLIENT APK into a native game loader and does not bypass the host's mod installation step.
