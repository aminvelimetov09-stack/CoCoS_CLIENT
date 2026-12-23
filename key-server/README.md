# CoCoS_CLIENT key service (Cloudflare Workers + D1)

This is the real server-side activation service scaffold. It does not create or activate keys until deployed to an account controlled by the project owner.

## Deploy

1. Create a Cloudflare Worker named `cocos-key-api`.
2. Create a D1 database and execute `schema.sql` in it.
3. Bind that database to the Worker as `DB`.
4. Set Worker secrets:
   - `ADMIN_TOKEN`: long random admin-only secret. Never put it in the APK.
   - `DEVICE_PEPPER`: another independent random secret.
5. Deploy `worker.js` and note its HTTPS URL.

## API

- `POST /v1/activate` JSON: `{"key":"COCOS-XXXXX-XXXXX-XXXXX-XXXXX","deviceId":"stable-random-install-id"}`
- `POST /v1/admin/keys` with `Authorization: Bearer ADMIN_TOKEN` and JSON `{"days":30,"maxDevices":1}`. The raw key is returned once; the database stores only its SHA-256 hash.
- Keys can be revoked by changing `access_keys.status` to `revoked`.

## Security notes

- All app traffic must use HTTPS.
- Admin token is server-only and must never be shipped in Android.
- Device IDs are identifiers, not secrets. Reinstall/reset can change them; rooted or modified clients can bypass local UI checks. This is access control for the official client, not DRM.
- Add Cloudflare rate limiting/WAF rules to `/v1/activate` before public release.
- The Android app still needs its endpoint configured and activation response wired into the key screen. Do not mark a key as verified merely because a non-empty string was entered.
- No production endpoint or admin credentials are included in this repository.
