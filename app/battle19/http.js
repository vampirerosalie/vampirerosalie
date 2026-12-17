import {GameError} from '../rooms/error.js';
import {createRoomHandler} from '../rooms/http.js';
import {createRoomPersistence} from '../rooms/persistence.js';
import {d1QuotaResponse} from '../d1-quota.js';
import {HotelGame} from './game.js';
import {loadCatalog} from './catalog.js';

const services=new WeakMap();
function serviceFor(db,parts=[]) {
  const cached=services.get(db);
  if(!cached || cached.parts.length!==parts.length || !parts.every((part,i)=>part===cached.parts[i])){
    const prepare=loadCatalog(db,parts).then(cases=>{
      class HotelRoom extends HotelGame {
        constructor(options){ super({...options,cases}); }
      }
      const {RoomStore}=createRoomPersistence('midnighthotel',HotelRoom);
      return {RoomStore,shared:createRoomHandler({namespace:'hotel',battle:19,Store:RoomStore,joinPath:'/hotel/index.html'})};
    }).catch(error=>{if(services.get(db)?.prepare===prepare)services.delete(db);throw error;});
    services.set(db,{prepare,parts:[...parts]});
  }
  return services.get(db).prepare;
}
export async function handleHotelRequest(request,db,options={}){
  const url=new URL(request.url),m=url.pathname.match(/^\/api\/hotel\/rooms\/(\d{5})\/case$/);
  const response=(data,status)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
  try{
    if(!db)throw new GameError('The room database is unavailable.','DATABASE_UNAVAILABLE',503);
    const {RoomStore,shared}=await serviceFor(db,options.curriculumParts);
    if(!m)return shared(request,db,options);
    if(request.method!=='GET')throw new GameError('Use GET.','METHOD_NOT_ALLOWED',405);
    const key=request.headers.get('authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    if(!key)throw new GameError('Join the room first.','UNAUTHORIZED',401);
    const {game}=await new RoomStore(db,options).load(m[1]);
    return response(game.readCase(m[1],key,url.searchParams.get('caseId')),200);
  }catch(error){
    if(error instanceof GameError)return response({error:error.message,code:error.code},error.status);
    const quota=d1QuotaResponse(error);if(quota)return quota;
    console.error('Hotel case request failed',error.name);return response({error:'The case could not be loaded. Retry shortly.'},503);
  }
}
