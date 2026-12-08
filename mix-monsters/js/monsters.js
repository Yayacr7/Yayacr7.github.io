/* =====================================================================
   MIX MONSTERS - monsters.js
   All monster data lives here (looks, personality, real fact).
   Recipes (which two monsters make which) live in recipes.js.

   HOW TO ADD A MONSTER
   1. Add a line to MONSTER_DATA below:
      [id, name, element, rarity, look, personality, realFact, riddle?]
   2. Add its recipe to recipes.js (unless it is a starter).
   3. Run: node tests/data-test.js  (checks unique looks, names, recipes)

   LOOK STRING: "body|color1|color2|eyes|mouth|top|side|pattern|aura|accent?"
     body:    round blob tall wide bean drop cloud square ghost star pear gem
              funnel cone hourglass
     eyes:    round big sleepy sparkle wink three one shades happy dot
     mouth:   smile grin open tongue fang cat flat beak o teeth
     top:     none horns ears catears bunny antenna leaf flame crown cap spikes
              tuft fin halo unihorn sprout ring bolt petals clock flower cherry
     side:    none wings bird fins arms tentacles feet tail
     pattern: none spots stripes stars bricks swirl dots zigzag hearts cracks
              scales notes
     aura:    none glow sparkle flame snow notes bubbles zap rainbow stars
              steam leaves cosmic
   Facts must be TRUE and well known. Keep them short and kid friendly.
   ===================================================================== */
window.MM = window.MM || {};

/* The 12 elements. `unlock` = Lab Level that gives you its starter monster. */
MM.ELEMENTS = {
  fire:     { name: 'Fire',     icon: '🔥', color: '#ff6b3d', unlock: 1, hint: 'something hotter' },
  water:    { name: 'Water',    icon: '💧', color: '#3da5ff', unlock: 1, hint: 'something wetter' },
  earth:    { name: 'Earth',    icon: '🪨', color: '#b07a45', unlock: 1, hint: 'something rockier' },
  air:      { name: 'Air',      icon: '💨', color: '#8fc6ee', unlock: 1, hint: 'something windier' },
  plant:    { name: 'Plant',    icon: '🌱', color: '#4fc45a', unlock: 2, hint: 'something greener' },
  electric: { name: 'Electric', icon: '⚡', color: '#f5c400', unlock: 3, hint: 'something zappier' },
  ice:      { name: 'Ice',      icon: '❄️', color: '#5fc8e8', unlock: 4, hint: 'something colder' },
  light:    { name: 'Light',    icon: '✨', color: '#f2b705', unlock: 5, hint: 'something brighter' },
  music:    { name: 'Music',    icon: '🎵', color: '#a070ff', unlock: 6, hint: 'something louder' },
  candy:    { name: 'Candy',    icon: '🍬', color: '#ff6fb8', unlock: 7, hint: 'something sweeter' },
  space:    { name: 'Space',    icon: '🪐', color: '#6a55e0', unlock: 8, hint: 'something out of this world' },
  time:     { name: 'Time',     icon: '⏳', color: '#2fae9c', unlock: 9, hint: 'something older' }
};
MM.ELEMENT_ORDER = ['fire', 'water', 'earth', 'air', 'plant', 'electric', 'ice', 'light', 'music', 'candy', 'space', 'time'];

/* Rarity: icon + label so color is never the only clue. */
MM.RARITIES = {
  common:    { name: 'Common',    icon: '●', color: '#7bd389', xp: 10,  hintCost: 20 },
  rare:      { name: 'Rare',      icon: '◆', color: '#4aa8ff', xp: 20,  hintCost: 35 },
  epic:      { name: 'Epic',      icon: '★', color: '#b46cff', xp: 40,  hintCost: 60 },
  legendary: { name: 'Legendary', icon: '♛', color: '#ffb020', xp: 80,  hintCost: 90 },
  secret:    { name: 'Secret',    icon: '?', color: '#ff4fa3', xp: 100, hintCost: 120 }
};
MM.RARITY_ORDER = ['common', 'rare', 'epic', 'legendary', 'secret'];

/* [id, name, element, rarity, look, personality, fact, riddle(optional)] */
var MONSTER_DATA = [
  /* ---------- Starters (given to you, one per element) ---------- */
  ['fire', 'Flicker', 'fire', 'common', 'round|#ff6b3d|#ffc23d|big|smile|flame|arms|none|flame', 'Gives warm hugs. Hates rainy days.', 'Fire needs oxygen from the air to keep burning.'],
  ['water', 'Drip', 'water', 'common', 'drop|#3da5ff|#9fe6ff|big|open|none|none|none|bubbles', 'Goes with the flow. Hates sponges.', 'About 71% of Earth\'s surface is covered by water.'],
  ['earth', 'Pebble', 'earth', 'common', 'square|#a8794a|#d9b27c|round|flat|tuft|feet|spots|none', 'Solid as a rock. Hates being skipped across ponds.', 'Earth is the third planet from the Sun.'],
  ['air', 'Whoosh', 'air', 'common', 'cloud|#e6f4ff|#9ad0f5|happy|o|none|wings|swirl|none', 'Always in a hurry. Hates closed windows.', 'The air we breathe is mostly nitrogen, about 78%.'],
  ['plant', 'Sprout', 'plant', 'common', 'bean|#4fc45a|#b8f06a|round|smile|sprout|arms|none|leaves', 'Loves sunshine and naps. Hates weed pullers.', 'Plants make their own food from sunlight, water and air. This is called photosynthesis.'],
  ['electric', 'Zapp', 'electric', 'common', 'star|#ffe14a|#ffb000|sparkle|grin|bolt|none|zigzag|zap', 'Can\'t sit still. Hates rubber boots.', 'A lightning bolt can be hotter than the surface of the Sun.'],
  ['ice', 'Brr', 'ice', 'common', 'gem|#bdf2ff|#6fc8ea|round|o|spikes|none|none|snow', 'Chill vibes only. Hates summer.', 'Ice floats because water expands when it freezes, so ice is lighter than the same amount of water.'],
  ['light', 'Glim', 'light', 'common', 'round|#fff3a8|#ffd86b|sparkle|smile|halo|none|none|glow', 'Brightens every room. Hates light switches.', 'Sunlight takes about 8 minutes to travel from the Sun to Earth.'],
  ['music', 'Hum', 'music', 'common', 'pear|#b07cff|#ff8ad8|happy|open|antenna|arms|notes|notes', 'Hums all day. Hates the quiet game.', 'Every sound is made by something vibrating, moving back and forth very fast.'],
  ['candy', 'Gummo', 'candy', 'common', 'blob|#ff8ac8|#ffd1ea|big|tongue|none|arms|dots|sparkle', 'Sweet to everyone. Scared of toothbrushes (a little).', 'Your tongue has thousands of tiny taste buds.'],
  ['space', 'Orbi', 'space', 'common', 'round|#4b3bbd|#9a6bff|one|smile|ring|none|stars|stars', 'Spaced out, in a good way. Hates gravity.', 'The Moon has no wind, so astronauts\' footprints there can last for a very long time.'],
  ['time', 'Tick', 'time', 'common', 'round|#3fbfae|#c9a86b|round|flat|clock|arms|none|none', 'Always on time. Hates snooze buttons.', 'Earth spins once about every 24 hours. That gives us day and night.'],

  /* ---------- Fire, Water, Earth, Air mixes ---------- */
  ['steam_puff', 'Steam Puff', 'water', 'common', 'cloud|#eef3fa|#a9c3e0|sleepy|o|none|none|none|steam', 'Puffs up when nervous. Loves hot cocoa.', 'At sea level, water boils into steam at 100°C (212°F).'],
  ['mud_buddy', 'Mud Buddy', 'earth', 'common', 'blob|#8a5a33|#b98353|happy|tongue|none|arms|spots|bubbles', 'Loves puddles. Hates bath time.', 'Pigs roll in mud to cool off, because they can\'t sweat much.'],
  ['spark_bat', 'Spark Bat', 'fire', 'common', 'round|#ff7a3d|#3a2a5c|big|fang|ears|wings|none|sparkle', 'A night owl, but a bat. Loves fireworks.', 'Bats can eat over 1,000 bugs in one night.'],
  ['lava_pup', 'Lava Pup', 'fire', 'common', 'blob|#e2452c|#ff9f2e|round|tongue|ears|feet|cracks|flame', 'A very hot dog. Loves belly rubs (bring oven mitts).', 'Lava can be hotter than 1,000°C (over 1,800°F).'],
  ['raindrop', 'Raindrop Sprite', 'water', 'common', 'drop|#5ab8ff|#d4f1ff|sparkle|smile|none|wings|none|bubbles', 'Pitter-patter is her favorite song. Hates umbrellas.', 'Rain forms when tiny droplets in clouds join together until they are heavy enough to fall.'],
  ['dust_bunny', 'Dust Bunny', 'air', 'common', 'round|#c9b79c|#eadfcd|dot|cat|bunny|none|dots|none', 'Hides under beds. Fears vacuums.', 'Wind can carry dust from the Sahara Desert all the way across the ocean to South America.'],
  ['bonfire_bear', 'Bonfire Bear', 'fire', 'common', 'round|#d9541e|#ffb347|sleepy|smile|ears|arms|none|flame', 'Tells the best campfire stories. Hates marshmallow thieves.', 'Fire spreads faster uphill, because the heat rises and warms the plants above it.'],
  ['wave_wiggler', 'Wave Wiggler', 'water', 'common', 'ghost|#2f7fe0|#6fd3ff|happy|grin|fin|none|zigzag|bubbles', 'Surf\'s always up. Hates dry land.', 'The Pacific is the biggest and deepest ocean on Earth.'],
  ['boulder_bro', 'Boulder Bro', 'earth', 'common', 'wide|#8c8c8c|#bdbdbd|sleepy|flat|none|arms|spots|none', 'Rolls with it. Hates hills (too much rolling).', 'Mount Everest is the tallest mountain above sea level on Earth.'],
  ['twister', 'Twister Twirl', 'air', 'rare', 'funnel|#b9c7e6|#7d8fc4|wink|o|tuft|none|swirl|none', 'Gets dizzy and loves it. Hates sitting still.', 'The strongest tornadoes can have winds over 200 mph (320 km/h).'],

  ['cloud_whale', 'Cloud Whale', 'air', 'rare', 'wide|#f4f8ff|#a9c8f0|happy|smile|none|fins|dots|steam', 'Swims through the sky. Hates airplanes cutting in line.', 'Blue whales are the biggest animals known to have ever lived.'],
  ['brick_golem', 'Brick Golem', 'earth', 'rare', 'square|#c4553b|#e98a5f|round|teeth|none|arms|bricks|none', 'Built to last. Hates wolves who huff and puff.', 'Bricks are made by baking clay in a super hot oven called a kiln.'],
  ['geyser_gus', 'Geyser Gus', 'water', 'common', 'tall|#6b8fa8|#c8e6f5|big|open|tuft|none|dots|steam', 'Erupts with excitement. Hates waiting.', 'Old Faithful, a geyser in Yellowstone, shoots water into the air many times a day.'],
  ['kettle_kit', 'Kettle Kit', 'water', 'common', 'pear|#e0e6ee|#8fa3b8|round|o|none|arms|stripes|steam', 'Whistles when happy. Loves tea parties.', 'A kettle whistles when steam rushes out through a small hole.'],
  ['volcano_vic', 'Volcano Vic', 'fire', 'epic', 'pear|#6b3b2a|#ff5a2a|sleepy|grin|flame|none|cracks|flame', 'Mostly calm. Sometimes BOOM.', 'Volcanoes can build new land. The Hawaiian Islands were made by volcanoes.', 'A hot puppy + more ground = a mountain that goes BOOM.'],
  ['obsidian_owl', 'Obsidian Owl', 'earth', 'rare', 'round|#24212e|#5b4f7a|big|beak|catears|bird|none|sparkle', 'Wise and shiny. Hates fingerprints.', 'Obsidian is natural glass made when lava cools very fast.'],
  ['dune_fox', 'Dune Fox', 'earth', 'common', 'bean|#e8b46a|#f6dcae|round|cat|catears|tail|none|none', 'Big ears, big heart. Hates sand in sandwiches.', 'Fennec foxes have huge ears that help them stay cool in the desert.'],
  ['glass_gecko', 'Glass Gecko', 'light', 'rare', 'bean|#a8f0e6|#e9fffb|big|smile|none|feet|dots|sparkle', 'Totally see-through about feelings. Hates baseballs.', 'Glass is made by melting sand at very high temperatures.'],
  ['firefly', 'Firefly Flit', 'light', 'common', 'bean|#3d4a2a|#ffe76b|big|smile|antenna|wings|stripes|glow', 'A night-light for everyone. Hates jars.', 'Fireflies make their own light with a chemical reaction inside their bodies.'],
  ['swamp_squish', 'Swamp Squish', 'water', 'common', 'blob|#5b7a3a|#9bb85a|sleepy|tongue|none|feet|spots|bubbles', 'Squishy and proud. Loves rainy weeks.', 'Wetlands work like giant sponges, soaking up extra water during floods.'],
  ['pottery_pete', 'Pottery Pete', 'earth', 'common', 'pear|#c77d4d|#e6a877|happy|smile|none|arms|stripes|none', 'Shaped by friendship. Hates butterfingers.', 'People have made pottery out of clay for thousands of years.'],
  ['coal_cub', 'Coal Cub', 'earth', 'common', 'round|#2f2f36|#5a5a66|happy|smile|ears|feet|dots|glow', 'Small but full of energy. Hates being lumped in.', 'Coal formed from ancient plants that were buried for millions of years.'],
  ['worm_wiggle', 'Worm Wiggle', 'earth', 'common', 'tall|#e88a9a|#f8c0c8|dot|smile|none|none|stripes|none', 'Loves rain and dirt. Hates early birds.', 'Earthworms breathe through their skin.'],
  ['hailstone', 'Hailstone Hal', 'ice', 'rare', 'cloud|#e6f2fb|#a8c6dd|round|teeth|none|none|dots|snow', 'Bounces off everything. Hates car roofs.', 'Hailstones grow layer by layer as storm winds toss them up and down inside clouds.'],
  ['surf_seal', 'Surf Seal', 'water', 'common', 'bean|#7a8a9c|#c9d6e2|big|cat|none|fins|spots|bubbles', 'Rides every wave. Hates sunburn.', 'Most ocean waves are made by wind blowing across the water.'],
  ['crab', 'Sidestep Crab', 'water', 'common', 'wide|#ff5d4a|#ffa08f|big|grin|antenna|arms|dots|none', 'Always walks sideways. Hates straight lines.', 'Most crabs walk sideways.'],
  ['waterspout', 'Waterspout Wally', 'water', 'rare', 'funnel|#4aa3e0|#bfe9ff|wink|open|tuft|none|swirl|bubbles', 'Spins with joy. Hates boats.', 'A waterspout is a spinning column of air and mist over water.'],
  ['river_rolly', 'River Rolly', 'earth', 'common', 'round|#7d8f9c|#b7c6cf|sleepy|smile|none|none|stripes|bubbles', 'A smooth talker. Hates being skipped.', 'River rocks get smooth and round because water tumbles them for a very long time.'],
  ['cliff_hopper', 'Cliff Hopper', 'earth', 'common', 'tall|#f2efe8|#c7bfae|round|flat|horns|feet|none|none', 'Climbs anything. Hates escalators (too easy).', 'Mountain goats can climb very steep cliffs thanks to their grippy hooves.'],
  ['smudge', 'Smudge', 'air', 'common', 'cloud|#6f6f7a|#a9a9b5|sleepy|o|none|none|swirl|steam', 'Leaves a mark wherever he goes. Hates white walls.', 'Smoke is made of tiny bits of stuff that did not burn all the way.'],
  ['hippo_splat', 'Hippo Splat', 'earth', 'rare', 'wide|#9a7fa8|#d1b8db|happy|teeth|ears|feet|none|bubbles', 'Loves a mud spa day. Hates sunburn.', 'Hippos make a reddish, oily sweat that works like sunscreen.'],

  /* ---------- Plant ---------- */
  ['lily_hopper', 'Lily Hopper', 'plant', 'common', 'wide|#5fd36a|#c7f7a0|big|smile|none|feet|spots|bubbles', 'Hops pad to pad. Hates dry ponds.', 'Giant water lily pads can grow wider than a grown-up is tall.'],
  ['rooty', 'Rooty', 'plant', 'common', 'tall|#8b5e34|#4fc45a|round|smile|leaf|feet|stripes|leaves', 'Deeply grounded. Hates being uprooted.', 'A tree\'s roots often spread out wider than its branches.'],
  ['pepper_pop', 'Pepper Pop', 'fire', 'common', 'drop|#e8322a|#ff8a3d|wink|grin|sprout|none|none|flame', 'Spicy personality. Hates mild salsa.', 'Chili peppers taste hot because of a natural chemical called capsaicin.'],
  ['dandelion', 'Dandelion Drift', 'air', 'common', 'round|#ffffff|#e9f0e1|dot|o|tuft|none|dots|sparkle', 'Makes wishes come true (maybe). Hates lawnmowers.', 'Dandelion seeds have tiny parachutes that let them float a long way on the wind.'],
  ['hedge_hog', 'Hedge Hog', 'plant', 'common', 'round|#3f9e47|#d9c1a0|dot|smile|spikes|feet|none|leaves', 'Prickly outside, soft inside. Hates balloons.', 'A hedgehog has about 5,000 to 7,000 spines.'],
  ['mushroom_moe', 'Mushroom Moe', 'plant', 'common', 'tall|#f3e9d6|#d8c3a0|round|smile|cap|feet|none|none|#e8453a', 'Fun-gi at parties. Hates being called a plant.', 'Mushrooms are not plants. They belong to a group of living things called fungi.'],
  ['moss_rock', 'Moss Rock', 'plant', 'common', 'wide|#8c8c8c|#6fbf4a|sleepy|flat|tuft|none|spots|leaves', 'Super chill. Never rolls (gathers moss instead).', 'Moss has no flowers, no seeds and no true roots.'],
  ['oakley', 'Oakley', 'plant', 'rare', 'tall|#6b4426|#3a8f3f|happy|grin|leaf|arms|stripes|leaves', 'A wise old friend. Hates woodpeckers knocking.', 'A single oak tree can drop thousands of acorns in one year.'],
  ['maple_spinner', 'Maple Spinner', 'air', 'common', 'star|#e8742a|#ffc04a|wink|smile|sprout|wings|none|leaves', 'Twirls on the way down. Hates still air.', 'Maple seeds spin like tiny helicopters as they fall.'],
  ['sunflower', 'Sunny Flower', 'plant', 'rare', 'round|#7a4a1e|#ffd23f|happy|smile|petals|arms|dots|glow', 'Always faces the bright side. Hates cloudy days.', 'Young sunflowers turn to follow the Sun across the sky.'],
  ['berry_bop', 'Berry Bop', 'candy', 'common', 'drop|#ff3d5a|#ff9aa8|big|smile|leaf|none|dots|none', 'Sweet and a little seedy. Hates blenders.', 'The little "seeds" on a strawberry\'s outside are really tiny fruits, each holding its own seed.'],
  ['ribbit_rocker', 'Ribbit Rocker', 'music', 'rare', 'wide|#3fbf6a|#ffe14a|shades|grin|none|arms|spots|notes', 'Croaks in tune. Hates silence.', 'Many male frogs puff up a stretchy throat pouch, like a balloon, to croak louder.'],
  ['cactus', 'Cactus Cuddle', 'plant', 'common', 'tall|#3fa45a|#8fd98a|happy|smile|flower|arms|dots|none', 'Gives careful hugs. Hates balloons too.', 'Cacti store water in their thick, waxy stems.'],
  ['pine_pal', 'Pine Pal', 'plant', 'common', 'cone|#2f7a4a|#5fbf7a|round|smile|none|none|zigzag|snow', 'Stays green all winter. Hates chainsaws.', 'Pine trees stay green in winter. Their needles have a waxy coat that helps save water.'],
  ['old_bristle', 'Old Bristle', 'time', 'epic', 'tall|#9a7a5a|#3fbfae|sleepy|flat|leaf|arms|zigzag|leaves', 'Has seen everything. Hates being rushed.', 'Some bristlecone pine trees are more than 4,000 years old.', 'A tiny green sprout + lots and lots of time.'],
  ['space_sprout', 'Space Sprout', 'space', 'rare', 'bean|#6fdc7a|#4b3bbd|big|o|sprout|none|stars|stars', 'Grew up in orbit. Hates heavy pots.', 'Astronauts have grown and eaten lettuce on the International Space Station.'],
  ['snap_trap', 'Snap Trap', 'plant', 'rare', 'wide|#4fc45a|#e8453a|happy|teeth|none|none|stripes|zap', 'Snaps at bugs, never at friends.', 'Venus flytraps snap shut using electrical signals when their trigger hairs are touched twice.'],
  ['bamboozle', 'Bamboozle', 'plant', 'common', 'tall|#8fd14f|#d6f59a|wink|grin|leaf|none|stripes|notes', 'Grows on you. Fast.', 'Some kinds of bamboo can grow almost 1 meter (3 feet) in a single day.'],
  ['compost', 'Compost Critter', 'plant', 'common', 'blob|#5a4030|#8fd14f|round|smile|sprout|feet|dots|leaves', 'Turns old stuff into good stuff. Hates litter.', 'Compost turns food scraps and leaves into rich soil for plants.'],
  ['salsa_sam', 'Salsa Sam', 'plant', 'common', 'round|#e83a2a|#7fd65a|big|open|leaf|arms|dots|none', 'Brings the party. Hates bland food.', 'Tomatoes are really fruits, because they grow from flowers and hold seeds.'],
  ['honey_buzz', 'Honey Buzz', 'candy', 'rare', 'round|#ffc21a|#3a2a1a|big|smile|antenna|wings|stripes|sparkle', 'Busy as a bee. Hates fly swatters.', 'Honeybees do a "waggle dance" to tell other bees where to find flowers.'],

  /* ---------- Electric ---------- */
  ['jolt_eel', 'Jolt Eel', 'electric', 'rare', 'tall|#2f6fbf|#ffe14a|big|grin|fin|none|zigzag|zap', 'Shockingly friendly. Hates fishing hooks.', 'Electric eels are not true eels. They are a kind of knifefish.'],
  ['static_cling', 'Static Cling', 'electric', 'common', 'cloud|#ffe14a|#fff7c2|sparkle|grin|tuft|none|zigzag|sparkle', 'Sticks to friends. Hates dryer sheets.', 'Rubbing a balloon on your hair makes static electricity that can stick it to a wall.'],
  ['bulbo', 'Bulbo', 'light', 'common', 'pear|#fff6b0|#ffd23f|round|smile|antenna|arms|none|glow', 'Full of bright ideas. Hates power outages.', 'LED lights use much less energy than old-style light bulbs.'],
  ['magnet_mole', 'Magnet Mole', 'electric', 'common', 'bean|#c0392b|#bfc4cc|dot|smile|none|arms|stripes|zap', 'Very attractive. Gets stuck to fridges.', 'Earth acts like a giant magnet. That\'s why a compass needle points north.'],
  ['storm_puff', 'Storm Puff', 'electric', 'epic', 'cloud|#5a6478|#ffe14a|round|grin|bolt|none|zigzag|zap', 'Rumbles when hungry. Sorry, picnics!', 'Thunder is the sound of air expanding super fast when lightning heats it.', 'Something zappy + a whale that swims in the clouds.'],
  ['battery_bean', 'Battery Bean', 'electric', 'common', 'tall|#3a3a44|#7cff6a|happy|smile|none|arms|stripes|zap', 'Always charged up. Hates being drained.', 'Batteries store energy in chemicals and turn it into electricity.'],
  ['amp', 'Amp Ampy', 'music', 'rare', 'square|#2b2b3a|#ff5ac8|shades|grin|bolt|arms|notes|notes', 'Turns everything up. Hates whispers.', 'Electric guitars use magnets called pickups to turn string vibrations into electric signals.'],
  ['aurora_fox', 'Aurora Fox', 'light', 'epic', 'bean|#3fffbf|#9a6bff|sparkle|cat|catears|tail|swirl|rainbow', 'Dances across the night sky. Hates daytime.', 'Auroras happen when tiny particles from the Sun crash into the air high above Earth and make it glow.', 'Zap + space = the night sky starts dancing.'],
  ['atomic_tock', 'Atomic Tock', 'time', 'rare', 'round|#3fbfae|#ffe14a|three|smile|clock|none|zigzag|zap', 'Never late. Not even a tiny bit.', 'Atomic clocks are so accurate they would lose less than one second in millions of years.'],

  /* ---------- Ice ---------- */
  ['bergy', 'Bergy', 'ice', 'common', 'gem|#e6faff|#3da5ff|sleepy|smile|none|none|none|bubbles', 'Mostly hidden, very deep. Hates big ships.', 'About 90% of an iceberg is hidden under the water.'],
  ['flurry', 'Flurry', 'ice', 'common', 'star|#ffffff|#bdeeff|sparkle|o|none|none|none|snow', 'One of a kind. Hates heaters.', 'Snowflakes almost always have six sides or six arms.'],
  ['glacier_gil', 'Glacier Gil', 'ice', 'rare', 'wide|#a8e4f5|#5fb8d8|sleepy|flat|spikes|feet|cracks|snow', 'Moving slowly but surely. Thinks snails are too fast.', 'Glaciers move like super slow rivers of ice.'],
  ['meltdown', 'Meltdown Mo', 'water', 'common', 'blob|#9fdcf5|#ff9a5a|sleepy|o|none|none|none|steam', 'A little drippy. Hates hot days.', 'Ice melts at 0°C (32°F).'],
  ['snowball_sam', 'Snowball Sam', 'ice', 'common', 'round|#ffffff|#d6ecf7|dot|smile|none|arms|dots|snow', 'Rolls bigger every day. Hates spring.', 'Fresh snow is mostly air, often around 90% or more.'],
  ['scoopy', 'Scoopy', 'candy', 'common', 'round|#ffd1ea|#c98a5a|happy|tongue|cherry|none|dots|snow', 'Cool and sweet. Never melts under pressure.', 'Brain freeze happens when something very cold touches the roof of your mouth.'],
  ['comet_kid', 'Comet Kid', 'space', 'rare', 'drop|#bdf2ff|#4b3bbd|big|grin|none|tail|none|cosmic', 'Zooms around the Sun. Hates slowing down.', 'Comets are like giant dirty snowballs made of ice, dust and rock.'],
  ['prism_pixie', 'Prism Pixie', 'light', 'rare', 'gem|#ffffff|#ffd86b|sparkle|smile|crown|wings|none|rainbow', 'Splits into a rainbow when happy. Hates shadows.', 'A prism bends light and splits white light into a rainbow of colors.'],
  ['icicle_chime', 'Icicle Chime', 'music', 'common', 'funnel|#d6f6ff|#b07cff|happy|o|none|none|stripes|notes', 'Tinkles in the wind. Hates the thaw.', 'Icicles grow as water drips down and freezes, layer by layer.'],
  ['pengo', 'Pengo Pal', 'ice', 'rare', 'bean|#1f2a3a|#ffffff|big|beak|none|fins|none|snow', 'Huddles with friends. Skips flying lessons.', 'Emperor penguins huddle together in big groups to stay warm in Antarctica.'],
  ['polar_pal', 'Polar Pal', 'ice', 'rare', 'round|#f7f7f0|#d6dde8|round|smile|ears|arms|none|snow', 'Cuddly and cool. Hates melting ice.', 'Polar bears have black skin under their white-looking fur.'],
  ['mammoth', 'Mammoth Mo', 'ice', 'epic', 'wide|#8a5a3a|#c99a6a|sleepy|flat|horns|feet|stripes|snow', 'Fluffy and ancient. Hates haircuts.', 'Woolly mammoths lived during the last Ice Age and were covered in long, shaggy fur.', 'Something icy + a whole lot of time = a fluffy giant.'],

  /* ---------- Light ---------- */
  ['glow_jelly', 'Glow Jelly', 'light', 'rare', 'ghost|#ff9af0|#9fe6ff|sparkle|o|none|tentacles|dots|glow', 'Lights up the deep sea. Hates beach towels.', 'Some jellyfish can make their own light. This is called bioluminescence.'],
  ['sky_skip', 'Sky Skip', 'air', 'common', 'round|#7fc8ff|#ffffff|happy|smile|none|wings|none|sparkle', 'Always looking up. Hates ceilings.', 'The sky looks blue because air scatters blue sunlight more than other colors.'],
  ['sun_cub', 'Sun Cub', 'light', 'epic', 'star|#ffb21a|#fff06b|happy|grin|crown|none|none|glow', 'Rises early. Hates bedtime.', 'The Sun is a star so big that about 1.3 million Earths could fit inside it.', 'Light + fire = a little piece of the sky.'],
  ['gemmy', 'Gemmy', 'earth', 'rare', 'gem|#4ad8c8|#b8fff4|sparkle|smile|none|none|none|sparkle', 'Shines under pressure. Hates scratches.', 'Diamonds are made of carbon, the same stuff as pencil "lead" (graphite).'],
  ['lighthouse', 'Lighthouse Lumi', 'light', 'common', 'tall|#ffffff|#e8453a|one|smile|halo|none|stripes|glow', 'Guides lost boats home. Hates fog.', 'Lighthouses shine bright lights to help ships find their way at night.'],
  ['twinkle', 'Twinkle Star', 'space', 'rare', 'star|#fff3a8|#9a6bff|sparkle|smile|none|none|none|stars', 'Winks at you every night. Hates city lights.', 'Stars twinkle because their light gets bent by Earth\'s moving air.'],
  ['sundial', 'Sundial Sid', 'time', 'common', 'round|#e6d2a8|#3fbfae|round|smile|fin|feet|stripes|glow', 'Only works on sunny days. Hates clouds.', 'A sundial tells time using the shadow made by the Sun.'],
  ['disco', 'Disco Dot', 'music', 'rare', 'round|#c0c0d8|#ff5ac8|shades|grin|none|arms|scales|sparkle', 'Lights up the dance floor. Hates slow songs.', 'Light travels much faster than sound. That\'s why you see lightning before you hear thunder.'],
  ['sparkle_crunch', 'Sparkle Crunch', 'candy', 'rare', 'gem|#bfffe6|#ffffff|sparkle|teeth|none|none|stripes|sparkle', 'Crunches with sparkles. Hates soft cookies.', 'Some wintergreen hard candies give off tiny flashes of light when you crunch them in the dark.'],
  ['rainbow_ray', 'Rainbow Ray', 'light', 'epic', 'bean|#ff6b6b|#6bc5ff|happy|smile|none|wings|stripes|rainbow', 'Shows up after every storm. Hates gray skies.', 'A rainbow appears when sunlight shines through raindrops and splits into colors.', 'A little raindrop + a little light = colors in the sky.'],

  /* ---------- Music ---------- */
  ['flute_floof', 'Flute Floof', 'music', 'common', 'cloud|#ffd6f5|#b07cff|happy|o|tuft|wings|notes|notes', 'Toots softly. Hates loud vacuums.', 'A flute makes sound when you blow across a hole and the air inside vibrates.'],
  ['humpback', 'Humpback Hum', 'music', 'rare', 'wide|#2f4f8f|#b0c8f0|sleepy|smile|none|fins|stripes|notes', 'Sings the longest songs. Hates short playlists.', 'Male humpback whales sing long songs, and they can repeat them for hours.'],
  ['stompy', 'Stompy', 'music', 'common', 'wide|#9aa0a8|#c8ccd2|big|smile|ears|feet|none|notes', 'Feels the beat in his feet. Hates tiptoeing.', 'Elephants can sense rumbles through the ground with their feet.'],
  ['popcorn', 'Popcorn Pip', 'candy', 'common', 'cloud|#fff6d8|#ffd23f|big|open|none|none|none|sparkle', 'Pops when excited. Hates stale movie nights.', 'Popcorn pops because water inside each kernel turns to steam and bursts it open.'],
  ['keys', 'Keys McGee', 'music', 'common', 'square|#ffffff|#2b2b3a|happy|grin|none|arms|stripes|notes', 'Plays by ear. Hates sticky keys.', 'A standard piano has 88 keys.'],
  ['echo_bat', 'Echo Bat', 'music', 'rare', 'round|#6a4cbf|#ff8ad8|wink|fang|ears|wings|none|notes', 'Hears everything. Hates earmuffs.', 'Many bats find food in the dark by listening to the echoes of their own calls.'],
  ['bubblegum', 'Bubblegum Pop', 'candy', 'common', 'round|#ff7ac0|#ffc2e2|happy|o|none|arms|none|bubbles', 'Blows the biggest bubbles. Keeps away from hair.', 'Bubble gum that can blow big bubbles was invented in 1928.'],
  ['silent_sam', 'Silent Sam', 'space', 'rare', 'ghost|#2b2350|#9a6bff|sleepy|flat|antenna|none|stars|stars', 'Says nothing. Means a lot.', 'Sound can\'t travel through empty space, so space is totally silent.'],
  ['metronome', 'Metronome Mo', 'time', 'common', 'cone|#c9a86b|#3fbfae|round|flat|antenna|none|stripes|notes', 'Keeps the beat forever. Hates off-beat clapping.', 'A metronome ticks a steady beat to help musicians keep time.'],

  /* ---------- Candy ---------- */
  ['toasty_mallow', 'Toasty Mallow', 'candy', 'common', 'square|#fff6ea|#d9984a|sleepy|smile|none|arms|none|flame', 'Golden-brown and proud. Hates going too far.', 'The first marshmallows were made using the marsh mallow plant.'],
  ['soda_fizz', 'Soda Fizz', 'candy', 'common', 'tall|#9a4a2a|#ffe1c0|big|open|none|none|dots|bubbles', 'Bubbly all the time. Hates going flat.', 'Soda fizzes because of bubbles of a gas called carbon dioxide.'],
  ['fluff_floss', 'Fluff Floss', 'candy', 'rare', 'cloud|#ffb3e6|#b3d9ff|happy|smile|none|wings|none|sparkle', 'Melts in your mouth and your heart. Hates rain.', 'A dentist helped invent the cotton candy machine, back in 1897.'],
  ['choco_rock', 'Choco Rock', 'candy', 'common', 'square|#6b3a1f|#a8653a|round|grin|none|arms|bricks|none', 'Melts in the sun. Hates hot pockets.', 'Chocolate is made from cacao beans that grow in pods on trees.'],
  ['gummy_giant', 'Gummy Giant', 'candy', 'rare', 'bean|#7cff6a|#c9ffc0|big|tongue|ears|arms|none|sparkle', 'Stretchy and huggable. Hates being bitten.', 'Gummy candies are chewy thanks to gelatin or pectin.'],
  ['sour_zing', 'Sour Zing', 'candy', 'common', 'round|#d8ff3a|#fff9a8|wink|o|leaf|none|dots|zap', 'Makes everyone squint. Hates sweet talk.', 'Sour tastes come from acids, like the citric acid in lemons.'],
  ['galaxy_gumdrop', 'Galaxy Gumdrop', 'space', 'rare', 'pear|#7a4cff|#ff7ac0|sparkle|smile|none|none|stars|cosmic', 'Out-of-this-world sweet. Hates crumbs.', 'Astronauts often eat tortillas instead of bread, because bread crumbs can float into equipment.'],
  ['caramel_tock', 'Caramel Tock', 'time', 'common', 'round|#c98a3a|#ffd28a|happy|smile|clock|none|swirl|none', 'Takes its sweet time. Hates rushing.', 'Caramel is made by heating sugar until it turns brown.'],
  ['ginger_brick', 'Ginger Brick', 'candy', 'rare', 'square|#b8743a|#ffffff|round|smile|none|arms|zigzag|sparkle', 'Sweet home builder. Hates being dunked in milk.', 'People in Europe have been baking gingerbread for hundreds of years.'],

  /* ---------- Space ---------- */
  ['rocket_roo', 'Rocket Roo', 'space', 'rare', 'tall|#e8e8f0|#ff5a3a|big|grin|fin|none|stripes|flame', 'Blast-off ready. Hates slow countdowns.', 'Rockets fly up by pushing hot gas down very hard.'],
  ['moon_mo', 'Moon Mo', 'space', 'common', 'round|#d8d8e0|#9a9ab0|sleepy|smile|none|none|spots|glow', 'Shows a different face each night. Loves wolves\' songs.', 'The Moon moves about 3.8 cm (1.5 inches) farther away from Earth every year.'],
  ['astro_floof', 'Astro Floof', 'space', 'common', 'round|#ffffff|#4b3bbd|big|o|antenna|arms|none|stars', 'Always wears a helmet. Hates holding its breath.', 'Space has no air to breathe, so astronauts wear spacesuits.'],
  ['europa', 'Europa Pup', 'space', 'rare', 'round|#cfe8ff|#4b3bbd|big|tongue|ears|feet|cracks|cosmic', 'Hides an ocean inside. Hates thin ice.', 'Scientists think Jupiter\'s moon Europa has an ocean under its icy shell.'],
  ['planet_pip', 'Planet Pip', 'space', 'common', 'round|#e8a85a|#c96a3a|happy|smile|ring|none|stripes|stars', 'The biggest in the group. Proud of it.', 'Jupiter is the biggest planet in our solar system.'],
  ['asteroid', 'Asteroid Andy', 'space', 'common', 'blob|#7a7068|#a89f95|round|grin|none|none|spots|cosmic', 'Lumpy and lovable. Hates crash landings.', 'Most asteroids in our solar system orbit in a belt between Mars and Jupiter.'],
  ['ring_ring', 'Ring Ring', 'space', 'rare', 'round|#f0d9a0|#d8b870|sparkle|smile|ring|none|stripes|sparkle', 'Wears its rings everywhere. Thinks hula hoops are copycats.', 'Saturn\'s rings are made mostly of chunks of ice and rock.'],
  ['mars_mutt', 'Mars Mutt', 'space', 'common', 'round|#d4552e|#f08a5a|big|tongue|ears|feet|dots|cosmic', 'Rusty but trusty. Hates baths.', 'Mars looks red because its dust has iron oxide in it, which is rust.'],
  ['gulp_hole', 'Gulp Hole', 'space', 'epic', 'round|#0e0a1e|#6a3bff|sparkle|o|none|none|swirl|cosmic', 'Bottomless appetite. There are never leftovers.', 'A black hole\'s gravity is so strong that not even light can escape it.', 'Space + time, squeezed tight = a hungry hole in the sky.'],

  /* ---------- Time ---------- */
  ['candle_tick', 'Candle Tick', 'time', 'common', 'tall|#fff0d0|#3fbfae|sleepy|smile|flame|none|stripes|glow', 'Burns slow and steady. Hates birthday wishes (pff!).', 'Long ago, people told time with candles marked with lines.'],
  ['hourglass', 'Hourglass Hoot', 'time', 'rare', 'hourglass|#c9a86b|#f6dcae|big|beak|catears|none|dots|none', 'Watches the sand fall. Hates being flipped.', 'An hourglass measures time with sand falling through a tiny hole.'],
  ['fossil_fred', 'Fossil Fred', 'time', 'rare', 'blob|#d6c6a8|#a8946e|sleepy|teeth|none|feet|swirl|none', 'Old and rock solid. Ticklish around brushes.', 'Fossils are the remains or traces of living things, saved in rock for thousands to millions of years.'],
  ['season_swirl', 'Season Swirl', 'time', 'common', 'round|#ff9a3a|#7fd65a|wink|smile|leaf|none|zigzag|leaves', 'Changes outfits four times a year. Can\'t make up its mind.', 'Earth has seasons because it is tilted as it travels around the Sun.'],
  ['tock_tock', 'Tock Tock', 'time', 'common', 'square|#3fbfae|#e6d2a8|round|o|clock|arms|none|none', 'Tells time twice. Hates changing the clocks.', 'A leap year has 366 days. We add February 29 about every four years.'],
  ['dino_doodle', 'Dino Doodle', 'time', 'epic', 'bean|#5fbf6a|#c8f08a|big|teeth|spikes|feet|spots|none', 'Rawrs politely. Hates meteors.', 'Birds are living dinosaurs. They come from the same family tree.', 'Something old from the rocks + a hot little puppy.'],
  ['diamond', 'Diamond Dazzle', 'earth', 'epic', 'gem|#e9f8ff|#9fd8ff|sparkle|smile|crown|none|none|sparkle', 'Tough and shiny. Hates being called coal.', 'Most natural diamonds formed deep underground more than a billion years ago.', 'A little cub made of coal + a very, very long time.'],

  /* ---------- Legendary ---------- */
  ['thunder_dragon', 'Thunder Dragon', 'electric', 'legendary', 'bean|#3a4aff|#ffe14a|sparkle|grin|horns|wings|scales|zap', 'Roars like thunder, purrs like a kitten.', 'Lightning strikes somewhere on Earth many times every second.', 'A grumpy storm cloud + a mountain that goes BOOM.'],
  ['phoenix', 'Phoenix Flare', 'fire', 'legendary', 'drop|#ff4a1a|#ffd23f|sparkle|beak|crown|bird|none|flame', 'Always comes back stronger. Hates fire extinguishers.', 'Some pine cones only open and drop their seeds after a forest fire.', 'A cozy campfire friend + a little piece of the Sun.'],
  ['squiddle', 'Giant Squiddle', 'water', 'legendary', 'ghost|#e8456a|#ffb0c8|big|o|none|tentacles|spots|glow', 'Biggest eyes in the sea. Always wins staring contests.', 'Giant and colossal squids have the biggest eyes of any animal, about the size of a dinner plate.', 'Big waves + a glowing friend from the deep.'],
  ['cosmic_whale', 'Cosmic Whale', 'space', 'legendary', 'wide|#2a1f6a|#7a5cff|happy|smile|none|fins|stars|cosmic', 'Swims between galaxies. Hates black holes (scary drains).', 'Light from some faraway stars takes thousands of years to reach us.', 'A whale from the clouds + a twinkle in the night.'],
  ['chrono_tortoise', 'Chrono Tortoise', 'time', 'legendary', 'wide|#3fbfae|#8a6a3a|sleepy|smile|clock|feet|scales|sparkle', 'Slow, wise and never late. Hates hares.', 'Some giant tortoises live more than 150 years.', 'Something very old from the rocks + a double tick-tock.'],
  ['candycorn', 'Candycorn Unicorn', 'candy', 'legendary', 'bean|#ffffff|#ff8ad8|sparkle|smile|unihorn|feet|hearts|rainbow', 'Makes every day sparkle. Hates boring days.', 'The unicorn is the national animal of Scotland.', 'Colors after the rain + something fluffy and sweet.'],
  ['nebula', 'Nebula Nimbus', 'space', 'legendary', 'cloud|#ff6bd8|#4b3bbd|sparkle|o|none|none|stars|cosmic', 'Makes baby stars. Never wants bedtime stories to end.', 'Nebulas are giant clouds of gas and dust where new stars are born.', 'A twinkling star + the fluff hiding under your bed.'],
  ['yeti', 'Yeti Yawn', 'ice', 'legendary', 'tall|#f4fbff|#9fd8f0|sleepy|teeth|horns|arms|none|snow', 'A gentle giant. Hates loud alarm clocks.', 'Mountaintops stay snowy because the air gets colder the higher you go.', 'A slow river of ice + someone who climbs cliffs.'],

  /* ---------- SECRET (unusual recipes) ---------- */
  ['sauna_sloth', 'Sauna Sloth', 'water', 'secret', 'round|#9a8a72|#e8dcc4|sleepy|smile|tuft|arms|none|steam', 'Takes it sloooow. Hates hurrying.', 'Sloths move so slowly that tiny green algae can grow in their fur.', 'Some puffs need a twin. Mix one with ITSELF.'],
  ['moth_glow', 'Moth Glow', 'light', 'secret', 'round|#d8c8a0|#fff3a8|big|cat|antenna|wings|swirl|glow', 'Can\'t resist a lamp. Hates lights-out.', 'Moths are often drawn to bright lights at night.', 'Two fiery night flyers together...'],
  ['sky_castle', 'Sky Castle', 'air', 'secret', 'square|#f4f8ff|#ffd86b|happy|smile|crown|none|bricks|sparkle', 'Lives above the clouds. Hates beanstalks.', 'A big puffy cloud can weigh about as much as 100 elephants.', 'Two sky whales build a home together.'],
  ['mirror_moo', 'Mirror Moo', 'light', 'secret', 'round|#e8f0f8|#b8c8d8|sparkle|grin|horns|feet|none|sparkle', 'Copies your every move. Moo!', 'Many big telescopes use giant mirrors to collect light from faraway stars.', 'A see-through lizard gets a little more light.'],
  ['wormhole', 'Wormhole Worm', 'space', 'secret', 'tall|#6a3bff|#ff5ac8|three|smile|antenna|none|swirl|cosmic', 'Takes shortcuts everywhere. Hates the long way.', 'Wormholes are a real idea in physics, but no one has ever found one.', 'Two hungry holes in space meet.'],
  ['maestro', 'Maestro Mo', 'music', 'secret', 'pear|#2b2b3a|#ffffff|round|smile|tuft|arms|notes|notes', 'Conducts the whole lab. Hates off-key humming.', 'Mozart was already writing his own music when he was about five years old.', 'Double the piano, double the music.'],
  ['puddle_pete', 'Puddle Pete', 'water', 'secret', 'blob|#bfe8ff|#ffffff|wink|smile|none|none|dots|bubbles', 'Used to be a snowman. Not mad about it.', 'Water is the only common substance found naturally on Earth as a solid, a liquid and a gas.', 'A snowman meets a campfire bear. Uh oh.'],
  ['cluckasaurus', 'Cluckasaurus', 'time', 'secret', 'round|#ffffff|#ffb21a|big|beak|crown|bird|none|sparkle', 'Part dinosaur, part chicken, all cluck.', 'Chickens are distant relatives of dinosaurs like T. rex.', 'Give a dinosaur a LOT more time...'],
  ['loop_loop', 'Loop Loop', 'time', 'secret', 'round|#3fbfae|#9a6bff|three|o|clock|none|swirl|cosmic', 'Already lived this moment. Twice.', 'A day on Venus is longer than a year on Venus.', 'Tock Tock, times two.'],
  ['prime_goo', 'Prime Goo', 'light', 'secret', 'blob|#7cff6a|#ff8ad8|three|grin|crown|wings|stars|rainbow', 'Says it was the first monster ever mixed. Hates being last.', 'Everything around you is made of tiny particles called atoms.', 'The bird that rises from fire + a whale from the stars.'],

  /* =====================================================================
     MORE MONSTERS (53 new, 200 in total). Added at the END so the Book
     numbers (#1-#147) of monsters players already have do not change.
     ===================================================================== */

  /* ---------- More Fire ---------- */
  ['crispy_toast', 'Crispy Toast', 'fire', 'common', 'square|#e8a85a|#9a5a2a|happy|grin|none|arms|dots|steam', 'Pops up every morning. Hates soggy butter.', 'Bread turns brown when you toast it, because heat changes the sugars and proteins inside.'],
  ['humpty_camel', 'Humpty Camel', 'fire', 'common', 'wide|#d9a45a|#f3d49a|sleepy|cat|tuft|feet|none|flame', 'Crosses hot deserts without a fuss. Hates "Are we there yet?"', 'A camel\'s hump stores fat, not water.'],
  ['fire_ant', 'Fire Ant Fiona', 'fire', 'common', 'bean|#d8261a|#ff7a3d|dot|fang|antenna|arms|stripes|flame', 'Tiny but fierce. Hates picnic blankets on her hill.', 'Fire ants got their name from their painful, burning sting.'],
  ['dotty', 'Dotty Dalmatian', 'fire', 'common', 'bean|#ffffff|#3a3a44|big|tongue|ears|feet|spots|flame', 'Rides with the fire crew. Hates sitting still for photos.', 'Dalmatian puppies are born pure white. Their spots show up as they grow.'],
  ['anvil_andy', 'Anvil Andy', 'fire', 'common', 'square|#4a4a55|#ff7a2a|round|teeth|none|arms|cracks|flame', 'Strikes while the iron is hot. Hates bendy spoons.', 'Blacksmiths heat metal until it glows, so it is soft enough to bend and shape.'],
  ['ember_panda', 'Ember Panda', 'fire', 'rare', 'round|#c8501e|#fff0e0|happy|smile|ears|tail|stripes|flame', 'Cozy and cuddly. Hates being called a raccoon.', 'Red pandas wrap their fluffy tails around themselves like a blanket to stay warm.'],
  ['fizzbang', 'Fizzbang', 'fire', 'rare', 'star|#ff3d7a|#ffe14a|sparkle|open|flame|none|stars|rainbow', 'Lights up every party. Hates rainy holidays.', 'Fireworks get their bright colors from different metals mixed inside them.'],
  ['komodo_blaze', 'Komodo Blaze', 'fire', 'epic', 'wide|#6b7a3a|#ff6b3d|round|tongue|spikes|feet|scales|flame', 'Flicks his tongue to say hi. Hates chilly mornings.', 'Komodo dragons are the biggest lizards on Earth.', 'A see-through lizard + a mountain that goes BOOM.'],

  /* ---------- More Electric ---------- */
  ['bolt_catcher', 'Bolt Catcher', 'electric', 'common', 'tall|#b8c0cc|#ffe14a|round|grin|antenna|arms|stripes|zap', 'Catches lightning so you don\'t have to. Hates being bent.', 'Benjamin Franklin invented the lightning rod to keep buildings safe from lightning.'],
  ['wheelie', 'Wheelie Hamster', 'electric', 'common', 'round|#f0b46a|#fff0d8|big|cat|ears|feet|none|zap', 'Runs all night to power the lab. Hates empty seed bowls.', 'Hamsters carry food in stretchy pouches inside their cheeks.'],
  ['zappy_ray', 'Zappy Ray', 'electric', 'common', 'wide|#4a6fa8|#ffe14a|happy|smile|none|fins|dots|zap', 'Flat out friendly. Hates being stepped on.', 'Some rays can make electric shocks to stun their food.'],
  ['neon_newt', 'Neon Newt', 'electric', 'rare', 'bean|#ff4a2a|#ffa04a|sparkle|smile|none|feet|swirl|glow', 'Glows like a shop sign. Hates the "Closed" sign.', 'Neon gas glows bright orange-red when electricity runs through it.'],
  ['platy_zap', 'Platy Zap', 'electric', 'rare', 'bean|#8a5a3a|#ffe14a|round|beak|none|tail|none|zap', 'Part duck, part beaver, all charm. Hates being called weird.', 'A platypus can sense the tiny electric signals made by animals hiding in the mud.'],
  ['rover_bot', 'Rover Bot', 'electric', 'rare', 'square|#c8ccd4|#d4552e|one|flat|antenna|feet|dots|zap', 'Explores everything, very slowly. Hates dust storms.', 'Robot rovers have driven around on Mars and sent pictures back to Earth.'],
  ['coil_crackle', 'Coil Crackle', 'electric', 'epic', 'cone|#8a8f9a|#7cd0ff|sparkle|grin|bolt|none|zigzag|zap', 'Crackles with excitement. Please look, don\'t touch.', 'A Tesla coil can make giant, crackling sparks that jump through the air.', 'A lightning catcher + a grumpy storm cloud.'],

  /* ---------- More Ice ---------- */
  ['frost_fox', 'Frost Fox', 'ice', 'common', 'bean|#f4f8fc|#b8c8d8|happy|cat|catears|tail|none|snow', 'Changes coats with the seasons. Hates muddy snow.', 'Many arctic foxes have white fur in winter and brown or gray fur in summer.'],
  ['igloo_lou', 'Igloo Lou', 'ice', 'common', 'round|#eef8ff|#a8d0e8|dot|o|none|none|bricks|snow', 'Cozy inside, frosty outside. Hates sunny spells.', 'An igloo can be much warmer inside than outside, because snow traps heat.'],
  ['frost_fern', 'Frost Fern', 'ice', 'common', 'square|#dff4ff|#9fd8f0|sleepy|o|leaf|none|swirl|snow', 'Draws ferns on windows. Hates warm breath.', 'Frost forms when water vapor in the air turns straight into ice, skipping the liquid step.'],
  ['snowy_hoot', 'Snowy Hoot', 'ice', 'common', 'round|#ffffff|#e0e6ee|big|beak|catears|bird|dots|snow', 'Fluffed up and ready for winter. Hates cold toes.', 'Snowy owls have feathers on their feet that keep their toes warm.'],
  ['antler_annie', 'Antler Annie', 'ice', 'rare', 'tall|#8a6a4a|#e8dcc4|round|smile|horns|feet|none|snow|#d9b27c', 'Pulls her weight in every snowstorm. Hates thin ice.', 'Reindeer are the only deer where both males and females grow antlers.'],
  ['narwhal', 'Narwhal Nova', 'ice', 'epic', 'wide|#8fa8c0|#dfe8f0|happy|smile|unihorn|fins|spots|snow', 'The unicorn of the sea. Hates being asked for wishes.', 'A narwhal\'s long tusk is really a tooth that grows out through its upper lip.', 'A singing white whale + a deer with antlers.'],

  /* ---------- More Air ---------- */
  ['hummy_bird', 'Hummy Bird', 'air', 'common', 'drop|#3fd0a0|#ff5a9a|big|beak|none|bird|none|sparkle', 'Zips backward just for fun. Hates empty flowers.', 'Hummingbirds can hover in one spot and even fly backward.'],
  ['sky_squirrel', 'Sky Squirrel', 'air', 'common', 'bean|#a88a6a|#e8d6bd|big|teeth|ears|wings|none|none', 'Leaps first, plans later. Hates squirrel-proof feeders.', 'Flying squirrels can\'t really fly. They glide using flaps of skin between their legs.'],
  ['balloon_bob', 'Balloon Bob', 'air', 'common', 'round|#ff6b5a|#ffd23f|happy|o|none|none|stripes|flame', 'Rises above every problem. Hates pins.', 'Hot air balloons float because hot air is lighter than the cooler air around it.'],
  ['flutterby', 'Flutterby', 'air', 'common', 'bean|#ff9a3a|#2b2b3a|happy|smile|antenna|wings|dots|sparkle', 'Was a hungry caterpillar once. Hates butterfly nets.', 'Butterflies taste their food with their feet.'],
  ['tern_tripper', 'Tern Tripper', 'air', 'rare', 'drop|#ffffff|#c8ccd4|round|beak|tuft|bird|none|none', 'Always on a trip. Hates staying home.', 'Arctic terns fly from the Arctic to the Antarctic and back again every year.'],
  ['biplane_bea', 'Biplane Bea', 'air', 'rare', 'wide|#e8453a|#ffe0a0|shades|grin|none|wings|stripes|steam', 'Loves loop-the-loops. Hates "Please return to your seat."', 'The Wright brothers made the first powered airplane flight in 1903.'],

  /* ---------- More Music ---------- */
  ['buzzy_kazoo', 'Buzzy Kazoo', 'music', 'common', 'tall|#ffd23f|#ff7ac0|happy|o|none|arms|stripes|notes', 'Buzzes along to every song. Hates whistling.', 'You play a kazoo by humming into it, not by blowing.'],
  ['chirpy_cricket', 'Chirpy Cricket', 'music', 'common', 'bean|#5a8a2a|#c8e06a|big|smile|antenna|feet|stripes|notes', 'Sings all night long. Hates being told to hush.', 'Crickets chirp by rubbing their wings together.'],
  ['beluga_belle', 'Beluga Belle', 'music', 'rare', 'round|#f4f8fc|#c8d8e8|happy|smile|none|fins|none|notes', 'Sings in the icy sea. Hates foghorns.', 'Beluga whales make so many sounds that they are nicknamed "sea canaries".'],
  ['mocky_bird', 'Mocky Bird', 'music', 'rare', 'pear|#8a8f9a|#e8e8ee|wink|beak|tuft|bird|none|notes', 'Copies every song it hears. Hates being asked for an original.', 'Mockingbirds can copy the songs of many other birds, and even other sounds.'],

  /* ---------- More Light ---------- */
  ['glow_stix', 'Glow Stix', 'light', 'common', 'tall|#7cff6a|#3fffbf|happy|grin|none|none|none|glow', 'Brightens up every campout. Hates daylight.', 'Glow sticks shine when two chemicals inside them mix together.'],
  ['angler_glo', 'Angler Glo', 'light', 'rare', 'blob|#3a3a5a|#7a6aa8|big|teeth|antenna|fins|dots|glow', 'Brings her own night-light. Hates sunny beaches.', 'Deep-sea anglerfish use a glowing lure on their heads to attract food.'],
  ['peacock_prism', 'Peacock Prism', 'light', 'epic', 'pear|#1f6fbf|#2fbf8a|sparkle|beak|crown|bird|scales|rainbow', 'Shows off every chance he gets. Hates plain clothes.', 'Only male peafowl, called peacocks, grow the giant, shimmering tail feathers.', 'A rainbow-making pixie + a friend who looks up at the sky.'],

  /* ---------- More Water ---------- */
  ['seahorse_sal', 'Seahorse Sal', 'water', 'common', 'tall|#ffb03a|#ffe08a|round|o|fin|none|stripes|bubbles', 'Swims standing up. Hates strong currents.', 'Seahorse dads carry the eggs in a pouch until the babies hatch.'],
  ['puffy_puffer', 'Puffy Puffer', 'water', 'common', 'round|#f0d060|#ffffff|big|o|spikes|fins|spots|bubbles', 'Puffs up when surprised. Hates surprise parties.', 'Pufferfish can puff up into a big ball by gulping lots of water.'],
  ['dolphin_dash', 'Dolphin Dash', 'water', 'rare', 'bean|#6fa8d8|#d8ecf8|happy|grin|fin|fins|none|bubbles', 'Never fully asleep. Hates boring games of tag.', 'Dolphins can rest one half of their brain at a time, so they can keep swimming.'],

  /* ---------- More Earth ---------- */
  ['armadillo_al', 'Armadillo Al', 'earth', 'common', 'round|#b8a088|#8a7058|sleepy|smile|ears|feet|scales|none', 'Rolls up when shy. Hates bowling night.', 'Three-banded armadillos can roll themselves into a tight ball for safety.'],
  ['geode_jo', 'Geode Jo', 'earth', 'rare', 'blob|#8c7a6a|#c86aff|sparkle|o|none|none|cracks|sparkle', 'Plain outside, dazzling inside. Hates being judged by covers.', 'Geodes look like plain rocks outside, but many are full of crystals inside.'],
  ['rhino_rumble', 'Rhino Rumble', 'earth', 'epic', 'wide|#7a7a86|#a8a8b4|round|flat|unihorn|feet|cracks|none', 'Charges in for hugs. Hates being called a unicorn.', 'A rhino\'s horn is made of keratin, the same stuff as your fingernails.', 'A hippo at the mud spa + a horned cliff climber.'],

  /* ---------- More Plant ---------- */
  ['koala_kip', 'Koala Kip', 'plant', 'common', 'round|#a8a8b0|#d8d8e0|sleepy|smile|ears|arms|none|leaves', 'Naps in trees all day. Hates being called a bear.', 'Koalas eat eucalyptus leaves and sleep for most of the day.'],
  ['panda_munch', 'Panda Munch', 'plant', 'rare', 'round|#ffffff|#2b2b36|round|smile|ears|arms|spots|leaves', 'Munches from breakfast to bedtime. Hates sharing bamboo.', 'Giant pandas spend most of their day eating bamboo.'],
  ['redwood_rex', 'Redwood Rex', 'plant', 'epic', 'cone|#a0502e|#2f8a4a|sleepy|smile|crown|arms|stripes|leaves', 'Chats with the clouds. Hates short jokes.', 'Coast redwoods are the tallest trees in the world.', 'A wise old oak + a whale floating in the sky.'],

  /* ---------- More Candy ---------- */
  ['maple_drizzle', 'Maple Drizzle', 'candy', 'common', 'drop|#c8761e|#ffb84a|happy|tongue|sprout|none|none|leaves', 'Sticks with friends. Hates dry pancakes.', 'Maple syrup is made by boiling down the sap of maple trees.'],
  ['vanilla_bloom', 'Vanilla Bloom', 'candy', 'rare', 'pear|#fff3d8|#e8d0a0|happy|smile|flower|arms|dots|sparkle', 'Plain? Never. Hates being called boring.', 'Vanilla comes from the seed pods of an orchid flower.'],

  /* ---------- More Space ---------- */
  ['meteor_mite', 'Meteor Mite', 'space', 'common', 'drop|#8a7a6a|#ff7a2a|wink|open|flame|none|cracks|flame', 'Always makes a big entrance. Hates being wished on.', 'Shooting stars are not stars. They are bits of space rock burning up in our air.'],
  ['side_spinner', 'Side Spinner', 'space', 'rare', 'round|#8fe0e8|#4fb0c8|happy|o|ring|none|swirl|cosmic', 'Rolls through life tipped over. Hates "Sit up straight!"', 'Uranus spins on its side, like a ball rolling around the Sun.'],

  /* ---------- More Time ---------- */
  ['groundhog_gus', 'Groundhog Gus', 'time', 'common', 'bean|#8a6a4a|#c8a880|sleepy|teeth|ears|arms|none|snow', 'Wakes up in February to check the weather. Hates his shadow.', 'Groundhogs sleep through the winter in their burrows. This is called hibernation.'],
  ['pyramido', 'Pyramido', 'time', 'epic', 'cone|#e8c87a|#c9a86b|one|flat|none|none|bricks|glow', 'Has worn the same pointy hat for ages. Hates sandstorms.', 'The Great Pyramid of Giza in Egypt is more than 4,500 years old.', 'Sand that tells time + a golem made of bricks.'],

  /* ---------- More Legendary ---------- */
  ['gale_griffin', 'Gale Griffin', 'air', 'legendary', 'bean|#d8a84a|#a9d8ff|sparkle|beak|crown|wings|swirl|rainbow', 'Rides the jet stream. Hates being grounded.', 'Jet streams are fast rivers of wind high in the sky. Planes flying with them get there sooner.', 'A spinning twister + a bird that flies pole to pole.'],
  ['octo_orchestra', 'Octo Orchestra', 'music', 'legendary', 'blob|#8a5cff|#ff8ad8|sparkle|smile|crown|tentacles|notes|notes', 'Plays eight instruments at once. Never needs a band.', 'An octopus has three hearts and blue blood.', 'A singing whale + a jelly that glows in the deep.'],

  /* ---------- More SECRET (unusual recipes) ---------- */
  ['glitch_bug', 'Glitch Bug', 'electric', 'secret', 'bean|#2b2b3a|#7cff6a|three|grin|antenna|wings|zigzag|zap', 'Hides inside computers. Hates bug spray and updates.', 'In 1947, workers found a real moth stuck inside a computer and taped it into their logbook.', 'A moth that loves lamps + a robot that rolls on Mars.'],
  ['lemon_lemur', 'Lemon Lemur', 'candy', 'secret', 'round|#fff04a|#2b2b36|big|o|ears|tail|stripes|zap', 'Puckers up for every photo. Hates sugar-free days.', 'Lemurs come from Madagascar, a big island off the coast of Africa.', 'Something super sour, mixed with ITSELF.']
];

/* Build MM.MONSTERS (by id) and MM.MONSTER_LIST (in book order). */
MM.MONSTERS = {};
MM.MONSTER_LIST = [];
(function buildMonsters() {
  var LOOK_KEYS = ['body', 'c1', 'c2', 'eyes', 'mouth', 'top', 'side', 'pattern', 'aura', 'c3'];
  MONSTER_DATA.forEach(function (row, i) {
    var parts = row[4].split('|');
    var look = {};
    LOOK_KEYS.forEach(function (k, j) { look[k] = parts[j] || null; });
    var m = {
      id: row[0], name: row[1], element: row[2], rarity: row[3],
      look: look, lookString: row[4], personality: row[5],
      fact: 'Real fact: ' + row[6], riddle: row[7] || null,
      num: i + 1, starter: MM.ELEMENTS[row[0]] ? true : false
    };
    MM.MONSTERS[m.id] = m;
    MM.MONSTER_LIST.push(m);
  });
})();

/* Starter monster id for each element is the same as the element id. */
MM.starterFor = function (el) { return MM.MONSTERS[el]; };
