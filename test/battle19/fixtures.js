import {readFileSync} from 'node:fs';
import {CASES as publicCases} from '../../app/battle19/cases.js';
import {joinCatalog} from '../../app/battle19/catalog.js';

// Public test data describes an invented game key, independent of every reading solution.
// The owner can additionally exercise the same campaign suite with the private curriculum.
export const solutions=process.env.HOTEL_QA_KEY_FILE ?
  JSON.parse(readFileSync(process.env.HOTEL_QA_KEY_FILE,'utf8')) :
  publicCases.map(c=>{
    const ids=c.guestProfiles.map(p=>p.id).sort();
    return {caseId:c.caseId,privateAnswerKey:{genuine:ids.slice(0,2),impostors:ids.slice(2)},
      teacherExplanation:'Test explanation.',modelWriting:'Test model.',simpleAcceptableWriting:'Test short response.',
      extraClue:'Test clue.',evidenceHighlights:['Test evidence']};
  });
export const CASES=joinCatalog(publicCases,solutions);
