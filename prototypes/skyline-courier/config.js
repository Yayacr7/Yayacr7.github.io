// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is swinging between towers with momentum fun enough to replay a timed route?
// Date: 2026-12-08
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 7, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // Body
  gravity: { value: 30, min: 10, max: 60, step: 1 },           // m/s² pulling down
  run_speed: { value: 13, min: 5, max: 30, step: 0.5 },        // m/s top running speed
  run_accel: { value: 45, min: 10, max: 120, step: 1 },        // m/s² to reach run speed
  ground_drag: { value: 18, min: 2, max: 60, step: 1 },        // m/s² that bleeds extra speed after landing
  jump_speed: { value: 13, min: 5, max: 25, step: 0.5 },       // m/s upward on jump
  air_accel: { value: 9, min: 0, max: 30, step: 0.5 },         // m/s² of steering while in the air
  air_turn: { value: 2.2, min: 0, max: 4, step: 0.1 },         // rad/s the air velocity bends toward your heading
  max_speed: { value: 62, min: 20, max: 120, step: 1 },        // m/s hard cap
  turn_rate: { value: 2.4, min: 0.5, max: 5, step: 0.1 },      // rad/s heading turn on A/D or arrows

  // Cable
  cable_range: { value: 72, min: 20, max: 150, step: 1 },      // m, longest cable
  cable_min_rise: { value: 4, min: 0, max: 20, step: 0.5 },    // m an anchor must sit above you
  cable_take_up: { value: 0.9, min: 0.6, max: 1, step: 0.01 }, // rope length = distance × this (a snappy start)
  swing_pump: { value: 11, min: 0, max: 40, step: 0.5 },       // m/s² added by holding forward on a swing
  zip_speed: { value: 26, min: 0, max: 60, step: 1 },          // m/s the cable reels in while Space is held
  release_boost: { value: 7, min: 0, max: 25, step: 0.5 },     // m/s added along your motion when you let go
  wall_climb: { value: 14, min: 0, max: 30, step: 0.5 },       // m/s up while pressed against a wall in the air
  auto_forward: { value: 0.7, min: 0, max: 1, step: 0.05 },   // 0-1: how much you push forward by yourself in the air and on a swing
  aim_assist: { value: 0.45, min: 0, max: 1, step: 0.05 },     // 0-1: how much the cable leans toward the next drop
  release_lift: { value: 4, min: 0, max: 15, step: 0.5 },      // m/s up added when you let go while rising

  // Route and clock
  drops: { value: 8, min: 3, max: 12, step: 1 },               // parcels in the route
  drop_gap_min: { value: 85, min: 40, max: 200, step: 5 },     // m, shortest gap between drops
  drop_gap_max: { value: 150, min: 60, max: 300, step: 5 },    // m, longest gap between drops
  par_speed: { value: 17, min: 8, max: 40, step: 0.5 },        // m/s you must average for the time given per drop
  par_spare: { value: 8, min: 0, max: 20, step: 0.5 },         // s extra per drop on top of distance / par_speed
  gold_frac: { value: 0.27, min: 0.1, max: 1, step: 0.01 },    // finish within this share of the full clock for Gold (a guess, not tuned with players)
  silver_frac: { value: 0.36, min: 0.1, max: 1, step: 0.01 },  // ... for Silver; slower is Bronze
  drop_radius: { value: 7, min: 2, max: 15, step: 0.5 },       // m, how close (sideways) counts as delivered
  drop_height: { value: 120, min: 3, max: 250, step: 1 },     // m above the ring: fly through the light beam at any height up to this

  // Camera
  cam_dist: { value: 7.5, min: 3, max: 20, step: 0.5 },        // m behind the courier at rest
  cam_speed_pull: { value: 0.12, min: 0, max: 0.4, step: 0.01 },// m further back per m/s of speed
  cam_height: { value: 2.6, min: 0.5, max: 8, step: 0.1 },     // m above the courier
  fov_base: { value: 62, min: 40, max: 90, step: 1 },          // degrees at rest
  fov_speed: { value: 0.35, min: 0, max: 1, step: 0.05 },      // degrees wider per m/s

  // City: a Manhattan-style island (avenues run north-south, streets east-west)
  avenue_blocks: { value: 6, min: 3, max: 10, step: 1 },       // blocks between avenues, west to east
  street_blocks: { value: 20, min: 6, max: 24, step: 1 },      // blocks between streets, south to north
  block_x: { value: 70, min: 40, max: 120, step: 2 },          // m, long side of a block (avenue to avenue)
  block_z: { value: 34, min: 24, max: 60, step: 2 },           // m, short side of a block (street to street)
  avenue_width: { value: 22, min: 12, max: 32, step: 1 },      // m per avenue
  street_width: { value: 14, min: 8, max: 24, step: 1 },       // m per street
  tower_max: { value: 150, min: 40, max: 260, step: 5 },       // m, tallest usual tower in midtown and downtown
  tower_min: { value: 12, min: 6, max: 40, step: 1 },          // m, lowest building
  cars: { value: 220, min: 0, max: 500, step: 10 },            // vehicles on the streets
  car_speed: { value: 9, min: 0, max: 25, step: 0.5 },         // m/s traffic speed
  people: { value: 900, min: 0, max: 2000, step: 50 },         // people on the sidewalks
};
