// All of Niki's words and ideas in English. Change or add lines here; no other file needs touching.
// Italian is in words-it.js. Words in {curly brackets} are filled in by the game: keep them as they are.
{
// Start an idea with + if it needs at least two people. Niki skips it when someone plays alone.
const WATCH = `Spirited Away|Paddington 2|The Grand Budapest Hotel|Knives Out|Everything Everywhere All at Once|The Princess Bride|Amélie|Ratatouille|Hunt for the Wilderpeople|What We Do in the Shadows|Parasite|Back to the Future|Isle of Dogs|My Neighbor Totoro|Clue|Jurassic Park|The Truman Show|Coraline|Some Like It Hot|Moonstruck|Alien|Mamma Mia!|Spider-Man: Into the Spider-Verse|Best in Show|Rear Window|Chungking Express|Singin' in the Rain|Kiki's Delivery Service|The Fifth Element|Galaxy Quest|Wallace & Gromit: The Wrong Trousers|Little Miss Sunshine|Get Out|School of Rock|The Birdcage|A heist movie|A nature documentary with whales|+A movie from the year one of you was born|+A film in a language neither of you speaks|The first episode of something new|Three episodes of an old favorite|A black-and-white movie|A terrible disaster movie|A baking competition|A stand-up special|A concert film|A musical, singing allowed|A murder mystery, guess out loud|An animated film for grown-ups|A film under 90 minutes|A movie with a dog in it|A movie you loved at age ten|A documentary about something tiny|A courtroom drama|A western|+A movie one of you can't believe the other hasn't seen|Short films until you're sleepy|A travel show, then plan the trip|A spooky one with the lights off|A quiz show, keep score|A space movie|A rom-com with an airport scene|A film by a director you've never tried|A film picked only by its poster`.split('|');

const HANG = `Walk Niki somewhere new|Make pancakes for dinner|Find the best dumplings within 20 minutes|Picnic on the living room floor|Go to a museum and pick one thing to steal|+Board game, loser does the dishes|Take a bus to the last stop|Cook something from a country you've never been to|+Bookshop: choose a book for each other|Get ice cream, whatever the weather|Build a blanket fort|Watch the sunset from a high place|Do a jigsaw puzzle|Visit a flea market with a tiny budget|Make pizza from scratch|Go swimming|+Play cards in a café|Bake cookies and give half away|Photo walk: only red things|Karaoke in the kitchen|+Try a sport neither of you is good at|Go to a plant shop and name what you buy|Phones off, records on|Write postcards to three friends|Find a playground and use the swings|+Cocktails or mocktails you invent yourselves|Take the train one town over|Teach Niki a new trick|Breakfast at a place you've never tried|Stargazing with a thermos|Rearrange one room|Go bowling|+Make a playlist together, one song each|Visit the oldest building nearby|Hot chocolate and a long walk|Dress up for dinner at home|Go to the cinema without checking what's on|Make a time capsule|Paint something small in the house|A long bath and early bed|+Call someone you both miss|Try a pottery or craft class|Eat only snacks, arranged beautifully|Go to the market and cook what looks best|Have a tiny dance party|+Swap phones and take ten portraits|Visit an aquarium or a zoo|Follow a random street until it ends|+Do a big puzzle book together|Host friends with one hour's notice|+Read out loud to each other|Fix the thing you keep not fixing|Mini golf|Go somewhere by water|Tea tasting with every tea you own|Plan a trip you can't afford yet|Ride bikes with no destination|+Make dumplings together|Look through old photos|Learn one magic trick|Get noodles at the busiest place|+Give each other a haircut, or just threaten to|Write a silly song about Niki|Do absolutely nothing, on purpose`.split('|');

// level | prompt | what Niki draws | her twist
const PROMPTS = `0|A snail moving house|snail|house
0|A cat who is late for work|cat|hat
0|A house with legs|house|legs
0|Your favorite cup, but huge|cup|small
0|A fish wearing a hat|fish|hat
0|A robot watering a flower|robot|flower
0|A very small boat in very big waves|boat|waves
0|A cloud having a bad day|cloud|angry
0|A bird with fancy shoes|bird|legs
0|Niki asleep in a strange place|dog|zzz
0|A tree full of lamps|tree|stars
0|A ghost at the supermarket|ghost|hat
0|The moon on holiday|moon|shades
0|A car made of bread|car|steam
0|A flower with a secret|flower|eyes
0|One shoe looking for the other|shoe|eyes
0|A monster who is afraid of mice|monster|sweat
1|Your breakfast as a villain|egg|angry
1|A cat made only of triangles|cat|angry
1|A house where the furniture lives outside|house|flower
1|A cup of tea with weather inside|cup|waves
1|A fish who drives a taxi|fish|wheels
1|A robot's first birthday|robot|hat
1|A tree that grows downward|tree|flip
1|A bird building a skyscraper|bird|house
1|Niki as a king in an old painting|dog|crown
1|A ghost who is scared of people|ghost|sweat
1|The moon's front door|moon|house
1|A car with feelings|car|eyes
1|A shoe that is also a hotel|shoe|house
1|A monster's family portrait|monster|crown
1|A snail in a speed race|snail|wheels
1|A flower at the gym|flower|legs
1|A boat that hates water|boat|legs
1|A cloud wearing its best clothes|cloud|hat
2|+Each other, without looking at the paper|face|flip
2|+Each other as animals|cat|crown
2|Your own face from memory|face|eyes
2|What is behind you right now, no turning around|monster|eyes
2|+The person next to you in 50 years|face|shades
2|A room you miss|house|steam
2|How today felt, as a creature|monster|waves
2|A song, as a landscape|tree|waves
2|Your hand holding something impossible|hand|stars
2|+Each other with your other hand|face|hat
2|A dream you still remember|moon|eyes
2|+Niki's view of the two of you|face|legs
2|Something you're proud of, as a trophy|cup|crown
2|+The first place you met, from above|tree|house
2|A fear, wearing something ridiculous|ghost|crown
2|A map of your perfect day|boat|stars`.split('\n').map(l=>{const[a,b,c,d]=l.split('|');return{level:+a,text:b,sub:c,twist:d}});

const HINTS = ['Make something far too big.','Add a second light.','Hide a tiny me in a corner.','Fill one area with dots.','Give something a face.','Turn the paper upside down and continue.','Add weather.','Draw what is just outside the edge.','Make one line much thicker.','Add someone who is not impressed.','Put a pattern on the plainest part.','Add a staircase. Trust me.','Make the shadow do something else.','Leave the next bit empty. Empty is good.','Add a snack.','Give it a door.','Repeat your favorite shape three times.','Write one word somewhere.'];

// Drawing challenges get one of these rules. Idea mixer: who + what + where.
const CARD_RULES=['One line. Don\'t lift the pen.','Two colors only.','Use your other hand.','No straight lines.','Fill the whole card.','Only triangles and circles.','+Swap cards every two minutes.','+Fold it: top half and bottom half, no peeking.','No faces allowed.','Start from the edges.'];
// The rule that makes Niki bark every 2 minutes. Must match the line above exactly.
const SWAP='+Swap cards every two minutes.';
const MIX={
 who:`A sleepy cat|cat;A nervous robot|robot;A very old snail|snail;Niki|dog;A lonely monster|monster;A polite ghost|ghost;A fried egg|egg;A fish|fish;A small bird|bird;The moon|moon;A teacup|cup;A left shoe|shoe;A grumpy cloud|cloud;A tiny house|house;A talking tree|tree;A giant hand|hand`.split(';').map(t=>t.split('|')),
 what:`learning to dance|legs;having a birthday|hat;running from the rain|sweat;pretending to be royal|crown;selling ice cream|steam;falling asleep|zzz;keeping a big secret|eyes;being a detective|shades;losing an argument|angry;growing flowers|flower;driving too fast|wheels;moving house|house;hanging upside down|flip;making a wish|stars;crossing the ocean|waves;hiding something small|small`.split(';').map(t=>t.split('|')),
 where:'at the bottom of the sea;in a laundromat;on a rooftop at night;inside a sandwich;at the airport;in your kitchen;on the wrong planet;in a museum;at a wedding;in a tiny elevator;in the middle of a traffic jam;under the bed;in a forest of umbrellas;at the dentist;on top of a cake;in 1985'.split(';')
};
// The ball: yes, no and maybe, in Niki's words
const ANSWERS=['Yes. My tail says so.','Yes! Go, go, go!','Obviously yes.','Yes, but bring snacks.','I smell a yes.','Yes, and take me with you.','Big yes. Both paws up.','It would be silly not to.','Yes, but tomorrow.','No. I barked at it.','No, and I need a nap now.','Smells like a no.','Not today.','No. Give me a treat instead.','I buried that idea. No.','Hmm. Ask again after a walk.','Even I don\'t know that one.','You already know. Do that.','+Let {b} decide this one.','+Let {a} decide this one.'];
// What Niki says when someone taps a player. {n} is that player's name.
// The first six belong to one avatar each; everyone can do the last three.
const TRICKS = {
 me:['Whoa, {n} made a rainbow!','A rainbow! Is it edible?'],
 vale:['Shiny! Can I eat one?','Drop one. Drop one. Drop one.'],
 short:['{n} is upside down. Or am I?','I can do that too. Tomorrow.'],
 bun:['Bubbles! I will bite them all.','Bubbles! My worst enemies!'],
 traveler:['What else is in that backpack?','Any sausages in there?'],
 cloak:['Where did {n} go?','{n}? I can still smell you.'],
 throw:['Throw it! Throw it!','Got it! Again, {n}!'],
 dance:['Go, {n}, go!','Nice moves, {n}. My turn next.'],
 love:['{n}, you smell like home.','More of this, please.']
};

// What everyone who plays is called until they pick a name
const NAMES = { a: 'Player 1', b: 'Player 2', traveler: 'Traveler', cloak: 'Cloak' };

// Home
const HOME = {
  title: 'Boh',
  hello: 'Woof. What are we stuck on?',
  back: 'Welcome back, {names}! What are we stuck on?',
  visitorHere: '{n} is here! What are we stuck on?',
  did: 'Did we do it?',
  yes: 'We did it',
  no: 'Not this time',
  notDone: 'No problem. I still love you.',
  play: 'My ball! My ball!',
  nap: 'Zzz... sausages... zzz...',
  and: ' and ',
  tapPlayer: 'Tap for a trick',
  tapNiki: 'Tap to play or to let her nap',
  menu: 'Menu',
  visitor: '+ Visitor',
  buttons: {
    flip: ['Flip', 'This or that'],
    fetch: ['Fetch', 'Bring us an idea'],
    draw: ['Draw', 'What to draw'],
    ask: ['Ask', 'Yes or no'],
  },
};

// Flip. {n} is a player's name, {w} is the winner.
// What stands between two spoken options, as in "sushi or pizza"
const OR = ['or', 'versus', 'vs', 'vs.'];
const PAIRS = [['Stay in', 'Go out'], ['Cook', 'Order'], ['Movie', 'Series']];
const FLIP = {
  pair: '{a} or {b}',
  ask: 'This or that? Tell me.',
  say: 'Say it, like "sushi or pizza"',
  first: 'This',
  second: 'That',
  heads: 'Heads',
  tails: 'Tails',
  secret: 'Pick sides in secret',
  alone: 'Flip the coin',
  heardBoth: '{a} or {b}? Got it.',
  heardOne: '{a}. Or what?',
  pass: 'Give the phone to {n}. Everyone else, no peeking!',
  ready: '{n} is ready',
  pick: 'Quick, which one are you hoping for?',
  toss: 'You want different things. Up it goes!',
  tossAlone: 'Up it goes! Which one are you hoping for?',
  both: '{w}! You both picked it. You already knew.',
  all: '{w}! You all picked it. You already knew.',
  gut: '{w}, then. The coin only helped you notice.',
  coin: '{side}! It\'s {w}. The coin has spoken.',
  coinPlain: '{side}! The coin has spoken.',
  coinAlone: '{side}! It\'s {w}. Happy, or a tiny bit sad?',
  coinAlonePlain: '{side}! Happy, or a tiny bit sad?',
  ok: 'OK, Niki',
  other: 'I hoped for {w}',
};

// Treats
const TREATS = {
  bandana: 'Red bandana',
  ball: 'Tennis ball',
  plant: 'House plant',
  beret: 'Artist beret',
  duck: 'Squeaky duck',
  garland: 'Little flags',
  bow: 'Bow tie',
  lamp: 'Reading lamp',
  painting: 'Painting of a boat',
  rug: 'Soft rug',
  crown: 'Tiny crown',
  fishbowl: 'Fish named Sushi',
  radio: 'Old radio',
  cactus: 'Brave cactus',
};
const TREAT = {
  got: 'For me? {t}! Best day ever.',
  none: 'I have everything a dog could want. Belly rub, please.',
  ok: 'Good dog',
};

// Voice
// The language the phone listens for
const LISTEN = 'en-US';
const VOICE = {
  listening: 'Listening. Tap to stop',
  ears: "I'm all ears.",
  hear: 'I hear: {t}',
  missed: "I didn't catch that. Try again?",
  off: "I can't hear you here. Tap a box and use the microphone on your keyboard.",
};

// Menu
const MENU = {
  ask: 'What do you want to change?',
  players: 'Who is playing',
  places: 'Background',
  things: "Niki's treats",
  soundOn: 'Sound is on',
  soundOff: 'Sound is off',
};
const PLACES = { ask: 'Where should we hang out?', park: 'Park', room: 'Living room', beach: 'Beach', night: 'Rooftop' };
const THINGS = {
  some: 'These are my things. Tap one to put it on or away.',
  none: 'Nothing yet. Do what I say and I get treats.',
  count: '{n} of {all} treats.',
  followed: 'You followed Niki {n} out of {all} times.',
  room: 'The painting, fishbowl, radio and lamp show in the living room.',
};

// Who is playing. {n} is a player's name.
const PLAYERS = {
  first: "Woof! I'm Niki. Who is playing? Pick a look and a name.",
  solo: 'Just you and me! Pick your look and your name.',
  duo: 'Who is {n}? Tap the avatar to change it.',
  justMe: 'Just me',
  two: 'Two of us',
  name: 'Name',
  yours: 'Your name',
  swap: 'Switch',
  instead: 'Who is playing instead?',
  fresh: '+ New player',
  forget: 'Forget {n}',
  sure: 'Yes, forget {n}',
  doneSolo: 'Play on my own',
  doneDuo: 'Play together',
  next: 'Next',
  hintWho: 'Tap to change this player',
  hintLook: 'Tap for the next look',
  looks: { me: 'Long hair', vale: 'Curly bob', short: 'Short hair', bun: 'Bun', traveler: 'Traveler', cloak: 'Hooded cloak' },
};
const VISITOR = {
  ask: 'Someone is at the door! Who is it?',
  hi: "WOOF! Oh. It's just {n}. Here, have my toy.",
  bye: 'Bye, {n}! Come back with snacks.',
  leave: '- Visitor',
};

const COMMON = { back: 'Back', home: 'Home' };

// Fetch. {n} is how many are left, {t} is an idea.
const FETCH = {
  ask: "I'll go and get one. What kind?",
  watch: 'Something to watch',
  hang: 'Something to do',
  own: 'From our own ideas',
  ownMany: 'Good list. Shall I fetch one?',
  ownFew: 'Tell me at least two ideas.',
  say: 'Say your ideas',
  label: 'Add an idea',
  type: 'Or type one',
  add: 'Add',
  remove: 'Remove {t}',
  go: 'Fetch one, Niki',
  dig: 'Dig dig dig...',
  first: 'How about this one?',
  last: "This one. I'm tired now.",
  only: 'I only found this one.',
  yes: "Let's do it",
  no: 'Fetch another ({n} left)',
};

// Draw. {t} is what to draw, {r} is the rule.
const DRAW = {
  ask: 'Paper ready? Challenge, or shall I mix you an idea?',
  challenge: ['Challenge', 'A prompt with a rule to beat'],
  mixer: ['Idea mixer', 'Who, what and where, all mixed up'],
  dare: 'Which one do you dare?',
  levels: ['Easy', 'Odd', 'Brave'],
  rule: 'Rule: {r}',
  others: 'Other challenges',
  tapLine: 'Tap a line to change it.',
  parts: ['Who', 'What', 'Where'],
  mixAll: 'Mix all',
  useMix: 'Draw this',
  time: '"{t}." How long do we have?',
  five: 'Five minutes',
  fifteen: 'Fifteen minutes',
  noRush: 'No rush',
  go: '{t}. Go! Tap me if you get stuck.',
  stuck: "I'm stuck",
  done: "We're done",
  doneAlone: "I'm done",
  swap: 'WOOF! Swap cards!',
  more: 'Take your time.',
  show: 'Pencils down! On three, show your cards. One, two, three!',
  showAlone: 'Pencil down! Show me your card. Ooh.',
  yours: 'Now show us yours, Niki',
  yoursAlone: 'Now show me yours, Niki',
  niki: '"{t}", by Niki. I held the pencil in my mouth.',
  did: 'We did it',
  again: 'Draw another one',
};

// Ask
const ASK = {
  ask: 'Ask me anything with a yes or a no.',
  say: 'Ask out loud',
  type: 'Or type it',
  example: 'Should we go out tonight?',
  roll: 'Roll the ball',
  rolling: 'Rolling, rolling...',
  stopped: 'The ball has stopped.',
  heard: '{t}? Good question.',
  again: 'Ask something else',
  ok: 'OK, Niki',
};

(window.WORDS ??= {}).en = { WATCH, HANG, PROMPTS, HINTS, CARD_RULES, MIX, ANSWERS, SWAP, TRICKS, NAMES, HOME, OR, PAIRS, FLIP, TREATS, TREAT, LISTEN, VOICE, MENU, PLACES, THINGS, PLAYERS, VISITOR, COMMON, FETCH, DRAW, ASK };
}
