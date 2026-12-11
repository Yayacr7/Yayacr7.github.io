// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is learning a new rule in each dream (and using it to reach the fragments) fun?
// Date: 2026-12-11
// Every tuning value lives here. The game reads them live through tune.<name>.
window.CONFIG = {
  seed: 11, // every gameplay random call reads rng(), seeded from this (or ?seed=)
  volume: { value: 0.5, min: 0, max: 1.5, step: 0.01 }, 
  // Body
  walk_speed: { value: 6.2, min: 0, max: 18.6, step: 0.1 }, // m/s
  ground_accel: { value: 38, min: 0, max: 114.0, step: 1 }, // m/s² toward the wanted speed on the ground
  air_accel: { value: 14, min: 0, max: 42.0, step: 0.1 }, // m/s² of steering in the air
  jump_speed: { value: 9.2, min: 0, max: 27.6, step: 0.1 }, // m/s up
  radius: { value: 0.4, min: 0, max: 1.2, step: 0.01 }, // m, body radius for walls
  step_up: { value: 0.45, min: 0, max: 1.35, step: 0.01 }, // m, highest step you walk up without jumping
  coyote: { value: 0.12, min: 0, max: 0.36, step: 0.01 }, // s you can still jump after walking off an edge
  // Camera
  cam_dist: { value: 6.8, min: 0, max: 20.4, step: 0.1 }, 
  cam_height: { value: 1.5, min: 0, max: 4.5, step: 0.1 }, 
  mouse_sens: { value: 0.0026, min: 0.0005, max: 0.008, step: 0.0001 }, 
  touch_sens: { value: 0.006, min: 0.001, max: 0.018, step: 0.0005 }, 
  // Lucidity (health) and the light pulse
  lucidity: { value: 5, min: 1, max: 15, step: 1 }, 
  hurt_time: { value: 1.3, min: 0, max: 3.9, step: 0.1 }, 
  pulse_radius: { value: 7, min: 0, max: 21.0, step: 0.1 }, 
  pulse_cooldown: { value: 1.1, min: 0, max: 3.3, step: 0.1 }, 
  // Dream 1: The Lilac Stair
  lilac_gravity: { value: 24, min: 0, max: 72.0, step: 1 }, 
  water_push: { value: 2.6, min: 0, max: 7.8, step: 0.1 }, 
  hollow_speed_lilac: { value: 3.0, min: 0, max: 9.0, step: 0.1 }, 
  // Dream 2: The Amber Drift
  amber_gravity: { value: 11, min: 0, max: 33.0, step: 0.1 }, 
  gust_every: { value: 15, min: 0, max: 45.0, step: 0.1 }, 
  gust_warn: { value: 3, min: 0, max: 9.0, step: 0.1 }, 
  gust_length: { value: 3.4, min: 0, max: 10.2, step: 0.1 }, 
  wind_ground: { value: 3.4, min: 0, max: 10.2, step: 0.1 }, // m/s you slide on the ground in a gust when not sheltered
  wind_air: { value: 11, min: 0, max: 33.0, step: 0.1 }, // m/s² push in the air in a gust
  tether_range: { value: 38, min: 0, max: 114.0, step: 1 }, 
  tether_speed: { value: 21, min: 0, max: 63.0, step: 1 }, 
  hollow_speed_amber: { value: 5.5, min: 0, max: 16.5, step: 0.1 }, 
};
