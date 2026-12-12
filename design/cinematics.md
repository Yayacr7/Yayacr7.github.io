# Skyforge Champions: shot bible

Owner: Cinematic Director. Code: the R3 module (`r3.js`, built into `index.html`),
mainly `r3Camera`, the Director block (`DIR`, `dirStart`, `dirEnd`, `dirFrame`,
`r3DirHit`, `r3DirSuper`) and the replay (`r3Record`, `r3HoldEnd`,
`r3ReplayPose`, `r3ReplayCam`). Keep this file in step with the code.

## Rules every shot follows

1. **The fight never changes.** Shots move only the camera and the picture.
   The one moment that holds game flow (the knockout replay) runs after the
   fight is decided, before the result screen, and can be skipped.
2. **Gameplay reads first.** In live play a Director shot lasts at most 0.5 s
   and is side-on, so both fighters and the gap between them stay in frame.
   Health bars are never covered.
3. **Each player's camera is their own.** Nothing here is sent online. Online
   fights get no replay (it would hold one player's result screen).
4. **Settings win.** Settings > Cinematic camera: Full / Light / Off. Reduced
   motion turns Full into Light. Classic 2D has none of this. Shake strength
   still controls shake. The 3D effects level only changes extras (rings and
   bursts need High or Ultra; the replay grade needs Ultra).
5. **Frame budget.** No shot adds a draw call. Low stays as light as before.

## How the Director picks a shot

A shot is an object with an `id`, a priority (`pri`), a minimum and a maximum
length (`min`, `max`, seconds), a cooldown (`cool`, seconds) and either a hard
cut or a blend in and out (`inT`, `outT`). `dirStart` refuses a shot that is
cooling down or that is not more important than the shot already running.
`dirEnd` starts the cooldown. Shots sit on top of the follow camera: a cut
replaces it outright, a blended shot mixes with it by a smoothstep weight.

| Priority | Shot |
|---|---|
| 100 | Instant replay (owns the camera; not a `DIR.shot`) |
| 80 | Super hero shot |
| 60 | Impact punch-in |
| 0 | Follow cameras (third person, side, flight chase, intro, knockout) |

The knockout cancels an impact punch-in at once.

## The moments

Times are in seconds. FOV is the vertical lens angle in degrees (lower = longer lens).

### 1. Intro: face-off, then crane (cutscene)
- **Trigger:** the "Ready?" count (`introT > 0`, 84 ticks, about 1.4 s).
- **"Ready?" (ticks 84-41):** a side-on medium two-shot (`r3FaceOff`), chest up,
  camera at 62% of the taller champion's height, aimed at 70%. The distance is
  worked out from the gap and the screen shape so each champion sits near an
  edge of the frame and the "Ready?" word sits in the gap between them.
  FOV 36, a slow 10% push in.
- **"Fight!" (ticks 40-0):** an eased move from the face-off to your follow
  camera with a 170-unit crane arc, arriving exactly as control starts. The
  camera is placed exactly on the path every frame (no lag).
- **Reduced motion:** holds the face-off, then a cut to the follow camera at "Fight!".
- **Why:** the face-off introduces both champions (it is the best place for
  faces); the crane then hands the player their own camera.
- **Limits:** the fight cannot start until the count ends anyway. Also at Off (this is the follow camera, not the Director).
- **Replaced (Dec 9):** the old crane from straight overhead read as a grey
  haze with two tiny figures under the "Ready?" word.

### 2. Neutral: follow cameras
- **Third person (default):** behind your champion and off to the open side,
  `back = 290 + gap x 0.26`, `side = 340 + gap x 0.2`, height 320, looking 62%
  of the way to the opponent. FOV 52.
- **Side view (C key or camera button, 2 players on one screen, the owner's movie):**
  square to the line at 1050 units, FOV 38.
- **Operator drift:** a slow drift of about 2-3 units (off with reduced motion).
- **Shake:** trauma-style smooth shake from the game's own `shake` value; shake
  setting at 0 turns it off.
- **Why:** the gap between the fighters is what every punch and dodge depends on.

### 3. Flight chase (follow camera, all levels)
- **Trigger:** a champion's flight weight `flyW` (Superman flying; jumps count less).
- **Shot:** your own flight: low and behind the flier looking up into the sky,
  FOV +11 (+2 in a flying attack), banking up to 0.075 rad. Someone else flying:
  the camera pulls back and tilts up to keep them in frame.
- **Why:** flight should feel like a chase plane, not a jump.

### 4. Impact punch-in (Director, Full only)
- **Trigger:** a hit that lands (`r3Recoil` sees the hit flash rise) and is either
  heavy (game shake > 12) or the third hit of a combo. Not on a knockout blow,
  not during a super, the intro, the owner's movie or 2 players on one screen.
- **Shot:** hard cut to a side-on two-shot, square to the fighting line, 430 units
  out (further on tall narrow screens), low (about 55 units under the contact
  point), aimed 60% at the contact point and 40% at the middle of the pair.
  Slow push from FOV 31 to 28, a 0.05 rad tilt. Follows the defender's
  knockback at 60%.
- **Duration:** min 0.3, max 0.42 (heavy 0.5). The clock stops while the game's
  hit stop freezes the moment, so the freeze is seen in close-up.
- **Cooldown:** 3.5. Priority 60.
- **Why:** this is the "it really landed" moment: glove on face, both bodies,
  the burst.
- **Limits:** side-on so the gap and the opponent stay visible; short enough not
  to cost a reaction; off at Light, Off and with reduced motion.

### 5. Super hero shot (Director, Full and Light; cutscene)
- **Trigger:** the game's super-move cutscene (`cine`) for either champion. Not in the owner's movie.
- **Shot:** blends in over 0.25 s. From the camera's own side of the line,
  nearly side-on and a little in front of the attacker (1.25 rad from their
  facing, turning to 0.95 rad over 5 s), 1.7 x body height away (more on
  narrow screens), 30% of the body height under the chest, looking slightly
  up. The aim point sits about a third of the way toward the target, so the
  attacker is on one side and the target fills the open half. A target thrown
  into the air pulls the aim up after it (up to 45% of its height, FOV up to +5).
  FOV 34. Blends out over 0.4 s when the cutscene ends.
- **Duration:** min 0.6, max 7 (ends with the cutscene). No cooldown. Priority 80.
- **Why:** the game already pauses for the super, so the camera can be a hero shot at no gameplay cost.
- **Known:** the move's own title card (bottom left) covers the attacker's
  legs, and on Ultra the game's big burst can white out the frame for a moment.
- **Replaced (Dec 9):** the old shot sat 150 under the chest looking up, so
  both champions were dark silhouettes against the sky and the target was
  often cut off.

### 6. Last stand (Director, Full only)
- **Trigger:** the lower health of the two drops under 25% (full strength at 10%), in live play.
- **Shot:** the follow camera moves 6% closer and FOV -4. A heartbeat pulse
  (about 1.15 beats/s) narrows FOV by up to 1.1 more (no pulse with reduced
  motion). A vignette: dark red if it is you, black if it is them. On Ultra the
  colour also drains to 70% and the film vignette deepens. Eases in and out at 2/s.
- **Why:** tension when the fight can end on the next hit, with no change to play.
- **Limits:** subtle on purpose: the frame never stops following.

### 7. Knockout: low orbit (follow camera, all levels)
- **Trigger:** `koFor` set (the game's slow-motion knockout).
- **Shot:** low (height 140) circling the fallen champion at 440 units, 0.3 rad/s,
  FOV 40, black film bars slide in.
- **Why:** the game already plays the knockout in slow motion; the camera mourns it.

### 8. Instant replay (Director, Full and Light, offline only; cutscene)
- **Trigger:** the result is about to show after a knockout (`endFight` asks
  `r3HoldEnd`). Needs at least 20 recorded ticks around the blow.
- **Never in:** online fights, Classic 2D, Off, the owner's movie, Rush, the
  training dummy, Brawl.
- **What is recorded:** a 300-slot ring buffer of both champions' joints and
  drawing state, every game tick while the fight runs (cleared at each intro,
  stops 36 ticks after the knockout), with a mark on each tick a blow landed.
  Drawing only; the game's state is not touched.
- **The blow:** the last marked hit at or up to 40 ticks before the knockout.
  The replay is the 60 ticks before it and 36 after.
- **Timing:** 0.5 speed, slowing to 0.125 within 9 ticks of the blow and
  letting go after it (about 3.5 s in all). A small white flash and a camera
  jolt (shake setting permitting) as it lands.
- **Shot:** white flash cut. Reverse angle (the far side of the line). A wide
  two-shot: the distance is worked out so both champions fit head to toe
  between the film bars at the screen's shape, then pushes in about 10% and
  FOV 34 to 30 by the blow. Swings slowly (-0.1 to +0.25 rad). Aimed at the
  pair as they were at the blow, 45% toward where they are now (so a thrown
  loser stays in frame) and 35% toward the blow. Recorded hits replay their
  rings and bursts (High, Ultra). Ultra grade: 78% colour and a stronger vignette.
- **Overlay:** black bars, a blinking red dot, "REPLAY", and "Tap or press any key
  to skip". The fight buttons, the camera button, the coaching tip and the
  game's "K.O.!" banner are hidden.
- **Skip:** any key, click or tap after the first 1.0 s of replay (or 1.5 s of
  real time), so a player still mashing punch does not skip it by accident;
  held-key repeats do not count.
- **Ends:** a short white flash, then the normal result screen.
- **Safety:** if the 3D view stops drawing (lost GPU, hidden tab), the result
  still comes after 12 s. Leaving the fight some other way drops the replay
  without a result screen.
- **Why:** the knockout is the climax; seeing it again from the other side is the movie moment.

### 9. Results
- The game's own result screen over the knockout orbit (moment 7). No Director
  shot: the card covers the middle of the picture, so a winner shot behind it
  was rated 6/10 and not built.

## Levels

| | Full | Light | Off |
|---|---|---|---|
| Follow cameras, intro crane, flight chase, knockout orbit | yes | yes | yes |
| Impact punch-in | yes | no | no |
| Last stand | yes | no | no |
| Super hero shot | yes | yes | no |
| Instant replay | yes | yes | no |

Reduced motion turns Full into Light. Default: Full.

## Ideas rated (Dec 8, 2026)

Built:
- Event-driven Director (priority, min/max, cooldown): **9/10**. The base for all the rest.
- Super hero shot: **9/10**. The game is already paused, so it is free drama.
- Cinematic camera setting (Full / Light / Off): **9/10**. Required by the limits.
- Impact punch-in on heavy hits and combo finishers: **8/10**. The clearest "it landed" moment. Minus 2: a cut in live play can disorient, so it is short, side-on, cooled down and off at Light.
- Knockout instant replay: **8/10**. Minus 2: it holds the result about 4 s, so it can be skipped and never runs online.
- Last-stand tension: **7/10**. Subtle on purpose.

Not built:
- Replay in online fights: **2/10**. It would hold one player's result and break "each camera is their own".
- Slow motion on big hits in live play: **3/10**. Changes the fight's timing.
- Opponent or first-person point of view shots: **3/10**. They hide the gap.
- Extra shake or Dutch angles on every hit: **4/10**. Restless; the trauma shake already covers it.
- Letterbox bars during supers: **5/10**. They would cover the super's own title band.
- Depth of field on punch-ins: **6/10**. A full-screen pass on Ultra for 0.4 s; not worth the cost.
- Multi-angle replay (two or three angles): **6/10**. Doubles the wait for little gain. Could be an option later.
- Cuts during flight (apex, dive): **6/10**. Flight is player-steered; a cut mid-flight loses your sense of direction. The chase camera stays.

## Fixes found while directing

- A hit could be missed on slow devices (the trigger needed the hit flash to
  read exactly 10). Any rise now counts.
- On slow devices several game ticks run in the frame a hit lands, so the hit
  stop could freeze on the follow-through with the glove short of the face. A
  blow that just landed now keeps its glove on the mark for 8 ticks.
- The hit ring and the punch-in used the previous blow's contact point (recoil
  ran before contact). They now wait until this frame's contact is placed.
- (Dec 9) The knockout blow never showed contact: contact was switched off as
  soon as the loser was knocked out, which is the same tick the blow lands. A
  blow that just landed now keeps its glove on the mark for its 8 ticks even
  on a knockout, live and in the replay.
- (Dec 9) The replay was timed on the knockout tick, which can come after the
  blow; it now finds the blow itself.
- (Dec 9) The replay was framed so tight that heads and the attacker were cut
  off and the glove landed out of frame.
