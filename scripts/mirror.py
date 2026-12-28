"""Atomic update for an existing Luma UI directory on a Linux origin."""
import ctypes
import datetime
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
from urllib.parse import urlsplit

INDEX = ".well-known/agent-skills/index.json"
SKILL = ".well-known/agent-skills/luma-ui.zip"
SCENES = ("scenes/aurora.webp", "scenes/alpenglow.webp", "scenes/coast.webp")
ASSET = r"assets/[\w.-]+-[\w-]{8}\.(?:js|css)"
VERSIONED = r"downloads/luma-[a-z-]+-\d+\.\d+\.\d+\.(?:tgz|zip)"
PUBLIC = re.compile(
    rf"(?:{ASSET}|{VERSIONED}|audio/[\w-]+\.mp3|scenes/[\w-]+\.webp|preview(?:\.en)?\.webp"
    r"|downloads/(?:SHA256SUMS|NOTICES\.txt|luma-ui-skill\.zip)|index\.html|mark\.svg)"
)


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def sha(source):
    digest = hashlib.sha256()
    with source.open("rb") as reader:
        for block in iter(lambda: reader.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def regular_files(folder):
    require(folder.is_dir() and not folder.is_symlink(), "Expected a real site directory")
    for path in sorted(folder.rglob("*")):
        require(not path.is_symlink(), f"Unexpected link at {path}")
        if not path.is_dir():
            require(path.is_file(), f"Unexpected file type at {path}")
            yield path.relative_to(folder).as_posix()


def manifest(folder):
    return {name: sha(folder / name) for name in regular_files(folder)}


def public(name):
    return name in (INDEX, SKILL) or PUBLIC.fullmatch(name) is not None


def verify(folder, version):
    """Select the current downloads from a build that may also have earlier archives."""
    sums = {}
    for line in (folder / "downloads/SHA256SUMS").read_text().splitlines():
        digest, name = line.split("  ", 1)
        require(public("downloads/" + name) and name not in sums, "Invalid SHA256SUMS entry")
        require(not re.fullmatch(VERSIONED, "downloads/" + name)
                or f"-{version}." in name, "Mixed Luma UI versions")
        sums[name] = digest
    for name in (f"luma-kit-react-{version}.tgz", f"luma-ui-skill-{version}.tgz",
                 f"luma-ui-{version}.zip", "luma-ui-skill.zip", "NOTICES.txt"):
        require(name in sums, f"Missing download: {name}")
    wanted = {"downloads/" + name for name in sums}
    wanted.update(("index.html", "mark.svg", INDEX, SKILL, "downloads/SHA256SUMS", *SCENES))
    main = (folder / "index.html").read_text()
    entries = re.findall(r'(?:src|href)="\./(assets/[^"]+)"', main)
    require(any(name.endswith(".js") for name in entries), "Missing site entry")
    wanted.update(entries)
    files = []
    for name in regular_files(folder):
        require(public(name), f"Unexpected site file: {name}")
        if re.fullmatch(VERSIONED, name) and name not in wanted:
            continue
        files.append(name)
    require(wanted.issubset(files), f"Incomplete site: {wanted.difference(files)}")
    for name, digest in sums.items():
        require(sha(folder / "downloads" / name) == digest, f"Checksum mismatch: {name}")
    info = json.loads((folder / INDEX).read_text())["skills"][0]
    require(info["name"] == "luma-ui" and info["url"] == "./luma-ui.zip" and
            info["digest"] == "sha256:" + sha(folder / SKILL), "Invalid Skill discovery archive")
    return files


def archive(source, files, output):
    with tarfile.open(fileobj=output, mode="w:gz", compresslevel=1) as tar:
        for name in files:
            tar.add(source / name, arcname=name, recursive=False)


def unpack(source, target, old=None):
    seen = {}
    with tarfile.open(source, "r:gz") as tar:
        for entry in tar:
            key = entry.name
            allowed = key in old if old is not None else public(key)
            require(allowed and entry.isfile() and key not in seen, "Invalid site archive")
            if old is None:
                path = target / key
                path.parent.mkdir(parents=True, exist_ok=True)
                with path.open("xb") as stream:
                    shutil.copyfileobj(tar.extractfile(entry), stream)
                path.chmod(0o644)
            else:
                seen[key] = hashlib.sha256(tar.extractfile(entry).read()).hexdigest()
    if old is not None:
        require(old == seen, "Invalid rollback archive")


def exchange(a, b):
    # Both sides stay available during the swap. Abort on unsupported filesystems.
    libc = ctypes.CDLL(None, use_errno=True)
    if libc.renameat2(-100, os.fsencode(a), -100, os.fsencode(b), 2) != 0:
        error = ctypes.get_errno()
        raise OSError(error, os.strerror(error))


def origin_check(url, expected):
    host = urlsplit(url).hostname
    for key in ("index.html", INDEX, SKILL, "downloads/SHA256SUMS", *SCENES):
        if key not in expected:
            continue
        with tempfile.TemporaryDirectory() as work:
            file = Path(work) / "body"
            status = subprocess.check_output([
                "curl", "-q", "-fsS", "--noproxy", "*", "--max-time", "20",
                "--resolve", f"{host}:443:127.0.0.1", "-o", str(file), "-w", "%{http_code}",
                url + ("" if key == "index.html" else key),
            ])
            require(status == b"200" and sha(file) == expected[key], f"HTTPS mismatch: {key}")


def activate(site, staged, url, before, after):
    require(manifest(site) == before and manifest(staged) == after, "Site changed since staging")
    exchange(site, staged)
    try:
        origin_check(url, after)
    except BaseException:
        exchange(site, staged)
        origin_check(url, before)
        raise


def prepare(site, work, payload, version, url, discovery_url=""):
    staged = work / "swap"
    staged.mkdir(mode=0o755)
    unpack(payload, staged)
    require(set(verify(staged, version)) == set(regular_files(staged)), "Extra downloads")
    if discovery_url:
        require(re.fullmatch(r"https://[\w.-]+/(?:[\w-]+/)*" + re.escape(SKILL), discovery_url),
                "Invalid HTTPS discovery URL")
        index = staged / INDEX
        data = json.loads(index.read_text())
        data["skills"][0]["url"] = discovery_url
        index.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    before = manifest(site)
    require("index.html" in before, "No previous site to restore")
    for name in before:
        # Keep versioned URLs for tabs opened before this deployment.
        if name == "LICENSE.txt" or re.fullmatch(ASSET, name) or re.fullmatch(VERSIONED, name):
            dest = staged / name
            if not dest.exists():
                dest.parent.mkdir(exist_ok=True)
                shutil.copy2(site / name, dest)
    after = manifest(staged)
    backup = work / "before.tar.gz"
    with backup.open("xb") as stream:
        archive(site, before, stream)
    unpack(backup, None, before)
    state = {"version": version, "url": url, "site": str(site), "before": before, "after": after}
    (work / "state.json").write_text(json.dumps(state, sort_keys=True))
    return before, after


def main(action, site_path, backup_path, url, version, ref, discovery_url=""):
    os.umask(0o022)
    site, backup = Path(site_path), Path(backup_path)
    require(site.is_absolute() and site.resolve() == site and site.name == "luma-ui"
            and site.is_dir(), "Expected an existing, real luma-ui directory")
    require(backup.is_absolute() and backup.resolve() == backup and backup != site
            and site not in backup.parents and backup not in site.parents, "Invalid backup directory")
    require(re.fullmatch(r"https://[a-zA-Z0-9.-]+/luma-ui/", url), "Expected HTTPS /luma-ui/ URL")
    require(re.fullmatch(r"\d+\.\d+\.\d+", version), "Invalid version")
    backup.mkdir(mode=0o700, exist_ok=True)
    require(backup.stat().st_mode & 0o077 == 0 and backup.stat().st_uid == os.geteuid(),
            "Use a private backup directory owned by the deployment user")
    require(site.stat().st_dev == backup.stat().st_dev, "Use the same filesystem")
    with (backup / ".luma-ui.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if action == "rollback":
            require(re.fullmatch(r"\d{8}T\d{6}Z-luma-ui-[a-f0-9]{12}", ref), "Invalid release ID")
            work = backup / ref
            require(work.resolve() == work, "Invalid backup location")
            state = json.loads((work / "state.json").read_text())
            require(state["site"] == site_path and state["url"] == url, "Wrong site")
            activate(site, work / "swap", url, state["after"], state["before"])
            print("Restored the version before", ref)
            return
        require(action == "publish" and re.fullmatch("[a-f0-9]{64}", ref), "Invalid payload")
        release = datetime.datetime.now(datetime.timezone.utc).strftime("%Y%m%dT%H%M%SZ-luma-ui-") + ref[:12]
        with tempfile.NamedTemporaryFile(dir=backup) as upload:
            shutil.copyfileobj(sys.stdin.buffer, upload)
            upload.flush()
            payload = Path(upload.name)
            require(sha(payload) == ref, "Transfer checksum mismatch")
            work = backup / release
            work.mkdir(mode=0o700)
            before, after = prepare(site, work, payload, version, url, discovery_url)
            print("Verified backup. Rollback ID:", release, flush=True)
            activate(site, work / "swap", url, before, after)
            print("Published", version, url, len(after), "files. HTTPS checks passed.")


if __name__ == "__main__":
    main(*sys.argv[1:])
