import {artwork, esc, hotelName, money, monsters, revealLine, two} from './guide.js';

const phaseNames={lobby:'The town square',ready:'Hotels are open',targets:'Secret destinations',monsters:'Monster dispatch',briefing:'Guests at reception',investigation:'The investigation',locked:'Reception is closed',reveal:'The midnight reveal',unexpected:'Unexpected arrivals!',shop:'The magic shop',nightEnd:'The night is complete',finishing:'Closing the ledgers',finished:'The Midnight Hotel Awards'};
const stamp=(label,action,css='wood',attrs='')=>`<button type="button" class="${css}" data-teacher="${action}" ${attrs}>${esc(label)}</button>`;
const command=(label,verb,css='wood',attrs='')=>stamp(label,'command',css,`data-verb="${verb}" ${attrs}`);
const opt=(val,text,current)=>`<option value="${esc(val)}" ${val===current?'selected':''}>${esc(text)}</option>`;
const teamOf=(state,id)=>state.teams.find(t=>t.id===id);
const small=(s)=>`<p class="hint">${esc(s)}</p>`;
const ident=(g)=>`${esc(g.name)} · ${esc(hotelName(g.hotelId))}`;
const readonly=s=>s.phase==='finished';
const finalBatch=s=>s.night===10 && s.batch===2;
const canRead=s=>['investigation','locked'].includes(s.phase)||s.completed.length>0;

function phaseControls(s){
  switch(s.phase){
    case 'lobby':{
      const needed=Math.max(0,3-s.teams.length);
      return command('Start game','start','brass',needed?'disabled title="Three teams are needed"':'')+small(`${s.teams.length} / 10 hotels joined · ${needed?needed+' more '+(needed===1?'hotel':'hotels')+' needed':'Ready to start'}`);
    }
    case 'ready':return command('Start Night 1','next','brass');
    case 'nightEnd':return command('Start Night '+(s.night+1),'next','brass');
    case 'unexpected':return command('Start next arrivals','next','brass');
    case 'targets':return command('Lock targets','lockTargets','brass');
    case 'monsters':return command('End monster selection','endMonsters','brass');
    case 'briefing':return command('Start investigation','investigate','brass');
    case 'investigation':return command('Force stop investigation','stop','brass')+(s.writingLocked?small('Writing is locked. Teams can still assign keys.'):command('Stop writing only','lockWriting'));
    case 'locked':return command('Midnight reveal','reveal','brass');
    case 'reveal':return (s.hasNextBatch?command('Next arrivals','arrivals','brass'):finalBatch(s)?stamp('Prepare final awards','end','brass'):command('Open shop','shop','brass')+command('Skip shop','skipShop'))+command('Show evidence','evidence');
    case 'shop':return command('Close shop','closeShop','brass');
    case 'finishing':return command('Finalise results','finish','brass')+small('You can still mark earlier writing before finalising.');
    default:return '';
  }
}
function countdown(s,ui){
  if(!['targets','monsters','investigation','shop'].includes(s.phase))return '';
  const remaining=s.deadline?Math.max(0,Math.ceil((s.deadline-s.serverTime)/1000)):null;
  return `<div class="clock-controls">${remaining===null?'':`<strong aria-live="off" data-countdown data-hotel-deadline="${s.deadline}">${remaining}s</strong>`}<label>Countdown<select data-teacher-select="timer">${[30,60,90,120].map(n=>opt(n,n+' seconds',ui.seconds||30)).join('')}</select></label>${stamp(s.deadline?'Extend countdown':'Start countdown','countdown')}${s.deadline?command('Cancel countdown','cancelCountdown'):''}</div>`;
}
function teamStatus(t,phase){
  if(phase==='targets')return t.preferencesReady?'Targets chosen':'Choosing targets';
  if(phase==='monsters')return t.monsterReady?'Monster chosen':'Choosing a monster';
  if(['investigation','locked'].includes(phase))return t.submitted?'Decision submitted':`${t.keyCount}/2 keys · ${t.writingStarted?'Writing started':'No writing yet'}`;
  return '';
}
function town(s,ui){
  const teams=[...s.teams].sort((a,b)=>a.hotelId-b.hotelId);
  return `<section class="town-stage town-size-${teams.length<=4?'small':teams.length<=6?'middle':'large'}" aria-label="Hotels in the town">
   <div class="town-buildings" style="--buildings:${teams.length<=4?Math.max(1,teams.length):Math.ceil(teams.length/2)}">
   ${teams.map(t=>`<article class="town-hotel">${artwork('hotel-'+two(t.hotelId),'','town-building')}<div class="town-plaque">
   <strong>${esc(t.name)}</strong><span>${esc(hotelName(t.hotelId))}</span><div class="town-totals">${artwork('ui-coin','')} ${money(t.money)} ${artwork('ui-star','')} ${t.reputation}/5</div>
   <small>${esc(teamStatus(t,s.phase))}${teamStatus(t,s.phase)?' · ':''}${t.online?'Online':'Away'}</small></div></article>`).join('')}
   </div>${!teams.length?'<p class="town-wait">Waiting for the first hotel…</p>':''}</section>`;
}
function joinCard(s,ctx){
  return `<section class="paper hotel-join"><h2>Scan to join</h2><img class="hotel-qr" src="${esc(ctx.qrUrl)}" alt="Scan to join this hotel town"><p>Room PIN <strong>${esc(s.pin)}</strong></p>${stamp('Copy group link','copy')}</section>`;
}
function ledger(l){
  if(!l)return '';
  const change=l.income+l.investigation+l.infiltration+l.damage+l.transfer+l.writing;
  const lines=[['Opening balance',l.opening],['Genuine guests',l.income],['Investigation bonus',l.investigation],['Successful attack',l.infiltration],['Monster damage',l.damage],['Transfer received',l.transfer],['Balance at midnight',l.closing],['Writing reward',l.writing],['Total change including writing',change]];
  return `<dl class="hotel-ledger">${lines.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${Number(v)<0?'−'+money(-v):money(v)}</dd></div>`).join('')}</dl>${l.effect?small(l.effect):''}`;
}
function revealIndex(s){
 const d=s.revealDisplay;if(!d)return -1;
 const elapsed=d.auto?Math.max(0,Math.floor((s.serverTime-d.startedAt)/3500)):0;
 return d.index<0||d.index+elapsed>=s.reveals.length?-1:d.index+elapsed;
}
function reveal(s){
  const idx=revealIndex(s), rows=s.reveals||[];
  const shown=idx<0?rows:rows.slice(idx,idx+1);
  return `<section class="reveal-programme ${idx<0?'reveal-all':''}">${shown.map(r=>{
    const guest=r.impostors?.find(g=>g.id===r.playerGuestId), wild=r.impostors?.find(g=>g.id===r.wildGuestId);
    const hotel=teamOf(s,r.teamId), sender=teamOf(s,r.attackerId);
    const headline=r.admitted?'Monster checked in!':r.correct?'Impostor caught!':'Monster kept outside';
    return `<article class="midnight-card paper">${artwork(r.admitted?(r.shielded?'monster-':'damage-')+r.monster:'caught','','damage-still')}<div><p class="eyebrow">${ident(hotel)}</p><h2>${headline}</h2><p><b>${esc(guest?.name)}</b> was ${esc(monsters[r.monster]?.[0])}.</p><p>${esc(revealLine(r))}</p><p>Sent by ${ident(sender)}${r.automatic?' (automatic dispatch)':''}.</p>${wild?small('Wild impostor: '+wild.name):''}
    <details ${idx<0?'':'open'}><summary>Earnings ledger</summary>${ledger(r.ledger)}</details></div></article>`;
  }).join('')}</section>`;
}
function leaderboard(s){
 const champions=s.teams.filter(t=>t.rank===1);
 return `<section class="awards-screen"><div class="awards-title">${artwork('ui-trophy','')}<h2>${champions.length>1?'Joint champions':'Champion hotel'}</h2><p>${champions.map(t=>ident(t)).join(' &amp; ')||'No hotels joined'}</p></div><div class="award-rows">${s.teams.map(t=>`<article class="board award-row"><b class="award-place">#${t.rank}</b>${artwork('hotel-'+two(t.hotelId),'')}<div><h3>${esc(t.name)}</h3><p>${esc(hotelName(t.hotelId))}</p><small>${t.correct} correct · ${t.successful} successful attacks · ${t.caught} caught</small></div><b>${money(t.money)}<small>${t.reputation}/5 stars</small></b></article>`).join('')}</div></section>`;
}
function arrivals(s){
 return `<section class="hotel-arrivals board"><p>Knock! Knock! Knock!</p><strong>11:47 P.M.</strong><h2>Unexpected arrivals!</h2><p>${s.night===10?'Four':'Three'} more guests are waiting outside!</p></section>`;
}
function highlight(text,phrases=[]){
 const sorted=[...new Set(phrases.filter(Boolean))].sort((a,b)=>b.length-a.length);
 if(!sorted.length)return esc(text);
 const quote=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const match=new RegExp('('+sorted.map(quote).join('|')+')','gi');
 return String(text).split(match).map((part,i)=>i%2?'<mark>'+esc(part)+'</mark>':esc(part)).join('');
}
function projected(p){
 return `<section class="paper projected-answer"><p class="eyebrow">On the projector</p><h2>${esc(p.title)}</h2>${p.groupName?`<h3>${esc(p.groupName)}</h3>`:''}${p.text?`<blockquote>${esc(p.text)}</blockquote>`:''}
 ${(p.evidence||[]).map(d=>`<article><h3>${esc(d.title)}</h3><p>${highlight(d.text,p.highlights)}</p></article>`).join('')}${(p.statements||[]).map(g=>`<article><h3>${esc(g.name)}</h3><p>${highlight(g.text,p.highlights)}</p></article>`).join('')}${p.model?`<h3>Model response</h3><p>${esc(p.model)}</p>`:''}</section>`;
}
const filters=['All','Pending','Correct reading','Incorrect reading','Accepted','Rejected','No writing'];
function matches(r,filter) {
  switch(filter) {
    case 'Pending':return r.decision==='pending';case 'Correct reading':return r.correct===true;
    case 'Incorrect reading':return r.correct===false;case 'Accepted':return r.decision==='accept';
    case 'Rejected':return r.decision==='reject';case 'No writing':return !r.writing.trim();default:return true;
  }
}
function reviewCases(s){
  const cases=[...s.completed];
  if(s.caseId && ['investigation','locked'].includes(s.phase) && !cases.some(c=>c.caseId===s.caseId))cases.push({caseId:s.caseId,night:s.night,batch:s.batch,title:'Current investigation'});
  return cases;
}
function review(s,ui){
 const report=ui.report, cases=reviewCases(s);
 const settled=report && s.completed.some(c=>c.caseId===report.caseId);
 const markable=settled && !readonly(s);
 const field=(label,html)=>`<label>${esc(label)}${html}</label>`;
 let html=`<section class="paper manager-desk"><div class="desk-heading"><div><p class="eyebrow">Private teacher desk</p><h2>Review writing</h2></div>${stamp('Back to town','back')}</div>
 <div class="review-filters">${field('Case',`<select data-teacher-select="case">${cases.map(c=>opt(c.caseId,`Night ${c.night} · ${c.title}`,ui.reviewId)).join('')}</select>`)}${field('Show',`<select data-teacher-select="filter">${filters.map(f=>opt(f,f,ui.filter||'All')).join('')}</select>`)}${stamp('Refresh writing','refresh')}</div>`;
 if(!report||report.caseId!==ui.reviewId)return html+small(ui.reportError||'Opening the saved writing…')+'</section>';
 const evidence=[...report.publicDocuments,...report.guestStatements.map(g=>({title:g.name,text:g.text}))];
 html+=`<div class="review-answer"><h3>${esc(report.title)}</h3><p><b>Impostors</b> · ${report.impostors.map(esc).join(', ')}</p><p>${esc(report.teacherExplanation)}</p><p><b>Model response</b><br>${esc(report.modelWriting)}</p><p><b>A short acceptable answer</b><br>${esc(report.simpleAcceptableWriting)}</p>
 <details><summary>Important evidence</summary>${evidence.map(d=>`<h4>${esc(d.title)}</h4><p>${highlight(d.text,report.evidenceHighlights)}</p>`).join('')}</details></div>
 <div class="actions">${markable?stamp('Accept all correct attempts','bulk','brass')+stamp('Undo bulk acceptance','undo-bulk','wood',report.canUndoBulk?'':'disabled'):''}</div>
 ${!settled?small('Live drafts. Marking opens after the midnight reveal.'):''}`;
 const rows=report.rows.filter(r=>matches(r,ui.filter||'All'));
 html+=rows.map(r=>{
   const attr=`data-team="${esc(r.teamId)}"`;
   return `<article class="review-record"><header><div><h3>${esc(r.name)}</h3><small>${esc(hotelName(r.hotelId))}</small></div><strong>${esc({pending:'Pending',accept:'Accepted',reject:'Rejected'}[r.decision])}</strong></header>
   <dl><div><dt>${r.keys.length===2?'Rejected':'Guests without a key'}</dt><dd>${r.rejected.map(esc).join(', ')||'—'}</dd></div><div><dt>Reading result</dt><dd>${r.correct===null?'In progress':r.correct?'Correct':'Incorrect'}</dd></div></dl>
   <blockquote>${esc(r.writing)||'<em>No writing saved</em>'}</blockquote><div class="actions">
   ${markable?stamp('Accept','accept','stamp-accept',attr+(r.decision==='accept'?' disabled':''))+stamp('Reject','reject','stamp-reject',attr+(r.decision==='reject'?' disabled':''))+stamp('Undo','undo','wood',attr+(r.decision==='pending'?' disabled':'')):''}
   ${stamp('Project response','project-options','wood',attr+(r.writing.trim()?'':' disabled'))}</div>
   ${r.ledger?`<details><summary>Financial ledger</summary>${ledger(r.ledger)}</details>`:''}</article>`;
 }).join('');
 if(!rows.length)html+=small('No responses match this filter.');
 if(report.transactions?.length)html+=`<details><summary>Transaction history</summary><ul>${report.transactions.map(tx=>{
   const g=teamOf(s,tx.teamId);return `<li>${esc(g?.name||'Hotel')} · ${esc(tx.type)}${tx.item?' · '+esc(tx.item):''} · ${Number(tx.delta)<0?'−':'+'}${money(Math.abs(Number(tx.delta)||0))}${Number.isFinite(tx.balance)?' · balance '+money(tx.balance):''}</li>`;
 }).join('')}</ul></details>`;
 return html+'</section>';
}
function projectorTools(s,ui){
 if(s.phase==='finished')return '';
 return `<div class="host-tools actions"><details><summary>Room tools</summary><div class="actions">${stamp('Show QR','qr')}${stamp('Show leaderboard','standings')}</div></details>${s.phase!=='finishing'?stamp('End game','end','quiet'):''}</div>`;
}
function displayedRevealControls(s){
 const i=revealIndex(s);
 return `<div class="actions">${i>=0?stamp(s.revealDisplay?.auto?'Pause sequence':'Play sequence','play-reveal')+stamp('Next hotel','next-reveal')+stamp('Reveal all hotels','all-reveal'):stamp('Play reveals again','restart-reveal')}</div>`;
}
export function renderTeacher(s,ui,ctx) {
 const projector=ui.projector||s.role==='public';
 const privateDesk=!projector&&ui.reviewOpen&&canRead(s);
 if(privateDesk && ui.report?.caseId===ui.reviewId && ui.reportVersion!==s.version){
   ui.reportVersion=s.version;
   void loadReview(ui.reviewId,ui,ctx);
 }
 const phaseScene={lobby:'town',ready:'town',targets:'town',monsters:'dispatch',briefing:'reception',investigation:'town',locked:'corridor',reveal:'midnight',unexpected:s.night===10?'arrivals4':'arrivals3',shop:'shop',nightEnd:'town',finishing:'awards',finished:'awards'};
 document.body.dataset.scene=privateDesk?'review':phaseScene[s.phase]||'town';
 const title=phaseNames[s.phase]||'Hotel After Midnight';
 const header=`<div class="host-title"><div><p class="eyebrow">${s.night?'Night '+s.night+' · ':''}Hotel After Midnight</p><h1>${esc(title)}</h1></div>${projector?'':`<a class="wood projector-link" href="${esc(ctx.projectorUrl)}" target="_blank" rel="noopener">Open projector</a>`}</div>`;
 const controls=projector?'':`<div class="host-command board"><div class="actions">${phaseControls(s)}${canRead(s)&&!privateDesk?stamp('Review writing','review'):''}${s.projection?command('Clear projector','clearProjection'):''}</div>${countdown(s,ui)}${projectorTools(s,ui)}</div>`;
 let content;
 if(privateDesk)content=review(s,ui);
 else if(s.projection)content=s.projection.kind==='standings'?leaderboard(s):projected(s.projection);
 else if(s.phase==='finished'||s.phase==='finishing')content=leaderboard(s);
 else if(s.phase==='reveal')content=(projector?'':displayedRevealControls(s))+reveal(s)+(projector?'':command('Why was this guest an impostor?','evidence'));
 else if(s.phase==='unexpected')content=arrivals(s);
 else if(s.phase==='lobby')content=`<div class="host-lobby">${joinCard(s,ctx)}${town(s,ui)}</div>`;
 else content=town(s,ui);
 const clock=projector && s.deadline?`<div class="projector-clock board"><span>Closing in</span> <strong data-countdown data-hotel-deadline="${s.deadline}">${Math.max(0,Math.ceil((s.deadline-s.serverTime)/1000))}s</strong></div>`:'';
 return `<div class="hotel-host ${projector?'projector-mode':''}">${header}${controls}${clock}${content}</div>`;
}
async function loadReview(id,ui,ctx){
 if(!id)return;
 const request=Symbol();ui.reportRequest=request;ui.reportError='';
 try {const result=await ctx.getReview(id);if(ui.reportRequest!==request)return;ui.report=result.review||result;}
 catch(e){if(ui.reportRequest===request)ui.reportError=e.message;}
 if(ui.reportRequest===request)ctx.render();
}
function showProjectOptions(report,s,id,ctx){
 const r=report.rows.find(row=>row.teamId===id);if(!r)return;
 ctx.modal(`<div class="paper manager-modal"><h2>Project this response</h2><blockquote>${esc(r.writing)}</blockquote>
 <label><input type="checkbox" id="hotel-project-name"> Show ${esc(r.name)}’s name</label>
 <label><input type="checkbox" id="hotel-project-evidence"> Include the case documents</label>
 ${s.completed.some(c=>c.caseId===report.caseId)?'<label><input type="checkbox" id="hotel-project-model"> Show answer with the model response</label>':''}
 <div class="actions">${stamp('Display on projector','publish-response','brass',`data-team="${esc(id)}"`)}</div></div>`);
}
export async function handleTeacherEvent(event,s,ui,ctx){
 const select=event.target.closest?.('[data-teacher-select]');
 if(select && event.type==='change'){
   const key=select.dataset.teacherSelect;
   if(key==='timer')ui.seconds=Number(select.value);
   if(key==='filter')ui.filter=select.value;
   if(key==='case'){ui.reviewId=select.value;ui.report=null;await loadReview(select.value,ui,ctx);}
   ctx.render();return true;
 }
 if(event.type!=='click')return false;
 const el=event.target.closest?.('[data-teacher]');
 if(!el)return false;
 const act=el.dataset.teacher,projector=ui.projector||s.role==='public';
 if(act==='copy'){await ctx.copy(ctx.joinUrl);return true;}
 if(projector || el.disabled)return true;
 const send=(verb,payload={})=>ctx.send('host:'+verb,payload);
 const activeId=ui.reviewId;
 switch(act){
   case 'command':
     if(el.dataset.verb==='finish'){ctx.modal(`<div class="paper manager-modal"><h2>Finalise the awards?</h2><p>Use the current balances for the final standings.</p>${stamp('Finalise awards','finish-confirm','brass')}</div>`);break;}
     await send(el.dataset.verb);break;
   case 'finish-confirm':await send('finish');ui.reviewOpen=false;ctx.closeModal();ctx.render();break;
   case 'review':ui.reviewOpen=true;ui.reviewId=reviewCases(s).at(-1)?.caseId;ui.report=null;ui.filter='All';ctx.render();await loadReview(ui.reviewId,ui,ctx);break;
   case 'refresh':await loadReview(activeId,ui,ctx);break;
   case 'back':ui.reviewOpen=false;ctx.render();break;
   case 'qr':ctx.modal(joinCard(s,ctx));break;
   case 'standings':ui.reviewOpen=false;await send('standings');break;
   case 'countdown':await send('countdown',{seconds:ui.seconds||30});break;
   case 'bulk':{const result=await send('bulk',{caseId:activeId});await loadReview(activeId,ui,ctx);ctx.toast((result?.accepted??0)+' writing rewards accepted.');break;}
   case 'undo-bulk':await send('undoBulk',{caseId:activeId});await loadReview(activeId,ui,ctx);break;
   case 'accept':case 'reject':case 'undo':
     await send('mark',{caseId:activeId,teamId:el.dataset.team,decision:act});await loadReview(activeId,ui,ctx);break;
   case 'project-options':showProjectOptions(ui.report,s,el.dataset.team,ctx);break;
   case 'publish-response':{
     const checked=id=>!!document.getElementById('hotel-project-'+id)?.checked;
     await send('project',{caseId:activeId,teamId:el.dataset.team,showName:checked('name'),showEvidence:checked('evidence'),showModel:checked('model')});
     ctx.closeModal();ctx.toast('Response displayed on the projector.');break;
   }
   case 'next-reveal':case 'play-reveal':case 'restart-reveal':case 'all-reveal':{
     const i=revealIndex(s), index=act==='restart-reveal'?0:act==='all-reveal'?-1:act==='next-reveal'?(i+1<s.reveals.length?i+1:-1):i;
     await send('revealDisplay',{index,auto:act==='restart-reveal'||(act==='play-reveal'&&!s.revealDisplay.auto)});break;
   }
   case 'end':{
     const canSettle=['locked','investigation'].includes(s.phase);
     ctx.modal(`<div class="paper manager-modal"><h2>End the game?</h2><p>You can review remaining writing before finalising the awards.</p><div class="actions">${stamp('Use latest completed results','end-known','brass')}${canSettle?stamp('Settle this investigation and end','end-settle'):''}</div></div>`);break;
   }
   case 'end-settle':case 'end-known':await send('end',{settle:act==='end-settle'});ui.reviewOpen=false;ctx.closeModal();ctx.render();break;
   default:return false;
 }
 return true;
}
