// Must run on older iPhones (iOS 13.4 and up): no ??=, Object.hasOwn or .at(),
// and functions go in (()=>{ })() and not in a bare { }, where Safari of that time loses their variables. The other files too.
// Boh, the web version: the rules, the scene and the screens. Words are in words-en.js and words-it.js, pictures in art.js.
(()=>{
const $=s=>document.querySelector(s), esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const still=matchMedia('(prefers-reduced-motion:reduce)');
const today=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const rnd=n=>{const a=new Uint32Array(1),lim=Math.floor(2**32/n)*n;do crypto.getRandomValues(a);while(a[0]>=lim);return a[0]%n};
const sample=(list,n)=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)};

// What Niki remembers (G) and what is on screen now (S)
const KEY='boh1';
let G={treats:{},picks:{},recent:[],visitor:null,sound:true,pending:null,scene:'park',own:[],lang:null,people:{},cast:{a:{id:'p-a',av:'me',name:''},b:{id:'p-b',av:'vale',name:''},solo:false,at:0}}, S={v:'home'}, tick=0, ping={};
// The language chosen in Menu, or else the first one of the phone's that Niki speaks
const LANGUAGES=[['en','English'],['it','Italiano']];
let lang='en',T=WORDS.en;
function speak(){lang=[G.lang,...(navigator.languages||[navigator.language])].map(l=>String(l||'').slice(0,2).toLowerCase()).find(l=>Object.keys(WORDS).includes(l))||'en';T=WORDS[lang];document.documentElement.lang=lang}
const fill=(line,v)=>line.replace(/\{(\w+)\}/g,(all,k)=>v[k]??all);
// The players' own films have their own place, because a long list would slow down every save
let films=[];
const setFilms=l=>{films=l;try{localStorage.setItem(KEY+'-films',JSON.stringify(l))}catch{}};
const filmName=f=>FILMS.name(f,lang);
// Our own films for this mood, without those already watched
const filmsFor=mood=>{const done=new Set(Object.values(G.picks).filter(p=>p.did).map(p=>p.what));return films.filter(f=>FILMS.fits(f,mood)).map(filmName).filter(t=>!done.has(t))};
// Lines such as 'fc|Title' or 'o|+Title': those with this letter, or all of them without one
const tagged=(list,tag='')=>list.flatMap(l=>{const at=l.indexOf('|');return l.slice(0,at).includes(tag)?[l.slice(at+1)]:[]});
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify({G,S,at:Date.now()}))}catch{}};
const visitor=()=>G.visitor&&G.visitor.day===today()?G.visitor.kind:null;
// One or two players; "vis" joins when a visitor is here.
const seats=()=>['a',...(G.cast.solo?[]:['b']),...(visitor()?['vis']:[])];
const players=seats;
const alone=()=>players().length<2;
// Ideas that start with + need two people
const forUs=(list,text=t=>t)=>alone()?list.filter(t=>text(t)[0]!=='+'):list, plain=t=>t.replace(/^\+/,'');
const avatar=p=>p==='vis'?(visitor()||'traveler'):G.cast[p].av;
const label=p=>p==='vis'?T.NAMES[avatar(p)]:(G.cast[p].name||T.NAMES[p]);
// Everyone who has played, by id.
const remember=()=>{for(const s of['a','b']){const{id,av,name}=G.cast[s],o=G.people[id];if(name&&!(o&&o.name===name&&o.av===av)){G.people[id]={name,av,at:Date.now()}}}};
const before=()=>Object.entries(G.people).filter(([id])=>id!==G.cast.a.id&&(G.cast.solo||id!==G.cast.b.id)).sort((x,y)=>y[1].at-x[1].at);
const blank=()=>({id:'p'+Date.now(),av:AVATARS[rnd(4)],name:''});
const saveCast=()=>{G.cast.at=Date.now();remember();store()};

// Sound: little square-wave blips, only after a tap
let ac;
function beep(notes,type='square'){if(!G.sound)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();let t=ac.currentTime+.01;
  for(const[f,d]of notes){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.06,t);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d);t+=d}}catch{}}
// Two happy yips: each jumps up in pitch, then drops a little. Soft wave, so it never buzzes
function yip(){if(!G.sound)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();yips(ac,ac.currentTime+.01)}catch{}}
function yips(ac,t){for(const[f,at]of[[620,0],[740,.15]]){const o=ac.createOscillator(),g=ac.createGain(),s=t+at;o.type='triangle';
  o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(f*1.9,s+.045);o.frequency.exponentialRampToValueAtTime(f*1.25,s+.11);
  g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.16,s+.015);g.gain.exponentialRampToValueAtTime(.0001,s+.12);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+.13)}}
const snd={tap:()=>beep([[520,.05]]),bark:yip,trick:()=>beep([[523,.08],[659,.08],[784,.08],[988,.16]],'triangle'),throw:()=>{beep([[500,.06],[700,.06],[900,.08]],'triangle');setTimeout(yip,900)},
  dance:()=>beep([523,523,659,784,659,523,587,698,880,698,587,784,1047].map(f=>[f,.2]),'triangle'),love:()=>beep([[659,.15],[784,.15],[1047,.35]],'sine'),nap:()=>beep([[392,.18],[330,.18],[262,.35]],'sine'),win:()=>beep([[523,.09],[659,.09],[784,.09],[1047,.2]]),dig:()=>beep([[140,.06],[110,.06],[160,.06]]),coin:()=>beep([[988,.07],[1319,.25]]),
  whoosh:()=>beep([[300,.05],[450,.05],[675,.05],[1010,.09]],'triangle'),spin:()=>beep([[1400,.03]],'sine'),heart:()=>beep([[92,.09],[70,.12]],'triangle'),land:()=>beep([[988,.07],[1319,.12],[1568,.12],[2093,.35]])};

// Dialog box
let full='',shown=0;
function say(t){if(t===full)return;full=t;shown=still.matches?t.length:0;$('#live').textContent=t;$('#txt').textContent=t.slice(0,shown)}

// ---------- voice ----------
// Uses the browser's own listener. Where there is none, Niki points at the keyboard's microphone.
let ear=null,deaf=false;const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const clean=t=>{t=t.trim().replace(/[.!?\s]+$/,'');return t.charAt(0).toUpperCase()+t.slice(1)};
const splitOr=t=>{const or='(?:'+T.OR.map(o=>o.replace('.','\\.')).join('|')+')\\s+';return t.split(new RegExp('\\s*[,;]\\s*(?:'+or+')?|\\s+'+or,'i')).map(clean).filter(Boolean)};
function micUI(on){const m=$('[data-do="mic"]');if(m){m.classList.toggle('live',on);m.lastChild.textContent=on?T.VOICE.listening:m.dataset.label}}
function hear(done){
  if(ear){ear.stop();return}
  if(deaf||!SR){say(T.VOICE.off);$('#ui input')?.focus();return}
  const at=S.v;let text='',over=false;
  const end=()=>{if(over)return;over=true;ear=null;micUI(false);if(S.v!==at)return;if(text.trim())done(text.trim());else if(!deaf)say(T.VOICE.missed)};
  const fail=e=>{if(/not.?allowed|not_granted|service|audio-capture|unavailable/.test(e?.code||e?.name||e?.error||e?.message||'')){deaf=true;say(T.VOICE.off)}end()};
  const r=new SR();r.lang=T.LISTEN;r.interimResults=true;r.onresult=e=>{text=[...e.results].map(x=>x[0].transcript).join(' ');say(fill(T.VOICE.hear,{t:text}))};r.onend=end;r.onerror=fail;ear={stop:()=>r.stop()};try{r.start()}catch(e){fail(e)}
  if(ear){micUI(true);say(T.VOICE.ears)}
}
const HEARD={
 'fetch.own'(t){splitOr(t).forEach(addOwn);draw()},
};
const addOwn=t=>{t=clean(t).slice(0,60);if(t&&!G.own.includes(t)&&G.own.length<20){G.own.push(t);saveCast()}};

// ---------- scene ----------
// The picture fills the whole window. The open part, between the top bar and the buttons, runs from TOP to FLOOR,
// and everyone stands inside a stage (from OX, CW wide): the column of the buttons, or the middle of a wide window.
const cv=$('#c'),cx=cv.getContext('2d');let W=125,H=100,X=3,OX=0,CW=125,TOP=0,FLOOR=100;
const wide=matchMedia('(min-width:760px) and (min-height:501px)');
// On a wide window everyone grows with it. The size depends on the window only, so it stays the same on every screen
const wideX=()=>Math.max(4,Math.min(10,Math.floor((innerHeight-255)/85),Math.floor(innerWidth/140)));
function fit(){const big=wide.matches&&wideX();$('#scene').style.minHeight=(62*(big||3)+$('#over').offsetHeight+(turn()?24:0))+'px';
  const b=$('#scene').getBoundingClientRect(),dpr=window.devicePixelRatio||1;X=Math.round((big||(b.width>=400&&b.height-$('#over').offsetHeight>=330?4:3))*dpr)/dpr;
  const w=Math.ceil(innerWidth/X),h=Math.ceil(innerHeight/X),now=[w,h,b.left,b.top,b.width,b.height].join();
  if(W&&now===cv.dataset.fit)return;cv.dataset.fit=now;W=w;H=h;CW=Math.min(b.width/X,big?170:1e3);OX=(b.left+b.width/2)/X-CW/2;TOP=Math.round(b.top/X);FLOOR=Math.round(b.bottom/X);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}cv.style.width=W*X+'px';cv.style.height=H*X+'px';cx.imageSmoothingEnabled=false;people();paint()}
const feetAt=()=>FLOOR-(FLOOR-TOP>110?15:10);
const spots=()=>{const ps=players(),at=ps.length>2?{niki:.405,a:.13,b:.68,vis:.89,r:.68}:ps.length>1?{niki:.5,a:.17,[ps[1]]:.83,r:.83}:{niki:.64,a:.28,r:1};const o={};for(const k in at)o[k]=Math.round(OX+CW*at[k]);return o};
const pt=(x,y,w,h,c)=>{cx.fillStyle=P[c]||c;cx.fillRect(Math.round(x),Math.round(y),w,h)};
const put=(sp,x,feet)=>cx.drawImage(sp,Math.round(x-sp.width/2),Math.round(feet-sp.height));
// Tapping Niki: she plays with her ball, or takes a nap. Not while she is busy with something.
const busy=()=>/^(flip\.toss|fetch\.dig|ask\.roll|draw\.run|draw\.niki)$/.test(S.v);
const doing=()=>Date.now()<(ping.until||0)&&!busy()?ping.act:'';
// Tapping a player: first the trick of their avatar, then ball, dance and cuddles, and round again
const heart=(x,y)=>{pt(x,y,2,1,'r');pt(x+3,y,2,1,'r');pt(x,y+1,5,1,'r');pt(x+1,y+2,3,1,'r');pt(x+2,y+3,1,1,'r')};
const note=(x,y,c)=>{pt(x,y,1,6,c);pt(x,y,3,2,c);pt(x-2,y+4,3,2,c)};
const puff=(x,y,k)=>{for(let i=0;i<9;i++){const r=4+k*1.6,s=Math.max(1,5-Math.floor(k/3));pt(x+Math.cos(i*.7)*r-s/2,y+Math.sin(i*.7)*r*1.4-s/2,s,s,i%2?'w':'s')}};
function trickBack(act,x,nx,feet,t){if(act!=='me')return; // the rainbow goes behind everyone
  const m=(x+nx)/2,r=Math.abs(nx-x)/2+6,n=Math.min(1,t/16),d=Math.sign(nx-x);
  ['r','O','y','G','u','v'].forEach((c,i)=>{const q=r+6-i*2;for(let a=0;a<=n*90;a++){const f=a/90*Math.PI;pt(m-d*Math.cos(f)*q,feet-14-Math.sin(f)*q,2,2,c)}});
  if(n<1){const f=n*Math.PI;put(thing('pencil'),m-d*Math.cos(f)*r+6,feet-2-Math.sin(f)*r)}}
function trickFront(act,x,nx,feet,t){const d=Math.sign(nx-x);
  if(act==='vale')for(let i=0;i<3;i++){const a=t*.35+i*2.1,cx=x+Math.cos(a)*11,cy=feet-31+Math.sin(a)*15;put(thing('coinS'),cx,cy+15)}
  if(act==='bun')for(let i=0;i<7;i++){const k=(t-i*4)/22;if(k<0||k>1)continue;put(thing(i%2?'bubbleS':'bubbleL'),x+d*(8+k*34),feet-14-Math.sin(k*3+i)*12-k*8)}
  if(act==='traveler'){const l=['duck','cactus','fishbowl','radio'],k=t%9;put(thing(l[Math.floor(t/9)%4]),x+d*16,feet-6-Math.min(k*3,12))}
  if(act==='cloak'){if(t<8)puff(x,feet-24,t);if(t>=24&&t<32)puff(x,feet-24,t-24);if(t>=8&&t<24&&t%7){pt(x-5,feet-34,10,4,'k');pt(x-4,feet-33,2,2,'y');pt(x+2,feet-33,2,2,'y')}}
  if(act==='throw'){const k=t<10?t/10:t<20?1:Math.max(0,1-(t-20)/10),bx=x+d*8+(nx-d*4-x-d*8)*k,by=feet-(t<10?20+Math.sin(k*Math.PI)*22-k*2:t<20?18-0:Math.abs(Math.sin(k*9))*7-3);put(thing('ball'),bx,by+3)}
  if(act==='dance')for(let i=0;i<4;i++){const k=(t/16+i/4)%1;note(x+(i%2?14:-15)+Math.round(Math.sin(t*.3+i)*2),feet-22-k*28,['y','p','w','u'][i])}
  if(act==='love')for(let i=0;i<5;i++){const k=(t/20+i/5)%1;heart((x+nx)/2-2+Math.round(Math.sin(i*2.4+t*.1)*9),feet-14-k*36)}}
const has=id=>G.treats[id]?.on;
function scenery(feet){
  const fl=feet-15,t=still.matches?0:tick,wall=G.scene==='room';cx.drawImage(backdrop(G.scene,W,H,fl,TOP),0,0);
  if(G.scene==='park'&&fl>50)for(let i=0;i<Math.max(3,W/45);i++){const[y,w]=[[14,16],[26,12],[8,10]][i%3],x=(i*47+(i%3)*9+Math.floor(t/12))%(W+30)-24;pt(x,TOP+y,w,4,'w');pt(x+3,TOP+y-2,w-7,2,'w')}
  if(G.scene==='night')for(let i=0;i<W/25;i++)if((Math.floor(t/5)+i*3)%8<2)pt((i*31+17)%W,(i*13+9)%Math.max(8,fl-40),1,3,'w');
  if(G.scene==='beach'){const y=fl-3+Math.round(Math.sin(t/14));for(let x=0;x<W;x+=3)pt(x,y+Math.round(2*Math.sin(x/14)),3,1,'w')}
  if(has('garland'))for(let i=-6;i<W+12;i+=24)cx.drawImage(thing('garland'),i,TOP-9);
  if(wall&&fl>66){const b=Math.max(14,fl-92);if(has('painting'))put(thing('painting'),W/2-46,b+38);if(has('fishbowl'))put(thing('fishbowl'),W/2+7,b+39);
    if(has('radio')){put(thing('radio'),W/2+47,b+36);pt(W/2+34,b+35,26,2,'#5f3823')}}
  if(wall&&has('lamp')&&feet>70)put(thing('lamp'),(spots().niki+spots().r)/2+2,feet-9);
  if(has('rug')&&H-feet>4)cx.drawImage(thing('rug'),Math.round(spots().niki-28),feet-20,56,34);
}
function paint(){if(S.v==='flip.toss')return;if(S.v==='flip.end')paintFilm();else paintScene()}
function paintScene(){
  const feet=feetAt(),sp=spots(),ps=players(),now=Date.now(),mv=!still.matches;
  scenery(feet);
  if(S.v==='draw.niki'){const d=doodle(S.card.sub,S.card.twist,mv?Math.floor(tick/4)%2:0),big=FLOOR-TOP>=122?2:1,w=54*big,x=Math.round(OX+CW/2-w/2),y=Math.max(1,Math.round((TOP+FLOOR)/2-29*big));pt(x+2,y+2,w,58*big,'k');cx.drawImage(d,x,y,w,58*big);return}
  const blink=n=>mv&&(tick+n*17)%46<2?1:0,active=turn(),cheer=now<(ping.cheer||0),l=(sp.a+sp.niki)/2,r=(sp.niki+sp.r)/2;
  const act=doing(),run=act==='play'&&mv?Math.sin(tick*.22):0,
    who=T.TRICKS[act]&&ps.includes(ping.who)?ping.who:null,tt=mv?tick-ping.from:act==='cloak'?12:14,toward=who?Math.sign(sp[who]-sp.niki):0;
  if(who)trickBack(act,sp[who],sp.niki,feet,tt);
  if(has('plant')&&feet>70)put(thing('plant'),l,feet-9);
  if(has('cactus')&&feet>70&&!(G.scene==='room'&&has('lamp')))put(thing('cactus'),r+1,feet-9);
  ps.forEach((p,i)=>{if(p===who){let x=sp[p],y=feet+1,o={blink:blink(i+1),cheer:act==='throw'?+(tt<5):act==='bun'||act==='traveler'?0:1};
      if(act==='cloak'&&tt>=6&&tt<26)return;
      if(act==='dance'&&mv){x+=Math.round(Math.sin(tt*.45)*4);y-=Math.abs(Math.round(Math.sin(tt*.9)*3));o.cheer=Math.floor(tt/4)%2}
      if(act==='love')x-=toward*3;
      const sp2=person(avatar(p),o);
      if(act==='short'){cx.save();cx.translate(Math.round(x)+(mv?Math.round(Math.sin(tt*.5)):0),y);cx.scale(1,-1);cx.drawImage(sp2,-15,0);cx.restore()}else put(sp2,x,y);return}
    const x=sp[p],up=cheer&&mv&&(tick+i*3)%8<4?1:0,sad=false;
    put(person(avatar(p),{blink:blink(i+1),cheer:cheer&&!sad?1:0,sad:sad?1:0}),x,feet-(sad?0:up)+1);
    if(active===p){const y=feet-53-(mv?Math.floor(tick/4)%2:0);for(let k=0;k<5;k++)pt(x-5+k,y-2+k,11-2*k,2,'k');for(let k=0;k<4;k++)pt(x-3+k,y-1+k,7-2*k,1,'y')}});
  const hop=now<(ping.hop||0)&&mv?Math.abs(Math.round(Math.sin(tick*.8)*5)):0,worn=['bandana','bow','beret','crown'].filter(has).join('+');
  const digging=S.v==='fetch.dig';
  if(act==='nap'){put(nikiNap(worn,mv?Math.floor(tick/9)%2:0),sp.niki+4,feet+1);
    for(let i=0;i<2;i++){const k=mv?(tick/50+i/2)%1:i/2+.2,n=k<.5?5:6,x=Math.round(sp.niki+15+k*6),y=Math.round(feet-25-k*20);
      for(const[u,v,c]of[[1,0,'k'],[-1,0,'k'],[0,1,'k'],[0,-1,'k'],[0,0,'w']]){pt(x+u,y+v,n,1,c);for(let j=0;j<n;j++)pt(x+u+n-1-j,y+v+j,1,1,c);pt(x+u,y+v+n-1,n,1,c)}}}
  else put(nikiSprite({blink:blink(0),tail:mv?Math.floor(tick/2)%2:0,open:hop||act||cheer||S.v==='home'&&tick%60>30?1:0,worn,look:digging&&mv?(tick%4<2?-1:1):who?toward:Math.round(run)}),sp.niki+Math.round(run*4)+(act==='love'?toward*3:0),feet-hop-(who&&mv&&(act==='dance'||act==='throw'&&tt>7&&tt<20)?Math.abs(Math.round(Math.sin(tt*.6)*4)):0)-(run?Math.abs(Math.round(Math.sin(tick*.6)*4)):0)+(digging&&mv?tick%2:0)+1);
  if(act==='play')put(thing('ball'),sp.niki+Math.round(run*17)+(mv?0:15),feet+7-(mv?Math.abs(Math.round(Math.sin(tick*.35)*12)):0));
  else if(has('ball')&&act!=='throw')put(thing('ball'),l+1,feet+6);if(has('duck'))put(thing('duck'),r,feet+6);
  if(who)trickFront(act,sp[who],sp.niki,feet,tt);
  if(digging&&mv)for(let i=0;i<9;i++)pt(sp.niki-22+(i*19+tick*7)%44,feet-((tick*3+i*11)%26),2,2,i%2?'d':'O');
  if(S.v==='fetch.one')put(thing('bone'),sp.niki,feet+9);
  if((S.v==='flip'||S.v==='vote'))put(thing('coin'),sp.niki,feet+8);
  if(S.v.startsWith('ask')){const roll=S.v==='ask.roll'&&mv?Math.round(Math.sin(tick*.9)*13):0;put(thing('eight'),sp.niki+roll,feet+10)}
  if(S.v==='draw.run'){const ex=sp.niki,y=feet-13;pt(ex-12,y-1,24,18,'k');pt(ex-11,y,22,14,'w');pt(ex-13,y+14,26,3,'l');
    const n=mv?tick%60:14;for(let i=0;i<n;i++)pt(ex-9+i%18,y+3+Math.floor(i/18)*4+Math.round(Math.sin(i*1.7)),1,1,'r');cx.drawImage(thing('pencil'),ex-14+n%18,y-22+Math.floor(n/18)*4,24,30)}
}
const turn=()=>S.v==='players'?S.who:S.v==='vote'?players()[S.i]:null;
function people(){if(S.v==='draw.niki'||S.v.startsWith('flip.')){$('#who').innerHTML='';return}const sp=spots(),a=turn(),b=$('#scene').getBoundingClientRect(),h=Math.min(wide.matches?(50+FLOOR-feetAt())*X:50*X+24,b.height-4),w=(players().length>2?26:32)*X,ov=$('#over');
  ov.style.bottom=Math.max(0,Math.min(h+(FLOOR-TOP>110&&!wide.matches?5*X:0),b.height-ov.offsetHeight))+'px';
  $('#who').innerHTML=players().map(p=>{const act=p!=='vis'&&S.v==='players'?(p===S.who?'look':'who'):'trick',n=label(p);
    return`<button id="w-${p}" style="left:${sp[p]*X-b.left}px;height:${h}px;width:${w}px" class="${a===p?'on':''}" data-do="${act}" data-arg="${p}" aria-label="${esc(n+'. '+({who:T.PLAYERS.hintWho,look:T.PLAYERS.hintLook}[act]||T.HOME.tapPlayer))}"><span>${esc(n)}</span></button>`}).join('')+
  `<button id="w-niki" style="left:${sp.niki*X-b.left}px;height:${h}px;width:${34*X}px" data-do="pet" aria-label="Niki. ${S.v==='draw.run'?T.DRAW.stuck:T.HOME.tapNiki}"><span>Niki</span></button>`}

// ---------- the coin ----------
// Fills the whole window. The side is drawn by chance before the coin leaves the ground; the film only shows it.
const FILM={up:600,slow:3300,edge:3950,land:4100,end:4400};
let film=0,rays=null,faces=null,homeView=null,beat=0;
const clamp=x=>Math.min(1,Math.max(0,x));
function coinFace(side){const c=document.createElement('canvas');c.width=c.height=97;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const disc=(r,col,dx=0,dy=0)=>{x.fillStyle=P[col]||col;for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt((r+.4)**2-j*j));x.fillRect(48-w+dx,48+j+dy,w*2+1,1)}};
  disc(48,'k');disc(46,'y');disc(43,'O');disc(41,'#ffe08a',-1,-1);disc(40,'y');
  for(let i=0;i<28;i++){const a=i/28*Math.PI*2;x.fillStyle=P.O;x.fillRect(Math.round(48+Math.cos(a)*37)-1,Math.round(48+Math.sin(a)*37)-1,2,2)}
  if(side)x.drawImage(thing('bone'),48-36,48-46,72,90);else x.drawImage(sprite('coinhead',35,35,a=>nikiHead(a,{open:1}),true,4),48-35,48-37,70,70);
  return c}
// Light rays from the middle, dark while the coin turns and golden once it has landed. Only inside radius "open".
function drawRays(mx,my,open,turnBy,gold){ // gold: how far the golden part reaches, 0 while the coin turns
  if(rays?.w!==W||rays.h!==H||rays.mx!==mx||rays.my!==my){const c=document.createElement('canvas');c.width=W;c.height=H;const n=W*H,ang=new Float32Array(n),far=new Float32Array(n);
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){ang[j*W+i]=Math.atan2(j-my,i-mx)/Math.PI/2+1;far[j*W+i]=Math.hypot(j-my,i-mx)}
    const x=c.getContext('2d'),img=x.createImageData(W,H);rays={w:W,h:H,mx,my,c,x,img,px:new Uint32Array(img.data.buffer),ang,far}}
  const hex=c=>(255<<24|parseInt(c.slice(5,7),16)<<16|parseInt(c.slice(3,5),16)<<8|parseInt(c.slice(1,3),16))>>>0;
  const [d,l,n]=(gold?['#6a4198','#8a5cb8','#f8cc4c']:['#1b1426','#2a1f3d','#3a2c4d']).map(hex),{px,ang,far}=rays,near=gold||Math.min(W,H)*.3;
  for(let i=0;i<px.length;i++)px[i]=far[i]>open?0:(ang[i]+turnBy)*14%1<.5?far[i]<near?n:l:d;
  rays.x.putImageData(rays.img,0,0);cx.drawImage(rays.c,0,0)}
function coinAt(x,y,r,turned){faces=faces||[coinFace(0),coinFace(1)];
  const c=Math.cos(turned),h=Math.max(1,Math.round(Math.abs(c)*r*2)),w=Math.round(r*2),thick=Math.round(Math.abs(Math.sin(turned))*r*.2),x0=Math.round(x-r),y0=Math.round(y-h/2);
  // the coin's edge: copies of its outline behind the face
  if(thick){for(let k=thick;k>0;k--){const yy=y0-Math.round(thick/2)+k;cx.fillStyle=k===thick?P.k:k%3?P.O:P.b;
      if(h<6)cx.fillRect(x0+2,yy,w-4,h);else for(let j=0;j<h;j++){const q=(j+.5)/h*2-1,half=Math.sqrt(1-q*q)*r;cx.fillRect(Math.round(x-half),yy+j,Math.round(half*2),1)}}}
  cx.drawImage(faces[c<0?1:0],x0,y0-Math.round(thick/2),w,h)}
function paintFilm(){
  const now=Date.now(),calm=still.matches,done=S.v==='flip.end',t=done?FILM.end+now-S.land:now-S.start,mx=Math.round(OX+CW/2),my=Math.round((TOP+FLOOR)/2);
  const rest=Math.min(CW*.36,(FLOOR-TOP)*.42),big=Math.max(rest,Math.min(W*.44,H*.36)),side=S.win?Math.PI:0;
  if(calm){drawRays(mx,my,1e4,0,done&&rest*1.5);if(done)coinAt(mx,my,rest,side);return}
  const landed=t>=FILM.land,up=clamp(t/FILM.up),rise=1-(1-up)**3;
  let x=mx,y=my,r=rest,turned=side,shake=0;
  if(!landed){
    const v=homeView,sx=v&&!S.again?v.x:mx,sy=v&&!S.again?v.y:my,sr=S.again?rest:9;
    x=sx+(mx-sx)*rise;y=sy+(my-sy)*rise-Math.sin(up*Math.PI)*H*.06;
    r=sr+(big*.86-sr)*rise+big*.14*clamp((t-FILM.up)/(FILM.slow-FILM.up));
    // Spins ever slower until it stands on its edge, trembles there, then falls forwards or back
    const e=Math.PI*(S.turns+.5),u=clamp(t/FILM.slow);turned=e*(1-(1-u)**2.6);
    if(t>FILM.slow)turned=e+Math.sin(t/38)*.09*(1+clamp((t-FILM.slow)/650));
    if(t>FILM.edge){const k=clamp((t-FILM.edge)/(FILM.land-FILM.edge));turned=e+S.fall*Math.PI/2*k*k;r+=(rest-r)*k*k}
    const b=t>FILM.slow?1000+Math.floor((t-FILM.slow)/320):Math.floor(turned/Math.PI);if(b!==beat&&t<FILM.edge){beat=b;snd[b>=1000?'heart':'spin']()}
  }else{const k=t-FILM.land;if(beat!==-1){beat=-1;snd.land();navigator.vibrate?.(60)}
    if(k<300){shake=Math.round((1-k/300)*4*Math.sin(k/18));r=rest*(1+.1*Math.sin(k/300*Math.PI))}else y+=Math.round(Math.sin(k/500)*1.5)}
  if(up<1&&!S.again&&homeView){[TOP,FLOOR]=[homeView.top,homeView.floor];paintScene();[TOP,FLOOR]=[homeView.TOP,homeView.FLOOR]}
  drawRays(mx,my,up<1&&!S.again?up**1.7*Math.hypot(W,H):1e4,t/(landed?26000:60000),landed&&rest*1.5);
  // Dust hangs in the air and drifts, slower and slower
  if(!landed&&(up===1||S.again))for(let i=0;i<26;i++){const q=(i*.618)%1,z=1+i%3,fall=(1-(1-clamp(t/FILM.edge))**2)*H*.5*z/2;pt((i*.377%1)*W,(q*H+fall)%H,z>2?2:1,z>1?2:1,i%4?'#6d5a80':'y')}
  if(landed){const k=(t-FILM.land)/700;if(k<1)for(let i=0;i<22;i++){const a=i/22*Math.PI*2+i,d=rest+k*(rest*.9)*(1+i%3*.35);pt(mx+Math.cos(a)*d,my+Math.sin(a)*d,k<.6?3:2,k<.6?3:2,i%2?'y':'w')}}
  coinAt(x+shake,y,r,turned)}
function roll(){cancelAnimationFrame(film);const next=()=>{if(S.v!=='flip.toss'&&!(S.v==='flip.end'&&Date.now()<S.land+700))return;paintFilm();film=requestAnimationFrame(next)};next()}
// Both sides are equally likely. "turns" and "fall" are chosen so the coin ends on the side that won.
function toss(again,voted){const win=rnd(2),fall=rnd(2)?1:-1,turns=14+((win+(fall>0?1:0))%2),start=Date.now();
  const sp=spots();homeView=again?null:{top:TOP,floor:FLOOR,x:sp.niki,y:feetAt()-10};beat=0;if(!again)snd.whoosh();
  go('flip.toss',{win,fall,turns,start,got:null,again:!!again,voted:!!voted,land:start+(still.matches?500:FILM.end)});if(homeView)[homeView.TOP,homeView.FLOOR]=[TOP,FLOOR];roll()}

// ---------- screens ----------
// Where Back goes from each screen. Anything not listed goes home.
const BACK={vote:'flip','flip.toss':'flip','flip.end':'flip','ask.roll':'ask','ask.end':'ask','fetch.own':'fetch','fetch.films':'fetch.watch','fetch.watch':'fetch','fetch.hang':'fetch','fetch.dig':()=>'fetch.'+S.kind,'fetch.one':()=>'fetch.'+S.kind,'draw.cards':'draw','draw.mix':'draw','draw.time':()=>S.from||'draw','draw.run':'draw.time','draw.show':'draw.run','draw.niki':'draw.show',players:'menu',things:'menu',scenes:'menu'};
const b=(act,text,cls='',arg='')=>`<button id="b-${act}${arg}" class="${cls}" data-do="${act}" data-arg="${esc(arg)}">${text}</button>`;
const ic=(id,k=2)=>`<canvas data-spr="${id}" width="24" height="30" style="width:${24*k}px;height:${30*k}px"></canvas>`;
const mic=t=>`<button id="b-mic" class="mic" data-do="mic" data-label="${t}"><svg width="18" height="24" viewBox="0 0 9 12" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><path d="M3 0h3v6H3zM1 4h1v3H1zM7 4h1v3H7zM2 7h5v1H2zM4 8h1v2H4zM2 10h5v1H2z"/></svg><span>${t}</span></button>`;
const LOCK='<svg class="lock" width="20" height="24" viewBox="0 0 10 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#1b1426" d="M2 0h6v5h2v7H0V5h2z"/><path fill="#f8cc4c" d="M3 1h4v1H3zM3 2h1v4H3zM6 2h1v4H6zM1 6h8v5H1z"/><path fill="#1b1426" d="M4 7h2v3H4z"/></svg>';
const cols=['blue','yellow','red'];
const mmss=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const mixText=()=>[T.MIX.who[S.mix[0]][0],T.MIX.what[S.mix[1]][0],T.MIX.where[S.mix[2]]];
const pic=k=>`<canvas data-who="${k}" width="30" height="50" style="width:60px;height:100px"></canvas>`;
const either=(act,list,on)=>`<div class="two">${list.map(([k,t])=>`<button id="b-${k}" class="${k===on?'blue':''}" data-do="${act||k}" data-arg="${k}" aria-pressed="${k===on}">${t}</button>`).join('')}</div>`;
// While the coin is in the air the note already takes its place, unseen, so the coin doesn't move when it lands
const news=id=>id?`<p class="note news">${ic(id,1)}<span>${fill(T.TREAT.fresh,{t:T.TREATS[id]})}</span></p>`:'';
const result=()=>`<p class="side" aria-hidden="true">${[T.FLIP.heads,T.FLIP.tails][S.win]}</p>${news(S.v==='flip.toss'?due('flip',G.counts.flip+1):S.got)}<div class="two">${b('home',T.FLIP.ok)}${b('again',T.FLIP.again,'yellow')}</div>`;
// Each screen: what Niki says, and the buttons below her
const VIEWS={
 home(){const p=G.pending,known=seats().filter(k=>k!=='vis'&&G.cast[k].name).map(label);
  say(p?`${T.HOME.did} "${p.text}"`:S.msg||(S.hi&&known.length?fill(T.HOME.back,{names:known.join(T.HOME.and)}):visitor()?fill(T.HOME.visitorHere,{n:label('vis')}):T.HOME.hello));
  return`<div class="two">${[['flip','red','coin'],['fetch','yellow','bone'],['draw','blue','pencil'],['ask','purple','eight']].map(([k,c,i])=>`<button id="b-${k}" class="tile ${c}" data-do="${k}">${ic(i)}<b>${T.HOME.buttons[k][0]}</b><span>${T.HOME.buttons[k][1]}</span></button>`).join('')}</div>`},
 visitor(){say(T.VISITOR.ask);return`<div class="two">${['traveler','cloak'].map(k=>`<button id="b-${k}" class="pick" data-do="arrive" data-arg="${k}">${pic(k)}${T.NAMES[k]}</button>`).join('')}</div>`},
 menu(){say(T.MENU.ask);return b('players',T.MENU.players,'mid blue')+b('scenes',T.MENU.places,'mid yellow')+b('things',T.MENU.things,'mid red')+b('sound',G.sound?T.MENU.soundOn:T.MENU.soundOff)+either('lang',LANGUAGES,lang)},
 players(){const c=G.cast[S.who],W=T.PLAYERS,old=before(),solo=!!G.cast.solo,next=S.first&&!solo&&S.who==='a';
  say(S.first&&S.who==='a'?W.first:solo?W.solo:fill(W.duo,{n:label(S.who)}));
  return either('',[['solo',W.justMe],['duo',W.two]],solo?'solo':'duo')+
  (solo||S.first?'':`<div class="two">${['a','b'].map(p=>`<button id="b-who${p}" class="${p===S.who?'yellow':''}" data-do="who" data-arg="${p}" aria-pressed="${p===S.who}">${esc(label(p))}</button>`).join('')}</div>`)+
  `<div class="${S.first?'':'row name'}"><label>${W.name}<input id="f-name" maxlength="10" autocomplete="off" autocapitalize="words" enterkeyhint="done" value="${esc(c.name)}" placeholder="${W.yours}"></label>${S.first?'':`<button id="b-list" data-do="list" aria-expanded="${!!S.list}">${W.swap}</button>`}</div>
  ${S.list?`<p class="note">${W.instead}</p><div class="chips">${old.map(([id,p])=>`<button id="b-seat-${esc(id)}" data-do="seat" data-arg="${esc(id)}">${esc(p.name)}</button>`).join('')}${b('newp',W.fresh)}</div>${c.name?b('forget',esc(fill(S.sure===c.id?W.sure:W.forget,{n:c.name})),S.sure===c.id?'red':''):''}`:''}
  <div class="three">${AVATARS.map(k=>`<button id="b-av-${k}" class="pick ${k===c.av?'sel':''}" data-do="av" data-arg="${k}" aria-pressed="${k===c.av}" aria-label="${W.looks[k]}">${pic(k)}</button>`).join('')}</div>
  ${next?b('next',W.next,'yellow tall done'):b('ready2',solo?W.doneSolo:W.doneDuo,'yellow tall done')}`},
 scenes(){say(T.PLACES.ask);return`<div class="two">${SCENES.map(k=>`<button id="b-sc-${k}" class="pick ${k===G.scene?'sel':''}" data-do="scene" data-arg="${k}" aria-pressed="${k===G.scene}"><canvas data-bg="${k}" width="66" height="50" style="width:132px;height:100px"></canvas>${T.PLACES[k]}</button>`).join('')}</div>`},
 things(){const W=T.THINGS,mine=TREATS.map(t=>t[0]).filter(id=>G.treats[id]),n=mine.length,left=LOCKED.filter(id=>!G.treats[id]),ps=Object.values(G.picks),f=ps.filter(p=>p.did).length;
  say(n?W.some:W.none);
  return`<div class="treats">${mine.map(id=>`<button id="b-t-${id}" class="pick ${has(id)?'sel':''}" data-do="wear" data-arg="${id}" aria-pressed="${!!has(id)}">${ic(id)}<b>${T.TREATS[id]}</b><small>${has(id)?W.on:W.off}</small></button>`).join('')}${left.map(id=>{const[game,of]=UNLOCK[id];return`<div class="pick locked">${ic(id)}${LOCK}<b><span class="sr">${W.locked}: </span>${T.TREATS[id]}</b><small>${how(id)}</small>${of>1?`<small class="far">${fill(W.far,{n:Math.min(G.counts[game],of),all:of})}</small>`:''}</div>`}).join('')}</div>`+
  `<p class="note">${[fill(W.count,{n,all:TREATS.length}),ps.length?fill(W.followed,{n:f,all:ps.length}):'',W.room].filter(Boolean).join(' ')}</p>`},
 flip(){const W=T.FLIP;say(W.ask);return b('toss',W.go,'tall red')+(players().length>1?b('vote',W.vote):'')},
 // Everyone votes on the same two buttons; a vote is never kept or shown
 vote(){const W=T.FLIP;say(fill(S.i?W.next:W.first,{name:label(players()[S.i])}));return`<div class="two">${b('voted',W.sides[0],'tall',0)}${b('voted',W.sides[1],'tall',1)}</div>`},
 // While the coin turns, the result's place is kept free but hidden, so nothing moves when it lands
 'flip.toss'(){say(T.FLIP.air);return result()},
 'flip.end'(){say([T.FLIP.heads,T.FLIP.tails][S.win]+(S.voted?' '+T.FLIP.secret:''));return result()},
 fetch(){const W=T.FETCH;say(W.ask);return b('watch',W.watch,'tall blue')+b('hang',W.hang,'tall red')+b('own',W.own+(G.own.length?` (${G.own.length})`:''))},
 'fetch.watch'(){const W=T.FETCH;say(W.mood);return`<div class="two moods">${Object.entries(W.moods).map(([k,t])=>b('mood',t,'mid blue',k)).join('')}</div>`+b('mood',alone()?W.surpriseAlone:W.surprise,'tall yellow')+b('films',films.length?fill(W.filmsCount,{n:films.length}):W.films)},
 'fetch.hang'(){const W=T.FETCH;say(W.place);return`<div class="two">${b('place',W.places.i,'tall blue','i')}${b('place',W.places.o,'tall red','o')}</div>`+b('place',alone()?W.surpriseAlone:W.surprise,'tall yellow')+`<button id="b-events" role="link" data-do="events" title="${esc(W.eventsWhere)}">${W.events}</button>`},
 // The last 30 films, each with a button to remove it. More would be slow to show
 'fetch.films'(){const W=T.FETCH,n=films.length;say(S.said||(n?fill(W.filmsSome,{n}):W.filmsNone));
  return`<div class="row name"><label>${W.filmType}<input id="f-film" maxlength="120" autocomplete="off" enterkeyhint="done"></label><button id="b-addfilm" data-do="addfilm">${W.add}</button></div>`+
  (n?b('dig',W.filmGo,'tall yellow','films'):'')+b('file',W.filmFile,'blue')+`<input id="f-file" type="file" accept=".csv,.txt,text/csv,text/plain" hidden><p class="note">${W.filmFileHint}</p>`+
  (n?`<div class="chips">${films.map((f,i)=>[f,i]).slice(-30).reverse().map(([f,i])=>`<button id="b-film${i}" data-do="unfilm" data-arg="${i}" aria-label="${esc(fill(W.remove,{t:filmName(f)}))}">${esc(filmName(f))} ×</button>`).join('')}</div>`:'')},
 'fetch.own'(){const W=T.FETCH;say(G.own.length>1?W.ownMany:W.ownFew);return mic(W.say)+`<div class="row name"><label>${W.label}<input id="f-own" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="${W.type}"></label><button id="b-add" data-do="add">${W.add}</button></div>
  ${G.own.length?`<div class="chips">${G.own.map((t,i)=>`<button id="b-own${i}" data-do="unown" data-arg="${i}" aria-label="${esc(fill(W.remove,{t}))}">${esc(t)} ×</button>`).join('')}</div>`:''}${b('dig',W.go,'tall yellow','own')}`},
 'fetch.dig'(){say(T.FETCH.dig);return''},
 'fetch.one'(){const W=T.FETCH,left=S.tries.length-1-S.n;if(!S.tries.length){say(W.noFilms);return''}
  const f=/^(watch|films)$/.test(S.kind)&&films.find(f=>filmName(f)===S.tries[S.n]);say(left?W.first:S.tries.length>1?W.last:W.only);
  return`<p class="idea">${esc(S.tries[S.n])}</p>`+(f&&f.minutes?`<p class="note mins">${fill(W.minutes,{n:f.minutes})}</p>`:'')+b('keep',W.yes,'tall yellow')+(f&&f.id?`<button id="b-imdb" role="link" data-do="imdb" data-arg="${esc(f.id)}">${W.imdb}</button>`:'')+(left?b('nope',fill(W.no,{n:left})):'')},
 draw(){const W=T.DRAW;say(W.ask);return[['chal','red','pencil',W.challenge],['mix','blue','duck',W.mixer]].map(([k,c,i,[t,s]])=>`<button id="b-${k}" class="big ${c}" data-do="${k}">${ic(i)}<span><b>${t}</b>${s}</span></button>`).join('')},
 'draw.cards'(){const W=T.DRAW;say(W.dare);return S.cards.map((c,i)=>`<button id="b-card${i}" class="card ${cols[i]}" data-do="card" data-arg="${i}"><small>${W.levels[i]}</small>${esc(c.text)}<small>${esc(fill(W.rule,{r:c.rule}))}</small></button>`).join('')+b('chal',W.others)},
 'draw.mix'(){const W=T.DRAW;say(W.tapLine);return mixText().map((t,i)=>b('spin',`<small>${W.parts[i]}</small>${esc(t)}`,'card '+['red','yellow','blue'][i],i)).join('')+`<div class="two">${b('mix',W.mixAll)}${b('usemix',W.useMix,'yellow')}</div>`},
 'draw.time'(){const W=T.DRAW;say(fill(W.time,{t:S.card.text}));return`<div class="two">${b('mins',W.five,'tall yellow',5)}${b('mins',W.fifteen,'tall blue',15)}</div>${b('mins',W.noRush,'tall red',0)}`},
 'draw.run'(){const W=T.DRAW;say(S.line||fill(W.go,{t:S.card.text}));return`<div class="note"><div id="clock" role="timer"><canvas></canvas></div>${esc(S.card.text)}.${S.card.rule?' '+esc(fill(W.rule,{r:S.card.rule})):''}</div><div class="two">${b('hint',W.stuck,'blue')}${b('show',alone()?W.doneAlone:W.done,'yellow')}</div>`},
 'draw.show'(){const W=T.DRAW;say(alone()?W.showAlone:W.show);return b('reveal',alone()?W.yoursAlone:W.yours,'tall yellow')},
 'draw.niki'(){const W=T.DRAW;say(fill(W.niki,{t:S.card.text}));return b('drew',W.did,'tall yellow')+b('draw',W.again)},
 ask(){const W=T.ASK;say(W.ask);return b('roll',W.go,'tall purple')},
 'ask.roll'(){say(T.ASK.rolling);return''},
 'ask.end'(){const W=T.ASK;say(W.stopped);return`<p class="idea">${esc(S.ans)}</p>`+news(S.got)+b('ask',W.again,'purple tall')+b('home',W.ok)},
 treat(){const id=S.got,W=T.TREAT,next=LOCKED.find(id=>UNLOCK[id][0]===S.mode&&!G.treats[id]),n=next&&UNLOCK[next][1]-G.counts[S.mode];
  say(id?fill(W.got,{t:T.TREATS[id]}):next?fill(n>1?W.more:W.one,{n,t:T.TREATS[next]}):LOCKED.some(id=>!G.treats[id])?W.others:W.none);
  return(id?`<div class="gift">${ic(id,4)}</div>`:'')+b('home',T.TREAT.ok,'tall yellow')}
};
function go(v,more={}){if(v!==S.v)ping.until=0;if(ear&&v!==S.v)ear.stop();S={...S,...more,v};draw()}
function draw(){
  const ui=$('#ui'),top=ui.scrollTop;ui.innerHTML=VIEWS[S.v]();ui.className=ui.innerHTML?'':'wait';ui.scrollTop=ui.dataset.v===S.v?top:0;ui.dataset.v=S.v;const home=S.v==='home';
  // On Home and when a treat arrives, Niki talks just above the avatars: "Did we do it?" and her answer share one spot
  const p=home&&G.pending,box=$('#say');box.style.minHeight='';ui.before(box);$('#over').innerHTML=p?`<p>${T.HOME.did} <b>${esc(p.text)}</b></p><div class="two">${b('did',T.HOME.yes,'yellow')}${b('skipped',T.HOME.no)}</div>`:'';
  const film=S.v.startsWith('flip.');box.className=p||film?'sr':'';$('#app').className=film?'film'+(S.v==='flip.toss'?' air':''):home||S.first?'':'inner';
  if(!p&&(home||S.v==='treat')){$('#over').append(box);const t=$('#txt'),now=t.textContent;t.textContent=full;box.style.minHeight=box.offsetHeight+'px';t.textContent=now}
  const logo=`<h1><canvas id="logo" width="${LOGO[0].length}" height="${LOGO.length}" role="img" aria-label="Boh"></canvas></h1>`;
  $('#top').innerHTML=S.first?logo:home?logo+(visitor()?b('bye',T.VISITOR.leave):b('visitor',T.HOME.visitor))+b('menu',T.HOME.menu):logo+b('back','<span aria-hidden="true">&lt;</span> '+T.COMMON.back,'back')+(BACK[S.v]&&S.v!=='menu'?b('home',T.COMMON.home):'');
  const lg=$('#logo');if(lg){const x=lg.getContext('2d');LOGO.forEach((row,j)=>[...row].forEach((c,i)=>{if(LOGO_COLORS[c]){x.fillStyle=LOGO_COLORS[c];x.fillRect(i,j,1,1)}}))}
  ui.querySelectorAll('[data-spr]').forEach(c=>c.getContext('2d').drawImage(thing(c.dataset.spr),0,0));
  ui.querySelectorAll('[data-who]').forEach(c=>c.getContext('2d').drawImage(person(c.dataset.who),0,0));
  ui.querySelectorAll('[data-bg]').forEach(c=>c.getContext('2d').drawImage(backdrop(c.dataset.bg,125,100,85),30,18,66*1.2,50*1.2,0,0,66,50));
  const d=$('#b-digown');if(d)d.disabled=G.own.length<2;
  $('meta[name=theme-color]').content={park:'#8fd4f2',room:'#f7d9b9',beach:'#6d5a9c',night:'#231d56'}[G.scene];
  clock();store();W=0;fit();
}
function clock(){const c=$('#clock');if(!c)return;const now=Date.now(),show=t=>{if(c.getAttribute('aria-label')!==t){c.setAttribute('aria-label',t);digits(c.firstChild,t)}};
  if(S.mins){const left=(S.end-now)/1000;show(mmss(left));if(left<=0&&S.v==='draw.run'){snd.bark();ping.hop=now+1200;go('draw.show')}}else show(mmss((now-S.start)/1000));
  if(S.swap&&now>=S.swap&&S.v==='draw.run'){while(S.swap<=now)S.swap+=120000;S.line=T.DRAW.swap;snd.bark();ping.hop=now+1200;say(S.line);store()}}

const seen=l=>{G.recent=[...G.recent.filter(t=>!l.includes(t)),...l].slice(-200)};
const deal=()=>{const rules=sample(forUs(T.CARD_RULES),3).map(plain),all=forUs(T.PROMPTS,p=>p.text).map(p=>({...p,text:plain(p.text)})),c=[0,1,2].map(l=>{const p=all.filter(p=>p.level===l),f=p.filter(p=>!G.recent.includes(p.text));return{...sample(f.length?f:p,1)[0],rule:rules[l]}});seen(c.map(p=>p.text));return c};
const spinTo=(i,not)=>{const n=[T.MIX.who,T.MIX.what,T.MIX.where][i].length;let k=rnd(n);if(k===not)k=(k+1)%n;return k};
// Each treat belongs to one game and arrives when that game has been played this many times
const UNLOCK={bandana:['flip',1],bow:['flip',5],crown:['flip',15],plant:['ask',1],fishbowl:['ask',5],cactus:['ask',15],ball:['fetch',1],rug:['fetch',2],garland:['fetch',4],radio:['fetch',6],beret:['draw',1],painting:['draw',2],duck:['draw',4],lamp:['draw',6]};
const LOCKED=Object.keys(UNLOCK);
const due=(game,n)=>LOCKED.find(id=>UNLOCK[id][0]===game&&UNLOCK[id][1]<=n&&!G.treats[id]);
const how=id=>{const[game,n]=UNLOCK[id];return fill(T.THINGS.how[game][n>1?1:0],{n})};
// One more round of a game: says which treat it brought, if any
function played(game){const n=++G.counts[game],id=due(game,n);if(!id)return null;const slot=TREATS.find(t=>t[0]===id)[1];if(slot!=='room')putAway(slot);G.treats[id]={on:true,at:Date.now()};return id}
// Saves from before the counts existed: past ideas and drawings count, and what they earned waits in the treats list
function catchUp(){if(G.counts)return;G.counts={flip:0,ask:0,fetch:0,draw:0};Object.values(G.picks).forEach(p=>{if(p.did&&p.mode in G.counts)G.counts[p.mode]++});
  for(const game in G.counts)for(let id;id=due(game,G.counts[game]);)G.treats[id]={on:false,at:Date.now()}}
function reward(what,mode){const id='p'+Date.now();G.picks[id]={what,mode,did:true,at:Date.now()};
  G.pending=null;ping.cheer=ping.hop=Date.now()+2500;snd.win();const got=played(mode);S={v:'home'};go('treat',{got,mode})}
const putAway=slot=>TREATS.forEach(t=>{if(t[1]===slot&&has(t[0])){G.treats[t[0]]={...G.treats[t[0]],on:false}}});
const fresh=v=>{S={v:'home'};go(v)};

function addFilms(text){const W=T.FETCH,had=films.length;setFilms(FILMS.merge(films,FILMS.read(text)));const n=films.length-had;
  go('fetch.films',{said:n===1?fill(W.filmGot,{t:filmName(films[films.length-1])}):n?fill(W.filmAdded,{n}):W.filmNoneNew})}
// A spreadsheet or a picture isn't text. The file never leaves the browser
async function readFile(file){let text='';try{text=await new Response(file).text()}catch{}if(S.v!=='fetch.films')return;
  if(text.includes('\0')||!FILMS.read(text).length)go('fetch.films',{said:T.FETCH.filmUnread});else addFilms(text)}

const DO={
 home(){fresh('home')},
 back(){let v=BACK[S.v]||'home';if(typeof v==='function')v=v();
  if(v==='home'||v==='menu'||v==='fetch'||v==='draw'&&S.v!=='draw.time')return fresh(v);
  if(S.v==='draw.show')return go(v,{line:T.DRAW.more,end:Math.max(S.end||0,Date.now()+120000)});
  go(v,{line:'',said:'',taps:[],i:0})},
 menu(){fresh('menu')},players(){go('players',{who:S.who||'a'})},who(p){go('players',{who:p,sure:0,list:0})},
 next(){remember();DO.who('b')},
 ready2(){saveCast();fresh('home')},
 lang(k){G.lang=k;speak();draw();$('#b-'+k).focus()},
 look(p){DO.av(AVATARS[(AVATARS.indexOf(G.cast[p].av)+1)%AVATARS.length]);$('#w-'+p)?.focus()},
 // Other players stay out of sight until someone asks to switch
 list(){go('players',{list:S.list?0:1,sure:0});$('#b-list').focus()},
 // "Just me" keeps whoever is being edited; the other person waits for "Two of us"
 solo(){if(S.who==='b')[G.cast.a,G.cast.b]=[G.cast.b,G.cast.a];G.cast.solo=true;remember();store();go('players',{who:'a',sure:0,list:0});$('#b-solo').focus()},
 duo(){G.cast.solo=false;if(G.cast.b.id===G.cast.a.id)G.cast.b=blank();remember();store();go('players',{sure:0,list:0});$('#b-duo').focus()},
 seat(id){const p=G.people[id];if(!p)return;const k=S.who==='a'?'b':'a';if(G.cast[k].id===id)G.cast[k]=G.cast[S.who];G.cast[S.who]={id,av:p.av,name:p.name};saveCast();ping.cheer=Date.now()+900;go('players',{sure:0,list:0});$('#w-'+S.who)?.focus()},
 newp(){remember();G.cast[S.who]=blank();saveCast();go('players',{sure:0,list:0});$('#f-name').focus()},
 forget(){const{id}=G.cast[S.who];if(S.sure!==id){go('players',{sure:id});$('#b-forget').focus();return}
  delete G.people[id];G.cast[S.who]=blank();saveCast();go('players',{sure:0,list:0})},scenes(){go('scenes')},things(){go('things')},
 av(k){G.cast[S.who].av=k;saveCast();ping.cheer=Date.now()+900;draw();$('#b-av-'+k)?.focus()},
 scene(k){G.scene=k;saveCast();draw();$('#b-sc-'+k)?.focus()},
 visitor(){snd.bark();ping.hop=Date.now()+900;go('visitor')},
 arrive(k){G.visitor={kind:k,day:today()};snd.bark();ping.hop=Date.now()+1200;S={v:'home',msg:fill(T.VISITOR.hi,{n:T.NAMES[k]})};draw()},
 bye(){const n=label('vis');G.visitor=null;S={v:'home',msg:fill(T.VISITOR.bye,{n})};draw()},
 trick(p){if(busy()){ping.cheer=Date.now()+900;return}
  const list=[avatar(p),'throw','dance','love'],n=ping.count=ping.count||{},act=list[(n[p]=n[p]||0)%4],words=T.TRICKS[act];ping.act=act;ping.who=p;ping.from=tick;ping.until=Date.now()+3600;
  (snd[act]||snd.trick)();if(S.v==='home'&&!G.pending)say(words[Math.floor(n[p]/4)%words.length].replaceAll('{n}',label(p)));n[p]++},pet(){if(busy()){ping.hop=Date.now()+900;snd.bark();if(S.v==='draw.run')DO.hint();return}
  ping.act=ping.act==='play'?'nap':'play';const nap=ping.act==='nap';ping.until=Date.now()+(nap?12000:4000);(nap?snd.nap:snd.bark)();
  if(S.v==='home'&&!G.pending)say(nap?T.HOME.nap:T.HOME.play)},
 sound(){G.sound=!G.sound;draw();snd.tap()},
 wear(id){const t=TREATS.find(t=>t[0]===id),on=!has(id);if(on&&t[1]!=='room')putAway(t[1]);G.treats[id]={...G.treats[id],on};draw();$('#b-t-'+id)?.focus()},
 mic(){hear(HEARD[S.v])},
 // Flip and Ask wait on their own page until someone starts them
 flip(){fresh('flip')},toss(){toss()},again(){S.voted?fresh('flip'):toss(1)},
 vote(){go('vote',{i:0,at:0})},
 // The next page looks the same, so a double tap must not vote for the next player
 voted(){if(Date.now()-S.at<700)return;S.i+1<players().length?go('vote',{i:S.i+1,at:Date.now()}):toss(0,1)},
 keep(){G.pending={text:S.tries[S.n],mode:'fetch'};S={v:'home',msg:''};draw()},
 did(){reward(G.pending.text,G.pending.mode)},
 skipped(){const id='p'+Date.now();G.picks[id]={what:G.pending.text,mode:G.pending.mode,did:false,at:Date.now()};G.pending=null;S={v:'home',msg:T.HOME.notDone};draw()},
 fetch(){fresh('fetch')},own(){go('fetch.own')},add(){const f=$('#f-own');addOwn(f.value);draw();$('#f-own').focus()},unown(i){G.own.splice(+i,1);saveCast();draw()},
 watch(){go('fetch.watch')},hang(){go('fetch.hang')},mood(k){DO.dig('watch',k)},place(k){DO.dig('hang',k)},
 // Both open a page in a new tab
 events(){open('https://www.google.com/search?q='+encodeURIComponent(T.FETCH.eventsSearch),'_blank','noopener')},imdb(id){open(`https://www.imdb.com/title/${id}/`,'_blank','noopener')},
 films(){go('fetch.films',{said:''})},file(){$('#f-file').click()},unfilm(i){setFilms(films.filter((f,k)=>k!==+i));go('fetch.films',{said:''})},
 addfilm(){const t=$('#f-film').value.trim();if(t)addFilms(t);$('#f-film').focus()},
 // Up to ten ideas a round, never the same one twice; new ones come first, then those shown longest ago
 dig(k,tag){const from={own:()=>G.own,films:()=>filmsFor(),hang:()=>forUs(tagged(T.HANG,tag)).map(plain),watch:()=>[...filmsFor(tag),...forUs(tagged(T.WATCH,tag)).map(plain)]}[k];
  const pool=[...new Set(from())],old=t=>k!=='own'&&G.recent.includes(t),tries=[...sample(pool.filter(t=>!old(t)),10),...pool.filter(old).sort((x,y)=>G.recent.lastIndexOf(x)-G.recent.lastIndexOf(y))].slice(0,10);
  snd.dig();go('fetch.dig',{kind:k,tries,n:0,until:Date.now()+(still.matches?200:900)})},
 nope(){snd.dig();go('fetch.dig',{n:S.n+1,until:Date.now()+(still.matches?200:900)})},
 draw(){fresh('draw')},chal(){go('draw.cards',{cards:deal()})},card(i){go('draw.time',{card:S.cards[i],from:'draw.cards'})},
 mix(){snd.coin();go('draw.mix',{mix:[0,1,2].map(i=>spinTo(i,S.mix?.[i]))})},spin(i){const mix=[...S.mix];mix[i]=spinTo(+i,mix[i]);go('draw.mix',{mix});$('#b-spin'+i).focus()},
 usemix(){go('draw.time',{from:'draw.mix',card:{text:mixText().join(' '),sub:T.MIX.who[S.mix[0]][1],twist:T.MIX.what[S.mix[1]][1],rule:''}})},
 mins(m){const now=Date.now();snd.win();go('draw.run',{mins:+m,start:now,end:now+m*60000,line:'',swap:S.card.rule&&S.card.rule===plain(T.SWAP)?now+120000:0})},
 hint(){S.line=sample(T.HINTS.filter(h=>h!==S.line),1)[0];say(S.line);store()},
 show(){go('draw.show')},reveal(){snd.coin();go('draw.niki')},drew(){reward(S.card.text,'draw')},
 ask(){fresh('ask')},
 roll(){const a=plain(sample(forUs(T.ANSWERS),1)[0]).replace(/\{([ab])\}/,(m,k)=>label(players()[k==='a'?0:1]));snd.dig();go('ask.roll',{ans:a,until:Date.now()+(still.matches?200:1500)})}
};
// A tap while the coin turns goes straight to the landing
const hurry=()=>{const by=FILM.edge-(Date.now()-S.start);if(by>0){S.start-=by;S.land-=by}};
document.addEventListener('click',e=>{const t=e.target.closest('[data-do]');if(!t&&S.v==='flip.toss'&&!still.matches)return hurry();if(!t||t.disabled)return;if(!['pet','sound','mic'].includes(t.dataset.do))snd.tap();DO[t.dataset.do](t.dataset.arg)});
document.addEventListener('input',e=>{if(e.target.id==='f-name'){G.cast[S.who].name=e.target.value.trim();people();const w=$('#b-who'+S.who);if(w)w.textContent=label(S.who)}store()});
document.addEventListener('change',e=>{if(e.target.id==='f-name'){remember();store()}if(e.target.id==='f-file'&&e.target.files[0])readFile(e.target.files[0])});
document.addEventListener('keydown',e=>{if(e.key==='Enter'){if(e.target.id==='f-name')e.target.blur();if(e.target.id==='f-own')DO.add();if(e.target.id==='f-film')DO.addfilm();}
  if((e.key==='Enter'||e.key===' ')&&S.v==='flip.toss'&&!e.target.closest?.('button')&&!still.matches)hurry();
  if(e.key==='Escape'&&$('#b-back'))DO.back()});

function step(){tick++;const now=Date.now();
  if(shown<full.length){shown=Math.min(full.length,shown+4);$('#txt').textContent=full.slice(0,shown)}
  if(ping.until&&now>=ping.until){ping.until=0;if(S.v==='home'&&!G.pending)VIEWS.home()}
  if(S.v==='flip.toss'&&now>=S.land)go('flip.end',{got:played('flip')});
  if(S.v==='fetch.dig'&&now>=S.until){ping.hop=now+700;if(S.kind!=='own'&&S.tries.length)seen([S.tries[S.n]]);go('fetch.one')}
  if(S.v==='ask.roll'&&now>=S.until){snd.win();ping.hop=now+700;go('ask.end',{got:played('ask')})}
  if(G.visitor&&!visitor()&&S.v==='home'){G.visitor=null;draw()}
  clock();if(!document.hidden)paint()}
// Older saves can hold a screen that no longer exists: those start at home.
const usable=s=>s&&VIEWS[s.v]&&!(/^draw\.(time|run|show|niki)/.test(s.v)&&!s.card)&&!(s.v==='draw.cards'&&!s.cards?.[0]?.rule)&&!(/^fetch\.(dig|one)$/.test(s.v)&&!s.tries);
function start(){
  try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o){G={...G,...o.G};if(!SCENES.includes(G.scene))G.scene='park';if(usable(o.S)&&(Date.now()-o.at<3*3600e3||o.S.v.startsWith('draw.')))S=o.S}}catch{}
  try{const l=JSON.parse(localStorage.getItem(KEY+'-films')||'[]');if(Array.isArray(l))films=l}catch{}
  catchUp();speak();
  // The very first time, the players introduce themselves
  if(!G.cast.at){if(!S.first)S={v:'players',who:'a',first:1}}else if(S.v==='home')S={v:'home',hi:true};
  draw();setInterval(step,100);
}
new ResizeObserver(fit).observe($('#scene'));addEventListener('resize',fit);
document.fonts?.ready.then(()=>draw());
start();
})();
