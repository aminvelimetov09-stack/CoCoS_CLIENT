# CoCoS_CLIENT compatibility notes

## Current native probe

- Package target declared by this branch: Minecraft Bedrock 1.21.80.
- Native binary ABI: Android arm64-v8a.
- Preloader API revision: `cc08b40a31471d3e2dedb267f5f17b28da2b0604`, the revision bundled with LeviLauncher Android v1.7.8.
- Build and package validation do not prove runtime compatibility.

## Important 1.21.80 runtime-hook gap

The signature-rules asset shipped by the pinned LeviLauncher Android v1.7.8 release contains rules for 1.26.30, 1.26.40, 1.26.50, 1.26.60, and 1.26.70. It does not contain a 1.21.80 rule.

The Preloader runtime uses these signatures to identify Minecraft menu/HUD functions. When the signatures are unavailable or incomplete, its own runtime code logs that game-only overlays remain hidden. Therefore this branch must not claim that its floating control, HUD, or in-game menu is verified on Minecraft 1.21.80.

The native library may still compile and may be loadable by a compatible host, but actual visibility and interaction on 1.21.80 remain unverified. Do not invent offsets or copy signatures from another game version. A real 1.21.80 signature set must be derived and tested against the exact target `libminecraftpe.so` before enabling game hooks.

## Required device verification

1. Confirm the official Minecraft package and exact 1.21.80 build are installed.
2. Install the matching LeviLauncher/Preloader host and load the CoCoS `.levipack`.
3. Verify native mod load/enable logs and absence of ABI or symbol errors.
4. Verify the coconut button on the Minecraft main menu before entering a world.
5. Verify touch opens the host menu and that the button's settings module hides/restores it.
6. Verify the same behavior in a world and on the Phoenix server.
7. Only after those checks, begin enabling gameplay hooks and marking individual features active.
