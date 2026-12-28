"""Riveted engine parts and a sky freighter. Original RGBA pixel plates."""

from PIL import Image, ImageDraw
import random as r

r.seed(703)
iron = "171624"
soot = "282433"
steel = "52434a"
lit = "887065"
copper = "965332"
gold = "cf8949"
glint = "ffd98a"
atlas = Image.new("RGBA", (512, 384))


def tile(n):
    global im, d, idx
    idx = n
    im = Image.new("RGBA", (128, 128))
    d = ImageDraw.Draw(im)


def done():
    atlas.alpha_composite(im, (idx % 4 * 128, idx // 4 * 128))


def box(x, y, w, h, c):
    d.rectangle((x, y, x + w - 1, y + h - 1), "#" + c)


def poly(c, *args):
    d.polygon(args, "#" + c)


def line(c, *args, w=1):
    d.line(args, "#" + c, width=w)


def ring(x, y, a, b, c):
    d.ellipse((x - a, y - b, x + a, y + b), "#" + c)


def riv(x, y):
    ring(x, y, 2, 2, iron)
    box(x - 1, y - 1, 3, 2, lit)
    box(x - 1, y - 1, 2, 1, glint)


def drum(x, y, w, h):
    for i in range(w):
        t = i / w
        c = (
            iron
            if i < 2 or i > w - 3
            else [
                soot,
                steel,
                lit,
                steel,
                steel,
                steel,
                "433741",
                "352c37",
                soot,
                soot,
            ][int(t * 10)]
        )
        box(x + i, y, 1, h, c)
    for _ in range(w // 2):
        a = x + r.randrange(3, w - 2)
        b = y + r.randrange(h - 4)
        box(a, b, r.randrange(1, 4), 2, r.choice([soot, steel, copper]))


def belt(x, y, w):
    box(x, y, w, 8, iron)
    box(x + 2, y + 1, w - 4, 5, copper)
    box(x + 2, y + 1, w - 6, 1, gold)
    for a in range(x + 5, x + w - 3, 10):
        riv(a, y + 3)


def hub(x, y, s):
    for i, c in [
        (0, iron),
        (2, lit),
        (3, copper),
        (6, soot),
        (8, iron),
        (11, gold),
        (13, steel),
    ]:
        if s > i:
            ring(x, y, s - i, s - i, c)
    line(iron, x - 3, y + 2, x + 3, y - 2, w=2)


def pipe(x, y, h):
    drum(x, y, 12, h)
    belt(x - 2, y, 16)
    belt(x - 2, y + h - 9, 16)


tile(0)
for x in [22, 92]:
    pipe(x, 4, 80)
drum(41, 50, 46, 68)
for y in [86, 99, 110]:
    belt(38, y, 52)
ring(64, 42, 42, 30, iron)
ring(64, 43, 39, 28, steel)
drum(22, 39, 84, 45)
belt(20, 35, 88)
belt(21, 79, 86)
for j in range(4):
    box(29, 49 + j * 7, 66, 4, iron)
hub(64, 61, 32)
ring(64, 61, 18, 18, iron)
for x in range(52, 78, 6):
    box(x, 53, 3, 18, "b44622")
poly("69262a", 48, 38, 79, 38, 75, 62, 64, 72, 52, 63)
poly("ffc370", 56, 59, 72, 42, 72, 48, 56, 65)
for x in [35, 47, 80, 92]:
    riv(x, 29)
done()
tile(1)
pipe(57, 35, 31)
ring(64, 24, 26, 20, iron)
ring(64, 23, 23, 16, steel)
line(lit, 45, 18, 54, 10, 65, 8, w=3)
box(40, 21, 48, 25, iron)
belt(36, 17, 56)
drum(46, 34, 36, 18)
for x in range(51, 81, 6):
    box(x, 37, 3, 12, iron)
for x in (40, 88):
    hub(x, 32, 9)
done()
tile(2)
hub(64, 36, 31)
poly(iron, 27, 31, 38, 12, 64, 4, 85, 10, 101, 31, 97, 48, 31, 48)
poly(steel, 30, 29, 43, 13, 65, 8, 83, 12, 98, 32, 96, 42, 34, 41)
poly(lit, 32, 30, 44, 14, 65, 9, 53, 15, 45, 29)
belt(28, 33, 72)
for x in [48, 62, 76]:
    riv(x, 18)
done()
for n, w, h in [(3, 29, 55), (4, 35, 51), (6, 39, 64), (7, 33, 64)]:
    tile(n)
    a = 64 - w // 2
    drum(a, 9, w, h)
    belt(a - 3, 10, w + 6)
    belt(a - 2, h - 2, w + 4)
    for x in (a - 3, a + w - 5):
        box(x, 18, 9, h - 20, iron)
        box(x + 2, 18, 5, h - 21, gold)
        box(x + 3, 18, 2, h - 21, glint)
        box(x + 1, 20, 7, h // 3, copper)
    line(lit, 60, 24, 70, 20)
    done()
tile(5)
drum(47, 10, 34, 24)
belt(46, 11, 36)
for j in range(4):
    pipe(46 + j * 9, 26, 19 - j)
done()
tile(8)
poly(iron, 38, 5, 81, 3, 89, 13, 104, 16, 109, 30, 30, 30, 30, 19)
poly(steel, 40, 8, 77, 5, 88, 16, 101, 18, 103, 22, 34, 22)
line(lit, 38, 15, 77, 10, 85, 17, 102, 19, w=2)
belt(30, 21, 79)
hub(64, 11, 11)
done()
tile(9)
hub(64, 26, 22)
done()
tile(10)
drum(24, 9, 80, 32)
belt(22, 9, 84)
for x in (37, 91):
    hub(x, 31, 16)
done()
tile(11)
for y in range(5):
    a = 25 - y * 3
    box(64 - a, 5 + y * 4, 2 * a, 4, iron)
    box(65 - a, 5 + y * 4, 2 * a - 2, 2, lit)
done()
atlas.save("assets/engine.png")

im = Image.new("RGBA", (320, 112))
d = ImageDraw.Draw(im)
for sign in [-1, 1]:
    poly(iron, 14, 42, 2, 42 + sign * 41, 33, 42 + sign * 36, 83, 42)
    line(copper, 12, 42 + sign * 36, 48, 42 + sign * 16, w=3)
for x in [89, 207]:
    pipe(x, 18, 74)
for a, b, c in [
    (147, 41, iron),
    (144, 38, "443138"),
    (139, 33, "775043"),
    (133, 27, "885944"),
    (118, 20, "a17250"),
]:
    ring(168, 43 - (41 - b) * 0.78, a, b, c)
for x in range(44, 304, 21):
    h = round(39 * (1 - ((x - 168) / 146) ** 2) ** 0.5)
    line(soot, x, 43 - h, x - 6, 39, x + 1, 43 + h, w=4)
    line(gold, x + 1, 44 - h, x - 4, 39, x + 3, 43 + h)
    for y in range(48, 40 + h, 8):
        riv(x - 4, y)
line(iron, 22, 42, 309, 42, w=5)
line(copper, 22, 40, 309, 40, w=2)
poly("842d27", 155, 4, 181, 4, 181, 82, 155, 82)
poly("efb664", 158, 61, 178, 23, 178, 36, 158, 73)
poly(iron, 62, 71, 283, 71, 251, 95, 90, 95)
belt(81, 77, 184)
for x in range(92, 252, 9):
    box(x, 86, 4, 4, glint)
for x in [58, 262]:
    hub(x, 61, 14)
box(16, 58, 44, 7, iron)
im.save("assets/freighter.png")
