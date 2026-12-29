#!/usr/bin/env python3
"""Pictures next to each other at one height, with names, for honest comparison.

side_by_side.py OUT.jpg A.jpg B.png ... [--height 900] [--crop N:x0,y0,x1,y1]
--crop cuts picture number N (from 1) first; use it to give the reference the same framing as the render.
"""
import argparse
import os

from PIL import Image, ImageDraw


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("out")
    p.add_argument("pictures", nargs="+")
    p.add_argument("--height", type=int, default=900)
    p.add_argument("--crop", action="append", default=[])
    a = p.parse_args()
    cuts = {int(c.split(":")[0]): tuple(int(v) for v in c.split(":")[1].split(",")) for c in a.crop}
    ims = []
    for i, f in enumerate(a.pictures, 1):
        im = Image.open(f).convert("RGB")
        if i in cuts:
            im = im.crop(cuts[i])
        im = im.resize((max(1, round(im.width * a.height / im.height)), a.height), Image.LANCZOS)
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, 8 + 6 * len(os.path.basename(f)), 14], fill=(0, 0, 0))
        d.text((4, 1), os.path.basename(f), fill=(255, 255, 255))
        ims.append(im)
    sheet = Image.new("RGB", (sum(i.width for i in ims) + 6 * (len(ims) - 1), a.height), (255, 255, 255))
    x = 0
    for im in ims:
        sheet.paste(im, (x, 0))
        x += im.width + 6
    sheet.save(a.out, quality=92)
    print(a.out, sheet.size)


if __name__ == "__main__":
    main()
