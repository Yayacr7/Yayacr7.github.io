# Rekindle voices: ready to cast

The samples are not made yet. They wait for a working ElevenLabs key.

- `tools/voices/cast.json` holds the brief for each part, what to search for, and the 3 sample lines (all from the script).
- `node tools/voices/audition.mjs find` picks 3 library voices per part. It costs nothing.
- `node tools/voices/audition.mjs render` makes 63 samples: 7 parts x 3 voices x 3 lines, about 3,700 credits. It stops if the account has too few, and never buys any.
- This page is then replaced by the listening sheet, with `index.html` to play the voices side by side.

**Plan for the final recording:** the 240 lines are 10,990 characters, about 11,000 credits for one take on the v3 model. ElevenLabs' pricing page (read through search on Jan 1, 2027) lists Starter at $6 a month with 30,000 credits as the lowest plan with a commercial licence. That covers one take of everything and about one retake of each line. Creator, $22 with 121,000 credits, leaves room for many retakes. The free plan has no commercial licence and can not use library voices through the API. Check the page again before paying.
