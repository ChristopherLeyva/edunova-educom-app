import assert from 'node:assert/strict';
import test from 'node:test';
import { Api, sessionFrom } from '../services/api.service.ts';
import { finishSessionCleanup } from '../services/session-cleanup.service.ts';
import { landingRoute, resourceId } from '../utils/routes.ts';
const oldSession=()=>sessionFrom({accessToken:`fixture.${Buffer.from(JSON.stringify({sub:'parent',exp:2000000000,session_id:'session',tenant_id:'school'})).toString('base64url')}.fixture`,refreshToken:'refresh-fixture'});
const deferred=()=>{let resolve;const promise=new Promise(next=>{resolve=next;});return {promise,resolve};};
test('refresh expiration awaits credential and cache cleanup before notifying access', async()=>{
  const cache=deferred(), stages=[];let expired;
  const api=new Api('https://qa.example.test/api',async()=>{},async(session,credentials)=>{
    expired=session;stages.push('cleaning');await finishSessionCleanup(credentials,()=>cache.promise);stages.push('access');
  },async()=>new Response('{}',{status:401}));
  await api.setSession(oldSession());
  const refreshing=api.refresh();
  const rejected=assert.rejects(refreshing,{status:401});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(api.session,null);assert.deepEqual(stages,['cleaning']);assert.equal(expired.identity.sub,'parent');
  cache.resolve();await rejected;assert.deepEqual(stages,['cleaning','access']);
});
test('cache cleanup failure cannot be represented as completed session cleanup',async()=>{
  await assert.rejects(finishSessionCleanup(Promise.resolve(),async()=>{throw new Error('disk unavailable');}),/limpiar/);
  let cleaned=false;
  await assert.rejects(finishSessionCleanup(Promise.reject(new Error('keychain unavailable')),async()=>{cleaned=true;}),/limpiar/);
  assert.equal(cleaned,true);
});
test('locked, missing and cleaning sessions land outside private tabs and malformed IDs are rejected',()=>{
  assert.equal(landingRoute('pin'),'/pin');assert.equal(landingRoute('cleaning'),'/session-cleanup');
  assert.equal(landingRoute('access'),'/login');assert.equal(landingRoute('access',true),'/register');
  assert.equal(landingRoute('ready'),'/(tabs)');
  for(const bad of [undefined,[],['id'],'../account','00000000-0000-0000-0000-000000000000'])assert.equal(resourceId(bad),undefined);
});
