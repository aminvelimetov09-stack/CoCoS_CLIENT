import { world, system } from "@minecraft/server";

const PREFIX = "§b[CoCoS]§r ";
const FEATURES = {
  hud: { kind: "hud", label: "HUD" },
  radar: { kind: "radar", label: "Radar" },
  nightvision: { kind: "effect", id: "night_vision", amplifier: 0, label: "Night Vision" },
  speed: { kind: "effect", id: "speed", amplifier: 1, label: "Speed" },
  highjump: { kind: "effect", id: "jump_boost", amplifier: 1, label: "High Jump" },
  fastbreak: { kind: "effect", id: "haste", amplifier: 1, label: "Fast Break" },
  strength: { kind: "effect", id: "strength", amplifier: 0, label: "Strength" },
  resistance: { kind: "effect", id: "resistance", amplifier: 0, label: "Resistance" },
  waterbreathing: { kind: "effect", id: "water_breathing", amplifier: 0, label: "Water Breathing" },
  slowfall: { kind: "effect", id: "slow_falling", amplifier: 0, label: "Slow Falling" }
};

function isOn(player, name) {
  return player.getDynamicProperty("cocos_" + name) === true;
}
function setOn(player, name, value) {
  player.setDynamicProperty("cocos_" + name, value);
}
function tell(player, message) {
  player.sendMessage(PREFIX + message);
}
function help(player) {
  tell(player, "Команды: !cocos list | !cocos status | !cocos <функция> on/off");
  tell(player, "Функции: " + Object.keys(FEATURES).join(", "));
}
function command(player, raw) {
  const args = raw.trim().toLowerCase().split(/\s+/);
  if (args[0] !== "!cocos") return;
  const feature = args[1] || "help";
  if (feature === "help" || feature === "list") { help(player); return; }
  if (feature === "status") {
    tell(player, Object.keys(FEATURES).map(k => FEATURES[k].label + ": " + (isOn(player, k) ? "ON" : "OFF")).join(" | "));
    return;
  }
  const config = FEATURES[feature];
  if (!config) { tell(player, "Неизвестная функция. Напиши !cocos list"); return; }
  const value = args[2];
  if (value !== "on" && value !== "off") {
    tell(player, "Использование: !cocos " + feature + " on/off");
    return;
  }
  const on = value === "on";
  setOn(player, feature, on);
  if (config.kind === "effect" && !on) {
    try { player.removeEffect(config.id); } catch (e) {}
  }
  tell(player, config.label + ": " + (on ? "ON" : "OFF"));
}

world.beforeEvents.chatSend.subscribe((event) => {
  if (!/^!cocos(?:\s|$)/i.test(event.message)) return;
  event.cancel = true;
  const player = event.sender;
  const message = event.message;
  system.run(() => {
    try { command(player, message); }
    catch (e) { try { tell(player, "Ошибка: " + e); } catch (_) {} }
  });
});

system.runInterval(() => {
  for (const player of world.getPlayers()) {
    try {
      const lines = [];
      if (isOn(player, "hud")) {
        const p = player.location;
        lines.push("§bXYZ §f" + Math.floor(p.x) + " / " + Math.floor(p.y) + " / " + Math.floor(p.z));
      }
      if (isOn(player, "radar")) {
        const p = player.location;
        const nearby = player.dimension.getEntities({ location: p, maxDistance: 16 });
        const rows = nearby.filter(e => e.id !== player.id && e.typeId !== "minecraft:item" && e.typeId !== "minecraft:xp_orb")
          .map(e => ({ name: e.nameTag || e.typeId.replace("minecraft:", ""), distance: Math.round(Math.sqrt(
            Math.pow(e.location.x - p.x, 2) + Math.pow(e.location.y - p.y, 2) + Math.pow(e.location.z - p.z, 2)
          )) }))
          .sort((a, b) => a.distance - b.distance).slice(0, 3);
        lines.push("§bRADAR §f" + (rows.length ? rows.map(r => r.name + " §b" + r.distance + "m").join(" §7• §f") : "нет целей"));
      }
      if (lines.length) player.onScreenDisplay.setActionBar("§bCoCoS §7| §f" + lines.join(" §7| §f"));
      for (const name of Object.keys(FEATURES)) {
        const config = FEATURES[name];
        if (config.kind !== "effect" || !isOn(player, name)) continue;
        const active = player.getEffect(config.id);
        if (!active || active.duration < 100) {
          player.addEffect(config.id, 240, { amplifier: config.amplifier, showParticles: false });
        }
      }
    } catch (e) {
      console.warn("[CoCoS_CLIENT] " + e);
    }
  }
}, 40);

world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (initialSpawn) system.runTimeout(() => {
    try { tell(player, "Gameplay Pack загружен. Напиши !cocos list"); } catch (e) {}
  }, 40);
});
