"""Build GAME's sound sprite from the numbered Sonniss selection, outside Git."""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np

root = Path(__file__).resolve().parents[1]
files = Path(sys.argv[1])
rate = 32000
recordings = {}
chunks = []
cues = {}
cursor = 0


def clip(key, seconds, *layers, loop=False, attack=0.002):
    """Each layer is a source number, offset, rate, gain, optional delay and length.

    Rumble below 45 Hz is inaudible on most speakers but dominates several
    recordings, so it is removed before the levels are measured.
    """
    global cursor
    overlap = int(rate * 0.35) if loop else 0
    length = round(seconds * rate)
    mix = np.zeros(length + overlap)
    for i, start, speed, gain, *timing in layers:
        if (i, speed) not in recordings:
            cut = f"highpass=f={45 / speed:.1f}"
            raw = subprocess.check_output(
                [
                    "ffmpeg",
                    "-v",
                    "error",
                    "-i",
                    str(files / f"{i}.m4a"),
                    "-af",
                    f"{cut},{cut}",
                    "-map",
                    "0:a:0",
                    "-ac",
                    "1",
                    "-ar",
                    str(rate),
                    "-f",
                    "f32le",
                    "-",
                ]
            )
            recordings[i, speed] = np.frombuffer(raw, "<f4")
        pos = round(rate * (timing[0] if timing else 0))
        count = len(mix) - pos
        if len(timing) > 1:
            count = min(count, round(rate * timing[1]))
        x = recordings[i, speed]
        y = np.interp(
            start * rate + np.arange(count) * speed,
            np.arange(len(x)),
            x,
            right=0,
        )
        y -= y.mean()
        if len(timing) > 1:
            y *= np.hanning(count)
        mix[pos : pos + count] += gain * y / max(abs(y).max(), 0.00001)
    if loop:
        a = np.linspace(0, 1, overlap)
        mix[:overlap] = mix[:overlap] * a + mix[length:] * (1 - a)
        mix = mix[:length]
    else:
        n = round(rate * attack)
        mix[:n] *= np.linspace(0, 1, n)
        n = min(length // 4, 6400)
        mix[-n:] *= np.linspace(1, 0, n)
    rms = np.sqrt(np.mean(mix**2))
    assert rms > 0.00001, key
    mix *= min(0.84 / abs(mix).max(), 0.15 / rms)
    cues[key] = [round(cursor / rate, 5), seconds]
    chunks.extend([mix, np.zeros(3200)])
    cursor += length + 3200


for i, t in enumerate([0, 1.59, 3.22, 4.83]):
    clip(
        f"tread{i}",
        1.65,
        (31, t, 0.84, 1),
        (7, 0, 0.88, 0.52, 0.06),
        (4, 0, 0.86, 0.45, 0.14),
    )
for i, t in enumerate([0.19, 0.5, 2.78, 3.02]):
    clip(f"step{i}", 0.23, (23, t, 1.1, 1), (19 if i % 2 else 18, 0, 0.72, 0.28))
clip("land", 0.45, (18, 0, 0.75, 0.55), (23, 0.24, 0.88, 1))
clip("jump", 0.42, (23, 0.24, 1, 1), (24, 0.62, 1.4, 0.22))
clip("page", 0.49, (23, 0.22, 1.2, 1), (38, 0, 0.8, 0.2))
clip("use", 0.17, (35, 0, 0.91, 0.8), (38, 0, 0.75, 0.45, 0.03))
clip("jar", 0.7, (22, 0.12, 1, 1), (21, 0.8, 1, 0.37))
clip("chip", 0.35, (17, 0, 1.27, 0.6), (20, 0, 1.1, 1))
clip("break", 1.9, (29, 0, 0.88, 1), (1, 0, 0.93, 0.65, 0.24), (2, 0.16, 1, 0.5))
clip("impact", 3.4, (7, 0, 1, 1), (2, 0.15, 0.96, 0.75, 0.1), (4, 0, 0.65, 0.4))
clip("rumble", 2.4, (2, 0.33, 0.78, 1), (28, 5, 1, 0.4))
clip("alarm", 1.7, (11, 0, 0.83, 1), (30, 1, 0.88, 0.4))
clip("servo", 0.74, (37, 0.3, 0.91, 0.72), (25, 0, 0.8, 0.75), (30, 0, 1, 0.45))
clip("caught", 1.1, (32, 0.04, 1.1, 0.88), (26, 0.64, 1, 0.65))
clip("water", 1.55, (8, 0, 1, 1), (10, 0.1, 1, 0.5, 0.1))
clip("bucket", 1.2, (21, 0.72, 1, 0.75), (10, 0.14, 1, 1), (15, 0, 0.84, 0.35, 0.88))
clip("river", 3, (12, 7, 1, 1), (27, 14, 1, 0.47))
clip("arrival", 3.9, (5, 0, 0.9, 1), (24, 0.52, 0.45, 0.6), (14, 2, 0.88, 0.35))
clip(
    "hatch", 1.4, (34, 0, 0.86, 0.7), (26, 0.56, 0.85, 1, 0.22), (3, 0, 0.8, 0.51, 0.7)
)
clip("roots", 2.4, (24, 0.58, 0.6, 0.91), (16, 7, 0.65, 0.57), (23, 2.7, 0.71, 0.48))
clip("mages", 2, (32, 0, 0.85, 1), (24, 0.62, 0.81, 0.66))
for i, t in enumerate([28.03, 7.1, 5.34, 10.3]):
    clip(f"murmur{i}", 1, (33, t, 0.86, 1), attack=0.12)
# A startled pigeon: short cloth flaps that spread out as it climbs.
clip(
    "flock",
    1.6,
    *[
        (23, [0.24, 4.05, 0.5][i % 3], 1.35, 0.92**i, 0.085 * i + 0.0022 * i * i, 0.1)
        for i in range(13)
    ],
)
clip("farewell", 2.3, (23, 2.35, 0.72, 1), attack=0.25)
clip("village", 13, (33, 5, 1, 1), (27, 4, 0.8, 0.08), loop=True)
clip("brook", 10, (27, 7, 1, 1), (12, 0, 0.57, 0.14), loop=True)
clip("depth", 5, (16, 3, 1, 0.68), (9, 1, 0.62, 0.91), loop=True)
clip(
    "engines", 9, (13, 3, 0.68, 0.87), (14, 6, 0.6, 0.42), (28, 1, 0.9, 0.35), loop=True
)
clip("ruins", 10, (28, 5, 0.9, 0.76), (2, 1, 0.31, 0.23), loop=True)
# A street in flight: the park voices overlap, some of them hurried and higher.
clip(
    "panic",
    9,
    (33, 6, 1.24, 1),
    (33, 21, 1.12, 0.85),
    (33, 14, 1.37, 0.62),
    (33, 2, 0.93, 0.5),
    loop=True,
)

subprocess.run(
    [
        "ffmpeg",
        "-v",
        "error",
        "-y",
        "-f",
        "f32le",
        "-ar",
        str(rate),
        "-ac",
        "1",
        "-i",
        "-",
        "-b:a",
        "112k",
        str(root / "assets/game.mp3"),
    ],
    input=np.concatenate(chunks).astype("<f4").tobytes(),
    check=True,
)
(root / "src/clips.js").write_text(
    "// Generated by tools/mix.py. Offset and duration in seconds.\nexport const clips = "
    + "{\n"
    + "".join(f"  {k}: {json.dumps(v)},\n" for k, v in cues.items())
    + "}\n"
)
