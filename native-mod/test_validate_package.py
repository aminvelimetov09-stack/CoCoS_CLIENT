import importlib.util
import json
import pathlib
import tempfile
import unittest
import zipfile
from unittest.mock import patch

ROOT = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("validator", ROOT / "validate_package.py")
validator = importlib.util.module_from_spec(spec)
spec.loader.exec_module(validator)


class ValidationTests(unittest.TestCase):
    def test_real_catalog_is_valid(self):
        validator.validate_manifest()
        validator.validate_feature_catalog()
        validator.validate_behavior_pack_catalog()


    def test_behavior_pack_catalog_and_embedded_copy_match(self):
        validator.validate_behavior_pack_catalog()

    def test_embedded_script_mismatch_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            addon = pathlib.Path(tmp) / "addon.js"
            embedded = pathlib.Path(tmp) / "embedded.js"
            addon.write_text("module catalog")
            embedded.write_text("stale module catalog")
            with patch.object(validator, "ADDON_SCRIPT", addon), patch.object(validator, "EMBEDDED_SCRIPT", embedded):
                with self.assertRaisesRegex(SystemExit, "differs from addon"):
                    validator.validate_behavior_pack_catalog()

    def test_missing_feature_label_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            addon = pathlib.Path(tmp) / "addon.js"
            embedded = pathlib.Path(tmp) / "embedded.js"
            addon.write_text('label: "HUD"')
            embedded.write_text('label: "HUD"')
            with patch.object(validator, "ADDON_SCRIPT", addon), patch.object(validator, "EMBEDDED_SCRIPT", embedded), patch.object(validator, "EXPECTED_FEATURE_LABELS", ["HUD", "KillAura"]):
                with self.assertRaisesRegex(SystemExit, "missing feature labels"):
                    validator.validate_behavior_pack_catalog()

    def test_failed_native_enable_rolls_back_registrations(self):
        source = validator.SOURCE_CPP.read_text()
        start = source.index("if (!buttonOk)")
        end = source.index("bool CoCoSMod::disable()", start)
        rollback = source[start:end]
        for condition, cleanup in (
            ("crosshairOk", "unregisterModule(kCrosshairModule)"),
            ("settingsOk", "unregisterModule(kSettingsModule)"),
            ("schemaOk", "clearConfigSchema(kClientModule)"),
            ("moduleOk", "unregisterModule(kClientModule)"),
        ):
            self.assertIn(f"if ({condition}) pl::modmenu::{cleanup};", rollback)
        self.assertIn("return false;", rollback)
        self.assertIn("return true;", rollback)

    def test_enabled_placeholder_is_rejected(self):
        source = validator.SOURCE_CPP.read_text()
        changed = source.replace("node.disabled = true;", "node.disabled = false;")
        self.assertNotEqual(source, changed)
        with tempfile.TemporaryDirectory() as tmp:
            file = pathlib.Path(tmp) / "catalog.cpp"
            file.write_text(changed)
            with patch.object(validator, "SOURCE_CPP", file):
                with self.assertRaisesRegex(SystemExit, "disabled informational"):
                    validator.validate_feature_catalog()

    def test_duplicate_archive_paths_are_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            file = pathlib.Path(tmp) / "probe.levipack"
            with zipfile.ZipFile(file, "w") as archive:
                archive.writestr("cocos_client/manifest.json", "{}")
                archive.writestr("cocos_client/manifest.json", "{}")
            with self.assertRaisesRegex(SystemExit, "duplicate"):
                validator.validate_package(file)

    def test_parent_traversal_is_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            file = pathlib.Path(tmp) / "probe.levipack"
            with zipfile.ZipFile(file, "w") as archive:
                archive.writestr("cocos_client/../../escape", "bad")
            with self.assertRaisesRegex(SystemExit, "unsafe"):
                validator.validate_package(file)

    def test_non_arm64_elf_is_rejected(self):
        elf = bytearray(20)
        elf[:4] = b"\x7fELF"
        elf[4] = 2
        elf[18:20] = (62).to_bytes(2, "little")
        with self.assertRaisesRegex(SystemExit, "AArch64"):
            validator.validate_elf(bytes(elf))


if __name__ == "__main__":
    unittest.main()
