// The talks between missions, over Nadia's earpiece. Each has two answers; saying nothing is an answer too.
// Some answers open a second question, and later talks remember what he said.
// trust: how much Nadia believes him. When it is 2 or more she reads Crane's position out loud (the lens shows him).
// open: how honest he has been about the past. When it is 2 or more, Crane waits longer before he swings.
VAR trust = 0
VAR open = 0
VAR ashamed = 0
VAR lied = 0
VAR told = 0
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
- -> DONE
