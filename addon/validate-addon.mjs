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
if (keys.length < 30) throw new Error(`Expected at least 30 gameplay modules, found ${keys.length}`);
if (new Set(keys).size !== keys.length) throw new Error("Duplicate gameplay module key");

const bridgePath = "app/src/main/java/com/cocos/client/BedrockCommandBridge.java";
const bridge = fs.readFileSync(bridgePath, "utf8");
const bridgePairs = [...bridge.matchAll(/\{"([a-z][a-z0-9 ]*)","([a-z][a-z0-9]*)"\}/g)];
const bridgeAliases = [...bridge.matchAll(/IDS\.put\("([a-z][a-z0-9 ]*)","([a-z][a-z0-9]*)"\)/g)];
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
if (launcherRegistryStart < 0 || launcherRegistryEnd < 0) throw new Error("Launcher 66-module registry was not found");
const launcherRegistry = launcher.slice(launcherRegistryStart, launcherRegistryEnd);
const launcherNames = [...launcherRegistry.matchAll(/"([^"]+)"/g)].map(m => m[1]);
if (launcherNames.length !== 66) {
  throw new Error(`Expected exactly 66 launcher modules, found ${launcherNames.length}`);
}
if (new Set(launcherNames).size !== launcherNames.length) {
  throw new Error("Duplicate module name in the launcher's 66-module registry");
}
const normalizedBridge = new Map([...bridgePairs, ...bridgeAliases].map(m => [m[1].toLowerCase(), m[2]]));
const invalidMappings = [...normalizedBridge.entries()].filter(([, id]) => !keys.includes(id));
if (invalidMappings.length) {
  throw new Error("Launcher bridge points to missing gameplay modules: " + invalidMappings.map(([name, id]) => name + " -> " + id).join(", "));
}
const supportedLauncherModules = launcherNames.filter(name => normalizedBridge.has(name.toLowerCase()));
const unsupportedLauncherModules = launcherNames.filter(name => !normalizedBridge.has(name.toLowerCase()));
if (!launcher.includes("BedrockCommandBridge.supportsModule(n)") ||
    !launcher.includes("sw.setEnabled(supported)") ||
    !launcher.includes("if(!moduleSupported)")) {
  throw new Error("Unsupported launcher modules must remain visibly disabled instead of showing fake toggles");
}
if (!launcher.includes("игра не подтверждает состояние")) {
  throw new Error("Launcher must disclose that copied commands are not confirmed by Minecraft");
}
console.log(`Validated ${keys.length} gameplay modules, ${settingCount} settings, 66 launcher entries (${supportedLauncherModules.length} connected / ${unsupportedLauncherModules.length} not implemented), and floating overlay mappings.`);


// Guard the settings reset workflow and menu-page bounds against regressions.
if (!source.includes("function resetAllFeatureSettings(player)")) throw new Error("Global settings reset implementation is missing");
if (!source.includes("function confirmResetAllFeatureSettings(player)")) throw new Error("Global settings reset confirmation is missing");
if (!source.includes("↺ Сбросить все настройки")) throw new Error("Settings menu does not expose the global reset action");
if (!source.includes("pageCount - 1")) throw new Error("Launcher menu page index is not clamped to the actual last page");


if (!source.includes('autotool: { label: "Auto Tool"')) throw new Error("Auto Tool module registration is missing");
if (!source.includes("function equipBestToolForLook(player)")) throw new Error("Auto Tool gameplay implementation is missing");
if (!source.includes('isOn(player, "autotool")')) throw new Error("Auto Tool tick integration is missing");
if (!bridge.includes('{"autotool","autotool"}')) throw new Error("Auto Tool launcher command mapping is missing");

if (!source.includes('autoweapon: { label: "Auto Weapon"')) throw new Error("Auto Weapon module registration is missing");
if (!source.includes("function equipBestWeaponForLook(player)")) throw new Error("Auto Weapon gameplay implementation is missing");
if (!source.includes('isOn(player, "autoweapon")')) throw new Error("Auto Weapon tick integration is missing");
if (!bridge.includes('{"autoweapon","autoweapon"}')) throw new Error("Auto Weapon launcher command mapping is missing");

if (!source.includes('hitsounds: { label: "Hit Sounds"')) throw new Error("Hit Sounds module registration is missing");
if (!source.includes('killeffects: { label: "Kill Effects"')) throw new Error("Kill Effects module registration is missing");
if (!source.includes('isOn(attacker, "hitsounds")')) throw new Error("Hit Sounds damage-event integration is missing");
if (!source.includes('isOn(attacker, "killeffects")')) throw new Error("Kill Effects death-event integration is missing");
if (!bridge.includes('{"hitsounds","hitsounds"}') || !bridge.includes('{"killeffects","killeffects"}')) throw new Error("Combat cosmetic module mappings are missing");
