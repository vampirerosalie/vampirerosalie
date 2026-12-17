import {esc, artwork, items} from './guide.js';
import {studentView,scoreTable,documentView} from './student.js';
import {renderTeacher,handleTeacherEvent} from './teacher.js';
import {installMusic} from './music.js';
import {installFullscreen} from './fullscreen.js';

const params=new URLSearchParams(location.search);
const projector=params.has('projector');
const host=!projector&&!params.has('join')&&!params.has('student')&&(params.has('teacher')||params.has('host'));
const role=projector?'public':host?'host':'student';
installFullscreen();
const main=document.getElementById('hotel-main'), drawer=document.getElementById('drawer'), toastBox=document.getElementById('toast');
const prefix='hotel-midnight:', api='/api/hotel/rooms';
const uuid=()=>crypto.randomUUID();
function read(k){try{return localStorage.getItem(prefix+k)||'';}catch{return '';}}
function store(k,v){try{if(v)localStorage.setItem(prefix+k,v);else localStorage.removeItem(prefix+k);}catch{}}
if(host)installMusic(read,store,toast);
let pin=params.get('projector')||params.get('join')||params.get('host')||read(role+'-room');
if(!/^\d{5}$/.test(pin))pin='';
let token=role==='public'?'':read(role+':'+pin);
let state=null,currentCase=null,fetchingCase='',editing=null,recovery=null,pendingSave=null,saveTimer=0,saveDue=0;
let pollBusy=false,networkOK=true,clockOffset=0,toastTimer=0,muted=read('sound')!=='on',audioCtx=null;
let lastMarkup='',lastRenderPhase='',currentDesk='',queue=Promise.resolve(),timer;
let keyDrag=null;
const warmed=new Set();
const scrolled=new Map(),ui={projector,tab:'guests',picks:null};
const ctx={
  send,render,getReview:cid=>request(roomPath('review')+'?questionId='+encodeURIComponent(cid)),
  getCase:cid=>request(roomPath('case')+(cid?'?caseId='+encodeURIComponent(cid):'')),
  modal:openModal,closeModal,toast,copy:async text=>{try{await navigator.clipboard.writeText(text);toast('Group link copied.');}catch{openModal('<label>Group link<input readonly value="'+esc(text)+'"></label>');}},
  get joinUrl(){return location.origin+'/hotel/index.html?join='+pin;},
  get projectorUrl(){return location.origin+'/hotel/index.html?projector='+pin;},
  get qrUrl(){return roomPath('qr.svg');}
};
function toast(text){clearTimeout(toastTimer);toastBox.textContent=text;toastBox.hidden=false;toastTimer=setTimeout(()=>{toastBox.hidden=true;},4500);}
function draftKey(id=state?.caseId){return 'draft:'+pin+':'+(state?.self?.id||'')+':'+id;}
function readJSON(key){try{return JSON.parse(read(key))||null;}catch{return null;}}
function roomPath(op){return api+'/'+pin+'/'+op;}
async function request(url,body,auth=token){
  const headers={};if(auth)headers.Authorization='Bearer '+auth;
  if(body!==undefined)headers['Content-Type']='application/json';
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),15000);
  try{
    const r=await fetch(url,{method:body===undefined?'GET':'POST',body:body===undefined?undefined:JSON.stringify(body),headers,cache:'no-store',signal:ctrl.signal});
    let data;try{data=await r.json();}catch{throw Error('The hotel could not be reached. Please try again.');}
    if(!r.ok)throw Object.assign(Error(data.error||'Please try again.'),{code:data.code,status:r.status});
    networkOK=true;return data;
  }catch(e){if(!e.status)networkOK=false;throw e;}finally{clearTimeout(timeout);}
}
function sound(kind){
  if(muted||!audioCtx)return;
  const notes=kind==='knock'?[0,.18,.37]:kind==='midnight'?[0,.4,.8]:[0];
  for(const [i,delay] of notes.entries()){
    const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+delay;
    o.type=kind==='knock'?'triangle':'sine';o.frequency.setValueAtTime(kind==='knock'?130:kind==='midnight'?262:880,t);
    if(kind==='knock')o.frequency.exponentialRampToValueAtTime(43,t+.12);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(kind==='knock'?.18:.07,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+(kind==='midnight'?.83:.27));
    o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+1);
  }
}
function closeModal(){if(drawer.open)drawer.close();}
function openModal(html,docKey=''){
  if(currentDesk)scrolled.set(currentDesk,drawer.scrollTop);
  currentDesk=docKey;
  document.getElementById('drawer-content').innerHTML=html;
  if(!drawer.open)drawer.showModal();
  drawer.scrollTop=scrolled.get(docKey)||0;
}
drawer.addEventListener('close',()=>{if(currentDesk)scrolled.set(currentDesk,drawer.scrollTop);currentDesk='';});
document.getElementById('close-drawer').onclick=closeModal;
function persistSession(){
  store(role+'-room',pin);store(role+':'+pin,token);
  if(role!=='public')history.replaceState(null,'','/hotel/index.html?'+(host?'host=':'join=')+pin);
}
function queueAction(work){const next=queue.then(work,work);queue=next.catch(()=>{});return next;}
async function send(type,payload={}){
  const a=type.includes(':')?type:(host?'host:':'student:')+type;
  const body={phase:state?.phase,caseId:state?.caseId??null,...payload,type:a,requestId:uuid()};
  return queueAction(async()=>{
    let result;
    try{result=await request(roomPath('action'),body);}catch(e){
      if(e.status&&e.status<500)throw e;
      result=await request(roomPath('action'),body);
    }
    accept(result.state);return result;
  });
}
function localValues(){return editing||{writing:state?.self?.writing||'',keys:state?.self?.keys||[]};}
function same(a,b){return a.writing===b.writing && a.keys.join('|')===b.keys.join('|');}
function archive(entry){
  if(!entry)return;
  recovery=entry;store('recovery:'+pin+':'+state.self.id,JSON.stringify(entry));store(draftKey(entry.caseId),'');store('editing:'+pin+':'+state.self.id,'');editing=null;clearTimeout(saveTimer);saveDue=0;
}
function schedule(patch,delay=900){
  const base=localValues(),initial=!editing;
  editing={caseId:state.caseId,keys:[...base.keys],writing:base.writing,revision:editing?.revision??state.self.revision,...patch};
  store(draftKey(),JSON.stringify(editing));
  store('editing:'+pin+':'+state.self.id,state.caseId);
  if(initial||!saveDue)saveDue=Date.now()+2800;
  clearTimeout(saveTimer);saveTimer=setTimeout(()=>flush().catch(()=>{}),Math.max(0,Math.min(delay,saveDue-Date.now())));syncLabel();
}
async function flush(){
  if(pendingSave){await pendingSave;if(editing&&networkOK)return flush();return;}
  if(!editing||state?.phase!=='investigation'||state.self.submitted)return;
  const packet={...editing,keys:[...editing.keys]};
  saveDue=0;clearTimeout(saveTimer);
  pendingSave=(async()=>{
    try{
      const result=await send('student:draft',{keys:packet.keys,writing:packet.writing,revision:packet.revision});
      if(!editing||packet.caseId!==state.caseId)return;
      if(same(editing,packet)){editing=null;store(draftKey(),'');store('editing:'+pin+':'+state.self.id,'');}
      else{editing.revision=result.state.self.revision;store(draftKey(),JSON.stringify(editing));}
    }catch(e){
      if(e.code==='STALE_DRAFT'){await refresh();if(editing&&same(editing,state.self)){editing=null;store(draftKey(),'');}else{archive(editing);toast('A newer copy was saved. Your local text is available under Recover draft.');}}
      else if(e.status&&e.status<500){archive(editing);toast(e.message);await refresh();}
      else {networkOK=false;syncLabel();}
      throw e;
    }finally{pendingSave=null;syncLabel();}
  })();
  await pendingSave;
  if(editing&&networkOK&&state.phase==='investigation')return flush();
}
function syncLabel(){
  for(const el of document.querySelectorAll('[data-saved]'))el.textContent=editing?(networkOK?'Saving your draft…':'Offline · draft on this phone'):networkOK?'Saved at reception':'Offline · showing last saved work';
}
function accept(next){
  if(!next||next.pin!==pin)return;
  if(state&&(state.version>next.version||state.version===next.version&&state.serverTime>next.serverTime))return;
  const prior=state?.phase,cid=state?.caseId,changedCase=cid!==next.caseId,changedPhase=prior!==next.phase;
  if(keyDrag&&(changedPhase||changedCase||next.self?.submitted))endKeyDrag();
  if(editing&&(next.phase!=='investigation'||changedCase||next.self?.submitted))archive(editing);
  if(changedPhase){closeModal();ui.picks=null;if(next.phase==='unexpected')sound('knock');if(next.phase==='reveal')sound('midnight');}
  state=next;clockOffset=next.serverTime-Date.now();
  if(next.self&&!prior){
    const previousId=read('editing:'+pin+':'+next.self.id);
    if(previousId&&(previousId!==next.caseId||next.phase!=='investigation'))archive(readJSON(draftKey(previousId)));
  }
  if(changedCase){currentCase=null;fetchingCase='';ui.tab='guests';scrolled.clear();}
  if(next.self&&next.phase==='investigation'&&!editing){
    const saved=readJSON(draftKey());if(saved){if(same(saved,next.self))store(draftKey(),'');else if(saved.revision===next.self.revision)editing=saved;else archive(saved);}
  }
  if(!recovery&&next.self)recovery=readJSON('recovery:'+pin+':'+next.self.id);
  if(next.self&&next.phase==='investigation'&&!currentCase&&fetchingCase!==next.caseId){
    const requested=next.caseId;fetchingCase=requested;
    ctx.getCase(requested).then(c=>{if(state.caseId===requested){currentCase=c;render();}}).catch(e=>{toast(e.message);}).finally(()=>{if(fetchingCase===requested)fetchingCase='';});
  }
  render();
  if(changedPhase&&!navigator.connection?.saveData){
    const upcoming={ready:'dispatch',targets:'dispatch',monsters:'corridor',briefing:'reception',locked:'midnight'};
    const nextEnv=upcoming[next.phase];
    if(nextEnv){const file='env-'+nextEnv+(nextEnv==='reception'&&matchMedia('(max-width:640px)').matches?'-portrait':'');
      if(!warmed.has(file)){warmed.add(file);const img=new Image();img.fetchPriority='low';img.src='/hotel/art/'+file+'.webp';}}
  }
}
async function refresh(){
  if(pollBusy||!pin||(!token&&!projector))return;pollBusy=true;
  try{accept(await request(roomPath('state')));}
  catch(e){if(e.status===401||e.status===404){state=null;token='';store(role+':'+pin,'');if(host)store(role+'-room','');render();toast(e.message);}else if(!state)toast(e.message);syncLabel();}
  finally{pollBusy=false;}
}
function markup(el,html){
  if(html===lastMarkup)return;
  const focus=document.activeElement;
  // Keep the mobile keyboard, caret and native composition intact while teams report progress.
  if(el.contains(focus)&&focus.id==='writing'&&lastRenderPhase===state?.phase&&ui.tab==='write'){
    const v=document.createElement('template');v.innerHTML=html;
    if(v.content.querySelector('#writing')&&!v.content.querySelector('#writing').readOnly&&!focus.readOnly){syncLabel();return;}
  }
  const key=focus?.id,selection=focus?.tagName==='TEXTAREA'?[focus.selectionStart,focus.selectionEnd]:null;
  const openDetails=[...el.querySelectorAll('details')].map(d=>d.open);
  el.innerHTML=html;lastMarkup=html;
  if(lastRenderPhase===state?.phase){el.querySelectorAll('details').forEach((d,i)=>{if(openDetails[i])d.open=true;});}
  lastRenderPhase=state?.phase;
  if(key){const replacement=document.getElementById(key);if(replacement&&el.contains(replacement)){replacement.focus({preventScroll:true});if(selection)replacement.setSelectionRange(...selection);}}
}
function landing(){
  const action=host?'<button class="brass" data-do="create">Create room</button>':projector?'<p>Connecting to the town square…</p>':
    '<form class="entry-form paper" id="join-form">'+(!pin?'<label>Room PIN<input name="pin" pattern="[0-9]{5}" inputmode="numeric" required maxlength="5"></label>':'<p class="eyebrow">Room '+esc(pin)+'</p>')+
    '<label>Group name<input name="name" maxlength="28" required autocomplete="off" placeholder="Your team name"></label><button class="brass" type="submit">Check in</button></form>';
  return '<div class="cover"><p class="eyebrow">Grammar Battle 19</p><h1>Hotel After Midnight</h1><p class="tag">Trust No One. Protect Your Hotel.</p>'+action+'</div>';
}
function scene(){
  if(!state)return 'cover';
  if(projector||host){if(ui.reviewOpen)return 'review';}
  return ({lobby:host||projector?'town':'reception',ready:'town',targets:'dispatch',monsters:'dispatch',briefing:'corridor',investigation:ui.tab==='evidence'?'desk':host||projector?'town':'reception',locked:'corridor',reveal:'midnight',unexpected:state.night===10?'arrivals4':'arrivals3',shop:'shop',nightEnd:'town',finishing:'awards',finished:'awards'})[state.phase]||'town';
}
function render(){
  document.body.dataset.scene=scene();document.body.dataset.role=role;
  document.getElementById('hub').hidden=!host;document.getElementById('pin-label').textContent=state?'PIN '+pin:'';
  const soundButton=document.getElementById('mute');soundButton.textContent=muted?'Effects off':'Effects on';soundButton.setAttribute('aria-pressed',String(!muted));
  const content=!state?landing():host||projector?renderTeacher(state,ui,ctx):studentView(state,ui,currentCase,localValues());
  const recovered=recovery&&!host&&!projector?'<button class="quiet" data-do="recovery">Recover draft from this phone</button>':'';
  markup(main,content+recovered);syncLabel();clock();
}
function clock(){for(const el of document.querySelectorAll('[data-countdown]')){const sec=state?.deadline?Math.max(0,Math.ceil((state.deadline-Date.now()-clockOffset)/1000)):null;el.textContent=sec===null?'':sec+' s';}}
function toggleKey(id){
  if(!state?.self||state.phase!=='investigation'||state.self.submitted)return;
  const list=localValues().keys,existing=list.includes(id);if(!existing&&list.length>=2){toast('Take a key back first.');return;}
  schedule({keys:existing?list.filter(k=>k!==id):[...list,id]},150);sound('bell');render();
}
async function handleClick(el){
  const key=el.dataset.do,val=el.dataset.val;
  switch(key){
    case 'create':{const room=await request(api,{},'');pin=room.pin;token=room.hostToken;persistSession();await refresh();break;}
    case 'targets':{const first=document.getElementById('pref-0').value,second=document.getElementById('pref-1').value;if(!first||!second||first===second)throw Error('Choose two different rival hotels.');await send('student:targets',{first,second});toast('Preferences sealed.');break;}
    case 'monster':await send('student:monster',{monster:val});toast('Monster dispatched.');break;
    case 'tab':ui.tab=val;render();break;
    case 'standings':openModal('<h2>Town standings</h2>'+scoreTable(state.teams));break;
    case 'interview':case 'document':if(currentCase)openModal(documentView(currentCase,key,val),state.caseId+key+val);break;
    case 'meaning':{const out=drawer.querySelector('[data-meaning]');if(out){out.textContent=val+' · '+currentCase?.vocabularySupport?.[val];out.hidden=false;}break;}
    case 'key':toggleKey(val);break;
    case 'use-item':openModal('<h2>'+esc(items[val][0])+'</h2><p>'+esc(items[val][2])+' This uses your item for tonight.</p><button class="brass" data-do="activate" data-val="'+esc(val)+'">Activate item</button>');break;
    case 'activate':await send('student:item',{item:val});closeModal();if(state.self.clue&&val==='clue')openModal('<h2>Extra clue</h2><p>'+esc(state.self.clue)+'</p>');else if(['dog','rescue'].includes(val)){const g=currentCase?.guestProfiles.find(g=>g.id===state.self.dog);openModal('<h2>Detective Dog</h2>'+artwork('item-dog','','reveal-art')+'<p><strong>'+esc(g?.name)+'</strong> is a genuine guest.</p>');}break;
    case 'confirm-decision':{const keys=localValues().keys;if(keys.length!==2){toast('Give out both keys before submitting.');break;}const names=currentCase.guestProfiles.filter(g=>keys.includes(g.id)).map(g=>g.name);openModal('<h2>Hand over the keys?</h2><p>'+esc(names.join(' and '))+' will receive your room keys.</p><button data-do="submit" class="brass">Confirm check-in</button>');break;}
    case 'submit':{await flush();const data=localValues();await send('student:submit',{keys:data.keys,writing:data.writing,revision:state.self.revision});closeModal();toast('Decision submitted.');break;}
    case 'buy':await send('student:buy',{item:val});toast(items[val][0]+' added to your shelf.');break;
    case 'recovery':openModal('<h2>Draft on this phone</h2><p>This text was saved on this phone while disconnected.</p><p class="prewrap">'+esc(recovery.writing)+'</p>');break;
  }
}
async function guard(el,fn){if(el?.dataset.pending)return;if(el)el.dataset.pending='1';try{await fn();}catch(e){toast(e.message||'Please try again.');}finally{if(el)delete el.dataset.pending;}}
document.addEventListener('click',ev=>{
  const el=ev.target.closest('button,a');if(!el)return;
  if(el.id==='fullscreen')return;
  if(el.id==='mute'){muted=!muted;store('sound',muted?'off':'on');if(!muted){const C=window.AudioContext||window.webkitAudioContext;if(C)audioCtx??=new C();audioCtx?.resume().then(()=>sound('bell')).catch(()=>{});}render();return;}
  if(el.dataset.do){guard(el,()=>handleClick(el));return;}
  if((host||projector)&&state)guard(el,()=>handleTeacherEvent(ev,state,ui,ctx));
});
for(const type of ['input','change'])document.addEventListener(type,ev=>{
  if(ev.target.id==='writing'&&type==='input'){schedule({writing:ev.target.value});return;}
  if(ev.target.id?.startsWith('pref-')){ui.picks=[document.getElementById('pref-0').value,document.getElementById('pref-1').value];return;}
  if((host||projector)&&state)Promise.resolve(handleTeacherEvent(ev,state,ui,ctx)).catch(e=>toast(e.message));
});
function endKeyDrag(){
  if(!keyDrag)return;
  const {id,ghost,over}=keyDrag;keyDrag=null;
  ghost?.remove();over?.classList.remove('key-drop-target');
  if(document.documentElement.hasPointerCapture(id))document.documentElement.releasePointerCapture(id);
}
const availableKey='[data-room-key][draggable="true"]';
document.addEventListener('pointerdown',ev=>{
  if(ev.pointerType==='mouse'||!ev.isPrimary||keyDrag||!ev.target.matches(availableKey))return;
  ev.preventDefault();
  keyDrag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,source:ev.target.currentSrc,ghost:null,over:null};
  document.documentElement.setPointerCapture(ev.pointerId);
});
document.addEventListener('pointermove',ev=>{
  if(keyDrag?.id!==ev.pointerId)return;
  if(!keyDrag.ghost){
    if(Math.hypot(ev.clientX-keyDrag.x,ev.clientY-keyDrag.y)<6)return;
    const ghost=new Image();ghost.src=keyDrag.source;ghost.alt='';ghost.className='key-drag-ghost';
    document.body.append(ghost);keyDrag.ghost=ghost;
  }
  keyDrag.ghost.style.left=ev.clientX+'px';keyDrag.ghost.style.top=ev.clientY+'px';
  const scrollArea=document.documentElement.hasAttribute('data-hotel-fullscreen')?document.body:window;
  if(ev.clientY>innerHeight-50)scrollArea.scrollBy(0,16);
  else if(ev.clientY<50)scrollArea.scrollBy(0,-16);
  const over=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-guest]');
  if(keyDrag.over!==over){
    keyDrag.over?.classList.remove('key-drop-target');over?.classList.add('key-drop-target');keyDrag.over=over;
  }
});
document.addEventListener('pointerup',ev=>{
  if(keyDrag?.id!==ev.pointerId)return;
  const guest=keyDrag.ghost&&document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-guest]');
  endKeyDrag();
  if(guest&&!localValues().keys.includes(guest.dataset.guest))toggleKey(guest.dataset.guest);
});
for(const type of ['pointercancel','lostpointercapture'])document.addEventListener(type,ev=>{
  if(keyDrag?.id===ev.pointerId)endKeyDrag();
});
document.addEventListener('contextmenu',ev=>{if(ev.target.matches(availableKey))ev.preventDefault();});
document.addEventListener('dragstart',ev=>{if(ev.target.matches(availableKey)){if(keyDrag)ev.preventDefault();else ev.dataTransfer.setData('text/plain','hotel-key');}});
document.addEventListener('dragover',ev=>{if(ev.target.closest('[data-guest]'))ev.preventDefault();});
document.addEventListener('drop',ev=>{const g=ev.target.closest('[data-guest]');if(g&&ev.dataTransfer.getData('text/plain')==='hotel-key'){ev.preventDefault();if(!localValues().keys.includes(g.dataset.guest))toggleKey(g.dataset.guest);}});
document.addEventListener('submit',ev=>{
  if(ev.target.id!=='join-form')return;ev.preventDefault();
  guard(ev.target,async()=>{const form=new FormData(ev.target);pin=String(form.get('pin')||pin);let joinKey=read('device:'+pin);if(!joinKey){joinKey=uuid();store('device:'+pin,joinKey);}const r=await request(roomPath('join'),{name:String(form.get('name')||'').trim(),joinKey},'');token=r.token;persistSession();await refresh();});
});
async function poll(){if(!document.hidden&&(!state||state.phase!=='finished')){await refresh();if(editing&&!pendingSave&&networkOK)flush().catch(()=>{});}timer=setTimeout(poll,networkOK?4000:7500);}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){clearTimeout(timer);poll();}else if(editing)flush().catch(()=>{});});
window.addEventListener('online',()=>{clearTimeout(timer);poll();});
window.addEventListener('offline',()=>{networkOK=false;syncLabel();});
window.addEventListener('pagehide',()=>{if(editing)store(draftKey(),JSON.stringify(editing));});
render();poll();setInterval(clock,400);
