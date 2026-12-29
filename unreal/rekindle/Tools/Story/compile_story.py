#!/usr/bin/env python3
"""Turns Story/rekindle.story + Story/missions.json into Content/Story/story.json and Story/SCREENPLAY.md.

  python3 Tools/Story/compile_story.py [--check]

Unreal reads the JSON two ways: the game plays it directly, and rekindle_setup.py turns it into real
Level Sequences. Every camera is placed by the rules below, so changing a word re-times the scene and
changing a shot size re-frames it. Positions in the JSON are already in Unreal units
(cm, x = 100x, y = -100y, z = 100z, yaw flipped).
"""
import json, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import world as W

# How each stage direction looks on a face. Anything not listed is calm.
MOODS = {"kind": "warm", "easy": "warm", "amused": "warm", "warm": "warm", "dry": "calm", "pleased": "warm", "small smile": "warm", "first real smile": "warm", "cold": "hard", "furious": "shout",
         "shaking": "hurt", "breaking": "hurt", "ashamed": "hurt", "barely": "hurt", "hurting": "hurt", "wrecked": "hurt", "undone": "hurt", "scared": "hurt", "breathing": "warm", "gently": "warm",
         "grim": "hard", "dangerous": "hard", "still": "hard", "level": "hard", "cold again": "hard", "urgent": "hurt", "thin": "hurt", "out of breath": "hurt", "stunned": "hurt"}

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
SENSOR_W, SENSOR_H = 23.76, 13.365      # Unreal's 16:9 Digital Film filmback, mm
WORDS_PER_SECOND = 2.7                  # calm film speech; replaced by the real length once voices exist
FRAME = dict(EXTREME=.30, CLOSE=.52, MEDIUM=1.0, OVER=.80, LOW=1.25, HIGH=1.6)  # metres of picture height
OFF_AXIS = dict(EXTREME=18, CLOSE=26, MEDIUM=36, OVER=14, LOW=30, HIGH=30)      # degrees off the eyeline
MOVES = {"hold", "push", "pull", "drift", "orbit", "rise", "whip", "hand", "even"}
POSES = {"stand": 0.0, "sit": 0.44, "kneel": 0.50}
SIZES = set(FRAME) | {"TWO", "WIDE"}
WALL = 0.25                             # closest a camera may come to a wall


class StoryError(Exception):
    pass


# ------------------------------------------------------------------ reading
def parse(text):
    chars, scenes, scene, shot = {}, [], None, None
    for n, raw in enumerate(text.splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue

        def bad(why):
            raise StoryError("line %d: %s\n    %s" % (n, why, line))

        if line.startswith("character "):
            p = [x.strip() for x in line[10:].split("|")]
            chars[p[0]] = dict(id=p[0], name=p[1], height=float(p[2]), color=p[3], about=p[4])
        elif line.startswith("=="):
            p = [x.strip() for x in line.strip("= ").split("|")]
            if len(p) not in (4, 5) or p[2] not in W.SETS or (len(p) == 5 and p[4] != "dusk"):
                bad("expected == ID | TITLE | set | look, with a set from world.py")
            scene, shot = dict(id=p[0], title=p[1], set=p[2], look=float(p[3]), sky=p[4] if len(p) == 5 else "", cast={}, shots=[]), None
            scenes.append(scene)
        elif line.startswith("@"):
            p = line[1:].split()
            if len(p) != 3 or p[0] not in chars or p[1] not in W.MARKS or p[2] not in POSES:
                bad("expected @ NAME mark pose")
            scene["cast"][p[0]] = dict(mark=p[1], pose=p[2])
        elif line.startswith("["):
            p = line.strip("[]").split()
            if len(p) == 6 and p[0] in ("GLIDE", "POV"):
                if p[1] not in W.GLIDES or p[4] not in "LR" or p[5] not in MOVES:
                    bad("expected [GLIDE path lens f-stop L|R move], with a path from world.py")
                shot = dict(size=p[0], who=[], path=p[1], lens=float(p[2]), fstop=float(p[3][1:]), side=p[4], move=p[5], items=[])
                scene["shots"].append(shot)
                continue
            if len(p) != 6 or p[0] not in SIZES or p[4] not in "LR" or p[5] not in MOVES:
                bad("expected [SIZE NAMES lens f-stop L|R move]")
            who = p[1].split(",")
            if any(w not in scene["cast"] for w in who):
                bad("somebody in this shot is not in the scene")
            shot = dict(size=p[0], who=who, lens=float(p[2]), fstop=float(p[3][1:]), side=p[4], move=p[5], items=[])
            scene["shots"].append(shot)
        elif line.startswith("{"):
            if shot is None:
                bad("a beat needs a shot above it")
            word, _, rest = line.strip("{}").partition(" ")
            shot["items"].append(dict(kind=word, args=[a.strip() for a in rest.split("|")] if rest else [], line=n))
        else:
            m = re.match(r"^([A-Z]+) \(([^)]*)\): (.+)$", line)
            if not m or m[1] not in chars:
                bad("not a line I know")
            if shot is None:
                bad("dialogue needs a shot above it")
            shot["items"].append(dict(kind="SAY", who=m[1], feel=m[2], text=m[3], line=n))
    return chars, scenes


# ------------------------------------------------------------------ timing
def say_time(text):
    words = len(re.findall(r"[\w'’]+", text))
    pauses = len(re.findall(r"[.?!,](?=\s)", text))
    return round(max(1.1, words / WORDS_PER_SECOND + pauses * .16 + .25), 2)


def lead(item, before):
    """A breath before each line: longer when the speaker changes."""
    return .35 if before and before.get("who") != item["who"] else .18


def time_scene(sc):
    t, last = 0.0, None
    lines, art, events, moves, acts = [], [], [], [], []
    pose = {w: c["pose"] for w, c in sc["cast"].items()}
    poses = [dict(t=0.0, who=w, pose=p) for w, p in pose.items()]
    for i, sh in enumerate(sc["shots"]):
        sh["start"] = t
        t += .3
        for it in sh["items"]:
            k, a = it["kind"], it["args"] if "args" in it else []
            if k == "SAY":
                t += lead(it, last)
                d = say_time(it["text"])
                lines.append(dict(id="%s_%02d_%s" % (sc["id"], len(lines) + 1, it["who"]), who=it["who"], feel=it["feel"],
                                  text=it["text"], start=round(t, 2), end=round(t + d, 2), shot=i))
                t += d
                last = it
            elif k == "BEAT":
                t += float(a[0])
            elif k == "TITLE":
                art.append(dict(type="title", start=round(t, 2), end=round(t + 3.4, 2), number=int(a[0]), text=a[1], sub=a[2]))
                t += 1.6                      # the card stays up while the scene breathes underneath
            elif k == "SPLIT":
                d = float(a[-1])
                art.append(dict(type="split", start=round(t, 2), end=round(t + d, 2), who=a[:-1]))
                t += d
            elif k == "FREEZE":
                art.append(dict(type="freeze", start=round(t, 2), end=round(t + 1.9, 2), who=[a[0]], text=a[1], sub=a[2]))
                t += 1.9
            elif k == "WIPE":
                art.append(dict(type="wipe", start=round(t, 2), end=round(t + .8, 2), text=a[0]))
                t += .8
            elif k == "WORD":
                mode = a[1]
                d = 1.5 if mode != "drift" else 2.6
                art.append(dict(type="word", start=round(t, 2), end=round(t + d, 2), text=a[0], sub=mode))
            elif k == "HUD":
                art.append(dict(type="hud", start=round(t, 2), end=round(t + float(a[0].split()[0]), 2), text=a[1], sub=a[2], tags=[]))
            elif k == "TAG":
                if a[0] not in W.TAGS or not any(x["type"] == "hud" for x in art):
                    raise StoryError("line %d: a tag needs a place in world.TAGS and a HUD before it" % it["line"])
                [x for x in art if x["type"] == "hud"][-1]["tags"].append(dict(at=round(t, 2), place=a[0], text=a[1], sub=a[2]))
            elif k == "BURST":
                art.append(dict(type="burst", start=round(t, 2), end=round(t + .9, 2)))
                t += .5
            elif k == "ACT":                  # a clip from the motion library, for so many seconds
                who, clip, d = a[0].split()
                acts.append(dict(who=who, clip=clip, start=round(t, 2), end=round(t + float(d), 2)))
            elif k in ("SURGE", "BLACKOUT", "SFX", "WEAR", "SLAM"):
                events.append(dict(t=round(t, 2), type=k.lower(), name=a[0] if a else ""))
                if k == "SURGE":
                    t += .25
            elif k == "MOVE":
                who, mark, d = a[0].split()
                moves.append(dict(who=who, mark=mark, start=round(t, 2), end=round(t + float(d), 2)))
                t += .4
            elif k == "POSE":
                who, p = a[0].split()
                if p not in POSES:
                    raise StoryError("line %d: unknown pose %s" % (it["line"], p))
                poses.append(dict(t=round(t, 2), who=who, pose=p))
            else:
                raise StoryError("line %d: unknown command %s" % (it["line"], k))
        t += .3
        sh["end"] = t = round(t, 2)
    # A new title or word must not sit on top of a freeze: check later in validate().
    sc.update(duration=t, lines=lines, art=art, events=events, moves=moves, poses=poses, acts=acts)


# ------------------------------------------------------------------ people
def person_at(sc, chars, who, t):
    """Floor position, eye position, facing (degrees) at time t. Same rules as StoryRules.h."""
    m = W.MARKS[sc["cast"][who]["mark"]]
    x, y, z, yaw = m
    for mv in sc["moves"]:
        if mv["who"] != who or t < mv["start"]:
            continue
        b = W.MARKS[mv["mark"]]
        k = min(1.0, (t - mv["start"]) / max(mv["end"] - mv["start"], .01))
        k = k * k * (3 - 2 * k)
        x, y, z = x + (b[0] - x) * k, y + (b[1] - y) * k, z + (b[2] - z) * k
        yaw = b[3] if k >= 1 else math.degrees(math.atan2(b[1] - m[1], b[0] - m[0]))
    pose = [p["pose"] for p in sc["poses"] if p["who"] == who and p["t"] <= t][-1]
    return (x, y, z), (x, y, z + chars[who]["height"] * .93 - POSES[pose]), yaw


def partner(sc, who, t):
    """Who this person is talking to: the nearest other speaker in time."""
    best, gap = None, 1e9
    for ln in sc["lines"]:
        if ln["who"] != who and ln["who"] in sc["cast"]:   # not a voice on a tape or through a wall
            g = min(abs(ln["start"] - t), abs(ln["end"] - t))
            if g < gap:
                best, gap = ln["who"], g
    return best or next((w for w in sc["cast"] if w != who), None)


# ------------------------------------------------------------------ cameras
def sub(a, b): return tuple(p - q for p, q in zip(a, b))
def add(a, b, k=1.0): return tuple(p + q * k for p, q in zip(a, b))
def length(a): return math.sqrt(sum(p * p for p in a))
def turn(x, y, deg):
    r = math.radians(deg)
    return x * math.cos(r) - y * math.sin(r), x * math.sin(r) + y * math.cos(r)


def inside(p, box, pad=WALL):
    return all(box[i] + pad - 1e-6 <= p[i] <= box[i + 3] - pad + 1e-6 for i in range(3))


def through(a, b, box):
    """True when the line from a to b passes through a box."""
    lo, hi = 0.0, 1.0
    for i in range(3):
        d = b[i] - a[i]
        if abs(d) < 1e-9:
            if not box[i] < a[i] < box[i + 3]:
                return False
            continue
        p, q = sorted(((box[i] - a[i]) / d, (box[i + 3] - a[i]) / d))
        lo, hi = max(lo, p), min(hi, q)
    return lo < hi


def blocked(cam, target, others, radius=.27):
    """True when somebody, or something, stands between the camera and the face we are filming."""
    d = sub(target, cam)
    L = length(d)
    n = math.hypot(d[0], d[1]) or 1
    for side in (-.09, 0, .09):  # one ear, the nose, the other ear
        ear = (target[0] - d[1] / n * side, target[1] + d[0] / n * side, target[2] - .03)
        near = add(cam, sub(ear, cam), 1 - min(.12 / L, .5))
        if any(through(cam, near, box) for box in W.OBSTACLES):
            return True
    for o in others:
        k = sum((o[i] - cam[i]) * d[i] for i in range(3)) / (L * L)
        if .05 < k < .93:
            near = add(cam, d, k)
            if math.hypot(near[0] - o[0], near[1] - o[1]) < radius and near[2] < o[2] + .25:
                return True
    return False


def reach(origin, direction, box, want):
    """How far you can go from origin before leaving the box."""
    far = want
    for i in range(3):
        if abs(direction[i]) > 1e-6:
            lim = (box[i + 3] - WALL if direction[i] > 0 else box[i] + WALL) - origin[i]
            far = min(far, lim / direction[i])
    return far


def frame_single(sc, chars, sh, line_side, box):
    t = sh["start"] + .3
    who = sh["who"][-1]
    _, eye, yaw = person_at(sc, chars, who, t)
    other = sh["who"][0] if sh["size"] == "OVER" else partner(sc, who, t)
    if other:
        o_eye = person_at(sc, chars, other, t)[1]
        ex, ey = o_eye[0] - eye[0], o_eye[1] - eye[1]
    else:
        ex, ey = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
    n = math.hypot(ex, ey) or 1
    ex, ey = ex / n, ey / n
    # The side of the line between the two people stays the same for the whole scene.
    first = min(sc["cast"]) == who or (other and who < other)
    sign = line_side * (1 if first else -1)
    lift = dict(LOW=-.55, HIGH=.9).get(sh["size"], .04)
    others = [person_at(sc, chars, w, t)[1] for w in sc["cast"] if w != who and not (sh["size"] == "OVER" and w == other)]
    best = None
    for extra in (0, 8, 16, 26, 38, 52, 68, 84):
        if sh["size"] == "OVER":
            # Just behind the near person's shoulder.
            back = .75
            px, py = turn(-ex, -ey, 0)
            sx, sy = turn(ex, ey, 90 * sign)
            cam = (o_eye[0] + ex * back + sx * (.38 + extra * .006), o_eye[1] + ey * back + sy * (.38 + extra * .006), o_eye[2] + .08)
            want = length(sub(cam, eye))
            d = tuple(v / want for v in sub(cam, eye))
        else:
            dx, dy = turn(ex, ey, sign * (OFF_AXIS[sh["size"]] + extra))
            want = FRAME[sh["size"]] * sh["lens"] / SENSOR_H
            d = (dx, dy, lift / max(want, .6))
            k = length(d)
            d = tuple(v / k for v in d)
        far = reach(eye, d, box, want)
        cam = add(eye, d, far)
        lens = max(18.0, sh["lens"] * far / want)
        score = (blocked(cam, eye, others), far < .55, extra, -far)
        if best is None or score < best[0]:
            best = (score, cam, lens, far)
    score, cam, lens, far = best
    h = SENSOR_H / lens * far
    # Eyes on the upper third, with room in the direction they look.
    aim = (eye[0] + ex * h * .10, eye[1] + ey * h * .10, eye[2] - h * .16)
    return cam, aim, lens, who, score[0]


def frame_group(sc, chars, sh, line_side, box):
    t = sh["start"] + .3
    ppl = [person_at(sc, chars, w, t) for w in sh["who"]]
    eyes = [p[1] for p in ppl]
    mid = tuple(sum(e[i] for e in eyes) / len(eyes) for i in range(3))
    if len(eyes) > 1:
        a, b = sorted(sh["who"])[:2]
        ea, eb = person_at(sc, chars, a, t)[1], person_at(sc, chars, b, t)[1]
        ax, ay = eb[0] - ea[0], eb[1] - ea[1]
    else:
        yaw = math.radians(ppl[0][2])
        ax, ay = -math.sin(yaw), math.cos(yaw)
    n = math.hypot(ax, ay) or 1
    ax, ay = ax / n, ay / n
    spread = max(abs((e[0] - mid[0]) * ax + (e[1] - mid[1]) * ay) for e in eyes) * 2
    pad = 1.0 if sh["size"] == "TWO" else 2.6
    need_w = spread + pad
    need_h = 1.25 if sh["size"] == "TWO" else 2.5
    width = max(need_w, need_h * SENSOR_W / SENSOR_H)
    lift = .10 if sh["size"] == "TWO" else .55
    best = None
    for extra in (0, 12, -12, 25, -25, 40, -40, 55, -55, 70, -70):
        dx, dy = turn(ax, ay, 90 * line_side + extra)
        want = width * sh["lens"] / SENSOR_W
        d = (dx, dy, lift / want)
        k = length(d)
        d = tuple(v / k for v in d)
        far = reach(mid, d, box, want)
        cam = add(mid, d, far)
        lens = sh["lens"] * far / want
        hidden = any(blocked(cam, e, [q for q in eyes if q is not e]) for e in eyes)
        score = (hidden, lens < 14, lens < sh["lens"] * .75, abs(extra), -far)
        if best is None or score < best[0]:
            best = (score, cam, max(12.0, lens), far)
    score, cam, lens, far = best
    h = SENSOR_H / lens * far
    focus = sh["who"][0]
    return cam, (mid[0], mid[1], mid[2] - h * .14), lens, focus, score[0]


def ease(move, t):
    """How far along its move a camera is. The same curve as StorySubsystem::FrameShot."""
    t = min(1.0, max(0.0, t))
    soft = t * t * (3 - 2 * t)
    return .85 * t + .15 * soft if move == "even" else soft


def camera_at(sh, t):
    """Camera and aim of a shot at scene time t, in metres."""
    k = ease(sh["move"], (t - sh["start"]) / max(sh["end"] - sh["start"], .1))
    if "path" not in sh:
        return tuple(tuple(p + (q - p) * k for p, q in zip(sh[u], sh[u + "_end"])) for u in ("cam", "aim"))
    stops = W.GLIDES[sh["path"]]
    n = len(stops) - 1
    i = min(int(k * n), n - 1)
    f = k * n - i
    four = [stops[min(max(i + j, 0), n)] for j in (-1, 0, 1, 2)]
    return tuple(tuple(.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3)
                       for a, b, c, d in zip(*(s[u] for s in four))) for u in (0, 1))


def place_cameras(sc, chars):
    box = W.SETS[sc["set"]]
    tries = []
    for side in (1, -1):
        cams = []
        for sh in sc["shots"]:
            if sh["size"] in ("GLIDE", "POV"):
                c0, a0 = W.GLIDES[sh["path"]][0]
                cams.append((c0, a0, sh["lens"], "", False))
                continue
            f = frame_group if sh["size"] in ("TWO", "WIDE") else frame_single
            cams.append(f(sc, chars, sh, side, box))
        lost = sum(abs(math.log(c[2] / s["lens"])) for c, s in zip(cams, sc["shots"])) + 3 * sum(c[4] for c in cams)
        tries.append((lost, side, cams))
    _, sc["line_side"], cams = min(tries, key=lambda x: x[0])
    for sh, (cam, aim, lens, focus, hidden) in zip(sc["shots"], cams):
        d = sub(aim, cam)
        L = length(d)
        fx, fy = d[0] / math.hypot(d[0], d[1]), d[1] / math.hypot(d[0], d[1])
        rx, ry = (fy, -fx) if sh["side"] == "R" else (-fy, fx)
        end, aim2 = cam, aim
        if sh["move"] in ("push", "hand"):
            end = add(cam, d, .12 if sh["move"] == "push" else .03)
        elif sh["move"] == "pull":
            end = add(cam, d, -.16)
        elif sh["move"] == "drift":
            end = (cam[0] + rx * L * .10, cam[1] + ry * L * .10, cam[2])
        elif sh["move"] == "orbit":
            ox, oy = turn(cam[0] - aim[0], cam[1] - aim[1], 14 if sh["side"] == "R" else -14)
            end = (aim[0] + ox, aim[1] + oy, cam[2])
        elif sh["move"] == "rise":
            cam, end = (cam[0], cam[1], cam[2] - .35), (cam[0], cam[1], cam[2] + .5)
        if "path" in sh:
            end, aim2 = W.GLIDES[sh["path"]][-1]
        if sh.get("path") in W.OPEN_AIR:
            sh.update(cam=cam, cam_end=end, aim=aim, aim_end=aim2, real_lens=round(lens, 1), focus=focus, hidden=hidden)
            continue
        cam = tuple(min(max(v, box[i] + WALL), box[i + 3] - WALL) for i, v in enumerate(cam))
        end = tuple(min(max(v, box[i] + WALL), box[i + 3] - WALL) for i, v in enumerate(end))
        sh.update(cam=cam, cam_end=end, aim=aim, aim_end=aim2, real_lens=round(lens, 1), focus=focus, hidden=hidden)


# ------------------------------------------------------------------ out
def ue(p): return [round(p[0] * 100, 1), round(-p[1] * 100, 1), round(p[2] * 100, 1)]


def to_json(chars, scenes, missions):
    out = dict(version=2, characters=list(chars.values()), scenes=[], steps=missions["steps"],
               barks=[dict(kind=k, lines=v) for k, v in missions["barks"].items()])
    for sc in scenes:
        s = dict(id=sc["id"], title=sc["title"], set=sc["set"], look=sc["look"], sky=sc["sky"], duration=sc["duration"], lines=[
            {**{k: ln[k] for k in ("id", "who", "feel", "text", "start", "end")}, "mood": MOODS.get(ln["feel"], "calm")} for ln in sc["lines"]],
            art=[dict(type=a["type"], start=a["start"], end=a["end"], number=a.get("number", 0), text=a.get("text", ""),
                      sub=a.get("sub", ""), who=a.get("who", []),
                      **({"tags": [dict(at=g["at"], until=next(x["end"] for x in sc["shots"] if x["start"] <= g["at"] < x["end"]), pos=ue(W.TAGS[g["place"]]), text=g["text"], sub=g["sub"]) for g in a["tags"]]} if "tags" in a else {})) for a in sc["art"]],
            events=sc["events"], poses=sc["poses"], acts=sc["acts"], cast=[], moves=[], shots=[])
        for w, c in sc["cast"].items():
            m = W.MARKS[c["mark"]]
            s["cast"].append(dict(who=w, pos=ue(m), yaw=-m[3], pose=c["pose"]))
        for mv in sc["moves"]:
            m = W.MARKS[mv["mark"]]
            s["moves"].append(dict(who=mv["who"], pos=ue(m), yaw=-m[3], start=mv["start"], end=mv["end"]))
        for sh in sc["shots"]:
            s["shots"].append(dict(start=round(sh["start"], 2), end=round(sh["end"], 2), size=sh["size"], move=sh["move"],
                                   lens=sh["real_lens"], fstop=sh["fstop"], focus=sh["focus"], cam=ue(sh["cam"]), cam_end=ue(sh["cam_end"]),
                                   aim=ue(sh["aim"]), aim_end=ue(sh["aim_end"]),
                                   **({"path": [ue(p) for stop in W.GLIDES[sh["path"]] for p in stop]} if "path" in sh else {})))
        out["scenes"].append(s)
    out["places"] = [dict(id=k, pos=ue(v), radius=v[3] * 100) for k, v in W.PLACES.items()]
    return out


def screenplay(chars, scenes):
    o = ["# Rekindle: screenplay", "", "Made by `Tools/Story/compile_story.py` from `Story/rekindle.story`. Edit that file, not this one.",
         "Times are estimates from word count until real voices are recorded.", "", "## People", ""]
    o += ["- **%s** (%s): %s" % (c["name"], c["id"], c["about"]) for c in chars.values()]
    total = 0
    for sc in scenes:
        total += sc["duration"]
        o += ["", "## %s. %s" % (sc["id"], sc["title"]), "", "*%s, about %d seconds, %d shots*" % (sc["set"].replace("_", " "), sc["duration"], len(sc["shots"])), ""]
        for sh in sc["shots"]:
            o.append("`%s %s, %.0f mm, f/%.1f, %s`" % (sh["size"], " + ".join(sh["who"]) or sh["path"].replace("_", " "), sh["real_lens"], sh["fstop"], sh["move"]))
            o.append("")
            for it in sh["items"]:
                if it["kind"] == "SAY":
                    o += ["**%s** *(%s)* %s" % (it["who"], it["feel"], it["text"]), ""]
                elif it["kind"] in ("TITLE", "SPLIT", "FREEZE", "WIPE", "WORD", "BURST", "HUD", "TAG"):
                    o += ["> MOTION ART: %s %s" % (it["kind"].lower(), " / ".join(x for x in it["args"])), ""]
                elif it["kind"] in ("SURGE", "BLACKOUT", "SFX", "ACT", "WEAR", "SLAM"):
                    o += ["> %s %s" % (it["kind"], " ".join(it["args"])), ""]
    o.insert(4, "Total cutscene time: about %d min %02d s." % (total // 60, total % 60))
    return "\n".join(o) + "\n"


def validate(chars, scenes, missions):
    """Everything that would look or play wrong and can be known without opening Unreal."""
    bad, checks = [], 0

    def ok(cond, text):
        nonlocal checks
        checks += 1
        if not cond:
            bad.append(text)

    ids = [s["id"] for s in scenes]
    ok(len(set(ids)) == len(ids), "scene ids repeat")
    for sc in scenes:
        box = W.SETS[sc["set"]]
        for w in sc["cast"]:
            p = person_at(sc, chars, w, 0)[0]
            ok(inside((p[0], p[1], p[2] + 1), box, .2) or w == "THEO", "%s: %s stands outside the set" % (sc["id"], w))
        names = list(sc["cast"])
        for i, a in enumerate(names):
            for b in names[i + 1:]:
                pa, pb = person_at(sc, chars, a, sc["duration"])[0], person_at(sc, chars, b, sc["duration"])[0]
                ok(math.hypot(pa[0] - pb[0], pa[1] - pb[1]) > .7, "%s: %s and %s stand in each other" % (sc["id"], a, b))
        prev = None
        for i, sh in enumerate(sc["shots"]):
            tag = "%s shot %d (%s %s)" % (sc["id"], i + 1, sh["size"], ",".join(sh["who"]) or sh["path"])
            for key in ("cam", "cam_end") if sh.get("path") not in W.OPEN_AIR else ():
                ok(inside(sh[key], box, .2), tag + ": camera goes through a wall")
            ok(not sh["hidden"], tag + ": somebody blocks the view")
            ok(sh["end"] - sh["start"] >= .8, tag + ": shorter than 0.8 s")
            if "path" in sh and sh["path"] not in W.OPEN_AIR:
                for q in range(41):
                    ok(inside(camera_at(sh, sh["start"] + (sh["end"] - sh["start"]) * q / 40)[0], box, .1), tag + ": the path leaves the room")
            ok(sh["end"] - sh["start"] <= (40 if "path" in sh else 17), tag + ": too long (%.1f)" % (sh["end"] - sh["start"]))
            ok(sh["real_lens"] >= sh["lens"] * .45, tag + ": room too small, lens fell to %.0f mm" % sh["real_lens"])
            # The person we film really is in the picture, at the start and the end of the move.
            for t, cam in ((sh["start"] + .3, sh["cam"]), (sh["end"] - .05, sh["cam_end"])):
                for w in (sh["who"][-1:] if sh["size"] not in ("TWO", "WIDE") else sh["who"]):
                    if any(m["who"] == w and m["start"] < sh["end"] and m["end"] > sh["start"] for m in sc["moves"]):
                        continue
                    x, y = project(person_at(sc, chars, w, t)[1], cam, sh["aim"], sh["real_lens"])
                    ok(abs(x) < .98 and abs(y) < .98, tag + ": %s is out of frame (%.2f, %.2f)" % (w, x, y))
            if prev and prev.get("path") == sh.get("path") and prev["who"] == sh["who"] and prev["size"] == sh["size"]:
                ok(False, tag + ": same framing twice in a row looks like a jump")
            prev = sh
        for a, b in zip(sc["lines"], sc["lines"][1:]):
            ok(a["end"] <= b["start"], "%s: lines overlap" % sc["id"])
        for ln in sc["lines"]:
            ok(len(ln["text"]) <= 150, ln["id"] + ": too long to read as one subtitle")
        full = [a for a in sc["art"] if a["type"] in ("title", "split", "freeze", "wipe")]
        for a, b in zip(full, full[1:]):
            ok(a["end"] <= b["start"] + .01, "%s: %s and %s overlap" % (sc["id"], a["type"], b["type"]))
        for h in (a for a in sc["art"] if a["type"] == "hud"):
            for sh in sc["shots"]:
                if sh["start"] < h["end"] - .05 and sh["end"] > h["start"] + .05:
                    ok(sh["size"] == "POV", "%s: the lens display is up during a shot that is not through his eyes" % sc["id"])
            for g in h["tags"]:
                sh = [x for x in sc["shots"] if x["start"] <= g["at"] < x["end"]][0]
                pos = W.TAGS[g["place"]]
                for t in (min(g["at"] + .6, sh["end"]), sh["end"] - .1):
                    cam, aim = camera_at(sh, t)
                    x, y = project(pos, cam, aim, sh["real_lens"])
                    ok(abs(x) < .92 and abs(y) < .85, "%s: label %s is off screen at %.1f s (%.2f, %.2f)" % (sc["id"], g["place"], t, x, y))
        kinds = {a["type"] for a in sc["art"]}
        ok(len(kinds) >= 3 or len(sc["lines"]) < 4, sc["id"] + ": fewer than 3 kinds of motion art")
    places, prev_cut = set(W.PLACES), None
    used = [s["scene"] for s in missions["steps"] if s["type"] == "cutscene"]
    ok(used == ids, "missions must play every scene once, in order")
    for s in missions["steps"]:
        ok(s["type"] in ("cutscene", "goto", "surge", "restore", "hide", "escape"), s["id"] + ": unknown type")
        ok(s["type"] != "goto" or s.get("place") in places, s["id"] + ": unknown place")
        ok(s["type"] == "cutscene" or s.get("text"), s["id"] + ": needs an objective text")
    return checks, bad


def project(p, cam, aim, lens):
    """Screen position of p, -1 to 1 both ways."""
    f = sub(aim, cam)
    L = length(f)
    f = tuple(v / L for v in f)
    h = math.hypot(f[0], f[1])
    r = (f[1] / h, -f[0] / h, 0)
    u = (r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0])
    d = sub(p, cam)
    z = sum(a * b for a, b in zip(d, f))
    if z <= 0:
        return 9, 9
    return (sum(a * b for a, b in zip(d, r)) / z * lens / (SENSOR_W / 2), sum(a * b for a, b in zip(d, u)) / z * lens / (SENSOR_H / 2))


def load():
    with open(os.path.join(ROOT, "Story", "rekindle.story"), encoding="utf-8") as f:
        chars, scenes = parse(f.read())
    with open(os.path.join(ROOT, "Story", "missions.json"), encoding="utf-8") as f:
        missions = json.load(f)
    for sc in scenes:
        time_scene(sc)
        place_cameras(sc, chars)
    return chars, scenes, missions


def main():
    chars, scenes, missions = load()
    checks, bad = validate(chars, scenes, missions)
    for b in bad:
        print("PROBLEM", b)
    print("%d checks, %d problems" % (checks, len(bad)))
    print("%d scenes, %d shots, %d lines, %d pieces of motion art, %.1f minutes" % (
        len(scenes), sum(len(s["shots"]) for s in scenes), sum(len(s["lines"]) for s in scenes),
        sum(len(s["art"]) for s in scenes), sum(s["duration"] for s in scenes) / 60))
    if not bad and "--check" not in sys.argv:
        path = os.path.join(ROOT, "Content", "Story", "story.json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump(to_json(chars, scenes, missions), f, ensure_ascii=False, indent=1)
        with open(os.path.join(ROOT, "Story", "SCREENPLAY.md"), "w", encoding="utf-8") as f:
            f.write(screenplay(chars, scenes))
        print("wrote Content/Story/story.json and Story/SCREENPLAY.md")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
