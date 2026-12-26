"""Write loop and 45-second stems that sum exactly to the PCM masters."""
import subprocess
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from score import S, build, master, mix, sum_loop

def encode(path, pcm):
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-ar", str(S), "-ac", "2",
        "-f", "s32le", "-i", "-", "-c:a", "flac", "-sample_fmt", "s32",
        str(path)
    ], input=(pcm * 256).astype("<i4").tobytes(), check=True)
    decoded = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path), "-f", "s32le", "-"
    ])
    return np.frombuffer(decoded, dtype="<i4").reshape((-1, 2)) // 256

def export(parts, label):
    root = Path("stems") / label
    root.mkdir(exist_ok=True, parents=True)
    sr, target = wavfile.read("Oddtown-Theme-" + label + ".wav")
    assert sr == S and target.dtype == np.int16
    expected = target.astype(np.int32) * 256
    combine = sum_loop if label == "Loop" else lambda tracks: mix(tracks, 45)
    raw = combine(parts)
    dynamics = np.ones_like(raw) * 10**(-1.55/20)
    np.divide(master(raw), raw, out=dynamics, where=np.abs(raw) > 0.001)
    del raw
    # Apply shared mastering gain to each track. Assign the few remaining
    # rounding bits to Keys so the five decoded files sum exactly at unity.
    rest = expected.copy()
    silence = np.zeros_like(parts[0])
    for i, name in enumerate(["Pad", "Sub", "Kick", "Snare"], start=1):
        tracks = [silence] * 5 + [parts[5]]
        tracks[i] = parts[i]
        pcm = np.rint(combine(tracks) * dynamics * 2**23).astype(np.int32)
        result = encode(root / (name + ".flac"), pcm)
        assert np.array_equal(result, pcm)
        rest -= result
    assert np.array_equal(rest, encode(root / "Keys.flac", rest))
    print(label, len(rest), "sample frames reassembled exactly.")

if __name__ == "__main__":
    parts = build()
    for name in ("Loop", "45s"):
        export(parts, name)
