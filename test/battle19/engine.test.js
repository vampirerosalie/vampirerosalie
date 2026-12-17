import assert from 'node:assert/strict';
import test from 'node:test';
import {randomInt,randomUUID} from 'node:crypto';
import {HotelGame} from '../../app/battle19/game.js';
import {CASES} from './fixtures.js';
import {matchHotels} from '../../app/battle19/matching.js';
import {eligible,rankTeams} from '../../app/battle19/economy.js';

function setup(n=3) {
  let time=50000;
  const game=new HotelGame({cases:CASES,now:()=>time});
  const host=game.create(),pin=host.pin,room=game.room(pin);
  const players=Array.from({length:n},(_,i)=>game.join(pin,{name:'Hotel '+i,joinKey:randomUUID()}));
  const send=(token,type,extra={})=>game.action(pin,token,{type,phase:room.phase,caseId:CASES[room.index]?.caseId??null,requestId:randomUUID(),...extra});
  const teacher=(type,extra)=>send(host.hostToken,'host:'+type,extra);
  const student=(i,type,extra)=>send(players[i].token,'student:'+type,extra);
  const start=()=>{teacher('start');teacher('next');};
  const investigate=()=>{teacher('lockTargets');teacher('endMonsters');teacher('investigate');};
  const reveal=()=>{teacher('stop');teacher('reveal');};
  return {game,host,pin,room,players,send,teacher,student,start,investigate,reveal,advance:(s)=>{time+=s*1000;}};
}
for(let count=3;count<=10;count++)test('Complete ten-night campaign for '+count+' hotels with conflicting and missing preferences',()=>{
  const g=setup(count),{room,teacher,student}=g;g.start();
  for(const [index,c] of CASES.entries()){
    const id=c.caseId,ids=room.players.map(p=>p.id);
    assert.equal(room.index,index);
    if(index%2===0)for(let i=0;i<count-1;i++){
      const rivals=ids.filter(other=>other!==ids[i]);student(i,'targets',{first:rivals[0],second:rivals[1]});
    }
    teacher('lockTargets');const ass=room.active.assignments;
    assert.equal(new Set(Object.values(ass)).size,count);assert.ok(ids.every(id=>ass[id]!==id));
    if(c.batchNumber===2){const prev=room.history[CASES[index-1].caseId].assignments;assert.ok(ids.every(id=>prev[id]!==ass[id]));}
    assert.ok(Object.values(room.active.entries).every(e=>e.offers.length===3 && new Set(e.offers).size===3));
    teacher('endMonsters');teacher('investigate');
    for(let i=0;i<count;i++){
      const read=g.game.readCase(g.pin,g.players[i].token);
      for(const k of ['privateAnswerKey','extraClue','teacherExplanation','modelWriting','evidenceHighlights'])assert.ok(!(k in read));
      assert.equal(read.guestProfiles.length,c.nightNumber===10?4:3);
      student(i,'submit',{keys:c.privateAnswerKey.genuine,writing:'We compared the records.',revision:0});
    }
    g.reveal();
    for(const row of Object.values(room.history[id].rows)){
      assert.equal(row.correct,true);assert.equal(row.ledger.income,300);assert.equal(row.ledger.investigation,100);assert.equal(row.ledger.infiltration,0);
    }
    const first=teacher('bulk',{caseId:id});assert.equal(first.accepted,count);assert.equal(teacher('bulk',{caseId:id}).accepted,0);
    if(index<13){
      if(CASES[index+1].nightNumber===c.nightNumber){assert.throws(()=>teacher('shop'));teacher('arrivals');}
      else if(index%2){teacher('skipShop');}else{teacher('shop');teacher('closeShop');}
      teacher('next');
    }
  }
  assert.throws(()=>teacher('shop'));teacher('end');teacher('finish');
  assert.ok(room.players.every(p=>p.money===500+14*450 && p.correct===14 && p.caught===16));
  assert.equal(Object.keys(room.history).length,14);
  assert.ok(g.game.state(g.pin).teams.every(p=>p.rank===1));
});
test('Exact matching gives optimal preferences; three hotels have both possible cycles',()=>{
  const ids=['a','b','c'], pref={a:['b','c'],b:['c','a'],c:['a','b']};
  const first=matchHotels(ids,pref,{},{},randomInt);
  assert.deepEqual(first,{a:'b',b:'c',c:'a'});
  assert.deepEqual(matchHotels(ids,pref,first,{},randomInt),{a:'c',b:'a',c:'b'});
  assert.deepEqual(matchHotels(ids,{}, {},first,randomInt),{a:'c',b:'a',c:'b'});
});
test('Before the teacher reveals: ownership, scope, shuffled IDs, save revisions and countdown',()=>{
  const g=setup();g.start();
  assert.throws(()=>g.send(g.players[0].token,'host:lockTargets'));
  assert.throws(()=>g.game.review(g.pin,g.players[1].token));
  assert.throws(()=>g.game.readCase(g.pin,g.players[1].token));
  const owner=g.players[0].playerId;
  const peers=g.room.players.filter(p=>p.id!==owner);
  g.student(0,'targets',{first:peers[0].id,second:peers[1].id});
  assert.equal(g.game.state(g.pin,g.players[1].token).self.first,null);
  assert.ok(!JSON.stringify(g.game.state(g.pin).teams).includes('target"'));
  g.teacher('countdown',{seconds:30});g.advance(31);assert.equal(g.game.state(g.pin).phase,'monsters');
  g.teacher('endMonsters');g.teacher('investigate');
  const c=CASES[0];
  g.student(0,'draft',{keys:[c.privateAnswerKey.genuine[0]],writing:'He read his paper.',revision:0});
  assert.throws(()=>g.student(0,'draft',{keys:[],writing:'old',revision:0}));
  g.student(0,'item',{item:'clue'});assert.equal(g.game.state(g.pin,g.players[0].token).self.clue,c.extraClue);
  assert.equal(g.game.state(g.pin,g.players[1].token).self.clue,null);
  g.teacher('lockWriting');assert.throws(()=>g.student(0,'draft',{keys:[],writing:'late',revision:1}));
  g.teacher('countdown',{seconds:30});g.teacher('countdown',{seconds:60});g.advance(31);assert.equal(g.game.state(g.pin).phase,'investigation');
  g.teacher('cancelCountdown');g.teacher('countdown',{seconds:30});g.advance(31);assert.equal(g.game.state(g.pin).phase,'locked');
  assert.equal(g.game.review(g.pin,g.host.hostToken).rows[0].writing,'He read his paper.');
  assert.throws(()=>g.student(0,'draft',{keys:[],writing:'late',revision:1}));
  g.teacher('reveal');assert.equal(g.room.history[c.caseId].rows[owner].ledger.investigation,0);
});
test('Writing overrides, undo, projection/privacy, late review and empty writing',()=>{
  const g=setup(), id=CASES[0].caseId,[a,b,c]=g.room.players;g.start();g.investigate();
  g.student(0,'submit',{keys:CASES[0].privateAnswerKey.genuine,writing:'Our team found a contradiction.',revision:0});
  g.student(1,'submit',{keys:CASES[0].privateAnswerKey.genuine,writing:'  ',revision:0});
  g.student(2,'draft',{keys:[],writing:'My group tried.',revision:0});g.reveal();
  g.teacher('mark',{teamId:a.id,decision:'reject'});assert.equal(g.teacher('bulk').accepted,0);g.teacher('mark',{teamId:a.id,decision:'undo'});
  assert.equal(g.teacher('bulk').accepted,1);assert.equal(a.money,950);
  assert.equal(g.teacher('undoBulk').undone,1);assert.equal(a.money,900);
  g.teacher('project',{teamId:a.id,showName:false,showEvidence:true,showModel:false});
  assert.equal(g.game.state(g.pin).projection.text,'Our team found a contradiction.');assert.equal(g.game.state(g.pin).projection.groupName,null);
  assert.ok(!JSON.stringify(g.game.state(g.pin)).includes('My group tried.'));
  g.teacher('shop');g.student(0,'buy',{item:'shield'});assert.equal(a.money,825);assert.throws(()=>g.student(0,'buy',{item:'clue'}));
  g.teacher('stop');g.teacher('next');
  const old=c.money;g.teacher('mark',{caseId:id,teamId:c.id,decision:'accept'});assert.equal(c.money,old+50);g.teacher('mark',{caseId:id,teamId:c.id,decision:'undo'});assert.equal(c.money,old);
  assert.throws(()=>g.teacher('mark',{caseId:id,teamId:b.id,decision:'accept'}));
  g.teacher('end');assert.equal(Object.keys(g.room.history).length,1);g.teacher('finish');
});
test('Opening and late-ending choices settle exactly the intended batch',()=>{
  for(const [at,settle,completed] of [['targets',false,0],['investigation',false,0],['investigation',true,1],['locked',true,1]]){
    const g=setup();g.start();if(at!=='targets')g.investigate();if(at==='locked')g.teacher('stop');
    if(at==='targets')assert.throws(()=>g.teacher('end',{settle:true}));
    g.teacher('end',{settle});
    assert.equal(Object.keys(g.room.history).length,completed);g.teacher('finish');
  }
});
test('Rescue dog is voluntary, lasts one night, cannot be stolen or combined across two arrivals',()=>{
  const g=setup();g.start();for(let i=0;i<2;i++){g.investigate();g.reveal();g.teacher('skipShop');g.teacher('next');}
  assert.equal(g.room.players[0].rescueNight,3);g.investigate();
  g.student(0,'item',{item:'rescue'});const s=g.game.state(g.pin,g.players[0].token).self;
  assert.ok(CASES[2].privateAnswerKey.genuine.includes(s.dog));assert.equal(s.inventory.length,1);
  g.reveal();g.teacher('arrivals');g.teacher('next');g.investigate();assert.throws(()=>g.student(0,'item',{item:'clue'}));
});
test('Monster effects, blocked specials, automatic attacks and simultaneous transfers',()=>{
  for(const m of ['pillow','pickpocket','goblin','chicken','witch','dragon']){
    for(const shield of [false,true]){
      const g=setup();g.start();g.teacher('lockTargets');
      const [attacker]=g.room.players, target=g.room.players.find(p=>p.id===g.room.active.assignments[attacker.id]);
      const e=g.room.active.entries[attacker.id];e.offers=[m];g.student(0,'monster',{monster:m});
      g.teacher('endMonsters');g.teacher('investigate');
      const ix=g.room.players.indexOf(target);
      if(shield){target.inventory=['shield','clue'];g.student(ix,'item',{item:'shield'});}
      const falseId=g.room.active.entries[target.id].playerGuestId;
      g.student(ix,'draft',{keys:[falseId],writing:'',revision:0});
      g.reveal();const rows=g.room.history[CASES[0].caseId].rows, l=rows[target.id].ledger;
      assert.equal(rows[target.id].admitted,true);assert.equal(rows[attacker.id].ledger.infiltration,100);
      const damage={pillow:100,pickpocket:50,dragon:75}[m]||0;
      assert.equal(target.money,500-(shield?0:damage));assert.equal(attacker.money,600+(shield?0:({pickpocket:50,dragon:25}[m]||0)));
      assert.equal(target.reputation,5-Number(!shield && m==='goblin'));
      assert.equal(target.penaltyNight,!shield && m==='chicken'?2:0);
      assert.equal(attacker.inventory.length,1+Number(!shield && m==='witch'));
      assert.equal(l.income,0);
    }
  }
  const g=setup();g.start();g.teacher('lockTargets');
  const a=g.room.players[0], target=g.room.players.find(p=>p.id===g.room.active.assignments[a.id]);
  g.room.active.entries[a.id].offers=['dragon'];target.money=9;
  g.teacher('endMonsters');g.teacher('investigate');
  g.student(g.room.players.indexOf(target),'draft',{keys:[g.room.active.entries[target.id].playerGuestId],writing:'',revision:0});g.reveal();
  assert.equal(a.money,500);assert.equal(target.money,0);assert.equal(g.room.history[CASES[0].caseId].rows[target.id].automatic,true);
});
test('Eligibility, two-arrival room-rate penalty and tied rankings',()=>{
  const g=setup();g.start();const [a,b]=g.room.players;
  a.inventory=['shield','dog'];b.reputation=1;b.penaltyNight=2;
  assert.deepEqual(eligible(a,b,CASES[0],true),['pillow','pickpocket','dragon']);
  assert.deepEqual(eligible(a,b,CASES[13],false),['pillow','pickpocket','dragon']);
  b.reputation=4;b.penaltyNight=3;
  for(let i=0;i<2;i++){g.investigate();g.reveal();g.teacher('skipShop');g.teacher('next');}
  for(let i=2;i<=3;i++){
    g.investigate();g.student(1,'submit',{keys:CASES[i].privateAnswerKey.genuine,writing:'',revision:0});g.reveal();
    const l=g.room.history[CASES[i].caseId].rows[b.id].ledger;assert.equal(l.rate,i===2?100:125);assert.equal(l.income,2*l.rate);
    assert.equal(b.reputation,5);
    if(i===2){g.teacher('arrivals');g.teacher('next');}
  }
  assert.deepEqual(rankTeams([{money:0,reputation:4,correct:3,successful:1},{money:0,reputation:4,correct:3,successful:1},{money:0,reputation:3,correct:7,successful:3}]).map(r=>r.rank),[1,1,3]);
});
test('A wild impostor causes no sabotage; a used last item cannot be removed',()=>{
  const g=setup();g.start();
  for(let i=0;i<12;i++){
    g.investigate();g.reveal();
    if(CASES[i].nightNumber===CASES[i+1].nightNumber)g.teacher('arrivals');else g.teacher('skipShop');
    g.teacher('next');
  }
  const [attacker]=g.room.players;g.teacher('lockTargets');
  const target=g.room.players.find(p=>p.id===g.room.active.assignments[attacker.id]), e=g.room.active.entries[attacker.id];
  e.offers=['witch'];g.student(0,'monster',{monster:'witch'});g.teacher('endMonsters');g.teacher('investigate');
  const t=g.room.players.indexOf(target),entry=g.room.active.entries[target.id];
  g.student(t,'item',{item:'clue'});
  const wild=CASES[12].privateAnswerKey.impostors.find(id=>id!==entry.playerGuestId);
  g.student(t,'submit',{keys:[wild,CASES[12].privateAnswerKey.genuine[0]],writing:'',revision:0});g.reveal();
  const row=g.room.history[CASES[12].caseId].rows[target.id];assert.ok(!row.admitted && !row.correct);
  assert.equal(row.ledger.income,150);assert.equal(row.ledger.damage,0);assert.equal(attacker.successful,0);
  assert.equal(target.inventory.length,0);assert.equal(attacker.inventory.length,1);
  g.teacher('arrivals');g.teacher('next');g.teacher('lockTargets');
  const next=g.room.players.find(p=>p.id===g.room.active.assignments[attacker.id]);
  next.inventory=['clue'];g.room.active.entries[attacker.id].offers=['witch'];g.student(0,'monster',{monster:'witch'});
  g.teacher('endMonsters');g.teacher('investigate');g.student(g.room.players.indexOf(next),'item',{item:'clue'});
  g.student(g.room.players.indexOf(next),'draft',{keys:[g.room.active.entries[next.id].playerGuestId],writing:'',revision:0});
  g.reveal();assert.equal(next.inventory.length,0);assert.equal(attacker.inventory.length,1);
  assert.equal(g.room.history[CASES[13].caseId].rows[next.id].ledger.effect,'No eligible item could be taken.');
});
test('A retried historic mark after undo stays acknowledged beyond the recent request window',()=>{
  const g=setup();g.start();g.investigate();
  g.student(0,'draft',{keys:[],writing:'An honest attempt.',revision:0});g.reveal();
  const team=g.room.players[0],before=team.money;
  const action={type:'host:mark',requestId:'saved-mark',phase:'reveal',caseId:CASES[0].caseId,teamId:team.id,decision:'accept'};
  g.game.action(g.pin,g.host.hostToken,action);g.teacher('mark',{teamId:team.id,decision:'undo'});assert.equal(team.money,before);
  for(let i=0;i<45;i++)g.teacher('standings');g.game.action(g.pin,g.host.hostToken,action);assert.equal(team.money,before);
});
