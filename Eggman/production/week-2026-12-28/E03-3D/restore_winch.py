"""Join the two tracked pieces of the winch scene without replacing local edits."""
from hashlib import sha256
from pathlib import Path

SCENE = Path(__file__).resolve().parent / "scenes" / "Eggman-Winch.blend"
DIGEST = "d6709f476673a1e78b3617fa8fdd26617065056950b1f90fb5e4838a156fd504"


def restore():
    if SCENE.exists():
        if not SCENE.is_file():
            raise SystemExit(f"Expected a Blender file at {SCENE}")
        print(f"Keeping existing {SCENE.name}")
        return
    parts = [SCENE.with_name(f"{SCENE.name}.{number:03}") for number in (1, 2)]
    data = b"".join(part.read_bytes() for part in parts)
    if sha256(data).hexdigest() != DIGEST:
        raise SystemExit("Winch scene checksum mismatch. Download both parts again.")
    with SCENE.open("xb") as output:
        output.write(data)
    print(f"Restored and verified {SCENE.name}")


if __name__ == "__main__":
    restore()
