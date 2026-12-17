// Produce a private deployment file beside an owner-supplied answer bank.
import {readFile,writeFile,realpath} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {CASES} from '../app/battle19/cases.js';
import {joinCatalog} from '../app/battle19/catalog.js';

if(process.argv.length!==3)throw new Error('Pass the private curriculum JSON file path.');
const input=await realpath(process.argv[2]),root=await realpath(fileURLToPath(new URL('../',import.meta.url)));
const relative=path.relative(root,input);
if (!relative.startsWith('..'+path.sep) && !path.isAbsolute(relative))throw new Error('Keep the answer bank outside the public repository.');
const solutions=JSON.parse(await readFile(input,'utf8'));
joinCatalog(CASES,solutions);
const schema=await readFile(new URL('../drizzle/0006_midnight_hotel_curriculum.sql',import.meta.url),'utf8');
const escape=s=>"'"+s.replaceAll("'","''")+"'";
const values=solutions.map(({caseId,...privateFields})=>'('+escape(caseId)+','+escape(JSON.stringify(privateFields))+')');
const output=path.join(path.dirname(input),'seed-hotel.sql');
await writeFile(output,schema+'\nINSERT INTO midnighthotel_curriculum(case_id,solution_json) VALUES\n'+values.join(',\n')+
  '\nON CONFLICT(case_id) DO UPDATE SET solution_json=excluded.solution_json;\n');
const cuts=[[0,4],[4,8],[8,11],[11,14]];
const bindings=Object.fromEntries(cuts.map(([first,end],index)=>{
  const value=JSON.stringify(solutions.slice(first,end));
  if(Buffer.byteLength(value)>4096)throw new Error('A hotel curriculum binding exceeds the supported size.');
  return ['HOTEL_READING_'+(index+1),value];
}));
await writeFile(path.join(path.dirname(input),'hotel-worker-secrets.json'),JSON.stringify(bindings));
console.log('Prepared '+solutions.length+' private lessons for local D1 and Worker Secrets beside the supplied owner file.');
