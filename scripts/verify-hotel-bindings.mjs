import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {solutions} from '../test/battle19/fixtures.js';

const require=createRequire(import.meta.url);
const wrangler=createRequire(require.resolve('wrangler/package.json'));
const {build}=wrangler('esbuild');
const {Miniflare}=wrangler('miniflare');
const bundle=await build({stdin:{
  contents:`import {handleHotelRequest} from './app/battle19/http.js';
    export default {fetch(request,env){
      return handleHotelRequest(request,env.DB,{curriculumParts:[env.HOTEL_READING_1,env.HOTEL_READING_2,env.HOTEL_READING_3,env.HOTEL_READING_4]});
    }};`,
  resolveDir:fileURLToPath(new URL('../',import.meta.url))
},platform:'browser',format:'esm',external:['node:*'],bundle:true,write:false});
const bindings=Object.fromEntries([0,4,8,12].map((i,n)=>['HOTEL_READING_'+(n+1),JSON.stringify(solutions.slice(i,i+4))]));
const config={modules:true,script:bundle.outputFiles[0].text,compatibilityDate:'2026-05-15',compatibilityFlags:['nodejs_compat'],
  d1Databases:['DB'],bindings,host:'127.0.0.1',port:0,cf:false};
const mf=new Miniflare(config);
try{
 await mf.ready;
 const base='http://local.test/api/hotel';
 assert.equal((await mf.dispatchFetch(base+'/health')).status,200);
 const response=await mf.dispatchFetch(base+'/rooms',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
 assert.equal(response.status,201);
 const {pin,hostToken}=await response.json();
 const view=await (await mf.dispatchFetch(base+'/rooms/'+pin+'/state',{headers:{Authorization:'Bearer '+hostToken}})).json();
 assert.equal(view.phase,'lobby');
 const db=await mf.getD1Database('DB');
 assert.equal(await db.prepare("SELECT name FROM sqlite_master WHERE name='midnighthotel_curriculum'").first(),null);
 await mf.setOptions({...config,bindings:{...bindings,HOTEL_READING_4:''}});
 assert.equal((await mf.dispatchFetch(base+'/health')).status,503);
 console.log('Workerd verified four secret bindings, actual D1 room creation and fail-closed partial configuration.');
}finally{await mf.dispose();}
