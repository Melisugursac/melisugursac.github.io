// Tutte le parole di Niki in italiano. Cambia o aggiungi righe qui; non serve toccare altri file.
// Le parole tra {parentesi graffe} le riempie il gioco: lasciale come sono.
{
// Un'idea che comincia con + ha bisogno di almeno due persone. Niki la salta quando si gioca da soli.
// f divertente, c rilassante, e avvincente, s di paura, b breve, n diverso. Poi |, poi il titolo. Stesso ordine dell'inglese. I film delle liste di IMDb non possono stare qui, vedi films.js.
const WATCH = `c|La città incantata
fc|Paddington 2
f|Grand Budapest Hotel
fe|Cena con delitto
fe|Everything Everywhere All at Once
fc|La storia fantastica
c|Il favoloso mondo di Amélie
c|Ratatouille
fc|Selvaggi in fuga
fs|Vita da vampiro
se|Parasite
fe|Ritorno al futuro
c|L’isola dei cani
cb|Il mio vicino Totoro
f|Signori, il delitto è servito
es|Jurassic Park
c|The Truman Show
s|Coraline e la porta magica
f|A qualcuno piace caldo
c|Stregata dalla luna
se|Alien
fc|Mamma Mia!
e|Spider-Man: Un nuovo universo
fb|Campioni di razza
se|La finestra sul cortile
cn|Hong Kong Express
c|Cantando sotto la pioggia
c|Kiki: consegne a domicilio
e|Il quinto elemento
fe|Galaxy Quest
fbe|Wallace & Gromit: I pantaloni sbagliati
fc|Little Miss Sunshine
s|Scappa: Get Out
f|School of Rock
f|Piume di struzzo
s|The Others
s|Il sesto senso
s|A Quiet Place
fs|Ghostbusters
fs|Beetlejuice
fcb|Toy Story
fcb|Fantastic Mr. Fox
cb|Frances Ha
e|Un film su una rapina
cn|Un documentario con le balene
n|+Un film dell’anno in cui è nata una persona di voi due
n|+Un film in una lingua che non parlate
nb|Il primo episodio di qualcosa di nuovo
cb|Tre episodi di una vecchia serie preferita
n|Un film in bianco e nero
fe|Un pessimo film catastrofico
cb|Una gara di torte
fb|Uno spettacolo comico
n|Il film di un concerto
fc|Un musical, cantare è permesso
e|Un giallo, con ipotesi ad alta voce
n|Un film d’animazione per grandi
b|Un film sotto i 90 minuti
c|Un film con un cane
c|Un film che amavi a dieci anni
nb|Un documentario su qualcosa di minuscolo
e|Un film in tribunale
e|Un western
n|+Un film che l’altra persona deve assolutamente vedere
bn|Cortometraggi finché arriva il sonno
c|Un programma di viaggi, poi si organizza il viaggio
s|Un film di paura a luci spente
fb|Un quiz, contando i punti
e|Un film nello spazio
fc|Una commedia romantica con la scena in aeroporto
n|Un film di chi non hai mai visto niente
n|Un film scelto solo dalla locandina`.split('\n');

// i a casa, o fuori. Poi |, poi l'idea. Stesso ordine dell'inglese.
const HANG = `o|Portare Niki a passeggio in un posto nuovo
i|Pancake per cena
o|Cercare i ravioli più buoni a meno di 20 minuti
i|Picnic sul pavimento del salotto
o|Andare in un museo e scegliere una cosa da rubare
i|+Gioco da tavolo, chi perde lava i piatti
o|Prendere un autobus fino al capolinea
i|Cucinare un piatto di un paese mai visitato
o|+In libreria: scegliete un libro l’uno per l’altra
o|Un gelato, con qualsiasi tempo
i|Costruire una capanna di coperte
o|Guardare il tramonto da un posto alto
i|Fare un puzzle
o|Un mercatino con pochissimi soldi
i|Pizza fatta in casa
o|Andare a nuotare
o|+Giocare a carte in un bar
i|Fare i biscotti e regalarne metà
o|Passeggiata fotografica: solo cose rosse
i|Karaoke in cucina
o|+Provare uno sport in cui siete negati
o|Andare in un vivaio e dare un nome alla pianta
i|Telefoni spenti, dischi accesi
i|Scrivere cartoline a tre amici
o|Trovare un parco giochi e salire sull’altalena
i|+Inventare un cocktail, anche senza alcol
o|Prendere il treno fino al paese vicino
io|Insegnare a Niki un trucco nuovo
o|Colazione in un posto mai provato
o|Guardare le stelle con un thermos
i|Cambiare la disposizione di una stanza
o|Andare al bowling
i|+Una playlist insieme, una canzone a testa
o|Visitare l’edificio più antico della zona
o|Cioccolata calda e una lunga passeggiata
i|Vestirsi eleganti per cenare in casa
o|Andare al cinema senza guardare cosa danno
i|Preparare una capsula del tempo
i|Dipingere una piccola cosa in casa
i|Un bagno lungo e a letto presto
i|+Chiamare qualcuno che manca a tutti e due
o|Provare un corso di ceramica
i|Solo stuzzichini, disposti benissimo
o|Andare al mercato e cucinare la cosa più bella
i|Una piccolissima festa da ballo
io|+Scambiarsi il telefono e fare dieci ritratti
o|Visitare un acquario
o|Seguire una strada a caso fino in fondo
i|+Un cruciverba enorme insieme
i|Invitare amici con un’ora di preavviso
i|+Leggere ad alta voce l’uno per l’altra
i|Riparare quella cosa che rimandi sempre
o|Minigolf
o|Andare da qualche parte via acqua
i|Assaggiare tutti i tè che ci sono in casa
i|Organizzare un viaggio che ancora non ti puoi permettere
o|In bici senza meta
i|+Fare i ravioli insieme
i|Guardare vecchie foto
i|Imparare un gioco di prestigio
o|Mangiare nel posto più affollato
i|+Tagliarsi i capelli a vicenda, o almeno minacciarlo
i|Scrivere una canzone sciocca su Niki
i|Non fare assolutamente niente, apposta`.split('\n');

// livello | cosa disegnare | cosa disegna Niki | il suo tocco (le ultime due parole restano in inglese)
const PROMPTS = `0|Una lumaca che trasloca|snail|house
0|Un gatto in ritardo al lavoro|cat|hat
0|Una casa con le gambe|house|legs
0|La tua tazza preferita, ma enorme|cup|small
0|Un pesce col cappello|fish|hat
0|Un robot che annaffia un fiore|robot|flower
0|Una barca piccolissima tra onde grandissime|boat|waves
0|Una nuvola che ha avuto una brutta giornata|cloud|angry
0|Un uccello con le scarpe eleganti|bird|legs
0|Niki che dorme in un posto strano|dog|zzz
0|Un albero pieno di lampade|tree|stars
0|Un fantasma al supermercato|ghost|hat
0|La luna in vacanza|moon|shades
0|Una macchina fatta di pane|car|steam
0|Un fiore che ha un segreto|flower|eyes
0|Una scarpa che cerca l’altra|shoe|eyes
0|Un mostro che ha paura dei topi|monster|sweat
1|La tua colazione, ma cattiva|egg|angry
1|Un gatto fatto solo di triangoli|cat|angry
1|Una casa con i mobili fuori|house|flower
1|Una tazza di tè con dentro una tempesta|cup|waves
1|Un pesce tassista|fish|wheels
1|Il primo compleanno di un robot|robot|hat
1|Un albero che cresce all’ingiù|tree|flip
1|Un uccello che costruisce un grattacielo|bird|house
1|Niki in un quadro antico, vestita da re|dog|crown
1|Un fantasma che ha paura delle persone|ghost|sweat
1|La porta di casa della luna|moon|house
1|Una macchina molto sensibile|car|eyes
1|Una scarpa che è anche un albergo|shoe|house
1|Il ritratto di famiglia di un mostro|monster|crown
1|Una lumaca in una gara di velocità|snail|wheels
1|Un fiore in palestra|flower|legs
1|Una barca che odia l’acqua|boat|legs
1|Una nuvola col vestito della festa|cloud|hat
2|+Ritraetevi a vicenda, senza guardare il foglio|face|flip
2|+Voi due come animali|cat|crown
2|La tua faccia, a memoria|face|eyes
2|Quello che c’è dietro di te adesso, senza girarti|monster|eyes
2|+Chi ti sta accanto, tra 50 anni|face|shades
2|Una stanza che ti manca|house|steam
2|La giornata di oggi, come creatura|monster|waves
2|Una canzone, come paesaggio|tree|waves
2|La tua mano che tiene qualcosa di impossibile|hand|stars
2|+Ritraetevi a vicenda con l’altra mano|face|hat
2|Un sogno che ricordi ancora|moon|eyes
2|+Voi due visti da Niki|face|legs
2|Il tuo orgoglio più grande, come trofeo|cup|crown
2|+Il primo posto dove vi siete visti, dall’alto|tree|house
2|Una paura, vestita in modo ridicolo|ghost|crown
2|La mappa della tua giornata perfetta|boat|stars`.split('\n').map(l=>{const[a,b,c,d]=l.split('|');return{level:+a,text:b,sub:c,twist:d}});

const HINTS = ['Fai una cosa decisamente troppo grande.','Aggiungi una seconda luce.','Nascondimi in un angolo, piccola piccola.','Riempi una zona di puntini.','Metti una faccia a qualcosa.','Gira il foglio sottosopra e continua.','Aggiungi il brutto tempo.','Disegna quello che c’è appena fuori dal bordo.','Fai una linea molto più spessa.','Aggiungi qualcuno che non è per niente colpito.','Metti una fantasia sulla parte più vuota.','Aggiungi una scala. Fidati di me.','Fai fare all’ombra qualcos’altro.','Lascia vuoto il prossimo pezzo. Il vuoto va bene.','Aggiungi uno spuntino.','Mettici una porta.','Ripeti tre volte la forma che ti piace di più.','Scrivi una parola da qualche parte.'];

// Le sfide di disegno hanno una di queste regole. Il miscuglio: chi + cosa + dove.
const CARD_RULES = ['Una sola linea. Non staccare la penna.','Solo due colori.','Usa l’altra mano.','Niente linee dritte.','Riempi tutto il foglio.','Solo triangoli e cerchi.','+Scambiatevi i fogli ogni due minuti.','+Foglio piegato: metà sopra e metà sotto, senza sbirciare.','Vietate le facce.','Comincia dai bordi.'];
const SWAP = '+Scambiatevi i fogli ogni due minuti.';
const MIX = {
 who:`Un gatto assonnato|cat;Un robot nervoso|robot;Una lumaca vecchissima|snail;Niki|dog;Un mostro solitario|monster;Un fantasma educato|ghost;Un uovo al tegamino|egg;Un pesce|fish;Un uccellino|bird;La luna|moon;Una tazza da tè|cup;Una scarpa sinistra|shoe;Una nuvola scontrosa|cloud;Una casetta|house;Un albero parlante|tree;Una mano gigante|hand`.split(';').map(t=>t.split('|')),
 what:`che impara a ballare|legs;che compie gli anni|hat;che scappa dalla pioggia|sweat;che finge di essere re|crown;che vende gelati|steam;che si addormenta|zzz;che ha un grande segreto|eyes;che indaga su un mistero|shades;che perde una discussione|angry;che coltiva fiori|flower;che guida troppo forte|wheels;che trasloca|house;a testa in giù|flip;che esprime un desiderio|stars;che attraversa l’oceano|waves;che nasconde qualcosa di piccolo|small`.split(';').map(t=>t.split('|')),
 where:'in fondo al mare;in una lavanderia a gettoni;su un tetto di notte;dentro un panino;in aeroporto;nella tua cucina;sul pianeta sbagliato;in un museo;a un matrimonio;in un ascensore minuscolo;in mezzo al traffico;sotto il letto;in una foresta di ombrelli;dal dentista;sopra una torta;nel 1985'.split(';')
};
// La palla: sì, no e forse, con le parole di Niki
const ANSWERS = ['Sì. Lo dice la mia coda.', 'Sì! Vai, vai, vai!', 'Ovviamente sì.', 'Sì, ma porta qualcosa da mangiare.', 'Sento odore di sì.', 'Sì, e portami con te.', 'Un sì grande così. Due zampe su.', 'Sarebbe sciocco non farlo.', 'Sì, ma domani.', 'No. Gli ho abbaiato contro.', 'No, e adesso mi serve un pisolino.', 'Puzza di no.', 'Oggi no.', 'No. Dammi un biscotto, piuttosto.', 'Quell’idea l’ho sotterrata. No.', 'Mmh. Richiedimelo dopo la passeggiata.', 'Questa non la so neanch’io.', 'Lo sai già. Fai quello.', '+Questa la decide {b}.', '+Questa la decide {a}.'];

// Cosa dice Niki quando si tocca un giocatore. {n} è il suo nome.
// Le prime sei sono di un solo personaggio; le ultime tre sono per tutti.
const TRICKS = {
  me: ['Wow, {n} ha fatto un arcobaleno!', 'Un arcobaleno! Si mangia?'],
  vale: ['Luccica! Posso mangiarne una?', 'Falla cadere. Falla cadere. Falla cadere.'],
  short: ['{n} è a testa in giù. O sono io?', 'Lo so fare anch’io. Domani.'],
  bun: ['Bolle! Le mordo tutte.', 'Bolle! Le mie peggiori nemiche!'],
  traveler: ['Cos’altro c’è in quello zaino?', 'C’è anche una salsiccia?'],
  cloak: ['Dove si nasconde {n}?', '{n}? Sento ancora il tuo odore.'],
  throw: ['Lancia! Lancia!', 'Presa! Ancora, {n}!'],
  dance: ['Vai, {n}, vai!', 'Che mosse, {n}. Poi tocca a me.'],
  love: ['{n}, sai di casa.', 'Ancora coccole, per favore.'],
};

// Come si chiama chi gioca finché non sceglie un nome
const NAMES = { a: 'Persona 1', b: 'Persona 2', traveler: 'Viandante', cloak: 'Mantello' };

// Home
const HOME = {
  title: 'Boh',
  hello: 'Bau. Cosa non riusciamo a decidere?',
  back: 'Ciao di nuovo, {names}! Cosa decidiamo?',
  visitorHere: 'C’è {n}! Cosa decidiamo?',
  did: 'L’abbiamo fatto?',
  yes: 'Fatto!',
  no: 'Stavolta no',
  notDone: 'Non fa niente. Vi voglio bene lo stesso.',
  play: 'La mia palla! La mia palla!',
  nap: 'Zzz... salsicce... zzz...',
  and: ' e ',
  tapPlayer: 'Tocca per una magia',
  tapNiki: 'Tocca per farla giocare o dormire',
  menu: 'Menu',
  visitor: '+ Ospite',
  buttons: {
    flip: ['Moneta', 'Testa o croce'],
    fetch: ['Riporta', 'Portaci un’idea'],
    draw: ['Disegna', 'Cosa disegnare'],
    ask: ['Chiedi', 'Qualsiasi domanda'],
  },
};

// Moneta
// Cosa sta tra due opzioni dette a voce, come in "sushi o pizza"
const OR = ['o', 'oppure', 'contro', 'vs', 'vs.'];
const FLIP = {
  ask: 'Testa o croce? Prima si decide cosa vale ogni faccia, poi si lancia.',
  vote: 'Vota in segreto',
  first: '{name}, vota in segreto. Non sbirciate!',
  next: 'Voto preso. Ora tocca a {name}. Testa o croce?',
  sides: ['Testa', 'Croce'],
  secret: 'I vostri voti restano segreti.',
  go: 'Lancia la moneta',
  air: 'Si lancia!',
  heads: 'Testa!',
  tails: 'Croce!',
  again: 'Lancia ancora',
  ok: 'Va bene, Niki',
};

// Regali
const TREATS = {
  bandana: 'Una bandana rossa',
  ball: 'Una pallina da tennis',
  plant: 'Una pianta',
  beret: 'Un basco da artista',
  duck: 'Una papera che fa quac',
  garland: 'Le bandierine',
  bow: 'Un papillon',
  lamp: 'Una lampada da lettura',
  painting: 'Un quadro con una barca',
  rug: 'Un tappeto morbido',
  crown: 'Una piccola corona',
  fishbowl: 'Un pesce di nome Sushi',
  radio: 'Una vecchia radio',
  cactus: 'Un cactus coraggioso',
};
const TREAT = {
  got: 'Per me? {t}! Il giorno più bello di sempre.',
  fresh: 'Nuovo regalo: {t}',
  one: 'Che bello! Ancora una volta e mi arriva questo: {t}.',
  more: 'Che bello! Ancora {n} volte e mi arriva questo: {t}.',
  others: 'Che bello! Gli altri giochi hanno ancora dei regali per me.',
  none: 'Ho tutto quello che un cane può volere. Grattini sulla pancia, per favore.',
  ok: 'Brava Niki',
};

// Voce
// La lingua che il telefono ascolta
const LISTEN = 'it-IT';
const VOICE = {
  listening: 'Ti ascolto. Tocca per finire',
  ears: 'Sono tutta orecchi.',
  hear: 'Sento: {t}',
  missed: 'Non ho capito. Riproviamo?',
  off: 'Qui non riesco a sentirti. Tocca una casella e usa il microfono della tastiera.',
};

// Menu
const MENU = {
  ask: 'Cosa vuoi cambiare?',
  players: 'Chi gioca',
  places: 'Sfondo',
  things: 'I regali di Niki',
  soundOn: 'Suoni accesi',
  soundOff: 'Suoni spenti',
};
const PLACES = { ask: 'Dove andiamo?', park: 'Parco', room: 'Salotto', beach: 'Spiaggia', night: 'Terrazza' };
const THINGS = {
  some: 'Queste sono le mie cose. Toccane una per metterla o toglierla.',
  none: 'Quando si gioca, arrivano i regali. Guarda quanti!',
  count: 'Regali: {n} su {all}.',
  on: 'In uso',
  off: 'Non in uso',
  locked: 'Da sbloccare',
  far: '{n} su {all}',
  // Come si sblocca un regalo: una volta, o {n} volte
  how: {
    flip: ['Lancia la moneta', 'Lancia la moneta {n} volte'],
    ask: ['Chiedi alla palla', 'Chiedi alla palla {n} volte'],
    fetch: ['Realizza un’idea di Niki', 'Realizza {n} idee di Niki'],
    draw: ['Finisci un disegno', 'Finisci {n} disegni'],
  },
  followed: 'Avete dato retta a Niki {n} volte su {all}.',
  room: 'Il quadro, il pesce, la radio e la lampada si vedono in salotto.',
};

// Chi gioca. {n} è il nome di chi gioca.
const PLAYERS = {
  first: 'Bau! Sono Niki. Chi gioca? Scegli un personaggio e un nome.',
  solo: 'Solo tu e io! Scegli il personaggio e il nome.',
  duo: 'Chi è {n}? Tocca il personaggio per cambiarlo.',
  justMe: 'Gioco io',
  two: 'In due',
  name: 'Nome',
  yours: 'Il tuo nome',
  swap: 'Cambia',
  instead: 'Chi gioca, invece?',
  fresh: '+ Nuovo nome',
  forget: 'Dimentica {n}',
  sure: 'Sì, dimentica {n}',
  doneSolo: 'Gioco per conto mio',
  doneDuo: 'Giochiamo insieme',
  next: 'Avanti',
  hintWho: 'Tocca per cambiare chi gioca',
  hintLook: 'Tocca per il prossimo personaggio',
  looks: { me: 'Capelli lunghi', vale: 'Caschetto riccio', short: 'Capelli corti', bun: 'Chignon', traveler: 'Viandante', cloak: 'Mantello col cappuccio' },
};
const VISITOR = {
  ask: 'C’è qualcuno alla porta! Chi è?',
  hi: 'BAU! Ah. È solo {n}. Tieni, ti presto il mio gioco.',
  bye: 'Ciao, {n}! Torna con qualcosa da mangiare.',
  leave: '- Ospite',
};

const COMMON = { back: 'Indietro', home: 'Home' };

// Riporta. {n} è quante ne restano, {t} è un'idea.
const FETCH = {
  ask: 'Vado a prenderne una. Di che tipo?',
  watch: 'Qualcosa da guardare',
  hang: 'Qualcosa da fare',
  own: 'Dalle nostre idee',
  ownMany: 'Bella lista. Ne riporto una?',
  ownFew: 'Dimmi almeno due idee.',
  say: 'Di’ le tue idee',
  label: 'Aggiungi un’idea',
  type: 'O scrivine una',
  add: 'Aggiungi',
  remove: 'Togli {t}',
  go: 'Riportane una, Niki',
  dig: 'Scava scava scava...',
  first: 'E se fosse questa?',
  last: 'Questa. Adesso ho sonno.',
  only: 'Ho trovato solo questa.',
  yes: 'Facciamolo',
  no: 'Riportane un’altra (ancora {n})',
  mood: 'Che voglia c’è stasera?',
  moods: { f: 'Divertente', c: 'Rilassante', e: 'Avvincente', s: 'Di paura', b: 'Breve', n: 'Diverso' },
  place: 'Si resta a casa o si esce?',
  places: { i: 'A casa', o: 'Fuori' },
  surprise: 'Sorprendici',
  surpriseAlone: 'Sorprendimi',
  events: 'Cerca eventi qui vicino',
  eventsWhere: 'Apre una ricerca web nel browser.',
  eventsSearch: 'eventi vicino a me questo weekend',
  films: 'I nostri film',
  filmsCount: 'I nostri film ({n})',
  filmsNone: 'Dimmi i film che volete vedere. Li tengo su questo dispositivo.',
  filmsSome: 'I vostri film sono {n}. Ne riporto uno?',
  filmGo: 'Portaci un film, Niki',
  filmType: 'Il titolo di un film',
  filmFile: 'Aggiungi film da un file',
  filmFileHint: 'La tua lista di IMDb, o un elenco con un titolo per riga.',
  filmGot: 'Preso: {t}.',
  filmAdded: 'Presi! Film nuovi: {n}.',
  filmNoneNew: 'Lì dentro non ci sono film nuovi.',
  filmUnread: 'Non riesco a leggere quel file. Prova con un file CSV o di testo.',
  minutes: '{n} min',
  imdb: 'Apri su IMDb',
  noFilms: 'Per questo non ho più niente. Prova con un’altra voglia.',
};

// Disegna. {t} è cosa disegnare, {r} è la regola.
const DRAW = {
  ask: 'La carta c’è? Vuoi una sfida o ti mescolo un’idea?',
  challenge: ['Sfida', 'Un’idea con una regola da rispettare'],
  mixer: ['Miscuglio', 'Chi, cosa e dove, tutto mescolato'],
  dare: 'Quale hai il coraggio di fare?',
  levels: ['Facile', 'Strana', 'Coraggiosa'],
  rule: 'Regola: {r}',
  others: 'Altre sfide',
  tapLine: 'Tocca una riga per cambiarla.',
  parts: ['Chi', 'Cosa', 'Dove'],
  mixAll: 'Mescola tutto',
  useMix: 'Disegna questo',
  time: '"{t}." Quanto tempo abbiamo?',
  five: 'Cinque minuti',
  fifteen: 'Quindici minuti',
  noRush: 'Senza fretta',
  go: '{t}. Via! Se ti blocchi, toccami.',
  stuck: 'Aiuto, Niki',
  done: 'Finito',
  doneAlone: 'Finito',
  swap: 'BAU! Scambiatevi i fogli!',
  more: 'Con calma.',
  show: 'Giù le matite! Al tre, mostrate i disegni. Uno, due, tre!',
  showAlone: 'Giù la matita! Fammi vedere. Ooh.',
  yours: 'Adesso il tuo, Niki',
  yoursAlone: 'Adesso il tuo, Niki',
  niki: '"{t}", di Niki. Tenevo la matita in bocca.',
  did: 'Fatto!',
  again: 'Un altro disegno',
};

// Chiedi
const ASK = {
  ask: 'Pensa a una domanda, con calma. Poi fai rotolare la palla.',
  go: 'Fai rotolare la palla',
  rolling: 'Rotola, rotola...',
  stopped: 'La palla si è fermata.',
  again: 'Chiedi ancora',
  ok: 'Va bene, Niki',
};

(window.WORDS = window.WORDS || {}).it = { WATCH, HANG, PROMPTS, HINTS, CARD_RULES, MIX, ANSWERS, SWAP, TRICKS, NAMES, HOME, OR, FLIP, TREATS, TREAT, LISTEN, VOICE, MENU, PLACES, THINGS, PLAYERS, VISITOR, COMMON, FETCH, DRAW, ASK };
}
