// The players' own films: reading a file or a typed title, and which mood a film fits. Ported from the phone app (csv.ts, films.ts).
// The phone app's own film list and its scores come from IMDb, whose terms don't allow publishing them, so they must not be added here.
(()=>{
// The column names are the ones IMDb uses when someone exports their list, so an exported list works as it is
const COLUMNS={id:['const'],title:['title'],it:['italian title'],year:['year'],minutes:['runtime (mins)','runtime'],genres:['genres']};

// Splits a table into cells. Cells in "quotes" may hold commas and line breaks
function cells(text,by){const rows=[];let row=[],cell='',quoted=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(quoted){if(c!=='"')cell+=c;else if(text[i+1]==='"')cell+=text[++i];else quoted=false}
    else if(c==='"'&&!cell.trim()){quoted=true;cell=''}
    else if(c===by){row.push(cell.trim());cell=''}
    else if(c==='\n'){rows.push([...row,cell.trim()]);row=[];cell=''}
    else cell+=c}
  rows.push([...row,cell.trim()]);return rows.filter(r=>r.some(Boolean))}
const number=(t='')=>Number(t.replace(',','.'))||0;
// One title on each line, which may end with the year: Moon (2009)
const plain=text=>text.split(/\r?\n/).flatMap(line=>{const[,title,year]=line.trim().match(/^(.*?)(?:\s*\((\d{4})\))?$/)||[];
  return title?[{id:'',title,it:'',year:Number(year||0),minutes:0,genres:[]}]:[]});
// Films from a table with a Title column, or from a plain list. Nothing for a table without titles
function read(text){const clean=text.replace(/^\uFEFF/,''),first=clean.slice(0,clean.search(/[\r\n]|$/));
  // Numbers and other spreadsheet apps write ; between cells where the comma is used in numbers
  const rows=cells(clean,first.split(';').length>first.split(',').length?';':','),head=(rows[0]||[]).map(h=>h.toLowerCase());
  const col=Object.fromEntries(Object.entries(COLUMNS).map(([k,names])=>[k,names.map(n=>head.indexOf(n)).find(i=>i>=0)??-1]));
  if(col.title<0)return head.length>3?[]:plain(clean);
  return rows.slice(1).flatMap(r=>{const get=k=>r[col[k]]??'';
    return get('title')?[{id:/^tt\d+$/.test(get('id'))?get('id'):'',title:get('title'),it:get('it'),year:number(get('year')),minutes:number(get('minutes')),genres:get('genres').split(',').map(g=>g.trim()).filter(Boolean)}]:[]})}

// The same title for comparing: no capitals, accents or punctuation
const same=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const matches=(a,b)=>a.id&&b.id?a.id===b.id:!a.year||!b.year||a.year===b.year;
// Adds the films that aren't there yet, up to 2000
function merge(list,more){const all=[...list],by=new Map();
  const keys=f=>[f.id,same(f.title),same(f.it)].filter(Boolean),put=f=>{for(const k of new Set(keys(f)))by.set(k,[...(by.get(k)||[]),f])};
  all.forEach(put);
  for(const f of more){if(all.length>=2000)break;if([f.id,same(f.title)].flatMap(k=>by.get(k)||[]).some(k=>matches(f,k)))continue;all.push(f);put(f)}
  return all}

const has=(f,...any)=>f.genres.some(g=>any.includes(g));
// Which films fit a mood, from the genres in the file. The letters are those of FETCH.moods
const MOODS={
  f:f=>has(f,'Comedy'),
  // A drama only when it is a family film: the others are often sad
  c:f=>!has(f,'Horror','Thriller','Crime','War','Action')&&(has(f,'Family')||has(f,'Animation','Romance','Music','Musical')&&!has(f,'Drama')),
  e:f=>has(f,'Action','Adventure','Thriller','Mystery','Crime'),
  s:f=>has(f,'Horror'),
  b:f=>f.minutes>0&&f.minutes<=95,
  n:f=>f.year>=new Date().getFullYear()-1
};
window.FILMS={read,merge,fits:(f,mood)=>!mood||!!MOODS[mood]?.(f),name:(f,lang)=>((lang==='it'&&f.it)||f.title)+(f.year?` (${f.year})`:'')};
})();
