package com.cocos.client;

import android.app.*;
import android.content.*;
import android.graphics.Color;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.text.SpannableString;
import android.text.Spanned;
import android.text.style.ForegroundColorSpan;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.IBinder;
import android.provider.Settings;
import android.view.*;
import android.widget.*;

public class ClientOverlayService extends Service {
  private WindowManager wm;
  private View overlay, bubble, crosshair;
  private boolean crosshairEnabled=false;
  private WindowManager.LayoutParams bubbleParams;
  private boolean expanded=false;
  private void reportOverlayStatus(String action){
    Intent status=new Intent(action);
    status.setPackage(getPackageName());
    sendBroadcast(status);
  }
  private int bg=Color.rgb(5,13,27), panel=Color.rgb(8,24,44), cyan=Color.rgb(0,190,255), white=Color.rgb(230,245,255);
  private void applyTheme(){
    String theme=getSharedPreferences("cocos_settings",0).getString("ui_theme","cyan");
    if("green".equals(theme)){bg=Color.rgb(3,18,12);panel=Color.rgb(7,38,24);cyan=Color.rgb(55,235,125);white=Color.rgb(225,255,237);}
    else if("lime".equals(theme)){bg=0xE5091804;panel=0xE51E370C;cyan=Color.rgb(165,255,55);white=Color.rgb(240,255,220);}
    else if("transparent".equals(theme)){bg=0x88050D1B;panel=0xAA08182C;cyan=Color.rgb(110,220,255);white=Color.WHITE;}
    else if("white".equals(theme)){bg=Color.rgb(235,241,247);panel=Color.rgb(255,255,255);cyan=Color.rgb(20,105,170);white=Color.rgb(24,37,51);}
    else if("black".equals(theme)){bg=Color.rgb(0,0,0);panel=Color.rgb(15,15,15);cyan=Color.rgb(235,235,235);white=Color.rgb(250,250,250);}
    else if("rainbow".equals(theme)){bg=Color.rgb(16,8,28);panel=Color.rgb(28,15,43);cyan=Color.rgb(255,90,190);white=Color.rgb(250,240,255);}
    else {bg=Color.rgb(5,13,27);panel=Color.rgb(8,24,44);cyan=Color.rgb(0,190,255);white=Color.rgb(230,245,255);}
  }
  @Override public void onCreate(){
    super.onCreate();
    if(!Settings.canDrawOverlays(this)){
      reportOverlayStatus("com.cocos.client.OVERLAY_FAILED");
      Toast.makeText(this,"CoCoS_CLIENT: разрешение поверх других приложений отключено.",Toast.LENGTH_LONG).show();
      stopSelf();
      return;
    }
    startClientForeground();
    wm=(WindowManager)getSystemService(WINDOW_SERVICE);
    crosshairEnabled=getSharedPreferences("cocos_overlay",0).getBoolean("Custom Crosshair",false);
    try {
      showBubble();
      if (crosshairEnabled) showCrosshair();
      reportOverlayStatus("com.cocos.client.OVERLAY_READY");
    } catch(RuntimeException error) {
      reportOverlayStatus("com.cocos.client.OVERLAY_FAILED");
      Toast.makeText(this,"Не удалось открыть плавающее меню: "+error.getMessage(),Toast.LENGTH_LONG).show();
      stopSelf();
    }
  }
  private void startClientForeground(){
    String channel="cocos_overlay";
    if(Build.VERSION.SDK_INT>=26){
      NotificationChannel ch=new NotificationChannel(channel,"CoCoS floating menu",NotificationManager.IMPORTANCE_LOW);
      ((NotificationManager)getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(ch);
    }
    Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(this,channel):new Notification.Builder(this);
    Intent stopIntent=new Intent(this,ClientOverlayService.class);
    stopIntent.setAction("com.cocos.client.STOP_OVERLAY");
    PendingIntent stopPending=PendingIntent.getService(this,4402,stopIntent,PendingIntent.FLAG_UPDATE_CURRENT|(Build.VERSION.SDK_INT>=23?PendingIntent.FLAG_IMMUTABLE:0));
    b.setSmallIcon(android.R.drawable.ic_menu_view).setContentTitle("CoCoS_CLIENT")
      .setContentText("Плавающее меню активно")
      .addAction(android.R.drawable.ic_menu_close_clear_cancel,"Остановить",stopPending)
      .setOngoing(true);
    Notification n=b.build();
    if(Build.VERSION.SDK_INT>=34){
      startForeground(4401,n,android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
    } else startForeground(4401,n);
  }
  private final class CrosshairView extends View {
    private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    CrosshairView(Context context) { super(context); setLayerType(View.LAYER_TYPE_SOFTWARE, null); }
    @Override protected void onDraw(Canvas canvas) {
      super.onDraw(canvas);
      float d = getResources().getDisplayMetrics().density;
      float cx = getWidth() / 2f, cy = getHeight() / 2f;
      paint.setColor(Color.WHITE); paint.setStyle(Paint.Style.STROKE);
      paint.setStrokeWidth(2f * d); paint.setStrokeCap(Paint.Cap.ROUND);
      float gap = 4f * d, arm = 8f * d;
      canvas.drawLine(cx-arm,cy,cx-gap,cy,paint);
      canvas.drawLine(cx+gap,cy,cx+arm,cy,paint);
      canvas.drawLine(cx,cy-arm,cx,cy-gap,paint);
      canvas.drawLine(cx,cy+gap,cx,cy+arm,paint);
      paint.setStyle(Paint.Style.FILL);
      canvas.drawCircle(cx,cy,1.4f*d,paint);
    }
  }
  private void showCrosshair() {
    if (wm == null || crosshair != null) return;
    CrosshairView view = new CrosshairView(this);
    WindowManager.LayoutParams p = new WindowManager.LayoutParams(
      WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT,
      Build.VERSION.SDK_INT >= 26 ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY : WindowManager.LayoutParams.TYPE_PHONE,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.TRANSLUCENT);
    p.gravity = Gravity.TOP | Gravity.LEFT;
    try { wm.addView(view, p); crosshair = view; }
    catch (RuntimeException error) { Toast.makeText(this, "Прицел CoCoS не удалось показать: " + error.getMessage(), Toast.LENGTH_LONG).show(); }
  }
  private void hideCrosshair() {
    if (wm != null && crosshair != null) try { wm.removeView(crosshair); } catch (Exception ignored) {}
    crosshair = null;
  }
  private GradientDrawable shape(int color){
    GradientDrawable d=new GradientDrawable(); d.setColor(color); d.setCornerRadius(18);
    d.setStroke(2,cyan); return d;
  }
  private TextView label(String value,int size){
    TextView t=new TextView(this);t.setText(value);t.setTextSize(size);t.setTextColor(white);
    t.setGravity(Gravity.CENTER);return t;
  }
  private CharSequence rainbowText(String value){
    int[] colors={Color.RED,0xFFFF9800,Color.YELLOW,0xFF39D353,Color.CYAN,0xFF477BFF,0xFFCF55FF};
    SpannableString text=new SpannableString(value);
    for(int i=0;i<value.length();i++) text.setSpan(new ForegroundColorSpan(colors[i%colors.length]),i,i+1,Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
    return text;
  }
  private void showBubble(){
    applyTheme();
    ImageView icon=new ImageView(this); icon.setImageResource(R.drawable.cocos_app_icon);
    icon.setScaleType(ImageView.ScaleType.FIT_CENTER); icon.setPadding(3,3,3,3);
    GradientDrawable circle=shape(panel);circle.setShape(GradientDrawable.OVAL);icon.setBackground(circle);
    bubble=icon;
    int size=(int)(54*getResources().getDisplayMetrics().density);
    bubbleParams=new WindowManager.LayoutParams(size,size,Build.VERSION.SDK_INT>=26?WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY:WindowManager.LayoutParams.TYPE_PHONE,WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE|WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,PixelFormat.TRANSLUCENT);
    bubbleParams.gravity=Gravity.TOP|Gravity.RIGHT;bubbleParams.x=12;bubbleParams.y=180;
    icon.setOnTouchListener(new View.OnTouchListener(){
      int x,y;float dx,dy;boolean moved;
      public boolean onTouch(View v,android.view.MotionEvent e){
        if(e.getAction()==MotionEvent.ACTION_DOWN){x=bubbleParams.x;y=bubbleParams.y;dx=e.getRawX();dy=e.getRawY();moved=false;return true;}
        if(e.getAction()==MotionEvent.ACTION_MOVE){float mx=e.getRawX()-dx,my=e.getRawY()-dy;if(Math.abs(mx)+Math.abs(my)>12)moved=true;if(moved){bubbleParams.x=Math.max(0,x-(int)mx);bubbleParams.y=Math.max(0,y+(int)my);wm.updateViewLayout(bubble,bubbleParams);}return true;}
        if(e.getAction()==MotionEvent.ACTION_UP){if(!moved){wm.removeView(bubble);bubble=null;showOverlay();}return true;}return false;
      }
    });
    wm.addView(bubble,bubbleParams);
  }
  private void collapseMenu(){
    if(overlay!=null){wm.removeView(overlay);overlay=null;}
    showBubble();
  }
  private String[][] menuGroups(){
    return new String[][]{
      {"KillAura","TriggerBot","AutoTotem","Teams","Target HUD","DPS Meter","Combat Log","Combo Counter","Target Streak","Hit Rhythm","Damage Tracker","Damage Taken","Kill Counter","Death Counter","Crystal Aura","Immortality","Damage Boost","Low Health Alert"},
      {"Elytra Target","Speed","High Jump","Click TP","Speedometer","Session Timer","Slow Falling","Water Breathing","Strength","Resistance","Elytra Fly","Fly","Sprint","Long Jump","Step","Spider","NoSlow"},
      {"HUD","Health HUD","Dimension HUD","Position HUD","Radar","Compass HUD","Health ESP","Waypoints","Loot Radar","Entity Counter","Night Vision","FreeCam","ESP","Custom Crosshair","Hit Color","Damage Indicator","Hit Particles","NameTags","FullBright","No Fog","Fog Color","Time Changer","Weather Changer","Chunk Borders","Light Overlay","TNT Timer","Zoom","Block Outline","Breadcrumbs"},
      {"Auto Armor","Armor Status","Totem Counter","Inventory HUD","Entity Inspector","Auto Eat","Auto Tool","Auto Respawn","Inventory Manager"},
      {"Break Counter","Block Inspector","Player Counter","AntiAFK","Config Manager","Module Manager"}
    };
  }
  private void openModuleSettings(String name){
    boolean supported=BedrockCommandBridge.supportsModule(name);
    LinearLayout box=new LinearLayout(this);box.setOrientation(1);box.setPadding(18,10,18,8);
    TextView state=label(supported?"Настройки функции":"Функция пока не подключена",12);state.setTextColor(supported?cyan:Color.LTGRAY);
    box.addView(state);
    Switch toggle=new Switch(this);toggle.setText("Включить функцию");toggle.setTextColor(white);
    toggle.setEnabled(supported);
    toggle.setChecked(supported && getSharedPreferences("cocos_overlay",0).getBoolean(name,false));
    box.addView(toggle);
    toggle.setOnCheckedChangeListener((button,on)->{
      boolean sent=BedrockCommandBridge.copyToggle(this,name,on);
      getSharedPreferences("cocos_overlay",0).edit().putBoolean(name,sent&&on).apply();
      if(!sent){toggle.setChecked(false);Toast.makeText(this,"Не удалось передать команду Minecraft.",Toast.LENGTH_SHORT).show();}
    });
    new AlertDialog.Builder(this).setTitle(name).setView(box).setPositiveButton("Готово",null).show();
  }
  private void showOverlay(){
    applyTheme();
    float density=getResources().getDisplayMetrics().density;
    LinearLayout root=new LinearLayout(this);root.setOrientation(1);root.setPadding(9,7,9,7);
    GradientDrawable outer=shape(bg);outer.setCornerRadius(20*density);outer.setStroke((int)(1.5f*density),cyan);
    root.setBackground(outer);root.setElevation(14*density);
    LinearLayout header=new LinearLayout(this);header.setGravity(Gravity.CENTER_VERTICAL);
    TextView title=label("🥥  CoCoS_Client",17);title.setTextColor(cyan);title.setTypeface(null,Typeface.BOLD);
    header.addView(title,new LinearLayout.LayoutParams(0,(int)(34*density),1));
    TextView stats=label("FPS: —    Ping: —",11);stats.setTextColor(white);header.addView(stats);
    TextView settings=label("⚙",22);settings.setTextColor(cyan);header.addView(settings,new LinearLayout.LayoutParams((int)(40*density),(int)(34*density)));
    TextView close=label("×",25);close.setTextColor(white);header.addView(close,new LinearLayout.LayoutParams((int)(32*density),(int)(34*density)));
    root.addView(header);
    View separator=new View(this);separator.setBackgroundColor(cyan);root.addView(separator,new LinearLayout.LayoutParams(-1,(int)(1*density)));
    LinearLayout content=new LinearLayout(this);content.setGravity(Gravity.TOP);content.setOrientation(LinearLayout.HORIZONTAL);
    LinearLayout player= new LinearLayout(this);player.setOrientation(1);player.setGravity(Gravity.CENTER_HORIZONTAL);player.setPadding(6,8,6,8);player.setBackground(shape(panel));
    TextView playerTitle=label("Игрок:\\nSteve",13);playerTitle.setTextColor(white);player.addView(playerTitle);
    TextView avatar=label("🧍",48);avatar.setTextColor(cyan);player.addView(avatar,new LinearLayout.LayoutParams(-1,(int)(100*density)));
    TextView aura=label("Aura: 5 m",12);aura.setTextColor(white);player.addView(aura);
    content.addView(player,new LinearLayout.LayoutParams((int)(88*density),-1));
    String[] groupNames={"⚔  Combat","🏃  Movement","◉  Render","♟  Player","◎  World"};
    String[][] groups=menuGroups();
    HorizontalScrollView horizontal=new HorizontalScrollView(this);horizontal.setHorizontalScrollBarEnabled(false);
    LinearLayout columns=new LinearLayout(this);columns.setOrientation(LinearLayout.HORIZONTAL);
    for(int g=0;g<groups.length;g++){
      LinearLayout column=new LinearLayout(this);column.setOrientation(1);column.setPadding(5,4,5,4);column.setBackground(shape(panel));
      LinearLayout.LayoutParams colp=new LinearLayout.LayoutParams((int)(118*density),-1);colp.setMargins((int)(4*density),0,(int)(2*density),0);
      TextView heading=label(groupNames[g],13);heading.setTextColor(cyan);heading.setTypeface(null,Typeface.BOLD);
      column.addView(heading,new LinearLayout.LayoutParams(-1,(int)(34*density)));
      View rule=new View(this);rule.setBackgroundColor(cyan);column.addView(rule,new LinearLayout.LayoutParams(-1,(int)(1*density)));
      ScrollView listScroll=new ScrollView(this);LinearLayout list=new LinearLayout(this);list.setOrientation(1);
      for(String name:groups[g]){
        TextView item=label(name+"   ›",12);item.setGravity(Gravity.CENTER_VERTICAL|Gravity.LEFT);item.setPadding(5,0,2,0);
        item.setTextColor(BedrockCommandBridge.supportsModule(name)?white:Color.rgb(125,145,165));
        list.addView(item,new LinearLayout.LayoutParams(-1,(int)(30*density)));
        View divider=new View(this);divider.setBackgroundColor(0x553A8DEB);list.addView(divider,new LinearLayout.LayoutParams(-1,1));
        item.setOnClickListener(v->openModuleSettings(name));
      }
      listScroll.addView(list);column.addView(listScroll,new LinearLayout.LayoutParams(-1,0,1));
      columns.addView(column,colp);
    }
    horizontal.addView(columns);content.addView(horizontal,new LinearLayout.LayoutParams(0,-1,1));
    root.addView(content,new LinearLayout.LayoutParams(-1,0,1));
    LinearLayout footer=new LinearLayout(this);footer.setGravity(Gravity.CENTER_VERTICAL);
    EditText search=new EditText(this);search.setSingleLine(true);search.setTextColor(white);search.setHintTextColor(Color.LTGRAY);search.setHint("⌕  Поиск...");search.setTextSize(12);search.setPadding(8,0,8,0);search.setBackground(shape(panel));
    footer.addView(search,new LinearLayout.LayoutParams(0,(int)(38*density),1));
    TextView theme=label("●  ●  ●",15);theme.setTextColor(cyan);footer.addView(theme,new LinearLayout.LayoutParams((int)(82*density),(int)(38*density)));
    TextView hud=label("HUD  ›",12);hud.setTextColor(white);footer.addView(hud,new LinearLayout.LayoutParams((int)(65*density),(int)(38*density)));
    root.addView(footer,new LinearLayout.LayoutParams(-1,(int)(40*density)));
    search.addTextChangedListener(new android.text.TextWatcher(){
      public void beforeTextChanged(CharSequence c,int st,int count,int after){}
      public void onTextChanged(CharSequence c,int st,int before,int count){
        String q=c.toString().trim().toLowerCase(java.util.Locale.ROOT);
        for(int g=0;g<columns.getChildCount();g++){
          LinearLayout col=(LinearLayout)columns.getChildAt(g);ScrollView sc=(ScrollView)col.getChildAt(2);LinearLayout list=(LinearLayout)sc.getChildAt(0);
          for(int j=0;j<list.getChildCount();j+=2){View v=list.getChildAt(j);if(v instanceof TextView)v.setVisibility(q.isEmpty()||((TextView)v).getText().toString().toLowerCase(java.util.Locale.ROOT).contains(q)?View.VISIBLE:View.GONE);if(j+1<list.getChildCount())list.getChildAt(j+1).setVisibility(q.isEmpty()||((TextView)v).getText().toString().toLowerCase(java.util.Locale.ROOT).contains(q)?View.VISIBLE:View.GONE);}
        }
      }
      public void afterTextChanged(android.text.Editable e){}
    });
    close.setOnClickListener(v->collapseMenu());
    settings.setOnClickListener(v->new AlertDialog.Builder(this).setTitle("CoCoS_CLIENT").setItems(new String[]{"Цветовая тема","Свернуть меню"},(d,w)->{if(w==1)collapseMenu();else Toast.makeText(this,"Тему можно выбрать в лаунчере.",Toast.LENGTH_SHORT).show();}).show());
    hud.setOnClickListener(v->Toast.makeText(this,"HUD: настройки отображения будут добавлены отдельно.",Toast.LENGTH_SHORT).show());
    header.setOnTouchListener(new View.OnTouchListener(){
      int startX,startY;float downX,downY;
      public boolean onTouch(View v,MotionEvent e){
        if(e.getAction()==MotionEvent.ACTION_DOWN){startX=params.x;startY=params.y;downX=e.getRawX();downY=e.getRawY();return true;}
        if(e.getAction()==MotionEvent.ACTION_MOVE){params.x=startX+(int)(e.getRawX()-downX);params.y=startY+(int)(e.getRawY()-downY);wm.updateViewLayout(overlay,params);return true;}
        return e.getAction()==MotionEvent.ACTION_UP;
      }
    });
    overlay=root;
    int panelWidth=(int)(getResources().getDisplayMetrics().widthPixels*0.94f);
    int panelHeight=(int)(getResources().getDisplayMetrics().heightPixels*0.84f);
    params=new WindowManager.LayoutParams(panelWidth,panelHeight,
      Build.VERSION.SDK_INT>=26?WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY:WindowManager.LayoutParams.TYPE_PHONE,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE|WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.TRANSLUCENT);
    params.gravity=Gravity.TOP|Gravity.CENTER_HORIZONTAL;params.x=0;params.y=(int)(12*density);
    wm.addView(overlay,params);
  }
  private WindowManager.LayoutParams params;
  @Override public int onStartCommand(Intent intent,int flags,int startId){
    if(intent!=null && "com.cocos.client.STOP_OVERLAY".equals(intent.getAction())){stopSelf();return START_NOT_STICKY;}
    if(bubble!=null && bubble.isAttachedToWindow()) reportOverlayStatus("com.cocos.client.OVERLAY_READY");
    else if(wm!=null && bubble==null && overlay==null){
      try{showBubble();reportOverlayStatus("com.cocos.client.OVERLAY_READY");}
      catch(RuntimeException error){reportOverlayStatus("com.cocos.client.OVERLAY_FAILED");stopSelf();}
    }
    return START_STICKY;
  }
  @Override public void onDestroy(){if(wm!=null){if(overlay!=null)try{wm.removeView(overlay);}catch(Exception ignored){}if(bubble!=null)try{wm.removeView(bubble);}catch(Exception ignored){}}overlay=null;bubble=null;hideCrosshair();super.onDestroy();}
  @Override public IBinder onBind(Intent intent){return null;}
}