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
      {"highjump","highjump"},{"nightvision","nightvision"},{"fastbreak","fastbreak"},
      {"strength","strength"},{"resistance","resistance"},{"waterbreathing","waterbreathing"},
      {"slowfall","slowfall"},{"healthesp","healthesp"},{"waypoints","waypoints"},
      {"teams","teams"},{"autototem","autototem"},{"autoarmor","autoarmor"},
      {"targethud","targethud"},{"armorstatus","armorstatus"},{"totemcounter","totemcounter"},
      {"entityinspector","entityinspector"},{"lowhealthalert","lowhealthalert"},
      {"breakcounter","breakcounter"},{"killcounter","killcounter"},
      {"damagetracker","damagetracker"},{"deathcounter","deathcounter"},
      {"damagetaken","damagetaken"},{"inventoryhud","inventoryhud"},
      {"blockinspector","blockinspector"},{"playercounter","playercounter"},
      {"combocounter","combocounter"},{"targetstreak","targetstreak"},
      {"hitrhythm","hitrhythm"},{"targetlook","targetlook"},
      {"immortality","immortality"},{"damageboost","damageboost"},
      {"hud","hud"},{"healthhud","healthhud"},{"dimensionhud","dimensionhud"},
      {"positionhud","positionhud"},{"radar","radar"},{"compasshud","compass"},
      {"speedometer","speedometer"},{"sessiontimer","sessiontimer"},
      {"lootradar","lootradar"},{"entitycounter","entitycounter"}
    };
    for (String[] pair : pairs) IDS.put(pair[0], pair[1]);
    IDS.put("auto totem","autototem"); IDS.put("auto armor","autoarmor");
    IDS.put("night vision","nightvision"); IDS.put("high jump","highjump");
    IDS.put("health esp","healthesp"); IDS.put("target hud","targethud");
    IDS.put("armor status","armorstatus"); IDS.put("totem counter","totemcounter");
    IDS.put("entity inspector","entityinspector"); IDS.put("low health alert","lowhealthalert");
    IDS.put("break counter","breakcounter"); IDS.put("kill counter","killcounter");
    IDS.put("damage tracker","damagetracker"); IDS.put("death counter","deathcounter");
    IDS.put("damage taken","damagetaken"); IDS.put("inventory hud","inventoryhud");
    IDS.put("block inspector","blockinspector"); IDS.put("player counter","playercounter");
    IDS.put("combo counter","combocounter"); IDS.put("target streak","targetstreak");
    IDS.put("hit rhythm","hitrhythm"); IDS.put("target look","targetlook");
    IDS.put("damage boost","damageboost"); IDS.put("elytra target","elytratarget");
    IDS.put("crystal aura","crystalaura"); IDS.put("click tp","clicktp");
    IDS.put("fast break","fastbreak"); IDS.put("water breathing","waterbreathing");
    IDS.put("slow falling","slowfall"); IDS.put("compass hud","compass");
    IDS.put("session timer","sessiontimer"); IDS.put("loot radar","lootradar");
    IDS.put("entity counter","entitycounter");
  }

  private BedrockCommandBridge() {}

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
