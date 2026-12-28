"""Draw the original pixel plates and animation cels. Run from repository root."""

import math
import random as r
from PIL import Image, ImageDraw

r.seed(31)


def start(w=640, h=360):
    global im, d
    im = Image.new("RGBA", (w, h))
    d = ImageDraw.Draw(im)


def save(name):
    im.save("assets/" + name + ".png", optimize=True)


def box(x, y, w, h, c):
    d.rectangle((x, y, x + w - 1, y + h - 1), "#" + c)


def poly(c, *points):
    d.polygon(points, "#" + c)


def line(c, *points, w=1):
    d.line(points, "#" + c, width=w)


def oval(x, y, a, b, c):
    d.ellipse((x - a, y - b, x + a, y + b), "#" + c)


def mix(a, b, t):
    return "".join(
        "%02x" % round(int(a[i : i + 2], 16) * (1 - t) + int(b[i : i + 2], 16) * t)
        for i in (0, 2, 4)
    )


def sky(stops):
    for (y, c), (end, col) in zip(stops, stops[1:]):
        for j in range(y, end):
            box(0, j, im.width, 1, mix(c, col, ((j - y) // 3 * 3) / (end - y)))


def pine(x, y, h, c):
    box(x - h // 64, y - h, max(1, h // 35), h, c)
    for i in range(2, h, max(2, h // 24)):
        for s in [-1, 1]:
            a = x + s * int((i**0.7) * h**0.3 * r.uniform(0.07, 0.18))
            b = y - h + i
            poly(c, x, b - h // 8, a, b, x, b - h // 24, x, b + h // 20)
            line(c, a, b, a - s * r.randint(1, max(1, h // 24)), b + 2)


def ridge(points, c, trees=0):
    for (x, y), (end, b) in zip(points, points[1:]):
        v = 0
        for j in range(x, end):
            v = v * 0.87 + r.uniform(-1.8, 1.8)
            top = round(y + (b - y) * (j - x) / (end - x) + v)
            box(j, top, 1, im.height - top, c)
            if trees and r.random() < 0.34:
                pine(j, top + 3, r.randint(trees // 3, trees), c)


def cloud(x, y, n, c):
    for i in range(n):
        a = r.randint(-50, 50)
        oval(x + a, y - r.randint(0, 9), r.randint(9, 34), r.randint(1, 3), c)


def wolf(x, y, c, edge):
    # Raised muzzle, swept fur and a low tail
    pts = [
        (0, 0),
        (5, -3),
        (6, -14),
        (4, -26),
        (-1, -36),
        (-3, -43),
        (-8, -40),
        (-6, -46),
        (-14, -43),
        (-10, -51),
        (-15, -50),
        (-13, -57),
        (-18, -62),
        (-20, -69),
        (-25, -72),
        (-30, -80),
        (-28, -83),
        (-18, -76),
        (-11, -75),
        (-4, -73),
        (2, -84),
        (3, -70),
        (10, -80),
        (9, -65),
        (17, -53),
        (13, -54),
        (23, -42),
        (19, -43),
        (29, -36),
        (47, -31),
        (55, -28),
        (66, -26),
        (76, -20),
        (88, -4),
        (96, 0),
        (85, 1),
        (90, 5),
        (79, 1),
        (80, 5),
        (69, -2),
        (64, -11),
        (62, -4),
        (64, 3),
        (65, 7),
        (57, 7),
        (57, -1),
        (49, -12),
        (44, -19),
        (45, -12),
        (41, -5),
        (41, 4),
        (34, 4),
        (36, 0),
        (36, -9),
        (33, -15),
        (21, -17),
        (15, -24),
        (13, -17),
        (12, -2),
        (11, 2),
        (1, 2),
    ]

    def loc(ps):
        return [n for a, b in ps for n in (x + a, y + b)]

    poly(c, *loc(pts))
    for a, b in [(0, 15), (17, 19), (20, 21), (24, 32)]:
        line(edge, *loc(pts[a : b + 1]))
    for ps in [
        [(-11, -70), (-8, -69), (-11, -69)],
        [(-1, -64), (-6, -55), (0, -59), (-6, -51)],
        [(3, -38), (9, -32), (6, -30)],
    ]:
        poly(edge, *loc(ps))


start(960, 540)
sky([(0, "17131f"), (110, "633139"), (216, "cf6741"), (310, "ffbe62"), (540, "69323a")])
for i in range(270):
    x = r.randrange(960)
    y = r.randrange(270)
    box(x, y, 1, 1, r.choice(["ffc879", "df9550", "ffe1a0"]))
for rad, c in [
    (144, "dd723e"),
    (137, "ed8c46"),
    (130, "ffac51"),
    (124, "ffcb69"),
    (119, "ffda81"),
]:
    oval(677, 214, rad, rad, c)
for i in range(130):
    y = r.randrange(104, 296)
    x = r.choice([r.randrange(360, 567), r.randrange(785, 1060)])
    cloud(
        x,
        y,
        r.randrange(2, 10),
        r.choice(
            ["a64736", "9d443a", "d9643c", "ec8b45"]
            if y > 178
            else ["73313a", "8b3a39", "a74c3a"]
        ),
    )
for i in range(6):
    x, y = [(559, 174), (538, 165), (566, 151), (510, 191), (597, 164), (607, 138)][i]
    line(
        "57272a", x - 6, y - 2, x - 2, y - 1, x, y + 2, x + 3, y - 2, x + 6, y - 3, w=2
    )
for j, (col, trees) in enumerate(
    [("b85137", 0), ("903739", 7), ("672935", 15), ("412032", 31), ("281827", 60)]
):
    ridge(
        [
            (0, 243),
            (358, 198 + j * 30),
            (470, 241 + j * 35),
            (536, 220 + j * 49),
            (645, 296 + j * 33),
            (724, 280 + j * 33),
            (870, 207 + j * 26),
            (960, 188 + j * 19),
        ],
        col,
        trees,
    )
dark = "100f18"
ridge(
    [
        (0, 337),
        (396, 520),
        (516, 510),
        (620, 440),
        (699, 427),
        (736, 402),
        (782, 383),
        (859, 398),
        (960, 324),
    ],
    dark,
    42,
)
poly(
    dark,
    594,
    321,
    641,
    313,
    679,
    315,
    703,
    320,
    732,
    314,
    784,
    315,
    847,
    344,
    940,
    333,
    958,
    535,
    687,
    526,
    650,
    453,
    649,
    405,
    634,
    375,
    615,
    359,
    612,
    342,
    592,
    330,
)
line("fa9e52", 595, 320, 640, 312, 680, 314, 707, 319)
for i in range(320):
    x = r.randrange(614, 856)
    y = r.randrange(321, 458)
    if im.getpixel((x, y))[:3] != (16, 15, 24):
        continue
    if x < 662 + (y - 360) * 0.4 and y > 350:
        continue
    a = r.randrange(1, 17)
    line(
        r.choice(["39202b", "261823", "1f1723", "53242a"]),
        x,
        y,
        x + a,
        y - r.randrange(1, 6),
    )
for i in range(100):
    x = r.randint(693, 830)
    y = 321 + max(0, x - 769) // 3
    line(dark, x, y, x + r.randrange(-7, 6), y - r.randrange(3, 17))
wolf(652, 313, dark, "f69e4f")
for x, y, h in [
    (948, 410, 422),
    (895, 374, 245),
    (851, 354, 141),
    (789, 340, 93),
    (486, 527, 149),
    (388, 488, 308),
    (433, 520, 236),
]:
    pine(x, y, h, dark)
for x in range(960):
    t = min(1, max(0, (x - 290) / 306))
    for y in range(540):
        p = im.getpixel((x, y))
        k = t * t * (3 - 2 * t)
        n = r.randint(-3, 3)
        im.putpixel(
            (x, y),
            tuple(
                max(0, min(255, int(a * k + b * (1 - k)) + n))
                for a, b in zip(p, [24, 17, 20])
            )
            + (255,),
        )
save("cover")

start()
sky([(0, "499bc9"), (150, "97dadd"), (275, "ffedb7"), (360, "d8e6bd")])
for a, c in [(35, "ffe6a3"), (31, "fff2bb"), (28, "fffbda")]:
    oval(465, 79, a, a, c)
for i in range(14):
    x, y = r.randrange(640), r.randrange(60, 180)
    for j in range(10):
        a, b = x + r.randrange(-46, 47), y - r.randrange(12)
        oval(a, b, r.randint(10, 36), r.randint(3, 14), "fff6cf")
        box(a - 14, b + 5, 38, 3, "e3f0d4")
save("sky")
start()
for i, c in enumerate(["8abee0", "75b4bc", "56959d"]):
    ridge(
        [
            (j, round(154 + 32 * i + math.cos(j * math.pi / 160 + i) * 31))
            for j in range(0, 641, 20)
        ],
        c,
        8 * i,
    )
save("hills")
start()
ridge(
    [(j, int(244 + 14 * math.sin(j * math.pi / 80))) for j in range(0, 641, 16)],
    "3c756e",
    53,
)
ridge([(0, 247), (210, 266), (512, 242), (640, 247)], "76a44d", 9)
for i in range(500):
    box(
        r.randrange(640),
        r.randrange(266, 290),
        r.randrange(2, 16),
        2,
        r.choice(["a4c558", "609644", "c2cf68"]),
    )
save("woods")

start(160, 192)
poly(
    "412939",
    57,
    191,
    69,
    182,
    74,
    119,
    32,
    63,
    77,
    101,
    82,
    51,
    95,
    48,
    89,
    116,
    133,
    72,
    91,
    138,
    93,
    179,
    106,
    191,
)
line("925237", 68, 190, 77, 171, 79, 118, 54, 83, w=5)
line("613535", 89, 180, 85, 132, 114, 94, w=4)
for x, y, a in [
    (43, 82, 39),
    (120, 83, 36),
    (84, 68, 49),
    (38, 54, 29),
    (119, 48, 30),
    (76, 37, 36),
]:
    for i, c in enumerate(["173e42", "225848", "307047", "548b40", "84ad42", "c4ce55"]):
        for j in range(64):
            ang = r.random() * 6.28
            rad = a * r.random() * 0.89
            u = x + math.cos(ang) * rad - i
            v = y + math.sin(ang) * rad * 0.66 - i * 5 + 12
            oval(u, v, r.randrange(3, 10), r.randrange(2, 7), c)
            box(u - 7, v - 6, 3, 2, c)
save("tree")


def planks(x, y, w, h):
    box(x, y, w, h, "44272b")
    for i in range(x, x + w - 4, 6):
        box(i, y, 5, h, r.choice(["6b4033", "935437", "7e4832"]))
        box(i, y, 1, h, "ac6a40")


def stone(x, y, w, h):
    box(x, y, w, h, "39313a")
    for j in range(0, h, 7):
        for i in range((j // 7 % 2) * -5, w, 13):
            a = x + max(0, i)
            n = min(i + 12, w) - max(0, i)
            box(a, y + j, n, 6, r.choice(["74615a", "796e62", "695352"]))
            box(a, y + j, n - 1, 1, "bda27b")


def window(x, y):
    box(x - 3, y - 3, 27, 32, "543036")
    box(x, y, 21, 25, "302735")
    for i in (0, 11):
        for j in (0, 13):
            box(x + i, y + j, 9, 11, "ffc161")
            box(x + i, y + j, 9, 4, "ffe79b")
    box(x - 5, y + 27, 31, 3, "945439")


def house(broken):
    start(192, 144)
    stone(14, 120, 164, 24)
    if not broken:
        box(15, 60, 162, 60, "efcd94")
        for i in [15, 61, 122, 171]:
            box(i, 60, 7, 65, "603039")
            line("703b30", i + 3, 96, i + 24, 65, w=5)
            line("733d32", i + 3, 96, i - 17, 65, w=5)
        stone(139, 12, 19, 47)
        box(135, 9, 26, 6, "733f35")
        poly("512835", 0, 74, 39, 14, 146, 14, 191, 74)
        for i in range(39, 148):
            a = i + (i - 92) * 0.68
            line(
                r.choice(["bb632f", "e19439", "ffd062", "9f4c2f"]),
                i,
                14,
                a,
                68 + r.randrange(6),
                w=2,
            )
        for y in (15, 31, 50, 66):
            line("79342a", 48 - y * 0.69, y, 134 + y * 0.79, y, w=2)
        poly("592c2e", 53, 72, 94, 21, 133, 72)
        poly("efcc89", 64, 67, 94, 32, 123, 67)
        box(90, 34, 6, 36, "62342c")
        box(18, 72, 158, 6, "512936")
        window(31, 88)
        window(137, 88)
        box(75, 89, 37, 55, "412433")
        planks(79, 93, 30, 51)
        box(80, 103, 28, 3, "472932")
        box(80, 135, 28, 3, "472932")
        oval(102, 119, 2, 2, "ffcd59")
        for x in (31, 126, 156):
            for i in range(18):
                oval(
                    x + r.randrange(18),
                    77 + r.randrange(17),
                    2,
                    3,
                    r.choice(["405d35", "789435", "a9b646"]),
                )
    else:
        for i in range(13):
            x = r.randint(13, 156)
            y = r.randint(66, 135)
            line("362434", x, 139, x + r.randrange(-23, 22), y, w=9)
        for i in range(110):
            x = r.randrange(10, 182)
            y = 132 - r.randrange(1, int(abs(x - 96) * 0.58) + 10)
            oval(x, y, 7, 4, r.choice(["4c3436", "2a2131", "775245"]))
        line("5e3530", 21, 71, 115, 135, w=11)
        line("bb6037", 20, 65, 114, 129, w=2)
    save("ruin" if broken else "house")


house(False)
house(True)
start(256, 64)
poly("414356", 1, 63, 6, 37, 19, 26, 41, 24, 57, 39, 62, 63)
poly("73766a", 2, 60, 8, 39, 25, 32, 46, 33, 42, 51, 31, 59)
poly("a6a180", 7, 39, 18, 25, 40, 23, 55, 35, 27, 32)
stone(70, 39, 52, 25)
for x in [76, 114]:
    box(x, 12, 5, 29, "573432")
poly("713931", 64, 19, 95, 2, 127, 19)
line("f8bd5d", 64, 18, 95, 1, 127, 18, w=3)
for y in (41, 55):
    box(128, y, 64, 5, "855036")
for x in (130, 162, 185):
    planks(x, 31, 6, 33)
for i in range(260):
    x = r.randint(196, 250)
    y = 60 - r.randrange(1, round(31 - abs(x - 224) * 0.9))
    oval(x, y, 4, 3, r.choice(["30583d", "518535", "83b544"]))
    if i % 7 == 0:
        box(x, y, 3, 3, r.choice(["ffdb65", "ff8362", "fff1cd"]))
save("props")
start(64, 32)
for row in [0, 16]:
    if row:
        r.seed(21)
    box(0, row, 32, 16, "503633" if row else "805134")
    for i in range(75):
        box(
            r.randrange(30),
            row + r.randrange(15),
            3,
            2,
            r.choice(["342638", "663832", "af7042"]),
        )
    box(0, row, 16, 5, "692e32" if row else "689d31")
    for x in range(16):
        box(x, row, 1, r.randrange(1, 5), "ba5632" if row else "c6db59")
    stone(32, row, 16, 16)
    planks(48, row, 16, 16)
save("tiles")
start()
box(0, 0, 640, 360, "211823")
planks(46, 46, 548, 242)
for x in range(50, 600, 88):
    box(x, 47, 9, 243, "44232a")
    line("572a29", x, 110, x + 48, 55, w=9)
for y in [48, 114, 265]:
    box(43, y, 555, 12, "482529")
for x in [111, 139, 402, 430]:
    window(x, 146)
for y in (147, 191):
    box(213, y, 94, 6, "37202a")
    for x in range(216, 298, 18):
        c = r.choice(["857d52", "984535", "d29455"])
        oval(x + 5, y - 7, 6, 6, c)
        box(x + 3, y - 17, 5, 10, c)
        box(x + 2, y - 17, 7, 3, "f0b261")
for x in [250, 335, 405, 485]:
    box(x, 249, 7, 39, "482029")
box(240, 238, 110, 12, "b76b37")
box(254, 230, 14, 8, "ffe3aa")
box(387, 227, 111, 33, "415067")
box(387, 225, 111, 9, "f2d7a0")
box(387, 257, 111, 8, "68312d")
box(507, 178, 58, 110, "372431")
planks(511, 181, 48, 107)
oval(518, 236, 3, 3, "fcce65")
for y in range(288, 322, 9):
    box(36, y, 565, 8, "643330")
    box(36, y, 565, 2, "bd7542")
save("room")


def person(x, y, i, k):
    child = i == 0 or i == 4
    bent = i == 0 and k in [7, 12] or i != 0 and frame == 3
    move = i == 0 and k in [1, 2] or i == 4 and frame == 2
    wave = [0, 4, 6, 4, 0, -4, -6, -4][frame] if move else 1
    rise = 11 if bent else (frame * 3 if k == 10 else 0)
    h = (28 if child else 42) - rise
    if i == 4:
        h -= 4
    if k in [3, 6, 9]:
        h -= [1, 4, 2][frame]
    if k == 11:
        h = 18 + int(math.cos(frame) * 2)
    b = y - h - int(frame in (1, 2, 5, 6))
    if k == 13:
        b += 5 - frame
    t = x + (3 if k in [2, 8, 11] or bent else -3 if k == 9 else 0)
    outline = "2a1925"
    hair = ["652e26", "62302d", "cbc5ad", "67392b", "ebaf51", "abc46e"][i]
    tunic = ["29816b", "9f4246", "456482", "ae6036", "5274a1", "34704a"][i]
    for s in (-1, 1):
        foot = x + s * (wave + 1)
        j = y - 3 - (4 if s * wave < 0 or k in [4, 11] else 0)
        if k in [4, 5, 13]:
            foot += s * 4
        if bent or k == 10:
            foot -= 6 * s
        knee = x + (foot - x) // 2 + (5 if bent or move or k in (4, 10, 13) else 0)
        for w, c in [(7, outline), (4, "533241")]:
            line(c, t, b + 9, knee, (b + j + 10) // 2, foot, j, w=w)
        box(foot - 2, j - 1, 7, 4, outline)
        box(foot - 1, j - 1, 5, 2, "a65632")
    hem = b + (13 if child else 21)
    if i in [1, 4, 5]:
        hem += 6
    poly(outline, t - 6, b, t + 6, b, t + 9, hem, t - 9, hem)
    poly(tunic, t - 5, b, t + 5, b, t + 7, hem - 2, t - 7, hem - 2)
    box(t + 2, b + 4, 3, hem - b - 6, "fcd577" if i != 1 else "ffedcc")
    box(t - 6, b + 8, 13, 2, "673026")
    box(t + 2, b + 8, 3, 2, "ffc553")
    arm = t - wave if move else t + 5
    reach = k in [8, 11, 13] or (i and frame == 2)
    if reach:
        arm = t + 10 + min(frame, 2) * 2
    a = b + (2 if reach else 10)
    if i == 5 or k == 13:
        a -= 13
    if k == 9:
        a -= 14
    line(outline, t - 4, b + 4, arm, a, w=6)
    line(mix(tunic, "ffefb1", 0.25), t - 4, b + 4, arm, a, w=4)
    box(arm - 1, a - 1, 4, 4, "ffb878")
    oval(t, b - 6, 9, 9, outline)
    oval(t, b - 7, 8, 7, hair)
    box(t - 5, b - 10, 13, 10, "db7950")
    box(t, b - 10, 9, 9, "ffbe83")
    box(t + 5, b - 7, 2, 1 if frame == 4 or bent else 4, outline)
    box(t + 8, b - 4, 2, 2, "ffba76")
    box(t + 6, b - 2, 2, 1, "893a2b")
    poly(
        hair,
        t - 10,
        b - 11,
        t - 4,
        b - 14,
        t + 7,
        b - 13,
        t + 10,
        b - 10,
        t + 6,
        b - 10,
        t + 2,
        b - 6,
        t + 2,
        b - 9,
        t - 3,
        b - 4,
        t - 5,
        b - 1,
        t - 10,
        b - 2,
        t - 8,
        b - 6,
    )
    box(t - 5, b - 13, 8, 2, mix(hair, "ffc16b", 0.38))
    box(t - 8, b - 10, 3, 2, mix(hair, "ffc16b", 0.38))
    box(t - 4, b - 5, 3, 3, "ed975e")
    if i in [2, 3]:
        poly(hair, t, b - 3, t + 9, b - 1, t + 6, b + 6)
    if i == 1:
        oval(t - 8, b - 10, 5, 5, hair)
    if not i:
        box(t - 7, b, 14, 4, "b5282a")
        box(t - 6, b, 13, 2, "fa5535")
        f = b + (frame % 3) + (-4 if k in [2, 5] else 3)
        poly("c32d28", t - 5, b, t - 20, f, t - 16, f + 2, t - 20, f + 5, t - 5, b + 4)
        line("ff6934", t - 6, b, t - 20, f)


start(384, 672)
for k, n in enumerate([6, 8, 8, 2, 2, 2, 3, 2, 4, 3, 6, 6, 4, 6]):
    for j in range(8):
        frame = min(j, n - 1)
        person(24 + j * 48, 47 + k * 48, 0, k)
save("flock")
start(192, 320)
for i in range(5):
    for frame in range(4):
        person(24 + 48 * frame, 63 + i * 64, i + 1, -1)
save("people")
start(128, 24)
for j in range(4):
    x = 32 * j
    poly("d5e9e7", x + 1, 12, x + 18, 12, x + 23, 8, x + 26, 15, x + 16, 19, x + 2, 16)
    oval(x + 23, 11, 4, 4, "fffaed")
    box(x + 24, 10, 2, 2, "302536")
    box(x + 27, 12, 4, 2, "f1a048")
    poly(
        "fffbed",
        x + 11,
        15,
        x + 3,
        [0, 6, 20, 8][j],
        x + 16,
        [4, 8, 22, 10][j],
        x + 20,
        14,
    )
save("bird")
start(128, 48)
for j in range(4):
    for k, c in enumerate(["bb2c24", "f45522", "ff9822", "ffe474"]):
        for a in range(6):
            x = j * 32 + r.randint(6, 25)
            poly(
                c,
                x - 5,
                47,
                x + 4,
                47,
                x + r.randint(-6, 6),
                r.randint(1, 16) + k * 10,
                x - 4,
                37,
            )
save("fire")
start(160, 256)
for s in [1, -1]:
    x = 80 + s * 24
    for y in [116, 168]:
        box(x - 16, y, 32, 73, "191a26")
        box(x - 10, y, 10, 64, "464556")
        box(x - 7, y, 3, 57, "7b6870")
    oval(x, 177, 19, 20, "161623")
    oval(x, 176, 14, 15, "4f4953")
    oval(x, 176, 9, 9, "262533")
    box(x - 24, 232, 48, 24, "161621")
    box(x - 21, 235, 42, 9, "44404a")
    a = 80 + s * 54
    line("1c1b2a", a, 66, a + 9 * s, 146, a, 182, w=26)
    line("565361", a, 66, a + 9 * s, 146, a, 182, w=6)
    oval(a, 63, 24, 30, "282734")
    oval(a, 60, 20, 20, "484450")
    oval(a, 62, 12, 13, "242334")
poly("191924", 30, 36, 130, 36, 114, 133, 47, 133)
for i in range(5):
    box(46 + i * 2, 52 + i * 14, 68 - i * 4, 10, "454350")
    box(46 + i * 2, 52 + i * 14, 68 - i * 4, 2, "766770")
box(69, 48, 22, 43, "992934")
poly("ead6ac", 71, 81, 86, 55, 86, 65, 71, 84)
box(53, 6, 54, 36, "181825")
box(58, 2, 44, 10, "4d4953")
box(57, 19, 46, 9, "8f2127")
box(61, 20, 38, 5, "ff4331")
box(67, 21, 26, 2, "ffe492")
save("giant")
start(224, 80)
poly("24212c", 1, 0, 43, 19, 54, 41, 2, 57, 12, 28)
oval(119, 29, 104, 29, "191825")
oval(118, 25, 102, 24, "3a3641")
oval(120, 16, 87, 14, "61535a")
for x in range(36, 211, 18):
    h = int(26 * math.sqrt(1 - ((x - 119) / 104) ** 2))
    box(x, 29 - h, 3, h * 2, "221e2a")
box(29, 30, 187, 4, "1b1b27")
box(74, 51, 91, 14, "181823")
for x in range(81, 160, 9):
    box(x, 55, 4, 2, "ffa353")
box(111, 2, 23, 48, "992934")
poly("f9d694", 114, 36, 131, 13, 131, 22, 114, 40)
save("ship")
start(128, 48)
poly("33212a", 0, 13, 127, 13, 102, 44, 23, 44)
for j in range(4):
    box(7 + j * 5, 16 + j * 7, 112 - j * 10, 5, "95482f")
save("boat")
