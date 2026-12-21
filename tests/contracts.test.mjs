import assert from 'node:assert/strict';
import test from 'node:test';
import { Api, ApiError, sessionFrom } from '../services/api.service.ts';
import { client } from '../services/index.ts';
import * as decode from '../utils/validation/responses.ts';
import { InvalidData } from '../utils/validation/values.ts';

const session = () => sessionFrom({ accessToken: `fixture.${Buffer.from(JSON.stringify({sub:'guardian',exp:2000000000})).toString('base64url')}.fixture`, refreshToken:'refresh-fixture' });

test('an HTTP success with malformed nested data is rejected before the screen can consume it', async () => {
  const api = new Api('https://qa.example.test/api', async () => {}, () => {}, async () =>
    new Response(JSON.stringify({ success: true, data: { institution:{id:'school',name:'School'}, participants:[{id:'parent',fullName:'Parent',role:'PARENT',children:'invalid'}] } })));
  await api.setSession(session());
  await assert.rejects(client(api,'guardian').profile(), error => error instanceof ApiError && error.status === 500);
});

test('valid nested context and nullable optional fields retain the mobile contract', () => {
  const result = decode.profile({ institution:{id:'school',name:'School'}, participants:[{
    id:'parent', fullName:'Parent',role:'PARENT',gender:null,children:[{id:'child',fullName:'Child',academic:{status:'AVAILABLE',gradeName:'First',sectionName:'A',academicYearName:'2026'}}]
  }] });
  assert.equal(result.participants[0].children[0].academic.sectionName,'A');
  assert.equal(result.participants[0].gender,undefined);
});

test('list, pagination, counts and boolean contracts reject malformed values', () => {
  for (const bad of [null, {}, [{id:'notice',isRead:'false'}], [null]]) assert.throws(()=>decode.arrayOf(decode.notice)(bad),InvalidData);
  assert.throws(()=>decode.counts({total:1,unread:-1,read:0}),InvalidData);
  assert.throws(()=>decode.pageOf(decode.history)({content:[],number:'0',totalPages:0,totalElements:0}),InvalidData);
  assert.throws(()=>decode.attendance({studentId:'child',studentName:'Child',total:0,present:0,absent:0,late:NaN,justified:0}),InvalidData);
  assert.deepEqual(decode.pageOf(decode.history)({content:[],number:0,totalPages:0,totalElements:0}),{content:[],number:0,totalPages:0,totalElements:0});
});

test('commands intentionally discard successful acknowledgment payloads', async () => {
  const api = new Api('https://qa.example.test/api', async()=>{},()=>{},async()=>new Response(JSON.stringify({success:true,data:{status:'confirmed'}})));
  await api.setSession(session());
  assert.equal(await client(api,'guardian').acknowledge('notice','Received'),undefined);
});

test('unknown optional JWT claim types do not masquerade as valid session identity', () => {
  const bad = {accessToken:`fixture.${Buffer.from(JSON.stringify({sub:'parent',exp:2000000000,tenant_id:{id:'school'}})).toString('base64url')}.fixture`,refreshToken:'refresh'};
  assert.throws(()=>sessionFrom(bad),ApiError);
});

test('Spanish wire responses become English models without changing external contracts', () => {
  const absence = decode.absence({attendanceId: 7, 'studentNombre':'Ana', 'fecha':'2026-11-24', 'justificableHasta':'2026-11-27'});
  assert.deepEqual(absence, {attendanceId:7,studentName:'Ana',date:'2026-11-24',justifiableUntil:'2026-11-27'});
  const request = decode.justification({id:'request','studentNombre':'Ana','fechaFalta':'2026-11-24','estado':'PENDIENTE','nota':'Medical appointment','fotoUrl':'https://example.test/file','motivoRechazo':null});
  assert.deepEqual(request,{id:'request',studentName:'Ana',absenceDate:'2026-11-24',status:'PENDIENTE',note:'Medical appointment',evidenceUrl:'https://example.test/file',rejectionReason:undefined});
  const wire = {id:'history','titulo':'Aviso','cuerpo':'Contenido','tipo':'general','estado':'SENT','canal':'web',sentAt:'2026-11-24T12:00:00Z'};
  const history = decode.history(wire);
  assert.deepEqual(history,{id:'history',title:'Aviso',body:'Contenido',notificationType:'general',status:'SENT',channel:'web',sentAt:wire.sentAt});
  assert.deepEqual(decode.cachedHistory(history),history);
  assert.deepEqual(decode.cachedHistory(wire),history);
  const notice=decode.notice({id:'notice',isRead:false,'tipo':'general'});
  assert.equal(notice.notificationType,'general');
  assert.deepEqual(decode.cachedNotice(notice),notice);
  assert.equal(decode.cachedNotice({id:'notice',isRead:false,'tipo':'general'}).notificationType,'general');
  assert.throws(()=>decode.absence({attendanceId:7,'fecha':23}),InvalidData);
});

test('justification commands retain the backend wire keys', async () => {
  const calls=[];
  const api=new Api('https://qa.example.test/api',async()=>{},()=>{},async(url,options)=>{
    calls.push(JSON.parse(options.body));
    return new Response(JSON.stringify({success:true,data:{id:'request','fechaFalta':'2026-11-24','estado':'PENDIENTE','nota':'Note'}}));
  });
  await api.setSession(session());
  const remote=client(api,'guardian');
  await remote.justify(7,'Note','https://example.test/file');
  await remote.decideRequest('request',false,'Reason');
  assert.deepEqual(calls,[{attendanceId:7,'nota':'Note','fotoUrl':'https://example.test/file'},{'motivo':'Reason'}]);
});
