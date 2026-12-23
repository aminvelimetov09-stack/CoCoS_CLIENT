const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, "0")).join("");
}
function randomKey() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const chars = [];
  while (chars.length < 20) {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    for (const byte of bytes) {
      // 224 is the largest multiple of 32 below 256: no modulo bias.
      if (byte < 224 && chars.length < 20) chars.push(alphabet[byte % alphabet.length]);
    }
  }
  return "COCOS-" + chars.join("").match(/.{1,5}/g).join("-");
}
function validKey(value) {
  return typeof value === "string" && /^COCOS-(?:[A-HJ-NP-Z2-9]{5}-){3}[A-HJ-NP-Z2-9]{5}$/.test(value.trim().toUpperCase());
}
async function rateLimit(request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const ipHash = await sha256(ip + ":" + env.DEVICE_PEPPER);
  const now = Math.floor(Date.now() / 1000);
  const windowStart = Math.floor(now / 600) * 600;
  const row = await env.DB.prepare(`
    INSERT INTO activation_limits (ip_hash, window_start, attempts)
    VALUES (?, ?, 1)
    ON CONFLICT(ip_hash) DO UPDATE SET
      window_start = excluded.window_start,
      attempts = CASE WHEN activation_limits.window_start = excluded.window_start
        THEN activation_limits.attempts + 1 ELSE 1 END
    RETURNING attempts
  `).bind(ipHash, windowStart).first();
  return row && row.attempts <= 30;
}
async function activate(request, env) {
  let data;
  try { data = await request.json(); } catch { return json({ ok:false, code:"BAD_JSON" }, 400); }
  const key = String(data.key || "").trim().toUpperCase();
  const deviceId = String(data.deviceId || "");
  if (!validKey(key) || !/^[A-Za-z0-9_-]{16,128}$/.test(deviceId))
    return json({ ok:false, code:"INVALID_INPUT", message:"Проверь ключ и идентификатор устройства." }, 400);

  const keyHash = await sha256(key);
  const deviceHash = await sha256(deviceId + ":" + env.DEVICE_PEPPER);
  const now = Math.floor(Date.now() / 1000);
  const record = await env.DB.prepare(
    "SELECT status, expires_at, max_devices FROM access_keys WHERE key_hash = ?"
  ).bind(keyHash).first();

  if (!record || record.status !== "active")
    return json({ ok:false, code:"INVALID_KEY", message:"Ключ недействителен или отключён." }, 403);
  if (record.expires_at !== null && record.expires_at <= now)
    return json({ ok:false, code:"EXPIRED", message:"Срок действия ключа истёк." }, 403);

  // A single conditional INSERT prevents simultaneous activations exceeding max_devices.
  await env.DB.prepare(`
    INSERT INTO key_devices (key_hash, device_hash, activated_at)
    SELECT ?, ?, ?
    WHERE (SELECT COUNT(*) FROM key_devices WHERE key_hash = ?) < ?
    ON CONFLICT(key_hash, device_hash) DO NOTHING
  `).bind(keyHash, deviceHash, now, keyHash, record.max_devices).run();

  const bound = await env.DB.prepare(
    "SELECT device_hash FROM key_devices WHERE key_hash = ? AND device_hash = ?"
  ).bind(keyHash, deviceHash).first();
  if (!bound)
    return json({ ok:false, code:"DEVICE_LIMIT", message:"Достигнут лимит устройств для этого ключа." }, 403);

  return json({ ok:true, status:"active", expiresAt:record.expires_at, deviceBound:true });
}
async function adminAuthorized(request, env) {
  const supplied = request.headers.get("authorization") || "";
  const expected = "Bearer " + (env.ADMIN_TOKEN || "");
  // Hash both values before comparing to avoid a direct early-exit string comparison.
  return !!env.ADMIN_TOKEN && (await sha256(supplied)) === (await sha256(expected));
}
async function createKey(request, env) {
  if (!await adminAuthorized(request, env)) return json({ ok:false, code:"UNAUTHORIZED" }, 401);
  let data;
  try { data = await request.json(); } catch { return json({ ok:false, code:"BAD_JSON" }, 400); }
  const days = Number(data.days ?? 30);
  const maxDevices = Number(data.maxDevices ?? 1);
  if (!Number.isInteger(days) || days < 1 || days > 3650 ||
      !Number.isInteger(maxDevices) || maxDevices < 1 || maxDevices > 10)
    return json({ ok:false, code:"INVALID_OPTIONS" }, 400);

  const key = randomKey();
  const keyHash = await sha256(key);
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + days * 86400;
  await env.DB.prepare(
    "INSERT INTO access_keys (key_hash, status, created_at, expires_at, max_devices) VALUES (?, 'active', ?, ?, ?)"
  ).bind(keyHash, now, expiresAt, maxDevices).run();
  return json({ ok:true, key, expiresAt, maxDevices }, 201);
}
async function revokeKey(request, env) {
  if (!await adminAuthorized(request, env)) return json({ ok:false, code:"UNAUTHORIZED" }, 401);
  let data;
  try { data = await request.json(); } catch { return json({ ok:false, code:"BAD_JSON" }, 400); }
  const key = String(data.key || "").trim().toUpperCase();
  if (!validKey(key)) return json({ ok:false, code:"INVALID_INPUT" }, 400);
  const result = await env.DB.prepare(
    "UPDATE access_keys SET status = 'revoked' WHERE key_hash = ? AND status = 'active'"
  ).bind(await sha256(key)).run();
  return result.meta.changes
    ? json({ ok:true, status:"revoked" })
    : json({ ok:false, code:"NOT_FOUND", message:"Активный ключ не найден." }, 404);
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      if (request.method === "OPTIONS") return new Response(null, { status:204 });
      if (request.method !== "POST") return json({ ok:false, code:"METHOD_NOT_ALLOWED" }, 405);
      const length = Number(request.headers.get("content-length") || 0);
      if (length > 4096) return json({ ok:false, code:"REQUEST_TOO_LARGE" }, 413);
      if (url.pathname === "/v1/activate") {
        if (!env.DB || !env.DEVICE_PEPPER) return json({ ok:false, code:"SERVICE_NOT_CONFIGURED" }, 503);
        if (!await rateLimit(request, env)) return json({ ok:false, code:"RATE_LIMITED", message:"Слишком много попыток. Попробуй позже." }, 429);
        return await activate(request, env);
      }
      if (url.pathname === "/v1/admin/keys") {
        if (!env.DB || !env.ADMIN_TOKEN) return json({ ok:false, code:"SERVICE_NOT_CONFIGURED" }, 503);
        return await createKey(request, env);
      }
      if (url.pathname === "/v1/admin/revoke") {
        if (!env.DB || !env.ADMIN_TOKEN) return json({ ok:false, code:"SERVICE_NOT_CONFIGURED" }, 503);
        return await revokeKey(request, env);
      }
      return json({ ok:false, code:"NOT_FOUND" }, 404);
    } catch {
      return json({ ok:false, code:"SERVICE_UNAVAILABLE", message:"Сервис временно недоступен." }, 503);
    }
  }
};
