package com.cocos.client;

import android.content.Context;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Debug;
import java.security.MessageDigest;
import java.security.cert.Certificate;
import java.util.Locale;

/**
 * Release-build tamper checks. Debug builds remain usable for development.
 * Production builds must be signed with the private release key and built with
 * -PCOCOS_SIGNING_CERT_SHA256=<uppercase SHA-256 certificate fingerprint>.
 */
final class AppIntegrity {
  static boolean isTrusted(Context context) {
    if (BuildConfig.DEBUG) return true;
    try {
      if (Debug.isDebuggerConnected() || Debug.waitingForDebugger()) return false;
      ApplicationInfo app = context.getApplicationInfo();
      if ((app.flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) return false;

      String expected = BuildConfig.EXPECTED_SIGNING_CERT_SHA256;
      if (expected == null || expected.trim().isEmpty()) return false;
      expected = normalize(expected);

      PackageManager pm = context.getPackageManager();
      PackageInfo info;
      if (Build.VERSION.SDK_INT >= 28) {
        info = pm.getPackageInfo(context.getPackageName(), PackageManager.GET_SIGNING_CERTIFICATES);
        if (info.signingInfo == null) return false;
        android.content.pm.Signature[] signatures = info.signingInfo.hasMultipleSigners()
            ? info.signingInfo.getApkContentsSigners()
            : info.signingInfo.getSigningCertificateHistory();
        if (signatures == null || signatures.length == 0) return false;
        for (android.content.pm.Signature signature : signatures) {
          if (expected.equals(sha256(signature.toByteArray()))) return true;
        }
        return false;
      } else {
        // Legacy Android signature API for the app's minSdk 23–27 range.
        info = pm.getPackageInfo(context.getPackageName(), PackageManager.GET_SIGNATURES);
        if (info.signatures == null || info.signatures.length == 0) return false;
        for (android.content.pm.Signature signature : info.signatures) {
          if (expected.equals(sha256(signature.toByteArray()))) return true;
        }
        return false;
      }
    } catch (Exception ignored) {
      return false;
    }
  }

  private static String normalize(String value) {
    return value.replace(":", "").replace(" ", "").trim().toUpperCase(Locale.ROOT);
  }

  private static String sha256(byte[] data) throws Exception {
    byte[] digest = MessageDigest.getInstance("SHA-256").digest(data);
    StringBuilder out = new StringBuilder(digest.length * 2);
    for (byte b : digest) out.append(String.format(Locale.ROOT, "%02X", b & 0xff));
    return out.toString();
  }

  private AppIntegrity() {}
}
