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
EXPECTED_VERSION = "1.21.80"
EXPECTED_ID = "cocos_client"
EXPECTED_ENTRY = "libcocos_native.so"
EXPECTED_COUNTS = {
    "combat": 18,
    "movement": 17,
    "render": 14,
    "player": 9,
    "world": 8,
}
FEATURE_PATTERN = re.compile(
    r'\{"([a-z0-9_]+)",\s*"([^"]+)",\s*"(combat|movement|render|player|world)"\}'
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
    if len(features) != 66:
        fail(f"expected 66 catalog entries, found {len(features)}")
    if len(ids) != len(set(ids)):
        fail("feature catalog contains duplicate IDs")
    counts = Counter(feature[2] for feature in features)
    if dict(counts) != EXPECTED_COUNTS:
        fail(f"unexpected category counts: {dict(counts)}")
    for category in EXPECTED_COUNTS:
        if f'schema.category("{category}"' not in source:
            fail(f"missing Mod Menu category: {category}")
    if '.moduleId(std::string(kSettingsModule))' not in source:
        fail("floating coconut button must be controlled by the CoCoS Settings module")
    if '.defaultEnabled(true)' not in source or '"CoCoS Settings"' not in source:
        fail("CoCoS Settings module is missing or disabled by default")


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
        names = set(archive.namelist())
        prefix = f"{EXPECTED_ID}/"
        manifest_name = prefix + "manifest.json"
        entry_name = prefix + EXPECTED_ENTRY
        if manifest_name not in names or entry_name not in names:
            fail("package must contain cocos_client/manifest.json and the native entry")
        package_manifest = json.loads(archive.read(manifest_name).decode("utf-8"))
        if package_manifest != validate_manifest():
            fail("packaged manifest differs from source manifest")
        validate_elf(archive.read(entry_name))


if __name__ == "__main__":
    manifest = validate_manifest()
    validate_feature_catalog()
    if len(sys.argv) == 1:
        print(
            f"Manifest OK: {manifest['name']} for Minecraft {EXPECTED_VERSION}; "
            "66 catalog entries in 5 categories"
        )
    elif len(sys.argv) == 2:
        validate_package(pathlib.Path(sys.argv[1]))
        print("LeviLauncher package structure and ARM64 ELF OK; catalog OK")
    else:
        fail("usage: validate_package.py [path/to/package.levipack]")
