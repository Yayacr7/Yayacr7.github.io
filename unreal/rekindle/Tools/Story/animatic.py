#!/usr/bin/env python3
"""Cuts the storyboard stills into a film you can watch: real shot lengths, motion art, subtitles. No sound.

  python3 Tools/Story/animatic.py STILLS_DIR OUT_DIR [S0 S1 ...] [--fps 24] [--at 12.5]

Needs g++, ffmpeg, Pillow and numpy. The motion art comes from Core/MotionArt.h, the game's own code.
This is a planning film. The pictures are Blender stills, not Unreal.
"""
import ctypes as C
import glob
import json
import math
import os
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import compile_story as cs  # noqa: E402

W, H = 1280, 720
K = W / 1920
FONTS = "/usr/share/fonts/truetype/dejavu/"
FACES = [FONTS + "DejaVuSans-Bold.ttf", FONTS + "DejaVuSans-Bold.ttf"]
MEASURE = C.CFUNCTYPE(C.c_float, C.c_int, C.c_int, C.c_int, C.c_int, C.c_float)
cache = {}


def font(px, heavy=True):
    key = (max(4, round(px)), heavy)
    if key not in cache:
        cache[key] = ImageFont.truetype(FACES[0 if heavy else 1], key[0])
    return cache[key]


def width(text, size, heavy=True):
    return font(100, heavy).getlength(text) * size / 100 if text else 0.0


def srgb(v):
    v = max(0.0, min(1.0, v))
    return int(255 * (12.92 * v if v <= .0031308 else 1.055 * v ** (1 / 2.4) - .055) + .5)


def tint(hex_):
    return [(int(hex_[k:k + 2], 16) / 255) ** 2.2 for k in (1, 3, 5)]


class Art:
    def __init__(self, out):
        so = os.path.join(out, "art_%d.so" % os.getpid())
        subprocess.run(["g++", "-std=c++20", "-O2", "-shared", "-fPIC", "-I", os.path.join(HERE, "..", "..", "Source", "Rekindle"), "-o", so, os.path.join(HERE, "art_dump.cpp")], check=True)
        self.lib = C.CDLL(so)
        os.remove(so)
        self.lib.boot.restype = C.c_char_p
        self.boot = [self.lib.boot(i).decode() for i in range(self.lib.boot_count())]

    def draw(self, img, kind, mode, main, sub, number, time, length, accent, at=(960, 540), seed=0, panels=(), power=1.0, tags=(), extra=()):
        main, texts = main.upper(), None
        texts = [main, "" if kind == "word" else sub.upper(), number]
        extra = self.boot + list(extra)

        def measure(words, e, first, count, size):
            if words == 3:
                return width(extra[e][first:first + count], size, e >= len(self.boot) and (e - len(self.boot)) % 2 == 0)
            return width(texts[words][first:first + count], size, words != 1)
        nums = (C.c_float * 13)(time, length, *accent, at[0], at[1], seed, len(panels), len(texts[0]), len(texts[1]), len(number), power)
        rows = (C.c_float * (5 * len(tags) + 1))(*[v for t in tags for v in t])
        n = self.lib.art(kind.encode(), mode.encode(), main.encode(), nums, rows, len(tags), MEASURE(measure))
        buf = np.zeros(n * 25 + 1, np.float32)
        self.lib.items(buf.ctypes.data_as(C.POINTER(C.c_float)))
        d = ImageDraw.Draw(img, "RGBA")
        for r in buf[:-1].reshape(n, 25):
            col = tuple(srgb(v) for v in r[1:4]) + (int(255 * max(0, min(1, r[4]))),)
            if r[0] == 0:
                d.polygon([(r[5 + i] * K, r[8 + i] * K) for i in range(3)], fill=col)
            elif r[0] == 1:
                words, e, first, count = int(r[18]), int(r[19]), int(r[20]), int(r[21])
                text = (extra[e] if words == 3 else texts[words])[first:first + count]
                f = font(abs(r[22]) * r[24] * K, r[22] > 0)
                x, y = r[5] * K, r[8] * K
                if abs(r[23]) < .01:
                    d.text((x, y), text, font=f, fill=col, anchor="mm")
                elif text.strip():
                    w, h = int(f.getlength(text)) + 30, int(f.size * 1.6)
                    layer = Image.new("L", (w, h))
                    ImageDraw.Draw(layer).text((w / 2, h / 2), text, font=f, fill=col[3], anchor="mm")
                    layer = layer.rotate(-r[23], expand=True, resample=Image.BICUBIC)
                    img.paste(col[:3], (int(x - layer.width / 2), int(y - layer.height / 2)), layer)
            else:
                pic = panels[int(r[17])]
                src = np.array([[r[11 + i] * pic.width, r[14 + i] * pic.height, 1] for i in range(3)])
                dst = np.array([[r[5 + i] * K, r[8 + i] * K, 1] for i in range(3)])
                try:
                    m = np.linalg.solve(dst, src).T
                except np.linalg.LinAlgError:
                    continue
                mask = Image.new("L", (W, H))
                ImageDraw.Draw(mask).polygon([tuple(p[:2]) for p in dst], fill=255)
                img.paste(pic.transform((W, H), Image.AFFINE, m[:2].ravel().tolist(), Image.BILINEAR), (0, 0), mask)


def subtitle(img, who, text, colour):
    rows = [""]
    for w in text.split():
        if len(rows[-1]) + len(w) > 46 and rows[-1]:
            rows.append("")
        rows[-1] += (" " if rows[-1] else "") + w
    d, y = ImageDraw.Draw(img, "RGBA"), 985 - 50 * (len(rows) - 1)
    wide = max(width(r, 38, False) for r in rows)
    d.rectangle([(960 - wide / 2 - 26) * K, (y - 32) * K, (960 + wide / 2 + 26) * K, (y - 18 + 50 * len(rows)) * K], fill=(0, 0, 0, 160))
    d.text((960 * K, (y - 52) * K), who, font=font(26 * K), fill=colour, anchor="mm")
    for i, r in enumerate(rows):
        d.text((960 * K, (y + 50 * i) * K), r, font=font(38 * K, False), fill="white", anchor="mm")


def film(sc, chars, stills, out, art, fps, only=None):
    """One scene to one mp4. Every time comes from the story file, the same as in the game."""
    shots, pics = sc["shots"], {}

    def still(n):
        if n not in pics:
            files = sorted(glob.glob(os.path.join(stills, "%s_%02d*.jpg" % (sc["id"], n))))
            pics[n] = [Image.open(f).convert("RGB").resize((W, H), Image.LANCZOS) for f in files]
        if not pics[n]:
            raise SystemExit("no still for %s shot %d" % (sc["id"], n))
        return pics[n]

    def moment(sh, q, many):  # the same moments storyboard.py renders
        a, b = sh["start"], sh["end"]
        return a + (b - a) * ((.04, .20, .36, .50, .64, .78, .94)[q] if many else .62)

    def frame(t):
        n = next((i for i, s in enumerate(shots, 1) if s["start"] <= t < s["end"]), len(shots))
        sh, p = shots[n - 1], still(n)
        k = max(0.0, min(1.0, (t - sh["start"]) / max(sh["end"] - sh["start"], .01)))
        many = len(p) > 1
        q = min(len(p) - 1, sum(t >= (moment(sh, i, 1) + moment(sh, i + 1, 1)) / 2 for i in range(len(p) - 1))) if many else 0
        img = p[q].copy()
        if many and q:  # melt from one still to the next
            edge = (moment(sh, q - 1, 1) + moment(sh, q, 1)) / 2
            if t - edge < .35:
                img = Image.blend(p[q - 1], p[q], (t - edge) / .35)
        ease = k * k * (3 - 2 * k)
        zoom = {"push": 1 + .07 * ease, "pull": 1.07 - .07 * ease, "hold": 1.0}.get(sh["move"], 1.03) if not many else 1.0
        slide = {"drift": (ease - .5) * .025, "orbit": (ease - .5) * .025, "whip": (1 - min(1, k * 6)) ** 2 * .2}.get(sh["move"], 0) if not many else 0
        if zoom != 1 or slide:
            w, h = W / zoom, H / zoom
            x, y = (W - w) / 2 + slide * W, (H - h) / 2
            x = max(0, min(W - w, x))
            img = img.resize((W, H), Image.BILINEAR, (x, y, x + w, y + h))
        seen = moment(sh, q, many)

        def on_page(pos):
            cam, aim = cs.camera_at(sh, seen)
            hit = cs.project(pos, cam, aim, sh["real_lens"])
            return ((1 + hit[0]) * 960, (1 - hit[1]) * 540) if abs(hit[0]) < 4 else None
        d = ImageDraw.Draw(img, "RGBA")
        for y in (0, 1080 - 74):
            d.rectangle([0, y * K, W, (y + 74) * K], fill=(0, 0, 0, 255))
        for late in (False, True):
            for i, a in enumerate(sc["art"]):
                if a["type"] in ("wipe", "burst") or not a["start"] <= t < a["end"] or (a["type"] in ("split", "hud")) == late:
                    continue
                who = a.get("who") or []
                focus = who[0] if who else sh.get("focus")
                accent = tint(chars[focus]["color"] if focus in chars else "#7fd3ff")
                panels = []
                for w in who if a["type"] == "split" else []:
                    # In the game these are live close-ups. Here: the nearest close still of that person.
                    near = [(abs((s["start"] + s["end"]) / 2 - t) + (0 if s["size"] in ("CLOSE", "EXTREME") else 50), j) for j, s in enumerate(shots, 1) if s.get("focus") == w]
                    panels.append(still(min(near)[1])[0] if near else elsewhere(w))
                tags, extra = [], []
                for g in a.get("tags", []):
                    at = on_page(g["pos"]) if g["at"] <= t < g["until"] else None
                    tags.append((at[0], at[1], t - g["at"], len(g["text"]), len(g["sub"])) if at else (0, 0, -1, len(g["text"]), len(g["sub"])))
                    extra += [g["text"], g["sub"]]
                art.draw(img, a["type"], a.get("sub", ""), a.get("text", ""), a.get("sub", ""), str(a.get("number") or 0), t - a["start"], a["end"] - a["start"], accent, seed=i + 1, panels=panels, tags=tags, extra=extra)
        for i, e in enumerate(sc["events"]):
            if e["type"] == "surge" and 0 <= t - e["t"] < .9:
                p0 = cs.person_at(sc, chars, "MICAH", e["t"])[0]
                at = on_page((p0[0], p0[1], p0[2] + 1)) or (960, 540)
                art.draw(img, "burst", "", "", "", "0", t - e["t"], .9, tint(chars["MICAH"]["color"]), at=at, seed=i + 1)
        cover, slash = max(0.0, 1 - t / .6), False
        for a in sc["art"]:
            if a["type"] == "wipe" and a["start"] <= t:
                cover, slash = max(cover, min(1, (t - a["start"]) / max(a["end"] - a["start"] - .1, .1))), a["text"] == "slash"
        if cover > 0:
            art.draw(img, "wipe", "slash" if slash else "ink", "", "", "0", cover, 1, (.10, .55, .95), seed=3)
        for ln in sc["lines"]:
            if ln["start"] <= t < ln["end"] + .25 and not any(o is not ln and o["start"] <= t < o["end"] and o["start"] > ln["start"] for o in sc["lines"]):
                subtitle(img, chars[ln["who"]]["name"].split()[0].upper() if ln["who"] in chars else ln["who"], ln["text"], chars.get(ln["who"], {"color": "#ffffff"})["color"])
        ImageDraw.Draw(img, "RGBA").text((14, 12), "STORYBOARD  ·  Blender stills, not Unreal footage", font=font(13), fill=(255, 255, 255, 150))
        return img

    def elsewhere(who):
        found = [(s["size"] not in ("CLOSE", "EXTREME"), f) for o in ALL for j, s in enumerate(o["shots"], 1) if s.get("focus") == who
                 for f in glob.glob(os.path.join(stills, "%s_%02d.jpg" % (o["id"], j)))]
        if not found:
            raise SystemExit("no still of " + who)
        return Image.open(sorted(found)[0][1]).convert("RGB")

    if only is not None:
        path = os.path.join(out, "%s_at_%.2f.jpg" % (sc["id"], only))
        frame(only).save(path, quality=90)
        return path
    path = os.path.join(out, sc["id"] + ".mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % (W, H), "-r", str(fps), "-i", "-", "-c:v", "libx264", "-threads", "1",
                           "-preset", "veryfast", "-crf", "24", "-pix_fmt", "yuv420p", path], stdin=subprocess.PIPE)
    for f in range(math.ceil(sc["duration"] * fps)):
        ff.stdin.write(frame(f / fps).tobytes())
    ff.stdin.close()
    if ff.wait():
        raise SystemExit("ffmpeg failed")
    return path


ALL = []


def main():
    a = sys.argv[1:]
    stills, out = a[0], a[1]
    fps = int(a[a.index("--fps") + 1]) if "--fps" in a else 24
    at = float(a[a.index("--at") + 1]) if "--at" in a else None
    chars, scenes, _ = cs.load()
    ALL.extend(scenes)
    # Lens labels: where each one points is already worked out in the file Unreal reads.
    with open(os.path.join(cs.ROOT, "Content", "Story", "story.json"), encoding="utf-8") as f:
        for sc, ready in zip(scenes, json.load(f)["scenes"]):
            for a_, b in zip(sc["art"], ready["art"]):
                a_["tags"] = [dict(g, pos=(g["pos"][0] / 100, -g["pos"][1] / 100, g["pos"][2] / 100)) for g in b.get("tags", [])]
    os.makedirs(out, exist_ok=True)
    art = Art(out)
    for sc in scenes:
        if sc["id"] in a or not any(s["id"] in a for s in scenes):
            print(film(sc, chars, stills, out, art, fps, at), flush=True)


if __name__ == "__main__":
    main()
