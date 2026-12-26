package com.cocos.client;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.widget.Toast;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Safe companion bridge for Bedrock Script API packs.
 * Android cannot inject commands into Minecraft chat, so it copies the
 * exact pack command and asks the player to paste it in the world chat.
 */
public final class BedrockCommandBridge {
  private static final Map<String,String> IDS = new HashMap<>();
  static {
    String[][] pairs = {
      {"killaura","killaura"},{"triggerbot","triggerbot"},{"crystalaura","crystalaura"},
      {"clicktp","clicktp"},{"elytratarget","elytratarget"},{"speed","speed"},
      {"highjump","highjump"},{"nightvision","nightvision"},
      {"strength","strength"},{"resistance","resistance"},{"waterbreathing","waterbreathing"},
      {"slowfall","slowfall"},{"healthesp","healthesp"},{"waypoints","waypoints"},
      {"teams","teams"},{"autototem","autototem"},{"autoarmor","autoarmor"},
      {"targethud","targethud"},{"armorstatus","armorstatus"},{"totemcounter","totemcounter"},
      {"entityinspector","entityinspector"},{"lowhealthalert","lowhealthalert"},
      {"breakcounter","breakcounter"},{"killcounter","killcounter"},
      {"damagetracker","damagetracker"},{"damageindicator","damageindicator"},{"tnttimer","tnttimer"},{"deathcounter","deathcounter"},
      {"damagetaken","damagetaken"},{"inventoryhud","inventoryhud"},
      {"blockinspector","blockinspector"},{"playercounter","playercounter"},
      {"combocounter","combocounter"},{"targetstreak","targetstreak"},
      {"hitrhythm","hitrhythm"},
      {"dpsmeter","dpsmeter"},{"combatlog","combatlog"},
      {"immortality","immortality"},{"damageboost","damageboost"},
      {"elytrafly","elytrafly"},{"fly","fly"},{"sprint","sprint"},{"longjump","longjump"},
      {"step","step"},{"spider","spider"},{"noslow","noslow"},{"freecam","freecam"},
      {"cameraclip","cameraclip"},{"esp","esp"},{"customcrosshair","customcrosshair"},
      {"hitcolor","hitcolor"},{"hitparticles","hitparticles"},{"nametags","nametags"},
      {"itemphysics","itemphysics"},{"viewmodel","viewmodel"},{"motionblur","motionblur"},
      {"fullbright","fullbright"},{"nofog","nofog"},{"fogcolor","fogcolor"},
      {"timechanger","timechanger"},{"weatherchanger","weatherchanger"},{"chunkborders","chunkborders"},
      {"lightoverlay","lightoverlay"},{"zoom","zoom"},{"freelook","freelook"},
      {"blockoutline","blockoutline"},{"breadcrumbs","breadcrumbs"},{"attackanimation","attackanimation"},
      {"autoeat","autoeat"},{"autotool","autotool"},{"autorespawn","autorespawn"},
      {"inventorymanager","inventorymanager"},{"antiafk","antiafk"},{"autoreconnect","autoreconnect"},
      {"chattranslator","chattranslator"},{"configmanager","configmanager"},{"modulemanager","modulemanager"},
      {"hud","hud"},{"healthhud","healthhud"},{"dimensionhud","dimensionhud"},
      {"positionhud","positionhud"},{"radar","radar"},{"compasshud","compass"},
      {"speedometer","speedometer"},{"sessiontimer","sessiontimer"},
      {"lootradar","lootradar"},{"entitycounter","entitycounter"}
    };
    for (String[] pair : pairs) IDS.put(pair[0], pair[1]);
    IDS.put("radar", "radar");
    IDS.put("elytra fly", "elytrafly");
    IDS.put("long jump", "longjump");
    IDS.put("noslow", "noslow");
    IDS.put("freecam", "freecam");
    IDS.put("camera clip", "cameraclip");
    IDS.put("custom crosshair", "customcrosshair");
    IDS.put("hit color", "hitcolor");
    IDS.put("hit particles", "hitparticles");
    IDS.put("nametags", "nametags");
    IDS.put("item physics", "itemphysics");
    IDS.put("view model", "viewmodel");
    IDS.put("motion blur", "motionblur");
    IDS.put("fullbright", "fullbright");
    IDS.put("no fog", "nofog");
    IDS.put("fog color", "fogcolor");
    IDS.put("time changer", "timechanger");
    IDS.put("weather changer", "weatherchanger");
    IDS.put("chunk borders", "chunkborders");
    IDS.put("light overlay", "lightoverlay");
    IDS.put("block outline", "blockoutline");
    IDS.put("attack animation", "attackanimation");
    IDS.put("auto eat", "autoeat");
    IDS.put("auto tool", "autotool");
    IDS.put("auto respawn", "autorespawn");
    IDS.put("inventory manager", "inventorymanager");
    IDS.put("antiafk", "antiafk");
    IDS.put("auto reconnect", "autoreconnect");
    IDS.put("chat translator", "chattranslator");
    IDS.put("config manager", "configmanager");
    IDS.put("module manager", "modulemanager");
    IDS.put("longjump", "longjump");
    IDS.put("spider", "spider");
    IDS.put("sprint", "sprint");
    IDS.put("step", "step");
    IDS.put("zoom", "zoom");
    IDS.put("freelook", "freelook");
    IDS.put("esp", "esp");
    IDS.put("auto totem","autototem"); IDS.put("auto armor","autoarmor");
    IDS.put("night vision","nightvision"); IDS.put("high jump","highjump");
    IDS.put("health esp","healthesp"); IDS.put("target hud","targethud");
    IDS.put("armor status","armorstatus"); IDS.put("totem counter","totemcounter");
    IDS.put("entity inspector","entityinspector"); IDS.put("low health alert","lowhealthalert");
    IDS.put("break counter","breakcounter"); IDS.put("kill counter","killcounter");
    IDS.put("damage tracker","damagetracker"); IDS.put("damage indicator","damageindicator"); IDS.put("tnt timer","tnttimer"); IDS.put("death counter","deathcounter");
    IDS.put("damage taken","damagetaken"); IDS.put("inventory hud","inventoryhud");
    IDS.put("block inspector","blockinspector"); IDS.put("player counter","playercounter");
    IDS.put("combo counter","combocounter"); IDS.put("target streak","targetstreak");
    IDS.put("hit rhythm","hitrhythm");
    IDS.put("damage boost","damageboost"); IDS.put("elytra target","elytratarget");
    IDS.put("crystal aura","crystalaura"); IDS.put("click tp","clicktp"); IDS.put("water breathing","waterbreathing");
    IDS.put("slow falling","slowfall"); IDS.put("compass hud","compass");
    IDS.put("session timer","sessiontimer"); IDS.put("loot radar","lootradar");
    IDS.put("entity counter","entitycounter");
    IDS.put("hud","hud"); IDS.put("health hud","healthhud");
    IDS.put("dimension hud","dimensionhud"); IDS.put("position hud","positionhud");
    IDS.put("speedometer","speedometer"); IDS.put("dps meter","dpsmeter");
    IDS.put("combat log","combatlog"); IDS.put("strength","strength");
    IDS.put("resistance","resistance"); IDS.put("radar","radar");
  }


  // Only modules with a real Behavior Pack handler may be enabled from the launcher.
  // Client-pending/native-render placeholders are intentionally excluded.
  private static final java.util.Set<String> SUPPORTED_IDS = new java.util.HashSet<>(java.util.Arrays.asList(
    "hud",
    "healthhud",
    "dimensionhud",
    "positionhud",
    "radar",
    "nightvision",
    "speed",
    "highjump",
    "strength",
    "resistance",
    "waterbreathing",
    "slowfall",
    "healthesp",
    "waypoints",
    "teams",
    "compass",
    "speedometer",
    "sessiontimer",
    "lootradar",
    "entitycounter",
    "elytratarget",
    "triggerbot",
    "crystalaura",
    "clicktp",
    "killaura",
    "autoarmor",
    "autototem",
    "targethud",
    "armorstatus",
    "totemcounter",
    "entityinspector",
    "lowhealthalert",
    "breakcounter",
    "killcounter",
    "damagetracker",
    "damageindicator",
    "tnttimer",
    "deathcounter",
    "damagetaken",
    "inventoryhud",
    "blockinspector",
    "playercounter",
    "combocounter",
    "targetstreak",
    "hitrhythm",
    "immortality",
    "damageboost",
    "dpsmeter",
    "combatlog",
    "elytrafly",
    "fly",
    "sprint",
    "longjump",
    "step",
    "spider",
    "noslow",
    "freecam",
    "esp",
    "hitcolor",
    "hitparticles",
    "nametags",
    "fullbright",
    "nofog",
    "fogcolor",
    "timechanger",
    "weatherchanger",
    "chunkborders",
    "lightoverlay",
    "zoom",
    "blockoutline",
    "breadcrumbs",
    "autoeat",
    "autotool",
    "autorespawn",
    "inventorymanager",
    "antiafk",
    "configmanager",
    "modulemanager"
  ));

  private BedrockCommandBridge() {}

  /** Copies a supported gameplay-pack setting command for the player to paste in world chat. */
  public static boolean copySetting(Context context, String module, String option, int value) {
    String id = null, key = null;
    int min = 1, max = 1, step = 1;
    String name = module == null ? "" : module.trim();
    String label = option == null ? "" : option.trim();
    if ("KillAura".equalsIgnoreCase(name) && "Радиус атаки".equals(label)) {
      id="killaura"; key="range"; min=2; max=6;
    } else if ("TriggerBot".equalsIgnoreCase(name)) {
      id="triggerbot";
      if ("Дистанция".equals(label)) { key="range"; min=3; max=6; }
      else if ("Задержка".equals(label)) { key="delay"; min=6; max=20; step=2; }
    } else if ("Speed".equalsIgnoreCase(name) && "Множитель скорости".equals(label)) {
      id="speed"; key="level"; min=1; max=3;
    } else if ("High Jump".equalsIgnoreCase(name) && "Высота прыжка".equals(label)) {
      id="highjump"; key="level"; min=1; max=3;
    } else if ("Elytra Target".equalsIgnoreCase(name) && "Дистанция".equals(label)) {
      id="elytratarget"; key="distance"; min=16; max=128; step=16;
    } else if ("Health ESP".equalsIgnoreCase(name) && "Дистанция отображения".equals(label)) {
      id="healthesp"; key="distance"; min=4; max=48; step=4;
    } else if ("DPS Meter".equalsIgnoreCase(name) && "Окно расчёта (сек)".equals(label)) {
      id="dpsmeter"; key="window"; min=3; max=10;
    } else if ("Combat Log".equalsIgnoreCase(name) && "Задержка уведомлений (сек)".equals(label)) {
      id="combatlog"; key="cooldown"; min=1; max=10;
    } else if ("Damage Indicator".equalsIgnoreCase(name) && "Время отображения (сек)".equals(label)) {
      id="damageindicator"; key="duration"; min=1; max=5;
    } else if ("TNT Timer".equalsIgnoreCase(name) && "Радиус отображения".equals(label)) {
      id="tnttimer"; key="distance"; min=8; max=48; step=8;
    }
    if (id == null || key == null) {
      Toast.makeText(context, "Этот параметр пока не связан с игровым пакетом.", Toast.LENGTH_LONG).show();
      return false;
    }
    int bounded = Math.max(min, Math.min(max, value));
    bounded = min + Math.round((bounded - min) / (float) step) * step;
    String command = "!cocos set " + id + " " + key + " " + bounded;
    ClipboardManager clipboard = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
    if (clipboard == null) {
      Toast.makeText(context, "Не удалось открыть буфер обмена.", Toast.LENGTH_LONG).show();
      return false;
    }
    clipboard.setPrimaryClip(ClipData.newPlainText("CoCoS Bedrock setting", command));
    Toast.makeText(context, "Настройка скопирована: " + command + ". Вставь её в чат мира Minecraft.", Toast.LENGTH_LONG).show();
    return true;
  }

  public static boolean supportsModule(String module) {
    String key = module == null ? "" : module.trim().toLowerCase(Locale.ROOT);
    String id = IDS.get(key);
    return id != null && SUPPORTED_IDS.contains(id);
  }

  public static boolean copyToggle(Context context, String module, boolean enabled) {
    String key = module == null ? "" : module.trim().toLowerCase(Locale.ROOT);
    String id = IDS.get(key);
    if (id == null) {
      Toast.makeText(context, module + ": нет совместимого модуля в Behavior Pack.", Toast.LENGTH_LONG).show();
      return false;
    }
    String command = "!cocos " + id + (enabled ? " on" : " off");
    ClipboardManager clipboard = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
    if (clipboard == null) {
      Toast.makeText(context, "Не удалось открыть буфер обмена.", Toast.LENGTH_LONG).show();
      return false;
    }
    clipboard.setPrimaryClip(ClipData.newPlainText("CoCoS Bedrock command", command));
    Toast.makeText(context, "Команда скопирована: " + command + ". Вставь её в чат мира Minecraft.", Toast.LENGTH_LONG).show();
    return true;
  }
}
