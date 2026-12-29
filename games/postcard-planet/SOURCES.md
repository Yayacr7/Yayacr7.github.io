# Postcard Planet: sources and honesty notes

## Map
- Land outlines: Natural Earth 1:50m land (public domain), read from the `world-atlas`
  npm package (ISC licence) by `tools/make-land.mjs`, which turns it into a 720 x 360
  land/sea grid in `src/land.js`. Very small islands (for example Rapa Nui) are too small
  for this grid and show as sea; their pins still sit in the right place.

## Landmarks, facts and clues
- 43 landmarks in `src/data.js`. Every fact is a widely known one, written from general
  knowledge and read through again by hand on 10 Dec 2026. They were **not** checked page by
  page against official sources. Treat them as "well known, not certified".
- Coordinates are approximate (to about 100 m) and only used for pins and mystery scoring.
- The landmark models are simple toy shapes made in code (`src/models.js`), not copies of
  any game's or company's art.

## Code and libraries
- three.js 0.181 (MIT), @opengamehq/sdk (OpenGame), esbuild for the build.
- No fonts, images or sounds are downloaded: the game uses system fonts, and the music
  (`src/music.js`), waves and sounds are made in code. The seven tunes are original and do not
  copy any country's traditional music.
- The toy animals (`src/extras.js`) were picked from general knowledge as animals people link
  with each place or could meet near it. Their names are made up. This was not checked
  against official sources.

## What is online and what is not
- Stamps, mystery scores, postcards and settings stay in the browser (localStorage).
- The only online feature is the Daily Mystery leaderboard, through the OpenGame SDK, and
  it only works when the game is played on OpenGame. OpenGame's own privacy policy applies.
- There is no CozyPlay server and no community postcard sharing (see the request log for why).
