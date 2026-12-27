"""Restore and verify the Oddtown models from this directory."""
import hashlib
from pathlib import Path
import sys

root = Path(__file__).resolve().parent
errors = []
for line in (root / "SHA256SUMS").read_text(encoding="utf-8").splitlines():
    expected, name = line.split(maxsplit=1)
    target = (root / name).resolve()
    if root not in target.parents:
        raise ValueError(name)
    if target.exists():
        if hashlib.sha256(target.read_bytes()).hexdigest() != expected:
            errors.append(f"Existing file differs, left untouched: {name}")
            continue
    else:
        parts = sorted(target.parent.glob(target.name + ".part[0-9][0-9][0-9]"))
        data = b"".join(p.read_bytes() for p in parts)
        if hashlib.sha256(data).hexdigest() != expected:
            errors.append(f"Missing or invalid parts for {name}")
            continue
        with target.open("xb") as out:
            out.write(data)
    print("Verified", name)
if errors:
    sys.exit("\n".join(errors))
