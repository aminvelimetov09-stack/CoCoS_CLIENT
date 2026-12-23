# CoCoS_CLIENT Gameplay Pack

Target: Minecraft Bedrock 1.21.80 on Android. This is an experimental Behavior Pack using the official Bedrock Script API. It is not a native client injector.

## Easiest installation

1. Install and open the CoCoS_CLIENT Android APK.
2. On the home screen, tap **УСТАНОВИТЬ GAMEPLAY PACK**. The app creates a `.mcpack` from its bundled copy and asks Android to open it with Minecraft. If Android does not offer Minecraft, check that Minecraft Bedrock is installed and try opening the pack again from the Android file picker.
3. In Minecraft, open the target world's settings and enable **CoCoS_CLIENT Gameplay Pack** under Behavior Packs.
4. Enable any Script API experiment required by the exact Minecraft build, if the world settings show one.
5. Enter the world and type `!cocos menu` in chat.

The pack cannot be silently enabled in a world by an Android app; Minecraft requires the world owner to enable it.

## In-game controls

- `!cocos menu` — open the main menu with feature toggles, per-feature settings, themes, waypoint manager, team selector, and stats.
- `!cocos status` — show current module states.
- `!cocos <feature> on` / `!cocos <feature> off` — toggle a feature, e.g. `!cocos speed on`.
- `!cocos set radar distance 32` — change a numeric setting.
- `!cocos set nightvision particles on` — change a toggle setting.
- `!cocos waypoint set <name>`, `!cocos waypoint list`, `!cocos waypoint remove <name>`, `!cocos waypoint clear` — manage up to 10 personal saved points.
- `!cocos team red|blue|green|clear` — assign or clear your personal team.
- `!cocos stats` / `!cocos stats reset` — show or reset personal counters.

## Gameplay modules in source

The pack defines 47 feature modules. These include HUD/position/health/dimension displays, radar, vanilla status effects (Night Vision, Speed, High Jump, Haste, Strength, Resistance, Water Breathing, Slow Falling), health and target information, waypoints, personal teams, compass, speedometer, session timer, loot radar, entity/player counters, Elytra Target, Trigger Bot, experimental Crystal Aura and KillAura, Click TP, Auto Armor, Auto Totem, armor/totem/inventory status, entity inspection, low-health alerts, block/kill/death/damage counters, combo tracking, Target Streak, Hit Rhythm, Target Look, Immortality, and Damage Boost.

Presence in source is not proof of successful gameplay operation. Some combat-oriented modules use limited Script API actions and do not reproduce native Minecraft player input or native PvP mechanics:
- Trigger Bot and KillAura apply Script API damage to a selected entity; they are not native attack input and may behave differently from a real player hit.
- Crystal Aura can only inspect/hit an existing End Crystal; it does not place crystals or perform crystal-combo logic.
- Click TP uses a supported block-interaction event; it is not arbitrary click-to-teleport from a desktop client.
- Elytra Target applies a small velocity correction while gliding; it does not steer the camera or guarantee obstacle avoidance.
- Damage Boost adds bonus Script API damage after a reported hit; server rules and API behavior may limit it.

## Compatibility and verification

The source validator checks JavaScript syntax, the manifest, and module/settings declarations. GitHub Actions builds the APK and packages the `.mcpack`. CI does not launch Minecraft or verify gameplay behavior. Runtime testing on Minecraft Bedrock 1.21.80 Android is still required.

The add-on uses `@minecraft/server` 1.18.0 and `@minecraft/server-ui` 1.2.0. API availability can differ by game version and world settings. The official Bedrock Script API does not expose native client injection, camera/input control, or arbitrary custom rendering. Therefore native Reach, HitBox modification, Chams, true X-Ray, FreeCam, and similar client-side functions are not provided.

The Android launcher's module switches and home-screen cube shortcuts currently store local Android preferences; they do not directly toggle the in-game Behavior Pack. Use the in-game menu or chat commands after enabling the pack in the world.
