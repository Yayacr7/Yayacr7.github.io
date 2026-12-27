"""Draws the clippings, sketches and labels in Micah's flat: one 2048 px sheet, T_Paper_C.jpg.

  python3 Tools/Textures/make_paper.py        needs Pillow and the Liberation fonts

Every name, paper and picture is made up. CELLS is read by Tools/Blender/city.py.
"""
import json
import math
import os
import random

from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "Art", "Textures"))
N = 2048
# name: x, y, width, height on the sheet
CELLS = {"dead": (0, 0, 700, 960), "train": (700, 0, 700, 960), "goodbye": (1400, 0, 648, 960),
         "who": (0, 960, 560, 480), "mural": (560, 960, 560, 480), "alive": (1120, 960, 928, 480),
         "coat": (0, 1440, 440, 608), "lens": (440, 1440, 440, 608), "city": (880, 1440, 440, 608), "thanks": (1320, 1440, 440, 608),
         "tape": (1760, 1440, 288, 150), "panel": (1760, 1590, 288, 200), "photo": (1760, 1790, 288, 258)}
INK, r = (38, 34, 32), random.Random(6)


def font(size, kind="Serif-Bold"):
    return ImageFont.truetype("/usr/share/fonts/truetype/liberation/Liberation%s.ttf" % kind, size)


def fit(d, text, w, size, kind="Serif-Bold"):
    while d.textlength(text, font=font(size, kind)) > w:
        size -= 2
    return font(size, kind)


def column(d, x0, x1, y0, y1, size=9):
    """Body text too small to read, but shaped like words."""
    y = y0
    while y < y1:
        x, end = x0, x1 if r.random() < .86 else x0 + (x1 - x0) * r.uniform(.3, .8)
        while x < end:
            w = r.uniform(7, 34)
            d.rectangle((x, y, min(x + w, x1), y + size * .45), fill=tuple(c + int(w) for c in INK))
            x += w + 6
        y += size


def picture(img, box, draw):
    """A printed photograph: drawn in greys, then broken into halftone dots."""
    x0, y0, x1, y1 = box
    p = Image.new("L", (x1 - x0, y1 - y0), 150)
    draw(ImageDraw.Draw(p), x1 - x0, y1 - y0)
    p = p.filter(ImageFilter.GaussianBlur(3))
    d = ImageDraw.Draw(img)
    d.rectangle(box, fill=(196, 186, 164))
    for j, y in enumerate(range(0, y1 - y0, 5)):
        for x in range(3 * (j % 2), x1 - x0, 6):
            k = (1 - p.getpixel((x, y)) / 255) * 4.1
            d.ellipse((x0 + x - k, y0 + y - k, x0 + x + k, y0 + y + k), fill=INK)
    d.rectangle((x0 - 4, y0 - 4, x1 + 4, y1 + 4), outline=INK, width=3)


def figure(d, x, y, h, c=20):
    """A man in a long coat, from behind."""
    d.ellipse((x - h * .06, y, x + h * .06, y + h * .14), fill=c)
    d.polygon([(x - h * .15, y + h * .17), (x + h * .15, y + h * .17), (x + h * .19, y + h * .72), (x - h * .19, y + h * .72)], fill=c)
    for s in (-1, 1):
        d.polygon([(x + s * h * .02, y + h * .7), (x + s * h * .12, y + h * .7), (x + s * h * .10, y + h), (x + s * h * .03, y + h)], fill=c)


def skyline(d, w, h, seed, base=1.0):
    q, x = random.Random(seed), 0
    while x < w:
        k = q.uniform(20, 60)
        d.rectangle((x, h * base - q.uniform(.25, .7) * h, x + k, h * base), fill=q.randrange(60, 110))
        x += k


def bridge(d, w, h):
    skyline(d, w, h, 3)
    d.rectangle((0, h * .52, w * .42, h * .58), fill=30)
    d.polygon([(w * .42, h * .52), (w * .62, h * .66), (w * .60, h * .72), (w * .40, h * .58)], fill=30)
    for k in range(5):
        d.rounded_rectangle((w * (.02 + k * .11), h * .41, w * (.12 + k * .11), h * .52), 6, fill=215)
    figure(d, w * .56, h * .66, h * .30)
    for k in range(18):
        a = k * math.pi / 9
        d.line((w * .56, h * .76, w * .56 + math.cos(a) * w, h * .76 + math.sin(a) * w), fill=205, width=2)


def crowd(d, w, h):
    d.rectangle((0, 0, w, h), fill=185)
    skyline(d, w, h, 8, .6)
    for k in range(120):
        x, y = r.uniform(0, w), h * r.uniform(.55, 1)
        c = r.randrange(15, 70)
        d.ellipse((x - 9, y - 9, x + 9, y + 12), fill=c)
        d.ellipse((x - 17, y + 10, x + 17, y + 60), fill=c)


def lone(d, w, h):
    skyline(d, w, h, 12)
    d.rectangle((0, h * .86, w, h), fill=40)
    figure(d, w * .5, h * .22, h * .66, 10)


def wall(d, w, h):
    d.rectangle((0, 0, w, h), fill=170)
    figure(d, w * .5, h * .06, h * .9, 60)
    for k in range(9):
        d.line((0, k * h / 8, w, k * h / 8), fill=140, width=2)


def clipping(img, cell, paper, head, sub, art, tone=(214, 200, 168), columns=3):
    x, y, w, h = CELLS[cell]
    d = ImageDraw.Draw(img)
    d.rectangle((x, y, x + w, y + h), fill=tone)
    top = y + 26
    if paper:
        f = fit(d, paper, w - 120, 46)
        d.text((x + w / 2, top + 20), paper, font=f, fill=INK, anchor="mm")
        d.line((x + 30, top + 50, x + w - 30, top + 50), fill=INK, width=3)
        d.line((x + 30, top + 57, x + w - 30, top + 57), fill=INK, width=1)
        top += 72
    for line in head:
        f = fit(d, line, w - 60, 122)
        b = d.textbbox((0, 0), line, font=f)
        d.text((x + w / 2, top - b[1]), line, font=f, fill=INK, anchor="ma")
        top += b[3] - b[1] + 16
    d.text((x + w / 2, top + 14), sub, font=fit(d, sub, w - 60, 28, "Serif-Italic"), fill=INK, anchor="mm")
    top += 40
    if art:
        ph = int((y + h - top) * .62)
        picture(img, (x + 30, top, x + w - 30, top + ph), art)
        top += ph + 18
    cw = (w - 60) / columns
    for k in range(columns):
        column(d, x + 30 + k * cw, x + 18 + (k + 1) * cw, top, y + h - 24)


def pencil(d, pts, width=3, tone=(70, 66, 70), wobble=2.0, times=2):
    for _ in range(times):
        q = [(x + r.gauss(0, wobble), y + r.gauss(0, wobble)) for x, y in pts]
        d.line(q, fill=tone, width=width, joint="curve")


def sketch(img, cell):
    x, y, w, h = CELLS[cell]
    d = ImageDraw.Draw(img)
    d.rectangle((x, y, x + w, y + h), fill=(226, 221, 206))
    P = lambda *q: [(x + a * w, y + b * h) for a, b in q]
    note = lambda a, b, t, s=22: d.text((x + a * w, y + b * h), t, font=font(s, "Sans-Italic"), fill=(74, 78, 110))
    if cell == "coat":
        pencil(d, P((.36, .16), (.30, .22), (.20, .28), (.12, .62), (.21, .64), (.27, .42), (.25, .86), (.75, .86), (.73, .42), (.79, .64), (.88, .62), (.80, .28), (.70, .22), (.64, .16), (.5, .24), (.36, .16)))
        pencil(d, P((.5, .24), (.5, .86)))
        for k in range(16):
            pencil(d, P((.30 + k * .012, .32 + k * .03), (.5, .28 + k * .035), (.70 - k * .012, .32 + k * .03)), 1, times=1)
        note(.06, .06, "winter one. raised weave,")
        note(.06, .10, "catches light on the ribs")
        note(.60, .90, "TOO WARM")
    elif cell == "lens":
        for k in (.34, .28, .20, .08):
            pencil(d, [(x + w * .5 + math.cos(a / 20 * math.pi) * k * w, y + h * .42 + math.sin(a / 20 * math.pi) * k * w) for a in range(41)], 2)
        pencil(d, P((.70, .33), (.92, .22)), 2)
        pencil(d, P((.5, .55), (.5, .72)), 2)
        note(.52, .15, "power sense ring")
        note(.30, .74, "cell: 9 hrs. maybe.")
        note(.10, .85, "ask Ansel re: range")
    else:
        q, a = random.Random(5), .04
        while a < .94:
            k, t = q.uniform(.06, .13), q.uniform(.30, .72)
            pencil(d, P((a, .82), (a, t), (a + k, t), (a + k, .82)), 2)
            for v in range(int((.8 - t) / .05)):
                for u in range(2):
                    d.rectangle((x + (a + .02 + u * k * .45) * w, y + (t + .02 + v * .05) * h, x + (a + .035 + u * k * .45) * w, y + (t + .04 + v * .05) * h), fill=(120, 116, 118))
            a += k + .012
        for k in range(1, 6):
            pencil(d, [(x + w * .42 + math.cos(b / 16 * math.pi) * k * .09 * w, y + h * .80 - math.sin(b / 16 * math.pi) * k * .08 * h) for b in range(17)], 2, (90, 120, 170), times=1)
        note(.08, .10, "it isn't light.")
        note(.08, .15, "it's the place remembering.", 24)


def main():
    img = Image.new("RGB", (N, N), (200, 190, 165))
    clipping(img, "dead", "THE MORNING LEDGER", ["KEEPSAKE", "IS DEAD"], "Harrow Street line falls. Every passenger walks away.", lone)
    clipping(img, "train", "THE MORNING LEDGER", ["HE HELD", "THE TRAIN"], "Three hundred people. Nothing under them but one man.", bridge, (208, 194, 160))
    clipping(img, "goodbye", "THE HARBOR DISPATCH", ["A CITY", "SAYS GOODBYE"], "\"He asked if they had somebody to call.\"", crowd, (219, 207, 178))
    clipping(img, "who", "", ["WHO WAS HE?"], "Six neighbours. Six different answers.", None, (212, 198, 164))
    clipping(img, "mural", "", ["MURAL FOR A", "MAN IN A COAT"], "Work begins on the avenue Monday", wall, (216, 203, 172), 2)
    clipping(img, "alive", "", ["300 ALIVE"], "Eleven blocks lose power for nine minutes. Cause not known.", bridge, (206, 191, 156), 4)
    for c in ("coat", "lens", "city"):
        sketch(img, c)
    d = ImageDraw.Draw(img)
    x, y, w, h = CELLS["thanks"]
    d.rectangle((x, y, x + w, y + h), fill=(236, 230, 214))
    for k in range(13):
        d.line((x, y + 60 + k * 42, x + w, y + 60 + k * 42), fill=(170, 190, 215), width=2)
    for k, t in enumerate(("Dear Keepsake", "", "my dad was on", "the train. he is", "home now. he is", "asleep on the", "couch. thank", "you for my dad", "", "   from Jo, age 7")):
        d.text((x + 34, y + 26 + k * 42), t, font=font(40, "Sans-Italic"), fill=(190, 60, 60) if k == 0 else (50, 70, 140))
    x, y, w, h = CELLS["tape"]
    d.rectangle((x, y, x + w, y + h), fill=(232, 226, 205))
    d.rectangle((x, y, x + w, y + 34), fill=(170, 60, 45))
    d.text((x + w / 2, y + 74), "NADIA - EULOGY", font=font(29, "Sans-BoldItalic"), fill=(40, 45, 90), anchor="mm")
    d.text((x + w / 2, y + 116), "do not play", font=font(26, "Sans-Italic"), fill=(40, 45, 90), anchor="mm")
    x, y, w, h = CELLS["panel"]
    d.rectangle((x, y, x + w, y + h), fill=(205, 190, 90))
    d.text((x + w / 2, y + 60), "BREAKERS", font=font(44, "Sans-Bold"), fill=INK, anchor="mm")
    d.text((x + w / 2, y + 120), "FLATS 3 - 4", font=font(32, "Sans-Bold"), fill=INK, anchor="mm")
    d.text((x + w / 2, y + 162), "ask Mike first", font=font(26, "Sans-Italic"), fill=(40, 45, 90), anchor="mm")
    x, y, w, h = CELLS["photo"]
    p = Image.new("RGB", (w, h), (150, 120, 88))
    q = ImageDraw.Draw(p)
    q.rectangle((0, h * .7, w, h), fill=(96, 74, 56))
    for px, c, k in ((.32, (60, 44, 40), 1.0), (.55, (150, 100, 76), .94), (.76, (168, 122, 96), 1.04)):  # three friends, out of focus
        q.ellipse((w * px - 26, h * .30 / k, w * px + 26, h * .30 / k + 62), fill=c)
        q.pieslice((w * px - 30, h * .27 / k, w * px + 30, h * .27 / k + 60), 180, 360, fill=(36, 28, 24))
        q.rounded_rectangle((w * px - 50, h * .30 / k + 64, w * px + 50, h + 40), 26, fill=[(60, 70, 96), (150, 74, 46), (58, 60, 50)][int(px * 3) % 3])
    img.paste(p.filter(ImageFilter.GaussianBlur(3)), (x, y))
    # Age: stains, creases and a yellow drift over everything.
    stain = Image.effect_noise((256, 256), 60).resize((N, N), Image.BICUBIC).filter(ImageFilter.GaussianBlur(9))
    old = Image.composite(img, Image.eval(img, lambda v: int(v * .86)), Image.eval(stain, lambda v: max(0, min(255, (v - 96) * 4))))
    d = ImageDraw.Draw(old, "RGBA")
    for x, y, w, h in list(CELLS.values())[:10]:
        d.line((x, y + h * .5, x + w, y + h * .5), fill=(70, 50, 30, 60), width=5)
        d.line((x, y + h * .5 + 5, x + w, y + h * .5 + 5), fill=(255, 250, 235, 70), width=3)
        d.line((x + w * .5, y, x + w * .5, y + h), fill=(70, 50, 30, 45), width=4)
    old.save(os.path.join(OUT, "T_Paper_C.jpg"), quality=90)
    fibre = Image.effect_noise((N, N), 16)
    Image.merge("RGB", (fibre, Image.effect_noise((N, N), 16), Image.new("L", (N, N), 250))).filter(ImageFilter.GaussianBlur(1)).resize((1024, 1024)).save(os.path.join(OUT, "T_Paper_N.jpg"), quality=88)
    with open(os.path.join(OUT, "paper_cells.json"), "w") as f:
        json.dump({"size": N, "cells": CELLS}, f)


if __name__ == "__main__":
    main()
