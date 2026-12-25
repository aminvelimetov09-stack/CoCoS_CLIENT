#!/usr/bin/env python3
"""Validate the CoCoS LeviLauncher native package without loading it into Minecraft."""
import json
import pathlib
import re
import struct
import sys
import zipfile
from collections import Counter

ROOT = pathlib.Path(__file__).resolve().parent
MANIFEST = ROOT / "manifest.json"
SOURCE_CPP = ROOT / "src" / "CoCoSMod.cpp"
ADDON_SCRIPT = ROOT.parent / "addon" / "CoCoS_CLIENT_BP" / "scripts" / "main.js"
EMBEDDED_SCRIPT = ROOT.parent / "app" / "src" / "main" / "assets" / "cocos_pack" / "scripts" / "main.js"
EXPECTED_FEATURE_LABELS = [
    "KillAura",
    "TriggerBot",
    "AutoTotem",
    "Teams",
    "Target HUD",
    "DPS Meter",
    "Combat Log",
    "Combo Counter",
    "Target Streak",
    "Hit Rhythm",
    "Damage Tracker",
    "Damage Taken",
    "Kill Counter",
    "Death Counter",
    "Crystal Aura",
    "Immortality",
    "Damage Boost",
    "Low Health Alert",
    "Elytra Target",
    "Speed",
    "High Jump",
    "Click TP",
    "Speedometer",
    "Session Timer",
    "Slow Falling",
    "Water Breathing",
    "Strength",
    "Resistance",
    "Elytra Fly",
    "Fly",
    "Sprint",
    "Long Jump",
    "Step",
    "Spider",
    "NoSlow",
    "HUD",
    "Health HUD",
    "Dimension HUD",
    "Position HUD",
    "Radar",
    "Compass HUD",
    "Health ESP",
    "Waypoints",
    "Loot Radar",
    "Entity Counter",
    "Night Vision",
    "FreeCam",
    "Camera Clip",
    "ESP",
    "Custom Crosshair",
    "Hit Color",
    "Damage Indicator",
    "Hit Particles",
    "NameTags",
    "Item Physics",
    "View Model",
    "Motion Blur",
    "FullBright",
    "No Fog",
    "Fog Color",
    "Time Changer",
    "Weather Changer",
    "Chunk Borders",
    "Light Overlay",
    "TNT Timer",
    "Zoom",
    "Freelook",
    "Block Outline",
    "Breadcrumbs",
    "Attack Animation",
    "Auto Armor",
    "Armor Status",
    "Totem Counter",
    "Inventory HUD",
    "Entity Inspector",
    "Auto Eat",
    "Auto Tool",
    "Auto Respawn",
    "Inventory Manager",
    "Break Counter",
    "Block Inspector",
    "Player Counter",
    "AntiAFK",
    "Auto Reconnect",
    "Chat Translator",
    "Config Manager",
    "Module Manager"
]
EXPECTED_VERSION = "1.21.80"
EXPECTED_ID = "cocos_client"
EXPECTED_ENTRY = "libcocos_native.so"
EXPECTED_COUNTS = {
    "combat": 18,
    "movement": 17,
    "render": 14,
    "player": 9,
    "world": 8,
    "visuals": 21,
}
FEATURE_PATTERN = re.compile(
    r'\{"([a-z0-9_]+)",\s*"([^"]+)",\s*"(combat|movement|render|player|world|visuals)"\}'
)


def fail(message: str) -> None:
    raise SystemExit(f"CoCoS native package validation failed: {message}")


def validate_manifest() -> dict:
    try:
        data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    except Exception as exc:
        fail(f"manifest.json is not valid JSON: {exc}")
    if data.get("type") != "preload-native":
        fail("manifest type must be preload-native")
    if data.get("name") != "CoCoS_CLIENT":
        fail("unexpected mod name")
    if data.get("entry") != EXPECTED_ENTRY:
        fail(f"entry must be {EXPECTED_ENTRY}")
    versions = data.get("minecraft_versions")
    if not isinstance(versions, list) or EXPECTED_VERSION not in versions:
        fail(f"manifest must explicitly target Minecraft {EXPECTED_VERSION}")
    return data


def validate_feature_catalog() -> None:
    try:
        source = SOURCE_CPP.read_text(encoding="utf-8")
    except Exception as exc:
        fail(f"cannot read native feature catalog: {exc}")
    features = FEATURE_PATTERN.findall(source)
    ids = [feature[0] for feature in features]
    if len(features) != 87:
        fail(f"expected 87 catalog entries, found {len(features)}")
    if len(ids) != len(set(ids)):
        fail("feature catalog contains duplicate IDs")
    counts = Counter(feature[2] for feature in features)
    if dict(counts) != EXPECTED_COUNTS:
        fail(f"unexpected category counts: {dict(counts)}")
    native_titles = [feature[1] for feature in features]
    if native_titles != EXPECTED_FEATURE_LABELS:
        fail("native catalog titles or ordering differ from the agreed 87-feature list")
    # Catalog-only builds must not expose decorative entries as working controls.
    loop = re.search(r"for \(const auto& feature : kFeatures\) \{(.*?)\n    \}", source, re.S)
    if not loop:
        fail("cannot locate catalog registration loop")
    body = loop.group(1)
    if 'ConfigControlTypeV2::Info' not in body or 'node.disabled = true;' not in body:
        fail("unimplemented catalog features must remain disabled informational entries")
    if 'Not connected yet' not in body or 'custom_crosshair' not in body:
        fail("catalog entries must disclose status and identify the implemented crosshair")
    # Custom Crosshair is the one implemented native feature in this build;
    # every other catalog entry must remain explicitly disabled.
    if 'node.disabled = false;' not in body or 'node.disabled = true;' not in body:
        fail("unimplemented catalog features must remain disabled informational entries")
    if 'else {' not in body or 'registerCrosshairModule' not in source:
        fail("implemented Custom Crosshair must be separated from disabled catalog entries")
    if 'submitDrawCommands(kCrosshairModule, commands)' not in source:
        fail("Custom Crosshair native HUD implementation is missing")
    if 'registerCrosshairModule' not in source or 'submitDrawCommands(kCrosshairModule, commands)' not in source:
        fail("Custom Crosshair native HUD implementation is missing")
    for category in EXPECTED_COUNTS:
        if f'schema.category("{category}"' not in source:
            fail(f"missing Mod Menu category: {category}")
    if '.moduleId(std::string(kSettingsModule))' not in source:
        fail("floating coconut button must be controlled by the CoCoS Settings module")
    if '.defaultEnabled(true)' not in source or '"CoCoS Settings"' not in source:
        fail("CoCoS Settings module is missing or disabled by default")



def validate_behavior_pack_catalog() -> None:
    try:
        addon = ADDON_SCRIPT.read_text(encoding="utf-8")
        embedded = EMBEDDED_SCRIPT.read_text(encoding="utf-8")
    except Exception as exc:
        fail(f"cannot read addon or embedded Behavior Pack script: {exc}")
    if addon != embedded:
        fail("launcher embedded Behavior Pack differs from addon script")
    labels = re.findall(r'^  [A-Za-z0-9_]+: \{ label: "([^"]+)", kind:', addon, re.M)
    if len(labels) != 87 or len(set(labels)) != 87:
        fail("Behavior Pack missing feature labels or contains duplicates; exactly 87 unique feature labels are required")
    missing = sorted(set(EXPECTED_FEATURE_LABELS) - set(labels))
    extra = sorted(set(labels) - set(EXPECTED_FEATURE_LABELS))
    if missing or extra:
        fail("Behavior Pack missing feature labels: " + ", ".join(missing)
             + "; unexpected extra labels: " + ", ".join(extra))
    # Pending modules must stay visibly non-functional until a real handler is connected.
    pending = re.findall(
        r'^  ([A-Za-z0-9_]+): \\{ label: "[^"]+", kind: "client_pending"',
        addon, re.M
    )
    expected_pending = {
        "noslow", "cameraclip", "customcrosshair", "itemphysics", "viewmodel",
        "motionblur", "freelook", "attackanimation", "autoreconnect", "chattranslator",
    }
    if set(pending) != expected_pending or len(pending) != len(expected_pending):
        fail("Behavior Pack pending-feature set changed; review every new or removed handler")
    if addon.count('FEATURES[key].kind === "client_pending"') < 2:
        fail("menu and module manager must block activation of pending features")
    if 'cfg.kind === "client_pending"' not in addon:
        fail("chat command must block activation of pending features")
    if len(EXPECTED_FEATURE_LABELS) != 87 or len(set(EXPECTED_FEATURE_LABELS)) != 87:
        fail("expected feature label manifest must contain 87 unique entries")



def validate_elf(binary: bytes) -> None:
    if len(binary) < 20 or binary[:4] != b"\x7fELF":
        fail("native entry is not an ELF shared library")
    if binary[4] != 2:
        fail("native entry is not ELF64")
    machine = struct.unpack_from("<H", binary, 18)[0]
    if machine != 183:
        fail(f"native entry is not AArch64 (e_machine={machine})")


def validate_package(package_path: pathlib.Path) -> None:
    if not package_path.is_file():
        fail(f"package not found: {package_path}")
    with zipfile.ZipFile(package_path) as archive:
        members = archive.infolist()
        names = {member.filename for member in members}
        if len(names) != len(members):
            fail("package contains duplicate archive paths")
        if any(name.startswith("/") or ".." in pathlib.PurePosixPath(name).parts for name in names):
            fail("package contains unsafe archive paths")
        if any(member.file_size > 64 * 1024 * 1024 for member in members):
            fail("package contains an unexpectedly large entry")
        prefix = f"{EXPECTED_ID}/"
        manifest_name = prefix + "manifest.json"
        entry_name = prefix + EXPECTED_ENTRY
        if manifest_name not in names or entry_name not in names:
            fail("package must contain cocos_client/manifest.json and the native entry")
        try:
            package_manifest = json.loads(archive.read(manifest_name).decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            fail(f"packaged manifest is invalid: {exc}")
        if package_manifest != validate_manifest():
            fail("packaged manifest differs from source manifest")
        validate_elf(archive.read(entry_name))


if __name__ == "__main__":
    manifest = validate_manifest()
    validate_feature_catalog()
    validate_behavior_pack_catalog()
    if len(sys.argv) == 1:
        print(
            f"Manifest OK: {manifest['name']} for Minecraft {EXPECTED_VERSION}; "
            "87 catalog entries in 6 categories; addon and embedded scripts synchronized"
        )
    elif len(sys.argv) == 2:
        validate_package(pathlib.Path(sys.argv[1]))
        print("LeviLauncher package structure and ARM64 ELF OK; catalog OK")
    else:
        fail("usage: validate_package.py [path/to/package.levipack]")
