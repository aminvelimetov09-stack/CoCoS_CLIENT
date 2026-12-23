package com.cocos.client;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.Toast;

public class ShortcutActionActivity extends Activity {
  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);
    Intent intent=getIntent();
    String module=intent==null?null:intent.getStringExtra("module_name");
    SharedPreferences prefs=getSharedPreferences("cocos_settings",0);
    if(module==null || module.trim().isEmpty()){ finish(); return; }
    if(!prefs.getBoolean("key_verified",false)){
      Intent home=new Intent(this,MainActivity.class);
      home.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP);
      startActivity(home);
      Toast.makeText(this,"Сначала активируй ключ CoCoS_CLIENT.",Toast.LENGTH_LONG).show();
      finish(); return;
    }
    boolean enabled=!prefs.getBoolean("module_"+module,false);
    prefs.edit().putBoolean("module_"+module,enabled).apply();
    Toast.makeText(getApplicationContext(),module+": "+(enabled?"ВКЛ":"ВЫКЛ"),Toast.LENGTH_SHORT).show();
    finish();
  }
}
