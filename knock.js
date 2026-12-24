{
const $=s=>document.querySelector(s), app=$('#app'), LS='knock-v1', HOSTED=/(^|\.)(claude\.ai|claudeusercontent\.com)$/.test(location.hostname),
 URL_=HOSTED?'https://claude.ai/artifact/1MhW1FrPVnHsw3gtCSjPvR':location.origin+location.pathname; // on its own website, Knock's link is wherever it is hosted
// Opened from the Home Screen icon. iPhone gives that app its own storage, apart from Safari's.
const APP=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
// Opens the Home Screen app instead of Safari. Apple does not document webapp://; it was reported working from
// Shortcuts on iOS 16.4 and later, and failing on some iOS 26 versions, so the normal link stays available.
const APP_URL=URL_.replace(/^https?:/,'webapp:'), LINK=APP?APP_URL:URL_;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)], wait=ms=>new Promise(r=>setTimeout(r,ms));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const p2=n=>String(n).padStart(2,'0'), hm=d=>p2(d.getHours())+':'+p2(d.getMinutes()), hr=h=>h>=24?'midnight':p2(h)+':00';
const dkey=(d=new Date())=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const tomorrow=()=>{const d=new Date();return dkey(new Date(d.getFullYear(),d.getMonth(),d.getDate()+1,12))};
const words=s=>s.trim().split(/\s+/).filter(Boolean).length;
const plural=(n,w)=>n+' '+w+(n===1?'':'s');

// ---------- saved state ----------
const RULES={mins:10,max:4,gap:45,close:23,open:6,n:1,grow:true};
const fresh=()=>({ready:false,cfgAt:0,apps:['instagram'],own:[],acts:['breathe','reason','read','trivia'],mine:[],rules:{...RULES},pend:null,days:{},seen:[],moved:false,lockDay:''});
let S=fresh(), had=false, doc=null, loaded=false, writing=false, again=false;
try{const v=JSON.parse(localStorage.getItem(LS));if(v){S={...S,...v};had=true}}catch(e){}
function merge(a,b){ // newest choices win; what happened on any device is kept
  const m={...fresh(),...((b.cfgAt||0)>(a.cfgAt||0)?b:a)}; m.ready=!!(a.ready||b.ready); m.days={};
  for(const k of new Set([...Object.keys(a.days||{}),...Object.keys(b.days||{})])){
    const x=a.days?.[k]||{},y=b.days?.[k]||{},seen=new Map();
    [...(x.passes||[]),...(y.passes||[])].forEach(p=>seen.set(p.at,p));
    m.days[k]={no:Math.max(x.no||0,y.no||0),tests:Math.max(x.tests||0,y.tests||0),passes:[...seen.values()].sort((p,q)=>p.at-q.at)};
  } return m;
}
// iPhone copies a site's cookies, and nothing else, into the app when it is added to the Home Screen. So Safari
// keeps the choices and today's keys in a cookie, and the app starts from them the first time it opens.
const CK='knock_setup';
function local(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}
  if(!APP&&!HOSTED){const k=dkey(),{moved,seen,days,...c}=S,v=encodeURIComponent(JSON.stringify({...c,days:days[k]?{[k]:days[k]}:{}}));if(v.length<3800)document.cookie=`${CK}=${v};path=${location.pathname.replace(/[^/]*$/,'')};max-age=31536000;SameSite=Lax`}}
if(APP&&!had){try{const v=document.cookie.split('; ').find(c=>c.startsWith(CK+'='));if(v){S={...S,...JSON.parse(decodeURIComponent(v.slice(CK.length+1)))};had=true;local()}}catch(e){}}
async function remote(){ if(!doc||!loaded)return; if(writing){again=true;return} writing=true;
  try{await doc.set(JSON.parse(JSON.stringify(S)))}catch(e){} writing=false; if(again){again=false;remote()} }
function save(choice){ if(choice)S.cfgAt=Date.now(); Object.keys(S.days).sort().slice(0,-60).forEach(k=>delete S.days[k]); local(); remote(); }
async function connect(){
  try{ const use=window.claude?.use; if(!use)return;
    const [db,user]=await Promise.all([use('db'),use('user')]); const id=db&&user&&await user.id(); if(!id)return;
    const d=db.doc('data/users/'+id+'/knock'); const snap=await d.get();
    if(!snap.exists&&snap.metadata?.fromCache)return;
    if(snap.exists)S=merge(S,snap.data()); doc=d; loaded=true; save();
  }catch(e){}
}
const today=()=>S.days[dkey()]||{no:0,tests:0,passes:[]};
const touch=()=>S.days[dkey()]??={no:0,tests:0,passes:[]};
function rules(){ if(S.pend&&dkey()>=S.pend.from){S.rules={...RULES,...S.pend.rules};S.pend=null;save()} return S.rules }
const started=()=>Object.values(S.days).some(d=>d.passes?.length);

const allApps=()=>[...APPS.map(a=>({id:a[0],name:a[1],c:a[2],url:a[3],pic:a[4],f:a[5]||'#fff'})),...S.own.map((o,i)=>({id:o.id,name:o.name,c:OWN_COLORS[i%4],url:'',pic:o.name[0].toUpperCase(),f:'#fff',own:true}))];
const myApps=()=>allApps().filter(a=>S.apps.includes(a.id));
const allActs=()=>[...ACTS.map(a=>({id:a[0],name:a[1],d:a[2]})),...S.mine.map(m=>({id:m.id,name:m.name,d:m.secs+' seconds, added by you',secs:m.secs,own:true}))];
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);

function status(now=Date.now()){
  const r=rules(),D=today(),h=new Date(now).getHours();
  const last=Object.values(S.days).flatMap(d=>d.passes||[]).sort((a,b)=>b.at-a.at)[0];
  const end=last?last.at+last.mins*6e4:0;
  if(now<end) return {k:'live',until:hm(new Date(end)),end,app:last.app};
  if(S.lockDay===dkey()) return {k:'cap',until:r.open?hr(r.open):'midnight'};
  if((r.close<24&&h>=r.close)||h<r.open) return {k:'night',until:hr(r.open)};
  if(D.passes.length>=r.max) return {k:'cap',until:r.open?hr(r.open):'midnight'};
  if(last&&now<end+r.gap*6e4) return {k:'gap',until:hm(new Date(end+r.gap*6e4))};
  return {k:'open'};
}
// The key is a list of every minute it works for. The iPhone automation checks that the time now is in the list.
// Phones write the time in different ways (24-hour, "224 PM", Arabic numerals), so each minute is listed in all of them.
function keyText(from,mins){
  const ar=s=>s.replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),out=[];
  for(let i=0;i<=mins;i++){const d=new Date(from+i*6e4),h=d.getHours(),m=p2(d.getMinutes()),pm=h>=12,h12=(h%12||12)+m;
    const a=p2(h)+m; out.push(a,ar(a)); for(const g of [' ','\u202f'])out.push(h12+g+(pm?'PM':'AM'),ar(h12)+g+(pm?'م':'ص'));}
  return 'Knock key: '+[...new Set(out)].join(', ');
}
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){return false}}

// ---------- drawing ----------
const pic=(p)=>ICONS[p]?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICONS[p]}</svg>`:`<b>${esc(p)}</b>`;
const door=(a,open=0,tag='div',cls='')=>`<${tag} class="door ${cls}" ${tag==='button'?`data-app="${esc(a.id)}" aria-label="${esc(a.name)}"`:''} style="--c:${a.c};--f:${a.f}"><span class="frame"><span class="room"><i></i><i></i><i></i><i></i></span></span><span class="leaf" style="transform:rotateY(${-Math.round(open*78)}deg)"><span class="win">${pic(a.pic)}</span><span class="name">${esc(a.name)}</span><span class="pan"></span><span class="knob"></span></span></${tag}>`;
const keySvg=u=>`<svg class="${u?'used':''}" viewBox="0 0 42 22" aria-hidden="true"><path d="M18 9h22v5h-3v5h-4v-5h-3v4h-4v-4h-8z" fill="#e0a51c"/><circle cx="11" cy="11" r="10" fill="#ffd34d"/><circle cx="11" cy="11" r="10" fill="none" stroke="#e0a51c" stroke-width="2"/><circle cx="9" cy="11" r="3" fill="var(--page)"/></svg>`;
let ticks=[],view='',run=null;
const every=(f,ms)=>{const t=setInterval(f,ms);ticks.push(t);return t};
function paint(html,{busy=false,hall='',top=true}={}){
  ticks.forEach(clearInterval);ticks=[];
  app.innerHTML=(hall?`<div class="hall"><div class="doors">${hall}</div></div>`:'')+`<div class="sheet ${hall?'':'top'}">${html}</div>`;
  app.className=busy?'busy':''; if(top)scrollTo(0,0);
}
const on=(id,f)=>{const b=document.getElementById(id);if(b)b.onclick=f};
function nav(){const h=location.hash.slice(1)||'doors';$('#nav').innerHTML=[['doors','Doors','<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18"/><circle cx="14.500" cy="12.500" r="1"/>'],['apps','Apps','<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'],['activities','Activities','<path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>'],['rules','Rules','<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>'],['iphone','Set up','<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>']].map(([k,n,i])=>`<a href="#${k}" ${k===h?'class="on" aria-current="page"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${i}</svg>${n}</a>`).join('');$('#nav').hidden=!S.ready||S.moved&&!APP}

// ---------- doors ----------
function doors(){
  view='doors';run=null;const st=status(),r=S.rules,D=today(),A=myApps(),left=r.max-D.passes.length;
  const mins=D.passes.reduce((n,p)=>n+p.mins,0);
  const t={open:['Which door?',`${plural(left,'key')} left today. Each key opens your apps for ${r.mins} minutes.`],
    live:['Your key is working.',`You can open your apps until ${st.until}. After that the doors close again.`],
    gap:['Too soon.',`You can knock again at ${st.until}. Go and do something else.`],
    cap:['No keys left today.',`New keys come tomorrow${r.open?' at '+st.until:''}.`],
    night:['The hallway is closed.',`The doors open at ${st.until}. Good night.`]}[st.k];
  paint(`<div class="stack"><h1>${t[0]}</h1><p>${t[1]}</p></div><div class="keys" role="img" aria-label="${D.passes.length} of ${r.max} keys used">${Array.from({length:r.max},(_,i)=>keySvg(i<D.passes.length)).join('')}</div>
   ${st.k==='live'?'<button class="main" id="re">Copy my key again</button><p class="say sm" id="res" role="status">Use this if Knock opens before your time is over.</p>':''}
   <div class="facts"><div><b>${D.no}</b><span>times you walked away today</span></div><div><b>${mins} min</b><span>of keys used today</span></div></div>${APP||HOSTED?'':'<div class="note"><b>Get the Knock app</b><span>Full screen, with its own icon.</span><a class="b" href="#app-icon">Show me how</a></div>'}`,
   {hall:A.map(a=>door(a,st.k==='live'&&st.app===a.id?1:0,'button')).join('')});
  on('re',async()=>{const ok=await copy(keyText(Date.now(),Math.max(0,Math.floor((st.end-Date.now())/6e4))));$('#res').textContent=ok?'Copied. Open your app now.':'Your phone did not allow the copy. Try once more.'});
  app.querySelectorAll('.door').forEach(b=>b.onclick=()=>{if(status().k==='open')ask(b.dataset.app)});
  every(()=>{if(view==='doors'&&status().k!==st.k)doors()},10000);
}
const count=()=>Math.min(3,S.rules.n+(S.rules.grow?today().passes.length:0));
function ask(id){
  view='ask';const a=allApps().find(x=>x.id===id);if(!a)return doors();const n=count();
  paint(`<div class="stack"><h1>Do you really want ${esc(a.name)} now?</h1><p>It costs one key and ${n===1?'one activity':n+' activities'}.</p></div>
   <div class="stack"><button class="main" id="no">No, walk away</button><button id="yes">Knock</button><button class="link" id="bk">Back to the doors</button></div>`,{hall:door(a,0,'div','big')});
  on('bk',doors);on('no',()=>{touch().no++;save();away()});
  on('yes',()=>{if(status().k!=='open')return doors();
    const pool=allActs().filter(x=>S.acts.includes(x.id));let l=[];while(l.length<n)l.push(...shuffle(pool));
    run={app:a,list:l.slice(0,n),i:0,why:''};step()});
}
function away(){view='away';const n=today().no;
  paint(`<div class="stack"><h1>Good. The door stays shut.</h1><p>You have walked away ${plural(n,'time')} today. You can close this now.</p></div><button id="bk">Back to the doors</button>`,{hall:myApps().map(a=>door(a)).join('')});on('bk',doors)}

// ---------- activities ----------
function step(){
  if(!run)return doors(); view='run';
  if(run.i>=run.list.length)return run.test?(location.hash==='#activities'?activities():location.hash='activities'):opened();
  const a=run.list[run.i],me=run;
  const frame=(title,body)=>paint(`${run.test?'<p class="mute">You are trying this one out.</p>':`<div class="prog" role="img" aria-label="Activity ${run.i+1} of ${run.list.length}">${run.list.map((_,i)=>`<i class="${i<run.i?'d':i===run.i?'n':''}"></i>`).join('')}</div>`}<h1>${esc(title)}</h1>${body}<div id="end" class="stack"></div><button class="link" id="quit">${run.test?'Stop':'I changed my mind'}</button>`,{busy:true});
  const done=msg=>{if(run!==me||view!=='run')return;const e=$('#end');if(!e||e.dataset.d)return;e.dataset.d=1;e.innerHTML=`${msg?`<p class="say">${esc(msg)}</p>`:''}<button class="main" id="next">${run.i+1<run.list.length?'Next activity':run.test?'Finish':'Open the door'}</button>`;on('next',()=>{run.i++;step()});e.scrollIntoView({block:'nearest'})};
  (DO[a.id]||(()=>timed(a.name,'',a.secs||30)))(frame,done,run);
  function timed(t,p,s){timer(frame,done,t,p,s)}
  on('quit',()=>{if(run.test){run.i=1e9;return step()}touch().no++;save();run=null;away()});
}
function timer(frame,done,title,text,secs){
  let left=secs;frame(title,`${text?`<p class="read">${esc(text)}</p>`:''}<div class="big" id="tm">${left}</div><button class="main" id="go">Start</button>`);
  on('go',()=>{$('#go').remove();const t=every(()=>{$('#tm').textContent=--left;if(left<=0){clearInterval(t);done('Done. Well done.')}},1000)});
}
function choices(host,right,wrong,cb){ // a wrong answer locks the buttons, so guessing is slower than thinking
  host.innerHTML=`<div class="opts">${shuffle([right,...wrong]).map(o=>`<button>${esc(o)}</button>`).join('')}</div><p class="say" role="status"></p>`;
  const box=host.firstChild,say=host.lastChild;
  box.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled||box.inert)return;
    if(b.textContent===right){b.className='ok';box.inert=true;say.textContent='Correct.';cb()}
    else{b.className='no';b.disabled=true;box.inert=true;box.style.opacity=.5;say.textContent='Not that one. Think again.';setTimeout(()=>{box.inert=false;box.style.opacity=''},4000)}};
}
function unseen(kind,arr,n){let free=arr.filter((_,i)=>!S.seen.includes(kind+i));if(free.length<n){S.seen=S.seen.filter(s=>!s.startsWith(kind));free=arr}const got=shuffle(free).slice(0,n);got.forEach(g=>S.seen.push(kind+arr.indexOf(g)));save();return got}
const DO={
 breathe(frame,done){frame('Breathe with the circle',`<div class="breath"><i></i><span id="bt">Ready</span></div><p class="mute" style="text-align:center" id="bn">Four slow breaths</p>`);
   let t=0;const c=$('.breath');const f=()=>{if(t>=8){clearInterval(id);$('#bt').textContent='Good';return done()}const i=t%2===0;c.classList.toggle('in',i);$('#bt').textContent=i?'Breathe in':'Breathe out';$('#bn').textContent=`Breath ${(t>>1)+1} of 4`;t++};
   const id=every(f,4000);setTimeout(()=>{if(c.isConnected)f()},700)},
 reason(frame,done,r){const n=r.app?.name||'the app';write(frame,done,`What do you want to do in ${n}?`,'Be exact. "Reply to Sara" is a reason. "Just look" is not.','reason',3,v=>r.why=v)},
 good(frame,done){write(frame,done,'What is one good thing about today?','It can be very small.','good',4)},
 read(frame,done){const [q]=unseen('r',READS,1);let left=Math.round(words(q[1])/4);
   frame(q[0],`<p class="read">${esc(q[1])}</p><div id="q"><button class="main" id="rd" disabled>Read first: ${left}</button></div>`);
   const t=every(()=>{const b=$('#rd');if(--left>0)b.textContent='Read first: '+left;else{clearInterval(t);b.disabled=false;b.textContent='I have read it'}},1000);
   on('rd',()=>{$('#q').innerHTML=`<div class="stack"><h3>${esc(q[2])}</h3><div id="c"></div></div>`;choices($('#c'),q[3],q.slice(4),()=>done())})},
 trivia(frame,done){const Q=unseen('t',TRIVIA,3);let k=0;frame('Quiz','<div class="stack"><p class="mute" id="qn"></p><h2 id="qt"></h2><div id="c"></div></div>');
   (function show(){if(!$('#qn'))return;const q=Q[k];$('#qn').textContent=`Question ${k+1} of 3`;$('#qt').textContent=q[0];choices($('#c'),q[1],q.slice(2),()=>{if(++k<3)setTimeout(show,1100);else done()})})()},
 maths(frame,done){let k=0,ans;frame('Quick maths','<p class="mute" id="mn"></p><form class="stack" id="mf"><label class="sum" for="mi"><span id="ms"></span><input id="mi" type="number" inputmode="numeric" autocomplete="off"></label><button class="main">Check</button></form><p class="say" role="status" id="my"></p>');
   const show=()=>{const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));const [a,b]=[R(13,49),R(12,38)];let s;if(k===0){s=`${a} + ${b} =`;ans=a+b}else if(k===1){s=`${a+b} − ${b} =`;ans=a}else{const x=R(3,9),y=R(12,19);s=`${y} × ${x} =`;ans=x*y}$('#ms').textContent=s;$('#mn').textContent=`Sum ${k+1} of 3`;$('#mi').value=''};show();
   $('#mf').onsubmit=e=>{e.preventDefault();const v=$('#mi').value;if(v==='')return;if(+v===ans){$('#my').textContent='Correct.';if(++k<3)show();else{$('#mf').inert=true;done()}}else{$('#my').textContent='Not quite. Try again.';$('#mi').select()}}},
 memory(frame,done){const cs=['#e8456b','#f0b41c','#2c8fd6','#2fa36f'],names=['Pink','Yellow','Blue','Green'],seq=Array.from({length:5},()=>Math.floor(Math.random()*4));let at=0,busy=true;
   frame('Repeat the pattern',`<p class="say" role="status" id="mm">Watch.</p><div class="pads">${cs.map((c,i)=>`<button style="--c:${c}" data-i="${i}" aria-label="${names[i]}"></button>`).join('')}</div>`);
   const pads=[...app.querySelectorAll('.pads button')],lit=async(i,ms)=>{pads[i].classList.add('lit');await wait(ms);pads[i].classList.remove('lit')};
   async function play(){busy=true;at=0;await wait(800);for(const i of seq){if(!pads[0].isConnected)return;await lit(i,480);await wait(200)}busy=false;$('#mm')&&($('#mm').textContent='Your turn. Five taps.')}play();
   pads.forEach((b,i)=>b.onclick=()=>{if(busy)return;lit(i,180);if(i!==seq[at]){$('#mm').textContent='Not quite. Watch again.';return play()}if(++at===seq.length){busy=true;$('#mm').textContent='Perfect.';done()}})},
 word(frame,done){const [w]=unseen('w',WORDS,1);let L;do L=shuffle([...w[0]]);while(L.join('')===w[0]);let at=0;
   frame('Put the letters in order',`<p>${esc(w[1])}.</p><div class="tiles" id="ln"></div><div class="tiles" id="bk">${L.map(l=>`<button>${l}</button>`).join('')}</div><p class="say" role="status" id="wm"></p>`);
   const bk=$('#bk');bk.onclick=e=>{const b=e.target.closest('button');if(!b||bk.inert)return;if(b.textContent===w[0][at]){b.remove();$('#ln').insertAdjacentHTML('beforeend',`<span>${w[0][at]}</span>`);$('#wm').textContent='';if(++at===w[0].length)done('That is it.')}else{bk.inert=true;bk.style.opacity=.5;$('#wm').textContent=`"${b.textContent}" is not the next letter.`;setTimeout(()=>{bk.inert=false;bk.style.opacity=''},1500)}}},
 move(frame,done){timer(frame,done,'Move first',pick(MOVES),30)},
 real(frame,done){timer(frame,done,'Real life first',pick(REAL),45)}
};
function write(frame,done,title,hint,id,min,keep){frame(title,`<p class="mute">${esc(hint)}</p><textarea id="w-${id}" aria-label="${esc(title)}" autocomplete="off"></textarea><button class="main" id="wd" disabled>At least ${min} words</button>`);
  const t=$('#w-'+id),b=$('#wd');t.oninput=()=>{const ok=words(t.value)>=min;b.disabled=!ok;b.textContent=ok?'Done':`At least ${min} words`};
  b.onclick=()=>{keep?.(t.value.trim());t.readOnly=true;b.remove();done()}}

// ---------- the door opens ----------
function opened(){
  const {app:a,why}=run,m=S.rules.mins;view='opened';
  paint(`<div class="stack"><h1>The door is open.</h1><p>Your key works for ${m} minutes and starts when you take it.</p></div>${why?`<p class="read">You want to: ${esc(why)}</p>`:''}<div class="stack"><button class="main" id="take">Take my key</button><button id="no">I don't need it any more</button></div>`,{hall:door(a,0,'div','big'),busy:true});
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const l=app.querySelector('.leaf');if(l)l.style.transform='rotateY(-78deg)'}));
  on('no',()=>{touch().no++;save();run=null;away()});
  on('take',async()=>{ if(status().k!=='open')return doors();
    const now=Date.now(),k=keyText(now,m);const cp=copy(k);touch().passes.push({at:now,app:a.id,mins:m});save();run=null;const ok=await cp;view='taken';
    paint(`<div class="stack"><h1>${ok?`Open ${esc(a.name)} now.`:'Copy your key.'}</h1><p>${ok?`Your key is copied and works until ${hm(new Date(now+m*6e4))}. Don't copy anything else before you open the app.`:'Tap the box, choose Select All, then Copy. Then open the app.'}</p></div>${why?`<p class="read">You want to: ${esc(why)}</p>`:''}${ok?'':`<textarea id="kt" readonly>${esc(k)}</textarea>`}${APP&&SCHEMES[a.id]?`<a class="b main" href="${SCHEMES[a.id]}">Open ${esc(a.name)}</a><p class="mute">If nothing happens, go to your Home Screen and tap ${esc(a.name)}.</p>`:a.url?`<a class="b main" href="${a.url}" ${HOSTED?'target="_blank"':''} rel="noopener">Open ${esc(a.name)}</a><p class="mute">If the website opens instead of the app, go to your Home Screen and open the app there.</p>`:`<p class="mute">Go to your Home Screen and tap ${esc(a.name)}.</p>`}`,{hall:door(a,1,'div','big')});
  });
}

// ---------- choosing ----------
const stepBar=n=>S.ready?'':`<div class="prog" role="img" aria-label="Step ${n} of 4">${[1,2,3,4].map(i=>`<i class="${i<n?'d':i===n?'n':''}"></i>`).join('')}</div>`;
const nextBtn=(t,h)=>S.ready?'':`<a class="b main save" href="#${h}">${t}</a>`;
function apps(top=true){
  view='apps';const A=allApps();
  paint(`${stepBar(1)}<div class="stack"><h1>Which apps do you want to limit?</h1><p>Each one gets a door.</p></div>
   <ul class="pick">${A.map(a=>`<li><label for="a-${esc(a.id)}"><i class="chip" style="--c:${a.c}"></i><span class="t">${esc(a.name)}</span><input type="checkbox" id="a-${esc(a.id)}" data-id="${esc(a.id)}" ${S.apps.includes(a.id)?'checked':''}></label>${a.own?`<button class="mini" data-del="${esc(a.id)}" aria-label="Remove ${esc(a.name)}">Remove</button>`:''}</li>`).join('')}</ul>
   <p class="say" role="status" id="am"></p>
   <form class="stack" id="af"><h3><label for="an">Another app or game</label></h3><div class="add"><input type="text" id="an" maxlength="20" placeholder="Its name" autocomplete="off"><button>Add</button></div></form>${nextBtn('Next: activities','activities')}`,{top});
  const said=t=>{$('#am').textContent=t},phone='Now change the same app in Shortcuts too: Automation, your automation, then App.';
  app.querySelectorAll('.pick input').forEach(i=>i.onchange=()=>{const id=i.dataset.id;if(i.checked)S.apps.push(id);else if(S.apps.length===1){i.checked=true;return said('Keep at least one app.')}else S.apps=S.apps.filter(x=>x!==id);save(1);said(S.ready?phone:'')});
  app.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const id=b.dataset.del;if(S.apps.length===1&&S.apps[0]===id)return said('Keep at least one app.');S.own=S.own.filter(o=>o.id!==id);S.apps=S.apps.filter(x=>x!==id);save(1);apps(false)});
  $('#af').onsubmit=e=>{e.preventDefault();const n=$('#an').value.trim();if(!n)return;const same=allApps().find(a=>a.name.toLowerCase()===n.toLowerCase());if(same){if(!S.apps.includes(same.id))S.apps.push(same.id)}else{const id='own'+Date.now();S.own.push({id,name:n});S.apps.push(id)}save(1);apps(false);if(S.ready)$('#am').textContent=phone};
}
function activities(top=true){
  view='activities';const A=allActs(),r=S.rules;
  paint(`${stepBar(2)}<div class="stack"><h1>What should you do first?</h1><p>Turn on the activities you want. One is picked at random each time you knock.</p></div>
   <ul class="pick">${A.map(a=>`<li><label for="c-${esc(a.id)}"><input type="checkbox" id="c-${esc(a.id)}" data-id="${esc(a.id)}" ${S.acts.includes(a.id)?'checked':''}><span class="t">${esc(a.name)}<small>${esc(a.d)}</small></span></label>${a.own?`<button class="mini" data-del="${esc(a.id)}" aria-label="Remove ${esc(a.name)}">Remove</button>`:''}<button class="mini" data-try="${esc(a.id)}" aria-label="Try ${esc(a.name)}">Try</button></li>`).join('')}</ul>
   <p class="say" role="status" id="am"></p>
   <form class="stack" id="mf2"><h3><label for="mn2">Add your own activity</label></h3><input type="text" id="mn2" maxlength="60" placeholder="For example: read one page of my book" autocomplete="off"><div class="add"><select id="ms2" aria-label="How long">${[15,30,60,120,300].map(s=>`<option value="${s}" ${s===60?'selected':''}>${s<60?s+' seconds':plural(s/60,'minute')}</option>`).join('')}</select><button>Add</button></div></form>
   <div class="rules"><label class="rule" for="rn"><span>Activities each time</span><select id="rn">${[1,2,3].map(n=>`<option ${n===r.n?'selected':''}>${n}</option>`).join('')}</select></label>
   <label class="rule" for="rg"><span>One more after each key, up to 3</span><input type="checkbox" id="rg" ${r.grow?'checked':''}></label></div>${nextBtn('Next: time rules','rules')}`,{top});
  app.querySelectorAll('.pick input').forEach(i=>i.onchange=()=>{const id=i.dataset.id;if(i.checked)S.acts.push(id);else if(S.acts.length===1){i.checked=true;$('#am').textContent='Keep at least one activity.';return}else S.acts=S.acts.filter(x=>x!==id);$('#am').textContent='';save(1)});
  app.querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>{run={test:true,app:myApps()[0],list:[A.find(a=>a.id===b.dataset.try)],i:0};step()});
  app.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const id=b.dataset.del;if(S.acts.length===1&&S.acts[0]===id){$('#am').textContent='Keep at least one activity.';return}S.mine=S.mine.filter(o=>o.id!==id);S.acts=S.acts.filter(x=>x!==id);save(1);activities(false)});
  $('#mf2').onsubmit=e=>{e.preventDefault();const n=$('#mn2').value.trim();if(!n)return;const id='mine'+Date.now();S.mine.push({id,name:n,secs:+$('#ms2').value});S.acts.push(id);save(1);activities(false)};
  $('#rn').onchange=e=>{S.rules.n=+e.target.value;if(S.pend)S.pend.rules.n=S.rules.n;save(1)};$('#rg').onchange=e=>{S.rules.grow=e.target.checked;if(S.pend)S.pend.rules.grow=S.rules.grow;save(1)};
}
function rulesPage(note='',top=true){
  view='rules';const now=rules(),c=S.pend?S.pend.rules:now,strict=S.ready&&started();
  const sel=(id,t,vals,cur,f)=>`<label class="rule" for="${id}"><span>${t}</span><select id="${id}">${vals.map(v=>`<option value="${v}" ${v===cur?'selected':''}>${f(v)}</option>`).join('')}</select></label>`;
  const W=[];for(let i=6;i>=0;i--){const t=new Date(),d=new Date(t.getFullYear(),t.getMonth(),t.getDate()-i,12),v=S.days[dkey(d)]||{};W.push({n:d.toLocaleDateString('en',{weekday:'short'}),no:v.no||0,p:(v.passes||[]).length})}
  const hi=Math.max(4,...W.map(w=>w.no+w.p));
  paint(`${stepBar(3)}<div class="stack"><h1>How strict should it be?</h1><p>${strict?'A stricter rule starts now. An easier rule starts tomorrow, so you can\'t change it in a weak moment.':'You can change these freely until you use your first key. After that, easier rules start the next day.'}</p></div>
   ${S.pend?`<div class="note"><b>Your easier rules start tomorrow.</b><span>Today: ${plural(now.max,'key')} of ${now.mins} minutes, ${now.gap} minutes apart.</span></div>`:''}
   <div class="rules">${sel('r1','Minutes for each key',[3,5,10,15,20,30],c.mins,v=>v+' min')}${sel('r2','Keys each day',[1,2,3,4,5,6,8],c.max,v=>v)}${sel('r3','Wait between keys',[0,15,30,45,60,90,120],c.gap,v=>v?v+' min':'None')}${sel('r4','Closes at night',[20,21,22,23,24],c.close,v=>v===24?'Midnight':hr(v))}${sel('r5','Opens in the morning',[0,5,6,7,8,9,10],c.open,v=>v?hr(v):'Midnight')}</div>
   <p class="say" role="status">${note||`At most ${c.mins*c.max} minutes a day.`}</p>
   ${S.ready?`<h2>Your last 7 days</h2><div class="week">${W.map(w=>`<div><i class="wn" style="height:${w.no/hi*90}px"></i><i class="wp" style="height:${w.p/hi*90}px"></i>${w.n}</div>`).join('')}</div><p class="legend"><span><i class="wn"></i>Walked away (${W.reduce((a,w)=>a+w.no,0)})</span><span><i class="wp"></i>Keys used (${W.reduce((a,w)=>a+w.p,0)})</span></p>`:''}${nextBtn('Next: set up my iPhone','iphone')}`,{top});
  ['r1','r2','r3','r4','r5'].forEach(id=>document.getElementById(id).onchange=()=>{
    const v=i=>+document.getElementById(i).value,want={...now,mins:v('r1'),max:v('r2'),gap:v('r3'),close:v('r4'),open:v('r5')};
    if(!strict){S.rules=want;S.pend=null;save(1);return rulesPage('',false)}
    const s={...want,mins:Math.min(want.mins,now.mins),max:Math.min(want.max,now.max),gap:Math.max(want.gap,now.gap),close:Math.min(want.close,now.close),open:Math.max(want.open,now.open)};
    const easier=JSON.stringify(s)!==JSON.stringify(want);S.rules=s;S.pend=easier?{from:tomorrow(),rules:want}:null;save(1);rulesPage(easier?'Saved. The easier part starts tomorrow.':'Saved. It starts now.',false)});
}

// ---------- iPhone set up ----------
function iphone(){
  view='iphone';const A=myApps(),n=A.map(a=>esc(a.name)),one=n[0],u=t=>`<b>${t}</b>`;
  paint(`${stepBar(4)}<div class="stack"><h1>Put the doors on your iPhone</h1><p>You do this once in Shortcuts, a free app from Apple that is already on your iPhone. These steps are for iOS 18.</p></div>
  ${APP||HOSTED?'':'<div class="note"><b>Do you want the Knock app?</b><span>Add it to your Home Screen first, then do these steps.</span><a class="b" href="#app-icon">Show me how</a></div>'}
  <div class="stack"><h2>What you will build</h2><div class="card" role="img" aria-label="The finished automation: Format Current Date. Get Clipboard. If Clipboard contains Formatted Date. Otherwise, open the Knock link. End If."><div class="act">Format <u>Current Date</u>, custom: <u>HHmm</u></div><div class="act">Get Clipboard</div><div class="act">If <u>Clipboard</u> <u>contains</u> <u>Formatted Date</u></div><div class="act">Otherwise</div><div class="act in">Open <u>the Knock link</u></div><div class="act">End If</div></div></div>
  <ol class="steps">
   <li><div><p>Copy the Knock link.</p><button id="cl">Copy link</button><p class="url mute">${LINK}</p>${APP?`<p class="sm mute">This link opens the app itself. If it does not work on your iPhone, use ${URL_}, which opens Safari.</p>`:''}</div></li>
   <li><div><p>Open ${u('Shortcuts')}. Tap ${u('Automation')} at the bottom, then ${u('New Automation')} or ${u('+')}, then ${u('App')}.</p></div></li>
   <li><div><p>Tap ${u('Choose')} and tick ${list(n.map(u))}. Tap ${u('Done')}.</p><p>Keep ${u('Is Opened')} on, choose ${u('Run Immediately')}, and tap ${u('Next')}.</p></div></li>
   <li><div><p>Tap ${u('New Blank Automation')}. Some versions call it ${u('Create New Shortcut')}.</p></div></li>
   <li><div><p>Search for ${u('Format Date')} and add it. Tap ${u('Date')} and choose ${u('Current Date')}.</p><p>Tap the small arrow, set ${u('Date Format')} to ${u('Custom')}, and replace the text with ${u('HHmm')}. Two big H, two small m.</p></div></li>
   <li><div><p>Search for ${u('Get Clipboard')} and add it.</p></div></li>
   <li><div><p>Search for ${u('If')} and add it. It should already say ${u('Clipboard')}. Tap ${u('Condition')} and choose ${u('contains')}. Tap the empty text, then choose ${u('Formatted Date')} above the keyboard.</p></div></li>
   <li><div><p>Search for ${u('Open URLs')} and add it. Paste the Knock link. Hold the action and drag it to just under ${u('Otherwise')}.</p></div></li>
   <li><div><p>Check it against the picture above, then tap ${u('Done')}.</p></div></li></ol>
  <div class="stack"><h2>Test it</h2><p>If the iPhone asks for permission, choose ${u('Always Allow')}.</p>
   <button id="t1">Test 1: lock the doors</button><p class="say sm" id="s1" role="status">Then open ${one}. Knock should appear.</p>
   <button id="t2">Test 2: copy a 2-minute key</button><p class="say sm" id="s2" role="status">Then open ${one}. It should stay open.</p></div>
  <div><details><summary>Knock never appears</summary><div><p>In Shortcuts, open the automation and check that it says ${u('Run Immediately')} and that your app is ticked. Check that ${u('Open URLs')} is under ${u('Otherwise')}, not under ${u('End If')}.</p></div></details>
  <details><summary>Knock appears even with a key</summary><div><p>Check that the format is exactly ${u('HHmm')}. Check that the If line says ${u('Clipboard')} contains ${u('Formatted Date')}, both as blue labels and not as typed words.</p></div></details>
  <details><summary>I can't find "contains"</summary><div><p>Tap ${u('Clipboard')} in the If line and set its type to ${u('Text')}. Then tap the condition again.</p></div></details></div>
  <div class="stack"><h2>Make it stricter</h2><p>These are optional. A shortcut can be switched off, and it can't close an app when your time is over. These help with both.</p></div>
  <div><details><summary>Ring when the time is over</summary><div><p>In the automation, add ${u('Start Timer')} and drag it just under the If line. Set it to ${S.rules.mins} minutes. It starts again if you reopen the app.</p></div></details>
  <details><summary>Add Apple's own daily limit</summary><div><p>Settings, ${u('Screen Time')}, ${u('App Limits')}, ${u('Add Limit')}. Choose the same apps, set ${S.rules.mins*S.rules.max} minutes, and turn on ${u('Block at End of Limit')}.</p><p>Then tap ${u('Lock Screen Time Settings')} and let someone you trust type the passcode.</p></div></details>
  <details><summary>Close the website too</summary><div><p>The automation sees only the app. Log out of ${list(n)} in Safari.</p></div></details></div>
  ${S.ready?'':'<button class="main" id="fin">Finish</button>'}`);
  on('cl',async()=>{$('#cl').textContent=await copy(LINK)?'Copied':'Hold the link below to copy it'});
  on('t1',async()=>{$('#s1').textContent=await copy('Knock: locked')?`Locked. Open ${A[0].name} now. Knock should appear.`:'Your phone did not allow the copy. Copy any word instead.'});
  on('t2',async()=>{const D=today();if((D.tests||0)>=3){$('#s2').textContent='You used your 3 test keys today. Knock on a door to get a real one.';return}
    const ok=await copy(keyText(Date.now(),2));if(ok){touch().tests=(D.tests||0)+1;save()}$('#s2').textContent=ok?`Copied. Open ${A[0].name} now. It should stay open.`:'Your phone did not allow the copy. Try once more.'});
  on('fin',()=>{S.ready=true;save(1);location.hash='doors'});
}

// ---------- the Home Screen app ----------
function welcome(){
  view='welcome';const demo=['tiktok','instagram','youtube'].map(id=>allApps().find(a=>a.id===id));
  paint(`<div class="stack"><h1>Knock</h1><p class="read">Do a short activity before social media opens. You choose the apps, the activities and the time.</p></div>
   <div class="stack">${APP||HOSTED?'<a class="b main" href="#apps">Start</a>':'<a class="b main" href="#app-icon">Get the app</a><a class="b" href="#apps">Use it in Safari</a>'}</div>`,{hall:demo.map(a=>door(a)).join('')});
  const d=app.querySelector('.doors');d.scrollLeft=(d.scrollWidth-d.clientWidth)/2;
}
function appIcon(){
  view='app-icon';const u=t=>`<b>${t}</b>`,share='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 6.500L12 3l4 3.500M7 10H5v11h14V10h-2"/></svg>';
  paint(`<div class="iconrow"><img src="icon-180.png" width="92" height="92" alt="Knock icon: a pink door with a gold knob"><div><h1>Get the app</h1><p class="mute">It is free and takes a minute.</p></div></div>
   <ol class="steps"><li><div><p>In Safari, tap ${u('Share')} ${share}.</p></div></li>
   <li><div><p>Scroll down and tap ${u('Add to Home Screen')}. Then tap ${u('Add')}.</p></div></li>
   <li><div><p>Come back here and tap this button.</p><button class="main" id="mv">I added the app</button></div></li></ol>
   <div class="card"><p>${S.ready?'Your apps, activities, rules and today\'s keys go with you into the app. ':''}From then on, this page only sends you to the app, so you have one set of keys. Your Shortcuts automation keeps working. The next page shows how to make it open the app directly.</p></div>
   <button class="link" id="bk">Not now</button>`);
  local();
  on('mv',()=>{S.moved=true;save();location.hash='doors';route()});on('bk',()=>{location.hash=S.ready?'doors':'start'});
}
// What Safari shows once the app is installed. The automation opens this page, because iPhone opens links in Safari.
function locked(){
  view='locked';
  paint(`<div class="stack"><h1>The door is locked.</h1><p class="read">Go to your Home Screen and open Knock to earn a key. Or close this and do something else.</p></div>
   <div class="iconrow"><img src="icon-180.png" width="72" height="72" alt=""><b>Look for this icon</b></div>
   <div class="card"><h3>Skip this page</h3><p>In Shortcuts, open your automation. In <b>Open URLs</b>, delete the link and paste the app link. Knock should then open by itself.</p><button id="al">Copy app link</button><p class="url mute">${APP_URL}</p></div>
   <button class="link" id="un">I don't have the app any more</button><p class="say sm" role="status" id="us"></p>`,{hall:myApps().map(a=>door(a)).join('')});
  on('al',async()=>{$('#al').textContent=await copy(APP_URL)?'Copied':'Hold the link below to copy it'});
  on('un',()=>{const b=$('#un');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Use Knock in Safari again';$('#us').textContent='You will get new keys here tomorrow, not today.';return}
    S.moved=false;S.lockDay=dkey();save();route()});
}

// ---------- start ----------
function route(){run=null;const h=location.hash.slice(1);nav();
  if(S.moved&&!APP)locked();else if(h==='app-icon'&&!APP&&!HOSTED)appIcon();else if(h==='apps')apps();else if(h==='activities')activities();else if(h==='rules')rulesPage();else if(h==='iphone')iphone();else if(!S.ready)welcome();else doors()}
addEventListener('hashchange',route);
if(!HOSTED&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
// Coming back to the app from the automation: show the doors, whatever page was open before.
let left=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden)left=Date.now();else if(APP&&S.ready&&Date.now()-left>20000&&['apps','activities','rules'].includes(view))location.hash='doors'});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(['doors','away'].includes(view)||view==='taken'&&Date.now()-(Object.values(S.days).flatMap(d=>d.passes||[]).at(-1)?.at||0)>3e4)){view='';if(['','doors'].includes(location.hash.slice(1)))route()}});
const c=connect();
if(had){local();route()}
Promise.race([c,wait(6000)]).then(()=>{if(!had||['doors','apps','welcome'].includes(view)&&!document.activeElement?.matches('input,select'))route()});
}
