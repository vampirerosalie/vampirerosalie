import {createHash,createHmac,randomBytes,randomInt,timingSafeEqual} from 'node:crypto';
import {GameError} from '../rooms/error.js';

import {matchHotels} from './matching.js';
import {eligible,initHotel,money,PRICES,rankTeams,settle,shuffle} from './economy.js';

const secretKey=()=>randomBytes(32).toString('hex');
const hash=value=>createHash('sha256').update(value).digest('hex');
const equals=(a,b)=>timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex'));
const ensure=(test,message,code='INVALID_ACTION',status=409)=>{if(!test)throw new GameError(message,code,status);};

const phase=(r,...valid)=>ensure(valid.includes(r.phase),'The teacher has changed phase. Refresh the room.','WRONG_PHASE');

const activePhases=['targets','monsters','investigation','shop'];
const historical=new Set(['host:mark','host:bulk','host:undoBulk','host:project','host:evidence']);
const enter=(r,next)=>{r.phase=next;r.deadline=null;r.projection=null;};
const names=(c,ids)=>ids.map(id=>c.guestProfiles.find(g=>g.id===id)?.name);
const newEntry=(p,c,random)=>({first:null,second:null,monster:null,offers:[],automatic:false,guestOrder:shuffle(c.guestProfiles.map(g=>g.id),random),
  playerGuestId:shuffle(c.privateAnswerKey.impostors,random)[0],openingStars:p.reputation,openingMoney:p.money,ratePenalty:p.penaltyNight===c.nightNumber,
  keys:[],writing:'',revision:0,submitted:false,shield:false,clue:null,dog:null});
function visibleCase(c,order) {
  return {caseId:c.caseId,publicTitle:c.publicTitle,publicDocuments:c.publicDocuments,guestProfiles:order.map(id=>c.guestProfiles.find(g=>g.id===id)),
    guestStatements:Object.fromEntries(order.map(id=>[id,c.guestStatements[id]])),vocabularySupport:c.vocabularySupport,illustrationReferences:c.illustrationReferences};
}
export class HotelGame {
  constructor({cases,now=Date.now,random=randomInt,secret=secretKey()}) {
    this.cases=cases;this.now=now;this.random=random;this.secret=secret;this.rooms=new Map();this.lastSeen=new Map();
  }
  create(){
    const pin=String(10000+this.random(90000)),hostToken=secretKey(),createdAt=this.now();
    this.rooms.set(pin,{pin,createdAt,hostHash:hash(hostToken),version:1,expiresAt:createdAt+48*3600000,phase:'lobby',index:-1,deadline:null,
      players:[],receipts:{},active:null,projection:null,history:{},transactions:[]});
    return {pin,hostToken};
  }
  room(pin){
    const r=this.rooms.get(String(pin));ensure(r && r.expiresAt>this.now(),'This room is unavailable.','ROOM_NOT_FOUND',404);return r;
  }
  auth(r,token){
    if(!token)return {role:'public'};
    ensure(typeof token==='string' && /^[a-f0-9]{64}$/.test(token),'Invalid room key.','UNAUTHORIZED',401);
    const digest=hash(token);
    if(equals(digest,r.hostHash))return {role:'host'};
    const player=r.players.find(p=>equals(digest,p.tokenHash));
    ensure(player,'Invalid room key.','UNAUTHORIZED',401);return {role:'student',player};
  }
  join(pin,{name,joinKey}={}){
    const r=this.room(pin);
    ensure(typeof joinKey==='string' && /^[\w-]{20,100}$/.test(joinKey),'A device key is required.','BAD_KEY',400);
    const token=createHmac('sha256',this.secret).update(['hotel',pin,r.createdAt,joinKey].join(':')).digest('hex');
    const tokenHash=hash(token);let p=r.players.find(p=>equals(p.tokenHash,tokenHash));
    if(!p){
      phase(r,'lobby');ensure(r.players.length<10,'All ten hotels are occupied.','ROOM_FULL');
      const clean=typeof name==='string' ? name.normalize('NFKC').trim().replace(/\s+/g,' ') : '';
      ensure(clean.length>0 && clean.length<=28 && !/[\u0000-\u001f\u007f]/.test(clean),'Enter a group name of 1–28 characters.','BAD_NAME',400);
      ensure(!r.players.some(p=>p.name.toLowerCase()===clean.toLowerCase()),'That group name is taken.','NAME_TAKEN');
      p={id:randomBytes(12).toString('hex'),name:clean,tokenHash};initHotel(p,r.players.length+1);r.players.push(p);r.version++;
    }
    return {pin,token,playerId:p.id};
  }
  begin(r){
    phase(r,'ready','unexpected','nightEnd');
    ensure(r.index+1<this.cases.length,'All investigations are complete.');
    r.index++;
    const c=this.cases[r.index];
    r.active={entries:Object.fromEntries(r.players.map(p=>[p.id,newEntry(p,c,this.random)])),assignments:{},writingLocked:false};
    enter(r,'targets');
  }
  lockTargets(r){
    phase(r,'targets');
    const c=this.cases[r.index], ids=r.players.map(p=>p.id), e=r.active.entries;
    const prefs=Object.fromEntries(ids.map(id=>[id,[e[id].first,e[id].second]]));
    const completed=Object.values(r.history);
    const previous=completed.filter(h=>h.night===c.nightNumber-1).at(-1)?.assignments || {};
    const first=completed.find(h=>h.night===c.nightNumber)?.assignments || {};
    const assigned=matchHotels(ids,prefs,first,previous,this.random);
    for(const p of r.players){
      const target=r.players.find(t=>t.id===assigned[p.id]);
      e[p.id].offers=shuffle(eligible(p,target,c,r.index<this.cases.length-1),this.random).slice(0,3);
    }
    r.active.assignments=assigned;enter(r,'monsters');
  }
  lockMonsters(r){
    phase(r,'monsters');
    for(const e of Object.values(r.active.entries))if(!e.monster){e.monster=e.offers[this.random(e.offers.length)];e.automatic=true;}
    enter(r,'briefing');
  }
  close(r){
    if(r.phase==='targets')this.lockTargets(r);
    else if(r.phase==='monsters')this.lockMonsters(r);
    else if(r.phase==='investigation'){r.active.writingLocked=true;enter(r,'locked');}
    else if(r.phase==='shop')enter(r,'nightEnd');
    else phase(r,...activePhases);
  }
  tick(r){
    if(r.deadline!==null && this.now()>=r.deadline){this.close(r);r.version++;}
  }
  reveal(r){
    phase(r,'locked');
    const c=this.cases[r.index];
    settle(r,c,this.random);
    if(this.cases[r.index+1]?.nightNumber!==c.nightNumber)for(const p of r.players){
      const success=Object.values(r.history).some(h=>h.night===c.nightNumber && h.rows[p.id].correct);
      p.consecutiveMisses=success?0:p.consecutiveMisses+1;
      if(p.consecutiveMisses>=2 && c.nightNumber<10)p.rescueNight=c.nightNumber+1;
    }
    enter(r,'reveal');
    r.revealDisplay={index:0,auto:true,startedAt:this.now()};
  }
  state(pin,token){const r=this.room(pin),actor=this.auth(r,token);this.tick(r);return this.view(r,actor);}
  view(r,actor){
    const c=this.cases[r.index],a=r.active,h=c && r.history[c.caseId];
    const teams=rankTeams(r.players).map(({player:p,rank})=>{
      const e=a?.entries[p.id];
      return {id:p.id,name:p.name,hotelId:p.hotelId,money:p.money,reputation:p.reputation,correct:p.correct,successful:p.successful,caught:p.caught,rank,
        online:this.now()-(this.lastSeen.get(r.pin+':'+p.id)??-Infinity)<45000,preferencesReady:!!e?.first,monsterReady:!!e?.monster,
        keyCount:e?.keys.length??0,writingStarted:!!e?.writing.trim(),submitted:!!e?.submitted};
    });
    const state={pin:r.pin,role:actor.role,phase:r.phase,caseId:c?.caseId??null,night:c?.nightNumber??0,batch:c?.batchNumber??0,
      deadline:r.deadline,serverTime:this.now(),version:r.version,teams,writingLocked:!!a?.writingLocked,projection:r.projection,
      revealDisplay:r.phase==='reveal'?r.revealDisplay:null,
      completed:Object.values(r.history).map(s=>({caseId:s.caseId,title:this.cases.find(c=>c.caseId===s.caseId).publicTitle,night:s.night,batch:s.batch})),
      hasNextBatch:!!h && this.cases[r.index+1]?.nightNumber===c.nightNumber,reveals:[],self:null};
    if(h)state.reveals=Object.entries(h.rows).map(([teamId,row])=>({teamId,attackerId:row.attackerId,monster:row.monster,automatic:row.automatic,
      playerGuestId:row.playerGuestId,wildGuestId:row.wildGuestId,impostors:c.privateAnswerKey.impostors.map(id=>({id,name:names(c,[id])[0]})),
      admitted:row.admitted,shielded:row.shielded,correct:row.correct,ledger:row.ledger}));
    if(actor.player){
      const p=actor.player,e=a?.entries[p.id],canRead=['investigation','locked','reveal'].includes(r.phase);
      state.self={id:p.id,first:e?.first??null,second:e?.second??null,target:a?.assignments[p.id]??null,offers:e?.offers??[],monster:e?.monster??null,
        inventory:[...p.inventory],rescue:!!c && p.rescueNight===c.nightNumber,itemUsed:!!c && p.usedNight===c.nightNumber,
        shield:!!e?.shield,clue:e?.clue??null,dog:e?.dog??null,guestOrder:canRead?e.guestOrder:[],keys:e?.keys??[],writing:e?.writing??'',submitted:!!e?.submitted,revision:e?.revision??0};
    }
    return state;
  }
  readCase(pin,token,id){
    const r=this.room(pin),actor=this.auth(r,token);ensure(actor.role!=='public','Join first.','FORBIDDEN',403);
    const c=id?this.cases.find(entry=>entry.caseId===id):this.cases[r.index];
    ensure(c && (r.history[c.caseId] || (c===this.cases[r.index] && ['investigation','locked'].includes(r.phase))),'This investigation is not open.','WRONG_PHASE');
    const order=actor.player && c===this.cases[r.index]?r.active.entries[actor.player.id].guestOrder:[...c.guestProfiles.map(g=>g.id)].sort();
    return visibleCase(c,order);
  }
  action(pin,token,body={}){
    const r=this.room(pin),actor=this.auth(r,token),owner=actor.player?.id??'host',type=body.type;
    ensure(typeof type==='string' && (actor.role==='host'?type.startsWith('host:'):actor.role==='student'&&type.startsWith('student:')),'This control is unavailable.','FORBIDDEN',403);
    const requestId=body.requestId??body.actionId;
    ensure(typeof requestId==='string' && /^[\w-]{1,100}$/.test(requestId),'Send a request ID.','BAD_ID',400);
    this.tick(r);
    const marking=['host:mark','host:bulk','host:undoBulk'].includes(type);
    const past=marking && Object.hasOwn(r.history,body.caseId) ? r.history[body.caseId] : null;
    const signature=hash(JSON.stringify(body)),receipts=r.receipts[owner]??[];
    const prior=past?.markReceipts?.['id:'+requestId] ?? receipts.find(rec=>rec.id===requestId);
    if(prior){ensure(prior.hash===signature,'This request ID has been used.','ACTION_CONFLICT');return {state:this.view(r,actor),...prior.result};}
    ensure(body.phase===r.phase,'A newer phase has started.','WRONG_PHASE');
    if(!historical.has(type)) ensure(body.caseId===(this.cases[r.index]?.caseId??null),'A newer case has started.','STALE_CASE');
    const result=actor.player?this.student(r,actor.player,body):this.host(r,body);
    // A teacher may reopen a case long after the room's recent-request window.
    // An old delivered approval must stay acknowledged even after they undo it.
    if(past){past.markReceipts??={};past.markReceipts['id:'+requestId]={hash:signature,result};}
    r.receipts[owner]=[...receipts.slice(-31),{id:requestId,hash:signature,result}];r.version++;
    return {state:this.view(r,actor),...result};
  }
  student(r,p,b){
    const c=this.cases[r.index],e=r.active?.entries[p.id];
    switch(b.type){
      case 'student:targets':
        phase(r,'targets');
        ensure(b.first!==b.second && [b.first,b.second].every(id=>id!==p.id && r.players.some(other=>other.id===id)),'Choose two different rival hotels.','BAD_TARGETS',400);
        e.first=b.first;e.second=b.second;break;
      case 'student:monster':
        phase(r,'monsters');ensure(e.offers.includes(b.monster),'Choose a monster from your cards.','BAD_MONSTER',400);e.monster=b.monster;break;
      case 'student:draft':case 'student:submit':{
        phase(r,'investigation');
        ensure(!e.submitted,'This decision was submitted.');
        ensure(e.revision===b.revision,'A newer draft was saved.','STALE_DRAFT');
        ensure(Array.isArray(b.keys) && b.keys.length<=2 && new Set(b.keys).size===b.keys.length && b.keys.every(k=>e.guestOrder.includes(k)),'Choose up to two different guests.','BAD_KEYS',400);
        ensure(typeof b.writing==='string' && b.writing.length<=1800,'Write up to 1,800 characters.','BAD_WRITING',400);
        ensure(!r.active.writingLocked || b.writing===e.writing,'Writing has closed.','WRITING_LOCKED');
        if(b.type==='student:submit')ensure(b.keys.length===2,'Give out both room keys before submitting.','BAD_KEYS',400);
        e.keys=[...b.keys];e.writing=b.writing;e.revision++;e.submitted=b.type==='student:submit';break;
      }
      case 'student:item':{
        phase(r,'investigation');ensure(!e.submitted && p.usedNight!==c.nightNumber,'Item use has closed for this hotel.');
        const item=b.item;
        if(item==='rescue'){ensure(p.rescueNight===c.nightNumber,'No rescue dog is available.');p.rescueNight=0;}
        else {const index=p.inventory.indexOf(item);ensure(index>=0,'This item is not in your inventory.');p.inventory.splice(index,1);}
        if(item==='shield')e.shield=true;
        if(item==='clue')e.clue=c.extraClue;
        if(item==='dog'||item==='rescue'){const guests=c.privateAnswerKey.genuine;e.dog=guests[this.random(guests.length)];}
        p.usedNight=c.nightNumber;break;
      }
      case 'student:buy':{
        phase(r,'shop');ensure(Object.hasOwn(PRICES,b.item),'Choose an item.','BAD_ITEM',400);
        ensure(p.inventory.length<2,'Your inventory is full.');const price=PRICES[b.item];ensure(p.money>=price,'Your hotel needs more money.');
        money(p,-price);p.inventory.push(b.item);
        r.transactions.push({caseId:c.caseId,teamId:p.id,type:'purchase',item:b.item,delta:-price,balance:p.money,at:this.now()});break;
      }
      default:throw new GameError('Unknown team action.','BAD_ACTION',400);
    }
    return {};
  }
host(r,b){
    const c=this.cases[r.index],next=this.cases[r.index+1];
    switch(b.type){
      case 'host:start':phase(r,'lobby');ensure(r.players.length>=3,'Three hotels are needed to start.');enter(r,'ready');break;
      case 'host:next':this.begin(r);break;
      case 'host:lockTargets':this.lockTargets(r);break;
      case 'host:endMonsters':this.lockMonsters(r);break;
      case 'host:investigate':phase(r,'briefing');enter(r,'investigation');break;
      case 'host:stop':this.close(r);break;
      case 'host:lockWriting':phase(r,'investigation');r.active.writingLocked=true;break;
      case 'host:countdown':
        phase(r,...activePhases);
        ensure([30,60,90,120].includes(b.seconds),'Select a countdown length.','BAD_TIMER',400);
        r.deadline=Math.max(this.now(),r.deadline??0)+b.seconds*1000;break;
      case 'host:cancelCountdown':phase(r,...activePhases);r.deadline=null;break;
      case 'host:reveal':this.reveal(r);break;
      case 'host:revealDisplay':
        phase(r,'reveal');
        ensure(Number.isInteger(b.index) && b.index>=-1 && b.index<r.players.length && typeof b.auto==='boolean','Choose a hotel to reveal.','BAD_REVEAL',400);
        r.revealDisplay={index:b.index,auto:b.auto,startedAt:this.now()};break;
      case 'host:arrivals':
        phase(r,'reveal');ensure(next?.nightNumber===c.nightNumber,'This night is complete.');enter(r,'unexpected');break;
      case 'host:shop':case 'host:skipShop':
        phase(r,'reveal');ensure(next && next.nightNumber!==c.nightNumber,'There is no shop at this point.');
        enter(r,b.type==='host:shop'?'shop':'nightEnd');break;
      case 'host:closeShop':phase(r,'shop');enter(r,'nightEnd');break;
      case 'host:end':
        ensure(!['finished','finishing'].includes(r.phase),'This game has already ended.');
        if(['investigation','locked'].includes(r.phase)){
          ensure(typeof b.settle==='boolean','Choose whether to include this investigation.','END_CHOICE',400);
          if(b.settle){if(r.phase==='investigation')this.close(r);this.reveal(r);}
        }else ensure(!b.settle,'Only a started investigation can be settled.');
        enter(r,'finishing');break;
      case 'host:finish':phase(r,'finishing');enter(r,'finished');break;
      case 'host:clearProjection':r.projection=null;break;
      case 'host:standings':r.projection={kind:'standings'};break;
      case 'host:project':case 'host:evidence':{
        const selected=this.cases.find(entry=>entry.caseId===b.caseId), h=r.history[b.caseId];
        ensure(selected && (h || (selected===c && ['investigation','locked'].includes(r.phase))),'The case is unavailable.');
        const evidence=b.type==='host:evidence'||b.showEvidence;
        ensure(h || (!b.showModel && b.type!=='host:evidence'),'Reveal the case before explaining the answer.');
        let text='',groupName=null;
        if(b.type==='host:project'){
          const author=r.players.find(p=>p.id===b.teamId);ensure(author,'Choose a group.','BAD_TEAM',400);
          text=(h?h.rows[author.id]:r.active.entries[author.id]).writing;
          groupName=b.showName?author.name:null;
        }
        const highlights=evidence && h?selected.evidenceHighlights:[];
        const statements=selected.guestProfiles.map(g=>({name:g.name,text:selected.guestStatements[g.id]}))
          .filter(g=>highlights.some(phrase=>g.text.toLowerCase().includes(phrase.toLowerCase()) || phrase.startsWith(g.name+' —')));
        r.projection={caseId:b.caseId,title:selected.publicTitle,text,groupName,evidence:evidence?selected.publicDocuments:[],statements,
          highlights:evidence && h?selected.evidenceHighlights:[],model:b.showModel?selected.modelWriting:null};
        break;
      }
      case 'host:mark':case 'host:bulk':case 'host:undoBulk':
        ensure(r.phase!=='finished','The final standings are locked.');
        return this.mark(r,b);
      default:throw new GameError('Unknown teacher control.','BAD_ACTION',400);
    }
    return {};
  }
  mark(r,b){
    const h=Object.hasOwn(r.history,b.caseId) && r.history[b.caseId];
    ensure(h,'Reveal and settle this investigation before marking.');
    const change=(p,row,to,source)=>{
      const before=row.decision;
      if(before===to)return false;
      const delta=(Number(to==='accept')-Number(before==='accept'))*50;
      money(p,delta);row.decision=to;row.ledger.writing=to==='accept'?50:0;
      const tx={type:'mark',caseId:h.caseId,teamId:p.id,from:before,to,source,delta,balance:p.money,at:this.now()};
      r.transactions.push(tx);return true;
    };
    if(b.type==='host:bulk'){
      const affected=[];
      for(const p of r.players){
        const row=h.rows[p.id];
        if(row.correct && row.writing.trim() && row.decision==='pending'){
          change(p,row,'accept','bulk');row.priorDecision='pending';affected.push(p.id);
        }
      }
      if(affected.length)h.bulk=affected;
      return {accepted:affected.length};
    }
    if(b.type==='host:undoBulk'){
      const affected=h.bulk??[];
      for(const id of affected){
        const row=h.rows[id];
        if(row.decision==='accept'){change(r.players.find(p=>p.id===id),row,'pending','undoBulk');row.priorDecision=null;}
      }
      h.bulk=null;return {undone:affected.length};
    }
    const p=r.players.find(p=>p.id===b.teamId);
    ensure(p && ['accept','reject','undo'].includes(b.decision),'Select a team and marking decision.','BAD_MARK',400);
    const row=h.rows[p.id],previous=row.decision;
    if(b.decision==='accept')ensure(row.writing.trim(),'There is no writing to accept.');
    if(b.decision==='undo'){
      if(row.priorDecision!=null){change(p,row,row.priorDecision,'undo');row.priorDecision=null;}
    }else if(change(p,row,b.decision,'manual'))row.priorDecision=previous;
    if(h.bulk)h.bulk=h.bulk.filter(id=>id!==p.id);
    return {};
  }
  review(pin,token,id){
    const r=this.room(pin),actor=this.auth(r,token);ensure(actor.role==='host','Only the teacher can review writing.','FORBIDDEN',403);
    const c=id?this.cases.find(entry=>entry.caseId===id):this.cases[r.index],h=c && r.history[c.caseId];
    ensure(c && (h || (c===this.cases[r.index] && ['investigation','locked'].includes(r.phase))),'That case is not open for review.');
    return {caseId:c.caseId,title:c.publicTitle,night:c.nightNumber,batch:c.batchNumber,impostors:names(c,c.privateAnswerKey.impostors),
      teacherExplanation:c.teacherExplanation,modelWriting:c.modelWriting,simpleAcceptableWriting:c.simpleAcceptableWriting,evidenceHighlights:c.evidenceHighlights,
      publicDocuments:c.publicDocuments,guestStatements:c.guestProfiles.map(g=>({id:g.id,name:g.name,text:c.guestStatements[g.id]})),
      canUndoBulk:!!h?.bulk?.length,transactions:r.transactions.filter(tx=>tx.caseId===c.caseId),
      rows:r.players.map(p=>{
        const entry=h?h.rows[p.id]:r.active.entries[p.id];
        return {teamId:p.id,name:p.name,hotelId:p.hotelId,keys:names(c,entry.keys),rejected:names(c,c.guestProfiles.map(g=>g.id).filter(g=>!entry.keys.includes(g))),
          correct:h?entry.correct:null,writing:entry.writing,submitted:entry.submitted,decision:entry.decision??'pending',ledger:entry.ledger??null};
      })};
  }
}
