# Game Brief: Skyline Courier

## In your words
"https://youtube.com/shorts/iFMGT48582g Is it possible for you to make me a replica of that using the stuff I sent you from earlier"
"configure it for the website, for the replica, and so you can make the replica better"
"Now show me the replica." · "Just watch the link."
(The Short, "Claude Opus 5.5 Just Built This" by Understanding AI HQ, shows a 3D Spider-Man swinging on webs through a New York-like city with billboards, traffic and a third-person camera. Read from its title and preview images; the video itself was not watched.)

**Pitch:** Swing through a daytime New York-style city on a wrist grapple-cable and race parcels to rooftop drop pads before the clock runs out.

**Genre:** 3D swinging / traversal racer *(inferred (strong))*

**Controls:** WASD or arrows to run and steer, Space to jump, hold Shift or left mouse (or the Swing button on touch) to fire the cable and swing, let go to fling; mouse drag or the right stick area turns the camera. *(provisional)*

**Question:** Is swinging between towers with momentum fun enough to replay a timed route? *(provisional)*

**Hooks:** The cable hooks onto any real building face ahead of you; letting go at the bottom of a swing flings you faster, so a good chain of swings never touches the street. *(provisional)*

**Intent:** payoff builds *(provisional: speed grows with a clean chain)*

## Look and references
- Look (changed Dec 8, 2026, Yaya: "make it look like the video... fix the New York"): a realistic daytime New York-style island: hazy blue sky, long Manhattan-style grid (wide avenues, narrow streets), brick walk-ups with fire escapes and water towers, limestone and glass towers with setbacks, shops with awnings, a square lined with stacked giant screens (made-up ads), trees, yellow cabs, buses, crowds, a park, a river with a generic suspension bridge and far shores; real-time shadows and sky reflections. Courier hero stays teal and orange with a backpack and a glowing cable; every figure and texture drawn in code.
- References: the Short (a city swing seen from behind, billboards, traffic far below); swing feel values from the genre (pendulum, release boost). Not copied: no Spider-Man, no webs, no Marvel names or costumes; the city is New York-style but no real landmark, building or brand is copied.
- View: 3D · Camera: third person behind and above the hero, pulls back with speed.

## First minute
You stand on a rooftop on a clear afternoon. A sign says hold Shift to swing. You run off the edge, hold Shift, the cable snaps to a tower ahead and you swing low over the traffic; you let go and fly up. A glowing ring on a far roof is your first drop: the arrow points to it. Hitting it starts the clock for the route.

## Challenge
From drop 2 the pads sit farther apart and higher, some across wide avenues with few tall towers, so a lazy swing drops you to the street and running costs seconds. The clock gives a par time per drop; run out and the delivery fails. Later drops need chaining three or more swings.

## Core loop
- Find the next drop pad (arrow and distance)
- Chain swings and releases to keep speed and height
- Touch the pad: time bonus, next pad lights up

## Goal & fail state
- Deliver all 8 parcels; results show total time, best chain and a medal against par times saved on the device.
- The clock hits zero: delivery failed, restart the route.

## Features
- [x] Grapple swing with pendulum physics, release fling, jump and run
- [x] Generated city: towers, streets, billboards, moving traffic
- [x] Third-person camera that follows speed
- [x] 8-drop timed route with arrow, timer, chain counter
- [x] Start, pause, fail and results screens; best times saved
- [x] Touch controls for phones and tablets

## Out of scope
- Combat, enemies, story, missions besides the route *(later)*
- Wall running and tricks *(later)*
- Sound *(later)*

## Keep
-

## Avoid
- Anything Spider-Man or Marvel: name, suit, webs, logos. Real New York landmarks, buildings or brands (the city is New York-style, not a copy).

## Build order
1. Swing + run in the city with the route, timer and screens.
2. Touch controls and the tweak panel.
