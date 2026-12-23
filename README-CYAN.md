 # CoCoS_CLIENT — Cyan Edition (fresh rebuild)

This branch is a clean Android launcher/UI foundation, separate from older purple/green prototypes.

## Implemented in this first build
- Native Android launcher screen.
- Launches installed Minecraft Bedrock package (com.mojang.minecraftpe) when present.
- Five categories and all 66 module names.
- Per-module switches and editable settings persisted with SharedPreferences.
- Dark navy/cyan theme and crown wordmark.

## Important limitation
The switches and settings currently store client configuration only. They do not inject code into Minecraft or implement gameplay cheats. Bedrock gameplay features require a separately engineered, version-compatible integration and must be verified on the exact Minecraft build/device. Do not label UI toggles as functioning in-game modules until that integration exists.

## Build
See .github/workflows/build-cyan-apk.yml
