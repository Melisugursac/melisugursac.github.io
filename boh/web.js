// The parts that belong to the browser: the Back button, keeping the screen on while drawing, and playing offline.
(()=>{
const $=s=>document.querySelector(s);
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});

// Android's Back button and the iPhone's edge swipe press the game's own Back button.
// One extra history entry stands in for "not on Home"; it is taken away again on Home, so Back leaves from there.
let leaving=false;
const guarded=()=>!!history.state?.boh;
function sync(){
  if(leaving)return;
  if($('#b-back')){if(!guarded())history.pushState({boh:1},'')}
  else if(guarded()){leaving=true;history.back()}
}
addEventListener('popstate',()=>{if(leaving)leaving=false;else if(!guarded())$('#b-back')?.click();sync()});

// Keep the screen on while the drawing clock runs, so "time's up" is seen and heard
let lock=null,asking=false;
async function awake(){
  const want=!!$('#clock')&&!document.hidden;
  if(want&&!lock&&!asking&&navigator.wakeLock){asking=true;
    try{const l=lock=await navigator.wakeLock.request('screen');l.addEventListener('release',()=>{if(lock===l)lock=null})}catch{}
    asking=false;if(!$('#clock'))awake()}
  else if(!want&&lock){const l=lock;lock=null;l.release().catch(()=>{})}
}
document.addEventListener('visibilitychange',awake);
new MutationObserver(()=>{sync();awake()}).observe($('#top'),{childList:true});
sync();awake();
})();
