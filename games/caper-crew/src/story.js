// Caper Crew: The Candy Mystery. The story that runs through the five heists.
// Pure words (no drawing): who says what, and when. Kept short, so it reads fast.
//
// Someone called "S" is trading real gems for candy with the museum staff.
// Director Opal asks the crew to bring her the real gems before S gets them.
// Each heist's candy wrapper hides one note from S; after heist 5 the crew
// finds out who S is.

// Who can talk: name tag, colour, and a cartoon voice (pitch in Hz, wave).
export const SPEAKERS = {
  pip: { name: 'Pip', color: '#ff8a2a', f: 330, w: 'triangle' },
  byte: { name: 'Byte', color: '#3d8bff', f: 260, w: 'square' },
  mini: { name: 'Mini', color: '#36c463', f: 520, w: 'triangle' },
  opal: { name: 'Director Opal', color: '#9b6bff', f: 290, w: 'sine' },
  s: { name: 'Professor Sprinkle', color: '#ff5fb0', f: 200, w: 'triangle' },
};

// The talk before each heist (the first time you play it).
// shot: where the camera is: city, gems, guard, crew, or the face of who talks.
export const BRIEFING = {
  1: [
    { shot: 'city', text: 'Tonight: the Sunny Hills Museum. Closed for the night...' },
    { shot: 'crew', who: 'opal', text: 'Crew? Director Opal here. Someone is swapping my gems for CANDY!' },
    { shot: 'gems', who: 'opal', text: 'Four gems are left. Only one is real. Bring it to me before they take it!' },
    { who: 'pip', text: 'I\'m Pip. No lock can stop me.' },
    { who: 'byte', text: 'Byte. Lasers, cameras, computers? Easy.' },
    { who: 'mini', text: 'And MINI! I fit in vents. And cookie jars.' },
    { shot: 'guard', who: 'byte', text: 'Robot guards only see what is in their light. Stay out of it!' },
  ],
  2: [
    { shot: 'city', who: 'opal', text: 'It happened again! Now the Moonlight Museum has candy gems.' },
    { who: 'mini', text: 'That note said "free candy for life". Who is S?' },
    { shot: 'guard', who: 'pip', text: 'More guards tonight. One never leaves the Dino Hall.' },
    { who: 'byte', text: 'So throw it a rubber duck. Robots love ducks.' },
  ],
  3: [
    { shot: 'city', who: 'opal', text: 'S wants a window full of sparkle. Whose window?' },
    { who: 'pip', text: 'A shop window! S has a shop.' },
    { shot: 'gems', who: 'byte', text: 'Careful. This camera moves. Wait until it looks away.' },
    { who: 'mini', text: 'I will be sneaky. Like a sock.' },
  ],
  4: [
    { shot: 'city', who: 'opal', text: 'S is getting greedy. The guards here are faster, too.' },
    { who: 'byte', text: 'Two locks on the Vault: Pip picks one, I hack the other.' },
    { who: 'pip', text: 'Teamwork! Then we find out who S is.' },
  ],
  5: [
    { shot: 'city', who: 'opal', text: 'This is it: the Golden Vault. S wants the biggest gem of all.' },
    { shot: 'gems', who: 'byte', text: 'Double lock, camera, and its very own guard. Yikes.' },
    { who: 'mini', text: 'I am not scared. Hold my hand anyway?' },
    { who: 'pip', text: 'Always. Last heist, crew. Let\'s catch S!' },
  ],
};

// The note from S inside the candy gem's wrapper, found after each heist.
export const NOTES = {
  1: { text: 'Swap the gem. Get free candy for life! - S', say: ['mini', 'A note in the candy wrapper! Who is S?'] },
  2: { text: 'More gems! My window must SPARKLE. - S', say: ['pip', 'A window? What kind of window?'] },
  3: { text: 'People still walk past my shop. Bring a BIGGER gem. - S', say: ['byte', 'So S has a shop. A shop nobody visits.'] },
  4: { text: 'Bring me the one in the Golden Vault. Then they will all come. - S', say: ['mini', 'That sounds... kind of lonely.'] },
  5: { text: 'Fine. You found me! - Professor Sprinkle, candy maker', say: ['pip', 'S is for SPRINKLE! Come on, let\'s go talk.'] },
};

// What the swapper says when you name the right one (by SUSPECTS order).
export const CONFESS = [
  'Okay, it was me. S gave me sleepy-time toffee. I love naps.',
  'It was me. And Moppy. Mostly Moppy. The candy was so shiny!',
  'And here on your left... the one who did it. Me. Sorry!',
  'Fine! It was me. The lollipop matched my outfit.',
];

// The ending, after heist 5. In the Lobby, everyone together.
export const FINALE = [
  { shot: 'wide', who: 'pip', text: 'You are S! Professor Sprinkle, the candy maker!' },
  { who: 's', text: 'It was me. Nobody visits my candy shop. I thought real gems would make it sparkle.' },
  { who: 'mini', text: 'You could just ASK us. We love candy!' },
  { who: 'opal', text: 'No more swapping, Professor. But my museums do need a candy shop...' },
  { who: 's', text: 'Really? Then free candy for the best crew in the city!', party: true },
  { shot: 'party', text: 'Five heists. Five real gems. One new friend. The end!', party: true },
];

// One-line crew chatter during a heist. Each beat plays at most once a heist.
export const CHATTER = {
  hacked: [['byte', 'Lasers off. You are welcome.'], ['byte', 'Bye-bye, lasers. Now the clues!']],
  clues: [['mini', 'That is all three clues. We know which one!'], ['pip', 'Got it. Only one gem fits!']],
  real: [['pip', 'We have it! Everybody, RUN!'], ['mini', 'Shiny! Heavy! Go go go!']],
  caught: [['mini', 'Hang on! We never leave a friend behind.'], ['byte', 'Nets. Why is it always nets?']],
};

export function notesFound(save) { return Object.keys(NOTES).filter((n) => save.notes && save.notes[n]).length; }
