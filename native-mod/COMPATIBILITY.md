# CoCoS_CLIENT compatibility notes

## Current native probe

- Package target declared by this branch: Minecraft Bedrock 1.21.80.
- Native binary ABI: Android arm64-v8a.
- Preloader API revision: `cc08b40a31471d3e2dedb267f5f17b28da2b0604`, the revision bundled with LeviLauncher Android v1.7.8.
- The current native UI slice contains a floating menu button, a toggle that shows/hides it, and a HUD watermark toggle. These are host UI features, not proof that gameplay hooks work.
- Build and package validation do not prove runtime compatibility.
- LeviLauncher Android's published requirement is Minecraft 1.21.80 or later; this is a launcher/game-start requirement, not proof that every Preloader menu hook has signatures for every accepted game version ([Android requirements](https://levimc.org/LeviLauncher/android/guide/getting-started), [native-mod developer guide](https://docs.levimc.org/LeviLauncher/android/guide/developer)).

## Important 1.21.80 runtime-hook gap

The signature-rules asset shipped by the pinned LeviLauncher Android v1.7.8 release contains rules for 1.26.30, 1.26.40, 1.26.50, 1.26.60, and 1.26.70. It does not contain a 1.21.80 rule.

The Preloader runtime uses these signatures to identify Minecraft menu/HUD functions. When the signatures are unavailable or incomplete, its own runtime code logs that game-only overlays remain hidden. Therefore this branch must not claim that its floating control, HUD, or in-game menu is verified on Minecraft 1.21.80.

The native library may still compile and may be loadable by a compatible host, but actual visibility and interaction on 1.21.80 remain unverified. LeviLauncher documents native Android mods as `.so` libraries loaded inside the game process; it also recommends testing mods in an isolated version ([native-mod loading](https://levimc.org/LeviLauncher/concepts/mod-loading), [Android mod workflow](https://levimc.org/LeviLauncher/guide/mods-integrations?platform=android)). Do not invent offsets or copy signatures from another game version. A real 1.21.80 signature set must be derived and tested against the exact target `libminecraftpe.so` before enabling game hooks.

## Phoenix server

The two native UI functions do not depend on Phoenix-specific server behavior. This does **not** establish compatibility for combat, movement, inventory, or other gameplay modules. Those require separate Bedrock API/hook implementations and testing on Phoenix; no bypass or anti-cheat compatibility is claimed.

## Required device verification

1. Confirm the official Minecraft package and exact 1.21.80 build are installed.
2. Install the matching LeviLauncher/Preloader host and load the CoCoS `.levipack`.
3. Verify native mod load/enable logs and absence of ABI or symbol errors.
4. Verify the coconut button on the Minecraft main menu before entering a world.
5. Verify touch opens the host menu, the settings module hides/restores the button, and Client Branding draws/removes its watermark.
6. Verify the same UI behavior in a world and on the Phoenix server.
7. Only after those checks, begin enabling gameplay hooks and marking individual features active.
