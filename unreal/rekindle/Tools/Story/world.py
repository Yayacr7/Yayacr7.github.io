"""One map of the block, shared by the Blender builder, the story compiler and the Unreal setup.

Metres. x runs along the avenue, y across it (+y is the north side), z is up.
The avenue is 30 m wall to wall: y -15 to 15, with 5 m pavements.
"""

AVENUE_HALF, KERB = 15.0, 10.0
BLOCK_X = 46.0

# Building A: the brick walk-up where Micah grew up.  Building B: the stone high-rise.  C: the glass tower.
A = dict(x0=-40.0, x1=-28.0, y0=15.0, y1=31.0, storey=3.4, floors=5)
B = dict(x0=-4.0, x1=20.0, y0=15.0, y1=37.0, lobby=5.6, storey=3.6, office=5, terrace=6, top=16)
C = dict(x0=2.0, x1=30.0, y0=-39.0, y1=-15.0, lobby=8.0, storey=4.0, floors=26)


def b_floor(n):
    """Height of floor n in building B. 0 is the lobby."""
    return 0.0 if n == 0 else B["lobby"] + (n - 1) * B["storey"]


A_ROOF = A["storey"] * A["floors"]
OFFICE_Z, TERRACE_Z = b_floor(B["office"]), b_floor(B["terrace"])
POSY_Z, MICAH_Z = A["storey"] * 3, A["storey"] * 2

# Rooms: inside faces (x0, y0, z0, x1, y1, z1). leak = how much of a surge the street sees (1 = like outdoors).
ROOMS = {
    "a_hall":   dict(box=(-39.7, 15.3, 0.0, -37.2, 30.7, 3.1), leak=0.45, lamp=(-38.4, 21.0, 2.8)),
    "a_stairs": dict(box=(-37.0, 24.0, 0.0, -31.0, 30.7, 17.0), leak=0.30, lamp=(-34.0, 24.7, 9.6)),
    "micah":    dict(box=(-37.0, 15.3, MICAH_Z, -28.3, 23.7, MICAH_Z + 3.1), leak=0.70, lamp=(-32.0, 19.5, MICAH_Z + 2.6)),
    "posy":     dict(box=(-37.0, 15.3, POSY_Z, -28.3, 23.7, POSY_Z + 3.1), leak=0.70, lamp=(-32.0, 19.5, POSY_Z + 2.6)),
    "b_lobby":  dict(box=(-3.6, 15.4, 0.0, 19.6, 30.0, 5.2), leak=0.70, lamp=(8.0, 23.0, 4.6)),
    "b_stairs": dict(box=(-3.6, 30.2, 0.0, 2.4, 36.7, TERRACE_Z), leak=0.30, lamp=(-0.6, 31.0, 9.0)),
    "b_office": dict(box=(-3.6, 15.4, OFFICE_Z, 19.6, 30.0, OFFICE_Z + 3.2), leak=0.70, lamp=(8.0, 23.0, OFFICE_Z + 2.8)),
    "c_lobby":  dict(box=(2.4, -38.6, 0.0, 29.6, -15.4, 7.6), leak=0.90, lamp=(16.0, -27.0, 6.5)),
}

# Sets for the cutscenes: the space a camera may use. "open" sets are outdoors.
SETS = {
    "posy_flat": ROOMS["posy"]["box"],
    "micah_flat": ROOMS["micah"]["box"],
    "stairwell": (-39.7, 15.3, POSY_Z, -37.2, 30.7, POSY_Z + 3.1),
    "a_roof": (-39.6, 15.4, A_ROOF, -28.4, 30.6, A_ROOF + 9.0),
    "avenue": (-46.0, -14.6, 0.0, 46.0, 14.6, 14.0),
    "lobby": ROOMS["b_lobby"]["box"],
    "office": ROOMS["b_office"]["box"],
    "sky": (-600.0, -600.0, 0.0, 600.0, 600.0, 400.0),
    "terrace": (-3.4, 15.8, TERRACE_Z, 19.4, 22.4, TERRACE_Z + 8.0),
}

# Marks: x, y, z of the floor, facing in degrees (0 = +x, 90 = +y).
MARKS = {
    # Posy's flat. Windows on the avenue side (y = 15).
    "posy_chair":  (-31.2, 18.6, POSY_Z, 160.0),
    "posy_table":  (-33.3, 19.4, POSY_Z, -20.0),
    "posy_window": (-33.6, 16.6, POSY_Z, -90.0),
    "posy_door":   (-36.0, 22.3, POSY_Z, -35.0),
    # Micah's flat, one floor below. His desk stands under the windows.
    "micah_sink": (-30.6, 20.6, MICAH_Z, -140.0),
    "micah_desk": (-32.7, 17.1, MICAH_Z, -90.0),
    "micah_box":  (-30.1, 19.5, MICAH_Z, 0.0),
    "micah_mid":  (-32.6, 19.6, MICAH_Z, 0.0),
    # Landing outside the flats
    "landing_a": (-38.4, 21.6, POSY_Z, 90.0),
    "landing_b": (-38.5, 24.0, POSY_Z, -90.0),
    # Roof of A
    "roof_edge":  (-33.5, 17.2, A_ROOF, -90.0),
    "roof_mid":   (-33.0, 20.4, A_ROOF, -100.0),
    "roof_hatch": (-34.8, 23.2, A_ROOF, -70.0),
    "roof_door":  (-34.75, 25.4, A_ROOF, -90.0),
    "try_up":     (-33.0, 19.7, A_ROOF + 2.5, -100.0),
    "try_down":   (-33.3, 18.7, A_ROOF, -100.0),
    # Straight up from the avenue
    "launch": (-18.0, 3.0, 0.0, 0.0),
    "sky_low": (-18.0, 3.0, 52.0, 0.0),
    "sky_top": (-18.0, 3.0, 215.0, 0.0),
    "sky_dive": (-14.0, 3.0, 70.0, 0.0),
    # Avenue
    "cart":        (-12.0, 11.8, 0.0, -90.0),
    "cart_front":  (-12.2, 9.4, 0.0, 90.0),
    "cart_side":   (-9.6, 10.2, 0.0, 150.0),
    "avenue_mid":  (-18.0, 3.0, 0.0, 0.0),
    "avenue_far":  (6.0, 2.0, 0.0, 180.0),
    # Lobby of B. The lifts are on the back wall (y = 30).
    "lift_front": (10.0, 27.4, 0.0, 90.0),
    "lift_in":    (10.0, 29.0, 0.0, -90.0),
    "lobby_mid":  (8.6, 23.0, 0.0, 80.0),
    "lobby_door": (8.0, 17.0, 0.0, 90.0),
    # Office
    "office_mid":    (9.0, 22.0, OFFICE_Z, 180.0),
    "office_window": (3.2, 21.2, OFFICE_Z, 0.0),
    "office_desk":   (12.6, 25.0, OFFICE_Z, 200.0),
    # Terrace of B
    "terrace_edge": (7.0, 17.0, TERRACE_Z, 90.0),
    "terrace_mid":  (8.6, 20.0, TERRACE_Z, -120.0),
    "terrace_side": (12.6, 19.0, TERRACE_Z, 180.0),
    "terrace_near": (7.6, 18.7, TERRACE_Z, -110.0),
}

# Camera paths for shots without people: stops of (camera, aim). The camera runs smoothly through all of them.
_M = MICAH_Z
_LENS, _FUSES = (-31.35, 15.91, _M + .885), (-33.55, 15.85, _M + .82)
GLIDES = {
    # The whole desk, then round the corner and along the wall he never takes down.
    "life":      [((-35.2, 16.75, _M + 1.18), (-34.7, 15.80, _M + .80)), ((-34.0, 16.62, _M + 1.10), (-33.6, 15.80, _M + .82)),
                  ((-32.8, 16.62, _M + 1.10), (-32.4, 15.80, _M + .82)), ((-31.6, 16.85, _M + 1.16), (-31.0, 15.95, _M + .86)),
                  ((-30.35, 17.6, _M + 1.40), (-28.6, 17.2, _M + 1.30)), ((-29.75, 18.8, _M + 1.52), (-28.35, 18.8, _M + 1.50)),
                  ((-29.70, 20.0, _M + 1.54), (-28.35, 20.1, _M + 1.52)), ((-29.55, 20.9, _M + 1.52), (-28.35, 21.0, _M + 1.50))],
    "tape":      [((-32.95, 16.55, _M + 1.10), (-32.62, 15.88, _M + .80)), ((-32.85, 16.40, _M + 1.04), (-32.62, 15.88, _M + .80))],
    "lens":      [((-31.75, 16.60, _M + 1.05), _LENS), ((-31.60, 16.35, _M + .98), _LENS)],
    "grab_lens": [((-32.0, 16.9, _M + 1.35), _LENS), ((-31.75, 16.6, _M + 1.10), _LENS)],
    "grab_fuse": [((-33.3, 16.8, _M + 1.20), _FUSES), ((-33.42, 16.5, _M + 1.02), _FUSES)],
    "breaker":   [((-32.7, 17.1, _M + 1.70), (-36.9, 18.7, _M + 1.45)), ((-33.2, 17.3, _M + 1.70), (-36.9, 19.2, _M + 1.45))],
    "ceiling":   [((-33.2, 17.3, _M + 1.70), (-32.0, 18.3, _M + 2.95)), ((-33.2, 17.4, _M + 1.70), (-31.9, 18.4, _M + 3.0))],
    "window":    [((-32.75, 15.95, _M + 1.72), (-31.15, 13.0, _M + 2.55)), ((-32.75, 15.85, _M + 1.72), (-31.12, 13.0, _M + 2.70))],
    # The roof of A: over Micah's shoulder, then up, so the whole city opens down the avenue.
    "roof_open":  [((-30.4, 16.6, A_ROOF + 1.7), (-60.0, 5.5, A_ROOF + 1.4)), ((-28.8, 17.2, A_ROOF + 2.8), (-60.0, 5.0, A_ROOF + 3.4))],
    "roof_net":   [((-28.7, 22.5, A_ROOF + 2.0), (-60.0, 11.0, A_ROOF + 2.2)), ((-28.7, 24.5, A_ROOF + 4.6), (-60.0, 11.0, A_ROOF + 4.0))],
    "roof_dawn":  [((-28.7, 22.8, A_ROOF + 2.6), (-60.0, 6.0, A_ROOF + 3.6)), ((-28.9, 21.4, A_ROOF + 1.9), (-60.0, 6.0, A_ROOF + 3.4))],
    "roof_last":  [((-28.7, 22.5, A_ROOF + 2.0), (-60.0, 10.0, A_ROOF + 2.6)), ((-28.7, 25.5, A_ROOF + 5.5), (-60.0, 9.0, A_ROOF + 6.5))],
    # Alone in the dark flat, one take: from behind him at the sink, round to his face at the desk.
    "alone":     [((-32.5, 22.9, _M + 1.62), (-30.7, 20.7, _M + 1.45)), ((-34.0, 20.6, _M + 1.60), (-32.0, 18.5, _M + 1.45)),
                  ((-34.7, 18.6, _M + 1.58), (-32.6, 17.3, _M + 1.45)), ((-34.1, 16.5, _M + 1.60), (-32.72, 17.06, _M + 1.60))],
    # The wall he never takes down, then the suit from the boots up.
    "wall":      [((-29.85, 18.4, _M + 1.48), (-28.35, 18.4, _M + 1.48)), ((-29.75, 20.3, _M + 1.54), (-28.35, 20.4, _M + 1.52))],
    "suit_up":   [((-30.5, 18.9, _M + .35), (-32.55, 19.6, _M + .12)), ((-30.4, 19.3, _M + .95), (-32.55, 19.6, _M + .85)), ((-30.7, 19.9, _M + 1.60), (-32.55, 19.6, _M + 1.58))],
    # The first try, one take: up with him, down with him, and round until the door behind him opens.
    "first_try": [((-29.5, 17.6, A_ROOF + 1.0), (-33.0, 20.4, A_ROOF + 1.35)), ((-29.7, 17.3, A_ROOF + .9), (-33.0, 20.0, A_ROOF + 2.0)), ((-29.9, 17.0, A_ROOF + .9), (-33.0, 19.7, A_ROOF + 3.7)),
                  ((-30.1, 16.5, A_ROOF + .8), (-33.3, 18.8, A_ROOF + .7)), ((-30.6, 16.1, A_ROOF + 1.0), (-33.3, 18.6, A_ROOF + .8)), ((-31.4, 15.8, A_ROOF + 1.55), (-33.6, 18.0, A_ROOF + 1.5)),
                  ((-31.9, 15.75, A_ROOF + 1.7), (-34.3, 20.5, A_ROOF + 1.5))],
    "lobby_walk": [((12.2, 19.6, 1.5), (8.2, 17.6, 1.5)), ((12.6, 22.6, 1.6), (9.0, 22.0, 1.5)), ((12.9, 25.6, 1.58), (10.0, 27.2, 1.55))],
    # The second try: the empty street, up the canyon, over the roofs, and down again.
    "street_alone": [((-23.4, -.6, .45), (-18.0, 3.0, 1.35)), ((-22.2, .4, .40), (-18.0, 3.0, 1.45))],
    "leap":      [((-15.2, 5.9, .32), (-18.0, 3.0, 1.2)), ((-15.2, 5.9, .32), (-18.0, 3.0, 14.0)), ((-15.2, 5.9, .32), (-18.0, 3.0, 80.0))],
    "rise": [((-46.0, -8.0, 150.0), (-18.0, 3.0, 60.0)), ((-46.0, -8.0, 150.0), (-18.0, 3.0, 143.0)), ((-44.0, -8.0, 152.0), (-18.0, 3.0, 214.0))],
    "over": [((-13.0, 4.8, 216.9), (-18.0, 3.0, 216.55)), ((-15.2, -2.2, 217.4), (-17.9, 3.2, 216.3)), ((-23.4, 1.4, 218.0), (-16.4, 3.4, 215.9))],
    "dive": [((-23.5, 1.0, 217.6), (-17.0, 3.0, 215.0)), ((-27.0, .5, 168.0), (-16.0, 3.0, 143.0)), ((-30.0, .5, 100.0), (-14.0, 3.0, 74.0))],
    "dawn_city": [((-430.0, -1720.0, 330.0), (60.0, 0.0, 95.0)), ((-300.0, -1600.0, 285.0), (60.0, 0.0, 100.0))],
    "dark_lens": [((-31.75, 16.60, _M + 1.0), _LENS), ((-31.95, 16.95, _M + 1.08), _LENS)],
}

# Paths that leave their set on purpose: a look at the whole city from outside.
OPEN_AIR = {"dawn_city"}

# Things the lens can name: where the label is pinned.
TAGS = {
    "breaker":   (-36.93, 19.6, _M + 1.55),
    "posy":      (-31.2, 18.6, POSY_Z + .9),
    "south_grid": (-20.0, -300.0, 110.0),
    "glass_tower": (12.0, -20.0, 30.0),
}

# Places the missions send you to, and how close counts (metres).
PLACES = {
    "start":        (-38.4, 26.0, POSY_Z, 1.5),
    "posy_door":    (-37.2, 22.3, POSY_Z, 2.2),
    "a_hall_door":  (-38.4, 16.5, 0.0, 2.5),
    "a_roof":       (-33.5, 19.0, A_ROOF, 4.0),
    "avenue":       (-20.0, 5.0, 0.0, 6.0),
    "b_lobby":      (8.0, 19.0, 0.0, 4.0),
    "b_lift":       (10.0, 27.0, 0.0, 2.5),
    "b_office":     (6.0, 22.0, OFFICE_Z, 4.0),
    "b_terrace":    (8.0, 19.0, TERRACE_Z, 4.5),
}

# Where the Hunter cannot see you if you stay still and crouched. (x, y, z, radius)
HIDE_SPOTS = [
    (-38.4, 29.0, 0.0, 1.4), (-29.6, 22.4, MICAH_Z, 1.3), (16.5, 28.2, 0.0, 1.6),
    (17.6, 17.4, OFFICE_Z, 1.6), (-1.6, 24.0, OFFICE_Z, 1.5), (-20.0, 13.6, 0.0, 1.4), (24.0, -13.4, 0.0, 1.5),
]

# Things a camera must see past, as boxes (x0, y0, z0, x1, y1, z1). The same furniture city.py builds.
# "storyboard.py -- x --sight" fires rays at the real meshes and names anything missing here.
_P, _R = POSY_Z, A_ROOF
OBSTACLES = [
    (-28.85, 20.55, _P, -28.30, 23.35, _P + 2.05), (-33.45, 23.0, _P, -32.65, 23.8, _P + 1.80), (-35.95, 23.0, _P, -33.65, 23.8, _P + 2.20),  # shelves, fridge, kitchen
    (-30.98, 18.05, _P, -30.68, 19.18, _P + 1.16), (-30.25, 17.3, _P, -29.8, 17.85, _P + .75), (-34.5, 19.3, _P, -34.1, 19.8, _P + 1.0),        # chair back, oxygen, radio
    (-37.4, 23.8, _R, -35.3, 24.25, _R + 2.9), (-34.2, 23.8, _R, -30.6, 24.25, _R + 2.9), (-37.4, 24.2, _R, -30.6, 31.0, _R + 2.9),              # stair house on the roof
    (5.55, 28.05, 0, 9.05, 28.30, 3.5), (10.95, 28.05, 0, 14.45, 28.30, 3.5), (5.55, 28.05, 2.5, 14.45, 28.30, 3.5),                          # lift front, either side of the doors
    (8.55, 28.2, 0, 8.85, 30.0, 3.4), (11.15, 28.2, 0, 11.45, 30.0, 3.4),
    (.6, 19.1, 0, 1.4, 19.9, 5.2), (.6, 25.1, 0, 1.4, 25.9, 5.2), (15.6, 19.1, 0, 16.4, 19.9, 5.2), (15.6, 25.1, 0, 16.4, 25.9, 5.2),          # lobby columns
    (-13.1, 10.4, .3, -10.9, 11.5, 1.06), (-12.9, 10.9, 1.05, -12.15, 11.3, 1.68), (-13.4, 9.95, 2.06, -10.6, 11.75, 2.32),                    # coffee cart: body, urns, awning
] + [(-12 + x - .06, 10.95 + y - .06, 1.0, -12 + x + .06, 10.95 + y + .06, 2.3) for x in (-1.05, 1.05) for y in (-.5, .5)]                 # and its four posts
