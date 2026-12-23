# CoCoS_CLIENT Gameplay Pack

Target: Minecraft Bedrock 1.21.80. This is an experimental Behavior Pack using the official Bedrock Script API; it is not a native client injector.

## Install

1. Download the `CoCoS_CLIENT-Gameplay-Pack` artifact from the successful **Build CoCoS_CLIENT Cyan APK** GitHub Actions run.
2. Import the `.mcpack` file into Minecraft.
3. Open the target world's settings, enable the CoCoS_CLIENT behavior pack, and activate any required Script API experiments exposed by that Minecraft build.
4. Enter the world and use `!cocos menu` in chat.

## Implemented pack functions

- HUD: player coordinates in the action bar; can be hidden in settings.
- Radar: nearest visible/available entities within a configurable radius; this is not wall-penetrating ESP.
- Night Vision
- Speed
- High Jump
- Fast Break (Haste)
- Strength
- Resistance
- Water Breathing
- Slow Falling

Each effect module can be enabled/disabled in the in-game form. The settings form exposes the parameters supported by that module, and the pack stores values as player dynamic properties.

## Chat commands

- `!cocos menu` — open the in-game menu.
- `!cocos status` — show module states.
- `!cocos speed on` / `!cocos speed off` — toggle a module.
- `!cocos set radar distance 32` — change a supported setting.
- `!cocos set speed level 3` — change an effect level.
- `!cocos set nightvision particles on` — toggle effect particles.

Setting values are validated against each module's declared range. Invalid values are rejected or clamped to the supported range.

## Current limitations

The pack currently implements 10 gameplay functions listed above. Of the Android launcher's 66 named modules, only four have a matching gameplay implementation at present: Speed, High Jump, Fast Break, and Night Vision. The other six pack functions (HUD, Radar, Strength, Resistance, Water Breathing, Slow Falling) are additional features and do not count toward launcher-module completion. Therefore the launcher readiness indicator correctly counts 4/66 (about 6%), not 10/66. The remaining 62 launcher modules are not implemented as working gameplay modules yet. Features such as native Reach, HitBox modification, KillAura, Chams, and true X-Ray require capabilities that the official Script API does not expose. Do not treat their launcher switches as working game features.

The pack must still be tested in the actual Bedrock 1.21.80 runtime on an Android device; CI checks JavaScript syntax, manifest JSON, and APK/pack packaging, not in-game behavior.
