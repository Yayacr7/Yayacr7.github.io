# REKINDLE - Story Mode, chapter one: "Nobody"
#
# Edit this file, then run:  python3 Tools/Story/compile_story.py
#
#   == ID | TITLE | set | look | sky     look = how strong the drawn style is, 0 to 1. sky: leave out, or dusk
#   @ NAME mark pose                     where somebody starts
#   [SIZE NAMES lens f-stop side move]   a camera shot. Lines under it belong to it
#   [GLIDE path lens f-stop side move]   a shot of things, not people, along a path in Tools/Story/world.py
#   [POV path lens f-stop side move]     the same, but through Micah's eyes
#   NAME (feeling): words
#   {ACT NAME clip seconds}              a move from the motion library (mocap/clips.json) plays on that person
#   {WEAR MICAH hero}                    he is in the suit from here on. {SLAM} breaks the ground under Micah
#   {COMMAND ...}                        a beat, a move or a piece of motion art
#
# The running order never repeats a feeling:
#   S0 alone   S1 talk   N1 alone, one take   S2 talk   N2 alone, a montage   S3 alone, then she walks in (one take, cuts start with the talk)
#   S4 talk    S5 alone, then a voice   S6 talk   N3 alone, in the air   S7 talk   S8 the city, then all of them
#
# Sizes: EXTREME CLOSE MEDIUM OVER TWO WIDE LOW HIGH.  Sides: L or R.  Moves: hold push pull drift orbit rise whip hand even

character MICAH | Micah Dunn | 1.83 | #7fd3ff | 41. Building super. Six years ago he was Keepsake, and six years ago he died.
character POSY | Posy Abrams | 1.58 | #ffd27a | 78. Fourth floor, fifty-one years. Lives beside an oxygen machine and an old radio.
character NADIA | Nadia Okafor | 1.72 | #ff9d6b | 39. Emergency dispatcher. She was the voice in his ear. She gave the eulogy.
character CRANE | Ansel Crane | 1.88 | #ff4d4d | 52. The Hunter. He built the sensors that used to find people for Keepsake to save.
character THEO | Theo Lindqvist | 1.42 | #b6f07a | 11. Films everything.
character HAMID | Hamid Rahal | 1.70 | #e0b0ff | 60. Coffee cart, same corner, twenty years.

== S0 | THINGS I KEPT | micah_flat | 0.08 | dusk
@ MICAH micah_sink stand
# One slow, unbroken look at his life before we see his face.
[GLIDE life 35 f2.8 L even]
{SFX tape_play}
{BEAT 2.3}
NADIA (on an old tape): My name is Nadia. For nine years I was the voice in his ear.
{BEAT 0.9}
NADIA (on an old tape): He never once asked who he was saving. He asked if they had somebody to call.
{BEAT 0.8}
NADIA (on an old tape): People want to know what he was like. He was late. He was always, always late.
{BEAT 0.7}
NADIA (on an old tape): So I would like to ask you all to do one thing for him.
{BEAT 0.3}
[GLIDE tape 75 f2.0 L push]
{SFX tape_stop}
{BEAT 0.9}
[CLOSE MICAH 75 f1.8 L push]
{BEAT 1.0}
MICAH (to himself): Not tonight, Nads.
POSY (through the heating pipe): Mike! The radio's quit again!
MICAH (calling up): Ten minutes, Posy!
[GLIDE lens 75 f2.0 R push]
{SFX lens_wake}
{BEAT 1.5}
[EXTREME MICAH 100 f1.8 L hold]
MICAH (stunned): No. You've been dead as long as I have.
# Now everything is fast.
[GLIDE grab_lens 35 f2.8 L whip]
{MOVE MICAH micah_desk 0.7}
{SFX grab}
{BEAT 0.4}
[GLIDE grab_fuse 50 f2.8 R whip]
{SFX jar}
{BEAT 0.4}
[LOW MICAH 24 f2.8 R whip]
{WORD 2,191 DAYS | stamp}
{BEAT 1.0}
[POV breaker 24 f5.6 L hand]
{HUD 14.2 | KEEPSAKE LENS | WAKING AFTER 2,191 DAYS}
{BEAT 2.3}
{TAG breaker | BREAKER PANEL | FITTED 1961. RUNNING HOT}
{BEAT 1.0}
MICAH (reading): Too hot. Everything's pulling too hard.
[POV ceiling 24 f5.6 R hand]
{TAG posy | POSY, ONE FLOOR UP | OXYGEN MACHINE: STEADY}
{BEAT 1.6}
[POV window 19 f5.6 R hand]
{SFX lens_lock}
{TAG south_grid | SOUTH GRID | 104 PERCENT}
{BEAT 0.7}
{TAG glass_tower | GLASS TOWER | 107 PERCENT}
{BEAT 0.4}
MICAH (low): That's no heatwave. Somebody's leaning on the whole city.
{BEAT 0.6}
[EXTREME MICAH 100 f1.8 R push]
{SFX lens_off}
{BEAT 0.9}
MICAH (deciding): Not my job. I fix radios.
{SPLIT MICAH | CRANE | 2.4}
[GLIDE dark_lens 50 f2.8 L pull]
{TITLE 0 | REKINDLE | Tuesday, 8:24 PM}
{BEAT 1.9}
{WIPE ink}

== S1 | LIGHTS OUT | posy_flat | 0.10
@ MICAH posy_table kneel
@ POSY posy_chair sit
[WIDE MICAH,POSY 28 f4 L drift]
{TITLE 1 | LIGHTS OUT | Tuesday, 9:41 PM}
POSY (dry): You've been fixing that radio since Easter.
MICAH (easy): It's a stubborn radio.
[CLOSE POSY 75 f1.8 R push]
POSY (amused): It's a two-dollar fuse, Mike. You come up here for the soup.
[CLOSE MICAH 75 f1.8 L hold]
MICAH (caught): ...It's good soup.
{BEAT 0.6}
[MEDIUM MICAH 50 f2.0 L push]
MICAH (quiet): There. Try it now.
{BLACKOUT}
{SFX power_down}
{BEAT 1.4}
[TWO MICAH,POSY 35 f2.0 L hold]
POSY (flat): You broke the whole building.
MICAH (listening): No. Listen. No trains. No fans. That's not the building.
[WIDE MICAH 24 f2.8 R push]
{MOVE MICAH posy_window 1.6}
{POSE MICAH stand}
MICAH (low): That's everybody.
[EXTREME POSY 100 f2.0 R hold]
{SFX oxygen_alarm}
{WORD BEEP | pulse}
{BEAT 1.6}
[CLOSE MICAH 75 f1.8 R push]
MICAH (careful): Posy. How long does the machine run on its own?
[CLOSE POSY 85 f1.8 R hold]
POSY (light): Twenty minutes. When it was new.
MICAH (off): And now?
[TWO MICAH,POSY 40 f2.0 L drift]
POSY (steady): I'm not afraid of the dark, sweetheart. I'm just nosy about how things turn out.
{SPLIT MICAH | POSY | 2.4}
MICAH (deciding): There's a battery in the basement. Don't you go anywhere.
POSY (dry): I'll cancel my dancing.
{WIPE ink}

== N1 | SIXTY WATTS | micah_flat | 0.06
# Alone. One take, no words. His hand wakes a dead lamp, and he makes it stop.
@ MICAH micah_sink stand
[GLIDE alone 35 f2.0 L even]
{BEAT 4.6}
{MOVE MICAH micah_desk 3.4}
{BEAT 4.6}
{ACT MICAH open 7.4}
{BEAT 1.2}
{SFX lens_wake}
{BEAT 4.2}
{SFX heartbeat}
{BEAT 1.4}
{SFX lens_off}
{BEAT 3.6}
{WIPE ink}

== S2 | WHAT DID YOU DO | posy_flat | 0.20
@ MICAH posy_door stand
@ POSY posy_chair sit
[WIDE MICAH,POSY 28 f2.8 L push]
{WORD BEEP | pulse}
MICAH (out of breath): The battery's dead. They're all dead, I tried every one.
[CLOSE POSY 85 f1.8 R push]
POSY (thin): Then sit with me.
{MOVE MICAH posy_table 1.4}
{POSE MICAH kneel}
[OVER POSY,MICAH 50 f2.0 L hold]
MICAH (breaking): No. No, I don't do this. I don't sit and watch.
[EXTREME MICAH 100 f1.8 L push]
{SFX heartbeat}
MICAH (to himself): One time. Just the one time. Nobody's looking.
{FREEZE MICAH | MICAH DUNN | Died six years ago}
{SURGE}
{BURST}
[LOW MICAH 24 f2.8 R rise]
{BEAT 2.2}
[CLOSE POSY 75 f1.8 R push]
{SFX machine_hum}
POSY (breathing): Oh. There's my wallpaper. I forgot it was yellow.
[CLOSE MICAH 75 f1.8 L hold]
MICAH (scared): Posy, I can explain that.
[MEDIUM POSY 50 f2.0 R push]
POSY (gently): Micah Dunn. I walked you to school. You think a beard is a mask?
{WORD MICAH DUNN | stamp}
[EXTREME MICAH 100 f1.8 L hold]
{BEAT 1.2}
MICAH (barely): How long have you known?
[CLOSE POSY 85 f1.8 R hold]
POSY (warm): Since the day you moved back and fixed my door without asking. I went to your funeral, you know. Terrible sandwiches.
[TWO MICAH,POSY 35 f2.0 L drift]
MICAH (low): You can't tell anyone. If they know it's me, he'll know.
POSY (sharp): Who will?
[CLOSE MICAH 85 f1.8 L push]
MICAH (looking at the window): Every light in this city is off. And I just turned one on.
{SPLIT MICAH | CRANE | 2.8}
{WIPE slash}

== N2 | OLD SKIN | micah_flat | 0.10
# Alone. A montage: what he kept, what he mends, what still fits.
@ MICAH micah_sink stand
[GLIDE wall 50 f2.8 L even]
{BEAT 3.0}
{MOVE MICAH micah_box 0.02}
{POSE MICAH kneel}
[WIDE MICAH 28 f2.8 L push]
{ACT MICAH kneel_work 9}
{BEAT 2.8}
[EXTREME MICAH 100 f1.8 R hold]
{SFX heartbeat}
{BEAT 1.9}
[MEDIUM MICAH 50 f2.0 L push]
{BEAT 1.8}
{WIPE ink}
[GLIDE suit_up 50 f2.0 L even]
{WEAR MICAH hero}
{POSE MICAH stand}
{MOVE MICAH micah_mid 0.02}
{BEAT 5.6}
[EXTREME MICAH 100 f1.8 R push]
{WORD MOSTLY FITS | stamp}
{BEAT 2.4}
[LOW MICAH 24 f2.8 L pull]
{SFX far_surge}
{BEAT 2.2}
{WIPE slash}

== S3 | DEAD MEN DON'T CLIMB | a_roof | 0.25
@ MICAH roof_mid stand
@ NADIA roof_door stand
[GLIDE roof_open 21 f5.6 R even]
{TITLE 2 | DEAD MEN DON'T CLIMB | The roof, 10:20 PM}
{BEAT 1.0}
# Alone. One take: the first try, the fall, and somebody behind him.
[GLIDE first_try 28 f2.8 L even]
{BEAT 1.6}
{ACT MICAH fly_takeoff 1.4}
{BEAT 0.4}
{MOVE MICAH try_up 1.3}
{BEAT 0.5}
{ACT MICAH fly_hover 2.6}
{BEAT 2.0}
{ACT MICAH air_fall 0.75}
{BEAT 0.25}
{MOVE MICAH try_down 0.5}
{BEAT 0.1}
{ACT MICAH air_impact 1.7}
{SFX grab}
{BEAT 1.7}
{ACT MICAH get_up 1.5}
{BEAT 1.6}
{MOVE MICAH roof_edge 1.6}
{BEAT 1.2}
{MOVE NADIA roof_hatch 1.8}
{BEAT 1.7}
[LOW NADIA 35 f2.0 L push]
NADIA (cold): Hands where I can see them.
[CLOSE MICAH 75 f1.8 R hold]
MICAH (not turning): Nadia.
[CLOSE NADIA 75 f1.8 L push]
{BEAT 1.5}
NADIA (shaking): No. No, you don't get to say it like that. Like you've been at the store.
{MOVE MICAH roof_mid 1.8}
[TWO MICAH,NADIA 40 f2.0 R drift]
MICAH (soft): You got old.
NADIA (furious): I got six years older. You got dead. I wrote eleven pages, Micah. I stood up in front of your mother.
[CLOSE MICAH 85 f1.8 R hold]
MICAH (ashamed): I heard it was good.
[EXTREME NADIA 100 f1.8 L hold]
NADIA (quiet): It was perfect. I meant every word. That's what I can't forgive you for.
{WORD ELEVEN PAGES | drift}
[OVER NADIA,MICAH 50 f2.0 L push]
MICAH (honest): People near me kept getting hurt. I thought if there was no me, there'd be no more of that.
NADIA (level): And was there?
{BEAT 1.4}
[CLOSE NADIA 75 f1.8 L push]
NADIA (working again): I was on shift when the grid dropped. Every borough, same second. That's not a storm. Somebody turned the city off.
[MEDIUM MICAH 50 f2.0 R push]
MICAH (understanding): Why would anyone do that?
NADIA (pointing): Look out there and tell me what you see.
[GLIDE roof_net 21 f5.6 R even]
MICAH (seeing it): Nothing. Except us.
{FREEZE MICAH | ONE LIGHT | In eight million dark windows}
[CLOSE NADIA 85 f1.8 L hold]
NADIA (grim): It's a net. And you just lit up in it. Take the earpiece. It still works. I kept it charged.
[EXTREME MICAH 100 f1.8 R hold]
MICAH (small smile): You kept it charged?
NADIA (turning away): Shut up and go help somebody.
{WIPE ink}

== S4 | THE BOX WAS LIGHT | avenue | 0.30
@ HAMID cart stand
@ CRANE cart_front stand
[LOW CRANE 28 f2.8 L push]
{TITLE 3 | THE BOX WAS LIGHT | The avenue, 10:52 PM}
{BEAT 0.8}
[TWO CRANE,HAMID 40 f2.0 L drift]
CRANE (polite): One coffee, please. Whatever's still warm.
HAMID (wary): On the house. Everybody's scared tonight.
[CLOSE CRANE 75 f1.8 R push]
CRANE (kind): You don't sound scared.
[CLOSE HAMID 75 f1.8 L hold]
HAMID (proud): I saw something. Up there. A window went on. One window! And the colour of it. Like my mother's kitchen.
{WORD ONE WINDOW | stamp}
[MEDIUM CRANE 50 f2.0 R push]
CRANE (still): Which window?
[EXTREME HAMID 100 f1.8 L hold]
{BEAT 1.6}
HAMID (closing up): I'm old. It was a reflection.
[OVER HAMID,CRANE 50 f2.0 R push]
CRANE (soft): Off what?
{BEAT 1.2}
[CLOSE CRANE 85 f1.8 R push]
CRANE (telling a story): I carried a friend's coffin once. Front left corner. You learn the weight of a man that way.
CRANE (level): It was light. I've thought about that every day for six years. The box was light.
{FREEZE CRANE | ANSEL CRANE | Carried the coffin}
[CLOSE HAMID 85 f1.8 L hold]
HAMID (afraid): What do you want with him?
[EXTREME CRANE 100 f1.8 R hold]
CRANE (simple): I turned off a city so I could find one candle. I'd like to sit down with it.
{SPLIT CRANE | HAMID | MICAH | 2.6}
[WIDE CRANE,HAMID 24 f4 L pull]
CRANE (leaving money): Keep the change. And go home, Mr. Rahal. It's going to get bright.
{WIPE slash}

== S5 | GOING UP | lobby | 0.25
@ MICAH lobby_door stand
@ THEO lift_in sit
# Alone, until somebody answers.
[GLIDE lobby_walk 28 f2.8 L even]
{BEAT 0.8}
{MOVE MICAH lift_front 6.2}
{BEAT 6.4}
[WIDE MICAH 28 f2.8 L push]
{TITLE 4 | GOING UP | The lobby, 11:15 PM}
THEO (muffled, frightened): Hello? Is somebody there? It smells like burning in here.
[CLOSE MICAH 75 f1.8 L hold]
MICAH (calm): Hey. I'm right outside. What's your name?
[CLOSE THEO 75 f1.8 R push]
THEO (small): Theo. My phone's on four percent.
[MEDIUM MICAH 50 f2.0 L push]
MICAH (gentle): Okay, Theo. Save the phone. Tell me the best room you've ever been in.
[CLOSE THEO 85 f1.8 R hold]
THEO (thinking): My grandpa's garage. It has a train set. The lights go all the way round.
MICAH (closing his eyes): What colour are the lights?
THEO (steadier): Green. And one red one that sticks.
{WORD GREEN, AND ONE RED | drift}
[EXTREME MICAH 100 f1.8 L push]
MICAH (to himself): One red one that sticks.
{SURGE}
{BURST}
[WIDE MICAH,THEO 24 f2.8 L rise]
{SFX lift_open}
{BEAT 1.8}
{POSE THEO stand}
[TWO MICAH,THEO 40 f2.0 R drift]
THEO (stunned): That's you. You're the guy on the mural. You're dead.
MICAH (tired): I get that a lot.
{FREEZE THEO | THEO, 11 | Phone at 3 percent. Recording.}
[CLOSE THEO 75 f1.8 R push]
THEO (certain): My mum cried when you died. I'm going to tell her she can stop.
[EXTREME MICAH 100 f1.8 L hold]
{BEAT 1.6}
[CLOSE MICAH 75 f1.8 L push]
MICAH (rough): Go out the front, stay with the people by the coffee cart. Theo? Tell her I'm sorry it took so long.
{WIPE ink}

== S6 | PALLBEARER | office | 0.35
@ CRANE office_mid stand
@ MICAH office_window stand
[WIDE MICAH 28 f2.8 R push]
{TITLE 5 | PALLBEARER | Sixth floor, 11:48 PM}
{BEAT 0.8}
[LOW CRANE 35 f2.0 L push]
CRANE (from the dark): You always did run toward the elevators.
[CLOSE MICAH 75 f1.8 R whip]
MICAH (knowing the voice): Ansel.
[TWO CRANE,MICAH 40 f2.0 L drift]
CRANE (almost warm): Front left corner. Your cousin had the right. He cried the whole way. I counted steps.
MICAH (hurting): I wanted to tell you. I wrote it down a hundred times.
[CLOSE CRANE 85 f1.8 L hold]
CRANE (even): Do you remember what you were holding up, the night you died?
[CLOSE MICAH 85 f1.8 R hold]
MICAH (remembering): The Harrow Street line. Three hundred people on a train with nothing under it.
CRANE (off): And what were you holding it up with?
{BEAT 1.0}
MICAH (slower): Everything. Everything I could pull.
[EXTREME CRANE 100 f1.8 L push]
CRANE (very quiet): From where, Micah?
{BEAT 1.8}
[OVER CRANE,MICAH 50 f2.0 L push]
MICAH (realising): The grid.
CRANE (reciting): Eleven blocks went dark for nine minutes. Saint Brannock's was one of them. Third floor. Bed two.
[EXTREME MICAH 100 f1.8 R push]
MICAH (barely): Who was in bed two?
{FREEZE CRANE | WREN CRANE | Nine years old}
[CLOSE CRANE 75 f1.8 L hold]
CRANE (breaking, then not): They built you a mural. They sent me a form.
{WORD THEY SENT ME A FORM | stamp}
[CLOSE MICAH 85 f1.8 R push]
MICAH (wrecked): I didn't know. Ansel, I swear to you, I never knew.
[MEDIUM CRANE 50 f2.0 L push]
CRANE (cold again): I believe you. That's the part I can't live with. Nobody even told you.
{SPLIT CRANE | MICAH | 2.2}
CRANE (into the radio): He's on six. Light him up.
{SFX lights_slam}
{WIPE slash}

== N3 | SECOND TRY | sky | 0.12
# Alone. The roof beat him once tonight. This time nobody is hiding.
@ MICAH launch stand
[GLIDE street_alone 28 f2.8 L even]
{BEAT 3.6}
[EXTREME MICAH 100 f1.8 R push]
{SFX heartbeat}
{BEAT 2.0}
[GLIDE leap 24 f4 L even]
{ACT MICAH fly_takeoff 1.0}
{BEAT 0.5}
{SLAM}
{SFX far_surge}
{MOVE MICAH sky_low 1.5}
{BEAT 0.1}
{ACT MICAH fly 3}
{BEAT 1.0}
[GLIDE rise 28 f5.6 R even]
{ACT MICAH fly 2.6}
{MOVE MICAH sky_top 2.1}
{BEAT 1.9}
[GLIDE over 28 f4 L even]
{ACT MICAH fly_hover 12}
{BEAT 8.2}
[CLOSE MICAH 85 f1.8 L push]
{BEAT 2.4}
[GLIDE dive 24 f5.6 R even]
{ACT MICAH fly_dive 4}
{MOVE MICAH sky_dive 2.6}
{BEAT 1.9}
{WIPE slash}

== S7 | SAY HER NAME | terrace | 0.35
@ MICAH terrace_edge stand
@ CRANE terrace_mid stand
@ NADIA terrace_side stand
[WIDE MICAH,CRANE 24 f4 R drift]
{TITLE 6 | SAY HER NAME | The terrace, 12:10 AM}
[CLOSE CRANE 75 f1.8 L push]
CRANE (tired): No more roofs, Micah.
[MEDIUM MICAH 50 f2.0 R hold]
MICAH (hands open): No more running, either.
[CLOSE NADIA 75 f1.8 L push]
NADIA (urgent): Micah, he has the switch. The whole grid is on that belt. Just keep him talking.
[TWO CRANE,MICAH 40 f2.0 R push]
MICAH (shaking his head): No. I've kept him waiting long enough. What was she like?
[EXTREME CRANE 100 f1.8 L hold]
{BEAT 2.0}
CRANE (dangerous): Don't.
[CLOSE MICAH 85 f1.8 R push]
MICAH (steady): Six years I let people forget me, and I thought that was the price. You've been alone in a room with her the whole time. Tell me about Wren.
{BEAT 1.4}
[CLOSE CRANE 85 f1.8 L push]
CRANE (despite himself): She drew birds. Badly. She said the bad ones needed her more.
{MOVE CRANE terrace_near 2.0}
[EXTREME CRANE 100 f2.0 L hold]
CRANE (holding a folded paper): This was the last one. I've unfolded it so many times there's nothing left on it.
[OVER CRANE,MICAH 50 f2.0 L push]
MICAH (asking): May I?
CRANE (hoarse): Can you bring her back?
[EXTREME MICAH 100 f1.8 R hold]
MICAH (the truth): No. I never could bring anyone back. I only keep things.
{BEAT 1.6}
{WORD I ONLY KEEP THINGS | drift}
[CLOSE CRANE 75 f1.8 L push]
CRANE (letting go of it): Then keep this.
{SURGE}
{BURST}
{FREEZE CRANE | BLUE, WITH ONE WING TOO BIG | By Wren}
[EXTREME CRANE 100 f1.8 L push]
CRANE (undone): It was blue. I'd forgotten it was blue.
{BEAT 2.0}
[TWO CRANE,MICAH 40 f2.0 R drift]
MICAH (quiet): I can't fix it, Ansel. But I'm done hiding from it.
[CLOSE CRANE 85 f1.8 L hold]
CRANE (after a long time): I don't forgive you.
MICAH (off): I know.
[EXTREME CRANE 100 f1.8 L push]
CRANE (reaching for the switch): She hated the dark.
{SPLIT CRANE | MICAH | NADIA | 2.6}
{WIPE ink}

== S8 | GOOD MORNING | a_roof | 0.20
@ POSY roof_edge sit
@ MICAH roof_mid stand
@ NADIA roof_hatch stand
[GLIDE dawn_city 35 f8 L even]
{BEAT 5.4}
[EXTREME MICAH 100 f1.8 L hold]
{BEAT 2.2}
[GLIDE roof_dawn 21 f5.6 R even]
{TITLE 7 | GOOD MORNING | The roof, 6:58 AM}
POSY (pleased): Four flights. He carried me like a sofa.
MICAH (easy): You're heavier than a sofa.
[CLOSE POSY 75 f1.8 L push]
POSY (watching the street): They're painting over your mural. Theo says they're giving you grey hair.
[CLOSE NADIA 75 f1.8 L hold]
NADIA (dry): It's accurate.
[MEDIUM MICAH 50 f2.0 R push]
MICAH (serious): Crane turned himself in at four this morning. He asked me to come and see him. Tuesdays.
NADIA (careful): Will you go?
MICAH (certain): Every one.
{BEAT 1.0}
[TWO MICAH,NADIA 40 f2.8 R drift]
NADIA (holding out the earpiece): So. Are you dead, or are you working?
[CLOSE MICAH 75 f1.8 R push]
MICAH (first real smile): What have you got?
{FREEZE MICAH | KEEPSAKE | Not dead. Working.}
[GLIDE roof_last 21 f8 R even]
{BEAT 1.2}
POSY (squinting): Micah? Is that one of yours?
[EXTREME MICAH 100 f1.8 R push]
MICAH (cold): No.
{WORD THAT'S NOT ME | stamp}
{SFX far_surge}
{SPLIT MICAH | NADIA | 2.0}
{TITLE 8 | REKINDLE | Somebody else remembers}
