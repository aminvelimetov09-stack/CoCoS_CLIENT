#!/usr/bin/env python3
"""Validate the CoCoS LeviLauncher native package without loading it into Minecraft."""
import json
import pathlib
import struct
import sys
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent
MANIFEST = ROOT / "manifest.json"
EXPECTED_VERSION = "1.21.80"
EXPECTED_ID = "cocos_client"
EXPECTED_ENTRY = "libcocos_native.so"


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


def validate_elf(binary: bytes) -> None:
    if len(binary) < 20 or binary[:4] != b"\\x7fELF":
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
    if len(sys.argv) == 1:
        print(f"Manifest OK: {manifest['name']} for Minecraft {EXPECTED_VERSION}")
    elif len(sys.argv) == 2:
        validate_package(pathlib.Path(sys.argv[1]))
        print("LeviLauncher package structure and ARM64 ELF OK")
    else:
        fail("usage: validate_package.py [path/to/package.levipack]")
