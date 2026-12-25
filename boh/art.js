// Pixel art, drawn in code. Every sprite is a tiny grid of palette colors with a 1px ink outline.
const P={k:'#1b1426',w:'#fff6e9',s:'#d9c3bd',b:'#8b4c2a',d:'#5c2e1f',l:'#c07c48',f:'#f0b48c',g:'#cf8460',r:'#e0404f',y:'#f8cc4c',u:'#3f78dc',t:'#3a9a98',T:'#2a7482',o:'#eaa35f',O:'#c87a45',p:'#f58fa0',G:'#4f9a45',v:'#6a4198',m:'#43210f',n:'#2c1409',q:'#2e2440',c:'#bfe6f7'};
const cache={};
// top = extra empty rows above, so tall ears fit without moving the rest
function sprite(key,w,h,draw,outline=true,top=0){
  if(cache[key])return cache[key];
  const g=Array.from({length:h},()=>Array(w).fill(''));
  const a={p(x,y,c){x=Math.round(x);y=Math.round(y)+top;if(x>=0&&y>=0&&x<w&&y<h)g[y][x]=c},
    r(x,y,W,H,c){for(let j=0;j<H;j++)for(let i=0;i<W;i++)a.p(x+i,y+j,c)},
    e(x,y,rx,ry,c){for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++)if((i*i)/((rx+.4)*(rx+.4))+(j*j)/((ry+.4)*(ry+.4))<=1)a.p(x+i,y+j,c)},
    dia(x,y,rx,ry,c){for(let j=-ry;j<=ry;j++)for(let i=-rx;i<=rx;i++)if(Math.abs(i)/(rx+.3)+Math.abs(j)/(ry+.3)<=1)a.p(x+i,y+j,c)},
    line(x,y,X,Y,c){const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);for(let i=0;i<=n;i++)a.p(x+(X-x)*i/n,y+(Y-y)*i/n,c)},
    dots(str,c){str.split(' ').forEach(s=>{const[x,y]=s.split(',');a.p(+x,+y,c)})},
    shade(x0,from,to){for(let j=0;j<h;j++)for(let i=x0;i<w;i++)if(g[j][i]===from&&(g[j][i+1]===''||g[j][i+1]===undefined))g[j][i]=to}};
  draw(a);
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let c=g[j][i];
    if(!c&&outline&&[[1,0],[-1,0],[0,1],[0,-1]].some(([m,n])=>g[j+n]?.[i+m]))c='k';
    if(c){x.fillStyle=P[c];x.fillRect(i,j,1,1)}}
  return cache[key]=cv;
}
// Her head and hats, shared by the sitting and the sleeping Niki
function nikiHead(a,{blink=0,open=0,worn='',look=0}){
  a.e(17,17,11,9,'b');a.e(17,21,9,5,'b');
  [[3,4],[3,5],[2,6],[2,7],[2,8],[2,8],[2,9],[2,10],[2,10],[3,11],[3,11],[3,12],[4,12],[4,12],[5,12],[5,12],[6,12]].forEach(([x,X],k)=>{a.r(x,-3+k,X-x+1,1,'b');a.r(34-X,-3+k,X-x+1,1,'b')});
  [[4,4],[4,5],[4,6],[4,6],[4,7],[4,8],[4,8],[5,9],[5,9],[6,9],[7,9]].forEach(([x,X],k)=>{a.r(x,0+k,X-x+1,1,'l');a.r(34-X,0+k,X-x+1,1,'l')});
  a.dia(17,12,3,6,'w');
  a.e(17,22,5,3,'l');a.r(15,20,5,2,'k');a.r(16,22,3,1,'k');a.p(17,23,'k');a.dots('15,23 16,24 18,24 19,23','k');
  if(open){a.r(16,24,3,2,'p');a.p(17,26,'r')}
  if(blink){a.r(9,17,3,1,'k');a.r(23,17,3,1,'k')}else{a.r(9+look,15,3,4,'k');a.r(23+look,15,3,4,'k');a.p(9+look,15,'w');a.p(23+look,15,'w')}
  if(worn.includes('beret')){a.e(16,6,8,2,'r');a.r(11,8,13,1,'d');a.r(16,2,2,2,'r')}
  if(worn.includes('crown')){a.r(12,5,11,3,'y');a.dots('12,4 12,3 15,4 17,4 17,3 17,2 19,4 22,4 22,3','y');a.dots('14,6 20,6','r');a.p(17,6,'u')}
}
// Niki: white body, brown freckles, brown face, white diamond between the eyes, big upright pointed ears in the face's brown
function nikiSprite({blink=0,tail=0,open=0,worn='',look=0}={}){
  return sprite('niki'+blink+tail+open+look+worn,35,48,a=>{
    a.line(25,36,30,tail?28:33,'w');a.line(26,36,31,tail?28:33,'w');a.p(31,tail?28:33,'b');
    a.e(10,37,4,3,'w');a.e(24,37,4,3,'w');a.e(17,31,8,8,'w');
    a.r(12,32,4,9,'w');a.r(19,32,4,9,'w');a.r(16,36,3,5,'s');a.dots('13,40 21,40 8,40 26,40','s');
    a.dots('10,30 11,32 9,35 23,29 24,32 22,34 25,36 13,34 20,35 14,37 19,30 15,29 8,37','l');a.dots('11,29 24,30 10,34 23,37','b');
    nikiHead(a,{blink,open,worn,look});
    if(worn.includes('bandana')){a.r(11,26,13,2,'r');for(let i=0;i<4;i++)a.r(13+i,28+i,9-2*i,1,'r');a.dots('13,27 17,27 21,27 17,29','w')}
    if(worn.includes('bow')){a.dia(14,28,3,2,'u');a.dia(20,28,3,2,'u');a.r(16,27,3,3,'y')}
  },true,6);
}
// Niki asleep: curled up on her side, chin on the floor, breathing slowly
function nikiNap(worn='',breath=0){
  return sprite('nap'+worn+breath,46,48,a=>{
    a.e(29,35-breath,14,6+breath,'w');a.r(16,38,28,4,'w');a.e(40,38,4,3,'w');
    a.line(43,37,41,41,'w');a.line(41,41,32,41,'w');a.r(30,40,4,2,'b');
    a.dots('27,31 32,30 37,32 41,35 35,35 30,36 38,38 33,33','l');a.dots('29,33 36,30 40,38','b');
    if(/bandana|bow/.test(worn))a.r(27,30,3,9,worn.includes('bow')?'u':'r');
    const at=(x,y)=>[x+1,y+14],h={p:(x,y,c)=>a.p(...at(x,y),c),r:(x,y,W,H,c)=>a.r(...at(x,y),W,H,c),e:(x,y,X,Y,c)=>a.e(...at(x,y),X,Y,c),dia:(x,y,X,Y,c)=>a.dia(...at(x,y),X,Y,c),line:(x,y,X,Y,c)=>a.line(...at(x,y),...at(X,Y),c),dots:(t,c)=>t.split(' ').forEach(s=>{const[x,y]=s.split(',');h.p(+x,+y,c)})};
    nikiHead(h,{blink:1,worn});
  },true,5);
}
function person(kind,{blink=0,cheer=0,sad=0}={}){
  return sprite(kind+blink+cheer+sad,30,50,a=>{
    const arm=(sl,sk)=>{ if(cheer){a.r(4,20,3,9,sl);a.r(23,20,3,9,sl);a.r(4,17,3,3,sk);a.r(23,17,3,3,sk)} else {a.r(6,28,3,9,sl);a.r(21,28,3,9,sl);a.r(6,37,3,2,sk);a.r(21,37,3,2,sk)} };
    const face=()=>{a.e(15,16,7,7,'f');a.r(13,23,4,4,'g');
      if(blink){a.r(11,17,2,1,'k');a.r(17,17,2,1,'k')}else{a.r(11,16,2,3,'k');a.r(17,16,2,3,'k')}
      a.dots('10,20 19,20','p');if(sad)a.dots('13,22 14,21 15,21 16,22','d');else if(cheer)a.r(13,20,4,2,'r');else a.dots('13,20 14,21 15,21 16,20','d')};
    const legs=(c,s)=>{a.r(10,38,4,8,c);a.r(16,38,4,8,c);a.r(9,46,5,2,s);a.r(16,46,5,2,s)};
    if(kind==='me'){ // long straight dark brown hair
      a.e(15,13,9,9,'m');a.r(6,13,19,20,'m');a.dots('7,33 9,33 11,33 19,33 21,33 23,33','m');
      legs('u','d');a.r(9,26,12,13,'r');a.r(9,37,12,1,'d');arm('r','f');face();
      a.r(8,8,14,4,'m');a.r(8,12,2,8,'m');a.r(20,12,2,8,'m');a.r(7,18,3,14,'m');a.r(20,18,3,14,'m');
      a.line(15,6,15,10,'n');a.line(8,20,8,31,'n');a.line(22,20,22,31,'n');a.line(10,8,12,6,'b');a.line(19,7,21,10,'b');
    }
    if(kind==='vale'){ // short curly bob, ends above the chin
      legs('d','w');a.r(9,26,12,13,'y');a.r(9,30,12,2,'O');a.r(9,34,12,2,'O');arm('y','f');
      a.e(15,12,8,7,'d');a.r(7,12,17,9,'d');
      [[7,11],[6,15],[7,19],[23,11],[24,15],[23,19],[10,6],[15,5],[20,6]].forEach(([x,y])=>a.e(x,y,2,2,'d'));
      face();
      a.r(8,8,14,4,'d');[[9,12],[13,11],[17,12],[21,12]].forEach(([x,y])=>a.e(x,y,1,1,'d'));
      a.r(8,13,2,8,'d');a.r(20,13,2,8,'d');
      a.dots('9,7 10,6 11,7 15,6 16,5 17,6 20,7 21,8 9,10 10,9 11,10 16,9 17,8 18,9 6,11 7,12 8,11 5,15 6,16 7,15 6,19 7,20 8,19 22,11 23,12 24,11 23,15 24,16 25,15 22,19 23,20 24,19','b');
    }
    if(kind==='short'){
      legs('q','w');a.r(9,26,12,13,'t');a.r(12,26,6,2,'w');arm('t','f');a.e(15,11,8,6,'k');face();
      a.r(8,8,14,3,'q');a.dots('9,7 12,5 15,4 18,5 21,7 8,11 8,12 21,11 21,12 12,11 16,11','q');
    }
    if(kind==='bun'){
      legs('G','d');a.r(9,26,12,13,'v');a.dots('11,29 15,31 19,29 13,34 17,35','p');arm('v','f');a.e(15,4,4,3,'O');a.e(15,12,8,6,'O');face();
      a.r(8,9,14,2,'O');a.r(7,11,2,6,'O');a.r(21,11,2,6,'O');a.dots('13,3 14,2 10,8 12,7 19,8','o');a.dots('8,18 22,18','y');
    }
    if(kind==='traveler'){
      a.r(3,20,24,19,'O');a.r(4,15,22,5,'G');a.r(3,28,24,1,'d');
      legs('d','k');a.r(9,26,12,13,'G');a.r(10,26,2,12,'d');a.r(18,26,2,12,'d');arm('G','f');face();
      a.r(5,10,20,2,'l');a.e(15,7,6,4,'l');a.r(9,9,13,1,'r');
    }
    if(kind==='cloak'){
      for(let y=24;y<48;y++){const w=Math.min(11,6+Math.floor((y-24)/3));a.r(15-w,y,w*2,1,'v')}
      a.e(15,15,9,10,'v');a.p(15,4,'v');a.p(16,3,'v');a.e(15,17,6,6,'k');
      if(!blink){a.r(11,16,2,2,'y');a.r(17,16,2,2,'y')}
      a.r(14,26,3,2,'y');a.line(15,29,15,46,'k');if(cheer){a.r(3,20,3,8,'v');a.r(24,20,3,8,'v')}
      if(sad)a.dots('13,21 14,20 15,20 16,21','y');
    }
  });
}
// Things Niki can earn. "worn" goes on her, "room" goes in the room.
const TREATS=[['bandana','neck'],['ball','room'],['plant','room'],['beret','head'],['duck','room'],['garland','room'],['bow','neck'],['lamp','room'],['painting','room'],['rug','room'],['crown','head'],['fishbowl','room'],['radio','room'],['cactus','room']];
function thing(id){return sprite('t-'+id,24,30,a=>{({
  bandana(){a.r(4,10,16,3,'r');for(let i=0;i<7;i++)a.r(5+i,13+i,14-2*i,1,'r');a.dots('8,11 12,11 16,11 12,15','w')},
  bow(){a.dia(7,15,5,4,'u');a.dia(17,15,5,4,'u');a.r(11,13,3,4,'y')},
  beret(){a.e(12,14,9,4,'r');a.r(6,17,13,2,'d');a.r(12,8,2,2,'r')},
  crown(){a.r(4,14,16,7,'y');a.r(4,10,2,4,'y');a.r(11,8,2,6,'y');a.r(18,10,2,4,'y');a.dots('8,17 16,17','r');a.p(12,17,'u')},
  ball(){a.e(12,24,4,4,'y');a.line(9,22,11,24,'w');a.line(11,24,10,27,'w')},
  plant(){a.r(8,21,9,8,'O');a.r(7,20,11,2,'r');a.line(12,20,12,8,'G');a.e(8,14,3,2,'G');a.e(16,12,3,2,'G');a.e(12,6,3,3,'G');a.e(7,8,2,2,'G')},
  duck(){a.e(12,24,6,4,'y');a.e(15,18,3,3,'y');a.r(18,18,3,2,'O');a.p(16,17,'k')},
  lamp(){for(let i=0;i<7;i++)a.r(9-Math.floor(i/2),3+i,7+Math.floor(i/2)*2,1,'y');a.r(12,10,1,17,'d');a.r(8,27,9,2,'d')},
  painting(){a.r(1,4,22,17,'l');a.r(3,6,18,13,'t');a.r(3,15,18,4,'u');a.r(8,13,9,2,'r');a.line(12,7,12,13,'d');a.r(13,8,3,4,'w')},
  fishbowl(){a.e(12,21,8,7,'t');a.r(7,14,11,1,'w');a.e(12,21,3,2,'O');a.r(15,20,2,3,'O');a.p(10,21,'k')},
  radio(){a.r(2,18,20,11,'r');a.e(8,23,3,3,'d');a.r(14,21,6,2,'y');a.dots('15,26 18,26','w');a.line(18,17,22,9,'s')},
  cactus(){a.r(8,23,9,6,'O');a.r(10,9,5,14,'G');a.r(5,13,3,5,'G');a.r(6,17,4,2,'G');a.r(17,11,3,5,'G');a.r(15,15,4,2,'G');a.dots('12,8 13,8','p');a.dots('12,12 11,16 13,19','w')},
  rug(){a.e(12,20,11,5,'p');a.e(12,20,8,3,'w');a.e(12,20,5,2,'p')},
  garland(){for(let i=0;i<4;i++)for(let j=0;j<4;j++)a.r(1+i*6+Math.floor(j/2),12+j,4-j,1,['r','y','u','w'][i]);a.r(0,11,24,1,'k')},
  coin(){a.e(12,15,9,9,'y');a.e(12,15,6,6,'O');a.e(12,15,5,5,'y');a.e(12,17,2,2,'d');a.dots('9,14 11,12 13,12 15,14','d')},
  coinB(){a.e(12,15,9,9,'y');a.e(12,15,6,6,'O');a.e(12,15,5,5,'y');a.line(8,17,16,12,'d');a.dots('7,16 8,18 16,11 17,13','d')},
  eight(){a.e(12,18,11,11,'q');a.e(12,16,6,6,'w');a.dots('5,11 6,10 7,9','s');a.r(11,12,3,1,'k');a.r(11,16,3,1,'k');a.r(11,20,3,1,'k');a.r(10,13,1,3,'k');a.r(14,13,1,3,'k');a.r(10,17,1,3,'k');a.r(14,17,1,3,'k')},
  coinS(){a.e(12,15,3,3,'y');a.r(12,14,1,3,'O');a.p(10,14,'w')},
  bubbleS(){a.e(12,15,2,2,'c');a.p(11,14,'w')},
  bubbleL(){a.e(12,15,4,4,'c');a.r(10,12,2,1,'w');a.p(9,13,'w')},
  bone(){a.r(6,14,13,3,'w');[[5,13],[5,17],[19,13],[19,17]].forEach(([x,y])=>a.e(x,y,2,2,'w'))},
  pencil(){for(let i=0;i<13;i++){a.r(6+i,20-i,3,3,i<3?'p':'y')}a.r(19,6,2,3,'f');a.p(21,5,'k')}
}[id]||(()=>{}))()})}

// Niki's own terrible drawings, on a 48 by 48 card. l = line, c = oval, b = blob
const DOODLES={
snail:'c20 28 9 8|c20 28 5 4|l8 38 36 37 40 28|l38 28 36 22|l41 28 43 22',cat:'c24 26 12 10|l13 20 14 9 20 17|l28 17 35 9 35 20|b19 25 1|b29 25 1|l22 31 24 33 27 31|l8 28 15 29|l33 29 41 27',
house:'l12 40 12 22 36 21 37 40 11 40|l9 23 24 9 39 22|l21 40 21 30 28 30 28 40|l15 26 19 26 19 30 15 30 15 26',cup:'l12 16 14 38 32 38 35 15 12 16|l34 20 42 21 41 30 33 31|l12 19 35 18',
fish:'c21 26 12 8|l32 26 42 18 41 34 32 26|b15 24 1|l22 22 25 26 22 30',robot:'l15 10 33 11 32 25 15 24 15 10|l12 27 36 27 35 41 13 41 12 27|b20 16 2|b28 17 2|l20 21 29 21|l24 10 24 4',
boat:'l8 30 40 29 34 39 14 39 8 30|l24 30 23 8 38 24 24 25',cloud:'c15 26 8 6|c25 20 9 8|c34 26 8 6|l10 32 39 32',
bird:'c23 26 10 8|c33 17 6 5|l38 16 44 18 38 20|b34 16 1|l14 24 4 20 14 29|l20 26 27 24',dog:'c24 24 12 10|l13 18 8 28 14 28|l35 18 40 28 34 28|l24 13 27 19 24 24 21 19 24 13|b18 22 1|b30 22 1|b24 28 2|l20 32 24 31 28 32',
tree:'l21 42 21 28|l27 42 27 28|c24 18 14 11|l17 17 22 20|l27 14 31 18',ghost:'l12 40 12 18 18 9 30 9 36 18 36 40 30 35 24 41 18 35 12 40|b20 19 2|b29 19 2|c24 27 2 3',
moon:'c24 24 15 15|c18 18 3 3|c30 30 4 3|b20 25 1|b30 22 1|l20 33 25 35 29 34',car:'l5 32 6 23 15 22 19 13 32 13 36 23 43 24 43 33 5 32|c14 34 4 4|c35 34 4 4|l26 14 26 22',
flower:'c24 16 4 4|c24 8 4 4|c32 15 4 4|c16 16 4 4|c24 24 4 4|l24 28 23 43|l23 37 31 32 24 38',shoe:'l9 15 10 37 42 37 41 30 25 26 22 14 9 15|l21 20 26 18|l23 24 28 21',
monster:'l10 41 9 17 16 10 14 4 20 9 29 9 35 3 34 11 40 18 39 41 31 36 24 42 17 36 10 41|c24 20 6 6|b24 20 2|l16 31 20 34 24 31 28 34 33 31',egg:'c24 26 17 12|b24 25 6|l12 11 15 15|l32 9 30 14',
face:'c24 25 13 15|b19 22 1|b30 21 1|l24 23 27 29 23 29|l18 34 24 37 31 33|l12 18 16 8 23 13 28 6 34 12 37 19',hand:'l16 42 14 28 6 20 9 18 16 24 15 8 19 8 21 21 22 5 26 5 26 21 30 8 33 9 31 23 37 15 39 18 34 31 32 42'};
const TWIST={house:'l34 14 34 6 40 2 46 6 46 14 34 14',hat:'l14 9 34 8|l18 8 19 1 30 1 30 8',legs:'l18 40 17 46 13 46|l30 40 31 46 35 46',small:'l42 44 45 44 45 47 42 47 42 44',flower:'c42 35 2 2|l42 37 42 45',waves:'l1 43 7 40 13 44 19 40 25 44 31 40 37 44 43 40 47 43',angry:'l14 16 21 20|l34 15 27 20',zzz:'l38 12 43 12 38 17 43 17|l42 3 46 3 42 7 46 7',stars:'l6 8 6 14|l3 11 9 11|l42 6 42 12|l39 9 45 9|l44 33 44 37|l42 35 46 35',shades:'b18 21 3|b30 21 3|l14 20 34 20',steam:'l18 8 20 5 18 2|l27 8 29 5 27 2',eyes:'c18 21 3 3|c30 21 3 3|b19 21 1|b29 22 1',sweat:'l42 14 39 19 43 21 45 18 42 14|l5 16 3 20 7 20 5 16',wheels:'c14 42 4 4|c34 42 4 4',crown:'l15 10 14 2 20 6 24 1 28 6 34 2 33 10 15 10',flip:'l3 40 3 46|l44 3 44 8'};
function doodle(sub,twist,wob){return sprite('d'+sub+twist+wob,54,58,a=>{
  a.r(1,1,52,56,'w');a.r(1,55,52,2,'s');
  const j=n=>((Math.sin(n*12.9898+wob*7.1)*43758.5453)%1)*1.1,flip=twist==='flip';let q=1;
  const ln=(x,y,X,Y,c)=>{const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);for(let i=0;i<=n;i++){const py=y+(Y-y)*i/n;a.p(3+x+(X-x)*i/n,3+(flip?48-py:py),c)}};
  const go=(str,c)=>str.split('|').forEach(s=>{const k=s[0],n=s.slice(1).split(' ').map(Number);
    if(k==='l')for(let i=0;i+3<n.length;i+=2)ln(n[i]+j(i+n[i]),n[i+1]+j(i+n[i+1]+5),n[i+2]+j(i+2+n[i+2]),n[i+3]+j(i+2+n[i+3]+5),c);
    if(k==='c'){let px,py;for(let i=0;i<=14;i++){const t=i/13*6.28,x=n[0]+Math.cos(t)*n[2]+j(i+q),y=n[1]+Math.sin(t)*n[3]+j(i+q+9);if(i)ln(px,py,x,y,c);px=x;py=y}q+=3}
    if(k==='b')for(let y=-n[2];y<=n[2];y++)ln(n[0]-n[2],n[1]+y,n[0]+n[2],n[1]+y,c)});
  go(DOODLES[sub],'k');if(TWIST[twist])go(TWIST[twist],'r');
})}

const AVATARS=['me','vale','short','bun','traveler','cloak'];
// Backgrounds. Each paints once into its own small canvas; the floor starts at y = fl. sky = where the open part begins, below the top bar.
const SCENES=['park','room','beach','night'];
const bgs={};
function backdrop(id,W,H,fl,sky=0){
  const key=[id,W,H,fl,sky].join();if(bgs[key])return bgs[key];
  for(const k of Object.keys(bgs).slice(0,-16))delete bgs[k];
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const r=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h))};
  const o=(a,b,rx,ry,c)=>{for(let j=-ry;j<=ry;j++){const w=Math.round(rx*Math.sqrt(1-(j*j)/((ry+.4)*(ry+.4))));r(a-w,b+j,w*2+1,1,c)}};
  const hill=(f,c)=>{for(let i=0;i<W;i++){const y=Math.round(f(i));r(i,y,1,H-y,c)}};
  if(id==='park'){
    r(0,0,W,H,'#8fd4f2');r(0,fl-48,W,H,'#b5e4f3');r(0,fl-34,W,H,'#d8f1ee');
    o(W-20,sky+16,8,8,'#fff0a3');o(W-20,sky+16,6,6,'#ffe066');
    hill(i=>fl-20-8*Math.sin(i/24+1),'#a7d9a4');hill(i=>fl-9-6*Math.sin(i/19+3.4),'#7cc47a');
    const tree=(a,b,k)=>{r(a-1,b-6*k,3,6*k+2,'#7a4a2e');o(a,b-11*k,7*k,6*k,'#2f7d4f');o(a-1,b-13*k,5*k,4*k,'#46a05c');o(a-3,b-15*k,2*k,1*k,'#7ccf74')};
    tree(W*.05,fl+1,2);tree(W*.31,fl-5,1);tree(W*.7,fl-3,1);if(W>200)for(let i=1;i<W/45;i++)tree(i*45+(i*13)%17,fl-7+(i*5)%4,1);tree(W*.96,fl+1,2);
    r(0,fl,W,H,'#8ed069');r(0,fl,W,1,'#63aa52');
    for(let i=0;i<W;i+=5){const y=fl+3+(i*7)%Math.max(6,H-fl-4);r(i,y,1,2,'#63aa52');r(i+2,y+1,1,1,'#63aa52')}
    for(let i=4;i<W;i+=17){const y=fl+5+(i*5)%Math.max(5,H-fl-8),c=['#fff6e9','#f58fa0','#ffe066'][i%3];r(i,y-1,1,3,c);r(i-1,y,3,1,c);r(i,y,1,1,'#f2a33c')}
  }
  if(id==='room'){
    r(0,0,W,H,'#f7d9b9');for(let i=3;i<W;i+=10)r(i,0,4,fl,'#f3cda8');
    r(0,fl-20,W,20,'#b8584e');for(let i=6;i<W;i+=20){r(i,fl-15,14,10,'#a34940');r(i,fl-15,14,1,'#8a3a35')}r(0,fl-22,W,3,'#fff6e9');r(0,fl-3,W,3,'#fff6e9');
    r(0,fl,W,H,'#8d5a3c');for(let y=fl+6;y<H;y+=7){r(0,y,W,1,'#744630');for(let i=(y*13)%37;i<W;i+=37)r(i,y-6,1,6,'#744630')}
    if(fl>66){const a=Math.round(W/2),b=Math.max(14,fl-92);const h=new Date().getHours(),n=h<6||h>=19;
      r(a-21,b-2,42,40,'#7a4a2e');r(a-19,b,38,36,n?'#232052':h>=17?'#f49a8a':'#8fd4f2');
      if(n){[[-14,6],[-5,12],[9,20],[14,28],[-12,25]].forEach(([u,v])=>r(a+u,b+v,1,1,'#fff6e9'));o(a+10,b+9,4,4,'#fff0a3')}else{r(a-14,b+9,13,3,'#fff6e9');r(a-11,b+7,7,2,'#fff6e9');for(let i=-19;i<19;i++){const y=30+Math.round(2*Math.sin(i/5));r(a+i,b+y,1,36-y,'#7cc47a')}}
      r(a-1,b,2,36,'#7a4a2e');r(a-19,b+17,38,2,'#7a4a2e');r(a-24,b+37,48,3,'#5f3823');
      r(a-31,b-6,62,2,'#5f3823');for(let k=0;k<13;k++){const w=11-Math.floor(k/3);for(const s of[-1,1])r(s<0?a-29:a+29-w,b-4+k*3,w,3,k%4===3?'#c94b52':'#e0606a')}}
  }
  if(id==='beach'){
    const sea=fl-24;['#6d5a9c','#a8659f','#e27c93','#f79f7d','#ffc887'].forEach((c,i)=>r(0,i?sea-(5-i)*Math.max(8,sea/6.2):0,W,H,c));
    o(W*.31,sea-3,12,12,'#fff0b0');o(W*.31,sea-3,10,10,'#ffe37a');
    r(0,sea,W,H,'#3f7fb0');r(0,sea,W,1,'#8fc0d4');for(let k=0;k<7;k++)r(W*.31-9+k%3*3,sea+2+k*3,18-k*2,1,'#ffe37a');for(let i=5;i<W;i+=19)r(i,sea+4+(i*3)%15,7,1,'#73abc9');
    r(W*.66,sea-4,14,2,'#fff6e9');r(W*.66+2,sea-2,10,2,'#c94b52');for(let k=0;k<9;k++)r(W*.66+8,sea-13+k,Math.ceil(k*.7)+1,1,'#fff6e9');
    hill(i=>fl-3+2*Math.sin(i/14),'#fff1d2');hill(i=>fl-1+2*Math.sin(i/14),'#efc88b');
    for(let i=2;i<W;i+=7)r(i,fl+4+(i*11)%Math.max(4,H-fl-5),1,1,'#d3a567');
    for(let k=0;k<44;k++)r(W-5-Math.round(8*Math.sin(k/30)),fl+2-k,3,1,k%5?'#7a4a2e':'#5f3823');
    const px=W-13,py=fl-42;[[-1,.35],[-1,-.15],[1,.3],[1,-.2],[-.5,-.6]].forEach(([u,v])=>{for(let k=0;k<17;k++)r(px+u*k,py+v*k+k*k*.035,3,2,k%4?'#2f7d4f':'#46a05c')});
  }
  if(id==='night'){
    r(0,0,W,H,'#231d56');r(0,fl-62,W,H,'#34276e');r(0,fl-38,W,H,'#553285');
    for(let i=0;i<34;i++)r((i*47)%W,(i*29)%Math.max(8,fl-30),1,1,i%4?'#b9a7e0':'#fff6e9');
    o(20,sky+18,8,8,'#fff0b0');o(23,sky+16,7,7,'#231d56');
    for(let i=0,k=0;i<W;k++){const w=11+(k*7)%9,h=26+(k*17)%26;r(i,fl-h,w,h,'#3f2a78');i+=w}
    for(let i=-4,k=0;i<W;k++){const w=14+(k*5)%11,h=14+(k*23)%27;r(i,fl-h,w,h,'#1a1440');for(let a=2;a<w-2;a+=4)for(let b=3;b<h-2;b+=5)if((a*3+b*7+k*5)%4<2)r(i+a,fl-h+b,2,2,(a+b+k)%5?'#ffd76a':'#f58fa0');i+=w+1}
    r(0,fl-6,W,6,'#8a74b8');r(0,fl-6,W,1,'#b09cd8');r(0,fl,W,H,'#6a558f');for(let y=fl+6;y<H;y+=8){r(0,y,W,1,'#594680');for(let i=(y%16>7?0:9);i<W;i+=18)r(i,y-7,1,7,'#594680')}
  }
  return bgs[key]=cv;
}

// The Boh logo: Niki's tennis ball and the name, with a cream edge so it reads on every background.
const LOGO_COLORS={ o: '#ff6a00', k: '#2e1a16', w: '#fffdf0', g: '#d3e23c', d: '#a9bd2b' };
const LOGO = [
  '.......wwww........................................',
  '.......woow........................................',
  '.......woow........................................',
  'wwww...woow........................................',
  'wooww..woow........................................',
  'woooww.woow........................................',
  'wwooow.wwww........................................',
  '.wwoow.............................................',
  '..wwww.............................................',
  '......wwwwwww......................................',
  '....wwwkkkkkwww....................................',
  '...wwkkwggggkkww...................................',
  '..wwkggwgggggdkww..wwwwwwwwww...........wwwwww.....',
  '.wwkgggwwgggggdkww.wkkkkkkkkww..........wkkkkw.....',
  '.wkggggwwgggggddkw.wkkkkkkkkkw..........wkkkkw.....',
  'wwkggggwwgggggwwkwwwkkkkwkkkkw..wwwwwww.wkkkkwwww..',
  'wkgggggwgggggwwwdkwwkkkkwwkkkw.wwkkkkkwwwkkkkkkkww.',
  'wkggggwwggggwwdddkwwkkkkwkkkkwwwkkkkkkkwwkkkkkkkkww',
  'wkggggwwgggwwgdddkwwkkkkkkkkwwwkkkkkkkkkwkkkkkkkkkw',
  'wkgggwwggggwwgdddkwwkkkkkkkkkwwkkkkwkkkkwkkkkwkkkkw',
  'wkgwwwgggggwgddddkwwkkkkwkkkkkwkkkwwwkkkwkkkkwkkkkw',
  'wwkwwgggggwwddddkwwwkkkkwwkkkkwkkkwwwkkkwkkkkwkkkkw',
  '.wkdggggggwwddddkw.wkkkkwwkkkkwkkkkwkkkkwkkkkwkkkkw',
  '.wwkdddgddwwdddkww.wkkkkwkkkkkwkkkkkkkkkwkkkkwkkkkw',
  '..wwkddddddwddkww..wkkkkkkkkkwwwkkkkkkkwwkkkkwkkkkw',
  '...wwkkddddwkkww...wkkkkkkkkww.wwkkkkkwwwkkkkwkkkkw',
  '....wwwkkkkkwww....wwwwwwwwww...wwwwwww.wwwwwwwwwww',
  '......wwwwwww......................................',
];

// Numbers for the clock. The 5 of the game's font looks like an S or an 8, so these are drawn by hand.
const DIGITS={
  0: '.###.|#...#|#...#|#...#|#...#|#...#|.###.',
  1: '..#..|.##..|..#..|..#..|..#..|..#..|.###.',
  2: '.###.|#...#|....#|..##.|.#...|#....|#####',
  3: '.###.|#...#|....#|..##.|....#|#...#|.###.',
  4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.',
  5: '#####|#....|####.|....#|....#|#...#|.###.',
  6: '.###.|#....|#....|####.|#...#|#...#|.###.',
  7: '#####|....#|...#.|..#..|..#..|..#..|..#..',
  8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.',
  9: '.###.|#...#|#...#|.####|....#|....#|.###.',
  ':': '.|.|#|.|#|.|.',
};
/** A time such as 4:59, one empty column between the signs */
function digits(cv,text){
  const signs=[...text].map(c=>DIGITS[c].split('|')),x=cv.getContext('2d');cv.width=signs.reduce((n,s)=>n+s[0].length+1,-1);cv.height=7;x.fillStyle=P.y;let at=0;
  for(const s of signs){s.forEach((row,j)=>[...row].forEach((c,i)=>c==='#'&&x.fillRect(at+i,j,1,1)));at+=s[0].length+1}
}
