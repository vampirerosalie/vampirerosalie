import {art, artwork, esc, hotelName, items, money, monsters, portrait, revealLine, two} from './guide.js';

const writingHelp=['I think ______ is lying because …','According to the notice, …','However, …','This is impossible because …','Therefore, we rejected …','The two statements do not match because …'];
const section=(label,title,content,compact=false)=>'<section class="stage-card '+(compact?'compact ':'')+'paper"><p class="eyebrow">'+esc(label)+'</p><h2>'+esc(title)+'</h2>'+content+'</section>';
const button=(label,action,options={})=>'<button type="button" class="'+(options.style||'wood')+'" data-do="'+action+'" '+(options.value?'data-val="'+esc(options.value)+'" ':'')+(options.disabled?'disabled':'')+'>'+esc(label)+'</button>';
const option=(value,label,chosen)=>'<option value="'+esc(value)+'" '+(chosen===value?'selected':'')+'>'+esc(label)+'</option>';

export function scoreTable(teams){
  return '<table class="ledger"><thead><tr><th>Hotel</th><th>Stars</th><th>Balance</th></tr></thead><tbody>'+[...teams].sort((a,b)=>a.rank-b.rank).map(t=>'<tr><td><strong>'+esc(t.name)+'</strong><br><small>'+esc(hotelName(t.hotelId))+'</small></td><td>'+esc(t.reputation)+'</td><td>'+money(t.money)+'</td></tr>').join('')+'</tbody></table>';
}
function hud(s,t){
  return '<header class="hotel-hud"><div class="identity"><strong>'+esc(hotelName(t.hotelId))+'</strong><small>'+esc(t.name)+(s.night?' · Night '+esc(s.night):'')+'</small></div><span class="hud-stat">'+artwork('ui-coin')+money(t.money)+'</span><span class="hud-stat" aria-label="'+esc(t.reputation)+' reputation stars">'+artwork('ui-star')+esc(t.reputation)+'/5</span></header>';
}
function preferences(s,ui,t){
  const other=s.teams.filter(team=>team.id!==t.id);
  const picks=ui.picks||[s.self.first||'',s.self.second||''];
  const select=(index,label)=>'<label>'+label+'<select id="pref-'+index+'">'+option('','Choose a hotel',picks[index])+other.map(x=>option(x.id,x.name+' · '+hotelName(x.hotelId),picks[index])).join('')+'</select></label>';
  return section('Secret dispatch','Choose your targets','<div class="target-selects">'+select(0,'First choice')+select(1,'Second choice')+'</div><div class="actions">'+button('Seal preferences','targets',{style:'brass'})+button('Standings','standings')+'</div>'+(s.self.first?'<p class="hint">Your preferences are sealed. You can change them until the teacher closes dispatch.</p>':'<p class="hint">Choose two different rivals. Each hotel receives one visitor.</p>'));
}
function dispatch(s){
  const target=s.teams.find(x=>x.id===s.self.target);
  return section('Secret dispatch','Send a monster','<p>Your assigned hotel is <strong>'+esc(target?.name)+' · '+esc(hotelName(target?.hotelId))+'</strong>.</p><div class="choices">'+s.self.offers.map(id=>'<article class="monster-card">'+artwork('monster-'+id)+ '<h3>'+esc(monsters[id][0])+'</h3><p>'+esc(monsters[id][1])+'</p>'+button(s.self.monster===id?'Selected':'Dispatch','monster',{value:id,style:s.self.monster===id?'brass':'wood'})+'</article>').join('')+'</div>',true);
}
function docLinks(c){
  const objectFor=title=>{
    if(/message|voice/i.test(title))return 'ui-phone';
    if(/midnight times/i.test(title))return 'ui-newspaper';
    if(/menu|record|register|list|report/i.test(title))return 'ui-receipt';
    if(/programme|guide|transport|map/i.test(title))return 'ui-timetable';
    if(/rule|log/i.test(title))return 'ui-book';
    return 'ui-envelope';
  };
  return '<div class="doc-list">'+c.publicDocuments.map((d,i)=>'<button class="document-link" data-do="document" data-val="'+i+'">'+artwork(objectFor(d.title))+'<span>'+esc(d.title)+'</span></button>').join('')+'</div>';
}
function interviews(c,draft,s){
  const keys=draft.keys;
  const tiles=c.guestProfiles.map(g=>{
    const has=keys.includes(g.id), confirmed=s.self.dog===g.id;
    return '<article class="guest-card '+(has?'has-key':'')+'" data-guest="'+esc(g.id)+'"><button class="interview" data-do="interview" data-val="'+esc(g.id)+'">'+portrait(g)+'<strong>'+esc(g.name)+'</strong><small>'+(confirmed?artwork('ui-paw','','paw')+' Dog confirmed · genuine':'Guest statement')+'</small></button>'+button(has?'Take back key':'Give a key','key',{value:g.id,disabled:s.self.submitted||(!has&&keys.length===2),style:has?'brass':'wood'})+'</article>';
  }).join('');
  return '<div class="keyring">'+[0,1].map(i=>'<img src="'+art('ui-key')+'" alt="'+(i<keys.length?'Allocated room key':'Available room key')+'" draggable="'+(!s.self.submitted&&i>=keys.length)+'" data-room-key class="'+(i<keys.length?'used':'')+'">').join('')+'<b>'+keys.length+' / 2 keys given</b></div><div class="choices guest-list">'+tiles+'</div>';
}
function equipment(s){
  const self=s.self,inventory=[...new Set(self.inventory||[])];
  if(self.rescue) inventory.push('rescue');
  return '<p>Use one item per night. The shield protects this arrival only.</p><div class="item-tools">'+inventory.map(id=>'<button type="button" class="wood" '+(self.itemUsed||self.submitted?'disabled':'')+' data-do="use-item" data-val="'+esc(id)+'">'+artwork('item-'+(id==='rescue'?'dog':id))+esc(id==='rescue'?'Complimentary dog':items[id][0])+'</button>').join('')+'</div>'+(!inventory.length?'<p>Your shelf is empty.</p>':'')+(self.itemUsed?'<p class="hint">An item has been used this night.</p>':'')+(self.clue?'<p class="paper"><b>Extra clue</b><br>'+esc(self.clue)+'</p>':'')+(self.shield?'<p>Shield active for this investigation.</p>':'');
}
function investigation(s,ui,c,draft){
  if(!c) return section('Reception','Opening your case','<p role="status">Collecting the evidence from reception…</p>');
  const panes=[['guests','Guests & keys'],['evidence','Evidence'],['write','Explain'],['items','Items']];
  const tab=ui.tab||'guests';
  const navigation='<nav class="bookmarks" aria-label="Investigation desk">'+panes.map(([id,label])=>'<button class="wood" data-do="tab" data-val="'+id+'" aria-pressed="'+(tab===id)+'">'+label+'</button>').join('')+'</nav>';
  let body='';
  if(tab==='guests') body='<p>Check the guests. Give out the keys.</p>'+interviews(c,draft,s);
  if(tab==='evidence') body=(c.illustrationReferences?.scene?'<img class="report-art" src="'+esc(c.illustrationReferences.scene)+'" alt="" decoding="async">':'')+'<p>Read the evidence. Tap a dotted word for its meaning.</p>'+docLinks(c);
  if(tab==='items') body=equipment(s);
  if(tab==='write'){
    const prompt=s.night===10?'Why do you think these two guests are impostors?':'Why do you think this guest is an impostor?';
    const picked=c.guestProfiles.filter(g=>draft.keys.includes(g.id)).map(g=>g.name);
    body='<p><strong>Keys given to</strong> '+(picked.length?esc(picked.join(' and ')):'Nobody yet')+'</p><label for="writing">'+prompt+'</label><p class="hint" id="writing-guidance">Aim for 15–40 words. A shorter explanation is welcome.</p><textarea id="writing" aria-describedby="writing-guidance" maxlength="1800" rows="5" '+(s.writingLocked||s.self.submitted?'readonly':'')+' placeholder="Write your explanation here.">'+esc(draft.writing)+'</textarea><p class="hint" data-saved aria-live="polite"></p><details class="writing-help"><summary>Writing help</summary>'+writingHelp.map(w=>'<p>'+esc(w)+'</p>').join('')+'</details>'+button(s.self.submitted?'Decision submitted':'Submit decision','confirm-decision',{disabled:s.self.submitted,style:'brass'});
  }
  return section('Reception · Night '+s.night,c.publicTitle,navigation+body,true);
}
function shop(s,t){
  return section('The magic shop','Pick something for tomorrow','<p>Balance <strong>'+money(t.money)+'</strong> · Shelf '+s.self.inventory.length+' / 2</p><div class="choices">'+Object.entries(items).filter(([k])=>k!=='rescue').map(([id,[name,price,description]])=>'<article class="item-card">'+artwork('item-'+id)+'<h3>'+esc(name)+'</h3><p>'+esc(description)+'</p>'+button('Buy · '+money(price),'buy',{value:id,disabled:t.money<price||s.self.inventory.length>=2,style:'brass'})+'</article>').join('')+'</div><p class="hint">Purchases are optional.</p>',true);
}
function results(s,t){
  const row=(s.reveals||[]).find(r=>r.teamId===t.id||r.id===t.id);
  if(!row)return section('Midnight','The ledger is open',scoreTable(s.teams));
  const attacker=s.teams.find(x=>x.id===row.attackerId);
  const monster=monsters[row.monster]?.[0]||'Monster';
  const details=row.ledger||{};
  const guests=row.impostors||[], disguised=guests.find(g=>g.id===row.playerGuestId),wild=guests.find(g=>g.id===row.wildGuestId);
  const lines=[['Genuine guests ('+details.genuine+' × '+money(details.rate)+')',details.income],['Investigation bonus',details.investigation],['Successful attack',details.infiltration],['Monster damage',details.damage],['Transfer received',details.transfer],['Writing reward',details.writing]];
  const total=lines.reduce((sum,[,value])=>sum+(value||0),0);
  const signed=value=>(value<0?'−':value>0?'+':'')+money(Math.abs(value||0));
  const blocked=row.shielded||(row.monster==='witch'&&!details.effect?.startsWith('One unused'));
  const image=row.admitted?(blocked?'monster-':'damage-')+row.monster:'caught';
  return section('Midnight reveal',row.admitted?'Monster checked in!':row.correct?'Impostor caught!':'Monster kept outside',
    artwork(image,'','reveal-art')+'<p><b>'+esc(disguised?.name)+'</b> was '+esc(monster)+'. '+(attacker?'Sent by '+esc(attacker.name)+'.':'')+'</p>'+
    '<p>'+esc(revealLine(row))+'</p>'+(wild?'<p>Wild impostor: '+esc(wild.name)+'.</p>':'')+(details.effect?'<p>'+esc(details.effect)+'</p>':'')+
    '<table class="ledger"><caption>Hotel earnings</caption><tbody>'+lines.map(([label,v])=>'<tr><td>'+esc(label)+'</td><td>'+signed(v)+'</td></tr>').join('')+'</tbody><tfoot><tr><th scope="row">Total change</th><td><b>'+signed(total)+'</b></td></tr></tfoot></table><p>Current balance <b>'+money(t.money)+'</b></p>'+button('Town standings','standings'));
}
function honours(s){
  const winners=s.teams.filter(t=>t.rank===1);
  return section('Hotel awards',s.phase==='finished'?(winners.length>1?'Shared victory':'Champion hotel'):'Closing the ledgers',
    artwork('ui-trophy','','reveal-art')+'<h3>'+winners.map(w=>esc(w.name)+' · '+esc(hotelName(w.hotelId))).join(' &amp; ')+'</h3>'+
    '<ol class="honours">'+s.teams.map(t=>'<li><b>#'+t.rank+' · '+esc(t.name)+'</b><strong>'+money(t.money)+'</strong><small>'+t.reputation+' stars · '+t.correct+' investigations solved · '+t.successful+' successful attacks · '+t.caught+' monsters caught</small></li>').join('')+'</ol>');
}
export function studentView(s,ui,c,draft){
  const t=s.teams.find(x=>x.id===s.self.id);
  let page;
  switch(s.phase){
    case 'targets':page=preferences(s,ui,t);break;
    case 'monsters':page=dispatch(s);break;
    case 'investigation':page=investigation(s,ui,c,draft);break;
    case 'shop':page=shop(s,t);break;
    case 'reveal':page=results(s,t);break;
    case 'unexpected':page=section('11:47 P.M.','Knock! Knock! Knock!','<h3>Unexpected arrivals!</h3><p>'+(s.night===10?'Four':'Three')+' more guests are waiting outside!</p>');break;
    case 'finished':case 'finishing':page=honours(s);break;
    case 'lobby':case 'ready':page=section('Night reception','Welcome, '+t.name,'<div class="hotel-sign">'+artwork('hotel-'+two(t.hotelId))+'<div><h3>'+esc(hotelName(t.hotelId))+'</h3><p>Your room is ready. The teacher will open dispatch.</p></div></div>');break;
    default:page=section('Hotel reception',s.phase==='locked'?'Decisions locked':s.phase==='briefing'?'Guests are arriving':'Night complete','<p>'+(s.phase==='locked'?'Your saved keys and explanation are with the night manager.':s.phase==='briefing'?'Prepare the guest register while the teacher opens the investigation.':'Your balance carries forward.')+'</p>'+button('Standings','standings'));
  }
  return '<div class="student">'+hud(s,t)+'<span class="countdown" data-countdown></span>'+page+'</div>';
}

export function vocabularyText(text,bank={}){
  return String(text||'').split(/([A-Za-z]+(?:[-’'][A-Za-z]+)*)/).map(word=>{
    const meaning=bank[word.toLowerCase()];
    return typeof meaning==='string'?'<button class="word" data-do="meaning" data-val="'+esc(word.toLowerCase())+'">'+esc(word)+'</button>':esc(word);
  }).join('');
}
export function documentView(c,type,value){
  if(type==='interview'){
    const g=c.guestProfiles.find(p=>p.id===value);if(!g)return '';
    return '<div class="interview-head">'+portrait(g)+'<div><p class="eyebrow">Guest statement</p><h2>'+esc(g.name)+'</h2></div></div><p class="text-copy">'+vocabularyText(c.guestStatements[g.id],c.vocabularySupport)+'</p><p class="translation" data-meaning hidden></p>';
  }
  const doc=c.publicDocuments[Number(value)];if(!doc)return '';
  return '<p class="eyebrow">Investigation desk</p><h2>'+esc(doc.title)+'</h2><p class="text-copy">'+vocabularyText(doc.text,c.vocabularySupport)+'</p><p class="translation" data-meaning hidden></p>';
}
