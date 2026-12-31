"""Who they are. Face numbers are standard deviations from the average scanned face (see base.measures)."""
# Micah: how much of each scanned shape (standard deviations), solved from marks on the approved picture with fit_head.py
COEF = (0.98, -1.53, -1.12, 2.42, -0.5, 0.1, 0.49, 0.44, 0.45, -1.05, -0.2, 1.14, -0.53, 0.12, 1.6, -0.04, 0.45, 0.01, -0.03, -0.98, 0.53, -0.09, -0.35, 0.63, -0.03, -0.15, 0.11, 0.62, -0.56, -0.27, -0.62, 0.27, -0.0, 0.27, 0.06, -0.43, 0.08, -0.29, -0.02, 0.42, 0.74, 0.14, 0.02, -0.34, -0.82, 0.19, -0.19, -0.34, 0.26, -0.15, -0.23, -0.21, 0.19, 0.14, -0.2, -0.16, 0.17, -0.22, 0.06, 0.01)
CAST = {
    "MICAH": dict(hero=True, lead=True, wear_id="MICAH", tall=.72, body_h=1.835,
                  style="groomed", iris=((.012, .006, .003), (.070, .034, .015), (.12, .060, .022)), white=.72,
                  skin="hero", photo=dict(cm=.6, yc=.4), hair=(34, 28, 27), beard=.62, fine_beard=True, brow=1.35, brow_n=300, brow_flat=.55, lash=.72, detail=2, beard_len=.0017, beard_n=2400, frown=2.0, lip=(160, 108, 98),
                  # the scan shapes that match the approved picture, solved from marks on it (coef), then a stronger jaw, chin and nose
                  drop=.0020, bite=.93, slim=.050, coef=COEF, face=dict(face_w=-.9, cheek_w=-.7, jaw_w=.7, chin_w=.9, nose_l=1.3, nose_out=.5, bridge=.9, chin_out=1.8, brow_h=-.5, lip_h=-.5, brow_out=.8, face_h=1.0),
                  rest=dict(eyeSquintLeft=.28, eyeSquintRight=.28, eyeBlinkLeft=.10, eyeBlinkRight=.10, browDownLeft=.25, browDownRight=.25), tired=.55, flush=.45, spots=.5, pores=1.0,
                  sex="male", age=32, race={"caucasian": 1}, h=1.85, weight=.50, muscle=.93, seed=8, mh=.5),
    "NADIA": dict(lead=True, slim=.034, suit="male_casualsuit01", shoes="shoes04", shoe_tone=.7, wear_id="NADIA",
                  style="puff", lid=.45, iris=((.008, .004, .003), (.034, .015, .008), (.056, .027, .011)), white=.74, bite=.95,
                  skin="brown", photo=dict(af=.8, cf=.2), hair=(24, 17, 15), brow=.95, brow_n=420, brow_flat=.25, lash=1.05, flush=.6, spots=.4, pores=.8, tired=.5, lip=(128, 74, 68),
                  sex="female", age=38, race={"african": .7, "caucasian": .3}, h=1.72, weight=.42, muscle=.55, seed=17, mh=.9,
                  rest=dict(eyeBlinkLeft=.16, eyeBlinkRight=.16, eyeSquintLeft=.25, eyeSquintRight=.25, browDownLeft=.22, browDownRight=.22, mouthSmileLeft=.10, mouthSmileRight=.10),
                  face=dict(jaw_w=-1.2, chin_w=-.8, nose_w=-.6, nose_l=-.3, brow_out=-.9, brow_h=-.1, lip_h=1.4, lip_out=.5, eye_open=.2, eye_w=.6, eye_tilt=.6, face_h=-.1, cheek_w=.4)),
    "CRANE": dict(suit="male_elegantsuit01", shoes="shoes06", shoe_tone=.8, wear_id="CRANE",
                  style="parted", iris=((.07, .10, .13), (.30, .37, .42), (.40, .38, .28)),
                  skin="pale", hair=(92, 86, 82), grey=.35, beard=.22, brow=1.0, frown=1.25, flush=.9,
                  sex="male", age=54, race={"caucasian": 1}, h=1.88, weight=.36, muscle=.55, seed=34, mh=.9,
                  face=dict(face_w=-1.0, cheek_w=-.3, jaw_w=-.5, face_h=1.5, nose_l=1.0, nose_out=1.0, bridge=1.1, nose_w=-.6, lip_h=-1.2, eye_open=-.5, brow_out=1.1, brow_h=-.5, chin_out=.8)),
    "HAMID": dict(suit="male_casualsuit03", shoes="shoes01", shoe_tone=.7, apron=True, wear_id="HAMID",
                  style="crop", beard_len=.0085, beard_n=4200, grey=.35, iris=((.030, .014, .007), (.12, .060, .025), (.18, .09, .035)),
                  skin="tan", hair=(66, 60, 57), beard=1.25, brow=1.5,
                  sex="male", age=61, race={"caucasian": .65, "asian": .35}, h=1.70, weight=.78, muscle=.5, seed=47, mh=.9,
                  face=dict(face_w=1.0, cheek_w=1.0, jaw_w=.8, nose_l=.8, nose_out=1.2, nose_w=.9, bridge=.9, lip_h=.2, eye_open=-.2, brow_out=.6, chin_out=-.3)),
    "POSY": dict(suit="female_elegantsuit01", shoes="shoes06", skirt=True, wear_id="POSY",
                  style="coils", iris=((.022, .012, .009), (.080, .045, .027), (.12, .07, .04)),
                  skin="deep", hair=(176, 172, 168), brow=.5, spots=.8, wear=1.1,
                  sex="female", age=78, race={"african": .95, "caucasian": .05}, h=1.58, weight=.6, muscle=.4, seed=55, mh=1.0,
                 face=dict(face_h=-.3, cheek_w=.5, jaw_w=-.1, lip_h=.2, nose_w=.6, eye_open=-.4, eye_w=.2, brow_out=-.3, chin_w=.1)),
    "THEO": dict(suit="male_casualsuit05", shoes="shoes04", wear_id="THEO",
                  lash=.8, style="mop", iris=((.05, .055, .03), (.22, .20, .10), (.35, .22, .08)),
                  skin="fair", hair=(96, 62, 38), brow=.7, spots=1.7, pores=.35, tired=.4, flush=1.2,
                  sex="male", age=11, race={"caucasian": 1}, h=1.42, weight=.4, muscle=.4, seed=66, mh=.85,
                 face=dict(jaw_w=-1.0, chin_w=-.8, face_h=-1.0, nose_l=-1.0, nose_out=-.8, bridge=-1.0, eye_open=.9, eye_w=.6, brow_out=-1.2, brow_h=.4, lip_h=.3, chin_out=-.6)),
    # People in the street: the same pipeline, lighter hair, no speaking parts.
    "CIVILIAN1": dict(suit="male_casualsuit06", shoes="shoes02", shoe_tone=.5, wear_id="CIV1", crowd=True, style="crop", iris=((.030, .014, .007), (.12, .060, .025), (.18, .09, .035)),
                      skin="brown", hair=(26, 20, 18), beard=.6, brow=1.1, sex="male", age=33, race={"african": .8, "caucasian": .2}, h=1.79, weight=.5, muscle=.6, seed=71, mh=.9, face=dict(jaw_w=.6, nose_w=.6)),
    "CIVILIAN2": dict(suit="female_casualsuit01", shoes="shoes02", wear_id="CIV2", ankles=True, crowd=True, style="mop", iris=((.030, .014, .007), (.10, .050, .025), (.15, .08, .03)),
                      skin="tan", hair=(36, 24, 19), brow=.8, sex="female", age=29, race={"asian": .7, "caucasian": .3}, h=1.65, weight=.42, muscle=.5, seed=72, mh=.9, face=dict(jaw_w=-.6, eye_open=.3)),
    "CIVILIAN3": dict(suit="toigo_male_double-breasted_suit", shoes="shoes06", wear_id="CIV3", crowd=True, style="parted", iris=((.05, .07, .08), (.20, .24, .22), (.3, .25, .12)),
                      skin="pale", hair=(98, 76, 56), beard=.2, sex="male", age=48, race={"caucasian": 1}, h=1.81, weight=.66, muscle=.45, seed=73, mh=.9, face=dict(face_w=.6, chin_out=-.3)),
    "CIVILIAN4": dict(suit="male_worksuit01", shoes="shoes01", shoe_tone=.6, wear_id="CIV4", crowd=True, style="swept", iris=((.030, .014, .007), (.12, .060, .025), (.18, .09, .035)),
                      skin="tan", hair=(40, 30, 25), beard=1.1, brow=1.2, sex="male", age=44, race={"caucasian": .5, "asian": .5}, h=1.75, weight=.62, muscle=.65, seed=74, mh=.9, face=dict(jaw_w=.7, brow_out=.4)),
}

# Micah before the suit: the same head on the same build, in the clothes he fixes radios in. Shares MICAH's skin sheet in the browser.
CAST["MICAHC"] = {**{k: v for k, v in CAST["MICAH"].items() if k not in ("hero", "tall", "body_h")},
                  "suit": "male_casualsuit05", "shoes": "shoes02", "shoe_tone": .35, "muscle": .8, "slim": .036}
