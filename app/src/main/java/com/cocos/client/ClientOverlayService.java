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
  private void showOverlay(){
    applyTheme();
    LinearLayout root=new LinearLayout(this);root.setOrientation(1);root.setPadding(10,7,10,8);root.setBackground(shape(bg));
    LinearLayout header=new LinearLayout(this);header.setGravity(Gravity.CENTER_VERTICAL);
    TextView title=label("♛ K  CoCoS_CLIENT",16);title.setTextColor(cyan);title.setTypeface(null,Typeface.BOLD);
    if("rainbow".equals(getSharedPreferences("cocos_settings",0).getString("ui_theme","cyan"))) title.setText(rainbowText("♛ K  CoCoS_CLIENT"));
    header.addView(title,new LinearLayout.LayoutParams(0,42,1));
    TextView close=label("‹",28);close.setTextColor(cyan);header.addView(close,new LinearLayout.LayoutParams(38,42));
    root.addView(header);
    TextView hint=label("COMMAND HANDOFF • PASTE INTO MINECRAFT CHAT",9);hint.setTextColor(cyan);root.addView(hint);
    LinearLayout modules=new LinearLayout(this);modules.setOrientation(1);
    String[] names={"HUD","Radar","Night Vision","Speed","High Jump","Waypoints","Custom Crosshair"};
    for(String name:names){
      LinearLayout row=new LinearLayout(this);row.setGravity(Gravity.CENTER_VERTICAL);
      TextView text=label(name,13);text.setGravity(Gravity.CENTER_VERTICAL|Gravity.LEFT);
      row.addView(text,new LinearLayout.LayoutParams(0,38,1));
      Switch toggle=new Switch(this);
      toggle.setChecked(getSharedPreferences("cocos_overlay",0).getBoolean(name,false));
      toggle.setOnCheckedChangeListener((button,on)->{
        if ("Custom Crosshair".equals(name)) {
          getSharedPreferences("cocos_overlay",0).edit().putBoolean(name,on).apply();
          crosshairEnabled=on;
          if (on) showCrosshair(); else hideCrosshair();
          return;
        }
        boolean sent=BedrockCommandBridge.copyToggle(this,name,on);
        getSharedPreferences("cocos_overlay",0).edit().putBoolean(name,sent&&on).apply();
      });
      row.addView(toggle);modules.addView(row);
      View line=new View(this);line.setBackgroundColor(Color.rgb(24,86,145));modules.addView(line,new LinearLayout.LayoutParams(-1,1));
    }
    ScrollView moduleScroll=new ScrollView(this);
    moduleScroll.setFillViewport(false);
    moduleScroll.addView(modules);
    root.addView(moduleScroll,new LinearLayout.LayoutParams(-1,0,1));
    TextView stop=label("←  СВЕРНУТЬ МЕНЮ",11);stop.setTextColor(cyan);root.addView(stop,new LinearLayout.LayoutParams(-1,40));
    close.setOnClickListener(v->collapseMenu());stop.setOnClickListener(v->collapseMenu());
    header.setOnTouchListener(new View.OnTouchListener(){
      int startX,startY;float downX,downY;
      public boolean onTouch(View v,MotionEvent e){
        if(e.getAction()==MotionEvent.ACTION_DOWN){startX=params.x;startY=params.y;downX=e.getRawX();downY=e.getRawY();return true;}
        if(e.getAction()==MotionEvent.ACTION_MOVE){params.x=startX+(int)(e.getRawX()-downX);params.y=startY+(int)(e.getRawY()-downY);wm.updateViewLayout(overlay,params);return true;}
        return true;
      }
    });
    overlay=root;
    int panelWidth=(int)(260f*getResources().getDisplayMetrics().density);
    int panelHeight=(int)(Math.min(460f,getResources().getDisplayMetrics().heightPixels/getResources().getDisplayMetrics().density*0.82f)*getResources().getDisplayMetrics().density);
    params=new WindowManager.LayoutParams(
      panelWidth,panelHeight,
      Build.VERSION.SDK_INT>=26?WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY:WindowManager.LayoutParams.TYPE_PHONE,
      WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE|WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
      PixelFormat.TRANSLUCENT);
    params.gravity=Gravity.TOP|Gravity.RIGHT;params.x=18;params.y=110;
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