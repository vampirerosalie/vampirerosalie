import test from 'node:test';
import assert from 'node:assert/strict';
import {TestD1} from '../battle7/d1-helper.js';
import {handleHotelRequest} from '../../app/battle19/http.js';
import {solutions} from './fixtures.js';

test('Four secret bindings supply the complete private curriculum without a curriculum table, and partial/invalid replacements fail closed',async()=>{
  const db=new TestD1(), parts=[0,4,8,12].map(start=>JSON.stringify(solutions.slice(start,start+4)));
  const health=curriculumParts=>handleHotelRequest(new Request('https://school.test/api/hotel/health'),db,{curriculumParts});
  assert.equal((await health(parts)).status,200);
  const room=await handleHotelRequest(new Request('https://school.test/api/hotel/rooms',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}),db,{curriculumParts:parts});
  assert.equal(room.status,201);
  assert.ok(db.sqlite.prepare("SELECT name FROM sqlite_master WHERE name='midnighthotel_rooms'").get());
  assert.equal(db.sqlite.prepare("SELECT name FROM sqlite_master WHERE name='midnighthotel_curriculum'").get(),undefined);
  for(const bad of [[parts[0],undefined,undefined,undefined], [...parts.slice(0,3),'bad'],parts.slice(0,3),['[]','[]','[]','[]'],['','','','']]){
    const result=await health(bad);assert.equal(result.status,503);assert.equal((await result.json()).code,'CURRICULUM_UNAVAILABLE');
  }
  assert.equal((await health(parts)).status,200);
  assert.equal((await health([undefined,undefined,undefined,undefined])).status,503);
  db.sqlite.close();
});
