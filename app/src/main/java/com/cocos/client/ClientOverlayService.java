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
  private int px(float dp){return (int)(dp*getResources().getDisplayMetrics().density+0.5f);}
  private GradientDrawable panelShape(int color,int stroke,float radius){
    GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(px(radius));
    d.setStroke(Math.max(1,px(1)),stroke);return d;
  }
  private TextView menuText(String value,int size,int color,boolean bold){
    TextView t=new TextView(this);t.setText(value);t.setTextSize(size);t.setTextColor(color);
    t.setGravity(Gravity.CENTER_VERTICAL);t.setIncludeFontPadding(false);
    if(bold)t.setTypeface(Typeface.create("sans-serif",Typeface.BOLD));
    return t;
  }
  private View glowLine(){
    View v=new View(this);v.setBackgroundColor(0xAA278DFF);return v;
  }
  private void showOverlay(){
    applyTheme();
    final float density=getResources().getDisplayMetrics().density;
    final int sw=getResources().getDisplayMetrics().widthPixels;
    final int sh=getResources().getDisplayMetrics().heightPixels;
    final int outerW=(int)(sw*.91f);
    final int outerH=Math.min((int)(sh*.90f),(int)(outerW*.455f));
    final int pad=px(7);
    LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);
    root.setPadding(pad,pad,pad,pad);root.setClipToPadding(false);
    GradientDrawable outer=new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,
      new int[]{0xE90A1B3A,0xE9051229,0xE9020B1C});
    outer.setCornerRadius(px(18));outer.setStroke(px(1.5f),0xFF267BFF);
    root.setBackground(outer);root.setElevation(px(16));
    root.setLayerType(View.LAYER_TYPE_SOFTWARE,null);
    LinearLayout header=new LinearLayout(this);header.setGravity(Gravity.CENTER_VERTICAL);
    header.setPadding(px(7),0,px(5),0);
    TextView coconut=menuText("🥥",24,Color.WHITE,true);
    coconut.setGravity(Gravity.CENTER);coconut.setShadowLayer(px(10),0,0,0xFF087BFF);
    header.addView(coconut,new LinearLayout.LayoutParams(px(43),-1));
    LinearLayout brandBox=new LinearLayout(this);brandBox.setOrientation(LinearLayout.VERTICAL);
    TextView brand=menuText("CoCoS_Client ᵛ¹",18,0xFF72A9FF,true);
    brand.setShadowLayer(px(7),0,0,0xFF126BFF);brandBox.addView(brand);
    brandBox.addView(menuText("Minecraft Bedrock | Android "+Build.VERSION.RELEASE,10,0xFFD2DFF8,false));
    header.addView(brandBox,new LinearLayout.LayoutParams(0,-2,1));
    TextView stats=menuText("FPS: —   Ping: —",10,0xFFDCE8FF,true);
    stats.setSingleLine(true);stats.setEllipsize(android.text.TextUtils.TruncateAt.END);
    stats.setGravity(Gravity.CENTER);stats.setMaxWidth((int)(sw*.24f));
    header.addView(stats,new LinearLayout.LayoutParams(0,-1,0.75f));
    TextView settings=menuText("⚙",23,0xFFBFD8FF,true);settings.setGravity(Gravity.CENTER);
    header.addView(settings,new LinearLayout.LayoutParams(px(43),-1));
    root.addView(header,new LinearLayout.LayoutParams(-1,px(43)));
    root.addView(glowLine(),new LinearLayout.LayoutParams(-1,px(1)));
    LinearLayout content=new LinearLayout(this);content.setOrientation(LinearLayout.HORIZONTAL);
    content.setGravity(Gravity.TOP);content.setPadding(0,px(4),0,px(4));
    final int contentWidth=outerW-pad*2;
    final int playerWidth=(int)(contentWidth*.17f);
    LinearLayout player=new LinearLayout(this);player.setOrientation(LinearLayout.VERTICAL);
    player.setGravity(Gravity.CENTER_HORIZONTAL);player.setPadding(px(5),px(5),px(5),px(5));
    player.setBackground(panelShape(0xD9071831,0xFF287DFF,13));
    TextView playerTitle=menuText("Игрок:\n—",14,Color.WHITE,true);playerTitle.setGravity(Gravity.CENTER);
    player.addView(playerTitle,new LinearLayout.LayoutParams(-1,px(42)));
    View playerRule=glowLine();player.addView(playerRule,new LinearLayout.LayoutParams(-1,px(1)));
    View steve=new View(this){
      final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);
      void rect(Canvas c,int color,float l,float t,float r,float b){p.setColor(color);p.setStyle(Paint.Style.FILL);c.drawRect(l,t,r,b,p);}
      @Override protected void onDraw(Canvas c){
        super.onDraw(c);float unit=Math.min(getWidth()/10f,getHeight()/16f);float ox=(getWidth()-unit*10)/2f,oy=(getHeight()-unit*16)/2f;
        c.save();c.translate(ox,oy);
        int skin=0xFFB98260,shadow=0xFF87563F,shirt=0xFF168C91,pants=0xFF343D9B,hair=0xFF493025;
        rect(c,0xFF6E4632,2*unit,unit,8*unit,7*unit);
        rect(c,hair,2*unit,unit,8*unit,2.2f*unit);rect(c,hair,2*unit,2*unit,3*unit,4*unit);rect(c,hair,7*unit,2*unit,8*unit,4*unit);
        rect(c,skin,3*unit,2*unit,7*unit,6*unit);rect(c,0xFF252C36,3.2f*unit,3.4f*unit,4.2f*unit,4*unit);rect(c,0xFF252C36,5.8f*unit,3.4f*unit,6.8f*unit,4*unit);
        rect(c,0xFF6B382E,4.4f*unit,5*unit,5.8f*unit,5.5f*unit);
        rect(c,shirt,2*unit,7*unit,8*unit,12*unit);rect(c,0xFF0B646E,unit,7.5f*unit,2.5f*unit,12*unit);rect(c,0xFF0B646E,7.5f*unit,7.5f*unit,9*unit,12*unit);
        rect(c,skin,unit,8*unit,2.5f*unit,11.8f*unit);rect(c,skin,7.5f*unit,8*unit,9*unit,11.8f*unit);
        rect(c,pants,2.3f*unit,12*unit,4.8f*unit,15*unit);rect(c,pants,5.2f*unit,12*unit,7.7f*unit,15*unit);
        rect(c,0xFF343434,2.3f*unit,15*unit,4.8f*unit,16*unit);rect(c,0xFF343434,5.2f*unit,15*unit,7.7f*unit,16*unit);
        c.restore();
      }
    };
    LinearLayout.LayoutParams steveP=new LinearLayout.LayoutParams(-1,0,1);steveP.setMargins(0,px(7),0,px(5));player.addView(steve,steveP);
    TextView aura=menuText("◎ Aura: выкл.",11,Color.WHITE,true);aura.setGravity(Gravity.CENTER);
    player.addView(aura,new LinearLayout.LayoutParams(-1,px(30)));
    content.addView(player,new LinearLayout.LayoutParams(playerWidth,-1));
    LinearLayout columns=new LinearLayout(this);columns.setOrientation(LinearLayout.HORIZONTAL);
    String[][] source=menuGroups();
    String[][] groups={source[0],source[1],merge(source[2],source[3]),source[4],source[5]};
    String[] groupNames={"⚔  Combat","🏃  Movement","◉  Render","♟  Player","◎  World"};
    int gap=px(4),remaining=contentWidth-playerWidth-px(5)*5;
    int colWidth=(remaining-gap*4)/5;
    for(int g=0;g<5;g++){
      LinearLayout column=new LinearLayout(this);column.setOrientation(LinearLayout.VERTICAL);
      column.setPadding(px(5),px(3),px(5),px(3));
      column.setBackground(panelShape(0xD9071831,0xFF246BCB,13));
      LinearLayout.LayoutParams colp=new LinearLayout.LayoutParams(colWidth,-1);
      colp.setMargins(px(4),0,0,0);
      TextView heading=menuText(groupNames[g],11,0xFF76A9FF,true);
      heading.setSingleLine(true);heading.setEllipsize(android.text.TextUtils.TruncateAt.END);heading.setGravity(Gravity.CENTER);heading.setShadowLayer(px(5),0,0,0xFF146EFF);
      column.addView(heading,new LinearLayout.LayoutParams(-1,px(34)));
      column.addView(glowLine(),new LinearLayout.LayoutParams(-1,px(1)));
      ScrollView listScroll=new ScrollView(this);listScroll.setFillViewport(false);
      listScroll.setVerticalScrollBarEnabled(false);
      LinearLayout list=new LinearLayout(this);list.setOrientation(LinearLayout.VERTICAL);
      for(String name:groups[g]){
        LinearLayout itemRow=new LinearLayout(this);itemRow.setGravity(Gravity.CENTER_VERTICAL);
        TextView item=menuText(name,11,BedrockCommandBridge.supportsModule(name)?Color.WHITE:0xFFB9C8DD,false);
        item.setSingleLine(true);item.setEllipsize(android.text.TextUtils.TruncateAt.END);
        item.setPadding(px(3),0,0,0);itemRow.addView(item,new LinearLayout.LayoutParams(0,px(29),1));
        TextView arrow=menuText("›",22,0xFF6DA5FF,true);arrow.setGravity(Gravity.CENTER);
        itemRow.addView(arrow,new LinearLayout.LayoutParams(px(20),px(29)));
        itemRow.setOnClickListener(v->openModuleSettings(name));
        list.addView(itemRow,new LinearLayout.LayoutParams(-1,px(29)));
        View divider=new View(this);divider.setBackgroundColor(0x553D8DFF);list.addView(divider,new LinearLayout.LayoutParams(-1,px(1)));
      }
      listScroll.addView(list);column.addView(listScroll,new LinearLayout.LayoutParams(-1,0,1));
      columns.addView(column,colp);
    }
    content.addView(columns,new LinearLayout.LayoutParams(0,-1,1));
    root.addView(content,new LinearLayout.LayoutParams(-1,0,1));
    LinearLayout footer=new LinearLayout(this);footer.setGravity(Gravity.CENTER_VERTICAL);footer.setPadding(px(5),px(2),px(5),0);
    EditText search=new EditText(this);search.setSingleLine(true);search.setTextColor(Color.WHITE);
    search.setHintTextColor(0xFF91A9CC);search.setHint("⌕  Поиск...");search.setTextSize(13);
    search.setPadding(px(10),0,px(7),0);search.setBackground(panelShape(0xE9081830,0xFF1F65B8,24));
    footer.addView(search,new LinearLayout.LayoutParams((int)(contentWidth*.24f),px(38)));
    LinearLayout themeDots=new LinearLayout(this);themeDots.setGravity(Gravity.CENTER);themeDots.setPadding(px(5),0,px(5),0);
    String[] themes={"white","black","cyan","blue","green","lime","rainbow"};
    int[] dotColors={Color.WHITE,Color.BLACK,0xFF275BFF,0xFF287DFF,0xFF23CE79,0xFFB6EF36,0xFFD64BFF};
    for(int i=0;i<themes.length;i++){
      final String themeName=themes[i];
      View dot=new View(this);GradientDrawable circle=new GradientDrawable();circle.setShape(GradientDrawable.OVAL);circle.setColor(dotColors[i]);circle.setStroke(px(1),0xFF9CB8E8);dot.setBackground(circle);
      LinearLayout.LayoutParams dp=new LinearLayout.LayoutParams(px(17),px(17));dp.setMargins(px(4),0,px(4),0);themeDots.addView(dot,dp);
      dot.setOnClickListener(v->{getSharedPreferences("cocos_settings",0).edit().putString("ui_theme",themeName).apply();showOverlayRefresh();});
    }
    footer.addView(themeDots,new LinearLayout.LayoutParams(0,px(38),1));
    TextView menuSettings=menuText("⚙  Настройки  ›",14,0xFF061A42,true);
    menuSettings.setGravity(Gravity.CENTER);menuSettings.setBackground(panelShape(0xFF4E91FF,0xFF83C8FF,24));
    footer.addView(menuSettings,new LinearLayout.LayoutParams((int)(contentWidth*.19f),px(38)));
    TextView hud=menuText("HUD  ›",13,Color.WHITE,true);hud.setGravity(Gravity.CENTER);
    hud.setBackground(panelShape(0xE9061830,0xFF246BCB,24));
    LinearLayout.LayoutParams hudP=new LinearLayout.LayoutParams((int)(contentWidth*.13f),px(38));hudP.setMargins(px(7),0,0,0);footer.addView(hud,hudP);
    root.addView(footer,new LinearLayout.LayoutParams(-1,px(43)));
    search.addTextChangedListener(new android.text.TextWatcher(){
      public void beforeTextChanged(CharSequence c,int st,int count,int after){}
      public void onTextChanged(CharSequence c,int st,int before,int count){
        String q=c.toString().trim().toLowerCase(java.util.Locale.ROOT);
        for(int g=0;g<columns.getChildCount();g++){
          LinearLayout col=(LinearLayout)columns.getChildAt(g);ScrollView sc=(ScrollView)col.getChildAt(2);LinearLayout list=(LinearLayout)sc.getChildAt(0);
          for(int j=0;j<list.getChildCount();j+=2){
            View v=list.getChildAt(j);boolean visible=q.isEmpty()||((LinearLayout)v).getChildAt(0) instanceof TextView && ((TextView)((LinearLayout)v).getChildAt(0)).getText().toString().toLowerCase(java.util.Locale.ROOT).contains(q);
            v.setVisibility(visible?View.VISIBLE:View.GONE);if(j+1<list.getChildCount())list.getChildAt(j+1).setVisibility(visible?View.VISIBLE:View.GONE);
          }
        }
      }
      public void afterTextChanged(android.text.Editable e){}
    });
    search.setOnFocusChangeListener((v,has)->{
      if(params!=null&&overlay!=null){if(has){params.flags&=~WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE;params.softInputMode=WindowManager.LayoutParams.SOFT_INPUT_ADJUST_NOTHING;wm.updateViewLayout(overlay,params);}else{params.flags|=WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE;wm.updateViewLayout(overlay,params);}}
    });
    settings.setOnClickListener(v->new AlertDialog.Builder(this).setTitle("Настройки CoCoS_CLIENT").setItems(new String[]{"Тема оформления","Свернуть меню"},(d,w)->{if(w==1)collapseMenu();else Toast.makeText(this,"Выбери цветные точки внизу меню.",Toast.LENGTH_SHORT).show();}).show());
    menuSettings.setOnClickListener(v->new AlertDialog.Builder(this).setTitle("Настройки интерфейса").setItems(new String[]{"Голубая тема","Зелёная тема","Чёрная тема","Белая тема","Прозрачная тема"},(d,w)->{String[] ts={"cyan","green","black","white","transparent"};getSharedPreferences("cocos_settings",0).edit().putString("ui_theme",ts[w]).apply();showOverlayRefresh();}).show());
    hud.setOnClickListener(v->new AlertDialog.Builder(this).setTitle("HUD").setItems(new String[]{"Показать HUD","Настройки HUD"},(d,w)->Toast.makeText(this,"Параметры HUD будут применены после подключения игрового HUD.",Toast.LENGTH_SHORT).show()).show());
    closeMenuControls(header,settings);
    overlay=root;
    params=new WindowManager.LayoutParams(outerW,outerH,
      Build.VERSION.SDK_INT>=26?WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY:WindowManager.LayoutParams.TYPE_PHONE,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE|WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.TRANSLUCENT);
    params.gravity=Gravity.TOP|Gravity.CENTER_HORIZONTAL;params.x=0;params.y=Math.max(0,(sh-outerH)/2);
    params.softInputMode=WindowManager.LayoutParams.SOFT_INPUT_ADJUST_NOTHING;
    wm.addView(overlay,params);
  }
  private String[] merge(String[] a,String[] b){
    String[] out=new String[a.length+b.length];System.arraycopy(a,0,out,0,a.length);System.arraycopy(b,0,out,a.length,b.length);return out;
  }
  private void showOverlayRefresh(){
    if(overlay!=null){try{wm.removeView(overlay);}catch(Exception ignored){}overlay=null;}
    showOverlay();
  }
  private void closeMenuControls(LinearLayout header,TextView settings){
    TextView close=menuText("×",25,Color.WHITE,true);close.setGravity(Gravity.CENTER);
    header.addView(close,new LinearLayout.LayoutParams(px(34),-1));
    close.setOnClickListener(v->collapseMenu());
    header.setOnTouchListener(new View.OnTouchListener(){
      int sx,sy;float dx,dy;boolean moved;
      public boolean onTouch(View v,MotionEvent e){
        if(e.getAction()==MotionEvent.ACTION_DOWN){sx=params.x;sy=params.y;dx=e.getRawX();dy=e.getRawY();moved=false;return true;}
        if(e.getAction()==MotionEvent.ACTION_MOVE){if(Math.abs(e.getRawX()-dx)+Math.abs(e.getRawY()-dy)>px(5))moved=true;if(moved){params.x=sx+(int)(e.getRawX()-dx);params.y=sy+(int)(e.getRawY()-dy);wm.updateViewLayout(overlay,params);}return true;}
        return e.getAction()==MotionEvent.ACTION_UP;
      }
    });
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