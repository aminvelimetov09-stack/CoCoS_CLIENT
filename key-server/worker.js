const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

async function sha256(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2, "0")).join("");
}
function randomKey() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  const body = [...bytes].map(x => alphabet[x % alphabet.length]).join("");
  return "COCOS-" + body.match(/.{1,5}/g).join("-");
}
function validKey(value) {
  return typeof value === "string" && /^COCOS-(?:[A-HJ-NP-Z2-9]{5}-){3}[A-HJ-NP-Z2-9]{5}$/.test(value.trim().toUpperCase());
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

  const existing = await env.DB.prepare(
    "SELECT device_hash FROM key_devices WHERE key_hash = ? AND device_hash = ?"
  ).bind(keyHash, deviceHash).first();
  if (!existing) {
    const count = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM key_devices WHERE key_hash = ?"
    ).bind(keyHash).first();
    if (count.n >= record.max_devices)
      return json({ ok:false, code:"DEVICE_LIMIT", message:"Достигнут лимит устройств для этого ключа." }, 403);
    await env.DB.prepare(
      "INSERT OR IGNORE INTO key_devices (key_hash, device_hash, activated_at) VALUES (?, ?, ?)"
    ).bind(keyHash, deviceHash, now).run();
    const check = await env.DB.prepare(
      "SELECT device_hash FROM key_devices WHERE key_hash = ? AND device_hash = ?"
    ).bind(keyHash, deviceHash).first();
    if (!check) return json({ ok:false, code:"DEVICE_LIMIT", message:"Не удалось привязать устройство." }, 409);
  }
  return json({ ok:true, status:"active", expiresAt:record.expires_at, deviceBound:true });
}

async function createKey(request, env) {
  const auth = request.headers.get("authorization") || "";
  if (!env.ADMIN_TOKEN || auth !== "Bearer " + env.ADMIN_TOKEN)
    return json({ ok:false, code:"UNAUTHORIZED" }, 401);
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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS")
      return new Response(null, { status:204, headers:{
        "access-control-allow-origin":"*",
        "access-control-allow-methods":"POST, OPTIONS",
        "access-control-allow-headers":"content-type, authorization",
        "access-control-max-age":"86400"
      }});
    if (request.method !== "POST") return json({ ok:false, code:"METHOD_NOT_ALLOWED" }, 405);
    if (url.pathname === "/v1/activate") return activate(request, env);
    if (url.pathname === "/v1/admin/keys") return createKey(request, env);
    return json({ ok:false, code:"NOT_FOUND" }, 404);
  }
};