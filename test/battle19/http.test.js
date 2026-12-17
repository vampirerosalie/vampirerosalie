import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {TestD1} from '../battle7/d1-helper.js';
import {handleHotelRequest} from '../../app/battle19/http.js';
import {CASES,solutions} from './fixtures.js';

test('Independent HTTP requests against shared SQLite: host, QR, ten phones, reconnect and identical concurrent rewards',async()=>{
  const db=new TestD1(), origin='https://classroom.test';
  const call=async(path,body,token)=>{
    const r=await handleHotelRequest(new Request(origin+'/api/hotel/rooms'+path,{method:body?'POST':'GET',
      headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined}),db,{sleep:async()=>{}});
    const data=r.headers.get('content-type').includes('svg')?await r.text():await r.json();return {status:r.status,data};
  };
  const unavailable=await call('',{});assert.equal(unavailable.status,503);
  db.sqlite.exec('CREATE TABLE midnighthotel_curriculum(case_id TEXT PRIMARY KEY, solution_json TEXT NOT NULL)');
  const insert=db.sqlite.prepare('INSERT INTO midnighthotel_curriculum VALUES(?,?)');
  for(const {caseId,...secret} of solutions)insert.run(caseId,JSON.stringify(secret));
  const host=await call('',{});assert.equal(host.status,201);
  const {pin,hostToken}=host.data,base='/'+pin,keys=Array.from({length:10},randomUUID);
  const guests=await Promise.all(keys.map((joinKey,n)=>call(base+'/join',{joinKey,name:'Film '+n})));
  assert.ok(guests.every(r=>r.status===200));assert.equal(new Set(guests.map(r=>r.data.playerId)).size,10);
  assert.equal((await call(base+'/join',{joinKey:randomUUID(),name:'Extra'})).status,409);
  assert.deepEqual((await call(base+'/join',{joinKey:keys[0],name:'Film 0'})).data,guests[0].data);
  const state=async(token)=>(await call(base+'/state',null,token)).data;
  const h=async(verb)=>{
    const s=await state(hostToken);const r=await call(base+'/action',{type:'host:'+verb,phase:s.phase,caseId:s.caseId,requestId:randomUUID()},hostToken);
    assert.equal(r.status,200,JSON.stringify(r.data));return r.data;
  };
  const qr=await call(base+'/qr.svg');assert.equal(qr.status,200);assert.match(qr.data,/<svg/);
  assert.equal((await state()).joinUrl,origin+'/hotel/index.html?join='+pin);
  const token=guests[0].data.token;
  assert.equal((await call(base+'/review',null,token)).status,403);
  assert.equal((await call(base+'/action',{type:'host:start',phase:'lobby',caseId:null,requestId:'h'},token)).status,403);
  await h('start');await h('next');await h('lockTargets');await h('endMonsters');await h('investigate');
  const c=CASES[0],caseData=await call(base+'/case',null,token);
  assert.equal(caseData.status,200);assert.equal((await call(base+'/case',null,null)).status,401);
  assert.equal((await call(base+'/case?caseId='+CASES[1].caseId,null,token)).status,409);
  assert.ok(!JSON.stringify(caseData.data).includes(c.modelWriting));
  const submissions=await Promise.all(guests.map(({data},ix)=>call(base+'/action',{requestId:randomUUID(),type:'student:submit',
    phase:'investigation',caseId:c.caseId,keys:c.privateAnswerKey.genuine,writing:'Our observations agree. '+ix,revision:0},data.token)));
  assert.ok(submissions.every(r=>r.status===200));
  const reconnected=await state(token);assert.equal(reconnected.self.writing,'Our observations agree. 0');
  assert.equal((await state(guests[1].data.token)).self.writing,'Our observations agree. 1');
  await h('stop');
  const reveal={type:'host:reveal',phase:'locked',caseId:c.caseId,requestId:'once'};
  const revealRequests=await Promise.all(Array.from({length:8},()=>call(base+'/action',reveal,hostToken)));
  assert.ok(revealRequests.every(r=>r.status===200 && r.data.state.teams.every(p=>p.money===900)));
  const mark={type:'host:bulk',phase:'reveal',caseId:c.caseId,requestId:'reward-once'};
  const approvals=await Promise.all(Array.from({length:8},()=>call(base+'/action',mark,hostToken)));
  assert.ok(approvals.every(r=>r.status===200 && r.data.state.teams.every(p=>p.money===950)));
  const review=await call(base+'/review?questionId='+c.caseId,null,hostToken);
  assert.equal(review.data.rows.length,10);assert.ok(review.data.rows.every(row=>row.ledger.writing===50));
  const before=db.sqlite.prepare('SELECT version FROM midnighthotel_rooms WHERE pin=?').get(pin).version;
  await Promise.all(guests.map(g=>state(g.data.token)));
  assert.equal(db.sqlite.prepare('SELECT version FROM midnighthotel_rooms WHERE pin=?').get(pin).version,before);
  db.sqlite.close();
});
