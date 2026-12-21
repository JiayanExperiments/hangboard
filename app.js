{
const $=i=>document.getElementById(i),M=$('m'),G=PROGRAM,TOTAL=G.holds*G.sets;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const TICK='<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.4 3.4L13 5" fill="none" stroke="#07253f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const save=(k,id,d)=>{(d?Store.put(k,id,d):Store.remove(id)).catch(()=>{broken=true;toast('Couldn’t save. Check your phone has space, then save a backup.')})};

/* Dates, all in local time */
const day=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d},plus=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const monday=t=>{const d=day(t);return plus(d,-((d.getDay()+6)%7))},same=(a,b)=>+day(a)===+day(b);
const fmt=(t,o={weekday:'short',day:'numeric',month:'short'})=>new Date(t).toLocaleDateString('en-AU',o).replace(',','');
const MIN=G.restDays+1;

/* Everything about "where are we" comes from the saved sessions */
function status(){
 const S=Store.all('session'),now=Date.now(),wk=monday(now),inWeek=w=>S.filter(s=>+monday(s.at)===+w).length,last=S[S.length-1];
 let next=day(now);
 if(last){const e=plus(day(last.at),MIN);if(e>next)next=e;if(inWeek(monday(next))>=G.perWeek)next=plus(monday(next),7)}
 const marks=[...S.filter(s=>s.feel==='hurt').map(s=>({at:s.at,t:'hurt'})),...Store.all('event').map(e=>({at:e.at,t:e.type}))].sort((a,b)=>a.at-b.at),hurt=marks.length>0&&marks[marks.length-1].t==='hurt';
 return{S,last,next,hurt,rest:next>day(now),today:!!last&&same(last.at,now),week:inWeek(wk),wk}}
const week=s=>`<div><p>${s.week} of ${G.perWeek} sessions this week</p><div class="wk">${['M','T','W','T','F','S','S'].map((l,i)=>{const d=plus(s.wk,i),f=s.S.some(x=>same(x.at,d)),o=!s.hurt&&!f&&same(d,s.next);return`<div>${l}<i class="${f?'f':o?'o':''}"${f?' title="Done"':o?' title="Next session"':''}>${d.getDate()}</i></div>`}).join('')}</div></div>`;
const nav=a=>`<nav>${[['today','Today'],['history','History'],['settings','Settings']].map(([k,l])=>`<button data-a="tab" data-v="${k}"${k===a?' aria-current="page"':''}>${l}</button>`).join('')}</nav>`;
const list=a=>`<div class="pn l">${a.map(x=>`<div class="tk"><span>${x}</span></div>`).join('')}</div>`;

const BACK=a=>`<button class="bk" data-a="${a}"><svg width="12" height="18" viewBox="0 0 12 18" aria-hidden="true"><path d="M10 2L3 9l7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>Back</button>`;
const held=(d,t)=>d>t?`${d} holds`:`${d} of ${t} holds`;
let view='today',warm=[],fin=null,R=null,broken=false,savedFeel='right';
const LS='hangboard-ui';let U={};try{U=JSON.parse(localStorage.getItem(LS)||'{}')||{}}catch(e){}
const keep=()=>{U.fin=fin&&!fin.id?fin:null;try{localStorage.setItem(LS,JSON.stringify(U))}catch(e){}};
const stale=s=>s.S.length>=3&&s.last.at>(U.backup||0)&&Date.now()-(U.backup||0)>14*864e5;

const V={
 today(){const s=status(),n=Store.settings().title.trim();
  if(s.hurt)return[`<h1>Let’s take a break</h1>${Art.board(false)}${list(['Stay off the board until everyday things don’t hurt','Go easy on small holds when you climb','Heard a pop, or it’s swollen? See a physio now. Otherwise, see one if it isn’t settling'])}<p class="m">Back again? Go extra light for your first session.</p><div class="end"><button class="b2" data-a="better">It doesn’t hurt any more</button>${nav('today')}</div>`,'tabs'];
  if(s.rest)return[`<div><h1>${s.today?'Done for today':'Rest day'}</h1><p class="m">${fmt(Date.now())}</p></div>${Art.board(false)}<div><h2>Next session: ${fmt(s.next)}</h2><p class="m">Rest is when your fingers get stronger.</p></div>${week(s)}<div class="end"><button class="b2" data-a="anyway">Train anyway</button>${nav('today')}</div>`,'tabs'];
  return[`<div><h1>${n?`Today’s training for ${esc(n)}`:'Today’s training'}</h1><p class="m">${fmt(Date.now())}</p></div>${Art.board(true)}<div><h2>Hold ${G.hold} seconds, rest ${G.rest} seconds</h2><p class="m">${G.holds} holds × ${G.sets} sets, about 8 min</p></div><div class="pn"><b>Keep it light</b><p class="m">Hold on like you’d hold a stair rail. Most of your weight stays on your feet.</p></div>${week(s)}<div class="end"><button class="go" data-a="warm">Start</button>${nav('today')}</div>`,'tabs']},
 warm(){const p=Store.settings().pet.trim();return[`${BACK('home')}<h1>${p?`${esc(p[0].toUpperCase()+p.slice(1))}<br>remember to warm up`:'Remember to warm up'}</h1><p class="m">5–10 minutes, then tick these off.</p><div class="pn l">${['Arms and shoulders','Wrists and hands','A few light holds on a big slot','No pain in my fingers or elbows today'].map((x,i)=>`<button class="tk" role="checkbox" aria-checked="${!!warm[i]}" data-a="tick" data-v="${i}"><i>${TICK}</i><span>${x}</span></button>`).join('')}</div><button class="link" data-a="hurts">Something hurts today</button><div class="end"><button class="go" data-a="ready">Next</button></div>`]},
 ready(){return[`${BACK(R?'return':'warmback')}<h1>Ready position</h1><div class="climb" style="width:100%;max-width:196px;margin:auto">${Art.climber()}</div><div>${Art.board(true)}<p class="c m" style="margin-top:8px">Your hands go here</p></div>${list(['Feet flat, knees slightly bent','Arms straight, shoulders relaxed','Four fingers in, almost straight'])}<div class="end">${R?'<button class="go" data-a="return">Back to training</button>':'<button class="go" data-a="go">I’m ready</button>'}</div>`]},
 run(){return[`<div class="bar">${BACK('menu')}<p class="top" id="r-top"></p><span></span></div><div class="mid"><div class="ph" id="r-ph" role="status"></div><div class="big" id="r-n"></div><div id="r-b"></div><div class="d" id="r-d"></div><p class="tip" id="r-t"></p></div><div class="two" id="r-c"><button data-a="pause">Pause</button><button data-a="stop">End</button></div><div class="end" id="r-p" hidden><button class="go" data-a="resume">Resume</button><button class="b2" data-a="stop">End session</button></div>`,'run']},
 feel(){return[`${fin.id?BACK('hist'):''}<h1>${fin.id?fmt(fin.at):'How did that feel?'}</h1><p class="m">${held(fin.done,fin.total)}</p><div class="o4" role="radiogroup" aria-label="How did that feel?">${Object.entries(FEEL).map(([k,f])=>`<button role="radio" aria-checked="${fin.feel===k}" data-a="feel" data-v="${k}"><b>${f.label}</b><span>${f.hint}</span></button>`).join('')}</div><textarea id="note" rows="2" maxlength="1000" placeholder="Add a note (optional)" aria-label="Note">${esc(fin.note)}</textarea><div class="end"><button class="go" data-a="save">Save</button>${fin.id?'<button class="link c" data-a="del">Delete this session</button>':''}</div>`]},
 done(){const s=status(),p=Store.settings().pet.trim(),f=FEEL[savedFeel],soon=(s.next-day(Date.now()))/864e5<6.5;return[`<h1>Nice work${p?' '+esc(p):''}<br>See you ${soon?fmt(s.next,{weekday:'long'}):fmt(s.next)}</h1><div class="pn"><b>${f.title}</b><p class="m">${f.next}</p></div>${week(s)}<div class="pn"><b>Sore tomorrow?</b><p class="m">Change your answer in History.</p></div><div class="end"><button class="go" data-a="tab" data-v="today">Done</button></div>`]},
 history(){const s=status(),W=new Set(s.S.map(x=>+monday(x.at)));let n=0,w=monday(Date.now());if(!W.has(+w))w=plus(w,-7);while(W.has(+w)){n++;w=plus(w,-7)}
  const bk=`<div class="pn"><b>${stale(s)?'Time for a backup':'Saved on this phone only'}</b><p class="m">Save a backup now and then, so you don’t lose it.${U.backup?` Last one: ${fmt(U.backup)}.`:''}</p><button class="link" data-a="backup">Save backup</button></div>`;
  return[`<h1>History</h1>${broken?'<div class="pn"><b>Not saving right now</b><p class="m">Turn off Private Browsing, or open the app from your Home Screen.</p></div>':''}${s.S.length?`<div class="st"><div class="pn"><b>${s.S.length}</b><p class="m">session${s.S.length===1?'':'s'} so far</p></div><div class="pn"><b>${n}</b><p class="m">week${n===1?'':'s'} in a row</p></div></div>${stale(s)?bk:''}<div class="pn l">${[...s.S].reverse().map(x=>`<div class="tk" style="justify-content:space-between"><div><b>${fmt(x.at)}</b><p class="m">${FEEL[x.feel].label}. ${held(x.done,x.total)}${x.note?'<br>'+esc(x.note):''}</p></div><button class="link" data-a="edit" data-v="${esc(x.id)}" aria-label="Edit ${fmt(x.at)}">Edit</button></div>`).join('')}</div>${stale(s)?'':bk}`:'<p>No sessions yet. Your first one will show up here.</p>'}<div class="end">${nav('history')}</div>`,'tabs']},
 settings(){const c=Store.settings();return[`<h1>Settings</h1><div class="pn" style="display:grid;gap:16px"><label for="s-title">Name on Today<input id="s-title" maxlength="24" value="${esc(c.title)}" autocomplete="off"></label><label for="s-pet">Name in messages<input id="s-pet" maxlength="24" value="${esc(c.pet)}" autocomplete="off"></label><p class="m">Leave either one empty to show no name.</p></div><div class="pn l"><button class="tk" role="checkbox" aria-checked="${c.sound}" data-a="sound"><i>${TICK}</i><span>Beeps during training</span></button><button class="tk link" data-a="test">Play a test beep</button></div><div class="pn"><b>Backup</b><p class="m">Your history lives only on this phone. Deleting the app or changing phones can erase it.</p><button class="link" data-a="backup">Save backup</button><br><button class="link" data-a="restore">Restore from backup</button><input id="file" type="file" accept=".json,application/json" hidden></div><div class="end">${nav('settings')}</div>`,'tabs']}
};
function show(v,top=true){view=v;const[h,c='']=V[v]();M.className=c;M.innerHTML=h;$('hint').hidden=true;if(top)scrollTo(0,0)}

/* Sound and screen */
let ac,lock=null;
const unlock=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}};
const beep=(f,d,force)=>{if(!force&&!Store.settings().sound)return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}};
const wake=async on=>{try{if(on){if(!lock||lock.released)lock=await navigator.wakeLock.request('screen')}else{await lock?.release();lock=null}}catch(e){}};

/* The timer. It works from the clock, not from counting ticks, so it stays accurate. */
const seq=()=>{const q=[{t:'prep',d:G.ready,s:1,r:1}];for(let s=1;s<=G.sets;s++)for(let r=1;r<=G.holds;r++){q.push({t:'hold',d:G.hold,s,r});if(r<G.holds)q.push({t:'let',d:G.rest,s,r});else if(s<G.sets)q.push({t:'set',d:G.setRest,s,r})}return q};
function begin(){Walk.reset();R={q:seq(),i:0,end:Date.now()+G.ready*1000,left:null,done:0,per:{},redo:0,last:-1,id:0};unlock();wake(true);show('run');loop()}
const loop=()=>{clearInterval(R.id);R.last=-1;R.id=setInterval(tick,80);tick()};
function tick(){if(!R)return;if(R.left!=null)return;
 while(R.end<=Date.now()){const x=R.q[R.i];if(x.t==='hold'){R.done++;R.per[x.s]=x.r}R.i++;if(R.i>=R.q.length)return finish();R.end+=R.q[R.i].d*1000;R.last=-1;beep(R.q[R.i].t==='hold'?1040:R.q[R.i].t==='prep'?700:520,R.q[R.i].t==='hold'?.35:.5)}
 const n=Math.ceil((R.end-Date.now())/1000),x=R.q[R.i];if(n===R.last)return;R.last=n;if(n<=3&&n<x.d&&x.t!=='hold')beep(700,.12);paint(n)}
const nxt=x=>{const h=R.q.slice(R.i+1).find(y=>y.t==='hold');return h?h.s!==x.s?`Next: set ${h.s} of ${G.sets}`:`Next: hold ${h.r} of ${G.holds}`:''};
function paint(n){const x=R.q[R.i],p=R.left!=null,k=x.t,end=x.s===G.sets&&x.r===G.holds;
 M.className='run '+(k==='hold'&&!p?'hold':k==='prep'&&!p?'':'rest');
 $('r-top').textContent=`Set ${x.s} of ${G.sets}${k==='set'?' done':''}`;$('r-ph').textContent=p?'Paused':{prep:'Get ready',hold:'Hold',let:'Let go',set:'Rest'}[k];
 $('r-n').hidden=p;$('r-n').className='big'+(k==='set'?' long':'');$('r-n').textContent=k==='set'?`${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`:n;
 const pic=k==='set'?(p?'sit':'walk'):!p&&(k==='hold'||k==='prep')?'hands':'board';if($('r-b').dataset.h!==pic){$('r-b').dataset.h=pic;Walk.stop();if(k==='set')Walk.mount($('r-b'),!p);else $('r-b').innerHTML=Art.board(pic==='hands')}$('r-d').hidden=k==='set'
 const f=k==='prep'?x.r-1:x.r-(p&&k==='hold'?1:0);$('r-d').innerHTML=Array.from({length:G.holds},(_,i)=>`<i class="${i<f?'f':''}"></i>`).join('');
 $('r-t').innerHTML=p?(k==='hold'||k==='prep'?`Next: hold ${x.r} of ${G.holds}`:nxt(x)):k==='prep'?'Hands on the outer slots':k==='hold'?(end?'Last one':'Light grip, feet down'):k==='set'?`Shake out your hands<br>${nxt(x)}`:nxt(x);
 $('r-c').hidden=p;$('r-p').hidden=!p}
function pause(){if(!R||R.left!=null)return;R.left=Math.max(0,R.end-Date.now());paint(Math.ceil(R.left/1000)||1);wake(false)}
function resume(){if(!R||R.left==null)return;unlock();wake(true);const x=R.q[R.i];
 // A hold that was cut short starts again, after a few seconds to get back on.
 if(x.t==='hold'){R.q.splice(R.i,0,{t:'prep',d:5,s:x.s,r:x.r});R.left=5000}else R.left=Math.max(R.left,3000);
 R.end=Date.now()+R.left;R.left=null;loop()}
function finish(){clearInterval(R.id);Walk.stop();wake(false);const d=R.done;R=null;if(!d)return show('today');if(d>=TOTAL){beep(780,.25);setTimeout(()=>beep(1040,.6),200)}fin={at:Date.now(),program:G.id,board:G.board,grip:G.grip,hold:G.hold,rest:G.rest,done:d,total:TOTAL,feel:'',note:''};keep();show('feel')}

/* Dialog and message bar */
let askFn=null,back=null;
let noFn=null;function ask(t,p,yes,no,fn,nf){back=document.activeElement;askFn=fn;noFn=nf||null;$('ask').innerHTML=`<div><h2 id="askt">${t}</h2><p class="m">${p}</p><button class="go" data-a="no">${no}</button><button class="b2" data-a="yes">${yes}</button></div>`;$('ask').hidden=false;$('ask').querySelector('.go').focus()}
const shut=()=>{$('ask').hidden=true;askFn=noFn=null;back?.focus?.()};
let tt;function toast(m,undo){const e=$('toast');e.replaceChildren(m);if(undo){const b=document.createElement('button');b.textContent='Undo';b.onclick=()=>{undo();e.hidden=true;show(view,false)};e.append(b)}e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,6000)}

// Going back during a session: pick the set to start again from.
function menu(){pause();const x=R.q[R.i],cur=x.s,live=x.t!=='set';askFn=null;back=document.activeElement;
 $('ask').innerHTML=`<div><h2 id="askt">Go back to…</h2><p class="m">You’ll carry on from there.</p><button class="rw" data-a="stand"><b>Ready position</b><span>See how to stand</span></button>${Array.from({length:cur},(_,i)=>i+1).map(s=>`<button class="rw" data-a="jump" data-v="${s}"><b>Set ${s}</b><span>${s===cur&&live?'Start this set again':`${G.holds} of ${G.holds} holds`}</span></button>`).join('')}<button class="go" data-a="keepgoing">Keep going</button></div>`;$('ask').hidden=false;$('ask').querySelector('.go').focus()}
function jump(s){const again=Object.entries(R.per).reduce((n,[k,v])=>n+(k>=s?v:0),0),go=()=>{const q=seq(),i=q.findIndex(x=>x.t==='hold'&&x.s===s);R.q=[{t:'prep',d:G.ready,s,r:1},...q.slice(i)];R.i=0;for(const k in R.per)if(k>=s)delete R.per[k];if(again)R.redo++;R.end=Date.now()+G.ready*1000;R.left=null;unlock();wake(true);loop()};
 shut();if(again>G.holds||(again&&R.redo))ask(`Go back to set ${s}?`,`That’s ${again} more hold${again===1?'':'s'} for your fingers today. Keep them extra light.`,`Go back to set ${s}`,'Keep going',go,resume);else go()}

const A={
 home(){show('today')},warmback(){show('warm')},hist(){fin=null;keep();show('history')},menu,jump(v){jump(+v)},stand(){shut();show('ready')},keepgoing(){shut();resume()},
 return(){show('run');paint(Math.ceil(R.left/1000)||1)},
 tab(v){fin=null;keep();show(v)},warm(){warm=[];show('warm')},tick(v){warm[v]=!warm[v];show('warm',false);M.querySelector(`[data-v="${v}"]`).focus()},
 ready(){warm.filter(Boolean).length>=4?show('ready'):toast('Tick all four first')},go:begin,
 hurts(){save('event',Store.newId(),{at:Date.now(),type:'hurt'});show('today')},better(){save('event',Store.newId(),{at:Date.now(),type:'better'});show('today')},
 anyway(){const s=status();ask('Sure you want to train today?','Your fingers need about 2 days between sessions.','Train anyway',`Wait for ${fmt(s.next)}`,()=>A.warm())},
 pause,resume,stop(){pause();ask('End this session?','We’ll save what you’ve done.','End session','Keep going',()=>finish())},
 yes(){const f=askFn;shut();f?.()},no(){const f=noFn;shut();f?.()},
 feel(v){fin.feel=v;if(!fin.id)keep();show('feel',false);M.querySelector(`[data-v="${v}"]`).focus()},
 save(){if(!fin.feel)return toast('Pick one first');const{id,...d}=fin;save('session',id||Store.newId(),d);savedFeel=d.feel;fin=null;keep();show(id?'history':d.feel==='hurt'?'today':'done')},
 edit(v){fin={...status().S.find(s=>s.id===v)};show('feel')},
 del(){const{id,...d}=fin;save('session',id,null);fin=null;show('history');toast('Session deleted',()=>save('session',id,d))},
 sound(){const c=Store.settings();save('setting','settings',{...c,sound:!c.sound});show('settings',false)},test(){unlock();setTimeout(()=>beep(1040,.5,true),60)},
 async backup(){const d=new Date(),n=`hangboard-backup-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`,f=new File([Store.exportAll()],n,{type:'application/json'});
  try{if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f]});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}U.backup=Date.now();keep();show(view,false);toast('Backup made')}catch(e){if(e.name!=='AbortError')toast('That didn’t work. Try again.')}},
 restore(){$('file').click()}
};
addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset.v)});
addEventListener('input',e=>{const i=e.target.id;if(i==='note'){fin.note=e.target.value;if(!fin.id)keep()}if(i==='s-title'||i==='s-pet')save('setting','settings',{...Store.settings(),[i.slice(2)]:e.target.value})});
addEventListener('change',async e=>{if(e.target.id!=='file'||!e.target.files[0])return;try{const n=await Store.importAll(await e.target.files[0].text());show('history');toast(n?`${n} session${n===1?'':'s'} restored`:'Nothing new in that backup')}catch(x){toast('That isn’t a Hangboard backup file')}});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(stop)stop();else if(!$('ask').hidden)shut()});

/* Opening animation: every time the app is opened. Double-tap skips it. */
let stop=null,tap=0,away=0;
function intro(){show('today');const b=M.querySelector('.board'),s=$('stage');if(!b||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 M.classList.add('wait');s.hidden=$('hint').hidden=false;const text=()=>{M.classList.add('in');M.classList.remove('wait');b.style.opacity=0;$('hint').hidden=true},done=()=>{text();b.style.opacity='';s.hidden=true;s.innerHTML='';stop=null};done.text=text;
 try{stop=Intro.play(s,b,done,!!b.getAttribute('aria-label').includes('hands'))}catch(e){done()}}
$('stage').addEventListener('pointerup',e=>{const n=e.timeStamp;if(n-tap<400){tap=0;stop?.()}else tap=n});
document.addEventListener('visibilitychange',()=>{if(document.hidden){away=Date.now();pause()}else if(!R&&!stop&&view==='today'&&$('ask').hidden){if(Date.now()-away>6e5)intro();else show('today',false)}});

Store.init().catch(()=>{broken=true}).then(()=>{if(U.fin){fin=U.fin;show('feel')}else intro()});
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
