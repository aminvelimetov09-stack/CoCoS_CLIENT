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

    def test_failed_native_enable_rolls_back_registrations(self):
        source = validator.SOURCE_CPP.read_text()
        start = source.index("if (!buttonOk)")
        end = source.index("bool CoCoSMod::disable()", start)
        rollback = source[start:end]
        for condition, cleanup in (
            ("settingsOk", "unregisterModule(kSettingsModule)"),
            ("schemaOk", "clearConfigSchema(kClientModule)"),
            ("moduleOk", "unregisterModule(kClientModule)"),
        ):
            self.assertIn(f"if ({condition}) pl::modmenu::{cleanup};", rollback)
        self.assertIn("return false;", rollback)
        self.assertIn("return true;", rollback)

    def test_disable_removes_all_ui_registrations(self):
        source = validator.SOURCE_CPP.read_text()
        start = source.index("bool CoCoSMod::disable()")
        end = source.index("bool CoCoSMod::unload()", start)
        body = source[start:end]
        cleanup = (
            "unregisterButton(kOpenButton)",
            "unregisterModule(kSettingsModule)",
            "clearConfigSchema(kClientModule)",
            "unregisterModule(kClientModule)",
        )
        positions = [body.index(call) for call in cleanup]
        self.assertEqual(positions, sorted(positions))
        self.assertEqual(len(set(positions)), len(cleanup))
        self.assertIn("return true;", body)

    def test_menu_button_only_opens_on_click(self):
        source = validator.SOURCE_CPP.read_text()
        start = source.index("void onMenuButton(")
        end = source.index("CoCoSMod& CoCoSMod::instance()", start)
        callback = source[start:end]
        self.assertIn("event == pl::modmenu::ButtonEvent::Click", callback)
        self.assertEqual(callback.count("pl::modmenu::requestOpenMenu()"), 1)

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

    def test_invalid_elf_encoding_and_type_are_rejected(self):
        elf = bytearray(20)
        elf[:4] = b"\\x7fELF"
        elf[4:7] = bytes((2, 1, 1))
        elf[16:18] = (3).to_bytes(2, "little")
        elf[18:20] = (183).to_bytes(2, "little")
        validator.validate_elf(bytes(elf))
        for offset, value, message in (
            (5, 2, "little-endian"),
            (6, 0, "invalid ELF version"),
            (16, 2, "shared object"),
        ):
            changed = bytearray(elf)
            changed[offset] = value
            with self.subTest(offset=offset):
                with self.assertRaisesRegex(SystemExit, message):
                    validator.validate_elf(bytes(changed))

    def test_non_arm64_elf_is_rejected(self):
        elf = bytearray(20)
        elf[:4] = b"\x7fELF"
        elf[4] = 2
        elf[5] = 1
        elf[6] = 1
        elf[16:18] = (3).to_bytes(2, "little")
        elf[18:20] = (62).to_bytes(2, "little")
        with self.assertRaisesRegex(SystemExit, "AArch64"):
            validator.validate_elf(bytes(elf))


if __name__ == "__main__":
    unittest.main()
