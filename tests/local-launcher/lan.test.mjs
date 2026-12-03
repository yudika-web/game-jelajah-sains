import { randomBytes, randomUUID } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLANCollection, LAN_API } from '../../scripts/local/lan-server.mjs';
import { lanAddresses } from '../../scripts/local/launch.mjs';
import { createStaticServer } from '../../scripts/local/static-server.mjs';

const oneItem={prompt:'Soal',options:['A','B','C'],answer:1,focus:'Dasar IPA'};
const mission='M09-E2';
const catalog={version:1,items:{M09:{},[mission]:{title:'Pernapasan',concept:oneItem,data:oneItem,
  problem:{...oneItem,kind:'order',answer:[1,2,0]}}}};
const token=()=>randomBytes(32).toString('hex');
const root=LAN_API+'/teacher/sessions';
const blocked=new Set(['403','404']);

async function fixture(t) {
  const folder=await mkdtemp(path.join(tmpdir(),'jelajah-kelas-lan-'));
  const publicRoot=path.join(folder,'dist'), dataRoot=path.join(folder,'guru');
  await mkdir(publicRoot);
  await Promise.all([
    writeFile(path.join(publicRoot,'index.html'),'Jelajah'),
    writeFile(path.join(publicRoot,'character.html'),'Galeri'),
    writeFile(path.join(publicRoot,'.lan-catalog.json'),JSON.stringify(catalog)),
  ]);
  const servers=new Set();
  t.after(async()=>{
    for (const server of servers) await server.stop();
    await rm(folder,{recursive:true,force:true});
  });
  async function start(storage=dataRoot,port=0) {
    const collection=createLANCollection({publicRoot,dataRoot:storage,addresses:lanAddresses});
    assert.ok(collection.teacherKey);
    const {server}=await createStaticServer({root:publicRoot,appRoot:folder,api:{prefix:LAN_API,handle:collection.handle}});
    server.once('close',collection.close);
    await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'0.0.0.0',resolve);});
    const bound=server.address().port;
    async function request(endpoint,{key,body,headers={},host='127.0.0.1',localAddress}={}) {
      const method=body===undefined?'GET':'POST';
      return new Promise((resolve,reject)=>{
        const req=http.request({host,port:bound,path:endpoint,localAddress,method,headers:{
          ...(key?{Authorization:'Bearer '+key}:{}),...(body===undefined?{}:{'Content-Type':'application/json'}),...headers,
        }},res=>{
          let response='';
          res.setEncoding('utf8').on('data',part=>{response+=part;});
          res.on('end',()=>resolve({status:res.statusCode,body:res.headers['content-type']?.includes('/json')?JSON.parse(response):response}));
        });
        req.on('error',reject).end(body===undefined?undefined:JSON.stringify(body));
      });
    }
    const harness={ key:collection.teacherKey,port:bound,request,
      async stop() {
        await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});
        servers.delete(harness);
      },
    };
    servers.add(harness);
    return harness;
  }
  return {folder,publicRoot,dataRoot,start};
}
const newSession=async s=>(await s.request(root,{key:s.key,body:{grade:'VIII',target:mission}})).body.session;
const join=(s,invite,code,key)=>s.request(LAN_API+'/join',{body:{invite,code,token:key}});
const send=(s,session,key,body)=>s.request(`${LAN_API}/sessions/${session.id}/attempts`,{key,body});
const confirm=(s,session,key,id)=>s.request(`${LAN_API}/sessions/${session.id}/receipts/${id}`,{key});
const attempt=()=>({id:randomUUID(),number:1,mission,bankVersion:1,submittedAt:new Date().toISOString(),
  response:{concept:1,data:0,problem:[1,2,0],reason:'=hasil, "dicatat"\nBaris kedua.',reflection:'Bandingkan dua kondisi.',hints:['data']},
  evidence:['6 siklus/15 detik · 24 napas/menit (model).'],
});

test('LAN receipts are atomic, idempotent, scoped to a participant and recover from a closed database copy',async t=>{
  const f=await fixture(t), s=await f.start(), room=await newSession(s), room2=await newSession(s);
  const a=token(), b=token();
  assert.equal((await join(s,room.invite,'GRUP-A',a)).status,200);
  assert.equal((await join(s,room.invite,'GRUP-A',a)).status,200);
  assert.equal((await join(s,room.invite,'GRUP-A',b)).status,409);
  assert.equal((await join(s,room.invite,'GRUP-B',b)).status,200);
  assert.equal((await join(s,room2.invite,'GRUP-A',a)).status,200);
  const first=attempt(), second=attempt();
  const duplicate=await Promise.all([send(s,room,a,first),send(s,room,a,first)]);
  assert.deepEqual(duplicate.map(response=>response.status).sort(),[200,201]);
  const receipt=duplicate[0].body.receipt;
  assert.deepEqual(duplicate[1].body.receipt,receipt);
  assert.deepEqual((await confirm(s,room,a,first.id)).body.receipt,receipt);
  assert.equal((await confirm(s,room,b,first.id)).status,404);
  assert.equal((await send(s,room,b,first)).status,409);
  assert.equal((await send(s,room,a,{...first,evidence:['Diganti']})).status,409);
  assert.equal((await send(s,room2,a,first)).status,201); // Same attempt ID, different session.
  assert.equal((await send(s,room,b,second)).status,201);

  const detail=root+'/'+room.id, review=detail+'/reviews/'+first.id;
  const teacher=await s.request(detail,{key:s.key});
  assert.equal(teacher.status,200);
  assert.deepEqual(teacher.body.results.map(row=>row.code),['GRUP-A','GRUP-B']);
  assert.deepEqual(teacher.body.results[0].attempt.levels,{concept:3,data:0,problem:3});
  assert.ok(!JSON.stringify(teacher.body).includes(a));
  assert.equal(teacher.body.results[0].attempt.review,null);
  const reviewed=await s.request(review,{key:s.key,body:{level:2,note:'Bukti, alasan.\nPerjelas model.',previousAt:null}});
  assert.equal(reviewed.status,200);
  assert.equal((await s.request(review,{key:s.key,body:{level:3,note:'',previousAt:null}})).status,409);

  await s.stop();
  const backup=path.join(f.folder,'pemulihan');
  await cp(f.dataRoot,backup,{recursive:true});
  const recovered=await f.start(backup,s.port);
  assert.notEqual(recovered.key,s.key);
  assert.equal((await recovered.request(detail,{key:s.key})).status,403);
  assert.deepEqual((await confirm(recovered,room,a,first.id)).body.receipt,receipt);
  assert.equal((await send(recovered,room,a,first)).status,200);
  const restored=(await recovered.request(detail,{key:recovered.key})).body.results;
  assert.deepEqual(restored[0].attempt.review,reviewed.body.result.attempt.review);
  assert.equal(restored.length,2);
  const data=await readFile(path.join(backup,'kelas.sqlite3'));
  assert.equal(data.subarray(0,15).toString(),'SQLite format 3');
  assert.equal(data.includes(a),false);
});

test('LAN requires the teacher and participant credentials, validates input and keeps storage out of served assets',async t=>{
  const f=await fixture(t), s=await f.start(), room=await newSession(s), a=token();
  const valid=attempt(), detail=root+'/'+room.id;
  assert.equal((await s.request(detail)).status,403);
  assert.equal((await s.request(detail,{key:s.key,headers:{Origin:'http://other.invalid'}})).status,403);
  assert.equal((await s.request(detail,{key:s.key,headers:{Host:'other.invalid:'+s.port}})).status,403);
  assert.equal((await join(s,room.invite,'GRUP-A',a)).status,200);
  assert.equal((await s.request(detail,{key:a})).status,403);
  assert.equal((await send(s,room,token(),valid)).status,403);
  for (const invalid of [
    {...valid,levels:{concept:3}},
    {...valid,mission:'M09'},
    {...valid,bankVersion:99},
    {...valid,evidence:['x'.repeat(42_000)]},
    {...valid,response:{...valid.response,problem:[0,0,1]}},
    {...valid,response:{...valid.response,hints:['foo']}},
  ]) assert.ok([400,413].includes((await send(s,room,a,invalid)).status));
  assert.equal((await s.request(detail,{key:s.key})).body.results.length,0);
  for (const url of ['/kelas.sqlite3','/.lan-catalog.json','/%2e%2e/guru/kelas.sqlite3']) {
    assert.ok(blocked.has(String((await s.request(url)).status)));
  }
  const badStorage=await f.start(path.join(f.publicRoot,'protected'));
  assert.equal((await badStorage.request(root,{key:badStorage.key})).status,503);
  assert.equal((await badStorage.request('/')).status,200);
});

test('an IPv4 LAN client can join and submit while the teacher panel stays on loopback',async t=>{
  const ip=lanAddresses()[0];
  if (!ip) return t.skip('Tidak ada antarmuka IPv4 privat.');
  const f=await fixture(t), s=await f.start(), room=await newSession(s), a=token();
  const remote={host:ip,localAddress:ip};
  assert.deepEqual((await s.request(LAN_API+'/status',remote)).body,{version:1,enabled:true,teacher:false});
  assert.equal((await s.request(root,{...remote,key:s.key})).status,403);
  assert.equal((await s.request(LAN_API+'/join',{...remote,body:{invite:room.invite,code:'PERANGKAT-2',token:a}})).status,200);
  const saved=attempt();
  assert.equal((await s.request(`${LAN_API}/sessions/${room.id}/attempts`,{...remote,key:a,body:saved})).status,201);
  const local=(await s.request(root+'/'+room.id,{key:s.key})).body.results;
  assert.equal(local[0].code,'PERANGKAT-2');
  assert.equal(local[0].receipt.attemptId,saved.id);
});
