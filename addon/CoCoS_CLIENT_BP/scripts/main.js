import { world, system, EquipmentSlot } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";

const PREFIX = "§b[CoCoS]§r ";
const FEATURES = {
  hud: { label: "HUD", kind: "hud", settings: [{ key: "enabled", label: "Показывать координаты", type: "toggle", default: true }] },
  healthhud: { label: "Health HUD", kind: "healthhud", settings: [{ key: "showMax", label: "Показывать максимальное здоровье", type: "toggle", default: true }] },
  dimensionhud: { label: "Dimension HUD", kind: "dimensionhud", settings: [{ key: "showId", label: "Показывать техническое имя измерения", type: "toggle", default: false }] },
  positionhud: { label: "Position HUD", kind: "positionhud", settings: [{ key: "decimals", label: "Показывать координаты с десятыми", type: "toggle", default: true }] },
  radar: { label: "Radar", kind: "radar", settings: [{ key: "distance", label: "Радиус радара", type: "slider", min: 4, max: 64, step: 4, default: 16 }, { key: "maxTargets", label: "Максимум целей на HUD", type: "slider", min: 1, max: 8, step: 1, default: 3 }] },
  nightvision: { label: "Night Vision", kind: "effect", id: "night_vision", settings: [{ key: "particles", label: "Частицы эффекта", type: "toggle", default: false }] },
  speed: { label: "Speed", kind: "effect", id: "speed", settings: [{ key: "level", label: "Уровень скорости", type: "slider", min: 1, max: 3, step: 1, default: 2 }] },
  highjump: { label: "High Jump", kind: "effect", id: "jump_boost", settings: [{ key: "level", label: "Высота прыжка", type: "slider", min: 1, max: 3, step: 1, default: 2 }] },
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
  elytratarget: { label: "Elytra Target", kind: "elytratarget", settings: [{ key: "distance", label: "Радиус поиска игрока", type: "slider", min: 16, max: 128, step: 16, default: 64 }, { key: "strength", label: "Сила автокоррекции", type: "slider", min: 1, max: 12, step: 1, default: 4 }, { key: "chaos", label: "Хаотичный полёт у цели", type: "toggle", default: true }, { key: "orbitRadius", label: "Радиус хаоса", type: "slider", min: 3, max: 24, step: 1, default: 8 }, { key: "chaosRate", label: "Частота смены направления", type: "slider", min: 2, max: 20, step: 1, default: 4 }, { key: "chaosIntensity", label: "Интенсивность хаотичного полёта", type: "slider", min: 1, max: 10, step: 1, default: 6 }, { key: "prediction", label: "Сила предсказания (%)", type: "slider", min: 0, max: 100, step: 5, default: 75 }, { key: "predictionTime", label: "Время предсказания (тики)", type: "slider", min: 1, max: 30, step: 1, default: 12 }, { key: "intercept", label: "Перехват цели", type: "toggle", default: true }, { key: "autoRecalculate", label: "Постоянный пересчёт", type: "toggle", default: true }, { key: "height", label: "Высота относительно цели", type: "slider", min: -8, max: 8, step: 1, default: 0 }, { key: "ahead", label: "Расстояние впереди цели", type: "slider", min: 0, max: 16, step: 1, default: 3 }] },
  triggerbot: { label: "TriggerBot", kind: "triggerbot", settings: [{ key: "feedback", label: "Показывать срабатывание", type: "toggle", default: true }, { key: "range", label: "Дистанция срабатывания", type: "slider", min: 3, max: 8, step: 1, default: 4 }, { key: "delay", label: "Задержка между срабатываниями (тики)", type: "slider", min: 1, max: 20, step: 1, default: 3 }, { key: "damage", label: "Урон за срабатывание", type: "slider", min: 1, max: 4, step: 1, default: 1 }, { key: "players", label: "Разрешить цели-игроки", type: "toggle", default: true }, { key: "mobs", label: "Атаковать мобов", type: "toggle", default: false }] },
  crystalaura: { label: "Crystal Aura", kind: "crystalaura", settings: [{ key: "feedback", label: "Показывать срабатывание", type: "toggle", default: true }, { key: "range", label: "Радиус поиска кристаллов", type: "slider", min: 3, max: 12, step: 1, default: 6 }, { key: "minDistance", label: "Минимальная дистанция", type: "slider", min: 2, max: 8, step: 1, default: 4 }, { key: "delay", label: "Задержка (тики)", type: "slider", min: 2, max: 40, step: 2, default: 20 }] },
  clicktp: { label: "Click TP", kind: "clicktp", settings: [{ key: "range", label: "Максимальная дистанция", type: "slider", min: 8, max: 64, step: 8, default: 32 }, { key: "cooldown", label: "Задержка (тики)", type: "slider", min: 10, max: 60, step: 10, default: 20 }] },
  killaura: { label: "KillAura", kind: "killaura", settings: [{ key: "feedback", label: "Показывать срабатывание", type: "toggle", default: true }, { key: "range", label: "Радиус атаки", type: "slider", min: 2, max: 12, step: 1, default: 3 }, { key: "delay", label: "Задержка атаки (тики)", type: "slider", min: 1, max: 30, step: 1, default: 8 }, { key: "damage", label: "Урон за срабатывание", type: "slider", min: 1, max: 4, step: 1, default: 1 }, { key: "angle", label: "Угол поиска", type: "slider", min: 30, max: 180, step: 15, default: 120 }, { key: "walls", label: "Не атаковать через стены", type: "toggle", default: true }, { key: "players", label: "Атаковать игроков", type: "toggle", default: true }, { key: "mobs", label: "Атаковать мобов", type: "toggle", default: false }] },
  autoarmor: { label: "Auto Armor", kind: "autoarmor", settings: [{ key: "replace", label: "Заменять броню на лучшую", type: "toggle", default: true }] },
  autototem: { label: "AutoTotem", kind: "autototem", settings: [{ key: "replace", label: "Заменять предмет во второй руке", type: "toggle", default: true }, { key: "onlyLowHealth", label: "Ставить только при низком здоровье", type: "toggle", default: false }, { key: "threshold", label: "Порог здоровья (HP)", type: "slider", min: 2, max: 16, step: 2, default: 8 }] },
  targethud: { label: "Target HUD", kind: "targethud", settings: [{ key: "duration", label: "Время показа (сек)", type: "slider", min: 2, max: 15, step: 1, default: 5 }] },
  armorstatus: { label: "Armor Status", kind: "armorstatus", settings: [{ key: "showPercent", label: "Показывать проценты прочности", type: "toggle", default: true }] },
  totemcounter: { label: "Totem Counter", kind: "totemcounter", settings: [{ key: "showZero", label: "Показывать, если тотемов нет", type: "toggle", default: true }] },
  entityinspector: { label: "Entity Inspector", kind: "entityinspector", settings: [{ key: "duration", label: "Время показа (сек)", type: "slider", min: 2, max: 15, step: 1, default: 5 }, { key: "showType", label: "Показывать тип сущности", type: "toggle", default: true }] },
  lowhealthalert: { label: "Low Health Alert", kind: "lowhealthalert", settings: [{ key: "threshold", label: "Порог здоровья (HP)", type: "slider", min: 4, max: 16, step: 2, default: 8 }, { key: "cooldown", label: "Интервал предупреждений (сек)", type: "slider", min: 2, max: 10, step: 1, default: 4 }] },
  breakcounter: { label: "Break Counter", kind: "breakcounter", settings: [{ key: "show", label: "Показывать число блоков", type: "toggle", default: true }] },
  killcounter: { label: "Kill Counter", kind: "killcounter", settings: [{ key: "show", label: "Показывать число устранений", type: "toggle", default: true }] },
  damagetracker: { label: "Damage Tracker", kind: "damagetracker", settings: [{ key: "showLast", label: "Показывать последний урон", type: "toggle", default: true }, { key: "showTotal", label: "Показывать сумму урона", type: "toggle", default: true }] },
  damageindicator: { label: "Damage Indicator", kind: "damageindicator", settings: [{ key: "duration", label: "Время отображения (сек)", type: "slider", min: 1, max: 5, step: 1, default: 2 }, { key: "showTarget", label: "Показывать имя цели", type: "toggle", default: true }] },
  tnttimer: { label: "TNT Timer", kind: "tnttimer", settings: [{ key: "distance", label: "Радиус отображения", type: "slider", min: 8, max: 48, step: 8, default: 32 }] },
  deathcounter: { label: "Death Counter", kind: "deathcounter", settings: [{ key: "show", label: "Показывать число смертей", type: "toggle", default: true }] },
  damagetaken: { label: "Damage Taken", kind: "damagetaken", settings: [{ key: "showLast", label: "Показывать последний полученный урон", type: "toggle", default: true }, { key: "showTotal", label: "Показывать сумму полученного урона", type: "toggle", default: true }] },
  inventoryhud: { label: "Inventory HUD", kind: "inventoryhud", settings: [{ key: "showSlots", label: "Показывать занятые слоты", type: "toggle", default: true }] },
  blockinspector: { label: "Block Inspector", kind: "blockinspector", settings: [{ key: "distance", label: "Дальность проверки блока", type: "slider", min: 3, max: 12, step: 1, default: 6 }] },
  playercounter: { label: "Player Counter", kind: "playercounter", settings: [{ key: "distance", label: "Радиус подсчёта игроков", type: "slider", min: 8, max: 128, step: 8, default: 64 }] },
  combocounter: { label: "Combo Counter", kind: "combocounter", settings: [{ key: "window", label: "Окно между попаданиями (тики)", type: "slider", min: 10, max: 60, step: 5, default: 30 }, { key: "showBest", label: "Показывать лучший комбо", type: "toggle", default: true }] },
  targetstreak: { label: "Target Streak", kind: "targetstreak", settings: [{ key: "window", label: "Окно серии (тики)", type: "slider", min: 10, max: 60, step: 5, default: 30 }] },
  hitrhythm: { label: "Hit Rhythm", kind: "hitrhythm", settings: [{ key: "showAverage", label: "Показывать средний интервал", type: "toggle", default: true }] },
  immortality: { label: "Immortality", kind: "immortality", settings: [{ key: "strength", label: "Уровень защиты (1–5)", type: "slider", min: 1, max: 5, step: 1, default: 5 }, { key: "regeneration", label: "Включить регенерацию", type: "toggle", default: true }] },
  damageboost: { label: "Damage Boost", kind: "damageboost", settings: [{ key: "multiplier", label: "Множитель урона (×2–×10)", type: "slider", min: 2, max: 10, step: 1, default: 2 }] },
  dpsmeter: { label: "DPS Meter", kind: "dpsmeter", settings: [{ key: "window", label: "Окно расчёта (сек)", type: "slider", min: 3, max: 10, step: 1, default: 5 }] },
  combatlog: { label: "Combat Log", kind: "combatlog", settings: [{ key: "cooldown", label: "Задержка уведомлений (сек)", type: "slider", min: 1, max: 10, step: 1, default: 3 }] },
  elytrafly: { label: "Elytra Fly", kind: "script", settings: [{ key: "speed", label: "Желаемая скорость", type: "slider", min: 1, max: 5, step: 1, default: 2 }] },
  fly: { label: "Fly", kind: "script", settings: [{ key: "speed", label: "Сила подъёма (импульсный режим)", type: "slider", min: 1, max: 5, step: 1, default: 2 }] },
  sprint: { label: "Sprint", kind: "effect", id: "speed", settings: [{ key: "level", label: "Усиление скорости (приближение)", type: "slider", min: 1, max: 3, step: 1, default: 1 }] },
  longjump: { label: "Long Jump", kind: "effect", id: "jump_boost", settings: [{ key: "level", label: "Усиление прыжка (приближение)", type: "slider", min: 1, max: 3, step: 1, default: 2 }] },
  step: { label: "Step", kind: "script", settings: [{ key: "height", label: "Сила преодоления препятствия", type: "slider", min: 1, max: 3, step: 1, default: 1 }] },
  spider: { label: "Spider", kind: "script", settings: [{ key: "speed", label: "Сила подъёма у стены", type: "slider", min: 1, max: 5, step: 1, default: 2 }] },
  noslow: { label: "NoSlow", kind: "noslow", settings: [{ key: "items", label: "Компенсация замедления при использовании", type: "toggle", default: true }] },
  // Bedrock camera preset has no Script API movement-speed control; do not expose a fake slider.
  freecam: { label: "FreeCam", kind: "script", settings: [] },
  esp: { label: "ESP", kind: "script", settings: [{ key: "players", label: "Показывать игроков", type: "toggle", default: true }, { key: "mobs", label: "Показывать мобов", type: "toggle", default: false }, { key: "distance", label: "Дальность", type: "slider", min: 8, max: 64, step: 8, default: 32 }] },
  customcrosshair: { label: "Custom Crosshair", kind: "client_pending", settings: [{ key: "size", label: "Размер прицела", type: "slider", min: 1, max: 5, step: 1, default: 2 }] },
  hitcolor: { label: "Hit Color", kind: "script", settings: [{ key: "color", label: "Цвет попадания (1–6)", type: "slider", min: 1, max: 6, step: 1, default: 1 }] },
  hitparticles: { label: "Hit Particles", kind: "script", settings: [{ key: "amount", label: "Количество частиц", type: "slider", min: 1, max: 5, step: 1, default: 3 }] },
  nametags: { label: "NameTags", kind: "script", settings: [{ key: "health", label: "Показывать здоровье", type: "toggle", default: true }] },
  fullbright: { label: "FullBright", kind: "effect", id: "night_vision", settings: [{ key: "particles", label: "Частицы эффекта", type: "toggle", default: false }] },
  nofog: { label: "No Fog", kind: "script", settings: [] },
  fogcolor: { label: "Fog Color", kind: "script", settings: [{ key: "color", label: "Цвет тумана (1–6)", type: "slider", min: 1, max: 6, step: 1, default: 1 }] },
  timechanger: { label: "Time Changer", kind: "script", settings: [{ key: "time", label: "Время суток (0=рассвет, 1=день, 2=закат, 3=ночь)", type: "slider", min: 0, max: 3, step: 1, default: 1 }] },
  weatherchanger: { label: "Weather Changer", kind: "script", settings: [{ key: "weather", label: "Погода (0=ясно, 1=дождь, 2=гроза)", type: "slider", min: 0, max: 2, step: 1, default: 0 }] },
  chunkborders: { label: "Chunk Borders", kind: "script", settings: [{ key: "distance", label: "Дальность отображения", type: "slider", min: 8, max: 32, step: 8, default: 16 }] },
  lightoverlay: { label: "Light Overlay", kind: "script", settings: [{ key: "threshold", label: "Порог освещения", type: "slider", min: 1, max: 15, step: 1, default: 7 }] },
  zoom: { label: "Zoom", kind: "script", settings: [{ key: "level", label: "Уровень приближения", type: "slider", min: 2, max: 8, step: 1, default: 3 }] },
  blockoutline: { label: "Block Outline", kind: "script", settings: [{ key: "color", label: "Цвет контура (1–6)", type: "slider", min: 1, max: 6, step: 1, default: 1 }] },
  breadcrumbs: { label: "Breadcrumbs", kind: "script", settings: [{ key: "interval", label: "Интервал меток", type: "slider", min: 1, max: 10, step: 1, default: 3 }] },
  autoeat: { label: "Auto Eat", kind: "script", settings: [{ key: "threshold", label: "Порог голода для выбора еды", type: "slider", min: 1, max: 20, step: 1, default: 14 }] },
  autotool: { label: "Auto Tool", kind: "script", settings: [{ key: "prefer", label: "Приоритет инструмента (1=обычный, 2=быстрый, 3=прочность)", type: "slider", min: 1, max: 3, step: 1, default: 1 }] },
  autorespawn: { label: "Auto Respawn", kind: "respawnnotice", settings: [] },
  inventorymanager: { label: "Inventory Manager", kind: "inventorymanager", settings: [{ key: "sort", label: "Автосортировка (пока недоступна в Bedrock Script API)", type: "toggle", default: false }] },
  antiafk: { label: "AntiAFK", kind: "script", settings: [{ key: "interval", label: "Интервал активности (сек)", type: "slider", min: 10, max: 60, step: 5, default: 30 }] },
  configmanager: { label: "Config Manager", kind: "configmanager", settings: [] },
  modulemanager: { label: "Module Manager", kind: "modulemanager", settings: [] },
};

// Safe, common food choices for Auto Eat hotbar selection. The pack cannot synthesize a use-item input.
const AUTO_EAT_FOOD_SCORE = Object.freeze({
  "minecraft:rabbit_stew": 10, "minecraft:cooked_beef": 8, "minecraft:cooked_porkchop": 8,
  "minecraft:pumpkin_pie": 8, "minecraft:cooked_mutton": 6, "minecraft:cooked_chicken": 6,
  "minecraft:cooked_salmon": 6, "minecraft:golden_carrot": 6, "minecraft:mushroom_stew": 6,
  "minecraft:baked_potato": 5, "minecraft:bread": 5, "minecraft:cooked_cod": 5,
  "minecraft:cooked_rabbit": 5, "minecraft:apple": 4, "minecraft:chorus_fruit": 4,
  "minecraft:carrot": 3, "minecraft:melon_slice": 2, "minecraft:sweet_berries": 2,
  "minecraft:cookie": 2, "minecraft:beetroot": 1
});

const previousPositions = new Map();
const sessionStarts = new Map();
const recentTargets = new Map();
const recentInspections = new Map();
const nextHealthAlert = new Map();
const breakCounts = new Map();
const killCounts = new Map();
const damageTotals = new Map();
const damageIndicatorStates = new Map();
const tntFuseStates = new Map();
const lastDamage = new Map();
const deathCounts = new Map();
const damageTakenTotals = new Map();
const lastDamageTaken = new Map();
const triggerNextAttack = new Map();
const killauraNextAttack = new Map();
const elytraChaos = new Map();
const elytraPrediction = new Map();
const clickTpNextUse = new Map();
const crystalAuraNextHit = new Map();
const comboStates = new Map();
const targetStreakStates = new Map();
const hitRhythmStates = new Map();
const dpsSamples = new Map();
const combatLogCooldown = new Map();
const breadcrumbStates = new Map();
const combatHudLines = new Map();

function clearCombatHudLine(player, key) {
  const current = combatHudLines.get(player.id);
  if (!current) return;
  current.delete(key);
  if (current.size === 0) combatHudLines.delete(player.id);
}
function queueCombatHudLine(player, key, message, duration = 30) {
  const current = combatHudLines.get(player.id) || new Map();
  current.set(key, { message, expires: system.currentTick + duration });
  combatHudLines.set(player.id, current);
}
function featureConfig(name) {
  return typeof name === "string" && Object.prototype.hasOwnProperty.call(FEATURES, name) ? FEATURES[name] : undefined;
}
function propName(feature, key) { return "cocos_" + feature + "_" + key; }
function isOn(player, name) { return player.getDynamicProperty("cocos_" + name) === true; }
function fogPresetId(color) {
  const ids = ["cocos:fog_cyan", "cocos:fog_blue", "cocos:fog_green", "cocos:fog_yellow", "cocos:fog_red", "cocos:fog_purple"];
  return ids[Math.max(0, Math.min(ids.length - 1, Math.round(color) - 1))];
}
function applyFogModule(player, name, enabled) {
  try {
    if (name === "nofog") {
      if (enabled) {
        player.setDynamicProperty("cocos_fogcolor", false);
        player.runCommand("fog @s remove cocos_fogcolor");
        player.runCommand("fog @s push cocos:nofog cocos_nofog");
      } else player.runCommand("fog @s remove cocos_nofog");
    } else {
      if (enabled) {
        player.setDynamicProperty("cocos_nofog", false);
        player.runCommand("fog @s remove cocos_nofog");
        player.runCommand("fog @s remove cocos_fogcolor");
        player.runCommand("fog @s push " + fogPresetId(setting(player, "fogcolor", "color", 1)) + " cocos_fogcolor");
      } else player.runCommand("fog @s remove cocos_fogcolor");
    }
    return true;
  } catch (error) {
    player.setDynamicProperty("cocos_" + name, !enabled);
    tell(player, "Не удалось применить " + (name === "nofog" ? "No Fog" : "Fog Color") + ". Нужны включённые читы и активный CoCoS Visual Pack. " + error);
    return false;
  }
}
function applyZoom(player, enabled) {
  try {
    if (enabled) {
      const level = setting(player, "zoom", "level", 3);
      const fov = Math.max(8, Math.min(60, Math.round(70 / level)));
      player.runCommand("camera @s fov_set " + fov + " 0.2 linear");
    } else player.runCommand("camera @s fov_clear 0.2 linear");
    return true;
  } catch (error) {
    player.setDynamicProperty("cocos_zoom", !enabled);
    tell(player, "Не удалось применить Zoom. Команда камеры недоступна или нет игровых прав: " + error);
    return false;
  }
}
function applyFreeCam(player, enabled) {
  try {
    if (enabled) player.runCommand("camera @s set minecraft:free");
    else player.runCommand("camera @s clear");
    return true;
  } catch (error) {
    player.setDynamicProperty("cocos_freecam", !enabled);
    tell(player, "Не удалось применить FreeCam. Проверьте поддержку команды /camera и игровые права: " + error);
    return false;
  }
}
function setOn(player, name, value) {
  player.setDynamicProperty("cocos_" + name, value);
  if (name === "nofog" || name === "fogcolor") applyFogModule(player, name, value);
  if (name === "zoom") applyZoom(player, value);
  if (name === "freecam") applyFreeCam(player, value);
  if (value !== true) {
    // Feature IDs are normalized lowercase in FEATURES and command handling.
    // Match those exact IDs so disabling a module really clears its transient state.
    if (name === "hitrhythm") { hitRhythmStates.delete(player.id); clearCombatHudLine(player, "rhythm"); }
    if (name === "combocounter") { comboStates.delete(player.id); clearCombatHudLine(player, "combo"); }
    if (name === "targetstreak") { targetStreakStates.delete(player.id); clearCombatHudLine(player, "streak"); }
    if (name === "dpsmeter") dpsSamples.delete(player.id);
    if (name === "combatlog") combatLogCooldown.delete(player.id);
    if (name === "damageindicator") damageIndicatorStates.delete(player.id);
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

function applyWorldTime(player) {
  const times = [0, 1000, 12000, 18000];
  try {
    player.dimension.runCommand("time set " + times[setting(player, "timechanger", "time", 1)]);
    tell(player, "Время мира изменено. Настройка действует на всех игроков в этом мире.");
  } catch (error) { tell(player, "Не удалось изменить время мира: " + error); }
}
function applyWorldWeather(player) {
  const weather = ["clear", "rain", "thunder"][setting(player, "weatherchanger", "weather", 0)];
  try {
    player.dimension.runCommand("weather " + weather);
    tell(player, "Погода мира изменена на: " + weather + ". Это влияет на всех игроков.");
  } catch (error) { tell(player, "Не удалось изменить погоду: " + error); }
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
    if (feature === "timechanger" && isOn(player, feature)) applyWorldTime(player);
    if (feature === "weatherchanger" && isOn(player, feature)) applyWorldWeather(player);
    if (feature === "fogcolor" && isOn(player, feature)) applyFogModule(player, "fogcolor", true);
    if (feature === "zoom" && isOn(player, feature)) applyZoom(player, true);
  }).catch(error => tell(player, "Не удалось открыть настройки: " + error));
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

function openModuleManager(player, page = 0) {
  const keys = Object.keys(FEATURES);
  const pageSize = 12;
  const pages = Math.max(1, Math.ceil(keys.length / pageSize));
  page = Math.max(0, Math.min(pages - 1, page));
  const visible = keys.slice(page * pageSize, (page + 1) * pageSize);
  const form = new ActionFormData().title(themeColor(player) + "CoCoS • Module Manager")
    .body("Включай и выключай модули. Страница " + (page + 1) + "/" + pages);
  for (const key of visible) form.button((isOn(player, key) ? "§a● " : "§7○ ") + FEATURES[key].label);
  form.button("← Назад");
  form.button("Вперёд →");
  form.button("Главное меню");
  form.show(player).then(result => {
    if (result.canceled || !Number.isInteger(result.selection)) return;
    const selected = result.selection;
    if (selected < visible.length) {
      const key = visible[selected];
      if (key !== "modulemanager" && key !== "configmanager") {
        if (FEATURES[key].kind === "client_pending") {
          tell(player, FEATURES[key].label + ": игровой обработчик ещё не подключён; переключатель не меняет состояние.");
          system.run(() => openModuleManager(player, page));
          return;
        }
        const next = !isOn(player, key);
        setOn(player, key, next);
        if (!next && FEATURES[key].kind === "effect") {
          try { player.removeEffect(FEATURES[key].id); } catch (error) {}
        }
        tell(player, FEATURES[key].label + ": " + (next ? "ON" : "OFF"));
      }
      system.run(() => openModuleManager(player, page));
    } else if (selected === visible.length) system.run(() => openModuleManager(player, (page + pages - 1) % pages));
    else if (selected === visible.length + 1) system.run(() => openModuleManager(player, (page + 1) % pages));
    else system.run(() => openMenu(player));
  }).catch(error => tell(player, "Ошибка Module Manager: " + error));
}

function openMenu(player) {
  const keys = Object.keys(FEATURES);
  const color = themeColor(player);
  const pageSize = 10;
  const page = Math.max(0, Math.min(Math.floor(keys.length / pageSize), player.getDynamicProperty("cocos_menu_page") || 0));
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
      const key = visible[selected];
      if (key === "configmanager") { openSettingsList(player); return; }
      if (key === "modulemanager") { openModuleManager(player, 0); return; }
      if (FEATURES[key].kind === "client_pending") {
        tell(player, FEATURES[key].label + ": обработчик ещё не подключён; переключатель не меняет состояние.");
        system.run(() => openMenu(player));
        return;
      }
      const next = !isOn(player,key);
      setOn(player,key,next);
      if (!next && FEATURES[key].kind === "effect") { try { player.removeEffect(FEATURES[key].id); } catch(e) {} }
      tell(player, FEATURES[key].label + ": " + (next ? "ON" : "OFF"));
      if (next && key === "timechanger") applyWorldTime(player);
      if (next && key === "weatherchanger") applyWorldWeather(player);
      if (key === "inventorymanager" && next) { system.run(() => openInventoryManager(player)); return; }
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

function sortInventoryStorage(player) {
  const inventory = player.getComponent("minecraft:inventory");
  const container = inventory && inventory.container;
  if (!container || container.size <= 9) {
    tell(player, "Основной инвентарь недоступен для сортировки.");
    return;
  }
  // Keep hotbar slots 1–9 untouched; sort only storage slots 10+.
  const start = 9;
  const items = [];
  for (let slot = start; slot < container.size; slot++) {
    const item = container.getItem(slot);
    if (item) items.push({ slot, item });
  }
  items.sort((a, b) => {
    const byType = a.item.typeId.localeCompare(b.item.typeId);
    if (byType !== 0) return byType;
    return b.item.amount - a.item.amount;
  });
  try {
    for (let slot = start; slot < container.size; slot++) {
      container.setItem(slot, items[slot - start] ? items[slot - start].item : undefined);
    }
    tell(player, "Inventory Manager: основной инвентарь отсортирован. Хотбар не изменён.");
  } catch (error) {
    tell(player, "Не удалось отсортировать инвентарь: " + error);
  }
}

function confirmInventorySort(player, page) {
  const form = new ActionFormData().title(themeColor(player) + "Сортировка инвентаря")
    .body("Будут упорядочены только слоты основного инвентаря. Хотбар (первые 9 слотов) останется без изменений. Продолжить?");
  form.button("§aДа, отсортировать");
  form.button("Отмена");
  form.show(player).then(result => {
    if (!result.canceled && result.selection === 0) sortInventoryStorage(player);
    system.run(() => openInventoryManager(player, page));
  }).catch(error => tell(player, "Ошибка сортировки: " + error));
}

function openInventoryManager(player, page = 0) {
  try {
    const inventory = player.getComponent("minecraft:inventory");
    const container = inventory && inventory.container;
    if (!container) { tell(player, "Инвентарь сейчас недоступен."); return; }
    const pageSize = 18;
    const pages = Math.max(1, Math.ceil(container.size / pageSize));
    page = Math.max(0, Math.min(pages - 1, page));
    const start = page * pageSize;
    const form = new ActionFormData().title(themeColor(player) + "CoCoS • Inventory Manager")
      .body("Просмотр слотов " + (start + 1) + "–" + Math.min(start + pageSize, container.size) + " / " + container.size + ". Выбери слот для подробностей.");
    const actions = [];
    for (let slot = start; slot < Math.min(start + pageSize, container.size); slot++) {
      const item = container.getItem(slot);
      form.button((slot + 1) + ". " + (item ? item.typeId.replace("minecraft:", "") + " ×" + item.amount : "§8Пусто"));
      actions.push(() => {
        const current = container.getItem(slot);
        tell(player, current ? "Слот " + (slot + 1) + ": " + current.typeId + " ×" + current.amount + (current.nameTag ? " • " + current.nameTag : "") : "Слот " + (slot + 1) + " пуст.");
        system.run(() => openInventoryManager(player, page));
      });
    }
    if (page > 0) { form.button("← Предыдущая"); actions.push(() => openInventoryManager(player, page - 1)); }
    if (page + 1 < pages) { form.button("Следующая →"); actions.push(() => openInventoryManager(player, page + 1)); }
    if (container.size > 9) { form.button("↕ Сортировать основной инвентарь"); actions.push(() => confirmInventorySort(player, page)); }
    form.button("Закрыть"); actions.push(() => {});
    form.show(player).then(result => {
      if (result.canceled || !Number.isInteger(result.selection)) return;
      const action = actions[result.selection]; if (action) action();
    }).catch(error => tell(player, "Ошибка Inventory Manager: " + error));
  } catch (error) { tell(player, "Inventory Manager: " + error); }
}

function equipBestArmor(player) {
  const inventory = player.getComponent("minecraft:inventory");
  const equippable = player.getComponent("minecraft:equippable");
  if (!inventory || !inventory.container || !equippable) return;
  const container = inventory.container;
  const slots = [
    { equipment: EquipmentSlot.Head, suffix: "_helmet", rank: ["leather", "golden", "chainmail", "iron", "diamond", "netherite"] },
    { equipment: EquipmentSlot.Chest, suffix: "_chestplate", rank: ["leather", "golden", "chainmail", "iron", "diamond", "netherite"] },
    { equipment: EquipmentSlot.Legs, suffix: "_leggings", rank: ["leather", "golden", "chainmail", "iron", "diamond", "netherite"] },
    { equipment: EquipmentSlot.Feet, suffix: "_boots", rank: ["leather", "golden", "chainmail", "iron", "diamond", "netherite"] }
  ];
  for (const slot of slots) {
    const current = equippable.getEquipment(slot.equipment);
    if (current && !setting(player, "autoarmor", "replace", true)) continue;
    const currentType = current ? current.typeId : "";
    const currentRank = slot.rank.findIndex(material => currentType.endsWith(material + slot.suffix));
    let bestIndex = -1;
    let bestRank = currentRank;
    for (let i = 0; i < container.size; i++) {
      const item = container.getItem(i);
      if (!item || !item.typeId.endsWith(slot.suffix)) continue;
      const rank = slot.rank.findIndex(material => item.typeId.endsWith(material + slot.suffix));
      if (rank > bestRank) { bestRank = rank; bestIndex = i; }
    }
    if (bestIndex < 0) continue;
    const replacement = container.getItem(bestIndex);
    try {
      // setEquipment may return undefined when the slot was empty; the
      // inventory swap must still happen or the armor item would be duplicated.
      equippable.setEquipment(slot.equipment, replacement);
      container.setItem(bestIndex, current);
    } catch (error) {
      console.warn("[CoCoS Auto Armor] " + error);
    }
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
    if (feature === "fogcolor" && key === "color" && isOn(player, "fogcolor")) applyFogModule(player, "fogcolor", true);
    if (feature === "zoom" && key === "level" && isOn(player, "zoom")) applyZoom(player, true);
    tell(player, cfg.label + " • " + key + " = " + value);
    return;
  }
  const cfg = featureConfig(args[1]);
  if (!cfg || (args[2] !== "on" && args[2] !== "off")) {
    tell(player, "Команды: !cocos menu | !cocos status | !cocos <функция> on/off | !cocos set <функция> <параметр> <значение> | !cocos waypoint set/list/clear | !cocos team red/blue/green/clear");
    return;
  }
  const on = args[2] === "on";
  if (on && cfg.kind === "client_pending") {
    tell(player, cfg.label + ": игровой обработчик ещё не подключён; команда не меняет состояние.");
    return;
  }
  setOn(player, args[1], on);
  if (!on && cfg.kind === "effect") { try { player.removeEffect(cfg.id); } catch (e) {} }
  tell(player, cfg.label + ": " + (on ? "ON" : "OFF"));
  if (on && cfg.kind === "client_pending" && args[1] !== "nofog" && args[1] !== "fogcolor") tell(player, "Модуль добавлен в каталог; его игровой обработчик ещё не подключён.");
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
    if (dead && dead.typeId === "minecraft:player" && isOn(dead, "deathcounter")) {
      incrementCounter(dead, "deaths", 1);
    }
    const attacker = event.damageSource && event.damageSource.damagingEntity;
    if (!attacker || attacker.typeId !== "minecraft:player" || !isOn(attacker, "killcounter")) return;
    if (dead && dead.id === attacker.id) return;
    incrementCounter(attacker, "kills", 1);
  } catch (error) { console.warn("[CoCoS Entity Death Counters] " + error); }
});

world.afterEvents.entitySpawn.subscribe(event => {
  try {
    const entity = event.entity;
    if (!entity || entity.typeId !== "minecraft:tnt") return;
    const location = entity.location;
    tntFuseStates.set(entity.id, {
      x: location.x, y: location.y, z: location.z,
      dimension: entity.dimension.id,
      spawned: system.currentTick,
      expires: system.currentTick + 80
    });
  } catch (error) { console.warn("[CoCoS TNT Timer] " + error); }
});

world.afterEvents.entityHurt.subscribe(event => {
  try {
    const target = event.hurtEntity;
    const amount = Number(event.damage);
    if (target && target.isValid !== false && Number.isFinite(amount) && amount > 0) {
      const attacker = event.damageSource && event.damageSource.damagingEntity;
      if (attacker && attacker.typeId === "minecraft:player" && (isOn(attacker, "hitparticles") || isOn(attacker, "hitcolor"))) {
        const count = setting(attacker, "hitparticles", "amount", 3);
        const particle = setting(attacker, "hitcolor", "color", 1) % 2 === 0
          ? "minecraft:basic_flame_particle" : "minecraft:basic_crit_particle";
        for (let i = 0; i < count; i++) {
          try {
            target.dimension.spawnParticle(particle, {
              x: target.location.x + (Math.random() - 0.5) * 0.7,
              y: target.location.y + 0.8 + Math.random() * 0.8,
              z: target.location.z + (Math.random() - 0.5) * 0.7
            });
          } catch (_) {}
        }
      }
    }
    if (target && target.typeId === "minecraft:player" && isOn(target, "damagetaken") && Number.isFinite(amount) && amount > 0) {
      playerStatLastDamageTaken(target, amount);
    }
    const attacker = event.damageSource && event.damageSource.damagingEntity;
    if (target && target.typeId === "minecraft:player" && isOn(target, "combatlog") &&
        attacker && attacker.typeId === "minecraft:player" && attacker.id !== target.id) {
      const nextNotice = combatLogCooldown.get(target.id) || 0;
      if (system.currentTick >= nextNotice) {
        try {
          target.sendMessage("§b[CoCoS] §cВас атаковал §f" + (attacker.name || "игрок") +
            " §7(урон: " + Math.max(0, Number(event.damage) || 0).toFixed(1) + " HP)");
          combatLogCooldown.set(target.id, system.currentTick + setting(target, "combatlog", "cooldown", 3) * 20);
        } catch (error) { console.warn("[CoCoS Combat Log] " + error); }
      }
    }
    if (!attacker || attacker.typeId !== "minecraft:player" || !target || target.id === attacker.id) return;
    if (Number.isFinite(Number(event.damage)) && Number(event.damage) > 0 && isOn(attacker, "dpsmeter")) {
      const samples = dpsSamples.get(attacker.id) || [];
      samples.push({ tick: system.currentTick, damage: Number(event.damage) });
      dpsSamples.set(attacker.id, samples);
    }
    if (isOn(attacker, "damagetracker") && Number.isFinite(amount) && amount > 0) {
      playerStatDamage(attacker, amount);
    }
    if (isOn(attacker, "damageindicator") && Number.isFinite(amount) && amount > 0) {
      damageIndicatorStates.set(attacker.id, {
        name: target.nameTag || target.name || target.typeId.replace("minecraft:", ""),
        amount,
        dimension: attacker.dimension.id,
        expires: system.currentTick + setting(attacker, "damageindicator", "duration", 2) * 20
      });
    }
    if (Number.isFinite(amount) && amount > 0) {
      const now = system.currentTick;
      if (isOn(attacker, "combocounter")) {
        const previous = comboStates.get(attacker.id);
        const windowTicks = setting(attacker, "combocounter", "window", 30);
        const count = previous && now - previous.lastTick <= windowTicks ? previous.count + 1 : 1;
        const best = Math.max(previous ? previous.best : 0, count);
        comboStates.set(attacker.id, { count, best, lastTick: now });
        const bestText = setting(attacker, "combocounter", "showBest", true) ? " §7• рекорд " + best : "";
        queueCombatHudLine(attacker, "combo", "§dCOMBO x" + count + bestText);
      }
      if (isOn(attacker, "targetstreak")) {
        const previous = targetStreakStates.get(attacker.id);
        const windowTicks = setting(attacker, "targetstreak", "window", 30);
        const count = previous && previous.targetId === target.id && now - previous.lastTick <= windowTicks ? previous.count + 1 : 1;
        targetStreakStates.set(attacker.id, { targetId: target.id, count, lastTick: now });
        queueCombatHudLine(attacker, "streak", "§cTARGET STREAK x" + count + " §7→ §f" + (target.nameTag || target.typeId.replace("minecraft:", "")));
      }
      if (isOn(attacker, "hitrhythm")) {
        const previous = hitRhythmStates.get(attacker.id);
        const gap = previous ? now - previous.lastTick : 0;
        const samples = previous ? previous.samples + 1 : 1;
        const total = previous ? previous.total + gap : 0;
        hitRhythmStates.set(attacker.id, { lastTick: now, samples, total });
        if (setting(attacker, "hitrhythm", "showAverage", true) && samples > 1) {
          queueCombatHudLine(attacker, "rhythm", "§eHIT RHYTHM §f" + (total / (samples - 1) / 20).toFixed(2) + "с между ударами");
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
    if (isOn(player, "autotool")) {
      try {
        const hit = player.getBlockFromViewDirection({ maxDistance: 6 });
        if (hit && hit.block && !["minecraft:air", "minecraft:cave_air", "minecraft:void_air"].includes(hit.block.typeId)) {
          const id = hit.block.typeId.replace("minecraft:", "");
          let tool = "pickaxe";
          if (/(dirt|grass_block|sand|gravel|clay|snow|soul_sand|soul_soil|mud|farmland)/.test(id)) tool = "shovel";
          else if (/(log|wood|stem|hyphae|planks|bamboo_block|melon|pumpkin)/.test(id)) tool = "axe";
          else if (/(leaves|web|wool|vine)/.test(id)) tool = "shears";
          else if (/(wheat|carrots|potatoes|beetroots|nether_wart)/.test(id)) tool = "hoe";
          const inventory = player.getComponent("minecraft:inventory");
          const container = inventory && inventory.container;
          if (container) {
            const current = player.selectedSlotIndex;
            const currentItem = container.getItem(current);
            const isCorrect = item => item && item.typeId.includes("_" + tool);
            if (!isCorrect(currentItem)) {
              let bestSlot = -1, bestScore = -1;
              const tier = ["wooden", "golden", "stone", "iron", "diamond", "netherite"];
              const preference = setting(player, "autotool", "prefer", 1);
              for (let slot = 0; slot < Math.min(9, container.size); slot++) {
                const item = container.getItem(slot);
                if (!isCorrect(item)) continue;
                const material = tier.findIndex(name => item.typeId.includes("minecraft:" + name + "_" + tool));
                if (material < 0) continue;
                const score = preference === 2 ? (material === 5 ? 0 : material) : preference === 3 ? (material === 4 ? 6 : material) : material;
                if (score > bestScore) { bestScore = score; bestSlot = slot; }
              }
              if (bestSlot >= 0) player.selectedSlotIndex = bestSlot;
            }
          }
        }
      } catch (error) { console.warn("[CoCoS Auto Tool] " + error); }
    }
    if (isOn(player, "fly")) {
      try {
        const level = setting(player, "fly", "speed", 2);
        const velocity = player.getVelocity();
        if (velocity.y < 0.12) {
          player.applyImpulse({ x: 0, y: 0.035 + level * 0.018, z: 0 });
        }
        const direction = player.getViewDirection();
        player.applyImpulse({ x: direction.x * level * 0.006, y: 0, z: direction.z * level * 0.006 });
      } catch (error) { console.warn("[CoCoS Fly] " + error); }
    }
    if (isOn(player, "step")) {
      try {
        const velocity = player.getVelocity();
        const horizontalSpeed = Math.sqrt(velocity.x * velocity.x + velocity.z * velocity.z);
        if (horizontalSpeed > 0.08) {
          const location = player.location;
          const x = Math.floor(location.x + velocity.x / horizontalSpeed * 0.72);
          const z = Math.floor(location.z + velocity.z / horizontalSpeed * 0.72);
          const y = Math.floor(location.y);
          const obstacle = player.dimension.getBlock({ x, y, z });
          const head = player.dimension.getBlock({ x, y: y + 1, z });
          const above = player.dimension.getBlock({ x, y: y + 2, z });
          const solid = block => !!block && !["minecraft:air", "minecraft:cave_air", "minecraft:void_air", "minecraft:water", "minecraft:flowing_water"].includes(block.typeId);
          const clear = block => !!block && ["minecraft:air", "minecraft:cave_air", "minecraft:void_air"].includes(block.typeId);
          const last = Number(player.getDynamicProperty("cocos_step_tick") || 0);
          if (solid(obstacle) && clear(head) && clear(above) && system.currentTick - last >= 12) {
            const height = setting(player, "step", "height", 1);
            player.setDynamicProperty("cocos_step_tick", system.currentTick);
            player.applyImpulse({ x: 0, y: 0.12 + height * 0.045, z: 0 });
          }
        }
      } catch (error) { console.warn("[CoCoS Step] " + error); }
    }
    if (isOn(player, "spider")) {
      try {
        const direction = player.getViewDirection();
        const horizontal = Math.sqrt(direction.x * direction.x + direction.z * direction.z);
        if (horizontal > 0.1) {
          const location = player.location;
          const x = Math.floor(location.x + direction.x / horizontal * 0.65);
          const z = Math.floor(location.z + direction.z / horizontal * 0.65);
          const y = Math.floor(location.y + 0.8);
          const wall = player.dimension.getBlock({ x, y, z });
          const above = player.dimension.getBlock({ x, y: y + 1, z });
          const solid = block => !!block && !["minecraft:air", "minecraft:cave_air", "minecraft:void_air"].includes(block.typeId);
          if (solid(wall) && above && (above.typeId === "minecraft:air" || above.typeId === "minecraft:cave_air" || above.typeId === "minecraft:void_air")) {
            const level = setting(player, "spider", "speed", 2);
            const velocity = player.getVelocity();
            if (velocity.y < 0.16) player.applyImpulse({ x: 0, y: 0.035 + level * 0.018, z: 0 });
          }
        }
      } catch (error) { console.warn("[CoCoS Spider] " + error); }
    }
    if (isOn(player, "autoarmor")) {
      try { equipBestArmor(player); } catch (error) { console.warn("[CoCoS Auto Armor] " + error); }
    }
    if (isOn(player, "autototem")) {
      try { equipTotem(player); } catch (error) { console.warn("[CoCoS Auto Totem] " + error); }
    }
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
      const combatLines = combatHudLines.get(player.id);
      if (combatLines) {
        for (const [key, entry] of combatLines) {
          if (entry.expires <= system.currentTick) combatLines.delete(key);
          else lines.push(entry.message);
        }
        if (combatLines.size === 0) combatHudLines.delete(player.id);
      }
      if (isOn(player, "dpsmeter")) {
        const windowSeconds = setting(player, "dpsmeter", "window", 5);
        const cutoff = system.currentTick - windowSeconds * 20;
        const samples = (dpsSamples.get(player.id) || []).filter(sample => sample.tick >= cutoff);
        dpsSamples.set(player.id, samples);
        const totalDamage = samples.reduce((sum, sample) => sum + sample.damage, 0);
        lines.push("§cDPS §f" + (totalDamage / windowSeconds).toFixed(1) + " §7за " + windowSeconds + "с");
      }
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
      if (isOn(player, "esp") || isOn(player, "nametags")) {
        try {
          const radius = setting(player, "esp", "distance", 32);
          const nearby = player.dimension.getEntities({ location: player.location, maxDistance: radius })
            .filter(entity => entity.id !== player.id && entity.typeId !== "minecraft:item" && entity.typeId !== "minecraft:xp_orb")
            .filter(entity => {
              const isPlayer = entity.typeId === "minecraft:player";
              return isPlayer ? setting(player, "esp", "players", true) : setting(player, "esp", "mobs", false);
            }).slice(0, 6);
          if (isOn(player, "nametags")) {
            const tags = nearby.slice(0, 4).map(entity => {
              const dx = entity.location.x - player.location.x;
              const dy = entity.location.y - player.location.y;
              const dz = entity.location.z - player.location.z;
              const distance = Math.round(Math.sqrt(dx * dx + dy * dy + dz * dz));
              let healthText = "";
              if (setting(player, "nametags", "health", true)) {
                try {
                  const health = entity.getComponent("minecraft:health");
                  if (health) healthText = " §c" + Math.ceil(health.currentValue) + "HP";
                } catch (_) {}
              }
              return "§f" + (entity.nameTag || entity.name || entity.typeId.replace("minecraft:", "")) + healthText + " §7" + distance + "m";
            });
            if (tags.length) lines.push("§bTAGS §f" + tags.join(" §8| "));
          }
          if (isOn(player, "esp")) {
            for (const entity of nearby) {
              try {
                const pos = entity.location;
                player.dimension.spawnParticle("minecraft:basic_crit_particle", { x: pos.x, y: pos.y + 1.8, z: pos.z });
              } catch (_) {}
            }
            if (nearby.length) lines.push("§bESP §f" + nearby.length + " целей отмечено частицами");
          }
        } catch (error) { console.warn("[CoCoS ESP/NameTags] " + error); }
      }
      if (isOn(player, "breadcrumbs")) {
        const interval = setting(player, "breadcrumbs", "interval", 3);
        const previous = breadcrumbStates.get(player.id) || { tick: 0, dimension: player.dimension.id, points: [] };
        if (previous.dimension !== player.dimension.id) {
          previous.dimension = player.dimension.id;
          previous.points = [];
          previous.tick = 0;
        }
        if (system.currentTick - previous.tick >= interval * 20) {
          const p = player.location;
          previous.points.push({ x: p.x, y: p.y + 0.15, z: p.z });
          if (previous.points.length > 16) previous.points.shift();
          previous.tick = system.currentTick;
          breadcrumbStates.set(player.id, previous);
        }
        for (const point of previous.points) {
          try { player.dimension.spawnParticle("minecraft:basic_crit_particle", point); } catch (_) {}
        }
        if (previous.points.length) lines.push("§bBREADCRUMBS §f" + previous.points.length + " меток");
      } else breadcrumbStates.delete(player.id);
      if (isOn(player, "antiafk")) {
        const last = Number(player.getDynamicProperty("cocos_antiafk_tick") || 0);
        if (system.currentTick - last >= setting(player, "antiafk", "interval", 30) * 20) {
          player.setDynamicProperty("cocos_antiafk_tick", system.currentTick);
          lines.push("§eANTI-AFK §7напоминание: активность игрока");
        }
      }
      if (isOn(player, "zoom")) {
        const view = player.getViewDirection();
        const distance = setting(player, "zoom", "level", 3);
        const origin = player.getHeadLocation();
        const point = {
          x: origin.x + view.x * distance,
          y: origin.y + view.y * distance,
          z: origin.z + view.z * distance
        };
        try { player.dimension.spawnParticle("minecraft:basic_crit_particle", point); } catch (_) {}
        lines.push("§bZOOM §7режим метки взгляда • ×" + distance + " (без изменения FOV)");
      }
      if (isOn(player, "lightoverlay")) {
        try {
          const radius = 8;
          let dark = 0, checked = 0;
          const base = player.location;
          for (let x = -radius; x <= radius; x += 4) {
            for (let z = -radius; z <= radius; z += 4) {
              const block = player.dimension.getBlock({
                x: Math.floor(base.x + x), y: Math.floor(base.y), z: Math.floor(base.z + z)
              });
              if (!block || block.isAir) continue;
              checked++;
              try {
                const light = block.getLightLevel();
                if (light <= setting(player, "lightoverlay", "threshold", 7)) dark++;
              } catch (_) {}
            }
          }
          lines.push("§eLIGHT §f" + dark + "/" + checked + " проверок ниже порога освещения");
        } catch (error) { console.warn("[CoCoS Light Overlay] " + error); }
      }
      if (isOn(player, "blockoutline")) {
        try {
          if (typeof player.getBlockFromViewDirection === "function") {
            const hit = player.getBlockFromViewDirection({ maxDistance: 8 });
            if (hit && hit.block) {
              const b = hit.block.location;
              const face = hit.faceLocation || { x: 0.5, y: 0.5, z: 0.5 };
              const point = { x: b.x + face.x, y: b.y + face.y, z: b.z + face.z };
              player.dimension.spawnParticle("minecraft:basic_crit_particle", point);
              lines.push("§bBLOCK OUTLINE §f" + hit.block.typeId.replace("minecraft:", ""));
            }
          }
        } catch (error) { console.warn("[CoCoS Block Outline] " + error); }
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
      if (isOn(player, "healthesp")) {
        try {
          const radius = setting(player, "healthesp", "distance", 24);
          const entities = player.dimension.getEntities({ location: player.location, maxDistance: radius })
            .filter(entity => entity.id !== player.id && entity.typeId !== "minecraft:item" && entity.typeId !== "minecraft:xp_orb");
          const visible = [];
          for (const entity of entities) {
            try {
              const health = entity.getComponent("minecraft:health");
              if (!health) continue;
              const hp = Math.ceil(health.currentValue);
              visible.push((entity.nameTag || entity.typeId.replace("minecraft:", "")) + " " + hp + "HP");
              player.dimension.spawnParticle("minecraft:basic_crit_particle", {
                x: entity.location.x, y: entity.location.y + 1.65, z: entity.location.z
              });
            } catch (_) {}
            if (visible.length >= 5) break;
          }
          if (visible.length) lines.push("§cHEALTH ESP §f" + visible.join(" §8| "));
        } catch (error) { console.warn("[CoCoS Health ESP] " + error); }
      }
      if (isOn(player, "lootradar")) {
        try {
          const radius = setting(player, "lootradar", "distance", 24);
          const maxItems = setting(player, "lootradar", "maxItems", 3);
          const drops = player.dimension.getEntities({ location: player.location, maxDistance: radius, type: "minecraft:item" })
            .map(entity => {
              const dx = entity.location.x - player.location.x;
              const dy = entity.location.y - player.location.y;
              const dz = entity.location.z - player.location.z;
              let itemName = "предмет";
              try {
                const itemComp = entity.getComponent("minecraft:item");
                if (itemComp && itemComp.itemStack) itemName = itemComp.itemStack.typeId.replace("minecraft:", "");
              } catch (_) {}
              return { name: itemName, distance: Math.sqrt(dx * dx + dy * dy + dz * dz) };
            }).sort((a, b) => a.distance - b.distance).slice(0, maxItems);
          if (drops.length) lines.push("§6LOOT §f" + drops.map(drop => drop.name + " §7" + drop.distance.toFixed(0) + "m").join(" §8| "));
        } catch (error) { console.warn("[CoCoS Loot Radar] " + error); }
      }
      if (isOn(player, "entitycounter")) {
        try {
          const radius = setting(player, "entitycounter", "distance", 32);
          const nearby = player.dimension.getEntities({ location: player.location, maxDistance: radius });
          const playerCount = setting(player, "entitycounter", "showPlayers", true)
            ? nearby.filter(entity => entity.typeId === "minecraft:player" && entity.id !== player.id).length : 0;
          const mobCount = setting(player, "entitycounter", "showMobs", true)
            ? nearby.filter(entity => entity.typeId !== "minecraft:player" && entity.typeId !== "minecraft:item" && entity.typeId !== "minecraft:xp_orb").length : 0;
          lines.push("§dENTITIES §f" + playerCount + " игроков §7• §f" + mobCount + " сущностей");
        } catch (error) { console.warn("[CoCoS Entity Counter] " + error); }
      }
      if (isOn(player, "chunkborders")) {
        try {
          const chunkX = Math.floor(player.location.x / 16) * 16;
          const chunkZ = Math.floor(player.location.z / 16) * 16;
          const radius = setting(player, "chunkborders", "distance", 16);
          const centerX = Math.floor(player.location.x / 16) * 16 + 8;
          const centerZ = Math.floor(player.location.z / 16) * 16 + 8;
          const minChunkX = Math.floor((centerX - radius) / 16);
          const maxChunkX = Math.floor((centerX + radius) / 16);
          const minChunkZ = Math.floor((centerZ - radius) / 16);
          const maxChunkZ = Math.floor((centerZ + radius) / 16);
          const y = Math.floor(player.location.y) + 0.15;
          for (let cx = minChunkX; cx <= maxChunkX; cx++) {
            for (let cz = minChunkZ; cz <= maxChunkZ; cz++) {
              const x0 = cx * 16, x1 = x0 + 16, z0 = cz * 16, z1 = z0 + 16;
              for (let step = 0; step <= 16; step += 4) {
                const offset = step;
                for (const point of [
                  { x: x0 + offset, y, z: z0 }, { x: x0 + offset, y, z: z1 },
                  { x: x0, y, z: z0 + offset }, { x: x1, y, z: z0 + offset }
                ]) player.dimension.spawnParticle("minecraft:basic_crit_particle", point);
              }
            }
          }
          lines.push("§bCHUNK BORDERS §fграницы чанков отмечены частицами");
        } catch (error) { console.warn("[CoCoS Chunk Borders] " + error); }
      }
      if (isOn(player, "autoeat")) {
        try {
          const hunger = player.getComponent("minecraft:food");
          const threshold = setting(player, "autoeat", "threshold", 14);
          if (hunger && hunger.foodLevel <= threshold) {
            const inventory = player.getComponent("minecraft:inventory");
            const container = inventory && inventory.container;
            let selectedFood = null;
            let bestSlot = -1;
            let bestScore = -1;
            if (container) {
              const held = container.getItem(player.selectedSlotIndex);
              if (held && AUTO_EAT_FOOD_SCORE[held.typeId]) {
                selectedFood = held;
              } else {
                for (let slot = 0; slot < Math.min(9, container.size); slot++) {
                  const item = container.getItem(slot);
                  const score = item ? (AUTO_EAT_FOOD_SCORE[item.typeId] || 0) : 0;
                  if (score > bestScore) {
                    bestScore = score;
                    bestSlot = slot;
                    selectedFood = item;
                  }
                }
                if (bestSlot >= 0 && bestScore > 0) player.selectedSlotIndex = bestSlot;
                else selectedFood = null;
              }
            }
            const last = Number(player.getDynamicProperty("cocos_autoeat_notice") || 0);
            if (system.currentTick - last >= 100) {
              player.setDynamicProperty("cocos_autoeat_notice", system.currentTick);
              lines.push(selectedFood
                ? "§eAUTO EAT §fвыбрана еда: " + selectedFood.typeId.replace("minecraft:", "") + " ×" + selectedFood.amount + " — нажми использование"
                : "§eAUTO EAT §fголод " + hunger.foodLevel + "/20 — еды в хотбаре нет");
            }
          }
        } catch (error) { console.warn("[CoCoS Auto Eat] " + error); }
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
      if (isOn(player, "damagetracker")) {
        const parts = [];
        if (setting(player, "damagetracker", "showLast", true) && player.getDynamicProperty("cocos_stat_last_damage") !== undefined) parts.push("последний " + Number(player.getDynamicProperty("cocos_stat_last_damage")).toFixed(1));
        if (setting(player, "damagetracker", "showTotal", true)) parts.push("всего " + readCounter(player, "damage_dealt_total").toFixed(1));
        if (parts.length) lines.push("§cDAMAGE §f" + parts.join(" • "));
      }
      if (isOn(player, "damageindicator")) {
        const indicator = damageIndicatorStates.get(player.id);
        if (indicator && indicator.expires >= system.currentTick && indicator.dimension === player.dimension.id) {
          const targetText = setting(player, "damageindicator", "showTarget", true) ? " §7→ §f" + indicator.name : "";
          lines.push("§c✦ -" + indicator.amount.toFixed(1) + " HP" + targetText);
        } else if (indicator) damageIndicatorStates.delete(player.id);
      }
      if (isOn(player, "tnttimer")) {
        const radius = setting(player, "tnttimer", "distance", 32);
        let nearest = null, nearestDistance = radius + 1;
        for (const fuse of tntFuseStates.values()) {
          if (fuse.expires < system.currentTick || fuse.dimension !== player.dimension.id) continue;
          const dx = fuse.x - player.location.x, dy = fuse.y - player.location.y, dz = fuse.z - player.location.z;
          const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (distance <= radius && distance < nearestDistance) { nearest = fuse; nearestDistance = distance; }
        }
        if (nearest) {
          const remaining = Math.max(0, (nearest.expires - system.currentTick) / 20);
          lines.push("§6TNT §f" + remaining.toFixed(1) + "s §7• " + nearestDistance.toFixed(0) + "m");
        }
      }
      if (isOn(player, "lowhealthalert")) {
        try {
          const health = player.getComponent("minecraft:health");
          const threshold = setting(player, "lowhealthalert", "threshold", 8);
          const currentHealth = health ? health.currentValue : Infinity;
          if (currentHealth <= threshold) {
            const nextTick = nextHealthAlert.get(player.id) || 0;
            if (system.currentTick >= nextTick) {
              player.sendMessage("§c⚠ CoCoS: мало здоровья — " + Math.ceil(currentHealth) + " HP!");
              nextHealthAlert.set(player.id, system.currentTick + setting(player, "lowhealthalert", "cooldown", 4) * 20);
            }
          } else nextHealthAlert.delete(player.id);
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
              if (!item) continue;
              const durability = item.getComponent("minecraft:durability");
              if (!durability || durability.maxDurability <= 0) {
                armorParts.push(part.label + " §f" + item.typeId.replace("minecraft:", ""));
                continue;
              }
              const remaining = Math.max(0, durability.maxDurability - durability.damage);
              const percent = Math.round(remaining * 100 / durability.maxDurability);
              armorParts.push(part.label + " §f" + (setting(player, "armorstatus", "showPercent", true) ? percent + "%" : remaining + "/" + durability.maxDurability));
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
        const amplifier = Math.max(0, setting(player, key, "level", key === "speed" || key === "highjump" ? 2 : 1) - 1);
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
  for (const id of combatHudLines.keys()) {
    if (!onlineIds.has(id)) combatHudLines.delete(id);
  }
  for (const id of comboStates.keys()) { if (!onlineIds.has(id)) comboStates.delete(id); }
  for (const id of targetStreakStates.keys()) { if (!onlineIds.has(id)) targetStreakStates.delete(id); }
  for (const id of hitRhythmStates.keys()) { if (!onlineIds.has(id)) hitRhythmStates.delete(id); }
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
  for (const id of damageIndicatorStates.keys()) { if (!onlineIds.has(id)) damageIndicatorStates.delete(id); }
  for (const [id, fuse] of tntFuseStates) { if (fuse.expires < system.currentTick) tntFuseStates.delete(id); }
  for (const id of lastDamage.keys()) { if (!onlineIds.has(id)) lastDamage.delete(id); }
  for (const id of deathCounts.keys()) { if (!onlineIds.has(id)) deathCounts.delete(id); }
  for (const id of damageTakenTotals.keys()) { if (!onlineIds.has(id)) damageTakenTotals.delete(id); }
  for (const id of lastDamageTaken.keys()) { if (!onlineIds.has(id)) lastDamageTaken.delete(id); }
  for (const id of comboStates.keys()) { if (!onlineIds.has(id)) comboStates.delete(id); }
  for (const id of targetStreakStates.keys()) { if (!onlineIds.has(id)) targetStreakStates.delete(id); }
  for (const id of hitRhythmStates.keys()) { if (!onlineIds.has(id)) hitRhythmStates.delete(id); }
  for (const id of dpsSamples.keys()) { if (!onlineIds.has(id)) dpsSamples.delete(id); }
  for (const id of combatLogCooldown.keys()) { if (!onlineIds.has(id)) combatLogCooldown.delete(id); }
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

function isCoCoSMobTarget(entity) {
  try {
    return !!entity && entity.typeId !== "minecraft:player" &&
      typeof entity.matches === "function" && entity.matches({ families: ["mob"] });
  } catch (error) {
    return false;
  }
}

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

      const range = setting(player, "triggerbot", "range", 4);
      // Fail closed if block-ray support is absent: never trigger through unknown obstruction state.
      if (typeof player.getBlockFromViewDirection !== "function") {
        triggerNextAttack.set(player.id, system.currentTick + 40);
        if (setting(player, "triggerbot", "feedback", true)) player.onScreenDisplay.setActionBar("§eCoCoS: TriggerBot — проверка препятствий недоступна");
        continue;
      }
      const hits = player.getEntitiesFromViewDirection({ maxDistance: range });
      // Берём только первое попадание луча: нельзя выбирать цель за другой сущностью.
      const hit = hits.length ? hits[0] : undefined;
      if (!hit || !hit.entity || !Number.isFinite(hit.distance) || hit.distance < 0 || hit.distance > range) continue;

      const target = hit.entity;
      if (target.id === player.id || target.typeId === "minecraft:item" || target.typeId === "minecraft:xp_orb") continue;
      if (target.typeId === "minecraft:player") {
        if (!setting(player, "triggerbot", "players", true) || shouldIgnoreTeammate(player, target)) continue;
      } else if (!setting(player, "triggerbot", "mobs", false) || !isCoCoSMobTarget(target)) {
        continue;
      }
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
      if (applied && setting(player, "triggerbot", "feedback", true)) {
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
      const head = player.getHeadLocation();
      const minDistance = setting(player, "crystalaura", "minDistance", 4);
      const crystal = crystals
        .filter(entity => {
          if (!entity || entity.isValid === false) return false;
          const dx = entity.location.x - player.location.x;
          const dy = entity.location.y - player.location.y;
          const dz = entity.location.z - player.location.z;
          const distance = Math.hypot(dx, dy, dz);
          if (distance < minDistance) return false;
          // Require an unobstructed ray when the dimension ray API is available.
          if (typeof player.dimension.getBlockFromRay === "function") {
            const targetPoint = { x: entity.location.x, y: entity.location.y + 0.5, z: entity.location.z };
            const vx = targetPoint.x - head.x, vy = targetPoint.y - head.y, vz = targetPoint.z - head.z;
            const length = Math.hypot(vx, vy, vz);
            if (length > 0) {
              const obstruction = player.dimension.getBlockFromRay(head, { x: vx / length, y: vy / length, z: vz / length }, { maxDistance: length, includePassableBlocks: false, includeLiquidBlocks: false });
              if (obstruction) return false;
            }
          }
          return true;
        })
        .sort((a, b) => {
          const da = Math.hypot(a.location.x-player.location.x, a.location.y-player.location.y, a.location.z-player.location.z);
          const db = Math.hypot(b.location.x-player.location.x, b.location.y-player.location.y, b.location.z-player.location.z);
          return da - db;
        })[0];
      if (!crystal) continue;
      // Only hit an existing, visible crystal; placement and native crystal combos are not exposed by this API.
      crystal.applyDamage(1, { cause: "entityAttack", damagingEntity: player });
      crystalAuraNextHit.set(player.id, system.currentTick + setting(player, "crystalaura", "delay", 20));
      if (setting(player, "crystalaura", "feedback", true)) player.onScreenDisplay.setActionBar("§bCoCoS §7| §dCRYSTAL AURA §fкристалл обнаружен");
    } catch (error) {
      crystalAuraNextHit.set(player.id, system.currentTick + 40);
      console.warn("[CoCoS Crystal Aura] " + error);
    }
  }
}, 2);

// NoSlow: approximate compensation only; never remove an existing Speed effect.
const noSlowUsing = new Set();
world.afterEvents.itemStartUse.subscribe(({ source }) => {
  if (source.typeId === "minecraft:player") noSlowUsing.add(source.id);
});
world.afterEvents.itemStopUse.subscribe(({ source }) => noSlowUsing.delete(source.id));
system.runInterval(() => {
  for (const player of world.getPlayers()) {
    if (!noSlowUsing.has(player.id) || !isOn(player, "noslow") || !setting(player, "noslow", "items", true)) continue;
    try {
      if (!player.getEffect("speed")) player.addEffect("speed", 6, { amplifier: 0, showParticles: false });
    } catch (error) {
      console.warn("[CoCoS NoSlow] " + error);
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
      const head = player.getHeadLocation();
      const view = player.getViewDirection();
      const angle = setting(player, "killaura", "angle", 120);
      const threshold = Math.cos(angle * Math.PI / 180);
      let target;
      let nearest = range;
      for (const candidate of player.dimension.getEntities({ location: head, maxDistance: range })) {
        if (candidate.id === player.id || candidate.isValid === false) continue;
        if (candidate.typeId === "minecraft:player") {
          if (!setting(player, "killaura", "players", true) || shouldIgnoreTeammate(player, candidate)) continue;
        } else if (!setting(player, "killaura", "mobs", false) || !isCoCoSMobTarget(candidate)) continue;
        const point = typeof candidate.getHeadLocation === "function" ? candidate.getHeadLocation() : candidate.location;
        const dx = point.x - head.x, dy = point.y - head.y, dz = point.z - head.z;
        const distance = Math.hypot(dx, dy, dz);
        if (distance < 0.01 || distance >= nearest) continue;
        const direction = { x: dx / distance, y: dy / distance, z: dz / distance };
        if (direction.x * view.x + direction.y * view.y + direction.z * view.z < threshold) continue;
        if (setting(player, "killaura", "walls", true)) {
          if (typeof player.dimension.getBlockFromRay !== "function") continue;
          const obstruction = player.dimension.getBlockFromRay(head, direction, { maxDistance: distance, includePassableBlocks: false, includeLiquidBlocks: false });
          if (obstruction) continue;
        }
        target = candidate;
        nearest = distance;
      }
      if (!target) continue;
      const damage = setting(player, "killaura", "damage", 1);
      const applied = target.applyDamage(damage, { cause: "entityAttack", damagingEntity: player });
      killauraNextAttack.set(player.id, system.currentTick + setting(player, "killaura", "delay", 10));
      if (applied && setting(player, "killaura", "feedback", true)) {
        const name = target.nameTag || target.typeId.replace("minecraft:", "");
        player.onScreenDisplay.setActionBar("§bCoCoS §7| §cKILLAURA §f" + name + " §7-" + damage + " HP");
      }
    } catch (error) {
      killauraNextAttack.set(player.id, system.currentTick + 20);
      console.warn("[CoCoS KillAura] " + error);
    }
  }
}, 2);

// Elytra Target: мягкая коррекция скорости в сторону ближайшего игрока.
// Работает только во время реального планирования на элитрах; не меняет камеру.
system.runInterval(() => {
  const activePlayers = world.getPlayers();
  for (const player of activePlayers) {
    if (!isOn(player, "elytratarget")) { elytraPrediction.delete(player.id); elytraChaos.delete(player.id); continue; }
    try {
      if (!player.isGliding) { elytraPrediction.delete(player.id); elytraChaos.delete(player.id); continue; }
      const radius = setting(player, "elytratarget", "distance", 64);
      const strength = setting(player, "elytratarget", "strength", 2);
      const origin = player.location;
      let target = undefined;
      let bestDistance = radius;
      for (const candidate of activePlayers) {
        if (candidate.id === player.id || candidate.isValid === false ||
            candidate.dimension.id !== player.dimension.id || shouldIgnoreTeammate(player, candidate)) continue;
        const dx = candidate.location.x - origin.x;
        const dy = candidate.location.y - origin.y;
        const dz = candidate.location.z - origin.z;
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (distance < bestDistance) {
          bestDistance = distance;
          target = candidate;
        }
      }
      if (!target || target.isValid === false) { elytraPrediction.delete(player.id); elytraChaos.delete(player.id); continue; }

      // Повторно проверяем цель перед чтением скорости: игрок мог выйти или сменить измерение.
      if (target.dimension.id !== player.dimension.id) continue;

      // Предсказание скорости и ограниченного ускорения по предыдущему тику.
      const rawVelocity = target.getVelocity();
      const velocityLength = Math.hypot(rawVelocity.x, rawVelocity.y, rawVelocity.z);
      const velocityScale = velocityLength > 3 ? 3 / velocityLength : 1;
      const targetVelocity = { x: rawVelocity.x * velocityScale, y: rawVelocity.y * velocityScale, z: rawVelocity.z * velocityScale };
      const prediction = setting(player, "elytratarget", "prediction", 75) / 100;
      const height = setting(player, "elytratarget", "height", 0);
      const ahead = setting(player, "elytratarget", "ahead", 3);
      const horizon = setting(player, "elytratarget", "predictionTime", 12);
      const intercept = setting(player, "elytratarget", "intercept", true);
      const recalc = setting(player, "elytratarget", "autoRecalculate", true);
      let history = elytraPrediction.get(player.id);
      if (!history || history.target !== target.id) history = undefined;
      const limit = (n) => Math.max(-0.08, Math.min(0.08, n));
      const acceleration = history && system.currentTick === history.tick + 1 ? {
        x: limit(targetVelocity.x - history.velocity.x),
        y: limit(targetVelocity.y - history.velocity.y),
        z: limit(targetVelocity.z - history.velocity.z)
      } : { x: 0, y: 0, z: 0 };
      const leadTicks = intercept ? Math.min(horizon, bestDistance / Math.max(0.5, Math.hypot(player.getVelocity().x, player.getVelocity().y, player.getVelocity().z))) * prediction : 0;
      let forecast = history && !recalc && system.currentTick - history.forecastTick < horizon ? history.forecast : undefined;
      if (!forecast) forecast = {
        x: target.location.x + targetVelocity.x * leadTicks + 0.5 * acceleration.x * leadTicks * leadTicks,
        y: target.location.y + targetVelocity.y * leadTicks + 0.5 * acceleration.y * leadTicks * leadTicks,
        z: target.location.z + targetVelocity.z * leadTicks + 0.5 * acceleration.z * leadTicks * leadTicks
      };
      elytraPrediction.set(player.id, { target: target.id, tick: system.currentTick, velocity: targetVelocity, forecast, forecastTick: history && forecast === history.forecast ? history.forecastTick : system.currentTick });
      const horizontalSpeed = Math.hypot(targetVelocity.x, targetVelocity.z);
      const aheadX = horizontalSpeed > 0.01 ? targetVelocity.x / horizontalSpeed * ahead : 0;
      const aheadZ = horizontalSpeed > 0.01 ? targetVelocity.z / horizontalSpeed * ahead : 0;
      const tx = forecast.x + aheadX;
      const ty = forecast.y + height;
      const tz = forecast.z + aheadZ;
      const dx = tx - origin.x;
      const dy = ty - origin.y;
      const dz = tz - origin.z;
      const length = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (!Number.isFinite(length)) continue;

      const current = player.getVelocity();
      // Плавное торможение у точки: без разворотов туда-сюда при близкой цели.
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
      const maxImpulse = 0.035 * strength;
      if (impulseLength > maxImpulse) {
        const scale = maxImpulse / impulseLength;
        ix *= scale; iy *= scale; iz *= scale;
      }
      // Хаотичный полёт рядом с малоподвижной целью: новая точка каждые N тиков.
      if (setting(player, "elytratarget", "chaos", true) && velocityLength < 0.12) {
        const period = setting(player, "elytratarget", "chaosRate", 4);
        const radius = setting(player, "elytratarget", "orbitRadius", 8);
        const intensity = setting(player, "elytratarget", "chaosIntensity", 6) / 10;
        let state = elytraChaos.get(player.id);
        // Каждая новая точка меняет направление и высоту; радиус немного варьируется.
        if (!state || state.target !== target.id || system.currentTick >= state.next) {
          const angle = Math.random() * Math.PI * 2;
          const distance = radius * (0.35 + Math.random() * 0.65);
          state = {
            target: target.id,
            next: system.currentTick + period,
            x: Math.cos(angle) * distance,
            z: Math.sin(angle) * distance,
            y: (Math.random() * 2 - 1) * radius * 0.65
          };
          elytraChaos.set(player.id, state);
        }
        const cx = target.location.x + state.x - origin.x;
        const cy = target.location.y + height + state.y - origin.y;
        const cz = target.location.z + state.z - origin.z;
        const d = Math.hypot(cx, cy, cz);
        if (d > 0.01) {
          const boost = Math.min(4, 1 + strength * 0.18) * (0.65 + intensity * 0.55);
          const response = 0.42 + intensity * 0.18;
          ix = (cx / d * boost - current.x) * response;
          iy = (cy / d * boost - current.y) * response;
          iz = (cz / d * boost - current.z) * response;
          const impulse = Math.hypot(ix, iy, iz);
          const cap = 0.08 * strength * (0.6 + intensity * 0.8);
          if (impulse > cap) { ix *= cap / impulse; iy *= cap / impulse; iz *= cap / impulse; }
        }
      } else {
        // При движении цели хаос сразу сбрасывается: обычное предсказание снова ведёт к цели.
        elytraChaos.delete(player.id);
      }
      if ([ix, iy, iz].every(Number.isFinite)) player.applyImpulse({ x: ix, y: iy, z: iz });
    } catch (error) {
      console.warn("[CoCoS Elytra Target] " + error);
    }
  }
}, 1);

// Elytra Fly: ограниченная коррекция горизонтальной скорости во время планирования.
system.runInterval(() => {
  for (const player of world.getPlayers()) {
    if (!isOn(player, "elytrafly")) continue;
    try {
      if (!player.isGliding) continue;
      const view = player.getViewDirection();
      const current = player.getVelocity();
      const speed = setting(player, "elytrafly", "speed", 2) * 0.12;
      const desired = { x: view.x * speed, z: view.z * speed };
      const ix = Math.max(-0.08, Math.min(0.08, (desired.x - current.x) * 0.08));
      const iz = Math.max(-0.08, Math.min(0.08, (desired.z - current.z) * 0.08));
      player.applyImpulse({ x: ix, y: 0, z: iz });
      player.onScreenDisplay.setActionBar("§bCoCoS §7| §fELYTRA FLY §7скорость " + setting(player, "elytrafly", "speed", 2));
    } catch (error) { console.warn("[CoCoS Elytra Fly] " + error); }
  }
}, 2);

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

// Открытие основного меню CoCoS компасом. Используется единое меню и общий реестр состояний функций.
const cocosMenuCooldown = new Map();
world.afterEvents.itemUse.subscribe(({ source, itemStack }) => {
  try {
    if (!source || source.typeId !== "minecraft:player" || !itemStack || itemStack.typeId !== "minecraft:compass") return;
    const now = system.currentTick;
    const lastOpen = cocosMenuCooldown.get(source.id) || -1000;
    if (now - lastOpen < 10) return;
    cocosMenuCooldown.set(source.id, now);
    system.run(() => {
      try { openMenu(source); }
      catch (error) { tell(source, "Не удалось открыть меню CoCoS: " + error); }
    });
  } catch (error) {
    try { tell(source, "Ошибка открытия меню CoCoS: " + error); } catch (_) {}
  }
});

world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (initialSpawn) sessionStarts.set(player.id, system.currentTick);
  if (initialSpawn) system.runTimeout(() => {
    try { tell(player, "Gameplay Pack загружен. Напиши !cocos menu для игрового меню."); } catch (e) {}
  }, 40);
  if (!initialSpawn && isOn(player, "autorespawn")) {
    system.runTimeout(() => {
      try { tell(player, "Auto Respawn: вы возродились. Повторное появление Minecraft обработал самостоятельно."); } catch (e) {}
    }, 5);
  }
});

// CoCoS world controls: apply configured time/weather only when a player enables the module.
const cocosWorldControlState = { time: undefined, weather: undefined };
system.runInterval(() => {
  try {
    const players = world.getPlayers();
    const timeOwner = players.find(player => isOn(player, "timechanger"));
    if (timeOwner) {
      const mode = Math.max(0, Math.min(3, Math.floor(setting(timeOwner, "timechanger", "time", 1))));
      const ticks = [0, 6000, 12000, 18000][mode];
      if (cocosWorldControlState.time !== ticks) {
        timeOwner.dimension.setTimeOfDay(ticks);
        cocosWorldControlState.time = ticks;
        tell(timeOwner, "Time Changer: время мира изменено.");
      }
    } else {
      cocosWorldControlState.time = undefined;
    }

    const weatherOwner = players.find(player => isOn(player, "weatherchanger"));
    if (weatherOwner) {
      const mode = Math.max(0, Math.min(2, Math.floor(setting(weatherOwner, "weatherchanger", "weather", 0))));
      const weather = ["clear", "rain", "thunder"][mode];
      const key = weatherOwner.dimension.id + ":" + weather;
      if (cocosWorldControlState.weather !== key) {
        weatherOwner.dimension.setWeather(weather, 1000000);
        cocosWorldControlState.weather = key;
        tell(weatherOwner, "Weather Changer: погода изменена в текущем измерении.");
      }
    } else {
      cocosWorldControlState.weather = undefined;
    }
  } catch (error) {
    console.warn("[CoCoS World Controls] " + error);
  }
}, 20);
