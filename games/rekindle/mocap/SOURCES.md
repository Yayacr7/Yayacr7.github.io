# Where the motion comes from

`MICAH.glb`, `NADIA.glb`, `CRANE.glb`: the same 59 moves on three bodies, one clip for each move. A move that travels also has a `_rm` clip that keeps its root motion; the plain clip stays in place, because the game moves the body. `clips.json` holds lengths, sources, stride lengths and the moment a blow lands.

Everything here is made by `tools/mocap.py` with Blender 5.3.1. Everyone else in the game (Hamid, Posy, Theo, the crowd) borrows Micah's library: `src/motion.js` reads it as shares of body height, so it fits anybody.

## Packs that are in the game

| Pack | Licence, as read in its own files | From |
|---|---|---|
| Quaternius, Universal Animation Library (standard) | CC0 1.0 | github.com/J-Ponzo/gltf-universal-animation-library |
| Quaternius, Universal Animation Library 2 | CC0 1.0 (License.txt in the mirror; the author's own site could not be opened from here to compare) | github.com/tilakpatell/tilakverse-assets |
| Kay Lousberg, KayKit Character Animations 1.1 | CC0 1.0 | github.com/GeorgeQLe/assets-kaykit-3d-characters |
| CMU Graphics Lab Motion Capture Database, BVH conversion by Bruce Hahne (2010) | "free for use in research and commercial projects worldwide" | github.com/una-dinosauria/cmu-mocap |

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

Only the CMU clips are certainly recordings of real people. Quaternius and KayKit are ready-made animation packs; their files do not say how each clip was made.

## Not used, on purpose

LAFAN1 (Ubisoft, no commercial use, no changes), the Bandai Namco Research Motion Dataset (no commercial use), SFU (research only), 100STYLE (licence not checked) and the Ready Player Me library (only for their avatars). None of them was downloaded. `tests/motion-test.mjs` fails if a clip names any other source than the four above or our own.

## Drawn by hand, not recorded

The five idles, the flying jump (`fly`) and its landing (`fly_land`) are Yahya's signature moves, written as key poses from Yahya's description. The ten flight clips (`fly_leap` off a run, `fly_takeoff` straight up, `fly_forward` the signature pose in a burst, `fly_cruise` arms swept back, `fly_bank_l`, `fly_bank_r`, `fly_dive`, `fly_brake`, `fly_hover`, `fly_settle` coming down into a run) are key poses drawn from Yahya's written brief. The Unreal showcase named in that brief was not opened, and nothing was copied from it. No free recording of a person flying was found. The small sway under the idles is taken from CMU 140_07. In flight the game adds a drawn layer on top: a slow bob, a tip toward where he is going, a roll into the turn with the head leading it. From Quaternius 2 come the flip off a wall (`air_flip`), falling when the energy is gone (`air_fall`) and hitting the ground after it (`air_impact`).

## The clips

| Clip | Seconds | Source | Played in the game |
|---|---|---|---|
| `walk` + `walk_rm` | 1.10 | CMU mocap 07_01 | yes |
| `jog` + `jog_rm` | 0.83 | CMU mocap 16_35 | yes |
| `run` + `run_rm` | 0.77 | CMU mocap 09_01 | yes |
| `sprint` + `sprint_rm` | 0.67 | Quaternius Universal Animation Library: Sprint_Loop | yes |
| `crouch_walk` + `crouch_walk_rm` | 2.00 | Quaternius Universal Animation Library: Crouch_Fwd_Loop | yes |
| `stop` + `stop_rm` | 0.97 | CMU mocap 16_08 | yes |
| `run_jump` + `run_jump_rm` | 0.90 | CMU mocap 127_25 | yes |
| `jump_start` | 1.33 | Quaternius Universal Animation Library: Jump_Start | library only |
| `jump_land` | 1.23 | Quaternius Universal Animation Library: Jump_Land | yes |
| `roll` | 1.43 | Quaternius Universal Animation Library: Roll | yes |
| `hit_chest` | 0.33 | Quaternius Universal Animation Library: Hit_Chest | yes |
| `hit_head` | 0.40 | Quaternius Universal Animation Library: Hit_Head | yes |
| `fall` | 2.37 | Quaternius Universal Animation Library: Death01 | yes |
| `jump_loop` | 2.50 | Quaternius Universal Animation Library: Jump_Loop | yes |
| `crouch` | 2.90 | Quaternius Universal Animation Library: Crouch_Idle_Loop | yes |
| `talk` | 2.90 | Quaternius Universal Animation Library: Idle_Talking_Loop | library only |
| `sit_talk` | 2.90 | Quaternius Universal Animation Library: Sitting_Talking_Loop | library only |
| `kneel_work` | 5.17 | Quaternius Universal Animation Library: Fixing_Kneeling | yes (cutscenes) |
| `air_hang` | 2.00 | Quaternius Universal Animation Library 2: LiftAir_Idle_Loop | library only |
| `air_fall` | 1.30 | Quaternius Universal Animation Library 2: LiftAir_Fall_Air_Loop | yes |
| `wall_run_l` | 0.73 | Quaternius Universal Animation Library 2: WallRun_L_Loop | yes |
| `wall_run_r` | 0.73 | Quaternius Universal Animation Library 2: WallRun_R_Loop | yes |
| `air_impact` | 0.67 | Quaternius Universal Animation Library 2: LiftAir_Fall_Impact | yes |
| `air_start` | 0.97 | Quaternius Universal Animation Library 2: NinjaJump_Start | library only |
| `air_land` | 1.27 | Quaternius Universal Animation Library 2: NinjaJump_Land | library only |
| `air_double` | 0.90 | Quaternius Universal Animation Library 2: DoubleJump | library only |
| `get_up` | 1.53 | Quaternius Universal Animation Library 2: LayToIdle | yes |
| `air_flip` | 1.20 | Quaternius Universal Animation Library 2: JogToFlip | yes |
| `vault` | 0.73 | Quaternius Universal Animation Library 2: SafetyVault | yes |
| `prone_swim` | 1.33 | Quaternius Universal Animation Library: Swim_Fwd_Loop | library only |
| `jab` | 0.83 | Quaternius Universal Animation Library: Punch_Jab | yes |
| `cross` | 1.00 | Quaternius Universal Animation Library: Punch_Cross | yes |
| `kick` | 1.27 | CMU mocap 135_04 | yes |
| `dodge_back` + `dodge_back_rm` | 0.40 | KayKit Character Animations 1.1: Dodge_Backward | yes |
| `dodge_fwd` + `dodge_fwd_rm` | 0.40 | KayKit Character Animations 1.1: Dodge_Forward | yes |
| `dodge_left` + `dodge_left_rm` | 0.40 | KayKit Character Animations 1.1: Dodge_Left | yes |
| `dodge_right` + `dodge_right_rm` | 0.40 | KayKit Character Animations 1.1: Dodge_Right | yes |
| `swing` | 1.17 | KayKit Character Animations 1.1: Melee_Unarmed_Attack_Punch_A | yes |
| `guard` | 1.80 | CMU mocap 13_17 | yes |
| `wait_a` | 7.00 | CMU mocap 140_07 | yes |
| `wait_b` | 7.00 | CMU mocap 137_28 | yes |
| `wait_c` | 6.33 | CMU mocap 141_20 | yes |
| `idle_alert` | 6.40 | Yahya's signature move, keyframed for Rekindle, not motion capture | yes |
| `idle_loose` | 7.40 | Yahya's signature move, keyframed for Rekindle, not motion capture | yes |
| `idle_pocket` | 7.20 | Yahya's signature move, keyframed for Rekindle, not motion capture | yes |
| `idle_crossed` | 6.80 | Yahya's signature move, keyframed for Rekindle, not motion capture | yes |
| `idle_hips` | 6.80 | Yahya's signature move, keyframed for Rekindle, not motion capture | yes |
| `fly` | 1.10 | Yahya's signature move, keyframed for Rekindle, not motion capture | yes |
| `fly_hover` | 3.20 | Procedural keyframes for flight, not motion capture | yes |
| `fly_forward` | 1.60 | Procedural keyframes for flight, not motion capture | yes |
| `fly_cruise` | 1.40 | Procedural keyframes for flight, not motion capture | yes |
| `fly_bank_l` | 1.20 | Procedural keyframes for flight, not motion capture | yes |
| `fly_bank_r` | 1.20 | Procedural keyframes for flight, not motion capture | yes |
| `fly_dive` | 0.40 | Procedural keyframes for flight, not motion capture | yes |
| `fly_brake` | 1.00 | Procedural keyframes for flight, not motion capture | yes |
| `fly_takeoff` | 1.10 | Procedural keyframes for flight, not motion capture | yes |
| `fly_leap` | 0.80 | Procedural keyframes for flight, not motion capture | yes |
| `fly_settle` | 0.80 | Procedural keyframes for flight, not motion capture | yes |
| `fly_land` | 1.50 | Yahya's signature move, keyframed for Rekindle, not motion capture | yes |

## Making it again

Put the packs in a folder as `q/` (the .gltf and .bin), `u/UAL2.glb`, `k/Rig_Medium_*.glb` and `c/*.bvh`, then: `python -I tools/mocap.py that/folder`, with a Python that has `bpy` 5.3.1. The bone names of every pack are at the top of the script.
