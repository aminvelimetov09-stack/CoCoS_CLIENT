import { world, system } from "@minecraft/server";

const PREFIX = "§b[CoCoS]§r ";
const KEY_HUD = "cocos_hud";
const KEY_NIGHT = "cocos_nightvision";
const KEY_RADAR = "cocos_radar";

function enabled(player, key) {
  return player.getDynamicProperty(key) === true;
}
function setEnabled(player, key, value) {
  player.setDynamicProperty(key, value);
}
function tell(player, message) {
  player.sendMessage(PREFIX + message);
}

function command(player, raw) {
  const args = raw.trim().toLowerCase().split(/\s+/);
  if (args[0] !== "!cocos") return;
  const feature = args[1] || "help";
  const value = args[2];
  if (feature === "help") {
    tell(player, "Команды: !cocos hud on/off | !cocos nightvision on/off | !cocos radar on/off | !cocos status");
    return;
  }
  if (feature === "status") {
    tell(player, "HUD: " + (enabled(player, KEY_HUD) ? "ON" : "OFF") +
      " • Night Vision: " + (enabled(player, KEY_NIGHT) ? "ON" : "OFF") +
      " • Radar: " + (enabled(player, KEY_RADAR) ? "ON" : "OFF"));
    return;
  }
  if (feature !== "hud" && feature !== "nightvision" && feature !== "radar") {
    tell(player, "Неизвестная функция. Напиши !cocos help");
    return;
  }
  if (value !== "on" && value !== "off") {
    tell(player, "Укажи on или off: !cocos " + feature + " on/off");
    return;
  }
  const key = feature === "hud" ? KEY_HUD : feature === "nightvision" ? KEY_NIGHT : KEY_RADAR;
  const on = value === "on";
  setEnabled(player, key, on);
  if (feature === "radar") {
    tell(player, "Radar " + (on ? "ON — ближайшие сущности в радиусе 16 блоков." : "OFF"));
    return;
  }
  if (feature === "nightvision" && on) {
    try { player.addEffect("night_vision", 24000, { amplifier: 0, showParticles: false }); }
    catch (e) { tell(player, "Не удалось включить Night Vision: " + e); return; }
  }
  if (feature === "nightvision" && !on) {
    try { player.removeEffect("night_vision"); } catch (e) {}
  }
  tell(player, feature + ": " + (on ? "ON" : "OFF"));
}

world.beforeEvents.chatSend.subscribe((event) => {
  if (!/^!cocos(?:\\s|$)/i.test(event.message)) return;
  event.cancel = true;
  const player = event.sender;
  const message = event.message;
  system.run(() => {
    try { command(player, message); }
    catch (e) { try { tell(player, "Ошибка команды: " + e); } catch (_) {} }
  });
});

system.runInterval(() => {
  for (const player of world.getPlayers()) {
    try {
      const hudParts = [];
      if (enabled(player, KEY_HUD)) {
        const p = player.location;
        hudParts.push("§bXYZ §f" + Math.floor(p.x) + " / " + Math.floor(p.y) + " / " + Math.floor(p.z));
      }
      if (enabled(player, KEY_RADAR)) {
        const nearby = player.dimension.getEntities({ location: player.location, maxDistance: 16 });
        const rows = nearby.filter(e => e.id !== player.id && e.typeId !== "minecraft:item" && e.typeId !== "minecraft:xp_orb")
          .map(e => ({ name: e.nameTag || e.typeId.replace("minecraft:", ""), distance: Math.round(Math.sqrt(
            Math.pow(e.location.x - player.location.x, 2) + Math.pow(e.location.y - player.location.y, 2) + Math.pow(e.location.z - player.location.z, 2)
          )) }))
          .sort((a,b) => a.distance - b.distance).slice(0, 3);
        hudParts.push("§bRADAR §f" + (rows.length ? rows.map(r => r.name + " §b" + r.distance + "m").join(" §7• §f") : "нет целей"));
      }
      if (hudParts.length) player.onScreenDisplay.setActionBar("§bCoCoS §7| §f" + hudParts.join(" §7| §f"));
      if (enabled(player, KEY_NIGHT)) {
        const effect = player.getEffect("night_vision");
        if (!effect || effect.duration < 80) {
          player.addEffect("night_vision", 24000, { amplifier: 0, showParticles: false });
        }
      }
    } catch (e) {
      console.warn("[CoCoS_CLIENT] " + e);
    }
  }
}, 40);

world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (initialSpawn) system.runTimeout(() => {
    try { tell(player, "Gameplay Pack загружен. Напиши !cocos help"); } catch (e) {}
  }, 40);
});