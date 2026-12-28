// All of Niki's words and ideas in English. Change or add lines here; no other file needs touching.
// Italian is in words-it.js. Words in {curly brackets} are filled in by the game: keep them as they are.
{
// Start an idea with + if it needs at least two people. Niki skips it when someone plays alone.
// f funny, c cozy, e exciting, s scary, b short, n something new. Then |, then the title. Films from IMDb's lists can't go here, see films.js.
const WATCH = `c|Spirited Away
fc|Paddington 2
f|The Grand Budapest Hotel
fe|Knives Out
fe|Everything Everywhere All at Once
fc|The Princess Bride
c|Amélie
c|Ratatouille
fc|Hunt for the Wilderpeople
fs|What We Do in the Shadows
se|Parasite
fe|Back to the Future
c|Isle of Dogs
cb|My Neighbor Totoro
f|Clue
es|Jurassic Park
c|The Truman Show
s|Coraline
f|Some Like It Hot
c|Moonstruck
se|Alien
fc|Mamma Mia!
e|Spider-Man: Into the Spider-Verse
fb|Best in Show
se|Rear Window
cn|Chungking Express
c|Singin' in the Rain
c|Kiki's Delivery Service
e|The Fifth Element
fe|Galaxy Quest
fbe|Wallace & Gromit: The Wrong Trousers
fc|Little Miss Sunshine
s|Get Out
f|School of Rock
f|The Birdcage
s|The Others
s|The Sixth Sense
s|A Quiet Place
fs|Ghostbusters
fs|Beetlejuice
fcb|Toy Story
fcb|Fantastic Mr. Fox
cb|Frances Ha
e|A heist movie
cn|A nature documentary with whales
n|+A movie from the year one of you was born
n|+A film in a language neither of you speaks
nb|The first episode of something new
cb|Three episodes of an old favorite
n|A black-and-white movie
fe|A terrible disaster movie
cb|A baking competition
fb|A stand-up special
n|A concert film
fc|A musical, singing allowed
e|A murder mystery, guess out loud
n|An animated film for grown-ups
b|A film under 90 minutes
c|A movie with a dog in it
c|A movie you loved at age ten
nb|A documentary about something tiny
e|A courtroom drama
e|A western
n|+A movie one of you can't believe the other hasn't seen
bn|Short films until you're sleepy
c|A travel show, then plan the trip
s|A spooky one with the lights off
fb|A quiz show, keep score
e|A space movie
fc|A rom-com with an airport scene
n|A film by a director you've never tried
n|A film picked only by its poster`.split('\n');

// i at home, o out. Then |, then the idea.
const HANG = `o|Walk Niki somewhere new
i|Make pancakes for dinner
o|Find the best dumplings within 20 minutes
i|Picnic on the living room floor
o|Go to a museum and pick one thing to steal
i|+Board game, loser does the dishes
o|Take a bus to the last stop
i|Cook something from a country you've never been to
o|+Bookshop: choose a book for each other
o|Get ice cream, whatever the weather
i|Build a blanket fort
o|Watch the sunset from a high place
i|Do a jigsaw puzzle
o|Visit a flea market with a tiny budget
i|Make pizza from scratch
o|Go swimming
o|+Play cards in a café
i|Bake cookies and give half away
o|Photo walk: only red things
i|Karaoke in the kitchen
o|+Try a sport neither of you is good at
o|Go to a plant shop and name what you buy
i|Phones off, records on
i|Write postcards to three friends
o|Find a playground and use the swings
i|+Cocktails or mocktails you invent yourselves
o|Take the train one town over
io|Teach Niki a new trick
o|Breakfast at a place you've never tried
o|Stargazing with a thermos
i|Rearrange one room
o|Go bowling
i|+Make a playlist together, one song each
o|Visit the oldest building nearby
o|Hot chocolate and a long walk
i|Dress up for dinner at home
o|Go to the cinema without checking what's on
i|Make a time capsule
i|Paint something small in the house
i|A long bath and early bed
i|+Call someone you both miss
o|Try a pottery or craft class
i|Eat only snacks, arranged beautifully
o|Go to the market and cook what looks best
i|Have a tiny dance party
io|+Swap phones and take ten portraits
o|Visit an aquarium or a zoo
o|Follow a random street until it ends
i|+Do a big puzzle book together
i|Host friends with one hour's notice
i|+Read out loud to each other
i|Fix the thing you keep not fixing
o|Mini golf
o|Go somewhere by water
i|Tea tasting with every tea you own
i|Plan a trip you can't afford yet
o|Ride bikes with no destination
i|+Make dumplings together
i|Look through old photos
i|Learn one magic trick
o|Get noodles at the busiest place
i|+Give each other a haircut, or just threaten to
i|Write a silly song about Niki
i|Do absolutely nothing, on purpose`.split('\n');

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
    flip: ['Flip', 'Heads or tails'],
    fetch: ['Fetch', 'Bring us an idea'],
    draw: ['Draw', 'What to draw'],
    ask: ['Ask', 'Any question'],
  },
};

// Flip
// What stands between two spoken options, as in "sushi or pizza"
const OR = ['or', 'versus', 'vs', 'vs.'];
const FLIP = {
  ask: 'Heads or tails? Decide what each side means, then flip.',
  vote: 'Vote in secret',
  first: '{name}, vote in secret. Nobody peek!',
  next: 'Vote taken. Pass it to {name}. Heads or tails?',
  sides: ['Heads', 'Tails'],
  secret: 'Your votes stay secret.',
  go: 'Flip the coin',
  air: 'Up it goes!',
  heads: 'Heads!',
  tails: 'Tails!',
  again: 'Flip again',
  ok: 'OK, Niki',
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
  fresh: 'New treat: {t}',
  one: 'Good job! One more time and I get this: {t}.',
  more: 'Good job! {n} more times and I get this: {t}.',
  others: 'Good job! The other games still have treats for me.',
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
  none: 'I get treats when you play. Look at all these!',
  count: '{n} of {all} treats.',
  on: 'On',
  off: 'Put away',
  locked: 'Locked',
  far: '{n} of {all}',
  // How to unlock a treat: once, or {n} times
  how: {
    flip: ['Flip the coin', 'Flip the coin {n} times'],
    ask: ['Ask the ball', 'Ask the ball {n} times'],
    fetch: ["Do one of Niki's ideas", "Do {n} of Niki's ideas"],
    draw: ['Finish a drawing', 'Finish {n} drawings'],
  },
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
  mood: 'What are you in the mood for?',
  moods: { f: 'Funny', c: 'Cozy', e: 'Exciting', s: 'Scary', b: 'Short', n: 'Something new' },
  place: 'Stay in or go out?',
  places: { i: 'At home', o: 'Out' },
  surprise: 'Surprise us',
  surpriseAlone: 'Surprise me',
  events: 'Look up events nearby',
  eventsWhere: 'Opens a web search in your browser.',
  eventsSearch: 'events near me this weekend',
  films: 'Our own films',
  filmsCount: 'Our own films ({n})',
  filmsNone: 'Tell me films you want to see. I keep them on this device.',
  filmsSome: '{n} films of your own. Shall I fetch one?',
  filmGo: 'Fetch a film, Niki',
  filmType: 'A film title',
  filmFile: 'Add films from a file',
  filmFileHint: 'Your IMDb list, or a list with one title on each line.',
  filmGot: 'Got it: {t}.',
  filmAdded: 'Got it! New films: {n}.',
  filmNoneNew: 'No new films in there.',
  filmUnread: "I can't read that file. Try a CSV or text file.",
  minutes: '{n} min',
  imdb: 'See it on IMDb',
  noFilms: 'Nothing left for that. Try another mood.',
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
  ask: 'Think of a question. Take your time, then roll the ball.',
  go: 'Roll the ball',
  rolling: 'Rolling, rolling...',
  stopped: 'The ball has stopped.',
  again: 'Ask again',
  ok: 'OK, Niki',
};

(window.WORDS = window.WORDS || {}).en = { WATCH, HANG, PROMPTS, HINTS, CARD_RULES, MIX, ANSWERS, SWAP, TRICKS, NAMES, HOME, OR, FLIP, TREATS, TREAT, LISTEN, VOICE, MENU, PLACES, THINGS, PLAYERS, VISITOR, COMMON, FETCH, DRAW, ASK };
}
