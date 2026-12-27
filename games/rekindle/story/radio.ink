// The talks between missions, over Nadia's earpiece. Each has two answers; saying nothing is an answer too.
// trust: how much Nadia believes him. When it is 2 or more she reads Crane's position out loud (the lens shows him).
// open: how honest he has been about the past. When it is 2 or more, Crane waits longer before he swings.
VAR trust = 0
VAR open = 0
-> DONE

=== street ===
NADIA: Before you jump. Six years, and not one phone call. I'd like a reason.
* [I was ashamed.] MICAH: I was ashamed. Every month it got harder to dial.
  ~ trust += 1
  ~ open += 1
  NADIA: That's the first true thing you've said in six years. Go on. Jump.
* [I was keeping you safe.] MICAH: I was keeping you safe.
  NADIA: You were keeping you safe. I was right there, Micah.
* [...] NADIA: Fine. Say it later. But you will say it.
- -> DONE

=== watched ===
NADIA: That man at the cart. Grey coat. Do you know him?
* [He carried my coffin.] MICAH: Ansel Crane. He carried my coffin.
  ~ trust += 1
  ~ open += 1
  NADIA: Oh. Then he knows the weight of you. I'll watch him. I'll call out where he is.
* [Never seen him.] MICAH: Never seen him.
  NADIA: You're a bad liar on a good microphone.
* [...] NADIA: That quiet is an answer, you know.
- -> DONE

=== kid ===
NADIA: The boy's out. His mother's on my other line, crying. What do I tell her?
* [Tell her it was me.] MICAH: Tell her it was me. She should get to be angry at the right man.
  ~ open += 1
  ~ trust += 1
  NADIA: She isn't angry. But I'll tell her.
* [Say the lift just started.] MICAH: Say the lift just started.
  NADIA: One more person who doesn't know you're alive. Okay.
* [...] NADIA: I'll tell her he's safe. That's the part she needs.
- -> DONE

=== wren ===
NADIA: Bed two. I looked it up. Her name was Wren Crane. She was nine.
* [I did that.] MICAH: I did that. I pulled the power and I did that.
  ~ open += 1
  {trust >= 2: NADIA: You held up three hundred people. And you did that. Both of them are true.|NADIA: Yes. So don't you dare run from it twice.}
* [I couldn't have known.] MICAH: I couldn't have known.
  NADIA: No. But you never asked, either.
* [...] NADIA: Take a minute. Then take the stairs.
- -> DONE
