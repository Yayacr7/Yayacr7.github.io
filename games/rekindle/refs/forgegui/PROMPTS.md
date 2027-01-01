# ForgeGUI prompts for Rekindle

<!-- Made by tools/ui-kit.mjs. Change the list there, then run: node tools/ui-kit.mjs prompts -->

One prompt per picture, 27 in all. Copy the grey box, set the size, and save the result as `exports/<name>.png`.

- **Palette:** plum `#3A2A48`, gunmetal `#23252A`, icy cyan `#86C4CC`.
- **Same look every time:** make `power-surge` first. When you like it, give it to ForgeGUI as the reference picture for every other icon and marker. Do the same with `menu-panel` for the panels.
- **No background:** everything except the loading and store pictures needs a see-through background. The import refuses a picture without one. If ForgeGUI fills it in, ask for "transparent PNG" again or remove the background first.
- **No words in any picture:** the game writes its own text, so it stays sharp and readable for screen readers.
- **Only ideas, never the final thing:** 3D models and character pictures from ForgeGUI are reference. People and objects in the game are made in Blender.

## First: the glass and the powers

### hud-objective

Behind the objective, top left. 1024 x 256 px, transparent PNG.

```text
Empty head-up display strip for a game, 4:1. Very dark gunmetal glass #23252A, 70% see-through, fading to nothing at the right end, a short icy cyan #86C4CC tick at the left end. Quiet: it sits over the game all the time. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### hud-alert

Behind the Hunter meter, top right. 1024 x 256 px, transparent PNG.

```text
The same head-up display strip as "hud-objective", mirrored: it fades to nothing at the left end and has the icy cyan tick at the right end. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### hud-energy

Frame round the three surge cells. 1024 x 256 px, transparent PNG.

```text
Empty frame for three energy cells side by side, 4:1. Thin gunmetal #23252A rails above and below, slanted ends, two thin dividers that split it in three equal parts. The three openings are completely empty and transparent. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### power-surge

Surge. 512 x 512 px, transparent PNG.

```text
Game ability icon, a power surge: a slim upright flame with two side tongues, standing inside a thin open ring that is broken at the top, with small fins on the lower left and right of the ring, with one clean ring of pressure leaving it. One clear shape, readable at 32 pixels, drawn as a flat raised inlay of icy cyan metal #86C4CC on nothing, with a slight bevel. Front view, centred, 12% empty margin. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### power-leap

Leap. 512 x 512 px, transparent PNG.

```text
Game ability icon, a boosted leap: a person in profile, one knee up, cape trailing down, over a cracked ground line. One clear shape, readable at 32 pixels, drawn as a flat raised inlay of icy cyan metal #86C4CC on nothing, with a slight bevel. Front view, centred, 12% empty margin. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### power-dash

Air dash. 512 x 512 px, transparent PNG.

```text
Game ability icon, an air dash: a person lying flat in the air, arms back, three thin streaks of wind behind. One clear shape, readable at 32 pixels, drawn as a flat raised inlay of icy cyan metal #86C4CC on nothing, with a slight bevel. Front view, centred, 12% empty margin. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### power-flight

Flight. 512 x 512 px, transparent PNG.

```text
Game ability icon, flight: a person seen from below, one fist forward, cape open wide. One clear shape, readable at 32 pixels, drawn as a flat raised inlay of icy cyan metal #86C4CC on nothing, with a slight bevel. Front view, centred, 12% empty margin. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### power-hit

Hit. 512 x 512 px, transparent PNG.

```text
Game ability icon, a heavy punch: a gloved fist seen from the side, with two short impact lines. One clear shape, readable at 32 pixels, drawn as a flat raised inlay of icy cyan metal #86C4CC on nothing, with a slight bevel. Front view, centred, 12% empty margin. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### power-dodge

Dodge and counter. 512 x 512 px, transparent PNG.

```text
Game ability icon, a dodge: a person leaning back out of the way of one straight line. One clear shape, readable at 32 pixels, drawn as a flat raised inlay of icy cyan metal #86C4CC on nothing, with a slight bevel. Front view, centred, 12% empty margin. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### power-hide

Hide. 512 x 512 px, transparent PNG.

```text
Game ability icon, hiding: a crouched person behind a low wall, only the head and shoulders above it. One clear shape, readable at 32 pixels, drawn as a flat raised inlay of icy cyan metal #86C4CC on nothing, with a slight bevel. Front view, centred, 12% empty margin. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### power-torch

Torch. 512 x 512 px, transparent PNG.

```text
Game ability icon, a small hand torch with a short cone of light. One clear shape, readable at 32 pixels, drawn as a flat raised inlay of icy cyan metal #86C4CC on nothing, with a slight bevel. Front view, centred, 12% empty margin. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### mark-objective

Where to go next. 512 x 512 px, transparent PNG.

```text
Game map marker, the next goal: a narrow upright diamond with a small flame cut out of the middle. Simple solid silhouette in icy cyan #86C4CC with a thin gunmetal #23252A edge so it reads over bright and dark streets. Front view, centred, 10% empty margin. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### mark-rescue

Someone needs help. 512 x 512 px, transparent PNG.

```text
Game map marker, a person in need: a raised open hand. Simple solid silhouette in icy cyan #86C4CC with a thin gunmetal #23252A edge so it reads over bright and dark streets. Front view, centred, 10% empty margin. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### mark-hunter

The Hunter was seen here. 512 x 512 px, transparent PNG.

```text
Game map marker, a hunter: a narrow lens with a thin upright slit, like a sensor eye. Simple solid silhouette in icy cyan #86C4CC with a thin gunmetal #23252A edge so it reads over bright and dark streets. Front view, centred, 10% empty margin. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### mark-door

A building you can enter. 512 x 512 px, transparent PNG.

```text
Game map marker, a door standing open. Simple solid silhouette in icy cyan #86C4CC with a thin gunmetal #23252A edge so it reads over bright and dark streets. Front view, centred, 10% empty margin. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### mark-hideout

Somewhere to hide. 512 x 512 px, transparent PNG.

```text
Game map marker, a low wall with a shadow behind it. Simple solid silhouette in icy cyan #86C4CC with a thin gunmetal #23252A edge so it reads over bright and dark streets. Front view, centred, 10% empty margin. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

### mark-radio

Nadia is calling. 512 x 512 px, transparent PNG.

```text
Game map marker, a small earpiece with two thin sound arcs. Simple solid silhouette in icy cyan #86C4CC with a thin gunmetal #23252A edge so it reads over bright and dark streets. Front view, centred, 10% empty margin. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent background.
```

## Second: menus

### emblem

Title screen, loading screen. 1024 x 1024 px, transparent PNG.

```text
Hero emblem: a slim upright flame with two side tongues, standing inside a thin open ring that is broken at the top, with small fins on the lower left and right of the ring. Icy cyan #86C4CC metal with a fine bevel and tiny scratches, like a badge sewn to a suit. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Not a shield, not a letter. Front view, centred, 10% empty margin. Transparent background.
```

### menu-panel

Pause, settings and controls. 1024 x 1024 px, transparent PNG.

```text
Empty game menu panel. Square plate of gunmetal #23252A with an inner field of plum woven fabric #3A2A48, cut corners at the top left and bottom right, one hairline of icy cyan #86C4CC just inside the edge. All detail stays in the outer 12% so the middle can stretch. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Nothing in the middle. Transparent outside the plate.
```

### menu-button

Menu buttons, resting. 1024 x 256 px, transparent PNG.

```text
Empty wide game button. Gunmetal #23252A bar, 4:1, slanted left and right ends, a plum #3A2A48 inner face, hairline edge. Calm and dark. All detail in the outer 20% of the width. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent outside the bar.
```

### menu-button-on

Menu buttons, chosen. 1024 x 256 px, transparent PNG.

```text
The same wide game button as "menu-button", chosen: same shape and size, plum face a little lighter, an icy cyan #86C4CC line along the whole left end and under the bar. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent outside the bar.
```

### say-panel

Radio choices. 1024 x 256 px, transparent PNG.

```text
Empty dialogue choice plate for a game, 4:1. Dark gunmetal #23252A, soft plum #3A2A48 sheen from the left, a hairline of icy cyan #86C4CC along the bottom edge only. Colours: gunmetal #23252A for the body, plum #3A2A48 for depth and inner panels, icy cyan #86C4CC for thin lines and the one thing that matters. Grounded, premium, realistic: brushed metal, fine woven fabric, soft studio light from the upper left. No cartoon, no thick outlines, no glossy bubbles, no neon glow, no gold, no extra colours, no letters or words. Transparent outside the plate.
```

## Third: loading screens and the store

### loading-street

Loading screen. 1920 x 1080 px, PNG.

```text
Key art for a game loading screen, 16:9. A dark avenue in an invented city modelled on New York, seen from a rooftop after sunset in a blackout: brick walk-ups, water towers, glass towers in haze. One block in the middle distance is lit by warm windows, the rest is dark. No people. Empty, calm lower left third for text. Realistic, filmic, natural light, fine grain. Shadows lean to plum #3A2A48 and gunmetal #23252A. No real buildings, brands, signs or words.
```

### loading-suit

Loading screen. 1920 x 1080 px, PNG.

```text
Key art for a game loading screen, 16:9. Close view of a folded plum technical suit #3A2A48 with gunmetal panels #23252A and thin icy cyan piping #86C4CC on an old wooden workbench beside a taken-apart radio. On the chest: a slim upright flame with two side tongues, standing inside a thin open ring that is broken at the top, with small fins on the lower left and right of the ring. Low evening light from a window on the left. Empty, calm right half for text. Realistic, filmic, shallow focus. No words, no people.
```

### store-wide

Store page and share picture. 1920 x 1080 px, PNG.

```text
Game thumbnail, 16:9, realistic and filmic. A lean man in his thirties, tousled near-black hair, light stubble, olive skin, in a fitted plum technical suit #3A2A48 with gunmetal shoulder panels #23252A, thin icy cyan piping #86C4CC, a high collar and a mid-calf plum cape. On the chest: a slim upright flame with two side tongues, standing inside a thin open ring that is broken at the top, with small fins on the lower left and right of the ring. He stands on a roof edge on the right third, back three-quarters to us, looking over a dark city where one block has just come back to warm light. Empty sky on the left for a title. He is an original character: no S, no spider, no mask, no red and blue. No words.
```

### store-square

Square store icon. 1024 x 1024 px, PNG.

```text
Square game icon, realistic. A slim upright flame with two side tongues, standing inside a thin open ring that is broken at the top, with small fins on the lower left and right of the ring, in icy cyan metal #86C4CC on plum woven suit fabric #3A2A48 with two raised gunmetal seams #23252A. Close view, soft light from the upper left. Reads at 64 pixels. No words.
```

### store-tall

Tall picture for phones. 1080 x 1920 px, PNG.

```text
Game poster, 9:16, realistic and filmic. Seen from street level: a man in a plum suit #3A2A48 and cape hangs in the air between two dark towers, far up, small in the frame. Below him a ring of warm light spreads along a wet avenue and the windows it has passed are lit. Stalled yellow cabs, steam. Night shadows lean to gunmetal #23252A. Empty top quarter for a title. No real buildings, brands or words.
```
