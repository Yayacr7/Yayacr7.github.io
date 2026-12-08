# MIX MONSTERS: Art Direction "Glow Lab" (v2 look)

Source of truth for the visual upgrade. Plain HTML/CSS/JS, Canvas 2D, no WebGL, no downloads.
Suggested owners: **[UI]** `css/style.css` + `index.html` markup · **[RENDER]** `js/renderer.js` ·
**[SCENE]** `js/scene.js` + habitat background in `js/habitat.js` · **[CINEMA]** `js/cinema.js`, `css/cinema.css`, hooks in `js/lab.js`.

**Shared contract (agree before coding):**
- Layers (z-index): `#sceneBg` canvas 0 (fixed, behind `#app`; `#app`, `main`, `.screen` and `#screen-title` get transparent backgrounds) ·
  topbar/nav 5 · `.cine-back` 38 (dimmer, beam, rays, rings) · `#modalRoot` 40 · `#flash` 45 · `#fx` 46 · `.cine-front` 47 (letterbox, title card) · dragLayer 50 · toasts 60.
- `MM.Scene.light(hex, intensity 0..1, ms)` sets the Lab key light (eased). Idle = cauldron liquid color at .38.
- Reveal modals get class `reveal <rarity>`; for reveals the cinema dims the world, so `.reveal.modal-back` background is transparent.
- Renderer cache keys start with `v3|` so old cached images are never shown.

## 1. The look: "Glow Lab"
A twilight alchemist's lab where every scene is lit by something magical you can see: the bubbling cauldron, a lamp, a sun, a crystal.
Deep violet-indigo worlds with glowing light sources, god rays, slow bokeh and drifting motes, frosted glass panels, and monsters that read
like glossy vinyl toys (soft 3D shading, specular shine, rim light, contact shadow). It feels like a premium modern mobile game or an
animated film at dusk: rich and cinematic, but always warm, bright-hearted and joyful, never scary or gritty.

## 2. Palette
```css
:root {
  --bg0: #0E0A24; --bg1: #1A1240; --bg2: #2B1E66; --bg3: #4B2FA0;  /* deepest -> lit haze */
  --bar: #06030F;                     /* letterbox bars only, never a page background */
  --glass-top: rgba(36,26,84,.80); --glass-bot: rgba(24,17,60,.88);  /* min alpha: keeps text readable */
  --glass-edge: rgba(255,255,255,.14); --glass-hi: rgba(255,255,255,.18);
  --solid: #231A50; --solid-deep: #1C1440;   /* glass fallback (Fancy off), modals, reading panels */
  --t1: #FFFFFF; --t2: #C9BEF2; --t3: #A99BE0;  /* t3 only on --solid / --solid-deep */
  --ink: #14092E;      /* text on bright buttons and pills */
  --edge-ink: #1A0F3D; /* monster outline base, pupils, shadow tint */
  --lime-hi: #D4FF7A; --lime: #8BEA4E; --lime-lo: #2FAE5E; --lime-lip: #1E7A44;  /* primary action, Goo */
  --violet-hi: #7A4BFF; --violet: #6A3BE8; --violet-lo: #5B2FD6; --violet-glow: #A98BFF;
  --danger-hi: #D12A4E; --danger-lo: #A3173A; --gold-hi: #FFD25A; --gold-lo: #F0A21A;
  --success: #3FD46A; --warn: #FFC53D; --cyan: #59F0FF; --pink: #FF4FB0;
  --ease-out: cubic-bezier(.16,1,.3,1); --ease-back: cubic-bezier(.34,1.56,.64,1);
  --t-fast: 120ms; --t-base: 220ms; --t-slow: 400ms;
}
```
Contrast (measured): white on `--solid` 15.6:1 · `--t2` on `--solid` 9.0:1 and ≥4.8:1 on glass even over pure white ·
`--t3` on `--solid` 6.3:1 (fails on glass over bright light, so solid only) · `--ink` on `--lime` 9.8:1 · white on `--violet-hi` 4.9:1 ·
white on `--danger-hi` 5.1:1 · `--ink` on every rarity color ≥5.9:1 · `--ink` on `--gold-lo` 8.9:1.

| Rarity | Glow | 2nd | Book frame | Reveal |
|---|---|---|---|---|
| Common ● | #6FE38A | none | 1.5px glow @55% | fast (7c) |
| Rare ◆ | #4AB8FF | #BDE6FF | 2px + inner glow | fast (7c) |
| Epic ★ | #B66CFF | #4AB8FF | 2px violet→blue gradient + inner glow | 7d |
| Legendary ♛ | #FFB82E | #FFE38A | gold gradient + foil sweep | 7e |
| Secret ? | #FF4FB0 | #59F0FF | iridescent conic + rainbow foil | 7e |

Rarity pills: rarity color background, `--ink` text, icon always shown (never color alone).
Element glow = `MM.Render.shade(MM.ELEMENTS[el].color, 25)` (lifts dark ones like space/time/earth). Used for slot rings, liquid, sparkles, light tint, active element chip ring.

| Screen | Base gradient (top → bottom) | Key light | Mood |
|---|---|---|---|
| Title | #140E38 → #2E1C78 45% → #7A2FA8 78% → #FF8A7A | logo glow #B98BFF .45 + horizon #FFB86B .35 | twilight festival |
| Lab | radial at cauldron #2B1E66 → #1A1240 55% → #0E0A24 | cauldron (liquid color) .38 idle | alchemist's den |
| Book | #120C30 → #1E1550 | warm lamp top-right #FFC27A .22 | library at night |
| Habitat page | theme sky top/horizon (table in 6), darkened 55% | theme light | echo of the theme |
| Games | #100A2C → #24186A + neon grid floor | cyan #59F0FF left .18, pink #FF4FB0 right .18 | arcade night |
| Shop | #1A1040 → #2A1660 | 3 spot cones #FFE3A8 .10 | boutique |
| Missions, Trophies | #140E38 → #1E1550 | soft top glow #A98BFF .15 | calm |
| Settings, Parents | same as Missions, static, no particles | none | reading |

## 3. Typography (Fredoka, self-hosted only, variable 300-700)
| Use | Size | Weight | Treatment |
|---|---|---|---|
| Logo | clamp(3rem, 11vw, 7rem), lh .95, tracking .02em | 700 | 3 stacked layers (below) |
| Banner (LEGENDARY!, LEVEL UP!) | clamp(1.6rem, 6vw, 2.6rem), uppercase, tracking .06em | 700 | rarity gradient face + depth layer |
| Monster name (reveal) | clamp(1.8rem, 5vw, 2.6rem); Legendary/Secret title card clamp(2.4rem, 8vw, 4rem) | 700 | white, `text-shadow: 0 0 18px <rarity glow>` |
| H2 screen title | 1.75rem (phone 1.5rem) | 700 | white, `0 2px 12px rgba(6,3,15,.5)`, 3px lime-to-cyan underline glow bar, 48px wide |
| H3 | 1.15rem | 600 | `--t1` |
| Body | 1rem / 1.4 (prose 1.05rem / 1.55) | 500 | 400 is too thin on dark |
| Small / tile names | ≥ .75rem (never smaller) | 600 | `--t2` |
| Buttons | 1.05rem; PLAY 2.4rem | 700 | tracking .02em |
| Numbers (Goo, Lv, scores) | as context | 700 | `font-variant-numeric: tabular-nums` |

**Logo / banner build:** same text in 3 layers in one grid cell. (1) Glow: color transparent, `text-shadow: 0 0 40px rgba(185,139,255,.6)`.
(2) Depth: color #2A0F5C, `-webkit-text-stroke: .14em #2A0F5C`, `translateY(.07em)`. (3) Face: `background-clip: text`, color transparent,
"MIX" `linear-gradient(180deg,#F4FFD0,#B8FF5C 50%,#3FD46A)`, "MONSTERS" `linear-gradient(180deg,#FFFFFF,#FFF3B0 45%,#FFB82E)`,
plus a sweep layer `linear-gradient(105deg,transparent 40%,rgba(255,255,255,.9) 50%,transparent 60%)` at background-size 250%, animated by background-position. Never put text-shadow on the gradient face (it paints over the fill). Banner faces: legendary gold (as MONSTERS), secret `#FF4FB0→#FFB82E→#59F0FF`, epic `#E0C2FF→#B66CFF`, level-up `#59F0FF→#A98BFF`.

## 4. UI components [UI]
- **Glass panel:** `linear-gradient(180deg,var(--glass-top),var(--glass-bot))`, `backdrop-filter: blur(14px) saturate(140%)`, 1px `--glass-edge`,
  `inset 0 1px 0 var(--glass-hi), 0 12px 32px rgba(6,2,20,.45)`, radius 22px. Fancy off: `--solid`, no backdrop-filter.
  Max 4 blurred elements visible at once (topbar, nav, shelf, one modal); anything inside a panel uses plain translucent fills. No glass on glass.
- **Primary button** (one per view: PLAY, Awesome!, Collect, Play game): split gloss `linear-gradient(180deg,var(--lime-hi) 0%,var(--lime) 48%,var(--lime-lo) 52%,#279C55 100%)`,
  `--ink` text, radius 999px, min-height 52px, `inset 0 2px 0 rgba(255,255,255,.65), inset 0 -4px 0 rgba(0,0,0,.15), 0 6px 0 var(--lime-lip), 0 10px 22px rgba(63,212,106,.35)`.
  Pressed: translateY(4px), lip 2px, glow halved, 80ms. Hover: brightness(1.06), glow up. Disabled: saturate(.3) opacity .55, no glow.
- **Strong** (violet, e.g. + Add monsters): `--violet-hi → --violet-lo`, white text, lip #3E1C9E. **Secondary** (glass): `rgba(255,255,255,.08)`,
  1.5px `rgba(255,255,255,.22)`, white text, lip `rgba(6,3,15,.45)`. **Danger:** `--danger-hi → --danger-lo`, white text. **Price:** `--gold-hi → --gold-lo`, `--ink` text.
- **Chips / tabs:** min-height 48px, radius 999, `rgba(255,255,255,.07)`, 1px `rgba(255,255,255,.16)`, `--t2` 600. Active: `--violet` fill, white,
  `0 0 0 2px rgba(169,139,255,.5), 0 4px 14px rgba(122,75,255,.45)`; element chips add a 2px element-glow ring. Locked: opacity .45 + 🔒.
- **Nav:** glass `rgba(20,14,52,.86)`; emoji icons stay. Inactive label `--t2`; active = soft light well `radial-gradient(rgba(169,139,255,.35),transparent 70%)`,
  white label, 3px lime indicator (top edge on phones, left edge on desktop) with lime glow. Dots `--pink` with 2px `--bg0` ring + slow glow pulse.
- **Header:** glass `rgba(20,14,52,.72)`, bottom hairline `rgba(255,255,255,.08)`. Mini logo: "MIX" `#B8FF5C`, "MONSTERS" white.
  Level gem: 40px circle `radial-gradient(circle at 35% 30%,#B79BFF,#7A4BFF 45%,#4A22B8)`, white number, 2px `rgba(255,255,255,.35)` ring, violet glow.
  XP bar: 12px track `rgba(255,255,255,.10)` with inset shadow; fill `#59F0FF → #B66CFF → #FF4FB0`, sheen loop 1.8s, glowing head dot at the fill end.
  Goo: glass pill, CSS drop `radial-gradient(circle at 35% 30%,#F4FFD0 0 18%,var(--lime) 40%,var(--lime-lo))`, +N pop `#B8FF5C` with glow. Settings: 48px glass circle.
- **Shelf tiles / slots:** tile `rgba(255,255,255,.06)`, radius 16, monster on a spot `radial-gradient(circle at 50% 45%,rgba(<element glow>,.22),transparent 65%)`.
  Picked: violet ring + 3px lift. Slots: 2px dashed `rgba(255,255,255,.28)` magic ring rotating 1 turn / 20s; filled: solid element-glow ring + glow.
- **Cauldron (the Lab's light source):** pot gradient L→R #2A2160 → #4A3A9A 35% → #241A56 70% → #120C30, 3px #0E0A24 outline, front rim highlight 2px
  `rgba(220,210,255,.6)`. Liquid: radial lighter center (shade +45) → `--liquid` → edge (shade -25). Emissive halo: `.cauldron::before`
  radial `var(--liquid-glow)` 180% of pot, `mix-blend-mode: screen` (Fancy) / plain alpha (off). JS sets `--liquid` and `--liquid-glow` (rgba), no `color-mix`.
  Bubbles: light liquid fill, no dark stroke, white dot. Flames: `#FFE38A → #FF7A2A → #FF3D6A` + floor light pool ellipse (fire .35 + liquid .30).
  Skins keep this structure with their own 4 pot stops.
- **Book cards:** known = display case: `--solid` base + `radial-gradient(circle at 50% 42%,rgba(<rarity glow>,.28),transparent 60%)`, rarity frame (section 2 table),
  4px rarity bar at the bottom, number in `--t3`, name white. Unknown: #150F34, 1.5px dashed `rgba(255,255,255,.14)`, lit silhouette, "???" `--t3`, rarity icon visible, never foil.
  **Foil** (legendary, secret): `::after` `linear-gradient(115deg,transparent 35%,rgba(255,240,180,.55) 45%,rgba(255,255,255,.8) 50%,rgba(255,184,46,.4) 55%,transparent 65%)`
  (secret: rainbow stops), background-size 300%, `mix-blend-mode: screen`, sweep 1.2s then rest 3.8s, stagger 0.37s per card. Fancy off: static.
- **Rarity aura behind big monsters (CSS, not baked):** rare soft blue glow .35 · epic violet .45 + 4 orbiting sparkle dots · legendary gold glow + 12-ray
  `repeating-conic-gradient` masked to a circle, opacity .35, 1 turn / 30s · secret pink-cyan glow + rays + slow hue drift. Fancy off: static glow only.
- **Modals:** backdrop `rgba(8,4,26,.66)` + blur(6px) (Fancy). Panel `--solid-deep` → #140E38, 1px `--glass-edge`, radius 28, `0 24px 60px rgba(0,0,0,.55)`.
  In: scale .92→1 + fade, 260ms `--ease-back`. Close: 48px glass circle. Fact box: `rgba(255,197,61,.10)`, 4px `--warn` left bar, text #FFF6DA.
  Reveal card: top "stage" with the monster on a rarity-tinted floor light ellipse and its aura.
- **Toasts:** dark glass pill, icon left, 1px `--glass-edge`, a 2px glow in the event color. **Focus ring** everywhere: `outline: 3px solid #FFFFFF; outline-offset: 3px`.
- **Shop:** items on a glowing pedestal (ellipse `#3A2A86 → #1E1550`, rim `rgba(169,139,255,.4)`), price button gold. **Trophies:** locked `--solid` + emoji at
  `grayscale(1) brightness(.6)`; unlocked gold 1.5px rim + glow. **Missions:** glass rows, lime progress bars. **Settings/Parents:** solid panels only (reading).
- **Mini-game stage:** stage `--bg1` + vignette; the playfield is a lit panel `#2B1E66 → #3A2A86` (replaces the white fills, e.g. Goo Catch's `#d9f2ff`).
  Memory card backs: violet gradient + faint diamond pattern + lime "?"; fronts `--bg2` with a light spot. No particles behind moving game objects.

## 5. Monster rendering [RENDER]
Same API (`draw`, `canvas`, `url`, `img`), still cached; all shading is baked into the image (zero per-frame cost). Pass `opts.size` into `draw`.
Key light from upper-left. In 100-space: `cx=50`, `h=bottom-top`, highlight point `hx = cx - .42*rx`, `hy = top + .24*h`. Draw order:
1. **Contact shadow** (skip with `opts.noShadow` for floating/drag/title flyers): ellipse at (50, bottom+3), `rx*.85 × 4`, radial `rgba(10,4,30,.45) → 0`.
2. Aura back, back parts (wings, ears, tail, fins: shade -18 so they sit behind).
3. **Body cast shadow onto back parts:** body fill with `shadowColor rgba(26,10,60,.35)`, offset (1.5, 2.5), blur 4 in 100-space.
   `shadowBlur` and `shadowOffset` ignore `ctx.scale`: multiply by `px/100`.
4. **Base fill:** existing linear c1 → c1 55% → c2.
5. **Pattern** (unchanged; below the lighting so it gets shaded).
6. **Shading pass** (clipped to body): radial from (hx,hy), r0 0, r1 `1.15*max(rx, .55*h)`: `0 rgba(255,255,255,.20)`, `.35 transparent`, `.75 rgba(26,10,60,.12)`, `1 rgba(26,10,60,.40)`.
   Shadows are tinted violet, never black or grey. `gem`: add 2 flat facets (left +12%, right -12%).
7. **Edge sheen** (top-left Fresnel): stroke the body path, lineWidth 6, clipped, gradient (20,30)→(60,70) `rgba(255,255,255,.35) → 0 at 50%`.
8. **Rim light** (bottom-right): stroke the body path, lineWidth 4, clipped, gradient (30,30)→(75,90): `0 transparent`, `.55 transparent`, `1 rgba(rim,.75)`; rim = element glow lifted +45, default #CFF4FF.
9. **Specular (vinyl shine),** replacing today's flat white ellipse: soft ellipse at (hx,hy), radii `.22*rx × .13*h`, rotated -0.6, radial white .9 → 0, plus a sharp dot r 1.6 white .95 at (hx+3, hy+3).
10. **Outline:** not flat ink. `outline = mix(shade(c1,-60), '#1A0F3D', .5)` (a tinted deep edge that reads on dark backgrounds). Width: ≤64px → 3.0;
    65-159 → 2.6; ≥160 → 2.2. Parts use the same tinted outline; eyes and pupils keep `--edge-ink`.
11. **Front parts** (arms, horns, crown, hats, accessories) with a soft AO shadow under each: `rgba(26,10,60,.35)`, blur 3, offsetY 1.5 (scaled).
12. **Eyes:** sclera white with a top lid shade (#E6E0F5 in the top 30%). Iris ring for round/big/sparkle/one: radial `--edge-ink` center → `shade(c2,-20)` at the pupil edge.
    Catchlights match the key light: main upper-left r `pupil*.42` white 1.0, second lower-right r `pupil*.18` white .8 (skip at ≤64px).
    Blush: radial `rgba(255,110,150,.5) → 0` instead of a flat ellipse.
13. Aura front.
- **Sizes:** at ≤64px keep the silhouette bold: no AO under parts, pattern lines ≥1.6, one catchlight. At ≥160px everything on, plus a faint window reflection arc in big eyes.
- **Silhouettes:** fill vertical `#3A2E78 → #231A52` (not flat #3b2d5c). Lit edge: copy the silhouette to a temp canvas, `destination-out` the same image shifted (+2k,+2k)
  (k = px/100), `source-in` fill `rgba(169,139,255,.7)`, then draw on top: a top-left rim like a mystery object lit from behind. Contact shadow at 50%.
- Rarity auras are CSS (section 4), not baked. Hats and accessories get the same shading pass, lighter (.6x alpha).

## 6. Living backgrounds [SCENE]
One `<canvas id="sceneBg">`, fixed and full-screen, behind `#app`. Backing store = `0.5 × min(devicePixelRatio, 2)` (everything on it is soft), CSS-scaled up.
On `setScreen` or resize (debounced 150ms), **pre-render** the base gradient, parallax silhouettes, ray quads and particle sprites (soft radial dots per color)
to offscreen canvases. Per frame: only `drawImage`, alpha and position math, at 30 fps (skip every other rAF). Additive layers use `globalCompositeOperation = 'lighter'`.
Particle cap 80 in total. Speeds are slow: bokeh 6-14 px/s, motes 3-8 px/s, parallax ≤4 px/s, ray alpha breathing ±.03 over 6-8s, twinkle 2-4s.
- **Title:** base (section 2) · 2 rolling hill layers at the bottom (#2A1660, #1C0F48) with a few warm window dots · 3 rays fanning from the top center #D9C8FF .10 ·
  18 bokeh (#FF8AD0, #59F0FF, #FFD98A; r 8-40px, alpha .10-.25, drifting up) · 40 star twinkles in the top 60%.
- **Lab:** back-wall silhouettes #22185A (shelves with jars whose liquids glow in element colors at .5 and twinkle; round window top-left with moon glow #CFE3FF) ·
  2 god rays from the window at 25°, #CFE3FF .08 · **key light** at the cauldron's on-screen center (re-read its rect on setScreen/resize), radius `.45*min(w,h)`,
  liquid color at .38, breathing ±.05 over 3s · 40 dust motes rising, brighter inside the key light.
  **Events:** mix ramps `light(resultGlow, .9, 1200)`; reveal spikes to 1.0 then decays to .38 over 900ms; fizzle dips to `#8A8A9A` .2 for 400ms then recovers;
  a known mix pulses +.15 for 300ms.
- **Book:** bookshelf silhouettes at the edges #1A1244 · 1 wide warm ray from the lamp · 16 page sparkles (4-point stars #FFE9B0, twinkle) + 8 violet bokeh.
- **Games:** perspective neon grid on the bottom 40%, lines `--violet-hi` .22, scrolling toward the viewer 12 px/s · 2 neon side glows · 20 cyan/pink bokeh.
  Stop the loop while a mini-game runs (`#app.in-game`).
- **Shop:** 3 spotlight cones from the top at x 20/50/80%, #FFE3A8 .10, swaying ±3° over 8s · 24 gold glints.
- **Missions/Trophies:** calm violet base + 10 bokeh (Trophies: gold glints). **Settings/Parents:** one static frame, no loop.
- **Habitat:** the page background echoes the theme (sky darkened 55%, theme particles at half count). The habitat canvas pre-render (`habitat.js`) is upgraded per theme;
  its frame becomes 1.5px `rgba(255,255,255,.16)` + an outer glow in the theme light at .25 (no ink border). Every monster gets a ground shadow `rgba(10,4,30,.35)`.

| Theme | Sky top → horizon | Far layer | Ground | Light | Particles (Fancy) |
|---|---|---|---|---|---|
| meadow | #4FB8F5 → #FFE6A8 | hills #7FCF7A, haze #A8DDB0 | #4CB860 → #2F9A50 | sun #FFE08A top-right + 3 warm rays | 16 pollen #FFF3B0 |
| volcano | #5A1F5A → #FF9A5A | cone #4A1E3A, crater glow #FF8A2A | #3A1A2A → #24101C + lava cracks #FF8A2A | crater + lava glow | 20 embers #FFB04A rising |
| ocean | #45D6FF → #0B3E8A | rocks #1D4F8F, kelp #0F6A7A | sand #E8CF92 → #C9A86A | 4 caustic shafts #BFF6FF .12, swaying | 18 bubbles wobbling up |
| candy | #FFB3E6 → #BFE8FF | lollipops, cotton clouds white .8 | #FFD1EC → #FFB0DA | pink sun #FFF0FA | 20 sugar sparkles |
| space | #0B0824 → #2E1F78 | nebulae #B66CFF .25 / #4AB8FF .20, ringed planet #FFB86B | #4A4380 → #2C2660 + craters | planet rim glow | 60 twinkles + shooting star every 6-10s |
| crystal | #120B2E → #2E1C66 | crystals #59F0FF / #FF4FB0 / #B66CFF with halos | #251A4A → #170F33 | crystal point lights pulsing 3s | 20 glints |

## 7. Cinematic storyboards [CINEMA] (times in ms from the trigger)
**(a) Title intro** (first title view per session; later visits: end state with a 300ms fade). Any tap or key = jump to the end state in 150ms.
0-400 background lights fade up from `--bg0` · 200-700 rays and bokeh fade in · 500-880 "MIX" drops from -40px, scale 1.3→1 (`--ease-back`) ·
700-1240 "MONSTERS" letters pop in, 35ms stagger, scale 0→1.12→1 over 260ms · 1250-1650 light sweep across the logo face and logo glow pulse .45→.7→.45 ·
1300-2100 six title monsters fly in from the edges on curved paths, 90ms stagger, 600ms each, 120ms squash on landing, then idle float ·
1700-2000 tagline rises 12px + fade · 1900-2220 PLAY pops (.6→1.08→1), then a glow pulse every 2.4s · 2200-2400 links fade in.

**(b) Mixing sequence** (new discovery, total 1500 as today; tap-to-skip after the first time jumps to 1500).
0-250 both monsters leave the slots on arcs into the pot (rotate ±20°, scale 1→.6) · 250 SPLASH: 12 liquid droplets + a white surface ring (rx 30→90, fade 300), cauldron squash, shake .12 ·
250-1250 VORTEX: a 2-arm spiral on the liquid surface speeds up from 1 turn/600ms to 1 turn/250ms; liquid crossfades to the result element glow by 700;
a light column rises from the pot (width 40%→70% of the pot, alpha 0→.7); 24 sparkles spiral inward; `Scene.light` ramps to .9 ·
900-1400 ANTICIPATION: pot squashes slowly (scaleX 1.06, scaleY .94), the beam narrows to 30% and brightens, world edges darken 25%, small rumble shake ·
1400-1500 a held beat (near silence) · 1500 POP → reveal. Epic and above keep the existing 140ms wind-up first.

**(c) Common/Rare reveal** (card readable by ~1000, buttons live at 600).
0 radial burst in element glow at the pot (alpha .8→0 over 300; not full-screen), 24 sparkles (rare 36), shake .2 · 0-350 the monster launches from the pot to the card stage
(scale .3→1.15, `--ease-out`) · 350-500 lands with squash and stretch (1.15/.85 → .95/1.05 → 1) · 300-650 the glass card scales .9→1 behind it, banner slams in ·
500-900 name rises 12px + fade, pills stagger 60ms, then the rest · 900-1200 confetti 40 (rare 60) and the aura fades in.

**(d) Epic reveal** (~1800, buttons at 1100).
0-140 wind-up · 140 radial flash in element glow (≤25% of the screen, 350), shake .35, one shockwave ring #B66CFF (to 60% of min(w,h) in 450, stroke 6→1, fade) ·
140-700 the monster rises inside a violet beam with a gentle wobble, scale .4→1.25, 12 orbiting sparkles · 700-900 world dims (`--bg0` at .55), violet rays appear behind it rotating 20°/s ·
900-1100 settles into the card (squash); banner slams (scale 1.6→1, rotate -8°→-3°, 220) · 1100-1500 content cascade, confetti 90 (violet, white, gold) · 1500-1800 second sparkle wave.

**(e) Legendary / Secret reveal** (≤3000, card readable at 2300; after the first ever legendary/secret reveal, a tap from 400 on jumps to the 2300 state).
0-140 wind-up · 140-400 LETTERBOX: `--bar` bars slide in top and bottom to 9% of the height (260, `--ease-out`); the world darkens to `--bg0` .78 with a soft spotlight hole around the cauldron ·
400-1000 the light column erupts above the screen top (gold #FFB82E; secret pink→cyan), 12-16 god rays fan out behind it rotating 12°/s, rumble shake rising .1→.4, particles stream upward ·
1000 the one FLASH (gold radial via `MM.UI.flash(true)`; Gentle flashes = tint) + 2 shockwave rings (+0, +120) out to 120% of the screen diagonal in 600 (white core → rarity glow), shake .6 ·
1000-1500 SILHOUETTE: the lit silhouette appears center at scale 1.3, holds 250, then a bright light wipe from bottom to top reveals full color
(color image over the silhouette, `clip-path: inset(100% 0 0 0) → inset(0)` in 250) with sparkles along the wipe edge ·
1500-1900 TITLE CARD (`.cine-front`): banner (LEGENDARY! / SECRET MONSTER!) slams, the name in title-card type with gold (secret holo) face, tracking .3em→.04em, scale 1.1→1 ·
1900-2300 bars retract (240); the monster settles into the card stage (1.3→1); the card assembles (.94→1) with a 60ms content cascade ·
2300-3000 confetti 140 (gold, white, rarity), rays stay behind the monster at .25 while the card is open.

**(f) Level-up** (~1300, button at 900; plays after the reveal card closes, as now).
0-200 XP bar fills, turns white-hot, its head bursts into sparkles · 200-500 the level gem flies from the header to the center growing 1→3x; the digits roll old→new (250) ·
500-800 cyan ring #59F0FF + 8 rays, "LEVEL UP!" banner slams · 800-1300 unlock icons (new elements, theme names) pop in a row, 100ms stagger, sparkles in each element glow.
After closing: the XP bar drains to 0 with a sheen.

**(g) Known mix** (~500, no modal, no dim, no flash): monsters zip into the pot (150) · small splash ring + 14 sparkles · result pops above the pot (existing popResult) with a glint · light pulse +.15 for 300. **Fizzle:** grey puff, liquid desaturates for 400, cartoon squash, light dip; funny, never red or alarming.

## 8. Rules (non-negotiable)
- **Kid-safe:** no skulls, blood, threatening teeth or claws, red glowing eyes, jump scares, or faces lit from below. Every dark scene has a warm or colorful light source.
  No pure #000 backgrounds (`--bar` is for letterbox bars only); dims stop at .78.
- **Reduced motion** (`body.reduce-motion` / `settings.reducedMotion`): the background draws one static frame, no loop. Cinematics become opacity fades ≤300ms in final positions
  (rays static, letterbox fades). No shake, flash, sweep, parallax or flying. Total reveal ≤1000.
- **Flashes:** every flash goes through `MM.UI.flash` (≤3 per second, already enforced). Full-screen bright flash only once per Legendary/Secret reveal; elsewhere only
  localized radial bursts ≤25% of the screen. **Gentle flashes** (`calmFlash`): bursts become ≤40% alpha color tints, no white; foil sweeps stay (slow, small).
- **Fancy graphics off** (`settings.fancy`, `MM.Scene.refresh()`): static pre-rendered background (no loop); glass becomes `--solid`; no backdrop-filter, CSS blur or drop-shadow filters;
  particles ÷3; foil and rays static; cinematic timings unchanged.
- **Performance:** background ≤4ms of JS per frame on a mid-range phone (aim ≤2ms on desktop). No `ctx.filter`, `shadowBlur` or new gradients inside frame loops.
  Pause on `visibilitychange` (hidden) and during mini-games. DPR capped at 2. Animate only `transform` and `opacity` in CSS; `will-change` only while animating.
  Cinematic DOM nodes are removed when done. If the background's average frame cost passes 6ms for 3s, halve its particles automatically (never change the user's setting).
- **Offline and self-contained:** no network requests, no CDNs, no Google Fonts, no downloaded images. Everything is drawn in Canvas, CSS or inline SVG (canvas data URLs are fine).
- **Accessibility:** text ≥4.5:1 against the solid fallback color of its surface; rarity is always icon + word; tap targets ≥48px; white 3px focus ring with 3px offset.

## 9. Do / Don't
**Do:** light every scene from a visible source · tint shadows violet · keep monster colors saturated (light adds, never washes out) · use glow for state (selected, new, rare),
always with an icon or word · pre-render anything that does not move · one lime primary button per view · let big moments breathe (the 100ms beat before the pop).
**Don't:** use white cards or chunky 3-5px ink borders (the old look) · put glass on glass · put text-shadow on gradient text · run blur or shadow effects per frame ·
use more than one full-screen flash per reveal · cover the shelf or buttons with particles for more than 1s · add anything that looks scary.

**Top 10 changes, in priority order:**
1. [UI] Dark Glow Lab tokens, glass panels, new buttons, chips, header and nav (transforms every screen at once).
2. [RENDER] Vinyl-toy monster shading: shading pass, sheen, rim, specular, tinted outline, catchlights, contact shadow, lit silhouettes.
3. [SCENE] Living Lab background with the cauldron as key light, plus the `Scene.light` events.
4. [UI] Glowing cauldron: metal pot, emissive liquid, halo, light pool, glowing bubbles and flames.
5. [CINEMA] Legendary/Secret reveal (letterbox, beam, shockwave, silhouette wipe, title card).
6. [CINEMA] Mixing sequence (arc drop, splash, vortex, rising beam, anticipation beat).
7. [UI] Book display-case cards with rarity frames and foil sweep; lit silhouettes for unknowns.
8. [CINEMA] Common/Rare/Epic reveals and the dark-glass reveal card with stage and aura.
9. [CINEMA+SCENE] Title intro and the 3-layer logo over the twilight sky.
10. [SCENE] Habitat theme upgrade (sky, parallax, lights, ambient particles) and the other screen moods; level-up cinematic last.
