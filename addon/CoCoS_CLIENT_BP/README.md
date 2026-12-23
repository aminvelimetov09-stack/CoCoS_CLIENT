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
- Health ESP: displays available nearby entity health values in the action bar; not an overlay through walls.
- Waypoints: saves one personal point and shows distance/direction in the action bar.
- Teams: assigns a personal red/blue/green team tag using player tags.
- Compass HUD: shows heading and optional degrees.
- Speedometer: estimates movement speed from position changes.
- Session Timer: shows elapsed time since first spawn in the current add-on session.
- Loot Radar: counts accessible dropped-item entities nearby.
- Entity Counter: counts accessible nearby entities.
- Elytra Target: while gliding, applies a small per-tick velocity correction toward the nearest player in range. This is experimental steering assistance, not camera control or guaranteed autonomous navigation.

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

The pack currently contains 19 gameplay functions. Four match Android launcher modules by name/purpose: Speed, High Jump, Fast Break, and Night Vision. The other pack functions are additional features and do not count toward launcher-module completion. This count is not a runtime verification; the remaining launcher modules are not implemented as working gameplay modules. Features such as native Reach, HitBox modification, KillAura, Chams, and true X-Ray require capabilities that the official Script API does not expose. Do not treat their launcher switches as working game features.

Elytra Target settings: `!cocos set elytratarget distance 128` (range 16–128) and `!cocos set elytratarget strength 3` (range 1–5). Enable with `!cocos elytratarget on`; it only steers while the player is gliding with Elytra. It cannot turn the camera, avoid obstacles, or guarantee catching a moving target. The pack must still be tested in the actual Bedrock 1.21.80 runtime on an Android device; CI checks JavaScript syntax, manifest JSON, and APK/pack packaging, not in-game behavior.

## Additional commands

- `!cocos waypoint set <name>` — save your current position.
- `!cocos waypoint list` — show saved point coordinates.
- `!cocos waypoint clear` — remove saved point.
- `!cocos team red|blue|green|clear` — assign or clear your personal team tag.

Waypoint guidance is shown in the action bar while enabled. Team tags are local player tags; they do not automatically synchronize teams across servers.
