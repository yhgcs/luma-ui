"""Check the mirror updater without SSH or a real web root."""
import io
import json
from pathlib import Path
import sys
import tarfile
import tempfile
import unittest
from unittest.mock import patch, call

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import mirror

VERSION = json.loads((Path(__file__).resolve().parents[1] / "package.json").read_text())["version"]
URL = "https://example.org/luma-ui/"


def put(folder, name, data=b"x"):
    path = folder / name
    path.parent.mkdir(exist_ok=True, parents=True)
    path.write_bytes(data)
    return path


def mock_exchange(left, right):
    tmp = right.parent / "temp"
    left.rename(tmp)
    right.rename(left)
    tmp.rename(right)


class MirrorTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        self.site = self.root / "public/luma-ui"
        self.work = self.root / "private/20261228T030000Z-luma-ui-abcdef123456"
        self.work.mkdir(parents=True)
        self.work.parent.chmod(0o700)
        self.build = self.root / "build"
        self.tar = self.root / "payload.tar.gz"
        put(self.site, "index.html", b"old")
        put(self.site, "assets/Old-12345678.js")
        put(self.site, "downloads/luma-ui-0.2.0.zip")
        put(self.site, "removed.html")
        put(self.site.parent, "sibling/index.html", b"unrelated")
        put(self.build, "index.html", b'<script src="./assets/Main-abcdefgh.js"></script>')
        for name in ("mark.svg", "assets/Main-abcdefgh.js", *mirror.SCENES):
            put(self.build, name)
        blob = put(self.build, mirror.SKILL, b"skill")
        index = {"skills": [{"name": "luma-ui", "url": "./luma-ui.zip",
                             "digest": "sha256:" + mirror.sha(blob)}]}
        put(self.build, mirror.INDEX, json.dumps(index).encode())
        checks = []
        for name in (f"luma-kit-react-{VERSION}.tgz", f"luma-ui-skill-{VERSION}.tgz",
                     "luma-ui-skill.zip", f"luma-ui-{VERSION}.zip", "NOTICES.txt"):
            checks.append(mirror.sha(put(self.build, "downloads/" + name)) + "  " + name)
        put(self.build, "downloads/SHA256SUMS", "\n".join(checks).encode())
        put(self.build, "downloads/luma-ui-0.1.0.zip", b"stale")

    def stage(self, discovery_url=""):
        files = mirror.verify(self.build, VERSION)
        with self.tar.open("wb") as stream:
            mirror.archive(self.build, files, stream)
        return mirror.prepare(self.site, self.work, self.tar, VERSION, URL, discovery_url)

    def test_alternate_discovery_host_keeps_local_zip_and_digest(self):
        external = "https://example.org/luma-ui/" + mirror.SKILL
        self.stage(external)
        staged = self.work / "swap"
        item = json.loads((staged / mirror.INDEX).read_text())["skills"][0]
        self.assertEqual(item["url"], external)
        self.assertEqual(item["digest"], "sha256:" + mirror.sha(staged / mirror.SKILL))
        self.assertEqual((staged / mirror.SKILL).read_bytes(), b"skill")

    @patch("mirror.origin_check")
    def test_release_and_rollback(self, inspect):
        before, after = self.stage()
        self.assertIn("assets/Old-12345678.js", after)
        self.assertIn("downloads/luma-ui-0.2.0.zip", after)
        self.assertNotIn("downloads/luma-ui-0.1.0.zip", after)
        self.assertNotIn("removed.html", after)
        rollback = ("rollback", str(self.site), str(self.work.parent), URL, VERSION, self.work.name)
        swap = mirror.exchange if sys.platform == "linux" else mock_exchange
        with patch("mirror.exchange", swap):
            mirror.activate(self.site, self.work / "swap", URL, before, after)
            self.assertEqual(mirror.manifest(self.site), after)
            mirror.main(*rollback)
            self.assertEqual(mirror.manifest(self.site), before)
            with self.assertRaisesRegex(ValueError, "changed"):
                mirror.main(*rollback)
        self.assertEqual(inspect.call_args_list, [call(URL, after), call(URL, before)])
        self.assertEqual((self.site.parent / "sibling/index.html").read_bytes(), b"unrelated")

    @patch("mirror.origin_check", side_effect=[ValueError("HTTPS mismatch"), None])
    @patch("mirror.exchange", new=mock_exchange)
    def test_origin_mismatch_restores_previous_files(self, inspect):
        before, after = self.stage()
        with self.assertRaisesRegex(ValueError, "HTTPS mismatch"):
            mirror.activate(self.site, self.work / "swap", URL, before, after)
        self.assertEqual(mirror.manifest(self.site), before)
        self.assertEqual(inspect.call_args_list, [call(URL, after), call(URL, before)])

    def test_never_overwrites_changes_after_staging(self):
        before, after = self.stage()
        put(self.site, "index.html", b"another release")
        with self.assertRaisesRegex(ValueError, "changed"):
            mirror.activate(self.site, self.work / "swap", URL, before, after)
        self.assertEqual((self.site / "index.html").read_bytes(), b"another release")

    def test_rejects_private_files_links_and_unverified_downloads(self):
        hidden = put(self.build, ".env")
        with self.assertRaisesRegex(ValueError, "Unexpected"):
            mirror.verify(self.build, VERSION)
        hidden.unlink()
        link = self.build / "assets/App-12345678.js"
        link.symlink_to(self.site / "index.html")
        with self.assertRaisesRegex(ValueError, "link"):
            mirror.verify(self.build, VERSION)
        link.unlink()
        put(self.build, "downloads/luma-ui-skill.zip", b"wrong")
        with self.assertRaisesRegex(ValueError, "Checksum mismatch"):
            mirror.verify(self.build, VERSION)

    def test_archive_paths_are_confined(self):
        for name, mode in (("../outside", tarfile.REGTYPE), ("mark.svg", tarfile.SYMTYPE)):
            with tarfile.open(self.tar, "w:gz") as tar:
                info = tarfile.TarInfo(name)
                info.type = mode
                tar.addfile(info, io.BytesIO())
            with self.assertRaisesRegex(ValueError, "Invalid site archive"):
                mirror.unpack(self.tar, self.work)
            self.assertFalse((self.work.parent / "outside").exists())

    def test_fails_on_missing_scene_or_stale_skill(self):
        image = self.build / mirror.SCENES[0]
        image.unlink()
        with self.assertRaisesRegex(ValueError, "Incomplete site"):
            mirror.verify(self.build, VERSION)
        image.write_bytes(b"new")
        put(self.build, mirror.SKILL, b"wrong")
        with self.assertRaisesRegex(ValueError, "Skill"):
            mirror.verify(self.build, VERSION)
