import assert from 'node:assert/strict';
import test from 'node:test';
import { validatedCache } from '../utils/cache.ts';
import { arrayOf, notice } from '../utils/validation/responses.ts';
function memory() {
  const values = new Map();
  return { values, storage: {
    getItem:async key=>values.get(key)??null, setItem:async(key,value)=>{values.set(key,value);},
    removeItem:async key=>{values.delete(key);},getAllKeys:async()=>[...values.keys()],
    multiRemove:async keys=>{keys.forEach(key=>values.delete(key));}
  } };
}
test('corrupt JSON and structurally invalid cached records are removed instead of cast to a requested type',async()=>{
  const {values,storage}=memory(), cache=validatedCache(storage,'school:parent:');
  for(const raw of ['{','null','[{"id":"notice","isRead":"yes"}]']) {
    values.set('school:parent:inbox',raw);
    assert.equal(await cache.get('inbox',arrayOf(notice)),null);
    assert.equal(values.has('school:parent:inbox'),false);
  }
});
test('validated offline data remains scoped by institution and user during reads and cleanup',async()=>{
  const {values,storage}=memory(), first=validatedCache(storage,'one:parent:'), second=validatedCache(storage,'two:parent:');
  await first.put('inbox',[{id:'notice',isRead:false}]);await second.put('inbox',[{id:'other',isRead:true}]);
  assert.equal((await first.get('inbox',arrayOf(notice)))[0].id,'notice');
  await first.clear();
  assert.equal(values.has('one:parent:inbox'),false);
  assert.equal((await second.get('inbox',arrayOf(notice)))[0].id,'other');
});

test('expiration invalidates every old cache handle and prevents late writes from recreating data', async () => {
  const {values,storage}=memory(), screen=validatedCache(storage,'school:parent:'), expiration=validatedCache(storage,'school:parent:');
  await screen.put('inbox',[{id:'private-notice',isRead:false}]);
  const clearing=expiration.clear();
  await screen.put('late',[{id:'late-private-notice',isRead:false}]);
  await clearing;
  assert.equal(values.size,0);
  assert.equal(await screen.get('inbox',arrayOf(notice)),null);
  const renewed=validatedCache(storage,'school:parent:');
  await renewed.put('inbox',[{id:'new-notice',isRead:true}]);
  assert.equal((await renewed.get('inbox',arrayOf(notice)))[0].id,'new-notice');
});

test('offline services preserve translated notice and history fields across cache reads', async () => {
  const { notificationService } = await import('../services/inbox.service.ts');
  const { ApiError } = await import('../services/api.service.ts');
  const {storage,values}=memory();
  const cache=validatedCache(storage,'institution:parent:');
  let online=true;
  const fail=()=>{throw new ApiError(0,'Offline');};
  const remote={inbox:async()=>online?[{id:'notice',isRead:false,notificationType:'general',title:'Notice'}]:fail(),
    history:async()=>online?{content:[{id:'history',title:'Notice',status:'SENT',channel:'web'}],number:0,totalPages:1,totalElements:1}:fail()};
  const service=notificationService(remote,cache);
  await service.inbox(0);await service.history(0);online=false;
  assert.equal((await service.inbox(0)).items[0].notificationType,'general');
  assert.equal((await service.history(0)).content[0].title,'Notice');
  values.set('institution:parent:history.0',JSON.stringify({content:[{id:'legacy','titulo':'Anterior','estado':'SENT'}],number:0,totalPages:1,totalElements:1}));
  assert.equal((await service.history(0)).content[0].title,'Anterior');
});
