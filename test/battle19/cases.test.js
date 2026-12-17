import test from 'node:test';
import assert from 'node:assert/strict';
import {CASES} from '../../app/battle19/cases.js';

test('the published reading campaign contains all 14 public cases and 44 distinct travellers', () => {
  assert.deepEqual(CASES.map(c => [c.nightNumber,c.batchNumber]), [[1,1],[2,1],[3,1],[3,2],[4,1],[5,1],[5,2],[6,1],[7,1],[8,1],[8,2],[9,1],[10,1],[10,2]]);
  assert.equal(new Set(CASES.map(c => c.caseId)).size,14);
  const guests=CASES.flatMap(c=>c.guestProfiles);
  assert.equal(new Set(guests.map(g=>g.id)).size,44);
  assert.equal(new Set(guests.map(g=>g.portrait)).size,44);
  for (const investigation of CASES) {
    assert.equal(investigation.guestProfiles.length, investigation.nightNumber===10?4:3);
    assert.ok(investigation.publicDocuments.every(d=>d.title && d.text.length>50));
    assert.ok(Object.keys(investigation.vocabularySupport).length>=3);
    for (const guest of investigation.guestProfiles) {
      assert.match(guest.portrait,/^\/hotel\/art\/guest-\d\d\.webp$/);
      assert.ok(investigation.guestStatements[guest.id]?.length>=40);
    }
  }
});
