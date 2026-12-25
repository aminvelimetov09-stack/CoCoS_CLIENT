import { world, system, EquipmentSlot } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";

const PREFIX = "§b[CoCoS]§r ";
const FEATURES = {
  hud: { label: "HUD", kind: "hud", settings: [{ key: "enabled", label: "Показывать координаты", type: "toggle", default: true }] },
  healthhud: { label: "Health HUD", kind: "healthhud", settings: [{ key: "showMax", label: "Показывать максимальное здоровье", type: "toggle", default: true }] },
  foodhud: { label: "Food HUD", kind: "foodhud", settings: [{ key: "showMax", label: "Показывать максимум сытости", type: "toggle", default: true }] },
  dimensionhud: { label: "Dimension HUD", kind: "dimensionhud", settings: [{ key: "showId", label: "Показывать техническое имя измерения", type: "toggle", default: false }] },
  positionhud: { label: "Position HUD", kind: "positionhud", settings: [{ key: "decimals", label: "Показывать координаты с десятыми", type: "toggle", default: true }] },
  radar: { label: "Radar", kind: "radar", settings: [{ key: "distance", label: "Радиус радара", type: "slider", min: 4, max: 64, step: 4, default: 16 }, { key: "maxTargets", label: "Максимум целей на HUD", type: "slider", min: 1, max: 8, step: 1, default: 3 }] },
  nightvision: { label: "Night Vision", kind: "effect", id: "night_vision", settings: [{ key: "particles", label: "Частицы эффекта", type: "toggle", default: false }] },
  speed: { label: "Speed", kind: "effect", id: "speed", settings: [{ key: "level", label: "Уровень скорости", type: "slider", min: 1, max: 3, step: 1, default: 2 }] },
  highjump: { label: "High Jump", kind: "effect", id: "jump_boost", settings: [{ key: "level", label: "Высота прыжка", type: "slider", min: 1, max: 3, step: 1, default: 2 }] },
  fastbreak: { label: "Fast Break", kind: "effect", id: "haste", settings: [{ key: "level", label: "Уровень копания", type: "slider", min: 1, max: 3, step: 1, default: 2 }] },
  strength: { label: "Strength", kind: "effect", id: "strength", settings: [{ key: "level", label: "Уровень силы", type: "slider", min: 1, max: 2, step: 1, default: 1 }] },
  resistance: { label: "Resistance", kind: "effect", id: "resistance", settings: [{ key: "level", label: "Уровень сопротивления", type: "slider", min: 1, max: 2, step: 1, default: 1 }] },
  waterbreathing: { label: "Water Breathing", kind: "effect", id: "water_breathing", settings: [{ key: "particles", label: "Частицы эффекта", type: "toggle", default: false }] },
  slowfall: { label: "Slow Falling", kind: "effect", id: "slow_falling", settings: [{ key: "particles", label: "Частицы эффекта", type: "toggle", default: false }] },
  healthesp: { label: "Health ESP", kind: "healthesp", settings: [{ key: "distance", label: "Радиус отображения", type: "slider", min: 4, max: 48, step: 4, default: 24 }] },
  waypoints: { label: "Waypoints", kind: "waypoints", settings: [{ key: "enabled", label: "Показывать направление к точке", type: "toggle", default: true }] },
  teams: { label: "Teams", kind: "teams", settings: [{ key: "show", label: "Показывать свою команду", type: "toggle", default: true }, { key: "ignoreTeammates", label: "Не выбирать союзников в боевых функциях", type: "toggle", default: false }] },
  compass: { label: "Compass HUD", kind: "compass", settings: [{ key: "showDegrees", label: "Показывать градусы", type: "toggle", default: true }] },
  speedometer: { label: "Speedometer", kind: "speedometer", settings: [{ key: "unit", label: "Единицы скорости (1=блок/с, 2=км/ч)", type: "slider", min: 1, max: 2, step: 1, default: 1 }] },
  sessiontimer: { label: "Session Timer", kind: "sessiontimer", settings: [{ key: "showSeconds", label: "Показывать секунды", type: "toggle", default: true }] },
  lootradar: { label: "Loot Radar", kind: "lootradar", settings: [{ key: "distance", label: "Радиус поиска предметов", type: "slider", min: 4, max: 48, step: 4, default: 24 }, { key: "maxItems", label: "Сколько ближайших предметов показывать", type: "slider", min: 1, max: 5, step: 1, default: 3 }] },
  entitycounter: { label: "Entity Counter", kind: "entitycounter", settings: [{ key: "distance", label: "Радиус подсчёта", type: "slider", min: 8, max: 64, step: 8, default: 32 }, { key: "showPlayers", label: "Считать игроков", type: "toggle", default: true }, { key: "showMobs", label: "Считать мобов и сущности", type: "toggle", default: true }] },
  elytratarget: { label: "Elytra Target", kind: "elytratarget", settings: [{ key: "distance", label: "Радиус поиска игрока", type: "slider", min: 16, max: 128, step: 16, default: 64 }, { key: "strength", label: "Сила автокоррекции", type: "slider", min: 1, max: 5, step: 1, default: 2 }, { key: "prediction", label: "Prediction", type: "slider", min: 1, max: 100, step: 1, default: 75 }, { key: "height", label: "Положение ниже цели (блоки)", type: "slider", min: -8, max: 0, step: 1, default: -2 }, { key: "ahead", label: "Положение впереди цели (блоки)", type: "slider", min: 0, max: 16, step: 1, default: 3 }] },
  triggerbot: { label: "Trigger Bot", kind: "triggerbot", settings: [{ key: "range", label: "Дистанция срабатывания", type: "slider", min: 3, max: 6, step: 1, default: 3 }, { key: "delay", label: "Задержка между срабатываниями (тики)", type: "slider", min: 6, max: 20, step: 2, default: 10 }, { key: "damage", label: "Урон за срабатывание", type: "slider", min: 1, max: 4, step: 1, default: 1 }, { key: "players", label: "Разрешить цели-игроки", type: "toggle", default: true }] },
  crystalaura: { label: "Crystal Aura", kind: "crystalaura", settings: [{ key: "range", label: "Радиус поиска кристаллов", type: "slider", min: 3, max: 12, step: 1, default: 6 }, { key: "delay", label: "Задержка (тики)", type: "slider", min: 10, max: 40, step: 5, default: 20 }] },
  clicktp: { label: "Click TP", kind: "clicktp", settings: [{ key: "range", label: "Максимальная дистанция", type: "slider", min: 8, max: 64, step: 8, default: 32 }, { key: "cooldown", label: "Задержка (тики)", type: "slider", min: 10, max: 60, step: 10, default: 20 }] },
  killaura: { label: "KillAura", kind: "killaura", settings: [{ key: "range", label: "Радиус атаки", type: "slider", min: 2, max: 6, step: 1, default: 3 }, { key: "delay", label: "Задержка атаки (тики)", type: "slider", min: 6, max: 30, step: 2, default: 10 }, { key: "damage", label: "Урон за срабатывание", type: "slider", min: 1, max: 4, step: 1, default: 1 }, { key: "players", label: "Атаковать игроков", type: "toggle", default: true }, { key: "mobs", label: "Атаковать мобов", type: "toggle", default: false }] },
  autoarmor: { label: "Auto Armor", kind: "autoarmor", settings: [{ key: "replace", label: "Заменять броню на лучшую", type: "toggle", default: true }] },
  autotool: { label: "Auto Tool", kind: "autotool", settings: [{ key: "distance", label: "Дальность проверки блока", type: "slider", min: 3, max: 8, step: 1, default: 6 }, { key: "cooldown", label: "Задержка переключения (тики)", type: "slider", min: 2, max: 10, step: 2, default: 4 }] },
  autoweapon: { label: "Auto Weapon", kind: "autoweapon", settings: [{ key: "distance", label: "Дальность поиска цели", type: "slider", min: 2, max: 6, step: 1, default: 4 }, { key: "cooldown", label: "Задержка переключения (тики)", type: "slider", min: 2, max: 10, step: 2, default: 4 }] },
  hitsounds: { label: "Hit Sounds", kind: "hitsounds", settings: [{ key: "volume", label: "Громкость", type: "slider", min: 1, max: 10, step: 1, default: 6 }, { key: "pitch", label: "Высота звука", type: "slider", min: 5, max: 15, step: 1, default: 10 }] },
  killeffects: { label: "Kill Effects", kind: "killeffects", settings: [{ key: "particles", label: "Показывать частицы при устранении", type: "toggle", default: true }, { key: "sound", label: "Звук при устранении", type: "toggle", default: true }] },
  autototem: { label: "Auto Totem", kind: "autototem", settings: [{ key: "replace", label: "Заменять предмет во второй руке", type: "toggle", default: true }, { key: "onlyLowHealth", label: "Ставить только при низком здоровье", type: "toggle", default: false }, { key: "threshold", label: "Порог здоровья (HP)", type: "slider", min: 2, max: 16, step: 2, default: 8 }] },
  targethud: { label: "Target HUD", kind: "targethud", settings: [{ key: "duration", label: "Время показа (сек)", type: "slider", min: 2, max: 15, step: 1, default: 5 }] },
  armorstatus: { label: "Armor Status", kind: "armorstatus", settings: [{ key: "showPercent", label: "Показывать проценты прочности", type: "toggle", default: true }, { key: "showEmpty", label: "Показывать пустые слоты", type: "toggle", default: true }, { key: "warningAt", label: "Порог предупреждения о низкой прочности (%)", type: "slider", min: 10, max: 50, step: 5, default: 25 }] },
  totemcounter: { label: "Totem Counter", kind: "totemcounter", settings: [{ key: "showZero", label: "Показывать, если тотемов нет", type: "toggle", default: true }] },
  entityinspector: { label: "Entity Inspector", kind: "entityinspector", settings: [{ key: "duration", label: "Время показа (сек)", type: "slider", min: 2, max: 15, step: 1, default: 5 }, { key: "showType", label: "Показывать тип сущности", type: "toggle", default: true }] },
  lowhealthalert: { label: "Low Health Alert", kind: "lowhealthalert", settings: [{ key: "threshold", label: "Порог здоровья (HP)", type: "slider", min: 4, max: 16, step: 2, default: 8 }, { key: "recoveryMargin", label: "Запас восстановления для сброса предупреждения (HP)", type: "slider", min: 0, max: 6, step: 1, default: 2 }, { key: "cooldown", label: "Интервал повторных предупреждений (сек)", type: "slider", min: 2, max: 10, step: 1, default: 4 }] },
  breakcounter: { label: "Break Counter", kind: "breakcounter", settings: [{ key: "show", label: "Показывать число блоков", type: "toggle", default: true }] },
  killcounter: { label: "Kill Counter", kind: "killcounter", settings: [{ key: "show", label: "Показывать число устранений", type: "toggle", default: true }] },
  damagetracker: { label: "Damage Tracker", kind: "damagetracker", settings: [{ key: "showLast", label: "Показывать последний урон", type: "toggle", default: true }, { key: "showTotal", label: "Показывать сумму урона", type: "toggle", default: true }] },
  deathcounter: { label: "Death Counter", kind: "deathcounter", settings: [{ key: "show", label: "Показывать число смертей", type: "toggle", default: true }] },
  damagetaken: { label: "Damage Taken", kind: "damagetaken", settings: [{ key: "showLast", label: "Показывать последний полученный урон", type: "toggle", default: true }, { key: "showTotal", label: "Показывать сумму полученного урона", type: "toggle", default: true }] },
  inventoryhud: { label: "Inventory HUD", kind: "inventoryhud", settings: [{ key: "showSlots", label: "Показывать занятые слоты", type: "toggle", default: true }] },
  blockinspector: { label: "Block Inspector", kind: "blockinspector", settings: [{ key: "distance", label: "Дальность проверки блока", type: "slider", min: 3, max: 12, step: 1, default: 6 }] },
  playercounter: { label: "Player Counter", kind: "playercounter", settings: [{ key: "distance", label: "Радиус подсчёта игроков", type: "slider", min: 8, max: 128, step: 8, default: 64 }] },
  combocounter: { label: "Combo Counter", kind: "combocounter", settings: [{ key: "window", label: "Окно между попаданиями (тики)", type: "slider", min: 10, max: 60, step: 5, default: 30 }, { key: "showBest", label: "Показывать лучший комбо", type: "toggle", default: true }] },
  targetstreak: { label: "Target Streak", kind: "targetstreak", settings: [{ key: "window", label: "Окно серии (тики)", type: "slider", min: 10, max: 60, step: 5, default: 30 }] },
  hitrhythm: { label: "Hit Rhythm", kind: "hitrhythm", settings: [{ key: "showAverage", label: "Показывать средний интервал", type: "toggle", default: true }, { key: "resetAfter", label: "Сбрасывать ритм после паузы (тики)", type: "slider", min: 20, max: 100, step: 10, default: 40 }] },
  dpsmeter: { label: "DPS Meter", kind: "dpsmeter", settings: [{ key: "window", label: "Окно расчёта (сек)", type: "slider", min: 2, max: 10, step: 1, default: 5 }, { key: "showPeak", label: "Показывать лучший DPS за сессию", type: "toggle", default: true }] },
  combatlog: { label: "Combat Log", kind: "combatlog", settings: [{ key: "duration", label: "Время отображения события (сек)", type: "slider", min: 2, max: 15, step: 1, default: 6 }, { key: "showIncoming", label: "Показывать полученный урон", type: "toggle", default: true }, { key: "showOutgoing", label: "Показывать нанесённый урон", type: "toggle", default: true }] },
  killstreak: { label: "Kill Streak", kind: "killstreak", settings: [{ key: "showBest", label: "Показывать лучший результат", type: "toggle", default: true }, { key: "sound", label: "Звук при устранении", type: "toggle", default: false }, { key: "milestone", label: "Шаг звукового сигнала (устранений)", type: "slider", min: 2, max: 10, step: 1, default: 5 }] },
  targetlook: { label: "Target Look", kind: "targetlook", settings: [{ key: "range", label: "Дальность поиска цели", type: "slider", min: 3, max: 16, step: 1, default: 8 }, { key: "showHealth", label: "Показывать здоровье цели", type: "toggle", default: true }] },
  immortality: { label: "Immortality", kind: "immortality", settings: [{ key: "strength", label: "Уровень защиты (1–5)", type: "slider", min: 1, max: 5, step: 1, default: 5 }, { key: "regeneration", label: "Включить регенерацию", type: "toggle", default: true }] },
  damageboost: { label: "Damage Boost", kind: "damageboost", settings: [{ key: "multiplier", label: "Множитель урона (×2–×10)", type: "slider", min: 2, max: 10, step: 1, default: 2 }] },
};

const previousPositions = new Map();
const sessionStarts = new Map();
const recentTargets = new Map();
const recentInspections = new Map();
const nextHealthAlert = new Map();
const breakCounts = new Map();
const killCounts = new Map();
const damageTotals = new Map();
const lastDamage = new Map();
const deathCounts = new Map();
const damageTakenTotals = new Map();
const lastDamageTaken = new Map();
const triggerNextAttack = new Map();
const killauraNextAttack = new Map();
const clickTpNextUse = new Map();
const autoToolNextSwitch = new Map();
const autoWeaponNextSwitch = new Map();
const crystalAuraNextHit = new Map();
const comboStates = new Map();
const targetStreakStates = new Map();
const hitRhythmStates = new Map();
const dpsSamples = new Map();
const dpsPeaks = new Map();
const recentCombatLogs = new Map();
const killStreaks = new Map();

function featureConfig(name) {
  return typeof name === "string" && Object.prototype.hasOwnProperty.call(FEATURES, name) ? FEATURES[name] : undefined;
}
function propName(feature, key) { return "cocos_" + feature + "_" + key; }
function isOn(player, name) { return player.getDynamicProperty("cocos_" + name) === true; }
function setOn(player, name, value) {
  player.setDynamicProperty("cocos_" + name, value);
  if (value !== true) {
    // Feature IDs are normalized lowercase in FEATURES and command handling.
    // Match those exact IDs so disabling a module really clears its transient state.
    if (name === "hitrhythm") hitRhythmStates.delete(player.id);
    if (name === "combocounter") comboStates.delete(player.id);
    if (name === "targetstreak") targetStreakStates.delete(player.id);
    if (name === "killstreak") killStreaks.delete(player.id);
  }
}
function areTeammates(first, second) {
  if (!first || !second || first.typeId !== "minecraft:player" || second.typeId !== "minecraft:player") return false;
  const firstTeam = ["red", "blue", "green"].find(team => first.hasTag("cocos_team_" + team));
  const secondTeam = ["red", "blue", "green"].find(team => second.hasTag("cocos_team_" + team));
  return !!firstTeam && firstTeam === secondTeam;
}
function shouldIgnoreTeammate(player, target) {
  return isOn(player, "teams") && setting(player, "teams", "ignoreTeammates", false) && areTeammates(player, target);
}
// Persistent counters survive reconnects and world reloads through player properties.
function readCounter(player, key) {
  const value = player.getDynamicProperty("cocos_stat_" + key);
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, value)) : 0;
}
function incrementCounter(player, key, amount) {
  if (!Number.isFinite(amount)) return readCounter(player, key);
  const next = Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, readCounter(player, key) + amount));
  player.setDynamicProperty("cocos_stat_" + key, next);
  return next;
}
function playerStatLastDamageTaken(player, amount) {
  player.setDynamicProperty("cocos_stat_last_damage_taken", amount);
  incrementCounter(player, "damage_taken_total", amount);
}
function playerStatDamage(player, amount) {
  player.setDynamicProperty("cocos_stat_last_damage", amount);
  incrementCounter(player, "damage_dealt_total", amount);
}
function loadWaypoints(player) {
  const raw = player.getDynamicProperty("cocos_waypoint_data");
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    const valid = point => point && typeof point.name === "string" && point.name.length > 0 && point.name.length <= 24 &&
      Number.isFinite(point.x) && Number.isFinite(point.y) && Number.isFinite(point.z) &&
      typeof point.dimension === "string" && point.dimension.length > 0;
    if (Array.isArray(parsed)) return parsed.filter(valid).slice(0, 10);
    if (valid(parsed)) return [parsed];
  } catch (error) { console.warn("[CoCoS] Invalid waypoint data"); }
  return [];
}
function saveWaypoints(player, points) {
  player.setDynamicProperty("cocos_waypoint_data", JSON.stringify(points.slice(0, 10)));
}
function setting(player, feature, key, fallback) {
  const value = player.getDynamicProperty(propName(feature, key));
  const cfg = featureConfig(feature);
  const spec = cfg && cfg.settings.find(item => item.key === key);
  if (value === undefined || !spec) return fallback;
  if (spec.type === "toggle") return typeof value === "boolean" ? value : fallback;
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  const bounded = Math.max(spec.min, Math.min(spec.max, value));
  return spec.min + Math.round((bounded - spec.min) / spec.step) * spec.step;
}
function tell(player, message) { player.sendMessage(PREFIX + message); }
function themeColor(player) {
  const theme = player.getDynamicProperty("cocos_theme");
  return theme === "green" ? "§2" : theme === "white" ? "§f" : theme === "black" ? "§8" :
    theme === "transparent" ? "§7" : theme === "lime" ? "§a" : "§b";
}
function openThemeSettings(player) {
  const color = themeColor(player);
  const form = new ActionFormData().title(color + "CoCoS • Цвет меню")
    .body("Выбери оформление игрового меню. Настройка сохраняется для твоего игрока.");
  form.button("§b💙 Синяя — оригинальная");
  form.button("§2💚 Green — зелёная");
  form.button("§f🤍 White — светлая");
  form.button("§8🖤 Black — чёрная");
  form.button("§7◌ Прозрачная"); form.button("§aСалатовая");
  form.show(player).then(result => {
    if (result.canceled || !Number.isInteger(result.selection) || result.selection < 0 || result.selection >= 6) return;
    const themes = ["cyan", "green", "white", "black", "transparent", "lime"];
    player.setDynamicProperty("cocos_theme", themes[result.selection]);
    tell(player, "Цветовая тема сохранена. Открой меню заново, чтобы увидеть оформление.");
    system.run(() => openMenu(player));
  }).catch(error => tell(player, "Не удалось открыть выбор темы: " + error));
}

function openSettings(player, feature) {
  const cfg = featureConfig(feature);
  if (!cfg || !cfg.settings.length) return;
  const form = new ModalFormData().title(themeColor(player) + "CoCoS • " + cfg.label);
  for (const s of cfg.settings) {
    const current = setting(player, feature, s.key, s.default);
    if (s.type === "toggle") form.toggle(s.label, current);
    else form.slider(s.label, s.min, s.max, s.step, current);
  }
  form.show(player).then(result => {
    if (result.canceled || !result.formValues) return;
    if (result.formValues.length !== cfg.settings.length) return;
    cfg.settings.forEach((s, i) => {
      const value = result.formValues[i];
      if (s.type === "toggle" && typeof value === "boolean") player.setDynamicProperty(propName(feature, s.key), value);
      else if (s.type !== "toggle" && typeof value === "number" && Number.isFinite(value)) player.setDynamicProperty(propName(feature, s.key), Math.max(s.min, Math.min(s.max, value)));
    });
    tell(player, "Настройки " + cfg.label + " сохранены.");
  }).catch(error => tell(player, "Не удалось открыть настройки: " + error));
}

function resetAllFeatureSettings(player) {
  let resetCount = 0;
  for (const [feature, cfg] of Object.entries(FEATURES)) {
    for (const spec of cfg.settings) {
      player.setDynamicProperty(propName(feature, spec.key), spec.default);
      resetCount++;
    }
  }
  player.setDynamicProperty("cocos_theme", "cyan");
  player.setDynamicProperty("cocos_menu_page", 0);
  tell(player, "Настройки сброшены к значениям по умолчанию (" + resetCount + " параметров).");
}

function confirmResetAllFeatureSettings(player) {
  const count = Object.values(FEATURES).reduce((total, cfg) => total + cfg.settings.length, 0);
  const form = new ActionFormData().title(themeColor(player) + "CoCoS • Сброс настроек")
    .body("Будут сброшены " + count + " параметров всех функций, тема и страница меню. Сами функции не будут выключены.");
  form.button("§cСбросить настройки");
  form.button("Оставить как есть");
  form.show(player).then(result => {
    if (result.canceled || result.selection !== 0) return;
    resetAllFeatureSettings(player);
    system.run(() => openSettingsList(player));
  }).catch(error => tell(player, "Не удалось выполнить сброс: " + error));
}

function openSettingsList(player, page = 0) {
  const keys = Object.keys(FEATURES).filter(key => FEATURES[key].settings.length > 0);
  const pageSize = 8;
  const pages = Math.max(1, Math.ceil(keys.length / pageSize));
  page = Number.isInteger(page) ? Math.max(0, Math.min(pages - 1, page)) : 0;
  const start = page * pageSize;
  const visible = keys.slice(start, start + pageSize);
  const actions = visible.map(key => () => openSettings(player, key));
  const form = new ActionFormData().title(themeColor(player) + "CoCoS • Настройки")
    .body("Страница " + (page + 1) + "/" + pages + " • Функций с настройками: " + keys.length);
  for (const key of visible) form.button(FEATURES[key].label);
  if (page > 0) {
    form.button("← Предыдущая");
    actions.push(() => openSettingsList(player, page - 1));
  }
  if (page + 1 < pages) {
    form.button("Следующая →");
    actions.push(() => openSettingsList(player, page + 1));
  }
  form.button("🎨 Цвет игрового меню");
  actions.push(() => openThemeSettings(player));
  form.button("↺ Сбросить все настройки");
  actions.push(() => confirmResetAllFeatureSettings(player));
  form.show(player).then(result => {
    if (result.canceled || !Number.isInteger(result.selection)) return;
    const action = actions[result.selection];
    if (action) action();
  }).catch(error => tell(player, "Ошибка меню: " + error));
}

function resetPlayerStats(player) {
  for (const key of ["blocks_broken", "kills", "deaths", "damage_taken_total", "damage_dealt_total", "last_damage_taken", "last_damage"]) {
    player.setDynamicProperty("cocos_stat_" + key, 0);
  }
}
function openStatsMenu(player) {
  const form = new ActionFormData().title(themeColor(player) + "CoCoS • Статистика")
    .body("Разрушено блоков: " + readCounter(player, "blocks_broken") +
      "\nУстранения: " + readCounter(player, "kills") +
      "\nСмерти: " + readCounter(player, "deaths") +
      "\nНанесено урона: " + readCounter(player, "damage_dealt_total").toFixed(1) + " HP" +
      "\nПолучено урона: " + readCounter(player, "damage_taken_total").toFixed(1) + " HP");
  form.button("§cСбросить статистику");
  form.button("Назад");
  form.show(player).then(result => {
    if (result.canceled || result.selection === undefined) return;
    if (result.selection === 0) {
      const confirm = new ActionFormData().title(themeColor(player) + "Сброс статистики")
        .body("Точно обнулить всю личную статистику? Это действие нельзя отменить.");
      confirm.button("§cДа, сбросить");
      confirm.button("Нет, оставить");
      confirm.show(player).then(answer => {
        if (!answer.canceled && answer.selection === 0) {
          resetPlayerStats(player);
          tell(player, "Личная статистика сброшена.");
        }
        system.run(() => openStatsMenu(player));
      }).catch(error => tell(player, "Ошибка подтверждения: " + error));
    }
  }).catch(error => tell(player, "Ошибка статистики: " + error));
}

function openTeamMenu(player) {
  const current = ["red", "blue", "green"].find(team => player.hasTag("cocos_team_" + team)) || "нет";
  const form = new ActionFormData().title(themeColor(player) + "CoCoS • Команда")
    .body("Текущая команда: " + current + ". Союзников можно исключить из боевых функций в настройках Teams.");
  form.button("§cКрасная команда");
  form.button("§9Синяя команда");
  form.button("§aЗелёная команда");
  form.button("§7Без команды");
  form.show(player).then(result => {
    if (result.canceled || result.selection === undefined) return;
    const teams = ["red", "blue", "green"];
    for (const team of teams) { try { player.removeTag("cocos_team_" + team); } catch (error) {} }
    if (result.selection < 3) {
      const team = teams[result.selection];
      player.addTag("cocos_team_" + team);
      setOn(player, "teams", true);
      tell(player, "Команда установлена: " + team + ".");
    } else tell(player, "Команда очищена.");
    system.run(() => openTeamMenu(player));
  }).catch(error => tell(player, "Ошибка меню команд: " + error));
}

function openWaypointMenu(player) {
  const points = loadWaypoints(player);
  const form = new ActionFormData().title(themeColor(player) + "CoCoS • Метки")
    .body("Сохранено точек: " + points.length + "/10. Нажми на существующую точку, чтобы удалить её.");
  for (const point of points) form.button("§d" + point.name + " §7(" + point.x + ", " + point.y + ", " + point.z + ")");
  form.button("§a+ Сохранить точку здесь");
  form.button("§cУдалить все точки");
  form.show(player).then(result => {
    if (result.canceled || result.selection === undefined) return;
    if (result.selection < points.length) {
      const selected = points[result.selection];
      saveWaypoints(player, points.filter((_, index) => index !== result.selection));
      tell(player, "Точка «" + selected.name + "» удалена.");
      system.run(() => openWaypointMenu(player));
    } else if (result.selection === points.length) {
      if (points.length >= 10) { tell(player, "Достигнут лимит 10 точек."); return; }
      const location = player.location;
      const name = "Метка " + (points.length + 1);
      points.push({ name, x: Math.floor(location.x), y: Math.floor(location.y), z: Math.floor(location.z), dimension: player.dimension.id });
      saveWaypoints(player, points);
      setOn(player, "waypoints", true);
      tell(player, "Сохранена точка «" + name + "».");
      system.run(() => openWaypointMenu(player));
    } else if (result.selection === points.length + 1) {
      saveWaypoints(player, []);
      tell(player, "Все точки удалены.");
      system.run(() => openWaypointMenu(player));
    }
  }).catch(error => tell(player, "Ошибка меню меток: " + error));
}

function openMenu(player) {
  const keys = Object.keys(FEATURES);
  const color = themeColor(player);
  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(keys.length / pageSize));
  const storedPage = player.getDynamicProperty("cocos_menu_page");
  const page = Number.isInteger(storedPage) ? Math.max(0, Math.min(pageCount - 1, storedPage)) : 0;
  const visible = keys.slice(page * pageSize, (page + 1) * pageSize);
  const form = new ActionFormData().title(color + "♛ CoCoS_CLIENT").body("Наши функции • " + (page + 1) + "/" + Math.ceil(keys.length / pageSize));
  for (const key of visible) form.button((isOn(player, key) ? "§a● " : "§7○ ") + color + FEATURES[key].label + "  ›");
  form.button("← Назад"); form.button("Вперёд →");
  form.button("⚙ Настройки функций"); form.button("🎨 Цвет меню");
  form.button("Статус всех функций"); form.button("📍 Метки и точки");
  form.button("👥 Моя команда"); form.button("📊 Статистика");
  form.show(player).then(result => {
    if (result.canceled || result.selection === undefined) return;
    const selected = result.selection;
    if (selected < visible.length) {
      const key = visible[selected], next = !isOn(player,key);
      setOn(player,key,next);
      if (!next && FEATURES[key].kind === "effect") { try { player.removeEffect(FEATURES[key].id); } catch(e) {} }
      tell(player, FEATURES[key].label + ": " + (next ? "ON" : "OFF"));
      system.run(() => openMenu(player));
    } else if (selected === visible.length || selected === visible.length + 1) {
      const delta = selected === visible.length ? -1 : 1;
      const pages = Math.ceil(keys.length / pageSize);
      player.setDynamicProperty("cocos_menu_page", (page + delta + pages) % pages);
      system.run(() => openMenu(player));
    } else if (selected === visible.length + 2) openSettingsList(player);
    else if (selected === visible.length + 3) openThemeSettings(player);
    else if (selected === visible.length + 4) { tell(player, keys.map(k => FEATURES[k].label + ": " + (isOn(player,k) ? "ON" : "OFF")).join(" | ")); system.run(() => openMenu(player)); }
    else if (selected === visible.length + 5) openWaypointMenu(player);
    else if (selected === visible.length + 6) openTeamMenu(player);
    else if (selected === visible.length + 7) openStatsMenu(player);
  }).catch(error => tell(player, "Ошибка меню: " + error));
}

function armorItemScore(item, rankList, suffix) {
  if (!item || !item.typeId.endsWith(suffix)) return -1;
  const rank = rankList.findIndex(material => item.typeId.endsWith(material + suffix));
  if (rank < 0) return -1;
  let durabilityPercent = 100;
  try {
    const durability = item.getComponent("minecraft:durability");
    if (durability && durability.maxDurability > 0) {
      durabilityPercent = Math.max(0, Math.min(100,
        (durability.maxDurability - durability.damage) * 100 / durability.maxDurability));
    }
  } catch (error) {}
  // Материал важнее износа; при одинаковом материале выбираем более целую вещь.
  return rank * 1000 + durabilityPercent;
}

function equipBestArmor(player) {
  const inventory = player.getComponent("minecraft:inventory");
  const equippable = player.getComponent("minecraft:equippable");
  if (!inventory || !inventory.container || !equippable) return;
  const container = inventory.container;
  const materials = ["leather", "golden", "chainmail", "iron", "diamond", "netherite"];
  const slots = [
    { equipment: EquipmentSlot.Head, suffix: "_helmet" },
    { equipment: EquipmentSlot.Chest, suffix: "_chestplate" },
    { equipment: EquipmentSlot.Legs, suffix: "_leggings" },
    { equipment: EquipmentSlot.Feet, suffix: "_boots" }
  ];
  for (const slot of slots) {
    const current = equippable.getEquipment(slot.equipment);
    if (current && !setting(player, "autoarmor", "replace", true)) continue;
    const currentScore = armorItemScore(current, materials, slot.suffix);
    let bestSlot = -1;
    let bestScore = currentScore;
    for (let i = 0; i < container.size; i++) {
      const item = container.getItem(i);
      const score = armorItemScore(item, materials, slot.suffix);
      if (score > bestScore) {
        bestScore = score;
        bestSlot = i;
      }
    }
    if (bestSlot < 0) continue;
    const replacement = container.getItem(bestSlot);
    try {
      // Меняем только на строго более подходящую вещь; текущую броню кладём обратно в тот же слот.
      equippable.setEquipment(slot.equipment, replacement);
      container.setItem(bestSlot, current);
      player.onScreenDisplay.setActionBar("§bCoCoS §7| §aAUTO ARMOR §f" +
        replacement.typeId.replace("minecraft:", "").toUpperCase());
    } catch (error) {
      console.warn("[CoCoS Auto Armor] " + error);
    }
  }
}

function toolTypeForBlock(blockId) {
  const id = String(blockId || "").replace("minecraft:", "");
  if (/(stone|deepslate|ore|obsidian|ancient_debris|netherrack|end_stone|bricks|anvil|rail|copper_block|iron_block|gold_block|diamond_block|emerald_block|redstone_block|lapis_block)/.test(id)) return "pickaxe";
  if (/(log|wood|stem|hyphae|planks|crafting_table|chest|barrel|bookshelf|pumpkin|melon|hay_block|bamboo_block)/.test(id)) return "axe";
  if (/(dirt|grass_block|sand|gravel|clay|snow|mud|soul_sand|soul_soil|farmland|podzol|mycelium)/.test(id)) return "shovel";
  if (/(wool|leaves|vine|cobweb|glow_lichen|moss)/.test(id)) return "shears";
  return undefined;
}

function equipBestToolForLook(player) {
  const inventory = player.getComponent("minecraft:inventory");
  const equippable = player.getComponent("minecraft:equippable");
  if (!inventory || !inventory.container || !equippable ||
      typeof player.getBlockFromViewDirection !== "function") return;
  const hit = player.getBlockFromViewDirection({
    maxDistance: setting(player, "autotool", "distance", 6)
  });
  if (!hit || !hit.block) return;
  const wanted = toolTypeForBlock(hit.block.typeId);
  if (!wanted) return;
  const held = equippable.getEquipment(EquipmentSlot.Mainhand);
  const suffix = "_" + wanted;
  const rank = ["wooden", "golden", "stone", "iron", "diamond", "netherite"];
  const heldType = held ? held.typeId.replace("minecraft:", "") : "";
  const heldMatches = wanted === "shears"
    ? heldType === "shears"
    : heldType.endsWith(suffix);
  let bestSlot = -1;
  let bestRank = heldMatches ? rank.findIndex(material => heldType.startsWith(material + suffix)) : -1;
  if (wanted === "shears" && heldMatches) bestRank = 0;
  const container = inventory.container;
  for (let slot = 0; slot < container.size; slot++) {
    const item = container.getItem(slot);
    if (!item) continue;
    const type = item.typeId.replace("minecraft:", "");
    const matches = wanted === "shears" ? type === "shears" : type.endsWith(suffix);
    if (!matches) continue;
    const itemRank = wanted === "shears" ? 0 : rank.findIndex(material => type.startsWith(material + suffix));
    if (itemRank > bestRank) {
      bestRank = itemRank;
      bestSlot = slot;
    }
  }
  if (bestSlot < 0) return;
  const nextTick = autoToolNextSwitch.get(player.id) || 0;
  if (system.currentTick < nextTick) return;
  try {
    const replacement = container.getItem(bestSlot);
    equippable.setEquipment(EquipmentSlot.Mainhand, replacement);
    container.setItem(bestSlot, held);
    autoToolNextSwitch.set(player.id, system.currentTick + setting(player, "autotool", "cooldown", 4));
    player.onScreenDisplay.setActionBar("§bCoCoS §7| §eAUTO TOOL §f" + wanted.toUpperCase());
  } catch (error) {
    autoToolNextSwitch.set(player.id, system.currentTick + 20);
    console.warn("[CoCoS Auto Tool] " + error);
  }
}

function equipBestWeaponForLook(player) {
  const inventory = player.getComponent("minecraft:inventory");
  const equippable = player.getComponent("minecraft:equippable");
  if (!inventory || !inventory.container || !equippable ||
      typeof player.getEntitiesFromViewDirection !== "function") return;
  const hits = player.getEntitiesFromViewDirection({
    maxDistance: setting(player, "autoweapon", "distance", 4)
  });
  const hit = hits.length ? hits[0] : undefined;
  const target = hit && hit.entity;
  if (!target || target.id === player.id || target.isValid === false ||
      target.dimension.id !== player.dimension.id ||
      target.typeId === "minecraft:item" || target.typeId === "minecraft:xp_orb" ||
      shouldIgnoreTeammate(player, target)) return;

  // Do not switch weapons for a target hidden behind a solid block.
  if (typeof player.getBlockFromViewDirection === "function") {
    const blockHit = player.getBlockFromViewDirection({ maxDistance: hit.distance });
    if (blockHit && blockHit.block) {
      const head = player.getHeadLocation();
      const blockPoint = {
        x: blockHit.block.location.x + blockHit.faceLocation.x,
        y: blockHit.block.location.y + blockHit.faceLocation.y,
        z: blockHit.block.location.z + blockHit.faceLocation.z
      };
      const blockDistance = Math.sqrt(
        (blockPoint.x - head.x) ** 2 +
        (blockPoint.y - head.y) ** 2 +
        (blockPoint.z - head.z) ** 2
      );
      if (blockDistance + 0.15 < hit.distance) return;
    }
  }

  const held = equippable.getEquipment(EquipmentSlot.Mainhand);
  const heldType = held ? held.typeId.replace("minecraft:", "") : "";
  const rank = ["wooden", "golden", "stone", "iron", "diamond", "netherite"];
  const heldRank = rank.findIndex(material => heldType === material + "_sword");
  let bestRank = heldRank;
  let bestSlot = -1;
  const container = inventory.container;
  for (let slot = 0; slot < container.size; slot++) {
    const item = container.getItem(slot);
    if (!item) continue;
    const type = item.typeId.replace("minecraft:", "");
    const material = rank.findIndex(name => type === name + "_sword");
    if (material > bestRank) {
      bestRank = material;
      bestSlot = slot;
    }
  }
  if (bestSlot < 0) return;
  const nextTick = autoWeaponNextSwitch.get(player.id) || 0;
  if (system.currentTick < nextTick) return;
  try {
    const replacement = container.getItem(bestSlot);
    equippable.setEquipment(EquipmentSlot.Mainhand, replacement);
    container.setItem(bestSlot, held);
    autoWeaponNextSwitch.set(player.id, system.currentTick + setting(player, "autoweapon", "cooldown", 4));
    player.onScreenDisplay.setActionBar("§bCoCoS §7| §cAUTO WEAPON §fSWORD");
  } catch (error) {
    autoWeaponNextSwitch.set(player.id, system.currentTick + 20);
    console.warn("[CoCoS Auto Weapon] " + error);
  }
}

function equipTotem(player) {
  const inventory = player.getComponent("minecraft:inventory");
  const equippable = player.getComponent("minecraft:equippable");
  if (!inventory || !inventory.container || !equippable) return;
  const health = player.getComponent("minecraft:health");
  if (setting(player, "autototem", "onlyLowHealth", false) &&
      (!health || health.currentValue > setting(player, "autototem", "threshold", 8))) return;

  const offhand = equippable.getEquipment(EquipmentSlot.Offhand);
  if (offhand && offhand.typeId === "minecraft:totem_of_undying") return;
  if (offhand && !setting(player, "autototem", "replace", true)) return;

  const container = inventory.container;
  let totemSlot = -1;
  for (let i = 0; i < container.size; i++) {
    const item = container.getItem(i);
    if (item && item.typeId === "minecraft:totem_of_undying") {
      totemSlot = i;
      break;
    }
  }
  if (totemSlot < 0) return;

  try {
    const totem = container.getItem(totemSlot);
    const displaced = equippable.setEquipment(EquipmentSlot.Offhand, totem);
    container.setItem(totemSlot, displaced === undefined ? offhand : displaced);
    player.onScreenDisplay.setActionBar("§bCoCoS §7| §6AUTO TOTEM §fТотем установлен");
  } catch (error) {
    console.warn("[CoCoS Auto Totem] " + error);
  }
}

function command(player, raw) {
  const rawArgs = raw.trim().split(/\s+/);
  const args = rawArgs.map(part => part.toLowerCase());
  if (args[0] !== "!cocos") return;
  if (!args[1] || args[1] === "menu" || args[1] === "help" || args[1] === "list") { openMenu(player); return; }
  if (args[1] === "stats") {
    if (args[2] === "reset") {
      resetPlayerStats(player);
      tell(player, "Личная статистика сброшена.");
    } else {
      tell(player, "Статистика: блоки " + readCounter(player, "blocks_broken") +
        " • устранения " + readCounter(player, "kills") +
        " • смерти " + readCounter(player, "deaths") +
        " • нанесено " + readCounter(player, "damage_dealt_total").toFixed(1) + " HP" +
        " • получено " + readCounter(player, "damage_taken_total").toFixed(1) + " HP");
    }
    return;
  }
  if (args[1] === "waypoint") {
    const action = args[2];
    const points = loadWaypoints(player);
    if (action === "set") {
      const name = (rawArgs.slice(3).join(" ") || "Метка").slice(0, 24);
      const p = player.location;
      const next = points.filter(point => point.name.toLowerCase() !== name.toLowerCase());
      if (next.length >= 10) {
        tell(player, "Можно хранить максимум 10 точек. Удали старую командой !cocos waypoint remove <имя>.");
        return;
      }
      next.push({ name, x: Math.floor(p.x), y: Math.floor(p.y), z: Math.floor(p.z), dimension: player.dimension.id });
      saveWaypoints(player, next);
      setOn(player, "waypoints", true);
      tell(player, "Точка «" + name + "» сохранена. Всего: " + next.length + "/10.");
    } else if (action === "clear") {
      saveWaypoints(player, []);
      tell(player, "Все точки удалены.");
    } else if (action === "remove") {
      const name = rawArgs.slice(3).join(" ").toLowerCase();
      const next = points.filter(point => point.name.toLowerCase() !== name);
      saveWaypoints(player, next);
      tell(player, next.length === points.length ? "Точка не найдена." : "Точка удалена.");
    } else if (action === "list") {
      if (!points.length) tell(player, "Сохранённых точек нет.");
      else tell(player, points.map(w => w.name + ": " + w.x + ", " + w.y + ", " + w.z + " (" + w.dimension + ")").join(" | "));
    } else tell(player, "Используй: !cocos waypoint set <имя> | list | remove <имя> | clear");
    return;
  }
  if (args[1] === "team") {
    const team = args[2];
    if (["red", "blue", "green", "clear"].includes(team)) {
      for (const tag of ["cocos_team_red", "cocos_team_blue", "cocos_team_green"]) { try { player.removeTag(tag); } catch (e) {} }
    }
    if (["red", "blue", "green"].includes(team)) {
      player.addTag("cocos_team_" + team);
      setOn(player, "teams", true);
      tell(player, "Команда установлена: " + team);
    } else if (team === "clear") { tell(player, "Команда очищена."); }
    else tell(player, "Используй: !cocos team red|blue|green|clear");
    return;
  }
  if (args[1] === "status") {
    tell(player, Object.keys(FEATURES).map(k => FEATURES[k].label + ": " + (isOn(player, k) ? "ON" : "OFF")).join(" | "));
    return;
  }
  if (args[1] === "set") {
    const feature = args[2], cfg = featureConfig(feature), key = args[3], rawValue = args[4];
    const spec = cfg && cfg.settings.find(s => s.key === key);
    if (!spec || rawValue === undefined) {
      tell(player, "Формат: !cocos set <функция> <параметр> <значение>. Например: !cocos set radar distance 32");
      return;
    }
    let value;
    if (spec.type === "toggle") {
      if (rawValue !== "on" && rawValue !== "off" && rawValue !== "true" && rawValue !== "false") {
        tell(player, "Для " + key + " используй on или off.");
        return;
      }
      value = rawValue === "on" || rawValue === "true";
    } else {
      value = Number(rawValue);
      if (!Number.isFinite(value)) { tell(player, "Значение должно быть числом."); return; }
      value = Math.max(spec.min, Math.min(spec.max, value));
      value = spec.min + Math.round((value - spec.min) / spec.step) * spec.step;
    }
    player.setDynamicProperty(propName(feature, key), value);
    tell(player, cfg.label + " • " + key + " = " + value);
    return;
  }
  const cfg = featureConfig(args[1]);
  if (!cfg || (args[2] !== "on" && args[2] !== "off")) {
    tell(player, "Команды: !cocos menu | !cocos status | !cocos <функция> on/off | !cocos set <функция> <параметр> <значение> | !cocos waypoint set/list/clear | !cocos team red/blue/green/clear");
    return;
  }
  const on = args[2] === "on";
  setOn(player, args[1], on);
  if (!on && cfg.kind === "effect") { try { player.removeEffect(cfg.id); } catch (e) {} }
  tell(player, cfg.label + ": " + (on ? "ON" : "OFF"));
}

world.afterEvents.playerBreakBlock.subscribe(event => {
  try {
    const player = event.player;
    if (player && isOn(player, "breakcounter")) incrementCounter(player, "blocks_broken", 1);
  } catch (error) { console.warn("[CoCoS Break Counter] " + error); }
});

world.afterEvents.entityDie.subscribe(event => {
  try {
    const dead = event.deadEntity;
    if (dead && dead.typeId === "minecraft:player") {
      if (isOn(dead, "deathcounter")) incrementCounter(dead, "deaths", 1);
      // A death ends that player's current elimination streak.
      killStreaks.delete(dead.id);
    }
    const attacker = event.damageSource && event.damageSource.damagingEntity;
    if (!attacker || attacker.typeId !== "minecraft:player" || !dead || dead.id === attacker.id) return;
    if (isOn(attacker, "killcounter")) incrementCounter(attacker, "kills", 1);
    if (isOn(attacker, "killstreak")) {
      const previous = killStreaks.get(attacker.id) || { current: 0, best: 0 };
      const current = previous.current + 1;
      const best = Math.max(previous.best, current);
      killStreaks.set(attacker.id, { current, best });
      const bestText = setting(attacker, "killstreak", "showBest", true) ? " §7• рекорд " + best : "";
      attacker.onScreenDisplay.setActionBar("§bCoCoS §7| §cKILL STREAK x" + current + bestText);
      const milestone = setting(attacker, "killstreak", "milestone", 5);
      if (setting(attacker, "killstreak", "sound", false) && current % milestone === 0) {
        try { attacker.playSound("random.levelup", { volume: 0.65, pitch: 1 + Math.min(current, 20) / 20 }); } catch (soundError) {}
      }
    }
    if (isOn(attacker, "killeffects")) {
      try {
        if (setting(attacker, "killeffects", "particles", true)) {
          dead.dimension.spawnParticle("minecraft:totem_particle", dead.location);
        }
        if (setting(attacker, "killeffects", "sound", true)) {
          attacker.playSound("random.levelup", { volume: 0.7, pitch: 1.2 });
        }
      } catch (effectError) {
        console.warn("[CoCoS Kill Effects] " + effectError);
      }
    }
  } catch (error) { console.warn("[CoCoS Entity Death Counters] " + error); }
});

world.afterEvents.entityHurt.subscribe(event => {
  try {
    const target = event.hurtEntity;
    const amount = Number(event.damage);
    if (target && target.typeId === "minecraft:player" && isOn(target, "damagetaken") && Number.isFinite(amount) && amount > 0) {
      playerStatLastDamageTaken(target, amount);
    }
    const attacker = event.damageSource && event.damageSource.damagingEntity;
    const now = system.currentTick;
    if (target && target.typeId === "minecraft:player" && isOn(target, "combatlog") && setting(target, "combatlog", "showIncoming", true) && Number.isFinite(amount) && amount > 0) {
      recentCombatLogs.set(target.id, { text: "§c−" + amount.toFixed(1) + " HP §7получено", expires: now + setting(target, "combatlog", "duration", 6) * 20 });
    }
    if (!attacker || attacker.typeId !== "minecraft:player" || !target || target.id === attacker.id) return;
    if (isOn(attacker, "combatlog") && setting(attacker, "combatlog", "showOutgoing", true) && Number.isFinite(amount) && amount > 0) {
      recentCombatLogs.set(attacker.id, { text: "§a+" + amount.toFixed(1) + " HP §7нанесено • " + (target.nameTag || target.typeId.replace("minecraft:", "")), expires: now + setting(attacker, "combatlog", "duration", 6) * 20 });
    }
    if (isOn(attacker, "dpsmeter") && Number.isFinite(amount) && amount > 0) {
      const samples = dpsSamples.get(attacker.id) || [];
      samples.push({ tick: now, damage: amount });
      dpsSamples.set(attacker.id, samples);
    }
    if (isOn(attacker, "damagetracker") && Number.isFinite(amount) && amount > 0) {
      playerStatDamage(attacker, amount);
    }
    if (Number.isFinite(amount) && amount > 0) {
      if (!shouldIgnoreTeammate(attacker, target) && isOn(attacker, "hitsounds")) {
        try {
          attacker.playSound("random.orb", {
            volume: setting(attacker, "hitsounds", "volume", 6) / 10,
            pitch: setting(attacker, "hitsounds", "pitch", 10) / 10
          });
        } catch (soundError) { console.warn("[CoCoS Hit Sounds] " + soundError); }
      }
      const now = system.currentTick;
      if (isOn(attacker, "combocounter")) {
        const previous = comboStates.get(attacker.id);
        const windowTicks = setting(attacker, "combocounter", "window", 30);
        const count = previous && now - previous.lastTick <= windowTicks ? previous.count + 1 : 1;
        const best = Math.max(previous ? previous.best : 0, count);
        comboStates.set(attacker.id, { count, best, lastTick: now });
        const bestText = setting(attacker, "combocounter", "showBest", true) ? " §7• рекорд " + best : "";
        attacker.onScreenDisplay.setActionBar("§bCoCoS §7| §dCOMBO x" + count + bestText);
      }
      if (isOn(attacker, "targetstreak")) {
        const previous = targetStreakStates.get(attacker.id);
        const windowTicks = setting(attacker, "targetstreak", "window", 30);
        const count = previous && previous.targetId === target.id && now - previous.lastTick <= windowTicks ? previous.count + 1 : 1;
        targetStreakStates.set(attacker.id, { targetId: target.id, count, lastTick: now });
        attacker.onScreenDisplay.setActionBar("§bCoCoS §7| §cTARGET STREAK x" + count + " §7→ §f" + (target.nameTag || target.typeId.replace("minecraft:", "")));
      }
      if (isOn(attacker, "hitrhythm")) {
        const previous = hitRhythmStates.get(attacker.id);
        const resetAfter = setting(attacker, "hitrhythm", "resetAfter", 40);
        const continuing = previous && now - previous.lastTick <= resetAfter;
        const gap = continuing ? now - previous.lastTick : 0;
        const samples = continuing ? previous.samples + 1 : 1;
        const total = continuing ? previous.total + gap : 0;
        hitRhythmStates.set(attacker.id, { lastTick: now, samples, total });
        if (setting(attacker, "hitrhythm", "showAverage", true) && samples > 1) {
          attacker.onScreenDisplay.setActionBar("§bCoCoS §7| §eHIT RHYTHM §f" + (total / (samples - 1) / 20).toFixed(2) + "с между ударами");
        }
      }
    }
    if (!isOn(attacker, "targethud")) return;
    recentTargets.set(attacker.id, {
      entity: target,
      name: target.nameTag || target.typeId.replace("minecraft:", ""),
      dimension: target.dimension.id,
      expires: system.currentTick + setting(attacker, "targethud", "duration", 5) * 20
    });
  } catch (error) {
    console.warn("[CoCoS Target HUD] " + error);
  }
});

world.afterEvents.playerInteractWithEntity.subscribe(event => {
  try {
    const player = event.player;
    const target = event.target;
    if (!player || !target || !isOn(player, "entityinspector")) return;
    const dx = target.location.x - player.location.x;
    const dy = target.location.y - player.location.y;
    const dz = target.location.z - player.location.z;
    recentInspections.set(player.id, {
      name: target.nameTag || target.typeId.replace("minecraft:", ""),
      type: target.typeId,
      distance: Math.round(Math.sqrt(dx * dx + dy * dy + dz * dz) * 10) / 10,
      dimension: target.dimension.id,
      expires: system.currentTick + setting(player, "entityinspector", "duration", 5) * 20
    });
  } catch (error) {
    console.warn("[CoCoS Entity Inspector] " + error);
  }
});

world.beforeEvents.chatSend.subscribe(event => {
  if (!/^!cocos(?:\s|$)/i.test(event.message)) return;
  event.cancel = true;
  const player = event.sender, message = event.message;
  system.run(() => { try { command(player, message); } catch (error) { try { tell(player, "Ошибка: " + error); } catch (_) {} } });
});

system.runInterval(() => {
  for (const player of world.getPlayers()) {
    if (isOn(player, "autoarmor")) {
      try { equipBestArmor(player); } catch (error) { console.warn("[CoCoS Auto Armor] " + error); }
    }
    if (isOn(player, "autototem")) {
      try { equipTotem(player); } catch (error) { console.warn("[CoCoS Auto Totem] " + error); }
    }
    if (isOn(player, "autotool")) {
      try { equipBestToolForLook(player); } catch (error) { console.warn("[CoCoS Auto Tool] " + error); }
    } else autoToolNextSwitch.delete(player.id);
    if (isOn(player, "autoweapon")) {
      try { equipBestWeaponForLook(player); } catch (error) { console.warn("[CoCoS Auto Weapon] " + error); }
    } else autoWeaponNextSwitch.delete(player.id);
    if (isOn(player, "immortality")) {
      try {
        const level = setting(player, "immortality", "strength", 5);
        player.addEffect("resistance", 240, { amplifier: level - 1, showParticles: false });
        if (setting(player, "immortality", "regeneration", true)) {
          player.addEffect("regeneration", 240, { amplifier: 4, showParticles: false });
        }
        player.addEffect("fire_resistance", 240, { amplifier: 0, showParticles: false });
      } catch (error) { console.warn("[CoCoS Immortality] " + error); }
    }
  }
  const players = world.getPlayers();
  const onlineIds = new Set(players.map(player => player.id));
  for (const player of players) {
    try {
      if (!sessionStarts.has(player.id)) sessionStarts.set(player.id, system.currentTick);
      const lines = [];
      if (isOn(player, "inventoryhud")) {
        try {
          const inventory = player.getComponent("minecraft:inventory");
          const container = inventory && inventory.container;
          if (container) {
            let occupied = 0, total = 0;
            for (let slot = 0; slot < container.size; slot++) {
              const item = container.getItem(slot);
              if (item) { occupied++; total += item.amount; }
            }
            const showSlots = setting(player, "inventoryhud", "showSlots", true);
            lines.push("§6INV §f" + total + " предметов" + (showSlots ? " §7• " + occupied + "/" + container.size + " слотов" : ""));
          }
        } catch (error) { console.warn("[CoCoS Inventory HUD] " + error); }
      }
      if (isOn(player, "blockinspector")) {
        try {
          if (typeof player.getBlockFromViewDirection === "function") {
            const hit = player.getBlockFromViewDirection({ maxDistance: setting(player, "blockinspector", "distance", 6) });
            if (hit && hit.block) {
              const b = hit.block.location;
              const type = hit.block.typeId.replace("minecraft:", "");
              lines.push("§eBLOCK §f" + type + " §7" + b.x + " " + b.y + " " + b.z);
            } else lines.push("§eBLOCK §7нет блока перед вами");
          }
        } catch (error) { console.warn("[CoCoS Block Inspector] " + error); }
      }
      if (isOn(player, "playercounter")) {
        try {
          const radius = setting(player, "playercounter", "distance", 64);
          const nearbyPlayers = world.getPlayers().filter(other => {
            if (other.id === player.id || other.dimension.id !== player.dimension.id) return false;
            const dx = other.location.x - player.location.x;
            const dy = other.location.y - player.location.y;
            const dz = other.location.z - player.location.z;
            return dx * dx + dy * dy + dz * dz <= radius * radius;
          });
          lines.push("§dPLAYERS §f" + nearbyPlayers.length + " §7в радиусе " + radius);
        } catch (error) { console.warn("[CoCoS Player Counter] " + error); }
      }
      if (isOn(player, "breakcounter") && setting(player, "breakcounter", "show", true)) lines.push("§6BLOCKS §f" + readCounter(player, "blocks_broken"));
      if (isOn(player, "killcounter") && setting(player, "killcounter", "show", true)) lines.push("§cKILLS §f" + readCounter(player, "kills"));
      if (isOn(player, "deathcounter") && setting(player, "deathcounter", "show", true)) lines.push("§cDEATHS §f" + readCounter(player, "deaths"));
      if (isOn(player, "damagetaken")) {
        const parts = [];
        if (setting(player, "damagetaken", "showLast", true) && player.getDynamicProperty("cocos_stat_last_damage_taken") !== undefined) parts.push("последний " + Number(player.getDynamicProperty("cocos_stat_last_damage_taken")).toFixed(1));
        if (setting(player, "damagetaken", "showTotal", true)) parts.push("всего " + readCounter(player, "damage_taken_total").toFixed(1));
        if (parts.length) lines.push("§4TAKEN §f" + parts.join(" • "));
      }
      if (isOn(player, "combatlog")) {
        const entry = recentCombatLogs.get(player.id);
        if (entry && system.currentTick <= entry.expires) lines.push("§bCOMBAT §f" + entry.text);
        else if (entry) recentCombatLogs.delete(player.id);
      }
      if (isOn(player, "dpsmeter")) {
        const windowTicks = setting(player, "dpsmeter", "window", 5) * 20;
        const cutoff = system.currentTick - windowTicks;
        const samples = (dpsSamples.get(player.id) || []).filter(sample => sample.tick >= cutoff);
        dpsSamples.set(player.id, samples);
        const damage = samples.reduce((sum, sample) => sum + sample.damage, 0);
        const dps = damage / Math.max(1, windowTicks / 20);
        const peak = Math.max(dpsPeaks.get(player.id) || 0, dps);
        dpsPeaks.set(player.id, peak);
        lines.push("§cDPS §f" + dps.toFixed(1) + (setting(player, "dpsmeter", "showPeak", true) ? " §7• пик " + peak.toFixed(1) : ""));
      }
      if (isOn(player, "damagetracker")) {
        const parts = [];
        if (setting(player, "damagetracker", "showLast", true) && player.getDynamicProperty("cocos_stat_last_damage") !== undefined) parts.push("последний " + Number(player.getDynamicProperty("cocos_stat_last_damage")).toFixed(1));
        if (setting(player, "damagetracker", "showTotal", true)) parts.push("всего " + readCounter(player, "damage_dealt_total").toFixed(1));
        if (parts.length) lines.push("§cDAMAGE §f" + parts.join(" • "));
      }
      if (isOn(player, "lowhealthalert")) {
        try {
          const health = player.getComponent("minecraft:health");
          const threshold = setting(player, "lowhealthalert", "threshold", 8);
          const recoveryMargin = setting(player, "lowhealthalert", "recoveryMargin", 2);
          const currentHealth = health ? health.currentValue : Infinity;
          if (currentHealth <= threshold) {
            const nextTick = nextHealthAlert.get(player.id) || 0;
            if (system.currentTick >= nextTick) {
              player.sendMessage("§c⚠ CoCoS: мало здоровья — " + Math.ceil(currentHealth) + " HP!");
              nextHealthAlert.set(player.id, system.currentTick + setting(player, "lowhealthalert", "cooldown", 4) * 20);
            }
          } else if (currentHealth > threshold + recoveryMargin) {
            // Сбрасываем предупреждение только после заметного восстановления,
            // чтобы здоровье на границе порога не вызывало частые сообщения.
            nextHealthAlert.delete(player.id);
          }
        } catch (error) { console.warn("[CoCoS Low Health Alert] " + error); }
      } else nextHealthAlert.delete(player.id);
      if (isOn(player, "positionhud")) {
        const p = player.location;
        const format = value => setting(player, "positionhud", "decimals", true) ? value.toFixed(1) : String(Math.floor(value));
        lines.push("§3POS §f" + format(p.x) + " / " + format(p.y) + " / " + format(p.z));
      }
      if (isOn(player, "dimensionhud")) {
        const dimensionNames = { "minecraft:overworld": "Обычный мир", "minecraft:nether": "Незер", "minecraft:the_end": "Энд" };
        const dimensionId = player.dimension.id;
        const dimensionName = dimensionNames[dimensionId] || dimensionId;
        lines.push("§5DIMENSION §f" + dimensionName + (setting(player, "dimensionhud", "showId", false) ? " §7(" + dimensionId + ")" : ""));
      }
      if (isOn(player, "healthhud")) {
        try {
          const health = player.getComponent("minecraft:health");
          if (health) {
            const current = Math.max(0, health.currentValue);
            const max = Math.max(1, health.effectiveMax);
            const value = setting(player, "healthhud", "showMax", true)
              ? Math.ceil(current) + "/" + Math.ceil(max)
              : Math.ceil(current) + " HP";
            lines.push("§c♥ HEALTH §f" + value);
          }
        } catch (error) { console.warn("[CoCoS Health HUD] " + error); }
      }
      if (isOn(player, "foodhud")) {
        try {
          const hunger = player.getComponent("minecraft:player.hunger");
          if (hunger && Number.isFinite(hunger.currentValue)) {
            const current = Math.max(0, hunger.currentValue);
            const max = Number.isFinite(hunger.effectiveMax) ? Math.max(1, hunger.effectiveMax) : 20;
            const value = setting(player, "foodhud", "showMax", true)
              ? Math.ceil(current) + "/" + Math.ceil(max)
              : Math.ceil(current) + "/20";
            const color = current <= 6 ? "§c" : current <= 12 ? "§e" : "§a";
            lines.push("§6FOOD " + color + value);
          }
        } catch (error) { console.warn("[CoCoS Food HUD] " + error); }
      }
      if (isOn(player, "hud") && setting(player, "hud", "enabled", true)) {
        const p = player.location;
        lines.push("§bXYZ §f" + Math.floor(p.x) + " / " + Math.floor(p.y) + " / " + Math.floor(p.z));
      }
      if (isOn(player, "waypoints") && setting(player, "waypoints", "enabled", true)) {
        const points = loadWaypoints(player);
        const currentDimension = points.filter(w => w.dimension === player.dimension.id)
          .map(w => {
            const dx = w.x - player.location.x, dy = w.y - player.location.y, dz = w.z - player.location.z;
            return { name: w.name, distance: Math.round(Math.sqrt(dx * dx + dy * dy + dz * dz)),
              direction: Math.round((Math.atan2(-dx, dz) * 180 / Math.PI + 360) % 360) };
          }).sort((a, b) => a.distance - b.distance).slice(0, 3);
        if (currentDimension.length) {
          lines.push("§dМЕТКИ §f" + currentDimension.map(w => w.name + " §7" + w.distance + "м • " + w.direction + "°").join(" §8/ §f"));
        } else if (points.length) lines.push("§dМЕТКИ §7нет точек в этом измерении");
      }
      if (isOn(player, "teams") && setting(player, "teams", "show", true)) {
        const team = ["red", "blue", "green"].find(name => player.hasTag("cocos_team_" + name));
        if (team) lines.push("§dTEAM §f" + team.toUpperCase());
      }
      if (isOn(player, "compass")) {
        const yaw = player.getRotation().y;
        const degrees = Math.round((yaw % 360 + 360) % 360);
        const dirs = ["Ю", "ЮЗ", "З", "СЗ", "С", "СВ", "В", "ЮВ"];
        const direction = dirs[Math.round(degrees / 45) % 8];
        lines.push("§dКОМПАС §f" + direction + (setting(player, "compass", "showDegrees", true) ? " " + degrees + "°" : ""));
      }
      if (isOn(player, "speedometer")) {
        const now = player.location;
        const tick = system.currentTick;
        const dimension = player.dimension.id;
        const old = previousPositions.get(player.id);
        if (old && old.dimension === dimension) {
          const dx = now.x - old.x, dy = now.y - old.y, dz = now.z - old.z;
          const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
          const elapsedTicks = tick - old.tick;
          // Ignore teleports/large position corrections; report ordinary movement only.
          if (elapsedTicks > 0 && distance <= 64) {
            const blocksPerSecond = distance * 20 / elapsedTicks;
            const useKmh = setting(player, "speedometer", "unit", 1) === 2;
            const value = useKmh ? blocksPerSecond * 3.6 : blocksPerSecond;
            lines.push("§eSPEED §f" + value.toFixed(1) + (useKmh ? " км/ч" : " бл/с"));
          }
        }
        previousPositions.set(player.id, { x: now.x, y: now.y, z: now.z, tick, dimension });
      } else previousPositions.delete(player.id);
      if (isOn(player, "sessiontimer")) {
        const elapsed = Math.max(0, Math.floor((system.currentTick - sessionStarts.get(player.id)) / 20));
        const h = Math.floor(elapsed / 3600), m = Math.floor((elapsed % 3600) / 60), sec = elapsed % 60;
        lines.push("§6SESSION §f" + h + ":" + String(m).padStart(2, "0") + (setting(player, "sessiontimer", "showSeconds", true) ? ":" + String(sec).padStart(2, "0") : ""));
      }
      if (isOn(player, "lootradar")) {
        const radius = setting(player, "lootradar", "distance", 24);
        const drops = player.dimension.getEntities({ location: player.location, maxDistance: radius, type: "minecraft:item" })
          .map(entity => {
            const dx = entity.location.x - player.location.x;
            const dy = entity.location.y - player.location.y;
            const dz = entity.location.z - player.location.z;
            let itemName = "предмет";
            let amount = 1;
            try {
              const itemComponent = entity.getComponent("minecraft:item");
              if (itemComponent && itemComponent.itemStack) {
                itemName = itemComponent.itemStack.typeId.replace("minecraft:", "");
                amount = itemComponent.itemStack.amount;
              }
            } catch (error) { /* keep safe fallback name */ }
            return { name: itemName, amount, distance: Math.round(Math.sqrt(dx * dx + dy * dy + dz * dz)) };
          }).sort((a, b) => a.distance - b.distance);
        const nearest = drops.slice(0, setting(player, "lootradar", "maxItems", 3));
        const details = nearest.map(item => item.name + " ×" + item.amount + " §7" + item.distance + "м");
        lines.push("§6LOOT §f" + drops.length + " рядом" + (details.length ? " §7• §f" + details.join(" §7/ §f") : ""));
      }
      if (isOn(player, "entitycounter")) {
        const radius = setting(player, "entitycounter", "distance", 32);
        const entities = player.dimension.getEntities({ location: player.location, maxDistance: radius })
          .filter(e => e.id !== player.id && e.typeId !== "minecraft:item" && e.typeId !== "minecraft:xp_orb");
        const playerCount = entities.filter(e => e.typeId === "minecraft:player").length;
        const mobCount = entities.length - playerCount;
        const parts = [];
        if (setting(player, "entitycounter", "showPlayers", true)) parts.push("игроки " + playerCount);
        if (setting(player, "entitycounter", "showMobs", true)) parts.push("мобы " + mobCount);
        if (parts.length) lines.push("§aENTITIES §f" + parts.join(" §7• §f") + " §7/ " + radius + "м");
      }
      if (isOn(player, "entityinspector")) {
        const info = recentInspections.get(player.id);
        if (info && info.expires >= system.currentTick && info.dimension === player.dimension.id) {
          const type = setting(player, "entityinspector", "showType", true) ? " §7(" + info.type + ")" : "";
          lines.push("§bINSPECT §f" + info.name + type + " §7" + info.distance + "м");
        } else if (info) recentInspections.delete(player.id);
      }
      if (isOn(player, "targethud")) {
        const targetInfo = recentTargets.get(player.id);
        if (targetInfo && targetInfo.expires >= system.currentTick && targetInfo.dimension === player.dimension.id) {
          const target = targetInfo.entity;
          if (target && target.dimension.id === player.dimension.id) {
            try {
              const health = target.getComponent("minecraft:health");
              if (health) lines.push("§cTARGET §f" + targetInfo.name + " §c" + Math.ceil(health.currentValue) + "/" + Math.ceil(health.effectiveMax) + " HP");
              else lines.push("§cTARGET §f" + targetInfo.name);
            } catch (error) { lines.push("§cTARGET §f" + targetInfo.name); }
          }
        } else if (targetInfo) recentTargets.delete(player.id);
      }
      if (isOn(player, "totemcounter")) {
        try {
          const inventory = player.getComponent("minecraft:inventory");
          const container = inventory && inventory.container;
          if (container) {
            let totems = 0;
            for (let slot = 0; slot < container.size; slot++) {
              const item = container.getItem(slot);
              if (item && item.typeId === "minecraft:totem_of_undying") {
                totems += item.amount;
              }
            }
            const equippable = player.getComponent("minecraft:equippable");
            const offhand = equippable && equippable.getEquipment(EquipmentSlot.Offhand);
            if (offhand && offhand.typeId === "minecraft:totem_of_undying") {
              totems += offhand.amount;
            }
            if (totems > 0 || setting(player, "totemcounter", "showZero", true)) {
              lines.push("§6TOTEMS §f" + totems);
            }
          }
        } catch (error) {
          console.warn("[CoCoS Totem Counter] " + error);
        }
      }
      if (isOn(player, "armorstatus")) {
        try {
          const equippable = player.getComponent("minecraft:equippable");
          if (equippable) {
            const armorSlots = [
              { slot: EquipmentSlot.Head, label: "Ш" },
              { slot: EquipmentSlot.Chest, label: "Н" },
              { slot: EquipmentSlot.Legs, label: "П" },
              { slot: EquipmentSlot.Feet, label: "Б" }
            ];
            const armorParts = [];
            for (const part of armorSlots) {
              const item = equippable.getEquipment(part.slot);
              if (!item) {
                if (setting(player, "armorstatus", "showEmpty", true)) armorParts.push(part.label + " §8—");
                continue;
              }
              const durability = item.getComponent("minecraft:durability");
              if (!durability || durability.maxDurability <= 0) {
                armorParts.push(part.label + " §f" + item.typeId.replace("minecraft:", ""));
                continue;
              }
              const remaining = Math.max(0, durability.maxDurability - durability.damage);
              const percent = Math.round(remaining * 100 / durability.maxDurability);
              const warningAt = setting(player, "armorstatus", "warningAt", 25);
              const durabilityColor = percent <= warningAt ? "§c" : percent <= Math.min(60, warningAt + 20) ? "§e" : "§a";
              const durabilityText = setting(player, "armorstatus", "showPercent", true)
                ? percent + "%"
                : remaining + "/" + durability.maxDurability;
              armorParts.push(part.label + " " + durabilityColor + durabilityText + "§r");
            }
            if (armorParts.length) lines.push("§bARMOR §7" + armorParts.join(" §8• §7"));
          }
        } catch (error) {
          console.warn("[CoCoS Armor Status] " + error);
        }
      }
      if (isOn(player, "healthesp")) {
        const radius = setting(player, "healthesp", "distance", 24);
        const p = player.location;
        const targets = player.dimension.getEntities({ location: p, maxDistance: radius })
          .filter(e => e.id !== player.id && e.typeId !== "minecraft:item" && e.typeId !== "minecraft:xp_orb")
          .map(e => {
            try {
              const health = e.getComponent("minecraft:health");
              return health ? { name: e.nameTag || e.typeId.replace("minecraft:", ""), hp: Math.ceil(health.currentValue), max: Math.ceil(health.effectiveMax) } : null;
            } catch (err) { return null; }
          }).filter(Boolean).slice(0, 2);
        if (targets.length) lines.push("§cHP §f" + targets.map(t => t.name + " " + t.hp + "/" + t.max).join(" §7• §f"));
      }
      if (isOn(player, "targetlook")) {
        try {
          const range = setting(player, "targetlook", "range", 8);
          if (typeof player.getEntitiesFromViewDirection === "function") {
            const hits = player.getEntitiesFromViewDirection({ maxDistance: range });
            const hit = hits.length ? hits[0] : undefined;
            const target = hit && hit.entity;
            if (target && target.id !== player.id && target.isValid !== false) {
              const name = target.nameTag || target.typeId.replace("minecraft:", "");
              const health = target.getComponent("minecraft:health");
              const hpText = setting(player, "targetlook", "showHealth", true) && health
                ? " §c" + Math.ceil(health.currentValue) + "/" + Math.ceil(health.effectiveMax) + " HP" : "";
              lines.push("§dTARGET LOOK §f" + name + " §7" + Math.round(hit.distance * 10) / 10 + "м" + hpText);
            } else {
              lines.push("§dTARGET LOOK §7цель не найдена");
            }
          } else {
            lines.push("§dTARGET LOOK §7проверка направления недоступна");
          }
        } catch (error) { console.warn("[CoCoS Target Look] " + error); }
      }
      if (isOn(player, "radar")) {
        const p = player.location, radius = setting(player, "radar", "distance", 16);
        const nearby = player.dimension.getEntities({ location: p, maxDistance: radius });
        const rows = nearby.filter(e => e.id !== player.id && e.typeId !== "minecraft:item" && e.typeId !== "minecraft:xp_orb")
          .map(e => ({ name: e.nameTag || e.typeId.replace("minecraft:", ""), distance: Math.round(Math.sqrt(
            Math.pow(e.location.x - p.x, 2) + Math.pow(e.location.y - p.y, 2) + Math.pow(e.location.z - p.z, 2)
          )) })).sort((a, b) => a.distance - b.distance).slice(0, setting(player, "radar", "maxTargets", 3));
        lines.push("§bRADAR §f" + (rows.length ? rows.map(r => r.name + " §b" + r.distance + "m").join(" §7• §f") : "нет целей"));
      }
      if (isOn(player, "elytratarget")) {
        const radius = setting(player, "elytratarget", "distance", 64);
        const candidates = players.filter(target =>
          target.id !== player.id &&
          target.dimension.id === player.dimension.id
        ).map(target => {
          const dx = target.location.x - player.location.x;
          const dy = target.location.y - player.location.y;
          const dz = target.location.z - player.location.z;
          return {
            name: target.name,
            distance: Math.sqrt(dx * dx + dy * dy + dz * dz),
            height: Math.round(dy),
            bearing: Math.round((Math.atan2(-dx, dz) * 180 / Math.PI + 360) % 360)
          };
        }).filter(target => target.distance <= radius)
          .sort((a, b) => a.distance - b.distance);
        if (candidates.length) {
          const target = candidates[0];
          lines.push("§bELYTRA §f" + target.name + " §7" +
            Math.round(target.distance) + "м • курс " + target.bearing + "° • ΔY " +
            (target.height > 0 ? "+" : "") + target.height);
        } else {
          lines.push("§bELYTRA §7нет игроков в радиусе " + radius + "м");
        }
      }
      if (lines.length) player.onScreenDisplay.setActionBar("§bCoCoS §7| §f" + lines.join(" §7| §f"));
      for (const key of Object.keys(FEATURES)) {
        const cfg = FEATURES[key];
        if (cfg.kind !== "effect" || !isOn(player, key)) continue;
        const amplifier = Math.max(0, setting(player, key, "level", key === "speed" || key === "highjump" || key === "fastbreak" ? 2 : 1) - 1);
        const particles = setting(player, key, "particles", false);
        const active = player.getEffect(cfg.id);
        if (!active || active.duration < 100 || active.amplifier !== amplifier) {
          player.addEffect(cfg.id, 240, { amplifier, showParticles: particles });
        }
      }
    } catch (error) { console.warn("[CoCoS_CLIENT] " + error); }
  }
  for (const id of sessionStarts.keys()) {
    if (!onlineIds.has(id)) sessionStarts.delete(id);
  }
  for (const id of previousPositions.keys()) {
    if (!onlineIds.has(id)) previousPositions.delete(id);
  }
  for (const id of recentTargets.keys()) {
    if (!onlineIds.has(id)) recentTargets.delete(id);
  }
  for (const id of recentInspections.keys()) {
    if (!onlineIds.has(id)) recentInspections.delete(id);
  }
  for (const id of nextHealthAlert.keys()) {
    if (!onlineIds.has(id)) nextHealthAlert.delete(id);
  }
  for (const id of breakCounts.keys()) { if (!onlineIds.has(id)) breakCounts.delete(id); }
  for (const id of killCounts.keys()) { if (!onlineIds.has(id)) killCounts.delete(id); }
  for (const id of damageTotals.keys()) { if (!onlineIds.has(id)) damageTotals.delete(id); }
  for (const id of lastDamage.keys()) { if (!onlineIds.has(id)) lastDamage.delete(id); }
  for (const id of deathCounts.keys()) { if (!onlineIds.has(id)) deathCounts.delete(id); }
  for (const id of damageTakenTotals.keys()) { if (!onlineIds.has(id)) damageTakenTotals.delete(id); }
  for (const id of lastDamageTaken.keys()) { if (!onlineIds.has(id)) lastDamageTaken.delete(id); }
  for (const id of comboStates.keys()) { if (!onlineIds.has(id)) comboStates.delete(id); }
  for (const id of targetStreakStates.keys()) { if (!onlineIds.has(id)) targetStreakStates.delete(id); }
  for (const id of hitRhythmStates.keys()) { if (!onlineIds.has(id)) hitRhythmStates.delete(id); }
  // Remove cooldown entries for disconnected players so long-running worlds do not retain stale IDs.
  for (const map of [triggerNextAttack, killauraNextAttack, clickTpNextUse, crystalAuraNextHit]) {
    for (const id of map.keys()) { if (!onlineIds.has(id)) map.delete(id); }
  }
}, 40);


// Click TP: при использовании предмета по блоку телепортирует на безопасную площадку над ним.
world.afterEvents.itemUseOn.subscribe(event => {
  const player = event.source;
  if (!player || player.typeId !== "minecraft:player" || !isOn(player, "clicktp")) return;
  try {
    const nextTick = clickTpNextUse.get(player.id) || 0;
    if (system.currentTick < nextTick) return;
    const block = event.block;
    if (!block || block.dimension.id !== player.dimension.id) return;

    const range = setting(player, "clicktp", "range", 32);
    const origin = player.location;
    const dx = block.location.x + 0.5 - origin.x;
    const dy = block.location.y + 1 - origin.y;
    const dz = block.location.z + 0.5 - origin.z;
    if (Math.sqrt(dx * dx + dy * dy + dz * dz) > range) {
      player.onScreenDisplay.setActionBar("§cCoCoS §7| §fClick TP: слишком далеко");
      return;
    }

    const x = block.location.x;
    const y = block.location.y;
    const z = block.location.z;
    const feet = player.dimension.getBlock({ x, y: y + 1, z });
    const head = player.dimension.getBlock({ x, y: y + 2, z });
    const isPassable = b => !!b && (b.typeId === "minecraft:air" ||
      b.typeId === "minecraft:cave_air" || b.typeId === "minecraft:void_air");
    if (!isPassable(feet) || !isPassable(head)) {
      player.onScreenDisplay.setActionBar("§cCoCoS §7| §fClick TP: место занято");
      return;
    }

    player.teleport({ x: x + 0.5, y: y + 1, z: z + 0.5 }, {
      dimension: player.dimension,
      checkForBlocks: true,
      keepVelocity: false
    });
    clickTpNextUse.set(player.id, system.currentTick + setting(player, "clicktp", "cooldown", 20));
    player.onScreenDisplay.setActionBar("§bCoCoS §7| §aCLICK TP");
  } catch (error) {
    clickTpNextUse.set(player.id, system.currentTick + 20);
    console.warn("[CoCoS Click TP] " + error);
  }
});

// Trigger Bot: проверяет ближайшую сущность на линии прицела, учитывает блоки и задержку.
system.runInterval(() => {
  for (const player of world.getPlayers()) {
    if (!isOn(player, "triggerbot")) {
      triggerNextAttack.delete(player.id);
      continue;
    }

    try {
      const nextTick = triggerNextAttack.get(player.id) || 0;
      if (system.currentTick < nextTick) continue;

      // Проверяем наличие методов заранее: при неподдерживаемом API модуль не ломает весь скрипт.
      if (typeof player.getEntitiesFromViewDirection !== "function") {
        triggerNextAttack.set(player.id, system.currentTick + 40);
        player.onScreenDisplay.setActionBar("§cCoCoS: Trigger Bot — API недоступен");
        continue;
      }

      const range = setting(player, "triggerbot", "range", 3);
      const hits = player.getEntitiesFromViewDirection({ maxDistance: range });
      // Берём только первое попадание луча: нельзя выбирать цель за другой сущностью.
      const hit = hits.length ? hits[0] : undefined;
      if (!hit || !hit.entity) continue;

      const target = hit.entity;
      if (target.id === player.id || target.typeId === "minecraft:item" || target.typeId === "minecraft:xp_orb") continue;
      if (!setting(player, "triggerbot", "players", true) && target.typeId === "minecraft:player") continue;
      if (shouldIgnoreTeammate(player, target)) continue;
      if (target.dimension.id !== player.dimension.id || target.isValid === false) continue;

      // Если луч до блока короче луча до сущности, цель закрыта стеной.
      if (typeof player.getBlockFromViewDirection === "function") {
        const blockHit = player.getBlockFromViewDirection({ maxDistance: range });
        if (blockHit && blockHit.block) {
          const head = player.getHeadLocation();
          const blockPoint = {
            x: blockHit.block.location.x + blockHit.faceLocation.x,
            y: blockHit.block.location.y + blockHit.faceLocation.y,
            z: blockHit.block.location.z + blockHit.faceLocation.z
          };
          const blockDistance = Math.sqrt(
            (blockPoint.x - head.x) ** 2 +
            (blockPoint.y - head.y) ** 2 +
            (blockPoint.z - head.z) ** 2
          );
          if (blockDistance + 0.15 < hit.distance) continue;
        }
      }

      const damage = setting(player, "triggerbot", "damage", 1);
      const applied = target.applyDamage(damage, { cause: "entityAttack", damagingEntity: player });
      // Небольшая пауза даже при отказе урона защищает от вызова API каждый тик.
      triggerNextAttack.set(player.id, system.currentTick + setting(player, "triggerbot", "delay", 10));
      if (applied) {
        const name = target.nameTag || target.typeId.replace("minecraft:", "");
        player.onScreenDisplay.setActionBar("§bCoCoS §7| §cTRIGGER §f" + name + " §7-" + damage + " HP");
      }
    } catch (error) {
      triggerNextAttack.set(player.id, system.currentTick + 20);
      console.warn("[CoCoS Trigger Bot] " + error);
    }
  }
}, 1);


// Crystal Aura (experimental): hits nearby End Crystals through the Script API.
// This does not place crystals or reproduce native PvP crystal-combo logic.
system.runInterval(() => {
  for (const player of world.getPlayers()) {
    if (!isOn(player, "crystalaura")) {
      crystalAuraNextHit.delete(player.id);
      continue;
    }
    try {
      const nextTick = crystalAuraNextHit.get(player.id) || 0;
      if (system.currentTick < nextTick) continue;
      const range = setting(player, "crystalaura", "range", 6);
      const crystals = player.dimension.getEntities({
        location: player.location,
        maxDistance: range,
        type: "minecraft:ender_crystal"
      });
      if (!crystals.length) continue;
      const crystal = crystals
        .filter(entity => entity && entity.isValid !== false)
        .sort((a, b) => {
          const da = Math.hypot(a.location.x-player.location.x, a.location.y-player.location.y, a.location.z-player.location.z);
          const db = Math.hypot(b.location.x-player.location.x, b.location.y-player.location.y, b.location.z-player.location.z);
          return da - db;
        })[0];
      if (!crystal) continue;
      // End crystals are explosive; only target an existing crystal entity.
      crystal.applyDamage(1, { cause: "entityAttack", damagingEntity: player });
      crystalAuraNextHit.set(player.id, system.currentTick + setting(player, "crystalaura", "delay", 20));
      player.onScreenDisplay.setActionBar("§bCoCoS §7| §dCRYSTAL AURA §fкристалл обнаружен");
    } catch (error) {
      crystalAuraNextHit.set(player.id, system.currentTick + 40);
      console.warn("[CoCoS Crystal Aura] " + error);
    }
  }
}, 2);

// KillAura: экспериментальный автоурон ближайшей разрешённой цели в радиусе.
system.runInterval(() => {
  for (const player of world.getPlayers()) {
    if (!isOn(player, "killaura")) {
      killauraNextAttack.delete(player.id);
      continue;
    }
    try {
      const nextTick = killauraNextAttack.get(player.id) || 0;
      if (system.currentTick < nextTick) continue;
      const range = setting(player, "killaura", "range", 3);
      // Script API cannot reproduce native client combat input. Restrict this
      // experimental helper to the first entity actually under the crosshair.
      if (typeof player.getEntitiesFromViewDirection !== "function") continue;
      const hits = player.getEntitiesFromViewDirection({ maxDistance: range });
      const hit = hits.length ? hits[0] : undefined;
      const target = hit && hit.entity;
      if (!target || target.id === player.id || target.isValid === false ||
          target.dimension.id !== player.dimension.id) continue;
      if (target.typeId === "minecraft:player") {
        if (!setting(player, "killaura", "players", true) || shouldIgnoreTeammate(player, target)) continue;
      } else if (target.typeId === "minecraft:item" || target.typeId === "minecraft:xp_orb" ||
          !setting(player, "killaura", "mobs", false)) {
        continue;
      }
      // Do not apply damage through a solid block when the block raycast API
      // is available. The ray starts at the player's eye position.
      if (typeof player.getBlockFromViewDirection === "function") {
        const blockHit = player.getBlockFromViewDirection({ maxDistance: range });
        if (blockHit && blockHit.block) {
          const head = player.getHeadLocation();
          const point = {
            x: blockHit.block.location.x + blockHit.faceLocation.x,
            y: blockHit.block.location.y + blockHit.faceLocation.y,
            z: blockHit.block.location.z + blockHit.faceLocation.z
          };
          const blockDistance = Math.hypot(point.x - head.x, point.y - head.y, point.z - head.z);
          if (blockDistance + 0.15 < hit.distance) continue;
        }
      }
      const damage = setting(player, "killaura", "damage", 1);
      const applied = target.applyDamage(damage, { cause: "entityAttack", damagingEntity: player });
      killauraNextAttack.set(player.id, system.currentTick + setting(player, "killaura", "delay", 10));
      if (applied) {
        const name = target.nameTag || target.typeId.replace("minecraft:", "");
        player.onScreenDisplay.setActionBar("§bCoCoS §7| §cKILLAURA §f" + name + " §7-" + damage + " HP");
      }
    } catch (error) {
      killauraNextAttack.set(player.id, system.currentTick + 20);
      console.warn("[CoCoS KillAura] " + error);
    }
  }
}, 2);

// Elytra Target: удерживает игрока ниже и впереди выбранной цели во время планирования.
// Поворачивает взгляд к цели через Entity.setRotation; поза планирования сохраняется элитрами.
system.runInterval(() => {
  const activePlayers = world.getPlayers();
  for (const player of activePlayers) {
    if (!isOn(player, "elytratarget")) continue;
    try {
      // Не вмешиваемся в обычное передвижение: модуль активен только при раскрытых элитрах.
      if (!player.isGliding) continue;
      const radius = setting(player, "elytratarget", "distance", 64);
      const strength = setting(player, "elytratarget", "strength", 2);
      const origin = player.location;
      let target;
      let bestDistance = radius;
      for (const candidate of activePlayers) {
        if (candidate.id === player.id || candidate.dimension.id !== player.dimension.id) continue;
        const dx = candidate.location.x - origin.x;
        const dy = candidate.location.y - origin.y;
        const dz = candidate.location.z - origin.z;
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (distance < bestDistance) {
          bestDistance = distance;
          target = candidate;
        }
      }
      if (!target) continue;

      const targetVelocity = target.getVelocity();
      const prediction = setting(player, "elytratarget", "prediction", 75) / 100;
      const below = Math.min(0, setting(player, "elytratarget", "height", -2));
      const ahead = setting(player, "elytratarget", "ahead", 3);
      const horizontalSpeed = Math.hypot(targetVelocity.x, targetVelocity.z);
      const leadTicks = Math.min(12, bestDistance / 1.35) * prediction;

      // Смещаем точку сопровождения вперёд по фактическому движению цели.
      // Если цель почти стоит, используем направление её взгляда.
      let forwardX = 0;
      let forwardZ = 0;
      if (horizontalSpeed > 0.05) {
        forwardX = targetVelocity.x / horizontalSpeed;
        forwardZ = targetVelocity.z / horizontalSpeed;
      } else {
        const view = target.getViewDirection();
        const viewLength = Math.hypot(view.x, view.z);
        if (viewLength > 0.001) {
          forwardX = view.x / viewLength;
          forwardZ = view.z / viewLength;
        }
      }

      const tx = target.location.x + targetVelocity.x * leadTicks + forwardX * ahead;
      const ty = target.location.y + targetVelocity.y * leadTicks + below;
      const tz = target.location.z + targetVelocity.z * leadTicks + forwardZ * ahead;
      const dx = tx - origin.x;
      const dy = ty - origin.y;
      const dz = tz - origin.z;
      const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (!Number.isFinite(length)) continue;

      // Постоянно разворачиваем взгляд на текущую позицию цели.
      const lookX = target.location.x - origin.x;
      const lookY = target.location.y - (origin.y + 0.8);
      const lookZ = target.location.z - origin.z;
      const lookHorizontal = Math.hypot(lookX, lookZ);
      const yaw = Math.atan2(-lookX, lookZ) * 180 / Math.PI;
      const pitch = -Math.atan2(lookY, Math.max(0.001, lookHorizontal)) * 180 / Math.PI;
      if ([yaw, pitch].every(Number.isFinite)) {
        player.setRotation({ x: pitch, y: yaw });
      }

      const current = player.getVelocity();
      // Плавный подход к точке ниже/впереди без резких рывков.
      const correctionSpeed = Math.min(1.35, Math.max(0, length - 0.5) * 0.25);
      const correctionScale = length > 0.001 ? correctionSpeed / length : 0;
      const feedScale = Math.min(1, Math.max(0, (length - 0.5) / 2));
      const desiredX = dx * correctionScale + targetVelocity.x * feedScale;
      const desiredY = dy * correctionScale + targetVelocity.y * feedScale;
      const desiredZ = dz * correctionScale + targetVelocity.z * feedScale;
      let ix = (desiredX - current.x) * 0.10;
      let iy = (desiredY - current.y) * 0.10;
      let iz = (desiredZ - current.z) * 0.10;
      const impulseLength = Math.sqrt(ix * ix + iy * iy + iz * iz);
      const maxImpulse = 0.025 * strength;
      if (impulseLength > maxImpulse) {
        const scale = maxImpulse / impulseLength;
        ix *= scale; iy *= scale; iz *= scale;
      }
      if ([ix, iy, iz].every(Number.isFinite)) player.applyImpulse({ x: ix, y: iy, z: iz });
    } catch (error) {
      console.warn("[CoCoS Elytra Target] " + error);
    }
  }
}, 1);

// Damage Boost: добавляет бонусный урон после обычного удара игрока.
const damageBoostGuard = new Map();
world.afterEvents.entityHurt.subscribe(event => {
  const attacker = event.damageSource && event.damageSource.damagingEntity;
  const target = event.hurtEntity;
  if (!attacker || attacker.typeId !== "minecraft:player" || !target ||
      target.id === attacker.id || target.isValid === false || !isOn(attacker, "damageboost")) return;
  const key = attacker.id + ":" + target.id;
  const previous = damageBoostGuard.get(key);
  if (previous !== undefined && system.currentTick <= previous) return;
  try {
    const multiplier = setting(attacker, "damageboost", "multiplier", 2);
    if (!Number.isFinite(multiplier) || multiplier <= 1) return;
    const baseDamage = Number(event.damage);
    if (!Number.isFinite(baseDamage) || baseDamage <= 0) return;
    const bonusDamage = baseDamage * (multiplier - 1);
    const expires = system.currentTick + 2;
    damageBoostGuard.set(key, expires);
    target.applyDamage(bonusDamage, { cause: "entityAttack", damagingEntity: attacker });
    system.runTimeout(() => {
      if (damageBoostGuard.get(key) === expires) damageBoostGuard.delete(key);
    }, 3);
    attacker.onScreenDisplay.setActionBar("§bCoCoS §7| §cDAMAGE BOOST §f×" + multiplier);
  } catch (error) {
    damageBoostGuard.delete(key);
    console.warn("[CoCoS Damage Boost] " + error);
  }
});

world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (initialSpawn) sessionStarts.set(player.id, system.currentTick);
  if (initialSpawn) system.runTimeout(() => {
    try { tell(player, "Gameplay Pack загружен. Напиши !cocos menu для игрового меню."); } catch (e) {}
  }, 40);
});
