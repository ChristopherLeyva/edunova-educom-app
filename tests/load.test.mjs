import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { create, act } from 'react-test-renderer';
import { useLoad } from '../hooks/use-load.ts';
import { ApiError } from '../services/api.service.ts';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const pending=()=>{let resolve;const promise=new Promise(next=>{resolve=next;});return {promise,resolve};};

test('load state distinguishes offline from server errors and recovers through retry without losing saved data',async()=>{
  let state, mode='ok', renderer;
  const load=async()=>{if(mode==='offline')throw new ApiError(0,'Sin conexión');if(mode==='server')throw new ApiError(503,'Servicio no disponible');return ['item'];};
  function Probe(){state=useLoad(load,[]);return null;}
  await act(async()=>{renderer=create(React.createElement(Probe));});
  assert.deepEqual(state.data,['item']);assert.equal(state.busy,false);
  mode='offline';await act(async()=>{await state.refresh();});
  assert.equal(state.offline,true);assert.deepEqual(state.data,['item']);
  mode='server';await act(async()=>{await state.refresh();});
  assert.equal(state.offline,false);assert.match(state.error,/Servicio/);
  mode='ok';await act(async()=>{await state.refresh();});
  assert.equal(state.error,undefined);assert.equal(state.offline,false);
  await act(async()=>renderer.unmount());
});

test('a previous resource response cannot overwrite data after the resource identity changes',async()=>{
  let state, renderer;const old=pending();
  function Probe({id}){state=useLoad(()=>id==='old'?old.promise:Promise.resolve(['new']),[id]);return null;}
  await act(async()=>{renderer=create(React.createElement(Probe,{id:'old'}));});
  assert.equal(state.busy,true);
  await act(async()=>{renderer.update(React.createElement(Probe,{id:'new'}));});
  await act(async()=>{old.resolve(['old']);});
  assert.deepEqual(state.data,['new']);
  await act(async()=>renderer.unmount());
});
