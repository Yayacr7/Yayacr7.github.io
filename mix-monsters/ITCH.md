# Putting MIX MONSTERS on itch.io

itch.io is a free game store. A browser game page is free to make. Claude cannot do these steps:
they need your itch.io account.

## 1. Build the upload
```
python3 mix-monsters/tools/build-itch.py
```
This makes `mix-monsters/dist/mix-monsters-itch.zip`. The tool also checks itch.io's HTML5 rules:
index.html at the root, only relative paths, file names that match exactly, at most 1,000 files,
and size limits. It says "all passed" when the zip is ready.

## 2. Make the page (in the browser)
1. Go to itch.io → your profile → **Upload new project** (itch.io/game/new).
2. **Title:** MIX MONSTERS. **Kind of project:** HTML.
3. **Uploads:** upload the zip. Tick **This file will be played in the browser**.
4. **Embed options:** viewport 1024 × 700, tick **Mobile friendly** (orientation: Default),
   tick **Fullscreen button**. Leave "Automatically start on page load" off.
5. **Cover image:** `mix-monsters/icons/itch-cover-630x500.png`. **Screenshots:** take 3 to 5 from the game.
6. **Classification:** Games, Genre: Educational / Puzzle. Tags: kids, family-friendly, monsters,
   collecting, educational, casual.
7. **AI generation disclosure:** No generative AI was used for the art, sound or text shown to
   players. The monsters are drawn by code, the sounds are made by code, and the font is Fredoka (OFL).
   Note: the code and text were written with help from an AI coding assistant (Claude). Read
   itch.io's current disclosure question and answer it honestly for your situation.
8. **Pricing:** No payments ($0). The game has no shop for real money.
9. **Visibility:** keep it as **Draft** while you test, then **Public**. The first public
   publish is the only time it shows in "Most Recent".
10. Save, then open the page in a private window and play it once.

## 3. Updating later (optional, with butler)
butler is itch.io's upload tool. Log in once with `butler login`, then:
```
butler push mix-monsters/dist/itch <your-itch-name>/mix-monsters:html --userversion 1.1.0
```

## Page text you can paste
**MIX MONSTERS: mix monsters, discover 200, learn something true.**

Drag two monsters into the cauldron and see what bubbles out. Fire + Water? Steam Puff! There are
200 monsters to find, including 10 Legendary and 12 Secret ones with sneaky recipes. Every monster
comes with a funny personality and a real fact about science or nature, with a read-aloud button.

- Fill your Monster Book (hints if you get stuck)
- Build a Habitat where your monsters wander and make Goo
- 3 mini-games: Goo Catch, Monster Match, Mix Rush
- Dress up monsters with hats from the Shop (Goo only, no real money)
- A Daily Mystery Mix that is the same for everyone, so classmates can solve it together
- Save backup codes to move your lab to another device

**Kid-safe:** no ads, no chat, no accounts, no personal info, no real money, no outside links.
Progress saves in your browser. After 25 minutes a sleepy monster suggests a break.
