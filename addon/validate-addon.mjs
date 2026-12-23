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
    } else if (/type: "toggle"/.test(spec) && !/default: (true|false)/.test(spec)) {
      throw new Error(`Toggle default must be boolean: ${spec}`);
    }
  }
}
if (settingBlocks.length !== keys.length) {
  throw new Error(`Every module must declare its own settings array (${keys.length} modules, ${settingBlocks.length} arrays)`);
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

console.log(`Validated ${keys.length} gameplay modules, ${settingCount} settings, and launcher bridge coverage.`);
