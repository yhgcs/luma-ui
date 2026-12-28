"""Ship the checked static build over SSH, or revert a specific deployment."""
import argparse
import json
import os
from pathlib import Path
import re
import shlex
import subprocess
import tempfile

from mirror import archive, require, sha, verify

ROOT = Path(__file__).resolve().parents[1]


def run(args, version, ref, stream=None):
    host = os.environ.get("LUMA_HOST", "")
    url = os.environ.get("LUMA_URL", "")
    site = os.environ.get("LUMA_SITE_DIR", "/var/www/luma-ui")
    backups = os.environ.get("LUMA_BACKUP_DIR", "/var/backups/luma-ui")
    require(re.fullmatch(r"(?:[\w.-]+@)?[\w.-]+", host) and not host.startswith("-"),
            "Set LUMA_HOST to an SSH alias or user@host")
    require(re.fullmatch(r"https://[a-zA-Z0-9.-]+/luma-ui/", url), "Set LUMA_URL to the origin HTTPS URL")
    script = (ROOT / "scripts/mirror.py").read_text()
    command = shlex.join(["python3", "-c", script, args.action, site, backups, url, version, ref])
    subprocess.run([
        "ssh", "-T", "-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=yes",
        "-o", "ConnectTimeout=12", "-o", "ServerAliveInterval=15", host, command,
    ], stdin=stream or subprocess.DEVNULL, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="action", required=True)
    sub.add_parser("rollback").add_argument("release")
    sub.add_parser("publish").add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    version = json.loads((ROOT / "packages/ui/package.json").read_text())["version"]
    if args.action == "rollback":
        run(args, version, args.release)
        return
    source = ROOT / "apps/site/dist"
    files = verify(source, version)
    with tempfile.NamedTemporaryFile() as bundle:
        archive(source, files, bundle)
        bundle.flush()
        digest = sha(Path(bundle.name))
        print(f"Luma UI {version}, {len(files)} files, {bundle.tell()} bytes, SHA-256 {digest}", flush=True)
        if not args.dry_run:
            bundle.seek(0)
            run(args, version, digest, bundle)


if __name__ == "__main__":
    main()
