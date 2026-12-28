"""Deterministic materials for the five planes of the Grex settlement."""

import random as r
from PIL import Image, ImageDraw

r.seed(12)
ink = "322433"
oak = "602e2b"
sun = "e0a355"
dark = "432736"
cream = "ffe5ab"


def start(w, h):
    global im, d
    im = Image.new("RGBA", (w, h))
    d = ImageDraw.Draw(im)


def b(x, y, w, h, c):
    d.rectangle((x, y, x + w - 1, y + h - 1), "#" + c)


def p(c, *q):
    d.polygon(q, "#" + c)


def l(c, *q, w=1):
    d.line(q, "#" + c, width=w)


def o(x, y, a, h, c):
    d.ellipse((x - a, y - h, x + a, y + h), "#" + c)


def wood(x, y, w, h):
    b(x, y, w, h, ink)
    b(x + 1, y, w - 2, h - 2, oak)
    if w > h:
        b(x, y, w, 1, "ae6137")
    else:
        b(x + 1, y, 1, h, "ae6137")
    for i in range(0, max(w, h), 14):
        b(x + (i if w > h else 2), y + (2 if w > h else i), 2, 2, "cf8346")


def stone(x, y, w, h):
    b(x, y, w, h, "4f3d43")
    for j in range(0, h - 5, 6):
        for i in range(j % 12, w - 10, 12):
            b(x + i, y + j, 11, 5, r.choice(["896256", "746065", "99765f"]))
            b(x + i, y + j, 10, 1, "dbad79")


def herb(x, y, w, n):
    for i in range(n):
        a = x + r.randrange(w)
        t = y + r.randint(-4, 4)
        o(a, t, 3, 3, r.choice(["213e39", "356539", "678c37"]))
        b(a - 1, t - 3, 2, 2, r.choice(["c6d858", "ffca4b", "ee6354", "ffebbe"]))


def window(x, y, h=28):
    b(x - 3, y - 2, 26, h + 6, oak)
    b(x - 1, y, 22, h, ink)
    for i in [1, 11]:
        b(x + i, y + 1, 8, h - 3, "a65839")
        b(x + i, y + 2, 8, h - 8, "ffad4a")
        b(x + i, y + 3, 8, h // 2, "ffe792")
        b(x + i + 1, y + 4, 2, 7, "fff4c9")
        b(x + i + 3, y + 1, 1, h - 3, "744037")
    b(x, y + h // 2, 20, 2, oak)
    wood(x - 6, y + h, 32, 4)


def roof(x, y, w, h, rise, col):
    pal = [
        ["66303a", "9b3d30", "c85831", "e88640", "ffba57"],
        ["34293e", "464059", "645469", "836574", "b39283"],
        ["70362c", "a25d32", "c37f35", "dfa246", "ffcf63"],
    ][col]
    for j in range(h):
        a = int(rise * (1 - j / h))
        b(x + a, y + j, w - a * 2, 1, pal[0])
        if j % 6 == 0:
            for i in range(a, w - a - 5, 7):
                b(x + i, y + j, 6, 5, pal[r.choice([1, 2, 2, 3])])
                b(x + i, y + j, 5, 1, pal[4])
                b(x + i, y + j + 1, 1, 3, pal[3])
    # Shingles overlap toward the eaves
    for j in range(0, h - 4, 6):
        a = int(rise * (1 - j / h))
        for i in range(a, w - a - 6, 7):
            b(x + i, y + j, 6, 5, pal[r.choice([1, 2, 2, 3])])
            b(x + i, y + j, 5, 1, pal[4])
            b(x + i, y + j + 1, 1, 3, pal[3])
    if col == 2:
        for i in range(rise, w - rise):
            l(
                r.choice(pal[1:]),
                x + i,
                y,
                x + (i - rise) * w / (w - rise * 2),
                y + h + r.randrange(4),
            )
        for j in [5, h // 2, h - 5]:
            l(pal[0], x + rise * (1 - j / h), y + j, x + w - rise * (1 - j / h), y + j)
    wood(x, y + h, w, 6)


def door(x, y):
    o(x, y, 15, 14, ink)
    b(x - 15, y, 31, 192 - y, ink)
    for i in range(-12, 13, 4):
        v = y - 10 + abs(i) // 2
        b(x + i, v, 3, 192 - v, "8a4432")
        b(x + i, v, 1, 192 - v, "bf6540")
    for j in [y + 5, 183]:
        b(x - 12, j, 24, 3, dark)
    o(x + 8, 173, 2, 2, sun)
    l(sun, x - 6, y - 6, x, y, x + 6, y - 6)


def gable(x, y, w):
    p(ink, x - w, y, x, y - w, x + w, y)
    p(cream, x - w + 6, y - 2, x, y - w + 7, x + w - 6, y - 2)
    for s in [-1, 1]:
        l(oak, x + s * w, y, x, y - w, w=6)
        l(sun, x + s * w, y - 3, x, y - w - 3, w=2)
        l(oak, x, y, x + s * w * 0.46, y - w * 0.46, w=4)
    wood(x - 3, y - w + 5, 6, w - 3)


def main():
    r.seed(12)
    atlas = Image.new("RGBA", (192 * 7, 576))
    for i, (x, y, h, k, col) in enumerate(
        [
            (24, 114, 44, 21, 2),
            (13, 120, 41, 13, 0),
            (17, 88, 42, 21, 1),
            (22, 106, 60, 28, 2),
            (43, 67, 57, 44, 1),
            (10, 86, 54, 16, 0),
            (29, 127, 36, 14, 1),
        ]
    ):
        start(192, 192)
        w = 192 - 2 * x
        b(
            x,
            y,
            w,
            192 - y,
            ["d19a61", "edd190", "e8bf85", "f6d795", "c39678", "dab38a", "b5835f"][i],
        )
        for j in range(120):
            b(
                r.randrange(x, x + w - 6),
                r.randrange(y, 191),
                r.randrange(2, 6),
                2,
                "b17b56",
            )
        stone(x, 173, w, 19)
        for a in [x, x + 42, x + w - 48, x + w - 6]:
            wood(a, y, 6, 184 - y)
        for s in [-1, 1]:
            a = 96 + s * (w // 2 - 3)
            l(oak, a, y + 34, a - 32 * s, y, w=5)
            l(oak, a, y + 36, a - 31 * s, y + 68, w=5)
        wood(x, y + 4, w, 6)
        if i != 4:
            stone(x + 19, y - h - 16, 17, 54)
            wood(x + 16, y - h - 18, 23, 6)
        roof(x - 10, y - h, w + 20, h, k, col)
        if i == 4:
            o(96, 102, 27, 27, dark)
            o(96, 102, 23, 23, "e6b66c")
            l(ink, 81, 93, 96, 102, 99, 82, w=3)
            for a in (55, 117):
                window(a, 139)
            wood(92, 1, 6, 18)
        else:
            for a in (x + 13, x + w - 34):
                window(a, 137, 23)
                if y < 100:
                    window(a, 105, 19)
                herb(a - 4, 165, 30, 15)
            if i in [2, 3, 5]:
                gable(92, y + 1, 37)
                if i == 5:
                    window(85, 65, 18)
                if i == 2:
                    window(87, 103, 18)
                    for j in range(40, 157, 8):
                        wood(j, 118, 4, 16)
                    wood(34, 115, 132, 4)
                    wood(33, 133, 134, 5)
        door(96, 150 if i != 4 else 158)
        if i == 1:
            for j in range(16):
                a = x + j * 10
                c = cream if j % 2 else "b43335"
                p(c, a, 124, a + 10, 124, a + 13, 141, a - 3, 141)
                o(a + 5, 141, 6, 4, c)
            wood(x - 4, 170, w + 8, 17)
            for j in range(95):
                a = r.randrange(x, x + w)
                o(
                    a,
                    r.randrange(161, 171),
                    3,
                    3,
                    ["e58129", "a0c742", "ce4431"][(a // 38) % 3],
                )
        if i == 2:
            wood(135, 75, 53, 5)
            l(ink, 178, 79, 178, 94, w=2)
            o(178, 102, 13, 14, dark)
            o(178, 102, 11, 12, "387465")
            l(cream, 171, 102, 185, 102, w=4)
            l(cream, 178, 95, 178, 109, w=4)
        if i == 3:
            for x0 in (26, 135):
                for j in range(32):
                    herb(x0 + int(j * 0.12), 109 + min(j, 25), 20, 3)
        if i == 6:
            for a in (56, 136):
                o(a, 171, 17, 17, oak)
                o(a, 171, 13, 13, "bc7747")
        for damage in range(3):
            if damage:
                for a in [36, 120, 152]:
                    l(ink, a, 102, a + 5, 121, a - 6, 130, a + 4, 144, a - 7, 172, w=2)
                lineY = y + 6 if damage == 1 else 152
                for a in range(0, 192, 6):
                    d.rectangle((a, 0, a + 5, lineY + r.randrange(-18, 16)), (0, 0, 0, 0))
                for j in range(5):
                    a = r.randrange(30, 165)
                    l("3b232e", a, 192, a + r.randrange(-23, 31), lineY - 24, w=7)
                for j in range(110):
                    o(
                        r.randrange(13, 177),
                        r.randrange(177 - 12 * damage, 191),
                        6,
                        4,
                        r.choice(["51313a", "7a4540", "301e2d"]),
                    )
            atlas.alpha_composite(im, (i * 192, damage * 192))
    atlas.save("assets/street.png")

    start(640, 360)
    for i in range(64):
        x = i * 10
        y = 210 + r.randrange(-22, 18)
        b(x, y, 17, 238 - y, "587582")
        p("456372", x - 3, y, x + 8, y - r.randrange(7, 35), x + 19, y)
        for j in range(3):
            b(x + 3 + j * 4, y + 5, 2, 4, "dc9d54")
    for x, y in [(48, 154), (292, 138), (330, 164), (539, 167)]:
        b(x, y, 22, 225 - y, "52617a")
        p("414957", x - 4, y, x + 11, y - 45, x + 26, y)
        for j in range(3):
            b(x + 3 + j * 6, y + 6, 3, 9, "f8bb67")
    im.save("assets/towers.png")
    start(256, 80)
    for j in range(82):
        x = r.randrange(32, 228)
        y = int(49 - abs(115 - x) * 0.18)
        o(x, 66 - r.randrange(0, y), r.randrange(7, 30), r.randrange(6, 14), "ffe8ba")
    for j in range(55):
        x = r.randrange(24, 233)
        o(x, r.randrange(50, 64), r.randrange(4, 23), r.randrange(3, 10), "f6b994")
    im.save("assets/cloud.png")
    start(256, 96)
    for i in range(32):
        x = i * 8
        b(x, 0, 8, 96, "562f30")
        for j in range(23):
            a = r.randrange(11, 96)
            b(
                x,
                a,
                r.randrange(3, 10),
                r.randrange(2, 5),
                r.choice(["452933", "683632", "773d2f", "885238"]),
            )
        b(x, 0, 8, r.randrange(10, 16), "9e6339")
        b(x, 0, 8, r.randrange(4, 10), "d89647")
        b(x, 0, 8, 2, "ffde85")
    for j in range(100):
        b(r.randrange(255), r.randrange(10), 3, 1, r.choice(["fce69e", "a95e36"]))
    im.save("assets/earth.png")
    start(160, 192)
    for j in range(3):
        for i in range(190):
            x = r.randrange(12, 148)
            y = r.randrange(12, 83)
            if ((x - 80) / 74) ** 2 + ((y - 48) / 44) ** 2 > 1:
                continue
            o(x, y - j * 3, 12, 8, ["183e44", "246359", "498741"][j])
            herb(x - 9, y - 7, 18, 3)
    im.save("assets/leaves.png")
    start(640, 360)
    for x in range(50, 570, 60):
        for j in range(90):
            b(x + r.randrange(50), r.randrange(75, 270), 2, r.randrange(2, 16), "79402d")
    for x in [121, 145, 409, 442]:
        l("dd9565", x, 125, x - 7, 155, x + 2, 181, w=4)
        b(x - 5, 118, 12, 10, "823323")
    for x in range(180, 389, 17):
        l(oak, x, 64, x, 91, w=2)
        herb(x - 4, 95, 8, 12)
    for x in [217, 313, 482]:
        wood(x, 73, 7, 210)
        l(oak, x, 101, x + 40, 58, w=6)
    stone(49, 173, 52, 115)
    b(56, 213, 38, 74, ink)
    wood(45, 194, 59, 8)
    b(210, 287, 231, 13, "922f2d")
    for x in range(212, 438, 10):
        p(sun, x, 293, x + 4, 289, x + 9, 293, x + 4, 297)
    wood(388, 249, 109, 8)
    for x in range(391, 489, 10):
        l(sun, x, 246, x + 4, 241, x + 9, 246)
    for x in (263, 276, 324):
        b(x, 224, 4, 14, "ffce7b")
        b(x, 221, 3, 4, "fff7bd")
    # Folded bolster for the head and shoulders.
    o(429, 222, 19, 6, "9e6146")
    o(429, 221, 18, 5, "e8b670")
    o(431, 220, 13, 4, "ffe8b4")
    im.save("assets/hearth.png")


if __name__ == "__main__":
    main()
