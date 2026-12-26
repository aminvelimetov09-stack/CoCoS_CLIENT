import fs from "node:fs";

const source = fs.readFileSync("addon/CoCoS_CLIENT_BP/scripts/main.js", "utf8");
const bundledSource = fs.readFileSync("app/src/main/assets/cocos_pack/scripts/main.js", "utf8");
const manifest = fs.readFileSync("addon/CoCoS_CLIENT_BP/manifest.json", "utf8");
const bundledManifest = fs.readFileSync("app/src/main/assets/cocos_pack/manifest.json", "utf8");
if (source !== bundledSource) throw new Error("Android-bundled Gameplay Pack script is out of sync with addon source");
if (manifest !== bundledManifest) throw new Error("Android-bundled Gameplay Pack manifest is out of sync with addon source");
const match = source.match(/const FEATURES = \{([\s\S]*?)\n\};/);
if (!match) throw new Error("FEATURES registry was not found");

const registry = match[1];
const keys = [...registry.matchAll(/^  ([a-z][a-z0-9]*): \{ label:/gm)].map(m => m[1]);
if (keys.length !== 79) throw new Error(`Expected exactly 79 gameplay modules, found ${keys.length}`);
if (new Set(keys).size !== keys.length) throw new Error("Duplicate gameplay module key");

const bridgePath = "app/src/main/java/com/cocos/client/BedrockCommandBridge.java";
const bridge = fs.readFileSync(bridgePath, "utf8");
const bridgePairs = [...bridge.matchAll(/\{"([a-z][a-z0-9 ]*)",\s*"([a-z][a-z0-9]*)"\}/g)];
const bridgeAliases = [...bridge.matchAll(/IDS\.put\("([a-z][a-z0-9 ]*)",\s*"([a-z][a-z0-9]*)"\)/g)];
const bridgeIds = new Set([...bridgePairs, ...bridgeAliases].map(m => m[2]));
const missingBridge = keys.filter(key => !bridgeIds.has(key));
if (missingBridge.length) {
  throw new Error("Launcher command bridge is missing gameplay module IDs: " + missingBridge.join(", "));
}

const settingBlocks = [...registry.matchAll(/settings: \[([^\]]*)\]/g)];
let settingCount = 0;
for (const block of settingBlocks) {
  const specs = [...block[1].matchAll(/\{([^{}]*)\}/g)].map(m => m[1]);
  for (const spec of specs) {
    settingCount++;
    for (const field of ["key:", "label:", "type:", "default:"]) {
      if (!spec.includes(field)) throw new Error(`Setting is missing ${field}: ${spec}`);
    }
    if (/type: "slider"/.test(spec)) {
      const min = Number(spec.match(/min: (-?\d+(?:\.\d+)?)/)?.[1]);
      const max = Number(spec.match(/max: (-?\d+(?:\.\d+)?)/)?.[1]);
      const step = Number(spec.match(/step: (-?\d+(?:\.\d+)?)/)?.[1]);
      const value = Number(spec.match(/default: (-?\d+(?:\.\d+)?)/)?.[1]);
      if (![min, max, step, value].every(Number.isFinite) || min > max || step <= 0 || value < min || value > max) {
        throw new Error(`Invalid slider bounds/default: ${spec}`);
      }
      const stepCount = (max - min) / step;
      const defaultStep = (value - min) / step;
      if (Math.abs(stepCount - Math.round(stepCount)) > 1e-9 || Math.abs(defaultStep - Math.round(defaultStep)) > 1e-9) {
        throw new Error(`Slider range/default does not align to step: ${spec}`);
      }
    } else if (/type: "toggle"/.test(spec) && !/default: (true|false)/.test(spec)) {
      throw new Error(`Toggle default must be boolean: ${spec}`);
    }
  }
}
if (settingBlocks.length !== keys.length) {
  throw new Error(`Every module must declare its own settings array (${keys.length} modules, ${settingBlocks.length} arrays)`);
}
for (const block of settingBlocks) {
  const specs = [...block[1].matchAll(/\{([^{}]*)\}/g)].map(m => m[1]);
  const settingKeys = specs.map(spec => spec.match(/key: "([^"]+)"/)?.[1]).filter(Boolean);
  if (new Set(settingKeys).size !== settingKeys.length) throw new Error("Duplicate setting key within a gameplay module");
}
if (settingCount < keys.length) throw new Error("At least one setting per module is required");

for (const eventName of [
  "playerBreakBlock",
  "entityDie",
  "entityHurt",
  "playerInteractWithEntity",
  "chatSend",
  "playerSpawn"
]) {
  if (!source.includes(`afterEvents.${eventName}`) && !source.includes(`beforeEvents.${eventName}`)) {
    throw new Error(`Required event handler missing: ${eventName}`);
  }
}

const overlayPath = "app/src/main/java/com/cocos/client/ClientOverlayService.java";
const overlay = fs.readFileSync(overlayPath, "utf8");
const overlayNames = [...overlay.matchAll(/String\[\] names=\{([^}]*)\}/g)]
  .flatMap(m => [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]));
const normalizedAliases = new Set([...bridgePairs, ...bridgeAliases].map(m => m[1].toLowerCase()));
for (const name of overlayNames) {
  if (!normalizedAliases.has(name.toLowerCase())) {
    throw new Error(`Floating overlay module is missing a command bridge mapping: ${name}`);
  }
}


const launcherPath = "app/src/main/java/com/cocos/client/MainActivity.java";
const launcher = fs.readFileSync(launcherPath, "utf8");
const launcherRegistryStart = launcher.indexOf("final String[][] names=");
const launcherRegistryEnd = launcherRegistryStart < 0 ? -1 : launcher.indexOf("};", launcherRegistryStart);
if (launcherRegistryStart < 0 || launcherRegistryEnd < 0) throw new Error("Launcher module registry was not found");
const launcherRegistry = launcher.slice(launcherRegistryStart, launcherRegistryEnd);
const launcherNames = [...launcherRegistry.matchAll(/"([^"]+)"/g)].map(m => m[1]);
if (launcherNames.length !== 79) {
  throw new Error(`Expected exactly 79 launcher modules, found ${launcherNames.length}`);
}
if (new Set(launcherNames).size !== launcherNames.length) {
  throw new Error("Duplicate module name in the launcher's module registry");
}
const normalizedBridge = new Map([...bridgePairs, ...bridgeAliases].map(m => [m[1].toLowerCase(), m[2]]));
const invalidMappings = [...normalizedBridge.entries()].filter(([, id]) => !keys.includes(id));
if (invalidMappings.length) {
  throw new Error("Launcher bridge points to missing gameplay modules: " + invalidMappings.map(([name, id]) => name + " -> " + id).join(", "));
}
const supportedLauncherModules = launcherNames.filter(name => normalizedBridge.has(name.toLowerCase()));
const unsupportedLauncherModules = launcherNames.filter(name => !normalizedBridge.has(name.toLowerCase()));
if (supportedLauncherModules.length < 30) {
  throw new Error(`Expected at least 30 launcher modules connected to gameplay code, found ${supportedLauncherModules.length}`);
}
if (unsupportedLauncherModules.some(name => ["DPS Meter","Combat Log","HUD","Health HUD","Dimension HUD","Position HUD","Radar","Compass HUD","Speedometer","Session Timer","Click TP","Slow Falling","Water Breathing","Strength","Resistance","Combo Counter","Target Streak","Hit Rhythm","Damage Tracker","Damage Taken","Kill Counter","Death Counter","Armor Status","Totem Counter","Entity Inspector","Low Health Alert","Break Counter","Block Inspector","Player Counter","Loot Radar","Entity Counter","Immortality","Damage Boost","Night Vision","Health ESP","Waypoints","Auto Armor","AutoTotem","Teams","KillAura","TriggerBot","Elytra Target","Speed","High Jump","Fast Break"].includes(name))) {
  throw new Error("A selected implemented module is missing a launcher bridge mapping");
const supportedBlock = bridge.match(/SUPPORTED_IDS = new java\.util\.HashSet<>\(java\.util\.Arrays\.asList\(([\s\S]*?)\)\);/);
const supportedBlock = bridge.match(/SUPPORTED_IDS = new java\\.util\\.HashSet<>\\(java\\.util\\.Arrays\\.asList\\(([\\s\\S]*?)\\)\\);/);
if (!supportedBlock) throw new Error("Launcher supported-module allowlist is missing");
const pendingIds = [...registry.matchAll(/^  ([a-z][a-z0-9]*): \{ label: "[^"]+", kind: "client_pending"/gm)].map(m => m[1]);
const pendingIds = [...registry.matchAll(/^  ([a-z][a-z0-9]*): \\{ label: "[^"]+", kind: "client_pending"/gm)].map(m => m[1]);
const falselyEnabled = pendingIds.filter(id => explicitlySupported.has(id));
if (falselyEnabled.length) throw new Error("Client-pending modules must not be enabled by launcher: " + falselyEnabled.join(", "));
if (explicitlySupported.size < 70) throw new Error("Expected the launcher allowlist to contain the implemented gameplay modules");

if (!launcher.includes("BedrockCommandBridge.supportsModule(n)") ||
    !launcher.includes("sw.setEnabled(supported)") ||
    !launcher.includes("if(!moduleSupported)")) {
  throw new Error("Unsupported launcher modules must remain visibly disabled instead of showing fake toggles");
}
if (!launcher.includes("игра не подтверждает состояние")) {
  throw new Error("Launcher must disclose that copied commands are not confirmed by Minecraft");
}

const commandStart = source.indexOf("function command(player, raw) {");
const commandEnd = source.indexOf("\n}\n\nworld.afterEvents.playerBreakBlock.subscribe", commandStart);
if (commandStart < 0 || commandEnd < 0) throw new Error("Gameplay command handler could not be isolated for command-path tests");
const commandSource = source.slice(commandStart, commandEnd + 2);
const makeCommand = new Function(
  "featureConfig", "setOn", "tell", "openMenu", "resetPlayerStats",
  "readCounter", "loadWaypoints", "saveWaypoints", "incrementCounter", "propName",
  `return (${commandSource});`
);
const mockPlayer = {
  properties: new Map(),
  setDynamicProperty(key, value) { this.properties.set(key, value); },
  getDynamicProperty(key) { return this.properties.get(key); }
};
const commandMessages = [];
const testedCommand = makeCommand(
  name => Object.prototype.hasOwnProperty.call(Object.fromEntries(keys.map(key => [key, true])), name) ? {
    label: name, kind: "hud",
    settings: name === "dpsmeter" ? [{key:"window",type:"slider",min:3,max:10,step:1,default:5}] :
      name === "combatlog" ? [{key:"cooldown",type:"slider",min:1,max:10,step:1,default:3}] :
      name === "tnttimer" ? [{key:"distance",type:"slider",min:8,max:48,step:8,default:32}] : []
  } : undefined,
  (player, name, enabled) => player.setDynamicProperty("cocos_" + name, enabled),
  (player, message) => commandMessages.push(message),
  () => {}, () => {}, () => 0, () => [], () => {}, () => {},
  (feature, key) => "cocos_" + feature + "_" + key
);
testedCommand(mockPlayer, "!cocos dpsmeter on");
if (mockPlayer.getDynamicProperty("cocos_dpsmeter") !== true) throw new Error("DPS Meter ON command did not reach feature state");
testedCommand(mockPlayer, "!cocos set dpsmeter window 8");
if (mockPlayer.getDynamicProperty("cocos_dpsmeter_window") !== 8) throw new Error("DPS Meter setting command did not reach its setting state");
testedCommand(mockPlayer, "!cocos combatlog on");
if (mockPlayer.getDynamicProperty("cocos_combatlog") !== true) throw new Error("Combat Log ON command did not reach feature state");
testedCommand(mockPlayer, "!cocos set combatlog cooldown 7");
if (mockPlayer.getDynamicProperty("cocos_combatlog_cooldown") !== 7) throw new Error("Combat Log setting command did not reach its setting state");
testedCommand(mockPlayer, "!cocos dpsmeter off");
if (mockPlayer.getDynamicProperty("cocos_dpsmeter") !== false) throw new Error("DPS Meter OFF command did not reach feature state");
testedCommand(mockPlayer, "!cocos tnttimer on");
if (mockPlayer.getDynamicProperty("cocos_tnttimer") !== true) throw new Error("TNT Timer ON command did not reach feature state");
testedCommand(mockPlayer, "!cocos set tnttimer distance 40");
if (mockPlayer.getDynamicProperty("cocos_tnttimer_distance") !== 40) throw new Error("TNT Timer radius setting command did not reach its setting state");

for (const [id, marker] of [
  ["dpsmeter", 'isOn(attacker, "dpsmeter")'],
  ["combatlog", 'isOn(target, "combatlog")'],
  ["tnttimer", 'isOn(player, "tnttimer")']
]) {
  if (!source.includes(marker)) throw new Error(`${id} is registered but has no gameplay event handler guard`);
}
for (const [label, id, setting] of [
  ["DPS Meter", "dpsmeter", "window"],
  ["Combat Log", "combatlog", "cooldown"],
  ["TNT Timer", "tnttimer", "distance"]
]) {
  if (!bridge.includes(`id="${id}"; key="${setting}"`)) throw new Error(`${label} setting is missing from the Android command bridge`);
  if (!launcher.includes(`module.equals("${label}")`)) throw new Error(`${label} settings are missing from launcher UI`);
}

if (!source.includes("world.afterEvents.entitySpawn.subscribe") || !source.includes('entity.typeId !== "minecraft:tnt"')) throw new Error("TNT Timer fuse tracking is missing its entity-spawn handler");
if (!source.includes('lines.push("§6TNT §f"')) throw new Error("TNT Timer HUD output is missing");

const visualRoot = "addon/CoCoS_CLIENT_RP";
const visualManifest = JSON.parse(fs.readFileSync(visualRoot + "/manifest.json", "utf8"));
const bundledVisualManifest = fs.readFileSync("app/src/main/assets/cocos_resource_pack/manifest.json", "utf8");
if (fs.readFileSync(visualRoot + "/manifest.json", "utf8") !== bundledVisualManifest) {
  throw new Error("Android-bundled Visual Pack manifest is out of sync");
}
const expectedFogFiles = ["nofog.json","fog_cyan.json","fog_blue.json","fog_green.json","fog_yellow.json","fog_red.json","fog_purple.json"];
for (const file of expectedFogFiles) {
  const sourceFog = fs.readFileSync(visualRoot + "/fogs/" + file, "utf8");
  const bundledFog = fs.readFileSync("app/src/main/assets/cocos_resource_pack/fogs/" + file, "utf8");
  if (sourceFog !== bundledFog) throw new Error("Android-bundled fog definition is out of sync: " + file);
  const parsed = JSON.parse(sourceFog);
  if (parsed["minecraft:fog_settings"]?.description?.identifier !== "cocos:" + file.replace(".json", "").replace("fog_", "fog_")) {
    throw new Error("Fog definition identifier is invalid: " + file);
  }
  const air = parsed["minecraft:fog_settings"]?.distance?.air;
  if (!air || !(air.fog_start <= air.fog_end) || !["fixed","render"].includes(air.render_distance_type)) {
    throw new Error("Fog distance definition is invalid: " + file);
  }
}
const visualUuid = visualManifest.header.uuid;
if (!JSON.parse(manifest).dependencies.some(dep => dep.uuid === visualUuid)) {
  throw new Error("Gameplay Pack must declare the Visual Pack dependency");
}
if (!source.includes('player.runCommand("fog @s push cocos:nofog cocos_nofog")') ||
    !source.includes('player.runCommand("fog @s remove cocos_nofog")') ||
    !source.includes('applyFogModule(player, "fogcolor", true)')) {
  throw new Error("No Fog / Fog Color command application is missing");
}
if (!source.includes('zoom: { label: "Zoom", kind: "script"') || !source.includes('player.runCommand("camera @s fov_clear 0.2 linear")') || !source.includes('player.runCommand("camera @s fov_set "')) {
  throw new Error("Zoom camera FOV handler is missing");
}
if (!launcher.includes("CoCoS_CLIENT-Complete-Pack.mcaddon") ||
    !launcher.includes("CoCoS_CLIENT_RP/fogs/fog_purple.json")) {
  throw new Error("Launcher must package both behavior and visual packs into the .mcaddon");
}
console.log(`Validated ${keys.length} gameplay modules, ${settingCount} settings, 79 launcher entries (${supportedLauncherModules.length} connected / ${unsupportedLauncherModules.length} not implemented), floating overlay mappings, and DPS/Combat/TNT command-path tests.`);
console.log(`Validated ${keys.length} gameplay modules, ${settingCount} settings, 87 launcher entries (${supportedLauncherModules.length} connected / ${unsupportedLauncherModules.length} not implemented), floating overlay mappings, and DPS/Combat/TNT command-path tests.`);
