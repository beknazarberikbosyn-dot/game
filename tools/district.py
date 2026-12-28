"""Landmarks, harbour craft, burnt trees and the grounded middle distance.

Run after hamlet.py from the repository root: it reuses the finished facades.
"""

import math

from PIL import Image

import hamlet as h
from hamlet import l, o, p, stone, window, wood, herb, r, ink, oak, sun, dark, cream

r.seed(77)


def b(x, y, w, n, c):
    if w > 0 and n > 0:
        h.b(x, y, w, n, c)


SLATE = ["34293e", "464059", "645469", "836574", "b39283"]
CLAY = ["66303a", "9b3d30", "c85831", "e88640", "ffba57"]


def clear(x, y, w, n):
    h.d.rectangle((x, y, x + w - 1, y + n - 1), (0, 0, 0, 0))


def masonry(x, y, w, n, light="b39a86", mid="96806f", low="756257"):
    """Coursed ashlar, lit from the left."""
    b(x, y, w, n, ink)
    b(x + 1, y, w - 2, n, low)
    for j in range(0, n, 7):
        for i in range(-(j % 14), w, 13):
            a, e = max(1, i), min(w - 1, i + 12)
            if e - a < 2:
                continue
            c = r.choice([mid, mid, low, light]) if i < w * 0.62 else low
            b(x + a, y + j, e - a, 6, c)
            b(x + a, y + j, e - a, 1, light if i < w * 0.62 else mid)
    b(x + w - 7, y, 6, n, "574852")


def spire(cx, y, half, n, pal):
    for j in range(n):
        a = half * (j / n) ** 0.92
        b(round(cx - a), y + j, max(1, round(a * 2)), 1, pal[0])
        if j % 5 != 4:
            b(round(cx - a) + 1, y + j, max(0, round(a * 1.1)), 1, pal[2])
            b(round(cx - a) + 1, y + j, max(0, round(a * 0.3)), 1, pal[3])
        for i in range(round(cx - a) + j % 9, round(cx + a), 9):
            b(i, y + j, 1, 1, pal[0])
    b(cx - 1, y - 12, 2, 13, dark)
    b(cx, y - 11, 9, 5, "c9403a")


def arch(cx, y, half, bottom, col="241a29"):
    o(cx, y, half, half, ink)
    b(cx - half, y, half * 2 + 1, bottom - y, ink)
    o(cx, y, half - 2, half - 2, col)
    b(cx - half + 2, y, half * 2 - 3, bottom - y, col)


def door(x):
    """An oak door standing on the cell's baseline, 288."""
    arch(x, 257, 14, 285, "8a4432")
    for i in range(-11, 12, 4):
        b(x + i, 248 + abs(i) // 2, 1, 36, "bf6540")
    for y in (258, 276):
        b(x - 11, y, 22, 2, dark)
    b(x + 6, 267, 3, 3, sun)
    b(x - 16, 284, 33, 4, "746065")


def slit(x, y, n=13, lit=True):
    b(x - 1, y - 1, 7, n + 3, ink)
    b(x, y, 5, n, "ffb851" if lit else "2b2030")
    if lit:
        b(x + 1, y, 2, n - 4, "ffe99c")


def plaster(x, y, w, n, c="e8cf9c"):
    b(x, y, w, n, c)
    for _ in range(w * n // 90):
        b(x + r.randrange(max(1, w - 5)), y + r.randrange(n), 4, 2, "c19c6e")
    for i in (0, w - 5):
        wood(x + i, y, 5, n)


def watchtower():
    masonry(62, 118, 68, 170)
    stone(56, 268, 80, 20)
    for y in (142, 184, 226):
        slit(78, y)
        slit(108, y + 12, lit=False)
    for x in range(52, 138, 12):
        l(oak, x + 6, 118, 66 if x < 96 else 126, 134, w=4)
    plaster(52, 84, 88, 34)
    for x in range(58, 132, 13):
        b(x, 91, 8, 15, ink)
        b(x + 1, 92, 6, 12, "ffc55e")
    wood(46, 113, 100, 7)
    wood(48, 80, 96, 6)
    spire(96, 18, 56, 63, SLATE)
    door(96)
    herb(56, 262, 22, 18)


def windmill():
    for j in range(150):
        a = 26 + j * 0.17
        c = "e6cb98" if j % 31 > 2 else "8a5a3f"
        b(round(96 - a), 118 + j, round(a * 2), 1, ink)
        b(round(96 - a) + 1, 118 + j, round(a * 2) - 2, 1, c)
        b(round(96 + a * 0.35), 118 + j, round(a * 0.65) - 1, 1, "c39b6e")
    for _ in range(80):
        b(r.randrange(68, 116), r.randrange(124, 266), 4, 2, "bd9264")
    stone(44, 256, 104, 32)
    wood(38, 228, 116, 6)
    for x in range(40, 154, 11):
        wood(x, 216, 3, 14)
    wood(38, 213, 116, 3)
    for x in (52, 132):
        l(oak, x, 234, 72 if x < 96 else 120, 252, w=4)
    window(85, 146, 18)
    window(85, 188, 19)
    door(96)
    for j in range(34):
        a = 30 * math.sqrt(1 - (1 - j / 34) ** 2)
        b(round(96 - a), 86 + j, round(a * 2), 1, CLAY[0])
        b(round(96 - a) + 1, 86 + j, round(a * 1.2), 1, CLAY[1 if j % 6 else 3])
    wood(64, 117, 64, 5)
    o(96, 106, 7, 7, ink)
    o(96, 106, 4, 4, sun)


def chapel():
    plaster(74, 178, 102, 110)
    for j in range(46):
        a = round(24 * (1 - j / 46))
        b(66 + a, 134 + j, 118 - a * 2, 1, CLAY[0])
        for i in range(a, 114 - a, 7):
            b(66 + i, 134 + j, 6, 1, CLAY[4 if j % 6 == 0 else r.choice([1, 2, 2, 3])])
    wood(64, 179, 122, 6)
    for x in (98, 132, 154):
        arch(x + 4, 208, 9, 240, "ffb54b")
        b(x + 3, 200, 2, 40, dark)
    masonry(22, 98, 52, 190)
    arch(48, 122, 14, 152)
    l(sun, 48, 116, 48, 128, w=2)
    p("d79a45", 40, 140, 43, 128, 53, 128, 56, 140)
    b(38, 140, 21, 3, "8f5a34")
    spire(48, 24, 34, 74, SLATE)
    wood(16, 96, 64, 6)
    o(48, 178, 13, 13, dark)
    o(48, 178, 10, 10, "7fc4a3")
    for a in range(0, 360, 45):
        l(dark, 48, 178, 48 + 10 * math.cos(math.radians(a)), 178 + 10 * math.sin(math.radians(a)))
    stone(18, 270, 160, 18)
    door(48)
    herb(78, 264, 60, 26)


def granary():
    for x, top, a in ((60, 146, 34), (128, 122, 40)):
        for j in range(top, 276):
            b(x - a, j, a * 2, 1, ink)
            b(x - a + 1, j, a * 2 - 2, 1, "c98f56" if (j - top) % 9 else "8a5133")
            b(x - a + 3, j, a // 2, 1, "e8b877" if (j - top) % 9 else "a86a40")
            b(x + a // 2, j, a // 2 - 1, 1, "8f5a3c")
        spire(x, top - 58, a + 8, 60, ["70362c", "a25d32", "c37f35", "dfa246", "ffcf63"])
        for i in (x - a + 6, x + a - 10):
            wood(i, 274, 5, 14)
        window(x - 10, top + 30, 20)
    wood(20, 272, 154, 5)
    l(oak, 88, 288, 104, 214, w=3)
    l(oak, 97, 288, 113, 214, w=3)
    for j in range(8):
        l(sun, 89 + j * 2, 282 - j * 9, 98 + j * 2, 282 - j * 9, w=2)


def gate():
    """Harbour gate: a road runs through the opening between the towers."""
    for x in (4, 140):
        masonry(x, 112, 48, 176)
        for i in range(0, 50, 13):
            masonry(x - 2 + i, 101, 9, 12)
        wood(x - 4, 111, 56, 5)
        slit(x + 21, 138)
        slit(x + 21, 176, lit=False)
        stone(x - 3, 270, 54, 18)
    for a in range(-46, 47):
        t = 164 - round(math.sqrt(46**2 - a * a) * 0.72)
        b(96 + a, 122, 1, t - 122, "8d7a6d")
        b(96 + a, t - 5, 1, 5, "c3a78b" if a % 9 else ink)
    for j in range(122, 134, 6):
        for i in range(52, 140, 12):
            b(i + (j % 12), j, 1, 5, "6b5a55")
    wood(48, 116, 96, 8)
    for x in range(56, 138, 9):
        b(x, 124, 3, 24, "392a35")
        p("a9a0a0", x - 1, 146, x + 3, 146, x + 1, 153)
    # Hanging board with an anchor.
    for x in (74, 116):
        b(x, 100, 2, 17, dark)
    b(62, 78, 68, 25, ink)
    b(64, 80, 64, 21, "7a4230")
    b(64, 80, 64, 2, "c47a45")
    l(cream, 96, 84, 96, 97, w=2)
    l(cream, 91, 87, 101, 87, w=2)
    l(cream, 87, 92, 91, 97, 96, 98, 101, 97, 105, 92, w=2)
    for x in (56, 134):
        b(x, 170, 4, 12, ink)
        b(x + 1, 171, 2, 9, "ffdf86")


def lighthouse():
    for j in range(182):
        a = 20 + j * 0.08
        c = "e9dcc0" if (j // 30) % 2 == 0 else "b04636"
        b(round(96 - a), 90 + j, round(a * 2), 1, ink)
        b(round(96 - a) + 1, 90 + j, round(a * 2) - 2, 1, c)
        b(round(96 + a * 0.3), 90 + j, round(a * 0.7) - 1, 1, "b6a08c" if c[0] == "e" else "7c2f30")
    for y in (118, 170, 218):
        slit(93, y, 14)
    wood(66, 86, 60, 6)
    for x in range(68, 126, 8):
        b(x, 74, 2, 13, ink)
    b(66, 73, 60, 2, ink)
    b(80, 52, 32, 34, ink)
    b(82, 54, 28, 31, "ffcf67")
    b(88, 56, 14, 28, "fff6c9")
    for x in (90, 101):
        b(x, 53, 2, 33, ink)
    spire(96, 28, 24, 25, CLAY)
    stone(62, 266, 68, 22)
    door(96)


def warehouse():
    plaster(12, 176, 168, 112, "b98a63")
    for x in range(12, 178, 7):
        b(x, 180, 1, 104, "8d5f45")
    for j in range(60):
        a = round(38 * (1 - j / 60))
        b(4 + a, 118 + j, 184 - a * 2, 1, SLATE[0])
        for i in range(a, 180 - a, 8):
            b(4 + i, 118 + j, 7, 1, SLATE[4 if j % 6 == 0 else r.choice([1, 2, 2, 3])])
    wood(2, 177, 188, 7)
    h.gable(96, 180, 44)
    wood(92, 126, 7, 9)
    b(94, 134, 2, 34, dark)
    for x in (32, 118):
        b(x, 218, 44, 66, ink)
        for i in range(2, 42, 7):
            b(x + i, 220, 6, 64, "81492f")
            b(x + i, 220, 1, 64, "b8703f")
        l(oak, x + 2, 282, x + 41, 222, w=4)
        l(oak, x + 2, 222, x + 41, 282, w=4)
    stone(10, 276, 172, 12)
    for x, y, n in ((82, 264, 22), (96, 242, 20), (100, 264, 22)):
        b(x, y, n, 22, ink)
        b(x + 1, y + 1, n - 2, 19, "b87842")
        l("754229", x + 2, y + 2, x + n - 3, y + 18, w=2)


builders = [watchtower, windmill, chapel, granary, gate, lighthouse, warehouse]
sheet = Image.new("RGBA", (192 * len(builders), 576))
for i, make in enumerate(builders):
    h.start(192, 288)
    make()
    sheet.alpha_composite(h.im, (i * 192, 0))
    # The gate and lighthouse lose their crown, the rest break halfway down.
    line = [150, 150, 176, 170, 116, 86, 196][i]
    for a in range(0, 192, 5):
        clear(a, 0, 5, line + round(16 * math.sin(a * 0.21 + i)) + r.randrange(-12, 12))
    if i == 4:
        clear(0, 0, 192, 104)
    solid = h.im.getchannel("A")
    kept = solid.getbbox()
    for _ in range(9):
        a = r.randrange(kept[0], kept[2])
        y = r.randrange(line + 14, 268)
        l(ink, a, y, a + r.randrange(-7, 8), y + 11, a + r.randrange(-9, 9), y + 20, w=2)
    # Cracks belong to the masonry, not to the openings.
    h.im.putalpha(solid)
    soot = Image.new("RGBA", h.im.size, (38, 20, 34, 104))
    h.im.paste(Image.alpha_composite(h.im, soot), (0, 0), h.im.getchannel("A"))
    if i != 4:
        for _ in range(5):
            a = r.randrange(kept[0] + 8, kept[2] - 8)
            l("2c1b26", a, 286, a + r.randrange(-24, 25), line + r.randrange(10, 60), w=6)
        for _ in range(100):
            a = r.randrange(kept[0], kept[2])
            o(a, r.randrange(272, 288), 6, 4, r.choice(["51313a", "7a4540", "301e2d"]))
    sheet.alpha_composite(h.im, (i * 192, 288))
sheet.save("assets/landmarks.png", optimize=True)

# Charred trees. Branches taper from a rooted trunk, a few embers stay alight.
trees = Image.new("RGBA", (480, 192))
for i in range(3):
    h.start(160, 192)

    def branch(x, y, angle, n, w):
        if n < 6 or w < 1:
            return
        steps = max(2, int(n // 5))
        for j in range(steps):
            angle += r.uniform(-0.16, 0.16)
            ex, ey = x + math.cos(angle) * n / steps, y + math.sin(angle) * n / steps
            t = max(1, w * (1 - 0.35 * j / steps))
            l("1c121d", x, y, ex, ey, w=round(t) + 2)
            l("3d2430", x, y, ex, ey, w=max(1, round(t)))
            if t > 2:
                l("70423a", x - t * 0.28, y, ex - t * 0.28, ey, w=max(1, round(t * 0.3)))
            if r.random() < 0.10:
                b(round(ex), round(ey), 2, 2, "ff8a35")
            x, y = ex, ey
        for s in (-1, 1):
            branch(x, y, angle + s * r.uniform(0.28, 0.72), n * r.uniform(0.6, 0.78), w * 0.62)

    for s in (-1, -0.4, 0.5, 1):
        p("1c121d", 80 + s * 4 - 5, 172, 80 + s * 4 + 5, 172, 80 + s * 25, 191, 80 + s * 14, 191)
    branch(80, 188, -math.pi / 2 + (i - 1) * 0.07, 58, 14)
    trees.alpha_composite(h.im, (i * 160, 0))
trees.save("assets/burnt.png", optimize=True)

# Paddle steamer: the upper row stands behind the passengers, the lower in front.
W, H = 304, 208
craft = Image.new("RGBA", (W, H * 2))
h.start(W, H)
for x, top in ((112, 26), (150, 20)):
    b(x, top, 20, 96, ink)
    b(x + 1, top, 18, 96, "3b3340")
    b(x + 3, top, 5, 96, "6d5d64")
    b(x + 1, top + 12, 18, 10, "b63d32")
    b(x + 3, top + 12, 5, 10, "ef6e41")
    b(x - 2, top - 3, 24, 6, ink)
    b(x - 1, top - 2, 22, 2, "c98a4f")
for x, y in ((40, 34), (262, 46)):
    b(x, y, 4, 116, oak)
    b(x, y, 1, 116, "bd7a47")
    for s in (-1, 1):
        l("43303b", x + 2, y + 4, x + s * 34, 138)
    b(x + 4, y + 3, 20, 12, "2f7a58")
    l("e7d27c", x + 14, y + 5, x + 14, y + 12, w=2)
    l("e7d27c", x + 14, y + 9, x + 10, y + 5)
    l("e7d27c", x + 14, y + 9, x + 18, y + 5)
plaster(62, 100, 178, 44, "f0dcae")
for x in range(72, 232, 17):
    b(x, 109, 11, 15, ink)
    b(x + 1, 110, 9, 13, "ffb74f")
    b(x + 1, 110, 5, 9, "ffe79c")
wood(54, 95, 194, 6)
for x in range(56, 248, 9):
    b(x, 84, 2, 12, "5b352e")
b(54, 82, 194, 3, "c0804a")
plaster(192, 62, 40, 34, "d9b782")
b(197, 68, 30, 13, ink)
b(198, 69, 28, 11, "a8dbd6")
b(211, 68, 2, 13, ink)
wood(186, 57, 52, 6)
for x in (82, 104):
    l("7d8b8c", x, 82, x, 90, w=2)
p("eee0be", 72, 78, 116, 78, 110, 90, 78, 90)
l("a43d32", 73, 79, 115, 79, w=2)
craft.alpha_composite(h.im, (0, 0))
h.start(W, H)
hull = [(4, 134), (300, 128), (284, 168), (270, 198), (34, 198), (16, 172)]
p(ink, *[v for q in hull for v in q])
p("6c2c30", 7, 138, 296, 132, 281, 168, 268, 196, 36, 196, 19, 171)
for j in range(140, 196, 8):
    l("8c3f36", 14 + (j - 140) // 4, j, 288 - (j - 140) // 3, j - 2)
    l("4f2029", 14 + (j - 140) // 4, j + 3, 288 - (j - 140) // 3, j + 1)
p("2c3b46", 27, 184, 274, 184, 268, 197, 36, 197)
l("d99a50", 6, 137, 298, 131, w=3)
l("ffd183", 6, 135, 298, 129)
for x in list(range(30, 104, 17)) + list(range(206, 276, 17)):
    o(x, 156, 5, 5, ink)
    o(x, 156, 3, 3, "ffce6d")
# Bulwark posts and rope rail.
for x in range(12, 298, 12):
    wood(x, 124, 3, 14)
l("cf9357", 10, 126, 298, 121, w=2)
# Paddle box with a forked branch.
o(152, 172, 45, 45, ink)
o(152, 172, 42, 42, "9c4a34")
o(152, 172, 33, 33, "2a1c28")
b(104, 176, 96, 32, "2a1c28")
for a in range(180, 361, 15):
    t = math.radians(a)
    l("d08a4b", 152 + 34 * math.cos(t), 172 + 34 * math.sin(t), 152 + 41 * math.cos(t), 172 + 41 * math.sin(t), w=2)
clear(104, 198, 96, 10)
craft.alpha_composite(h.im, (0, H))
craft.save("assets/steamer.png", optimize=True)

# Smaller craft, waterline at 110: tug, sailing barge, long skiff.
boats = Image.new("RGBA", (160 * 3, 128))
h.start(160, 128)
b(82, 24, 14, 58, ink)
b(83, 24, 12, 58, "413744")
b(83, 32, 12, 7, "d8893d")
b(80, 21, 18, 5, ink)
plaster(46, 56, 34, 28, "e3c08a")
b(51, 62, 24, 11, ink)
b(52, 63, 22, 9, "ffcb6a")
wood(42, 51, 42, 6)
p(ink, 14, 82, 148, 78, 136, 118, 28, 118)
p("33545a", 17, 85, 144, 81, 133, 116, 30, 116)
l("e0a355", 15, 84, 146, 80, w=3)
for x in range(32, 136, 21):
    o(x, 99, 7, 7, ink)
    o(x, 99, 4, 4, "33545a")
boats.alpha_composite(h.im, (0, 0))
h.start(160, 128)
b(78, 2, 4, 90, oak)
p("a4552f", 84, 8, 84, 76, 138, 74)
p("d98a4a", 84, 12, 84, 70, 122, 70)
p("b9683b", 75, 14, 75, 74, 32, 76)
for j in range(24, 74, 12):
    l("7c3c2c", 85, j, 86 + (j - 8) * 0.7, j, w=1)
p(ink, 10, 80, 152, 80, 134, 118, 26, 118)
p("7b4630", 14, 83, 147, 83, 131, 116, 28, 116)
for j in (90, 98, 106):
    l("a9673f", 18 + (j - 90) // 2, j, 143 - (j - 90) // 2, j)
for x in (46, 60, 100, 112):
    b(x, 70, 13, 11, ink)
    b(x + 1, 71, 11, 9, "c08a4d")
boats.alpha_composite(h.im, (160, 0))
h.start(160, 128)
p(ink, 22, 94, 140, 94, 124, 118, 38, 118)
p("8a4c33", 26, 97, 135, 97, 122, 116, 40, 116)
l("dc9a58", 24, 96, 137, 96, w=2)
l("b27a4c", 56, 78, 34, 116, w=2)
l("b27a4c", 100, 78, 122, 116, w=2)
boats.alpha_composite(h.im, (320, 0))
boats.save("assets/craft.png", optimize=True)

street = Image.open("assets/street.png").convert("RGBA")
tree = Image.open("assets/tree.png").convert("RGBA")
leaves = Image.open("assets/leaves.png").convert("RGBA")
tree.alpha_composite(leaves.resize((128, 150), 0), (6, 22))


def rise(x):
    return 246 + 9 * math.sin(x / 171) + 5 * math.sin(x / 57 + 2)


def haze(im, col, k):
    veil = Image.new("RGBA", im.size, tuple(int(col[i : i + 2], 16) for i in (0, 2, 4)) + (round(k * 255),))
    return Image.composite(Image.alpha_composite(im, veil), im, im.getchannel("A"))


def quarter(name, width, ash):
    """One continuous plane at 0.64 of camera speed. Everything stands on it."""
    r.seed(91 + ash)
    h.start(width, 300)
    soil = ["4a2a30", "633438", "7b4338"] if ash else ["3f7a4c", "5b9a4c", "83b750"]
    plane = h.im
    things = []
    x = 14
    k = 0
    while x < width - 20:
        kind = k % 7
        size = 84 + (k * 37) % 52
        if k % 5 == 2:
            mark = [1, 0, 2, 3, 0][(k // 5) % 5]
            n = 108 + (k * 13) % 26
            art = sheet.crop((mark * 192, 288 * (ash and k % 2), mark * 192 + 192, 288 * (ash and k % 2) + 288))
            things.append((x, art.resize((n, round(n * 1.5)), 0), n, mark == 1 and not (ash and k % 2)))
            x += round(n * 0.72)
        else:
            row = [0, 1, 0, 2][k % 4] if ash else 0
            art = street.crop((kind * 192, row * 192, kind * 192 + 192, row * 192 + 192))
            things.append((x, art.resize((size, size), 0), size, False))
            x += round(size * 0.86)
        k += 1
    mills = []
    # Slope behind the houses, then houses, then a lip that beds their footings.
    for x in range(width):
        y = round(rise(x)) - 9
        b(x, y, 1, 300 - y, soil[0])
    for i in range(width // 46):
        x = i * 46 + r.randrange(20)
        n = r.randrange(66, 104)
        art = trees.crop(((i % 3) * 160, 0, (i % 3) * 160 + 160, 192)) if ash else tree
        art = art.resize((round(n * 0.83), n), 0)
        plane.alpha_composite(art, (x, round(rise(min(width - 1, x + n // 2.4))) - n - 1)) if x + n < width else None
    for x, art, n, mill in things:
        y = round(min(rise(x + n * f) for f in (0.2, 0.5, 0.8)))
        if x + n < width:
            plane.alpha_composite(art, (x, y + 7 - art.height))
            if mill:
                mills.append((x + n // 2, y + 7 - art.height + round(106 * n / 192), round(n / 192, 2)))
    for x in range(width):
        y = round(rise(x)) + 2
        b(x, y, 1, 300 - y, soil[1])
        b(x, y, 1, 2, soil[2])
        if r.random() < 0.55:
            b(x, y - r.randrange(1, 5), 1, 4, soil[r.choice([1, 2])])
    for _ in range(width // 3):
        x = r.randrange(width)
        y = round(rise(x)) + r.randrange(6, 48)
        b(x, y, r.randrange(3, 13), 2, soil[r.choice([0, 0, 2])])
    for i in range(width // 21):
        x = i * 21 + r.randrange(9)
        y = round(rise(min(x, width - 1)))
        if ash:
            for _ in range(5):
                o(x + r.randrange(-7, 8), y + r.randrange(0, 5), 4, 3, r.choice(["51313a", "7a4540", "301e2d"]))
        elif i % 3:
            herb(x, y + 1, 15, 9)
        elif i % 2:
            for j in (0, 9, 18):
                wood(x + j, y - 9, 3, 13)
            l(oak, x, y - 5, x + 20, y - 5, w=2)
    plane = haze(plane, "6d3b4b" if ash else "9fd0cb", 0.36 if ash else 0.3)
    plane.quantize(160, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save("assets/" + name + ".png", optimize=True)
    print(name, "mills", mills)


quarter("quarter", 1720, 0)
quarter("quarter-ash", 2620, 1)


def skyline(name, ash):
    """The farthest inhabited ridge, 0.29 of camera speed."""
    r.seed(5)
    h.start(1540, 300)
    far = "40304a" if ash else "7fb0b8"
    near = "33253c" if ash else "6aa0a5"
    lit = "ff9d4a" if ash else "f5e3a4"
    for x in range(1540):
        y = round(212 + 16 * math.sin(x / 150) + 7 * math.sin(x / 47))
        b(x, y, 1, 300 - y, far)
    ground = lambda x: round(212 + 16 * math.sin(x / 150) + 7 * math.sin(x / 47))
    mills = []
    for i in range(120):
        x = i * 13 + r.randrange(6)
        town = ash or 560 < x < 860
        if not town and i % 6:
            continue
        n = r.randrange(10, 34) if town else 12
        y = ground(min(x, 1539)) - n
        w = r.randrange(9, 17)
        b(x, y, w, n + 8, near)
        p(near, x - 3, y + 1, x + w // 2, y - r.randrange(6, 13), x + w + 2, y + 1)
        if r.random() < 0.7:
            b(x + 3, y + 5, 2, 3, lit)
    for x, n in ((180, 60), (610, 88), (660, 112), (712, 78), (1010, 66), (1300, 92), (1360, 70)):
        if not ash and not 560 < x < 860:
            n = 34
            b(x, ground(x) - n, 9, n + 6, near)
            p(near, x - 2, ground(x) - n, x + 4, ground(x) - n - 8, x + 11, ground(x) - n)
            mills.append((x + 4, ground(x) - n - 1))
            continue
        y = ground(x) - n
        b(x, y, 17, n + 8, near)
        b(x - 3, y, 23, 5, near)
        p(near, x - 4, y, x + 8, y - 30, x + 21, y)
        for j in range(3):
            b(x + 7, y + 12 + j * 15, 3, 6, lit)
    a, e = (0, 1540) if ash else (548, 874)
    for x in range(a, e):
        y = ground(x) - 9
        b(x, y + (0 if x % 12 < 7 else 4), 1, 26, near)
    h.im.quantize(32, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save("assets/" + name + ".png", optimize=True)
    print(name, "mills", mills)


skyline("skyline", 0)
skyline("skyline-ash", 1)
