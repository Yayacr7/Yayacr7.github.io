/* =====================================================================
   MIX MONSTERS - recipes.js
   The FIXED recipe table. The same two monsters always make the same
   monster, in any order, so friends can share recipes.

   Each line: [ingredientA, ingredientB, result]
   - Use monster ids from monsters.js.
   - A monster mixed with itself is written twice: ['fire', 'fire', ...]
   - Every non-starter monster needs exactly one recipe.
   Run `node tests/data-test.js` after editing.
   ===================================================================== */
window.MM = window.MM || {};

MM.RECIPE_DATA = [
  /* Fire, Water, Earth, Air */
  ['fire', 'water', 'steam_puff'],
  ['water', 'earth', 'mud_buddy'],
  ['air', 'fire', 'spark_bat'],
  ['fire', 'earth', 'lava_pup'],
  ['water', 'air', 'raindrop'],
  ['earth', 'air', 'dust_bunny'],
  ['fire', 'fire', 'bonfire_bear'],
  ['water', 'water', 'wave_wiggler'],
  ['earth', 'earth', 'boulder_bro'],
  ['air', 'air', 'twister'],

  ['steam_puff', 'air', 'cloud_whale'],
  ['mud_buddy', 'fire', 'brick_golem'],
  ['steam_puff', 'earth', 'geyser_gus'],
  ['steam_puff', 'fire', 'kettle_kit'],
  ['lava_pup', 'earth', 'volcano_vic'],
  ['lava_pup', 'water', 'obsidian_owl'],
  ['dust_bunny', 'earth', 'dune_fox'],
  ['dune_fox', 'fire', 'glass_gecko'],
  ['spark_bat', 'air', 'firefly'],
  ['mud_buddy', 'water', 'swamp_squish'],
  ['mud_buddy', 'air', 'pottery_pete'],
  ['spark_bat', 'earth', 'coal_cub'],
  ['raindrop', 'earth', 'worm_wiggle'],
  ['raindrop', 'ice', 'hailstone'],
  ['wave_wiggler', 'air', 'surf_seal'],
  ['wave_wiggler', 'earth', 'crab'],
  ['twister', 'water', 'waterspout'],
  ['boulder_bro', 'water', 'river_rolly'],
  ['boulder_bro', 'air', 'cliff_hopper'],
  ['bonfire_bear', 'water', 'smudge'],
  ['mud_buddy', 'mud_buddy', 'hippo_splat'],

  /* Plant */
  ['plant', 'water', 'lily_hopper'],
  ['plant', 'earth', 'rooty'],
  ['plant', 'fire', 'pepper_pop'],
  ['plant', 'air', 'dandelion'],
  ['plant', 'plant', 'hedge_hog'],
  ['plant', 'mud_buddy', 'mushroom_moe'],
  ['plant', 'boulder_bro', 'moss_rock'],
  ['rooty', 'water', 'oakley'],
  ['oakley', 'air', 'maple_spinner'],
  ['plant', 'light', 'sunflower'],
  ['plant', 'candy', 'berry_bop'],
  ['lily_hopper', 'music', 'ribbit_rocker'],
  ['plant', 'dune_fox', 'cactus'],
  ['plant', 'ice', 'pine_pal'],
  ['plant', 'time', 'old_bristle'],
  ['plant', 'space', 'space_sprout'],
  ['plant', 'electric', 'snap_trap'],
  ['plant', 'music', 'bamboozle'],
  ['worm_wiggle', 'plant', 'compost'],
  ['pepper_pop', 'water', 'salsa_sam'],
  ['dandelion', 'candy', 'honey_buzz'],

  /* Electric */
  ['electric', 'water', 'jolt_eel'],
  ['electric', 'air', 'static_cling'],
  ['electric', 'fire', 'bulbo'],
  ['electric', 'earth', 'magnet_mole'],
  ['electric', 'cloud_whale', 'storm_puff'],
  ['electric', 'electric', 'battery_bean'],
  ['electric', 'music', 'amp'],
  ['electric', 'space', 'aurora_fox'],
  ['electric', 'time', 'atomic_tock'],

  /* Ice */
  ['ice', 'water', 'bergy'],
  ['ice', 'air', 'flurry'],
  ['ice', 'earth', 'glacier_gil'],
  ['ice', 'fire', 'meltdown'],
  ['ice', 'ice', 'snowball_sam'],
  ['ice', 'candy', 'scoopy'],
  ['ice', 'space', 'comet_kid'],
  ['ice', 'light', 'prism_pixie'],
  ['ice', 'music', 'icicle_chime'],
  ['ice', 'wave_wiggler', 'pengo'],
  ['ice', 'bonfire_bear', 'polar_pal'],
  ['ice', 'time', 'mammoth'],

  /* Light */
  ['light', 'water', 'glow_jelly'],
  ['light', 'air', 'sky_skip'],
  ['light', 'fire', 'sun_cub'],
  ['light', 'earth', 'gemmy'],
  ['light', 'light', 'lighthouse'],
  ['light', 'space', 'twinkle'],
  ['light', 'time', 'sundial'],
  ['light', 'music', 'disco'],
  ['light', 'candy', 'sparkle_crunch'],
  ['raindrop', 'light', 'rainbow_ray'],

  /* Music */
  ['music', 'air', 'flute_floof'],
  ['music', 'water', 'humpback'],
  ['music', 'earth', 'stompy'],
  ['music', 'fire', 'popcorn'],
  ['music', 'music', 'keys'],
  ['music', 'spark_bat', 'echo_bat'],
  ['music', 'candy', 'bubblegum'],
  ['music', 'space', 'silent_sam'],
  ['music', 'time', 'metronome'],

  /* Candy */
  ['candy', 'fire', 'toasty_mallow'],
  ['candy', 'water', 'soda_fizz'],
  ['candy', 'air', 'fluff_floss'],
  ['candy', 'earth', 'choco_rock'],
  ['candy', 'candy', 'gummy_giant'],
  ['candy', 'electric', 'sour_zing'],
  ['candy', 'space', 'galaxy_gumdrop'],
  ['candy', 'time', 'caramel_tock'],
  ['candy', 'brick_golem', 'ginger_brick'],

  /* Space */
  ['space', 'fire', 'rocket_roo'],
  ['space', 'earth', 'moon_mo'],
  ['space', 'air', 'astro_floof'],
  ['space', 'water', 'europa'],
  ['space', 'space', 'planet_pip'],
  ['space', 'boulder_bro', 'asteroid'],
  ['planet_pip', 'ice', 'ring_ring'],
  ['space', 'lava_pup', 'mars_mutt'],
  ['space', 'time', 'gulp_hole'],

  /* Time */
  ['time', 'fire', 'candle_tick'],
  ['time', 'dune_fox', 'hourglass'],
  ['time', 'earth', 'fossil_fred'],
  ['time', 'air', 'season_swirl'],
  ['time', 'time', 'tock_tock'],
  ['fossil_fred', 'lava_pup', 'dino_doodle'],
  ['coal_cub', 'time', 'diamond'],

  /* Legendary */
  ['storm_puff', 'volcano_vic', 'thunder_dragon'],
  ['bonfire_bear', 'sun_cub', 'phoenix'],
  ['wave_wiggler', 'glow_jelly', 'squiddle'],
  ['cloud_whale', 'twinkle', 'cosmic_whale'],
  ['fossil_fred', 'tock_tock', 'chrono_tortoise'],
  ['rainbow_ray', 'fluff_floss', 'candycorn'],
  ['twinkle', 'dust_bunny', 'nebula'],
  ['glacier_gil', 'cliff_hopper', 'yeti'],

  /* SECRET: self-mixes and long chains */
  ['steam_puff', 'steam_puff', 'sauna_sloth'],
  ['spark_bat', 'spark_bat', 'moth_glow'],
  ['cloud_whale', 'cloud_whale', 'sky_castle'],
  ['glass_gecko', 'light', 'mirror_moo'],
  ['gulp_hole', 'gulp_hole', 'wormhole'],
  ['keys', 'keys', 'maestro'],
  ['snowball_sam', 'bonfire_bear', 'puddle_pete'],
  ['dino_doodle', 'time', 'cluckasaurus'],
  ['tock_tock', 'tock_tock', 'loop_loop'],
  ['phoenix', 'cosmic_whale', 'prime_goo']
];

/* Lookup tables: MM.RECIPES['a+b'] (ids sorted) -> result id,
   MM.PARENTS[result] -> [a, b] */
MM.RECIPES = {};
MM.PARENTS = {};
MM.recipeKey = function (a, b) { return a < b ? a + '+' + b : b + '+' + a; };
MM.RECIPE_DATA.forEach(function (r) {
  MM.RECIPES[MM.recipeKey(r[0], r[1])] = r[2];
  MM.PARENTS[r[2]] = [r[0], r[1]];
});

/* What do these two make? Returns a monster id or null. */
MM.mixResult = function (a, b) { return MM.RECIPES[MM.recipeKey(a, b)] || null; };
