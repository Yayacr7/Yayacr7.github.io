// The talks between missions, over Nadia's earpiece. Each has two answers; saying nothing is an answer too.
// Some answers open a second question, and later talks remember what he said.
// trust: how much Nadia believes him. When it is 2 or more she reads Crane's position out loud (the lens shows him).
// open: how honest he has been about the past. When it is 2 or more, Crane waits longer before he swings.
VAR trust = 0
VAR open = 0
VAR ashamed = 0
VAR lied = 0
VAR told = 0
// heat: how exposed he is, 0 to 100. The game raises it with every surge and lowers it while he stays hidden, and writes it here as it changes.
//   It drives the Hunter: how far he looks, how fast he runs, how often he cuts a street off or drops from a roof.
// saved: strangers he lit up for. nadia: 1 = he sent her off the line to keep her safe, 2 = he kept her on it, and Crane traced her.
VAR heat = 20
VAR saved = 0
VAR nadia = 0
VAR ladder_lit = 0
VAR stayed_dark = 0
-> DONE

// ---- Two calls that cannot both be answered. A tag starts the rescue in the street.
=== ladder ===
NADIA: Micah, a woman on my line. She was halfway down a ladder when it all went out. She can't see the rungs.
NADIA: One surge and she can. One surge, and Crane has your corner.
* [Tell her to look up. I'm coming.] MICAH: Tell her to look up. I'm coming. #rescue ladder
  ~ heat += 12
  ~ trust += 1
  NADIA: There you are. I'm marking her. Be loud and be quick.
* [Not yet. He'd have both of us.] MICAH: Not yet. He'd have both of us.
  ~ stayed_dark += 1
  ~ heat -= 15
  NADIA: Then I'll talk her down. One foot. Next foot. You stay in the dark.
* [...] NADIA: I'll talk her down myself. Go.
  ~ stayed_dark += 1
- -> DONE

=== switchboard ===
NADIA: Listen fast. Crane is tracing my line. Every minute I talk to you, he gets closer to my desk.
NADIA: And there's a night nurse on the pavement, squeezing air into a man by hand. She needs light to work.
* [Stay on. She needs the light.] MICAH: Stay on. She needs the light, and I need your eyes. #rescue nurse
  ~ nadia = 2
  ~ heat += 18
  ~ trust += 1
  NADIA: Then he can come and find me. I've marked her. Move.
* [Hang up. Get out of there.] MICAH: Hang up, Nads. Get out of there. I'm not losing you to this.
  ~ nadia = 1
  ~ stayed_dark += 1
  ~ heat -= 25
  NADIA: I'll send her two boys with torches. You won't have my eyes. Don't you dare die again.
* [...] NADIA: No answer. Fine. I'm staying on, and he can have my address.
  ~ nadia = 2
- -> DONE

=== lit_ladder ===
~ saved += 1
~ ladder_lit = 1
SOMEONE: I can see it. I can see all of them. Oh, thank you. Thank you!
NADIA: She's down. She's laughing, Micah. Now get off that corner.
-> DONE

=== lit_nurse ===
~ saved += 1
SOMEONE: Light! Good, hold it there. He's breathing. He's breathing!
NADIA: That's somebody's father. Keep moving.
-> DONE

=== missed_ladder ===
~ heat += 4
NADIA: She couldn't wait. The neighbours caught her. Broken wrist. She's alive.
-> DONE

=== missed_nurse ===
~ heat += 4
NADIA: They carried him inside by candle. He's holding on. No thanks to us.
-> DONE

// ---- Lines in the scenes that remember what he did. The knot is the line it replaces; nothing printed means the line stands.
=== S5_09_THEO ===
{ladder_lit: THEO: You lit up that lady's ladder. I filmed it. You're the dead guy.}
-> DONE
=== S6_01_CRANE ===
{heat >= 60: CRANE: You lit half my map, Micah.}
{heat < 30: CRANE: You kept it dark. You nearly got past me.}
-> DONE
=== S6_15_CRANE ===
{saved > 0: CRANE: I believe you. I watched you stop for a stranger tonight. That's the part I can't live with.}
-> DONE
=== S7_03_NADIA ===
{nadia == 2: NADIA: Micah, he traced me, and I don't care. The switch is on his belt. Keep him talking.}
{nadia == 1: NADIA: It's me. I know, you told me to hang up. The switch is on his belt. Keep him talking.}
-> DONE
=== S7_11_MICAH ===
{saved >= 2: MICAH: No. I got to two people tonight. I never could bring anyone back.}
-> DONE
=== S8_03_POSY ===
{saved >= 2: POSY: Two people came to my door asking for you. I said you fix radios.}
{saved == 1 && ladder_lit: POSY: A woman left you a ladder. A whole ladder, Micah, with a bow on it.}
{saved == 1 && not ladder_lit: POSY: The night nurse sent soup. Mine's better. Theo says so.}
-> DONE

=== street ===
NADIA: Before you jump. Six years, and not one phone call. I'd like a reason.
* [I was ashamed.] MICAH: I was ashamed. Every month it got harder to dial.
  ~ trust += 1
  ~ open += 1
  ~ ashamed = 1
  NADIA: That's the first true thing you've said in six years. Did you ever pick up the phone?
  * * [Every birthday.] MICAH: Every birthday. Yours. I'd get as far as the area code.
      ~ trust += 1
      NADIA: I used to answer unknown numbers on my birthday. Just in case. Go on. Jump.
  * * [No.] MICAH: No. I thought about it, and I thought that counted.
      NADIA: It didn't. But thank you for not dressing it up. Go on. Jump.
  * * [...] NADIA: Okay. Not tonight. Go on. Jump.
* [I was keeping you safe.] MICAH: I was keeping you safe.
  NADIA: You were keeping you safe. I was right there, Micah.
  * * [You're right.] MICAH: You're right. It was easier to be dead than to be asked.
      ~ open += 1
      NADIA: So I'm asking. We'll finish this on the ground.
  * * [You'd have come looking.] MICAH: You'd have come looking. And he'd have followed you.
      NADIA: He came anyway. He brought flowers.
  * * [...] NADIA: Fine. Jump.
* [...] NADIA: Fine. Say it later. But you will say it.
- -> DONE

=== watched ===
NADIA: That man at the cart. Grey coat. Do you know him?
* [He carried my coffin.] MICAH: Ansel Crane. He carried my coffin.
  ~ trust += 1
  ~ open += 1
  ~ told = 1
  NADIA: Oh. Then he knows the weight of you. What does he want?
  * * [I don't know. That scares me.] MICAH: I don't know. He looked sad, Nadia. That's what scares me.
      ~ open += 1
      NADIA: Sad men with a plan. All right. I'll watch him. I'll call out where he is.
  * * [Me, in the ground.] MICAH: Me. Properly buried this time.
      NADIA: He'll have to go through my switchboard. I'll call out where he is.
  * * [...] NADIA: All right. I'll call out where he is.
* [Never seen him.] MICAH: Never seen him.
  ~ lied = 1
  NADIA: You're a bad liar on a good microphone.
* [...] NADIA: That quiet is an answer, you know.
- -> DONE

=== kid ===
NADIA: The boy's out. His mother's on my other line, crying. What do I tell her?
* [Tell her it was me.] MICAH: Tell her it was me. She should get to be angry at the right man.
  ~ open += 1
  ~ trust += 1
  {ashamed: NADIA: You see? You can do it. She isn't angry. But I'll tell her.|NADIA: She isn't angry. But I'll tell her.}
* [Say the lift just started.] MICAH: Say the lift just started.
  NADIA: One more person who doesn't know you're alive. Okay.
* [...] NADIA: I'll tell her he's safe. That's the part she needs.
- -> DONE

=== wren ===
{lied: NADIA: Never seen him, you said. Bed two. I looked it up. Her name was Wren Crane. She was nine.}
{told: NADIA: The man who carried your coffin. Bed two was his daughter. Her name was Wren. She was nine.}
{not lied && not told: NADIA: Bed two. I looked it up. Her name was Wren Crane. She was nine.}
* [I did that.] MICAH: I did that. I pulled the power and I did that.
  ~ open += 1
  {trust >= 2: NADIA: You held up three hundred people. And you did that. Both of them are true.|NADIA: Yes. So don't you dare run from it twice.}
* [I couldn't have known.] MICAH: I couldn't have known.
  NADIA: No. But you never asked, either.
* [...] NADIA: Take a minute. Then take the stairs.
- -> DONE

=== after ===
NADIA: I was on the line. I heard him count it out. Nine minutes. Eleven blocks.
* [I didn't know.] MICAH: I didn't know, Nadia. Nobody told me.
  ~ open += 1
  {trust >= 2: NADIA: I believe you. So does he. That's what makes him dangerous.|NADIA: Somebody should have. Somebody should have asked, too.}
* [Not now.] MICAH: Not now. He's right behind me.
  NADIA: Then run. But this doesn't get to be another thing you ran from.
* [...] NADIA: Breathe. Left at the corner.
- {heat >= 60: NADIA: And stop glowing. He's cutting off streets now. He's not chasing you, he's herding you.}
-> DONE
