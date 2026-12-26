"""Assemble E03 Blender projects and verify every restored file. Requires Python 3.8+."""
import hashlib
import os
from pathlib import Path
import shutil
import tempfile

SCENES = Path(__file__).resolve().parent / "scenes"


def digest(path):
    h = hashlib.sha256()
    with path.open("rb") as fp:
        for block in iter(lambda: fp.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()


def restore(name, expected):
    target = SCENES / name
    if not name.endswith(".blend") or Path(name).name != name:
        raise ValueError("Invalid scene name")
    if target.is_symlink():
        raise ValueError(f"Refusing to follow link for {name}")
    if target.exists():
        if digest(target) != expected:
            raise ValueError(f"{name} differs from the release. Your file was kept. Move it aside before restoring.")
        print(f"Verified  {name}")
        return

    parts = sorted(SCENES.glob(name + ".[0-9][0-9][0-9]"))
    if not parts:
        raise ValueError(f"Missing {name} or its numbered parts")
    with tempfile.TemporaryDirectory(dir=SCENES) as tmp:
        complete = Path(tmp) / name
        with complete.open("wb") as dest:
            for i, part in enumerate(parts, 1):
                if part.name != f"{name}.{i:03d}" or part.is_symlink():
                    raise ValueError(f"Missing or invalid {name}.{i:03d}")
                with part.open("rb") as src:
                    shutil.copyfileobj(src, dest, length=1024 * 1024)
        if digest(complete) != expected:
            raise ValueError(f"Checksum failed for {name}. Check that all its numbered parts are complete.")
        # Exclusive creation protects local edits even when two restores overlap.
        with complete.open("rb") as src, target.open("xb") as dest:
            try:
                shutil.copyfileobj(src, dest, length=1024 * 1024)
                dest.flush()
                os.fsync(dest.fileno())
            except BaseException:
                dest.close()
                target.unlink()
                raise
    print(f"Restored  {name}")


if __name__ == "__main__":
    try:
        for line in (SCENES / "SHA256SUMS").read_text(encoding="utf-8").splitlines():
            expected, name = line.split("  ", 1)
            restore(name, expected)
    except (OSError, ValueError) as error:
        raise SystemExit(str(error)) from error
