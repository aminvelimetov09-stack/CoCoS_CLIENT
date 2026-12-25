# CoCoS_CLIENT key service (Cloudflare Workers + D1)

The service is owner-administered: users can activate keys, but only the owner with the server-side ADMIN_TOKEN can create or revoke them. The production API is not live until deployed to the owner's Cloudflare account.

## Deploy

1. Create a Cloudflare Worker named `cocos-key-api`.
2. Create a D1 database and execute all of `schema.sql`.
3. Bind that database to the Worker as `DB`.
4. Set Worker secrets `ADMIN_TOKEN` and `DEVICE_PEPPER` to two independent, long random values. Never put either value in the APK or public repository.
5. Deploy `worker.js`.
6. Set `KeyActivationClient.API_BASE_URL` to the deployed HTTPS Worker origin (no trailing slash), then build and distribute the APK.

## Owner-only API

Create a key (raw key is returned once; only its SHA-256 hash is stored):

`POST /v1/admin/keys` with `Authorization: Bearer ADMIN_TOKEN` and JSON `{"days":30,"maxDevices":1}`.

Revoke a key:

`POST /v1/admin/revoke` with the same authorization header and JSON `{"key":"COCOS-XXXXX-XXXXX-XXXXX-XXXXX"}`.

Keep the admin token private. Do not paste it into chat, commit it, or put it in the Android app.

## User activation

`POST /v1/activate` JSON: `{"key":"COCOS-XXXXX-XXXXX-XXXXX-XXXXX","deviceId":"stable-random-install-id"}`.

Activation checks key status, expiry and device limit. Device binding uses one atomic conditional insert so concurrent activation requests cannot exceed the configured device count. Activation attempts are rate-limited to 30 per IP per 10-minute window; only a peppered hash of the IP is stored.

## Security and limitations

- HTTPS only; the Android client intentionally fails closed while API_BASE_URL is blank.
- The app does not store the raw access key. Therefore revocation is enforced on the next activation, not instantly against an already activated offline session. A future secure session-refresh design is needed for immediate revocation.
- Device IDs are identifiers, not secrets. Reinstall/reset can change them; rooted or modified clients can bypass local UI checks. This is access control for the official client, not DRM.
- Monitor Cloudflare Worker and D1 usage and configure account-level abuse protections before a public release.


## APK anti-tamper checks

Release builds include a local integrity gate: debugger attachment is rejected, the Android debuggable flag is rejected, and the installed APK signing-certificate SHA-256 must match the build-time allowlist. Supply the official release certificate fingerprint through Gradle property or environment variable `COCOS_SIGNING_CERT_SHA256` when building a release APK. Do not use a debug certificate for distribution. If the fingerprint is missing or does not match, release activation is blocked. Debug builds intentionally bypass this gate for development and CI, so a debug APK is not a protected production release.

These checks raise the effort required to repackage the APK; they are not unbreakable DRM. A modified client can patch local checks. Production-grade anti-abuse requires server-side Play Integrity verdict verification and a deployed key API. Never put admin secrets in the APK.
