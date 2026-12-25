package com.cocos.client;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONObject;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

final class KeyActivationClient {
  // Set this to the deployed HTTPS Worker origin before a production build.
  // Empty by design: activation fails closed until a real backend is configured.
  static final String API_BASE_URL = "";
  private static final ExecutorService EXECUTOR = Executors.newSingleThreadExecutor();

  interface Callback {
    void onResult(boolean success, String message, long expiresAt);
  }

  private static URL activationEndpoint() throws Exception {
    if (API_BASE_URL == null || API_BASE_URL.trim().isEmpty()) return null;
    URL base = new URL(API_BASE_URL.trim());
    if (!"https".equalsIgnoreCase(base.getProtocol()) ||
        base.getHost().isEmpty() || base.getUserInfo() != null ||
        base.getQuery() != null || base.getRef() != null ||
        (base.getPath() != null && !base.getPath().isEmpty() && !"/".equals(base.getPath()))) {
      throw new IOException("Activation API must be a clean HTTPS origin.");
    }
    return new URL("https://" + base.getAuthority() + "/v1/activate");
  }

  static void activate(Context context, String rawKey, Callback callback) {
    EXECUTOR.execute(() -> {
      HttpURLConnection connection = null;
      try {
        if (!AppIntegrity.isTrusted(context)) {
          callback.onResult(false, "Проверка целостности приложения не пройдена.", 0);
          return;
        }
        URL endpoint = activationEndpoint();
        if (endpoint == null) {
          callback.onResult(false, "Сервер активации ещё не настроен.", 0);
          return;
        }
        String key = rawKey == null ? "" : rawKey.trim().toUpperCase(Locale.ROOT);
        if (!key.matches("COCOS-(?:[A-HJ-NP-Z2-9]{5}-){3}[A-HJ-NP-Z2-9]{5}")) {
          callback.onResult(false, "Неверный формат ключа.", 0);
          return;
        }
        SharedPreferences prefs = context.getSharedPreferences("cocos_settings", Context.MODE_PRIVATE);
        String deviceId = prefs.getString("key_device_id", null);
        if (deviceId == null) {
          deviceId = UUID.randomUUID().toString();
          prefs.edit().putString("key_device_id", deviceId).apply();
        }
        JSONObject payload = new JSONObject();
        payload.put("key", key);
        payload.put("deviceId", deviceId);

        connection = (HttpURLConnection) endpoint.openConnection();
        connection.setRequestMethod("POST");
        connection.setConnectTimeout(10000);
        connection.setReadTimeout(10000);
        connection.setDoOutput(true);
        connection.setUseCaches(false);
        connection.setRequestProperty("Cache-Control", "no-store");
        connection.setRequestProperty("Content-Type", "application/json; charset=utf-8");
        connection.setRequestProperty("Accept", "application/json");
        byte[] body = payload.toString().getBytes(StandardCharsets.UTF_8);
        connection.setFixedLengthStreamingMode(body.length);
        try (OutputStream out = connection.getOutputStream()) { out.write(body); }

        int status = connection.getResponseCode();
        InputStream stream = status >= 200 && status < 300 ? connection.getInputStream() : connection.getErrorStream();
        StringBuilder response = new StringBuilder();
        if (stream != null) {
          try (BufferedReader reader = new BufferedReader(new InputStreamReader(stream, StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) response.append(line);
          }
        }
        JSONObject result = new JSONObject(response.toString());
        boolean ok = status >= 200 && status < 300 && result.optBoolean("ok", false);
        long expiresAt = result.isNull("expiresAt") ? 0L : result.optLong("expiresAt", 0L);
        String message = ok ? "Ключ подтверждён сервером." :
          result.optString("message", "Сервер отклонил ключ (HTTP " + status + ").");
        callback.onResult(ok, message, expiresAt);
      } catch (Exception e) {
        callback.onResult(false, "Не удалось связаться с сервером. Проверь интернет и адрес API.", 0);
      } finally {
        if (connection != null) connection.disconnect();
      }
    });
  }

  private KeyActivationClient() {}
}
