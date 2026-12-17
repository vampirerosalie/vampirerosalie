import {CASES} from './cases.js';
import {GameError} from '../rooms/error.js';

const fields=['privateAnswerKey','teacherExplanation','modelWriting','simpleAcceptableWriting','extraClue','evidenceHighlights'];

export function joinCatalog(publicCases, solutions) {
  if (publicCases.length!==solutions.length) throw new Error('Incomplete hotel curriculum.');
  const privateById=new Map(solutions.map(solution=>[solution.caseId,solution]));
  return publicCases.map(lesson=>{
    const solution=privateById.get(lesson.caseId);
    if(!solution || fields.some(field=>!solution[field])) throw new Error('Incomplete case material.');
    const {genuine,impostors}=solution.privateAnswerKey;
    const guests=[...genuine,...impostors];
    if(genuine.length!==2 || guests.length!==lesson.guestProfiles.length || new Set(guests).size!==guests.length ||
      !lesson.guestProfiles.every(p=>guests.includes(p.id)) || !Array.isArray(solution.evidenceHighlights)) {
      throw new Error('Mismatched case key.');
    }
    return {...lesson,...Object.fromEntries(fields.map(field=>[field,solution[field]]))};
  });
}

export async function loadCatalog(db,parts) {
  try{
    if(parts?.some(part=>part!==undefined && part!==null)){
      if(parts.length!==4 || !Array.from(parts).every(part=>typeof part==='string' && part.trim()))throw new Error('Incomplete bindings.');
      const chunks=parts.map(part=>JSON.parse(part));
      if(chunks.some(chunk=>!Array.isArray(chunk)))throw new Error('Invalid curriculum binding.');
      return joinCatalog(CASES,chunks.flat());
    }
    const {results}=await db.prepare('SELECT case_id, solution_json FROM midnighthotel_curriculum').all();
    return joinCatalog(CASES,results.map(row=>({...JSON.parse(row.solution_json),caseId:row.case_id})));
  }catch{
    throw new GameError('Hotel reading materials are temporarily unavailable. Please contact the teacher.','CURRICULUM_UNAVAILABLE',503);
  }
}
