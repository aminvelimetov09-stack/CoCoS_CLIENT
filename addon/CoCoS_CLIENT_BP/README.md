# CoCoS_CLIENT Gameplay Pack

Target: Minecraft Bedrock 1.21.80. This is an experimental Behavior Pack using the official Bedrock Script API; it is not a native client injector.

## Install

1. Download the `CoCoS_CLIENT-Gameplay-Pack` artifact from the successful **Build CoCoS_CLIENT Cyan APK** GitHub Actions run.
2. Import the `.mcpack` file into Minecraft.
3. Open the target world's settings, enable the CoCoS_CLIENT behavior pack, and activate any required Script API experiments exposed by that Minecraft build.
4. Enter the world and use `!cocos menu` in chat.

## Implemented pack functions (30 code paths; runtime-unverified)

- HUD — player coordinates in the action bar.
- Radar — nearby entities available to the Script API; not wall-penetrating ESP.
- Night Vision, Speed, High Jump, Fast Break (Haste), Strength, Resistance, Water Breathing, Slow Falling — vanilla status effects.
- Health ESP — available nearby entity health values in the action bar; not an overlay through walls.
- Waypoints — one personal saved point with distance and heading in the action bar.
- Teams — personal red/blue/green player tag; no server-wide team synchronization.
- Compass HUD — heading and optional degrees.
- Speedometer — estimated movement speed from position changes and elapsed game ticks.
- Session Timer — elapsed time since the player first appeared during the current add-on session.
- Loot Radar — count of accessible dropped-item entities nearby.
- Entity Counter — count of accessible nearby entities.
- Elytra Target — experimental velocity correction toward the nearest player while gliding; no camera control, obstacle avoidance, or guaranteed pursuit.
- Auto Armor — attempts to equip a higher-ranked armor material from inventory; does not compare durability or enchantments.
- Target HUD — temporarily shows the name and available health of the last entity the player damaged.
- Armor Status — reads equipped armor durability and displays remaining percentage or durability values.
- Totem Counter — counts totems in the inventory and offhand.
- Entity Inspector — after interacting with an entity, temporarily shows its name, distance, and optional type.
- Break Counter — counts blocks broken during the current add-on session.
- Kill Counter — counts entities eliminated by the player during the current add-on session.
- Damage Tracker — shows the last outgoing damage value and/or the session total when the API reports it.
- Death Counter — counts player deaths during the current add-on session.
- Damage Taken — tracks the last and cumulative damage received by the player when reported by the API.

Each function has its own in-game settings form. Settings are stored as player dynamic properties.

## Chat commands

- `!cocos menu` — open the in-game menu.
- `!cocos status` — show module states.
- `!cocos speed on` / `!cocos speed off` — toggle a module.
- `!cocos set radar distance 32` — change a supported setting.
- `!cocos set speed level 3` — change an effect level.
- `!cocos set nightvision particles on` — toggle effect particles.
- `!cocos waypoint set <name>`, `!cocos waypoint list`, `!cocos waypoint clear` — manage the personal waypoint.
- `!cocos team red|blue|green|clear` — assign or clear the personal team tag.

## Compatibility and verification

The 30 entries above are present in the add-on source; this is not proof that all functions work in-game. Runtime verification on Minecraft Bedrock 1.21.80 on Android has not yet been completed. GitHub Actions validates JavaScript syntax and manifest JSON, builds the Android APK, and packages the `.mcpack`; CI does not launch Minecraft or test gameplay behavior.

The add-on uses `@minecraft/server` 1.18.0 and `@minecraft/server-ui` 1.2.0. API availability and behavior must still be verified in the exact target game build. In particular, Auto Armor, Elytra Target, Target HUD, Armor Status, Totem Counter, Entity Inspector, and the event-based counters require in-game testing.

The official Script API does not expose native client injection, camera/input control, or custom rendering. Therefore native KillAura, Reach, HitBox modification, Chams, true X-Ray, FreeCam, and similar client-side cheat functions are not implemented by this pack. Android launcher switches are local preferences and do not activate gameplay modules.

