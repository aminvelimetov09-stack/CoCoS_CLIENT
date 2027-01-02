package com.cocos.client;

import android.app.*;
import android.os.Bundle;
import android.content.*;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.view.*;
import android.view.inputmethod.InputMethodManager;
import android.provider.Settings;
import android.net.Uri;
import android.os.Build;
import android.widget.*;
import androidx.core.content.FileProvider;
import java.io.*;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;
import android.content.pm.ShortcutInfo;
import android.content.pm.ShortcutManager;
import android.graphics.drawable.Icon;
import java.util.*;

public class MainActivity extends Activity {
  int BG=Color.rgb(3,9,20), PANEL=Color.rgb(7,18,35), PANEL2=Color.rgb(10,27,49),
    CYAN=Color.rgb(0,190,255), BLUE=Color.rgb(0,105,255), TEXT=Color.rgb(230,245,255),
    MUTED=Color.rgb(130,164,190), LINE=Color.rgb(24,86,145);
  void applyTheme(){
    String theme=prefs==null?"cyan":prefs.getString("ui_theme","cyan");
    if("green".equals(theme)){
      BG=Color.rgb(3,18,12); PANEL=Color.rgb(7,38,24); PANEL2=Color.rgb(10,55,33);
      CYAN=Color.rgb(55,235,125); BLUE=Color.rgb(12,135,68); TEXT=Color.rgb(225,255,237);
      MUTED=Color.rgb(135,190,153); LINE=Color.rgb(25,125,72);
    } else if("lime".equals(theme)){
      BG=Color.rgb(9,20,4); PANEL=Color.rgb(18,39,9); PANEL2=Color.rgb(30,55,12); CYAN=Color.rgb(165,255,55); BLUE=Color.rgb(85,155,15); TEXT=Color.rgb(240,255,220); MUTED=Color.rgb(155,190,120); LINE=Color.rgb(95,155,35);
    } else if("transparent".equals(theme)){
      BG=Color.argb(155,3,9,20); PANEL=Color.argb(175,7,18,35); PANEL2=Color.argb(195,10,27,49); CYAN=Color.rgb(110,220,255); BLUE=Color.rgb(0,105,255); TEXT=Color.WHITE; MUTED=Color.rgb(185,210,230); LINE=Color.argb(180,60,145,205);
    } else if("white".equals(theme)){
      BG=Color.rgb(235,241,247); PANEL=Color.rgb(255,255,255); PANEL2=Color.rgb(226,234,242);
      CYAN=Color.rgb(20,105,170); BLUE=Color.rgb(30,125,205); TEXT=Color.rgb(24,37,51);
      MUTED=Color.rgb(91,108,125); LINE=Color.rgb(170,190,208);
    } else if("black".equals(theme)){
      BG=Color.rgb(0,0,0); PANEL=Color.rgb(15,15,15); PANEL2=Color.rgb(27,27,27);
      CYAN=Color.rgb(235,235,235); BLUE=Color.rgb(65,65,65); TEXT=Color.rgb(250,250,250);
      MUTED=Color.rgb(165,165,165); LINE=Color.rgb(75,75,75);
    } else if("rainbow".equals(theme)){
      BG=Color.rgb(16,8,28); PANEL=Color.rgb(28,15,43); PANEL2=Color.rgb(38,20,55);
      CYAN=Color.rgb(255,90,190); BLUE=Color.rgb(125,75,235); TEXT=Color.rgb(250,240,255);
      MUTED=Color.rgb(190,160,205); LINE=Color.rgb(80,55,125);
    } else {
      BG=Color.rgb(3,9,20); PANEL=Color.rgb(7,18,35); PANEL2=Color.rgb(10,27,49);
      CYAN=Color.rgb(0,190,255); BLUE=Color.rgb(0,105,255); TEXT=Color.rgb(230,245,255);
      MUTED=Color.rgb(130,164,190); LINE=Color.rgb(24,86,145);
    }
  }
  final String[] cats={"Combat","Movement","Render","Visuals","Player","World"};
  final String[][] names={
    {"KillAura","TriggerBot","AutoTotem","Teams","Target HUD","DPS Meter","Combat Log","Combo Counter","Target Streak","Hit Rhythm","Damage Tracker","Damage Taken","Kill Counter","Death Counter","Crystal Aura","Immortality","Damage Boost","Low Health Alert"},
    {"Elytra Target","Speed","High Jump","Click TP","Speedometer","Session Timer","Slow Falling","Water Breathing","Strength","Resistance","Elytra Fly","Fly","Sprint","Long Jump","Step","Spider","NoSlow"},
    {"HUD","Health HUD","Dimension HUD","Position HUD","Radar","Compass HUD","Health ESP","Waypoints","Loot Radar","Entity Counter","Night Vision","FreeCam","ESP"},
    {"Custom Crosshair","Hit Color","Damage Indicator","Hit Particles","NameTags","FullBright","No Fog","Fog Color","Time Changer","Weather Changer","Chunk Borders","Light Overlay","TNT Timer","Zoom","Block Outline","Breadcrumbs"},
    {"Auto Armor","Armor Status","Totem Counter","Inventory HUD","Entity Inspector","Auto Eat","Auto Tool","Auto Respawn","Inventory Manager"},
    {"Break Counter","Block Inspector","Player Counter","AntiAFK","Config Manager","Module Manager"}};
  int category=0;
  LinearLayout root;
  SharedPreferences prefs;
  private boolean awaitingOverlayPermission=false;
  private boolean launchAfterOverlay=false;
  private boolean waitingForOverlayReady=false;
  private boolean pendingNativeImportConfirmation=false;
  private static final String LEVI_LAUNCHER_PACKAGE="org.levimc.launcher";
  private final android.os.Handler overlayHandler=new android.os.Handler(android.os.Looper.getMainLooper());
  private final android.content.BroadcastReceiver overlayReadyReceiver=new android.content.BroadcastReceiver(){
    @Override public void onReceive(Context context,Intent intent){
      if(intent==null) return;
      String action=intent.getAction();
      if(!"com.cocos.client.OVERLAY_READY".equals(action) && !"com.cocos.client.OVERLAY_FAILED".equals(action)) return;
      finishOverlayLaunchWait();
      if("com.cocos.client.OVERLAY_READY".equals(action)) openMinecraftApp();
      else { Toast.makeText(MainActivity.this,"Меню не запустилось. Открываю Minecraft без плавающей кнопки.",Toast.LENGTH_LONG).show(); openMinecraftApp(); }
    }
  };
  private final Runnable overlayLaunchTimeout=()->{
    if(waitingForOverlayReady){finishOverlayLaunchWait();Toast.makeText(this,"Меню не подтвердило запуск. Открываю Minecraft без него.",Toast.LENGTH_LONG).show();openMinecraftApp();}
  };
  private void finishOverlayLaunchWait(){
    waitingForOverlayReady=false;overlayHandler.removeCallbacks(overlayLaunchTimeout);
    try{unregisterReceiver(overlayReadyReceiver);}catch(IllegalArgumentException ignored){}
  }
  private void startOverlayThenLaunchMinecraft(){
    if(waitingForOverlayReady) return;
    if(!Settings.canDrawOverlays(this)){Toast.makeText(this,"Сначала разреши отображение поверх приложений.",Toast.LENGTH_LONG).show();return;}
    IntentFilter filter=new IntentFilter();filter.addAction("com.cocos.client.OVERLAY_READY");filter.addAction("com.cocos.client.OVERLAY_FAILED");
    if(Build.VERSION.SDK_INT>=33) registerReceiver(overlayReadyReceiver,filter,Context.RECEIVER_NOT_EXPORTED); else registerReceiver(overlayReadyReceiver,filter);
    waitingForOverlayReady=true;
    try{Intent service=new Intent(this,ClientOverlayService.class);if(Build.VERSION.SDK_INT>=26) startForegroundService(service); else startService(service);overlayHandler.postDelayed(overlayLaunchTimeout,7000L);}
    catch(Exception error){finishOverlayLaunchWait();Toast.makeText(this,"Не удалось запустить меню: "+error.getMessage(),Toast.LENGTH_LONG).show();}
  }

  @Override protected void onResume(){
    super.onResume();
    if(awaitingOverlayPermission){
      awaitingOverlayPermission=false;
      if(Settings.canDrawOverlays(this)){
        Toast.makeText(this,"Разрешение отображения поверх приложений выдано.",Toast.LENGTH_SHORT).show();
        if(requireClientAccess()) {
          if(launchAfterOverlay) startOverlayThenLaunchMinecraft(); else startOverlayService();
        }
      } else {
        launchAfterOverlay=false;
        Toast.makeText(this,"Разрешение не выдано. Включи его для CoCoS_CLIENT в настройках Android.",Toast.LENGTH_LONG).show();
      }
    }
    if(pendingNativeImportConfirmation){
      pendingNativeImportConfirmation=false;
      new AlertDialog.Builder(this)
        .setTitle("CoCoS в LeviLauncher")
        .setMessage("Ты действительно импортировал CoCoS_CLIENT и включил его для нужной версии Minecraft? Это подтверждает только настройку импорта, но не работу кнопки и меню в игре.")
        .setNegativeButton("Нет",null)
        .setNeutralButton("Импортировать снова",(d,w)->installNativeModToLeviLauncher())
        .setPositiveButton("Да, готово",(d,w)->{
          prefs.edit().putBoolean("native_mod_imported",true).apply();
          Toast.makeText(this,"Настройка сохранена. Теперь нажми «Играть».",Toast.LENGTH_LONG).show();
        }).show();
    }
  }

  public void onCreate(Bundle b){
    super.onCreate(b);
    setRequestedOrientation(android.content.pm.ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE);
    getWindow().setStatusBarColor(BG); getWindow().setNavigationBarColor(BG);
    prefs=getSharedPreferences("cocos_settings",0);
    showHome();
    handleModuleShortcut(getIntent());
  }
  @Override protected void onNewIntent(Intent intent){
    super.onNewIntent(intent);
    setIntent(intent);
    handleModuleShortcut(intent);
  }
  void handleModuleShortcut(Intent intent){
    if(intent==null || !"com.cocos.client.ACTION_TOGGLE_MODULE".equals(intent.getAction())) return;
    String module=intent.getStringExtra("module_name");
    if(module==null || module.trim().isEmpty()) return;
    // Access keys are optional; shortcuts must remain usable without activation.
    boolean enabled=!prefs.getBoolean("module_"+module,false);
    boolean sent=BedrockCommandBridge.copyToggle(this,module,enabled);
    prefs.edit().putBoolean("module_"+module,(sent&&enabled)).apply();
    showHome();
    if(!sent) Toast.makeText(this,"Этот пункт пока не связан с игровым пакетом.",Toast.LENGTH_LONG).show();
    intent.setAction(null);
  }
  void createModuleShortcut(String module){
    if(Build.VERSION.SDK_INT<26){
      Toast.makeText(this,"Ярлыки функций требуют Android 8.0 или новее.",Toast.LENGTH_LONG).show();
      return;
    }
    ShortcutManager manager=getSystemService(ShortcutManager.class);
    if(manager==null || !manager.isRequestPinShortcutSupported()){
      Toast.makeText(this,"Этот лаунчер рабочего стола не поддерживает закрепление ярлыков.",Toast.LENGTH_LONG).show();
      return;
    }
    Intent launch=new Intent(this,ShortcutActionActivity.class);
    launch.setAction("com.cocos.client.ACTION_TOGGLE_MODULE");
    launch.putExtra("module_name",module);
    launch.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
    ShortcutInfo shortcut=new ShortcutInfo.Builder(this,"module_"+module.replaceAll("[^A-Za-z0-9_]","_"))
      .setShortLabel(module.length()>10?module.substring(0,10):module)
      .setLongLabel("Кубик "+module+" — включить / выключить")
      .setIcon(Icon.createWithBitmap(createModuleIcon(module)))
      .setIntent(launch).build();
    manager.requestPinShortcut(shortcut,null);
    Toast.makeText(this,"Запрос на создание ярлыка отправлен.",Toast.LENGTH_LONG).show();
  }
  Bitmap createModuleIcon(String module){
    int size=192; Bitmap bitmap=Bitmap.createBitmap(size,size,Bitmap.Config.ARGB_8888); Canvas canvas=new Canvas(bitmap);
    Paint p=new Paint(3); p.setColor(Color.rgb(5,18,35)); canvas.drawRoundRect(8,8,184,184,30,30,p);
    p.setStyle(Paint.Style.STROKE); p.setStrokeWidth(7); p.setColor(CYAN); canvas.drawRoundRect(8,8,184,184,30,30,p);
    p.setStyle(Paint.Style.FILL); p.setColor(CYAN);
    Path cube=new Path(); cube.moveTo(96,28); cube.lineTo(151,58); cube.lineTo(96,88); cube.lineTo(41,58); cube.close(); canvas.drawPath(cube,p);
    p.setColor(Color.rgb(0,105,170)); Path left=new Path(); left.moveTo(41,58); left.lineTo(96,88); left.lineTo(96,151); left.lineTo(41,119); left.close(); canvas.drawPath(left,p);
    p.setColor(Color.rgb(0,145,220)); Path right=new Path(); right.moveTo(96,88); right.lineTo(151,58); right.lineTo(151,119); right.lineTo(96,151); right.close(); canvas.drawPath(right,p);
    p.setColor(Color.WHITE); p.setTextAlign(Paint.Align.CENTER); p.setTypeface(Typeface.create("sans-serif",Typeface.BOLD));
    String label=module.length()>9?module.substring(0,9):module; p.setTextSize(label.length()>7?18:22); canvas.drawText(label,96,177,p);
    return bitmap;
  }
  int dp(float value){return (int)(value*getResources().getDisplayMetrics().density+0.5f);}
  GradientDrawable shape(int color,int stroke){
    GradientDrawable d=new GradientDrawable(); d.setColor(color); d.setCornerRadius(14);
    if(stroke!=0)d.setStroke(1,stroke); return d;
  }
  TextView text(String s,int size,int color){
    TextView t=new TextView(this); t.setText(s); t.setTextSize(size); t.setTextColor(color);
    t.setGravity(Gravity.CENTER_VERTICAL); return t;
  }
  LinearLayout column(){LinearLayout l=new LinearLayout(this);l.setOrientation(1);return l;}
  LinearLayout row(){LinearLayout l=new LinearLayout(this);l.setOrientation(0);l.setGravity(Gravity.CENTER_VERTICAL);return l;}
  void page(String subtitle){
    applyTheme();
    getWindow().setStatusBarColor(BG); getWindow().setNavigationBarColor(BG);
    root=column(); root.setPadding(12,9,12,9); root.setBackgroundColor(BG); setContentView(root);
    LinearLayout header=row(); header.setPadding(12,0,12,0); header.setBackground(shape(PANEL,LINE));
    TextView logo=text("♛  CoCoS_CLIENT",25,CYAN); logo.setTypeface(null,Typeface.BOLD);
    header.addView(logo,new LinearLayout.LayoutParams(0,54,1));
    header.addView(text(subtitle+"     •     v"+BuildConfig.VERSION_NAME,12,MUTED));
    root.addView(header,new LinearLayout.LayoutParams(-1,56));
  }
  TextView button(String label, boolean primary){
    TextView b=text(label,15,primary?Color.WHITE:TEXT); b.setGravity(Gravity.CENTER);
    b.setTypeface(null,Typeface.BOLD); b.setBackground(shape(primary?BLUE:PANEL2,primary?CYAN:LINE));
    return b;
  }
  String minecraftVersion(){
    try {
      android.content.pm.PackageInfo info=getPackageManager().getPackageInfo("com.mojang.minecraftpe",0);
      String v=info.versionName;
      if(v==null || v.trim().isEmpty()) v="версия не указана";
      return v;
    } catch(Exception e) { return null; }
  }
  String compatibilityText(){
    String v=minecraftVersion();
    if(v==null) return "Minecraft не установлен";
    java.util.regex.Matcher m=java.util.regex.Pattern.compile("(?:^|[^0-9])1\\.21\\.80(?:[^0-9]|$)").matcher(v);
    if(m.find()) return "Minecraft "+v+" • версия 1.21.80 обнаружена, проверка в игре не выполнена";
    return "Minecraft "+v+" • целевая версия Bedrock 1.21.80; совместимость не подтверждена";
  }
  GradientDrawable homeGradient(int from,int to,int stroke){
    GradientDrawable d=new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,new int[]{from,to});
    d.setCornerRadius(14); if(stroke!=0)d.setStroke(1,stroke); return d;
  }
  LinearLayout homePanel(){
    LinearLayout p=column(); p.setPadding(12,8,12,8);
    p.setBackground(shape(PANEL,LINE)); return p;
  }
  TextView homeLabel(String value,int size,int color,boolean bold){
    TextView t=text(value,size,color); if(bold)t.setTypeface(null,Typeface.BOLD); return t;
  }
  void homeButton(LinearLayout parent,String label,boolean primary,int height,Runnable action){
    TextView b=button(label,primary);
    if(primary)b.setBackground(homeGradient(BLUE,CYAN,LINE));
    LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,height);lp.setMargins(0,4,0,4);
    parent.addView(b,lp); b.setClickable(true); b.setFocusable(true); b.setOnClickListener(v->action.run());
  }
  void homeKeyStatus(LinearLayout panel){
    boolean active=hasClientAccess(); long expires=prefs.getLong("key_expires_at",0L);
    panel.addView(homeLabel("⬟  Статус ключа",15,TEXT,true));
    panel.addView(homeLabel(active?"✓  Ключ активирован!":"Ключ не активирован",19,active?Color.rgb(40,225,155):MUTED,true));
    String duration=active?(expires==0?"∞  Бессрочный":new java.text.SimpleDateFormat("dd.MM.yyyy",java.util.Locale.getDefault()).format(new Date(expires))):"—";
    panel.addView(homeLabel("Срок действия:  "+duration,12,MUTED,false));
  }
  void showHome(){
    if(getResources().getDisplayMetrics().widthPixels / getResources().getDisplayMetrics().density < 600f){ showHomePhoneLayout(); return; }
    applyTheme();
    getWindow().setStatusBarColor(BG);getWindow().setNavigationBarColor(BG);
    final float d=getResources().getDisplayMetrics().density;
    root=column();root.setPadding(dp(3),dp(2),dp(3),dp(2));
    GradientDrawable frame=new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,new int[]{Color.rgb(4,13,31),BG,Color.rgb(2,8,19)});
    frame.setCornerRadius(20*d);frame.setStroke(Math.max(1,(int)(1.4f*d)),Color.rgb(30,105,190));
    root.setBackground(frame);root.setElevation(8*d);setContentView(root);
    android.widget.ScrollView scroll=new android.widget.ScrollView(this);scroll.setFillViewport(true);scroll.setVerticalScrollBarEnabled(true);
    LinearLayout shell=column();shell.setPadding(dp(3),dp(1),dp(3),dp(1));
    // Phone-first layout: stack sections vertically to avoid horizontal clipping.
    shell.setMinimumWidth(0);
    scroll.addView(shell,new android.widget.FrameLayout.LayoutParams(-1,-1));
    // Header: exact hierarchy from the supplied launcher reference.
    LinearLayout header=row();header.setPadding(dp(7),0,dp(5),0);
    ImageView crown=new ImageView(this);crown.setImageResource(R.drawable.cocos_app_icon);
    crown.setScaleType(ImageView.ScaleType.FIT_CENTER);
    crown.setElevation(7*d);
    header.addView(crown,new LinearLayout.LayoutParams(dp(44),dp(44)));
    LinearLayout heading=column();heading.setGravity(Gravity.CENTER_VERTICAL);heading.setPadding(dp(7),0,0,0);
    TextView brand=homeLabel("CoCoS_CLIENT",20,TEXT,true);
    android.text.SpannableString brandSpan=new android.text.SpannableString("CoCoS_CLIENT");
    brandSpan.setSpan(new android.text.style.ForegroundColorSpan(CYAN),6,12,android.text.Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
    brand.setText(brandSpan);brand.getPaint().setShadowLayer(8,0,0,Color.rgb(0,90,220));
    heading.addView(brand);
    heading.addView(homeLabel("Minecraft Bedrock",9,MUTED,false));
    header.addView(heading,new LinearLayout.LayoutParams(0,-2,1));
    TextView minimize=homeLabel("—",23,MUTED,true);minimize.setGravity(Gravity.CENTER);
    TextView close=homeLabel("×",25,TEXT,true);close.setGravity(Gravity.CENTER);
    header.addView(minimize,new LinearLayout.LayoutParams(dp(28),dp(32)));
    header.addView(close,new LinearLayout.LayoutParams(dp(38),dp(42)));
    minimize.setOnClickListener(v->{moveTaskToBack(true);});
    close.setOnClickListener(v->new AlertDialog.Builder(this).setTitle("CoCoS_CLIENT").setMessage("Закрыть лаунчер?").setNegativeButton("Отмена",null).setPositiveButton("Закрыть",(a,b)->finish()).show());
    // Match the reference composition: header belongs only to the left/centre area;
    // the right key column starts at the very top instead of being pushed down.
    LinearLayout leftMain=column();
    leftMain.addView(header,new LinearLayout.LayoutParams(-1,dp(48)));
    View topLine=new View(this);topLine.setBackgroundColor(Color.rgb(18,75,145));leftMain.addView(topLine,new LinearLayout.LayoutParams(-1,1));
    LinearLayout workspace=column();workspace.setGravity(Gravity.TOP);
    LinearLayout body=row();body.setGravity(Gravity.TOP);
    // Left navigation column.
    LinearLayout nav=column();nav.setPadding(dp(5),dp(3),dp(5),dp(3));nav.setBackground(homeGradient(Color.rgb(7,17,34),Color.rgb(4,12,25),LINE));nav.setElevation(5*d);
    String[] navLabels={"⌂   Главная","♧   Соединить\n      с Minecraft","⚿   Ключ доступа","⚙   Настройки","ⓘ   О нас"};
    Runnable[] navActions={()->showHome(),()->showQuickSetup(),()->showKeys(),()->showSettingsHome(),()->showAbout()};
    for(int i=0;i<navLabels.length;i++){
      TextView b=homeLabel(navLabels[i],14,i==0?Color.WHITE:MUTED,true);b.setGravity(Gravity.CENTER_VERTICAL);b.setPadding(dp(12),0,dp(6),0);
      b.setBackground(i==0?homeGradient(Color.rgb(0,111,255),Color.rgb(0,52,155),Color.rgb(0,190,255)):shape(Color.TRANSPARENT,Color.rgb(25,48,78)));
      if(i==0)b.getPaint().setShadowLayer(9,0,0,Color.rgb(0,110,255));
      LinearLayout.LayoutParams bp=new LinearLayout.LayoutParams(-1,dp(i==1?39:34));bp.setMargins(0,dp(2),0,dp(3));nav.addView(b,bp);
      final int ix=i;b.setOnClickListener(v->navActions[ix].run());
    }
    View navSpace=new View(this);nav.addView(navSpace,new LinearLayout.LayoutParams(dp(1),0,1));
    LinearLayout miniBrand=column();miniBrand.setGravity(Gravity.CENTER);miniBrand.setPadding(dp(4),dp(6),dp(4),dp(5));
    GradientDrawable miniBg=homeGradient(Color.rgb(5,17,38),Color.rgb(2,10,24),Color.rgb(28,105,190));miniBg.setCornerRadius(14*d);
    miniBrand.setBackground(miniBg);miniBrand.setElevation(5*d);
    TextView miniCrown=homeLabel("♛",27,CYAN,true);miniCrown.getPaint().setShadowLayer(12,0,0,BLUE);miniBrand.addView(miniCrown);
    miniBrand.addView(homeLabel("CoCoS_CLIENT",13,TEXT,true));
    miniBrand.addView(homeLabel("Играйте с комфортом\nи побеждайте!",10,MUTED,false));
    nav.addView(miniBrand,new LinearLayout.LayoutParams(-1,dp(66)));
    LinearLayout.LayoutParams np=new LinearLayout.LayoutParams(0,-1,1.05f);np.setMargins(0,dp(5),dp(6),dp(4));body.addView(nav,np);
    // Main centre: welcome banner, key status, play and quick actions.
    LinearLayout center=column();center.setPadding(0,dp(1),0,dp(1));
    LinearLayout welcome=homePanel();welcome.setPadding(dp(9),dp(4),dp(7),dp(3));welcome.setBackground(homeGradient(Color.rgb(8,22,48),Color.rgb(3,12,29),Color.rgb(25,82,150)));welcome.setElevation(7*d);
    LinearLayout welcomeRow=row();
    LinearLayout welcomeText=column();welcomeText.setGravity(Gravity.CENTER_VERTICAL);
    TextView welcomeTitle=homeLabel("Добро пожаловать\nв CoCoS_CLIENT!",16,TEXT,true);welcomeTitle.getPaint().setShadowLayer(5,0,0,Color.rgb(0,80,170));welcomeText.addView(welcomeTitle);
    welcomeText.addView(homeLabel("Minecraft Bedrock",9,MUTED,false));
    welcomeRow.addView(welcomeText,new LinearLayout.LayoutParams(0,-1,1));
    View grass=new View(this){
      final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);
      void face(Canvas c,int color,float... xy){p.setColor(color);p.setStyle(Paint.Style.FILL);Path path=new Path();path.moveTo(xy[0],xy[1]);for(int k=2;k<xy.length;k+=2)path.lineTo(xy[k],xy[k+1]);path.close();c.drawPath(path,p);}
      @Override protected void onDraw(Canvas c){
        super.onDraw(c);float w=getWidth(),h=getHeight(),u=Math.min(w*.48f,h*.48f);
        float x=(w-u*1.45f)/2f,y=(h-u*1.35f)/2f;
        c.save();c.translate(x,y);
        p.setShadowLayer(12*d,0,0,Color.rgb(0,100,255));
        // Pixel-textured Minecraft-style grass block: top turf, thin grass rim and dirt sides.
        face(c,0xFF63C847,0,u*.25f,u*.95f,0,u*1.55f,u*.32f,u*.60f,u*.60f);
        p.clearShadowLayer();
        face(c,0xFF347A32,0,u*.25f,u*.60f,u*.60f,u*.60f,u*1.55f,0,u*.95f);
        face(c,0xFF6D482F,0,u*.25f,u*.60f,u*.60f,u*.60f,u*1.55f,0,u*1.18f);
        face(c,0xFF895638,u*.60f,u*.60f,u*1.55f,u*.32f,u*1.55f,u*1.08f,u*.60f,u*1.35f);
        // Mottled square pixels on the top face.
        int[] turf={0xFF4EAD37,0xFF70D34B,0xFF5DBB3D,0xFF3F9630,0xFF83D957};
        for(int yy=0;yy<7;yy++)for(int xx=0;xx<7;xx++){
          p.setColor(turf[(xx*7+yy*3+xx*yy)%turf.length]);
          float px=xx*u*.085f, py=yy*u*.045f;
          c.drawRect(px,py,px+u*.083f,py+u*.043f,p);
        }
        // Dirt pixels on both visible sides.
        int[] dirt={0xFF583923,0xFF9A6946,0xFF75482D,0xFF684129,0xFFAA7951};
        for(int yy=0;yy<5;yy++)for(int xx=0;xx<4;xx++){
          p.setColor(dirt[(xx*3+yy*2+xx*yy)%dirt.length]);
          float px=xx*u*.145f, py=u*.66f+yy*u*.105f;
          c.drawRect(px,py,px+u*.13f,py+u*.095f,p);
          p.setColor(dirt[(xx*2+yy*3+1)%dirt.length]);
          float rx=u*.62f+xx*u*.145f;
          c.drawRect(rx,py,rx+u*.13f,py+u*.095f,p);
        }
        c.restore();
      }
    };
    welcomeRow.addView(grass,new LinearLayout.LayoutParams(dp(62),-1));
    welcome.addView(welcomeRow,new LinearLayout.LayoutParams(-1,-1));
    LinearLayout.LayoutParams wp=new LinearLayout.LayoutParams(-1,dp(82));wp.setMargins(0,0,0,dp(6));center.addView(welcome,wp);
    LinearLayout status=homePanel();status.setPadding(dp(13),dp(7),dp(12),dp(6));status.setBackground(homeGradient(Color.rgb(7,22,42),Color.rgb(4,13,27),Color.rgb(25,75,135)));status.setElevation(5*d);
    status.addView(homeLabel("⬟  Статус ключа",14,TEXT,true));
    LinearLayout statusRow=row();
    boolean active=hasClientAccess();long expires=prefs.getLong("key_expires_at",0L);
    TextView check=homeLabel(active?"✓":"○",42,active?Color.rgb(35,245,185):MUTED,true);check.setGravity(Gravity.CENTER);if(active)check.getPaint().setShadowLayer(13,0,0,Color.rgb(0,255,185));
    statusRow.addView(check,new LinearLayout.LayoutParams(dp(48),-1));
    LinearLayout statusText=column();statusText.setGravity(Gravity.CENTER_VERTICAL);
    statusText.addView(homeLabel(active?"Ключ активирован!":"Ключ не активирован",14,active?Color.rgb(20,235,155):MUTED,true));
    String duration=active?(expires==0?"∞  Бессрочный":new java.text.SimpleDateFormat("dd.MM.yyyy",java.util.Locale.getDefault()).format(new Date(expires))):"—";
    statusText.addView(homeLabel("Срок действия:  "+duration,12,TEXT,false));
    statusRow.addView(statusText,new LinearLayout.LayoutParams(0,-1,1));status.addView(statusRow,new LinearLayout.LayoutParams(-1,0,1));
    LinearLayout.LayoutParams kp=new LinearLayout.LayoutParams(-1,dp(64));kp.setMargins(0,0,0,dp(6));center.addView(status,kp);
    TextView play=button("▶     ИГРАТЬ",true);play.setTextSize(19);play.setBackground(homeGradient(Color.rgb(0,135,255),Color.rgb(0,75,220),Color.rgb(0,195,255)));play.setElevation(12*d);play.getPaint().setShadowLayer(9,0,0,Color.rgb(0,105,255));
    LinearLayout.LayoutParams playp=new LinearLayout.LayoutParams(-1,dp(38));playp.setMargins(dp(10),dp(4),dp(10),dp(7));center.addView(play,playp);
    play.setOnClickListener(v->launchMinecraftWithClient());
    LinearLayout shortcuts=row();String[] labels={"◉\nТемы","☷\nНастройки\nинтерфейса","ϟ\nДоп. функции","♛\nО проекте"};
    Runnable[] actions={()->showSettingsHome(),()->showSettingsHome(),()->showMenu(),()->showAbout()};
    for(int i=0;i<labels.length;i++){
      TextView b=button(labels[i],false);b.setTextSize(11);b.setBackground(homeGradient(Color.rgb(8,20,39),Color.rgb(5,13,28),Color.rgb(30,65,108)));
      b.setElevation(3*d);LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(0,dp(45),1);p.setMargins(dp(3),dp(1),dp(3),0);shortcuts.addView(b,p);
      final int ix=i;b.setOnClickListener(v->actions[ix].run());
    }
    center.addView(shortcuts);
    LinearLayout.LayoutParams cp=new LinearLayout.LayoutParams(0,-1,2.35f);cp.setMargins(0,dp(5),dp(6),dp(4));body.addView(center,cp);
    leftMain.addView(body,new LinearLayout.LayoutParams(-1,dp(310)));
    LinearLayout.LayoutParams leftMainParams=new LinearLayout.LayoutParams(-1,-2);
    leftMainParams.setMargins(0,0,0,dp(8));workspace.addView(leftMain,leftMainParams);
    // Right rail: activation, key instructions, support.
    LinearLayout right=column();right.setPadding(0,dp(1),0,dp(1));
    LinearLayout activation=homePanel();activation.setPadding(dp(12),dp(8),dp(12),dp(8));activation.setBackground(homeGradient(Color.rgb(8,19,38),Color.rgb(4,12,26),Color.rgb(28,72,125)));activation.setElevation(5*d);
    activation.addView(homeLabel("⚿  Активация ключа",15,TEXT,true));
    EditText input=new EditText(this);input.setSingleLine(true);input.setTextColor(TEXT);input.setHintTextColor(MUTED);input.setTextSize(13);input.setHint("▤   Введите ключ...");input.setPadding(dp(10),0,dp(10),0);input.setBackground(shape(PANEL2,LINE));
    LinearLayout.LayoutParams inp=new LinearLayout.LayoutParams(-1,dp(39));inp.setMargins(0,dp(7),0,dp(5));activation.addView(input,inp);
    TextView activate=button("✓  Активировать",true);activate.setBackground(homeGradient(Color.rgb(0,132,255),Color.rgb(0,65,205),Color.rgb(0,185,255)));activate.setElevation(7*d);
    activation.addView(activate,new LinearLayout.LayoutParams(-1,dp(39)));
    activate.setOnClickListener(v->{String key=input.getText().toString().trim();if(key.isEmpty()){input.setError("Введите ключ");return;}activate.setEnabled(false);activate.setText("Проверяем…");KeyActivationClient.activate(this,key,(ok,message,expiresAt)->runOnUiThread(()->{activate.setEnabled(true);if(ok){prefs.edit().putBoolean("key_verified",true).putLong("key_expires_at",expiresAt).apply();showHome();}else{activate.setText("✓  Активировать");Toast.makeText(this,message,Toast.LENGTH_LONG).show();}}));});
    right.addView(activation,new LinearLayout.LayoutParams(-1,dp(112)));
    LinearLayout help=homePanel();help.setPadding(dp(12),dp(8),dp(10),dp(6));help.setBackground(homeGradient(Color.rgb(7,18,36),Color.rgb(4,12,25),Color.rgb(24,68,120)));help.setElevation(4*d);
    help.addView(homeLabel("●  Как получить ключ?",14,TEXT,true));
    help.addView(homeLabel("①  Приобрести ключ у владельца\n     проекта",11,MUTED,false));
    help.addView(homeLabel("②  Ввести ключ в поле выше",11,MUTED,false));
    help.addView(homeLabel("③  Нажать «Активировать»",11,MUTED,false));
    LinearLayout.LayoutParams hp=new LinearLayout.LayoutParams(-1,dp(118));hp.setMargins(0,dp(6),0,dp(6));right.addView(help,hp);
    LinearLayout support=homePanel();support.setPadding(dp(12),dp(7),dp(10),dp(5));support.setBackground(homeGradient(Color.rgb(7,18,36),Color.rgb(4,12,25),Color.rgb(24,68,120)));
    support.addView(homeLabel("ϟ  Остались вопросы?",14,TEXT,true));
    support.addView(homeLabel("Обратитесь к владельцу проекта\nдля помощи.",11,MUTED,false));
    right.addView(support,new LinearLayout.LayoutParams(-1,dp(56)));
    LinearLayout.LayoutParams rp=new LinearLayout.LayoutParams(-1,-2);
    rp.setMargins(0,dp(2),0,dp(12));workspace.addView(right,rp);
    shell.addView(workspace,new LinearLayout.LayoutParams(-1,-2));
    root.addView(scroll,new LinearLayout.LayoutParams(-1,-1));
  }
  // Pixel-art isometric grass block inspired by the vanilla Bedrock block proportions.
  View createGrassBlockView(){
    final float den=getResources().getDisplayMetrics().density;
    return new View(this){
      final Paint p=new Paint();
      void poly(Canvas c,int color,float... v){
        p.setColor(color);p.setStyle(Paint.Style.FILL);Path q=new Path();
        q.moveTo(v[0],v[1]);for(int i=2;i<v.length;i+=2)q.lineTo(v[i],v[i+1]);q.close();c.drawPath(q,p);
      }
      @Override protected void onDraw(Canvas c){
        super.onDraw(c);float w=getWidth(),h=getHeight(),u=Math.min(w/2.35f,h/1.95f);
        float ox=(w-2*u)/2f, oy=(h-1.72f*u)/2f;
        c.save();c.translate(ox,oy);
        p.setColor(0x55000000);p.setShadowLayer(den*5,0,den*3,0x99000000);
        poly(c,0xFF6B9E35, u,0, 2*u*.0f+2*u, u*.50f, u, u, 0,u*.50f);
        p.clearShadowLayer();
        // Front-left and front-right dirt faces, with crisp 16px-like texture.
        poly(c,0xFF765034,0,u*.50f,u,u, u,u*1.72f,0,u*1.22f);
        poly(c,0xFF8B603C,u,u,2*u,u*.50f,2*u,u*1.22f,u,u*1.72f);
        // Grass cap: diamond top and narrow grass rim.
        poly(c,0xFF4B9A2D,0,u*.50f,u,u,2*u,u*.50f,u,0);
        poly(c,0xFF347A25,0,u*.50f,u,u,u,u*1.10f,0,u*.60f);
        poly(c,0xFF286B22,u,u,2*u,u*.50f,2*u,u*.60f,u,u*1.10f);
        int[] greens={0xFF55A936,0xFF68B83E,0xFF438D2C,0xFF79C64B,0xFF367F28};
        int[] browns={0xFF5D3D29,0xFF986943,0xFF7C5133,0xFFAA784B,0xFF69452D};
        // Small square pixels clipped to the diamond's two visible planes.
        for(int y=0;y<8;y++)for(int x=0;x<8;x++){
          float px=x*u/8f, py=y*u/16f;
          p.setColor(greens[(x*5+y*3+x*y)%greens.length]);
          c.drawRect(px,py,px+u/8f+0.5f,py+u/16f+0.5f,p);
          float lx=x*u/8f, ly=u*.62f+y*u*.075f;
          p.setColor(browns[(x*3+y*5)%browns.length]);
          c.drawRect(lx,ly,lx+u/8f+0.5f,ly+u*.075f+0.5f,p);
          float rx=u+lx, ry=u*.62f+y*u*.075f;
          p.setColor(browns[(x*7+y*2+1)%browns.length]);
          c.drawRect(rx,ry,rx+u/8f+0.5f,ry+u*.075f+0.5f,p);
        }
        // Dark outline keeps the cube readable at small launcher sizes.
        p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(Math.max(1,den));p.setColor(0xFF263D20);
        Path outline=new Path();outline.moveTo(0,u*.50f);outline.lineTo(u,0);outline.lineTo(2*u,u*.50f);outline.lineTo(2*u,u*1.22f);outline.lineTo(u,u*1.72f);outline.lineTo(0,u*1.22f);outline.close();c.drawPath(outline,p);
        c.restore();
      }
    };
  }
  // Responsive phone layout: never squeeze three desktop columns into a narrow display.
  void showHomePhoneLayout(){
    applyTheme();
    getWindow().setStatusBarColor(BG); getWindow().setNavigationBarColor(BG);
    root=column(); root.setPadding(dp(8),dp(6),dp(8),dp(6)); root.setBackgroundColor(BG); setContentView(root);
    ScrollView pageScroll=new ScrollView(this); pageScroll.setFillViewport(false); pageScroll.setVerticalScrollBarEnabled(true);
    LinearLayout page=column(); page.setPadding(dp(2),dp(2),dp(2),dp(12)); pageScroll.addView(page,new ScrollView.LayoutParams(-1,-2));
    LinearLayout header=row(); header.setPadding(dp(8),dp(4),dp(8),dp(4)); header.setBackground(shape(PANEL,LINE));
    ImageView logo=new ImageView(this); logo.setImageResource(R.drawable.cocos_app_icon); logo.setScaleType(ImageView.ScaleType.FIT_CENTER);
    header.addView(logo,new LinearLayout.LayoutParams(dp(38),dp(38)));
    LinearLayout brandBox=column(); brandBox.setGravity(Gravity.CENTER_VERTICAL); brandBox.setPadding(dp(8),0,0,0);
    brandBox.addView(homeLabel("CoCoS_CLIENT",18,TEXT,true)); brandBox.addView(homeLabel("Minecraft Bedrock",10,MUTED,false));
    header.addView(brandBox,new LinearLayout.LayoutParams(0,-2,1));
    TextView close=homeLabel("×",26,TEXT,true); close.setGravity(Gravity.CENTER);
    header.addView(close,new LinearLayout.LayoutParams(dp(36),dp(40)));
    close.setOnClickListener(v->new AlertDialog.Builder(this).setTitle("CoCoS_CLIENT").setMessage("Закрыть лаунчер?").setNegativeButton("Отмена",null).setPositiveButton("Закрыть",(a,b)->finish()).show());
    page.addView(header,new LinearLayout.LayoutParams(-1,dp(48)));
    String[] navNames={"Главная","Minecraft","Ключ","Настройки","О нас"};
    Runnable[] navDo={()->showHome(),()->showQuickSetup(),()->showKeys(),()->showSettingsHome(),()->showAbout()};
    for(int rowIndex=0;rowIndex<2;rowIndex++){
      LinearLayout navRow=row(); LinearLayout.LayoutParams nr=new LinearLayout.LayoutParams(-1,dp(36)); nr.setMargins(0,dp(5),0,0); page.addView(navRow,nr);
      int start=rowIndex==0?0:3, end=rowIndex==0?3:5;
      for(int i=start;i<end;i++){
        final int ix=i; TextView b=button(navNames[i],i==0); b.setTextSize(11);
        LinearLayout.LayoutParams bp=new LinearLayout.LayoutParams(0,-1,1); bp.setMargins(dp(2),0,dp(2),0); navRow.addView(b,bp);
        b.setOnClickListener(v->navDo[ix].run());
      }
    }
    LinearLayout welcome=homePanel(); welcome.setPadding(dp(12),dp(8),dp(12),dp(8));
    LinearLayout welcomeRow=row();
    LinearLayout welcomeText=column();welcomeText.setGravity(Gravity.CENTER_VERTICAL);
    welcomeText.addView(homeLabel("Добро пожаловать\\nв CoCoS_CLIENT!",15,TEXT,true));
    welcomeText.addView(homeLabel("Minecraft Bedrock",10,MUTED,false));
    welcomeRow.addView(welcomeText,new LinearLayout.LayoutParams(0,-1,1));
    welcomeRow.addView(createGrassBlockView(),new LinearLayout.LayoutParams(dp(58),dp(58)));
    welcome.addView(welcomeRow,new LinearLayout.LayoutParams(-1,dp(66)));
    LinearLayout.LayoutParams wp=new LinearLayout.LayoutParams(-1,dp(78)); wp.setMargins(0,dp(7),0,0); page.addView(welcome,wp);
    LinearLayout status=homePanel(); status.setPadding(dp(12),dp(7),dp(12),dp(7));
    status.addView(homeLabel("⬟  Статус ключа",13,TEXT,true));
    boolean active=hasClientAccess(); long expires=prefs.getLong("key_expires_at",0L);
    status.addView(homeLabel(active?"✓  Ключ активирован!":"○  Ключ не активирован",15,active?Color.rgb(40,225,155):MUTED,true));
    String duration=active?(expires==0?"∞  Бессрочный":new java.text.SimpleDateFormat("dd.MM.yyyy",java.util.Locale.getDefault()).format(new Date(expires))):"—";
    status.addView(homeLabel("Срок действия: "+duration,11,MUTED,false));
    LinearLayout.LayoutParams kp=new LinearLayout.LayoutParams(-1,dp(76)); kp.setMargins(0,dp(6),0,0); page.addView(status,kp);
    TextView play=button("▶   ИГРАТЬ",true); play.setTextSize(16);
    LinearLayout.LayoutParams pp=new LinearLayout.LayoutParams(-1,dp(42)); pp.setMargins(0,dp(6),0,0); page.addView(play,pp);
    play.setOnClickListener(v->launchMinecraftWithClient());
    LinearLayout quick=homePanel(); quick.setPadding(dp(8),dp(7),dp(8),dp(7));
    quick.addView(homeLabel("Быстрый доступ",13,CYAN,true));
    String[] quickLabels={"Темы","Интерфейс","Функции","О проекте"};
    Runnable[] quickActions={()->showSettingsHome(),()->showSettingsHome(),()->showMenu(),()->showAbout()};
    for(int r=0;r<2;r++){
      LinearLayout qr=row(); LinearLayout.LayoutParams qrp=new LinearLayout.LayoutParams(-1,dp(36)); qrp.setMargins(0,dp(4),0,0); quick.addView(qr,qrp);
      for(int c=0;c<2;c++){final int ix=r*2+c; TextView b=button(quickLabels[ix],false); b.setTextSize(11); LinearLayout.LayoutParams qbp=new LinearLayout.LayoutParams(0,-1,1); qbp.setMargins(dp(2),0,dp(2),0); qr.addView(b,qbp); b.setOnClickListener(v->quickActions[ix].run());}
    }
    LinearLayout.LayoutParams qp=new LinearLayout.LayoutParams(-1,-2); qp.setMargins(0,dp(6),0,0); page.addView(quick,qp);
    LinearLayout activation=homePanel(); activation.setPadding(dp(12),dp(9),dp(12),dp(9));
    activation.addView(homeLabel("⚿  Активация ключа",14,TEXT,true));
    EditText input=new EditText(this); input.setSingleLine(true); input.setTextColor(TEXT); input.setHintTextColor(MUTED); input.setTextSize(13); input.setHint("Введите ключ доступа"); input.setPadding(dp(10),0,dp(10),0); input.setBackground(shape(PANEL2,LINE));
    LinearLayout.LayoutParams inp=new LinearLayout.LayoutParams(-1,dp(42)); inp.setMargins(0,dp(6),0,dp(6)); activation.addView(input,inp);
    TextView activate=button("✓  Активировать",true); activation.addView(activate,new LinearLayout.LayoutParams(-1,dp(40)));
    activate.setOnClickListener(v->{String key=input.getText().toString().trim(); if(key.isEmpty()){input.setError("Введите ключ");return;} activate.setEnabled(false);activate.setText("Проверяем…");KeyActivationClient.activate(this,key,(ok,message,expiresAt)->runOnUiThread(()->{activate.setEnabled(true);activate.setText("✓  Активировать");if(ok){prefs.edit().putBoolean("key_verified",true).putLong("key_expires_at",expiresAt).apply();showHome();}else Toast.makeText(this,message,Toast.LENGTH_LONG).show();}));});
    LinearLayout.LayoutParams ap=new LinearLayout.LayoutParams(-1,-2); ap.setMargins(0,dp(6),0,0); page.addView(activation,ap);
    LinearLayout help=homePanel(); help.setPadding(dp(12),dp(8),dp(12),dp(8));
    help.addView(homeLabel("●  Как получить ключ?",13,TEXT,true));
    help.addView(homeLabel("1. Получить ключ у владельца проекта.\n2. Ввести его в поле активации.\n3. Нажать «Активировать».",11,MUTED,false));
    LinearLayout.LayoutParams hp=new LinearLayout.LayoutParams(-1,-2); hp.setMargins(0,dp(6),0,0); page.addView(help,hp);
    LinearLayout support=homePanel(); support.setPadding(dp(12),dp(8),dp(12),dp(8));
    support.addView(homeLabel("ϟ  Поддержка",13,TEXT,true));
    support.addView(homeLabel("Если возникли вопросы, обратись к владельцу проекта.",11,MUTED,false));
    LinearLayout.LayoutParams sp=new LinearLayout.LayoutParams(-1,-2); sp.setMargins(0,dp(6),0,0); page.addView(support,sp);
    root.addView(pageScroll,new LinearLayout.LayoutParams(-1,-1));
  }
  void showAbout(){
    page("О нас");
    LinearLayout panel=homePanel();
    panel.addView(homeLabel("CoCoS_CLIENT",24,CYAN,true));
    panel.addView(homeLabel("Лучший клиент для Minecraft Bedrock",15,TEXT,false));
    homeButton(panel,"←  НАЗАД",false,48,()->showHome());
    root.addView(panel,new LinearLayout.LayoutParams(-1,-1));
  }
  void showQuickSetup(){
    page("MINECRAFT QUICK START");
    LinearLayout panel=column();panel.setPadding(16,14,16,14);panel.setBackground(shape(PANEL,LINE));
    panel.addView(text("▶  Быстрый запуск Minecraft",22,CYAN));
    panel.addView(text("CoCoS проверит установку Minecraft, запустит плавающую кнопку (если разрешение выдано) и откроет игру. VPN и сторонний лаунчер не требуются.",14,TEXT));
    panel.addView(text("Minecraft: "+(minecraftVersion()==null?"не установлен":minecraftVersion()),13,MUTED));
    TextView play=button("▶  PLAY — ЗАПУСТИТЬ MINECRAFT",true);
    LinearLayout.LayoutParams pp=new LinearLayout.LayoutParams(-1,50);pp.setMargins(0,16,0,8);panel.addView(play,pp);
    play.setOnClickListener(v->launchMinecraftWithClient());
    TextView permission=button("НАСТРОИТЬ ПЛАВАЮЩУЮ КНОПКУ",false);
    panel.addView(permission,new LinearLayout.LayoutParams(-1,44));
    permission.setOnClickListener(v->enableOverlay());
    panel.addView(text("Важно: плавающее меню отображается поверх игры. Оно не внедряет код в Minecraft и само по себе не включает игровые модификации.",12,MUTED));
    LinearLayout.LayoutParams pp2=new LinearLayout.LayoutParams(-1,0,1);pp2.setMargins(0,8,0,8);root.addView(panel,pp2);
    TextView back=button("←  НАЗАД",false);root.addView(back,new LinearLayout.LayoutParams(-1,44));back.setOnClickListener(v->showHome());
  }
  private boolean isLeviLauncherInstalled(){
    try{getPackageManager().getPackageInfo(LEVI_LAUNCHER_PACKAGE,0);return true;}
    catch(Exception ignored){return false;}
  }
  private void openExternal(String address){
    try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(address)));}
    catch(ActivityNotFoundException ignored){Toast.makeText(this,"Не найден браузер для открытия ссылки.",Toast.LENGTH_LONG).show();}
  }
  private void openLeviLauncher(){
    Intent intent=getPackageManager().getLaunchIntentForPackage(LEVI_LAUNCHER_PACKAGE);
    if(intent==null){showQuickSetup();return;}
    try{startActivity(intent);}
    catch(ActivityNotFoundException | SecurityException e){Toast.makeText(this,"Не удалось открыть LeviLauncher.",Toast.LENGTH_LONG).show();}
  }
  private void installNativeModToLeviLauncher(){
    if(!isLeviLauncherInstalled()){showQuickSetup();return;}
    if(packPreparing)return;
    packPreparing=true;
    Toast.makeText(this,"Подготавливаем нативный CoCoS-мод…",Toast.LENGTH_SHORT).show();
    new Thread(()->{
      try{
        File pack=new File(getCacheDir(),"CoCoS_CLIENT-native-arm64.levipack");
        try(InputStream in=getAssets().open("cocos_native/CoCoS_CLIENT-native-arm64.levipack");
            FileOutputStream out=new FileOutputStream(pack)){
          byte[] buffer=new byte[8192];int count;
          while((count=in.read(buffer))!=-1)out.write(buffer,0,count);
        }
        Uri uri=FileProvider.getUriForFile(this,getPackageName()+".fileprovider",pack);
        Intent intent=new Intent(Intent.ACTION_VIEW);
        intent.setDataAndType(uri,"application/zip");
        intent.setPackage(LEVI_LAUNCHER_PACKAGE);
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        runOnUiThread(()->{
          packPreparing=false;
          if(isFinishing()||isDestroyed())return;
          if(getPackageManager().resolveActivity(intent,0)==null){
            Toast.makeText(this,"LeviLauncher не принимает пакет импорта. Обнови LeviLauncher и попробуй снова.",Toast.LENGTH_LONG).show();
            return;
          }
          try{
            pendingNativeImportConfirmation=true;
            startActivity(intent);
          }catch(ActivityNotFoundException | SecurityException e){
            pendingNativeImportConfirmation=false;
            Toast.makeText(this,"Не удалось передать CoCoS-мод в LeviLauncher.",Toast.LENGTH_LONG).show();
          }
        });
      }catch(Exception e){
        runOnUiThread(()->{
          packPreparing=false;
          if(!isFinishing()&&!isDestroyed())
            Toast.makeText(this,"Нативный пакет ещё не встроен в эту сборку. Установи APK из последней сборки проекта.",Toast.LENGTH_LONG).show();
        });
      }
    }).start();
  }
  void addAssetToZip(ZipOutputStream zip,String assetPath,String entryName) throws IOException {
    zip.putNextEntry(new ZipEntry(entryName));
    try(InputStream in=getAssets().open(assetPath)){
      byte[] buffer=new byte[8192]; int read;
      while((read=in.read(buffer))!=-1) zip.write(buffer,0,read);
    }
    zip.closeEntry();
  }
  private boolean packPreparing = false;
  void installGameplayPack(){
    if(packPreparing) return;
    packPreparing=true;
    Toast.makeText(this,"Подготавливаем игровой пакет…",Toast.LENGTH_SHORT).show();
    new Thread(() -> {
      try {
        File pack=new File(getCacheDir(),"CoCoS_CLIENT-Complete-Pack.mcaddon");
        try(ZipOutputStream zip=new ZipOutputStream(new FileOutputStream(pack))){
          addAssetToZip(zip,"cocos_pack/manifest.json","CoCoS_CLIENT_BP/manifest.json");
          addAssetToZip(zip,"cocos_pack/scripts/main.js","CoCoS_CLIENT_BP/scripts/main.js");
          addAssetToZip(zip,"cocos_resource_pack/manifest.json","CoCoS_CLIENT_RP/manifest.json");
          addAssetToZip(zip,"cocos_resource_pack/fogs/nofog.json","CoCoS_CLIENT_RP/fogs/nofog.json");
          addAssetToZip(zip,"cocos_resource_pack/fogs/fog_cyan.json","CoCoS_CLIENT_RP/fogs/fog_cyan.json");
          addAssetToZip(zip,"cocos_resource_pack/fogs/fog_blue.json","CoCoS_CLIENT_RP/fogs/fog_blue.json");
          addAssetToZip(zip,"cocos_resource_pack/fogs/fog_green.json","CoCoS_CLIENT_RP/fogs/fog_green.json");
          addAssetToZip(zip,"cocos_resource_pack/fogs/fog_yellow.json","CoCoS_CLIENT_RP/fogs/fog_yellow.json");
          addAssetToZip(zip,"cocos_resource_pack/fogs/fog_red.json","CoCoS_CLIENT_RP/fogs/fog_red.json");
          addAssetToZip(zip,"cocos_resource_pack/fogs/fog_purple.json","CoCoS_CLIENT_RP/fogs/fog_purple.json");
        }
        Uri uri=FileProvider.getUriForFile(this,getPackageName()+".fileprovider",pack);
        Intent intent=new Intent(Intent.ACTION_VIEW);
        intent.setDataAndType(uri,"application/zip");
        intent.setPackage("com.mojang.minecraftpe");
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        runOnUiThread(() -> {
          packPreparing=false;
          if(isFinishing() || isDestroyed()) return;
          try {
            if(getPackageManager().resolveActivity(intent,0)==null){
              Toast.makeText(this,"Minecraft не принимает импорт автоматически. Проверь установку Bedrock.",Toast.LENGTH_LONG).show();
              return;
            }
            startActivity(intent);
          } catch(ActivityNotFoundException | SecurityException e){
            Toast.makeText(this,"Не удалось открыть Minecraft для импорта.",Toast.LENGTH_LONG).show();
          }
        });
      } catch(Exception e) {
        runOnUiThread(() -> {
          packPreparing=false;
          if(!isFinishing() && !isDestroyed())
            Toast.makeText(this,"Не удалось подготовить Gameplay Pack: "+e.getMessage(),Toast.LENGTH_LONG).show();
        });
      }
    }).start();
  }
  boolean hasClientAccess(){
    if(prefs==null || !prefs.getBoolean("key_verified",false)) return false;
    long expiresAt=prefs.getLong("key_expires_at",0L);
    if(expiresAt>0L && System.currentTimeMillis()/1000L>=expiresAt){
      prefs.edit().putBoolean("key_verified",false).remove("key_expires_at").apply();
      return false;
    }
    return true;
  }
  boolean requireClientAccess(){
    // Key activation is optional and never blocks launching or using the client.
    return true;
  }
  private void launchMinecraftWithClient(){
    launchAfterOverlay=false;
    if(minecraftVersion()==null){
      new AlertDialog.Builder(this).setTitle("Minecraft не найден")
        .setMessage("Установи Minecraft Bedrock на это устройство, затем снова нажми PLAY.")
        .setPositiveButton("Понятно",null).show();
      return;
    }
    if(!Settings.canDrawOverlays(this)){
      launchAfterOverlay=true;
      new AlertDialog.Builder(this).setTitle("Разрешение CoCoS")
        .setMessage("Чтобы плавающая кнопка CoCoS появилась поверх Minecraft, разреши отображение поверх других приложений. После возвращения игра запустится автоматически. Можно продолжить и без кнопки.")
        .setNegativeButton("Играть без кнопки",(d,w)->{launchAfterOverlay=false;openMinecraftApp();})
        .setPositiveButton("Разрешить",(d,w)->{
          awaitingOverlayPermission=true;
          try{startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+getPackageName())));}
          catch(Exception e){launchAfterOverlay=false;Toast.makeText(this,"Не удалось открыть настройки разрешений.",Toast.LENGTH_LONG).show();}
        }).show();
      return;
    }
    if(!requireClientAccess()) return;
    startOverlayThenLaunchMinecraft();
  }
  private void openMinecraftApp(){
    launchAfterOverlay=false;
    try{
      Intent game=getPackageManager().getLaunchIntentForPackage("com.mojang.minecraftpe");
      if(game==null){Toast.makeText(this,"Не удалось найти Minecraft. Проверь установку игры.",Toast.LENGTH_LONG).show();return;}
      game.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      startActivity(game);
    }catch(ActivityNotFoundException | SecurityException e){
      Toast.makeText(this,"Не удалось открыть Minecraft: "+e.getMessage(),Toast.LENGTH_LONG).show();
    }
  }
  void enableOverlay(){
    // Android overlay permission is a system-level grant. It can be requested
    // before key activation, but the overlay itself remains key-gated.
    if(!Settings.canDrawOverlays(this)){
      new AlertDialog.Builder(this)
        .setTitle("Разрешение для CoCoS_CLIENT")
        .setMessage("Чтобы плавающее меню отображалось поверх Minecraft, Android должен разрешить приложению показываться поверх других приложений. На следующем экране включи «Разрешить отображение поверх других приложений» для CoCoS_CLIENT.")
        .setNegativeButton("Отмена",(d,w)->{})
        .setPositiveButton("Продолжить",(d,w)->{
          awaitingOverlayPermission=true;
          Intent permission=new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+getPackageName()));
          startActivity(permission);
        }).show();
      return;
    }
    if(!requireClientAccess()) return;
    startOverlayService();
  }
  private void startOverlayService(){
    if(!Settings.canDrawOverlays(this)) return;
    Intent service=new Intent(this,ClientOverlayService.class);
    try {
      if(Build.VERSION.SDK_INT>=26) startForegroundService(service); else startService(service);
      Toast.makeText(this,"Плавающее меню запущено. Открой Minecraft.",Toast.LENGTH_LONG).show();
    } catch(Exception e) {
      Toast.makeText(this,"Не удалось запустить меню: "+e.getMessage(),Toast.LENGTH_LONG).show();
    }
  }
  void showKeys(){
    page("ACCESS KEY SYSTEM");
    LinearLayout panel=column(); panel.setPadding(18,14,18,14); panel.setBackground(shape(PANEL,LINE));
    panel.addView(text("🔒  CoCoS CLIENT — активация",23,CYAN));
    panel.addView(text("Ключ необязателен. CoCoS_CLIENT можно запускать и использовать без активации. Введи ключ только если хочешь привязать его к аккаунту проекта.",14,TEXT));
    EditText input=new EditText(this); input.setSingleLine(true); input.setTextColor(TEXT);
    input.setHintTextColor(MUTED); input.setHint("Введи ключ доступа"); input.setBackground(shape(PANEL2,LINE));
    LinearLayout.LayoutParams ip=new LinearLayout.LayoutParams(-1,52);ip.setMargins(0,16,0,10);panel.addView(input,ip);
    TextView activate=button("ПРОВЕРИТЬ КЛЮЧ",true);
    panel.addView(activate,new LinearLayout.LayoutParams(-1,48));
    TextView result=text("Подключение выполняется только к настроенному HTTPS-серверу. Без ответа сервера доступ не выдаётся.",12,MUTED);
    panel.addView(result);
    activate.setOnClickListener(v->{
      String entered=input.getText().toString().trim();
      if(entered.isEmpty()){
        result.setText("Введи ключ доступа.");
        return;
      }
      activate.setEnabled(false);
      activate.setText("ПРОВЕРЯЕМ...");
      result.setText("Отправляем запрос на сервер активации...");
      KeyActivationClient.activate(MainActivity.this,entered,(ok,message,expiresAt)->runOnUiThread(()->{
        activate.setEnabled(true);
        activate.setText("ПРОВЕРИТЬ КЛЮЧ");
        result.setText(message);
        if(ok){
          prefs.edit().putBoolean("key_verified",true).putLong("key_expires_at",expiresAt).apply();
          input.setText("");
          Toast.makeText(MainActivity.this,"Доступ подтверждён сервером.",Toast.LENGTH_LONG).show();
          showHome();
        } else {
          prefs.edit().putBoolean("key_verified",false).remove("key_expires_at").apply();
        }
      }));
    });
    panel.addView(text("Ключи используются только для дополнительной активации и не блокируют запуск Minecraft.",12,MUTED));
    LinearLayout.LayoutParams pp=new LinearLayout.LayoutParams(-1,0,1);pp.setMargins(0,10,0,10);root.addView(panel,pp);
    TextView back=button("←  НАЗАД",false);root.addView(back,new LinearLayout.LayoutParams(-1,44));back.setOnClickListener(v->showHome());
  }
  void showSettingsHome(){
    page("НАСТРОЙКИ");
    ScrollView settingsScroll=new ScrollView(this);
    settingsScroll.setFillViewport(false);
    settingsScroll.setVerticalScrollBarEnabled(true);
    LinearLayout content=column();
    content.setPadding(dp(2),dp(8),dp(2),dp(14));
    settingsScroll.addView(content,new ScrollView.LayoutParams(-1,-2));

    LinearLayout intro=homePanel();
    intro.setPadding(dp(14),dp(12),dp(14),dp(12));
    intro.setBackground(homeGradient(PANEL,PANEL2,LINE));
    intro.addView(homeLabel("Оформление CoCoS_CLIENT",19,CYAN,true));
    intro.addView(homeLabel("Настрой внешний вид лаунчера. Выбранная тема применяется сразу.",12,MUTED,false));
    LinearLayout.LayoutParams introLp=new LinearLayout.LayoutParams(-1,-2);
    introLp.setMargins(0,0,0,dp(9));
    content.addView(intro,introLp);

    LinearLayout themes=homePanel();
    themes.setPadding(dp(12),dp(11),dp(12),dp(12));
    themes.addView(homeLabel("ЦВЕТОВАЯ ТЕМА",12,CYAN,true));
    String[] themeIds={"cyan","black","white","transparent","green","lime","rainbow"};
    String[] themeLabels={"Синий","Чёрный","Белый","Прозрачный","Зелёный","Салатовый","Радужный"};
    int[] swatches={Color.rgb(0,160,255),Color.rgb(35,35,35),Color.rgb(235,241,247),Color.rgb(75,125,165),Color.rgb(30,175,85),Color.rgb(145,220,40),Color.rgb(205,65,190)};
    String currentTheme=prefs.getString("ui_theme","cyan");
    for(int rowIndex=0;rowIndex<4;rowIndex++){
      LinearLayout themeRow=row();
      LinearLayout.LayoutParams rowLp=new LinearLayout.LayoutParams(-1,dp(50));
      rowLp.setMargins(0,dp(6),0,0);
      themes.addView(themeRow,rowLp);
      for(int col=0;col<2;col++){
        final int index=rowIndex*2+col;
        if(index>=themeIds.length) break;
        final String id=themeIds[index];
        boolean selected=id.equals(currentTheme);
        LinearLayout tile=column();
        tile.setGravity(Gravity.CENTER_VERTICAL);
        tile.setPadding(dp(9),dp(4),dp(6),dp(4));
        tile.setBackground(shape(selected?PANEL2:PANEL,selected?CYAN:LINE));
        LinearLayout.LayoutParams tileLp=new LinearLayout.LayoutParams(0,-1,1);
        tileLp.setMargins(dp(2),0,dp(4),0);
        themeRow.addView(tile,tileLp);
        LinearLayout inner=row();
        TextView dot=text("●",21,swatches[index]);
        dot.setGravity(Gravity.CENTER);
        inner.addView(dot,new LinearLayout.LayoutParams(dp(28),-1));
        TextView label=homeLabel(themeLabels[index],12,TEXT,selected);
        inner.addView(label,new LinearLayout.LayoutParams(0,-1,1));
        if(selected){
          TextView check=homeLabel("✓",16,CYAN,true);
          check.setGravity(Gravity.CENTER);
          inner.addView(check,new LinearLayout.LayoutParams(dp(20),-1));
        }
        tile.addView(inner,new LinearLayout.LayoutParams(-1,-1));
        tile.setClickable(true);tile.setFocusable(true);
        tile.setOnClickListener(v->{
          prefs.edit().putString("ui_theme",id).apply();
          applyTheme();
          showSettingsHome();
        });
      }
    }
    LinearLayout.LayoutParams themeLp=new LinearLayout.LayoutParams(-1,-2);
    themeLp.setMargins(0,0,0,dp(9));
    content.addView(themes,themeLp);

    LinearLayout preview=homePanel();
    preview.setPadding(dp(12),dp(10),dp(12),dp(10));
    preview.addView(homeLabel("ПРЕДПРОСМОТР",12,CYAN,true));
    LinearLayout sample=column();
    sample.setPadding(dp(11),dp(9),dp(11),dp(9));
    sample.setBackground(homeGradient(PANEL2,BG,LINE));
    sample.addView(homeLabel("CoCoS_CLIENT",16,TEXT,true));
    sample.addView(homeLabel("Так будут выглядеть панели и акценты выбранной темы.",11,MUTED,false));
    LinearLayout.LayoutParams sampleLp=new LinearLayout.LayoutParams(-1,dp(62));
    sampleLp.setMargins(0,dp(7),0,0);
    preview.addView(sample,sampleLp);
    LinearLayout.LayoutParams previewLp=new LinearLayout.LayoutParams(-1,-2);
    previewLp.setMargins(0,0,0,dp(9));
    content.addView(preview,previewLp);

    LinearLayout game=homePanel();
    game.setPadding(dp(12),dp(10),dp(12),dp(10));
    game.addView(homeLabel("СОВМЕСТИМОСТЬ",12,CYAN,true));
    game.addView(homeLabel(compatibilityText(),13,TEXT,false));
    game.addView(homeLabel("Обнаружение версии не подтверждает работу всех игровых модулей.",11,MUTED,false));
    content.addView(game,new LinearLayout.LayoutParams(-1,-2));

    root.addView(settingsScroll,new LinearLayout.LayoutParams(-1,0,1));
    TextView back=button("←  НАЗАД",false);
    LinearLayout.LayoutParams backLp=new LinearLayout.LayoutParams(-1,dp(44));
    backLp.setMargins(0,dp(7),0,0);
    root.addView(back,backLp);
    back.setOnClickListener(v->showHome());
  }
  void showMenu(){
    if(!requireClientAccess()) return;
    page("CLIENT MENU");
    LinearLayout content=row(); content.setGravity(Gravity.TOP);
    LinearLayout nav=column();nav.setPadding(dp(5),dp(5),dp(5),dp(5));nav.setBackground(shape(PANEL,LINE));
    String[] symbols={"⚔","➤","◉","✦","♟","⚙"};
    for(int i=0;i<cats.length;i++){
      final int ix=i;TextView tab=button(symbols[i]+"  "+cats[i]+"  ›",category==i);
      tab.setTextSize(12);
      LinearLayout.LayoutParams tp=new LinearLayout.LayoutParams(dp(126),dp(39));tp.setMargins(0,dp(2),0,dp(2));nav.addView(tab,tp);
      tab.setOnClickListener(v->{category=ix;showMenu();});
    }
    LinearLayout identity=column();identity.setGravity(Gravity.CENTER);
    LinearLayout.LayoutParams ip=new LinearLayout.LayoutParams(-1,-2);ip.setMargins(dp(2),dp(9),dp(2),dp(5));nav.addView(identity,ip);
    ImageView avatar=new ImageView(this);avatar.setImageResource(R.drawable.cocos_app_icon);
    avatar.setScaleType(ImageView.ScaleType.FIT_CENTER);
    identity.addView(avatar,new LinearLayout.LayoutParams(dp(58),dp(58)));
    TextView brand=text("CoCoS_CLIENT",14,CYAN);brand.setTypeface(null,Typeface.BOLD);brand.setGravity(Gravity.CENTER);
    identity.addView(brand,new LinearLayout.LayoutParams(-1,dp(24)));
    content.addView(nav,new LinearLayout.LayoutParams(dp(132),-1));
    LinearLayout list=column();list.setPadding(dp(5),dp(3),dp(5),dp(3));list.setBackground(shape(PANEL,LINE));
    ScrollView scroll=new ScrollView(this);scroll.addView(list);
    for(String n:names[category]){
      LinearLayout item=row();item.setPadding(dp(6),0,dp(6),0);item.setBackground(shape(PANEL2,LINE));
      LinearLayout.LayoutParams rp=new LinearLayout.LayoutParams(-1,dp(36));rp.setMargins(0,dp(2),0,dp(2));list.addView(item,rp);
      TextView label=text("◇  "+n,12,TEXT);item.addView(label,new LinearLayout.LayoutParams(0,-1,1));
      // Never present a clipboard-only or unsupported module as an active game feature.
      boolean supported=BedrockCommandBridge.supportsModule(n);
      if(!supported) label.setTextColor(MUTED);
      TextView shortcut=text(supported?"▣":"—",20,supported?CYAN:MUTED); shortcut.setGravity(Gravity.CENTER); item.addView(shortcut,new LinearLayout.LayoutParams(dp(27),-1));
      shortcut.setEnabled(supported);
      shortcut.setOnClickListener(v->{if(supported)createModuleShortcut(n);});
      Switch sw=new Switch(this);sw.setButtonTintList(null);sw.setEnabled(supported);sw.setChecked(supported && prefs.getBoolean("module_"+n,false));
      if(!supported) sw.setAlpha(0.35f);
      sw.setOnCheckedChangeListener((v,on)->{
        boolean sent=BedrockCommandBridge.copyToggle(this,n,on);
        prefs.edit().putBoolean("module_"+n,sent&&on).apply();
        if(!sent){sw.setOnCheckedChangeListener(null);sw.setChecked(false);sw.setOnCheckedChangeListener((v2,on2)->{boolean ok=BedrockCommandBridge.copyToggle(this,n,on2);prefs.edit().putBoolean("module_"+n,ok&&on2).apply();});}
      });item.addView(sw);
      TextView arrow=text("›",25,CYAN);arrow.setGravity(Gravity.CENTER);
      item.addView(arrow,new LinearLayout.LayoutParams(dp(25),-1));
      arrow.setOnClickListener(v->showModuleSettings(n));
      label.setOnClickListener(v->showModuleSettings(n));
    }
    content.addView(scroll,new LinearLayout.LayoutParams(0,-1,1));
    LinearLayout details=column();details.setPadding(dp(9),dp(8),dp(9),dp(8));details.setBackground(shape(PANEL,LINE));
    details.addView(text("Module Settings",19,CYAN));
    details.addView(text("Выбери модуль, чтобы открыть его параметры.",13,MUTED));
    content.addView(details,new LinearLayout.LayoutParams(0,-1,1));
    root.addView(content,new LinearLayout.LayoutParams(-1,0,1));
    TextView back=button("←  НАЗАД К ЛАУНЧЕРУ",false);back.setTextSize(12);root.addView(back,new LinearLayout.LayoutParams(-1,dp(34)));back.setOnClickListener(v->showHome());
  }
  @Override public boolean onKeyDown(int keyCode, android.view.KeyEvent event){
    if(hasClientAccess()){
      for(String[] group:names) for(String module:group){
        if(prefs.getInt("bind_"+module,-1)==keyCode){
          boolean enabled=!prefs.getBoolean("module_"+module,false);
          boolean sent=BedrockCommandBridge.copyToggle(this,module,enabled);
          prefs.edit().putBoolean("module_"+module,sent&&enabled).apply();
          showMenu();
          return true;
        }
      }
    }
    return super.onKeyDown(keyCode,event);
  }
  void showModuleSettings(String module){
    if(!requireClientAccess()) return;
    page("MODULE CONTROL  /  "+module.toUpperCase());
    LinearLayout panel=column(); panel.setPadding(16,12,16,12); panel.setBackground(shape(PANEL,LINE));
    LinearLayout heading=row();
    TextView title=text("◈  "+module,22,CYAN); title.setTypeface(null,Typeface.BOLD);
    heading.addView(title,new LinearLayout.LayoutParams(0,48,1));
    boolean moduleSupported=BedrockCommandBridge.supportsModule(module);
    Switch enabledSwitch=new Switch(this);
    enabledSwitch.setChecked(moduleSupported && prefs.getBoolean("module_"+module,false));
    heading.addView(enabledSwitch);
    panel.addView(heading);
    TextView status=text("Состояние: "+(enabledSwitch.isChecked()?"ВКЛ":"ВЫКЛ"),12,MUTED);
    panel.addView(status);
    if(!moduleSupported){
      enabledSwitch.setEnabled(false);
      enabledSwitch.setAlpha(0.35f);
      status.setText("Недоступно: в текущем игровом пакете нет реализации этого модуля.");
      panel.addView(text("Этот пункт входит в каталог 79 функций, но пока не подключён к игровому движку. Переключатель не будет имитировать работу.",12,MUTED));
    } else {
      status.setText("Команда будет скопирована; после вставки в чат игру нужно проверить отдельно.");
    }
    final boolean[] revertingSwitch={false};
    enabledSwitch.setOnCheckedChangeListener((v,on)->{
      if(revertingSwitch[0]) return;
      boolean sent=BedrockCommandBridge.copyToggle(this,module,on);
      prefs.edit().putBoolean("module_"+module,sent&&on).apply();
      status.setText(sent?"Последняя команда: "+(on?"ВКЛ":"ВЫКЛ")+" • вставь её в чат мира; игра не подтверждает состояние.":"Команда не скопирована • проверь поддержку модуля.");
    });
    panel.addView(text("ИНДИВИДУАЛЬНЫЕ ПАРАМЕТРЫ",11,CYAN));
    String[] opts;
    // Show only controls that have a real, validated command mapping in the
    // embedded Bedrock pack. Never display generic sliders that do nothing.
    if(module.equals("KillAura")) opts=new String[]{"Радиус атаки"};
    else if(module.equals("TriggerBot")) opts=new String[]{"Дистанция","Задержка"};
    else if(module.equals("Speed")) opts=new String[]{"Множитель скорости"};
    else if(module.equals("High Jump")) opts=new String[]{"Высота прыжка"};
    else if(module.equals("Elytra Target")) opts=new String[]{"Дистанция"};
    else if(module.equals("Health ESP")) opts=new String[]{"Дистанция отображения"};
    else if(module.equals("DPS Meter")) opts=new String[]{"Окно расчёта (сек)"};
    else if(module.equals("Combat Log")) opts=new String[]{"Задержка уведомлений (сек)"};
    else if(module.equals("Damage Indicator")) opts=new String[]{"Время отображения (сек)"};
    else if(module.equals("TNT Timer")) opts=new String[]{"Радиус отображения"};
    else opts=new String[0];
    if(opts.length==0){
      panel.addView(text("Для этого модуля пока нет подключённой игровой реализации. Личные параметры ниже сохраняются в лаунчере и не меняют анимацию в Minecraft до подключения нативного рендер-хука.",12,MUTED));
    }
    int[] mins=new int[opts.length], maxs=new int[opts.length], steps=new int[opts.length], defaults=new int[opts.length];
    for(int i=0;i<opts.length;i++){
      String o=opts[i];
      mins[i]=1; maxs[i]=1; steps[i]=1; defaults[i]=1;
      if(module.equals("KillAura") && o.equals("Радиус атаки")) { mins[i]=2; maxs[i]=6; defaults[i]=3; }
      else if(module.equals("TriggerBot") && o.equals("Дистанция")) { mins[i]=3; maxs[i]=6; defaults[i]=3; }
      else if(module.equals("TriggerBot") && o.equals("Задержка")) { mins[i]=6; maxs[i]=20; steps[i]=2; defaults[i]=10; }
      else if((module.equals("Speed") && o.equals("Множитель скорости")) || (module.equals("High Jump") && o.equals("Высота прыжка"))) { mins[i]=1; maxs[i]=3; defaults[i]=2; }
      else if(module.equals("Elytra Target") && o.equals("Дистанция")) { mins[i]=16; maxs[i]=128; steps[i]=16; defaults[i]=64; }
      else if(module.equals("Health ESP") && o.equals("Дистанция отображения")) { mins[i]=4; maxs[i]=48; steps[i]=4; defaults[i]=24; }
      else if(module.equals("DPS Meter") && o.equals("Окно расчёта (сек)")) { mins[i]=3; maxs[i]=10; defaults[i]=5; }
      else if(module.equals("Combat Log") && o.equals("Задержка уведомлений (сек)")) { mins[i]=1; maxs[i]=10; defaults[i]=3; }
      else if(module.equals("Damage Indicator") && o.equals("Время отображения (сек)")) { mins[i]=1; maxs[i]=5; defaults[i]=2; }
      else if(module.equals("TNT Timer") && o.equals("Радиус отображения")) { mins[i]=8; maxs[i]=48; steps[i]=8; defaults[i]=32; }
    }
    for(int i=0;i<opts.length;i++){
      final String option=opts[i]; final int min=mins[i], max=maxs[i], step=steps[i], def=defaults[i];
      LinearLayout line=column(); line.setPadding(8,2,8,2);
      LinearLayout labelRow=row();
      labelRow.addView(text(option,14,TEXT),new LinearLayout.LayoutParams(0,30,1));
      TextView value=text(String.valueOf(prefs.getInt(module+"_v_"+option,def)),14,CYAN);
      value.setGravity(Gravity.RIGHT|Gravity.CENTER_VERTICAL);
      labelRow.addView(value,new LinearLayout.LayoutParams(48,30));
      line.addView(labelRow);
      SeekBar seek=new SeekBar(this); seek.setMax((max-min)/step);
      int saved=Math.max(min,Math.min(max,prefs.getInt(module+"_v_"+option,def)));
      seek.setProgress(Math.max(0,Math.min((max-min)/step,Math.round((saved-min)/(float)step))));
      seek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){
        public void onProgressChanged(SeekBar b,int p,boolean user){
          int n=min+p*step; value.setText(String.valueOf(n));
          if(user)prefs.edit().putInt(module+"_v_"+option,n).apply();
        }
        public void onStartTrackingTouch(SeekBar b){}
        public void onStopTrackingTouch(SeekBar b){
          BedrockCommandBridge.copySetting(MainActivity.this,module,option,min+b.getProgress()*step);
        }
      });
      line.addView(seek);
      panel.addView(line);
    }
    int boundKey=prefs.getInt("bind_"+module,-1);
    String bindLabel=boundKey==-1?"Не назначена":android.view.KeyEvent.keyCodeToString(boundKey);
    TextView shortcutButton=button("▣  СОЗДАТЬ КУБИК НА РАБОЧЕМ СТОЛЕ",false);
    LinearLayout.LayoutParams shortcutParams=new LinearLayout.LayoutParams(-1,44); shortcutParams.setMargins(0,8,0,4); panel.addView(shortcutButton,shortcutParams);
    shortcutButton.setOnClickListener(v->createModuleShortcut(module));
    TextView bindStatus=text("КЛАВИША: "+bindLabel,14,CYAN);
    bindStatus.setPadding(8,8,8,8);
    panel.addView(bindStatus);
    TextView bindButton=button("⌨  НАЗНАЧИТЬ / ИЗМЕНИТЬ БИНД",false);
    LinearLayout.LayoutParams sh=new LinearLayout.LayoutParams(-1,44);sh.setMargins(0,8,0,4);panel.addView(bindButton,sh);
    bindButton.setOnClickListener(v->{
      final EditText capture=new EditText(this);
      capture.setSingleLine(true);
      capture.setFocusableInTouchMode(true);
      capture.setText("Нажми клавишу на подключённой клавиатуре");
      capture.setTextColor(TEXT);
      capture.setBackground(shape(PANEL2,LINE));
      capture.setOnKeyListener((view,keyCode,event)->{
        if(event.getAction()==android.view.KeyEvent.ACTION_DOWN && keyCode!=android.view.KeyEvent.KEYCODE_BACK){
          prefs.edit().putInt("bind_"+module,keyCode).apply();
          Toast.makeText(this,"Бинд "+module+": "+android.view.KeyEvent.keyCodeToString(keyCode),Toast.LENGTH_SHORT).show();
          showModuleSettings(module);
          return true;
        }
        return false;
      });
      new AlertDialog.Builder(this).setTitle("Назначение клавиши")
        .setMessage("Подключи физическую клавиатуру и нажми нужную клавишу.")
        .setView(capture)
        .setNegativeButton("Отмена",(d,w)->{})
        .setNeutralButton("Убрать бинд",(d,w)->{prefs.edit().remove("bind_"+module).apply();showModuleSettings(module);})
        .show();
      capture.requestFocus();
    });
    TextView note=text("Бинд сохраняется для этой функции. Сейчас клавиша переключает модуль, когда открыт лаунчер. Управление функциями непосредственно внутри Minecraft Bedrock ещё требует отдельного игрового моста; Android не передаёт эти нажатия из игры автоматически.",11,MUTED);
    note.setPadding(8,10,8,8);panel.addView(note);
    LinearLayout.LayoutParams pp=new LinearLayout.LayoutParams(-1,0,1);pp.setMargins(0,8,0,8);root.addView(panel,pp);
    LinearLayout actions=row();
    TextView reset=button("СБРОСИТЬ ПАРАМЕТРЫ",false);
    TextView back=button("←  К МЕНЮ",true);
    LinearLayout.LayoutParams ap=new LinearLayout.LayoutParams(0,44,1);ap.setMargins(0,0,6,0);actions.addView(reset,ap);
    LinearLayout.LayoutParams bp=new LinearLayout.LayoutParams(0,44,1);bp.setMargins(6,0,0,0);actions.addView(back,bp);
    root.addView(actions);
    reset.setOnClickListener(v->{
      android.content.SharedPreferences.Editor e=prefs.edit();
      for(String o:opts)e.remove(module+"_v_"+o);
      e.apply();showModuleSettings(module);
    });
    back.setOnClickListener(v->showMenu());
  }
}
