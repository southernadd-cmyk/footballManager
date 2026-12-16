import assert from 'node:assert/strict';
import {SpatialSession,MAX_TICKS} from './spatial-adapter';
function run(){
 const s=new SpatialSession(42,12,12,120),initial=s.start();
 assert.equal(initial.players.length,22);
 assert.throws(()=>s.step(MAX_TICKS+1));
 let frames=0,goals=0,halftime=false,last=initial,steps=0;
 while(steps<40000){
  const b=s.step(MAX_TICKS);steps+=b.steps;
  assert.equal(b.retainedSnapshots,0);assert.equal(b.retainedEvents,0);
  for(const f of b.frames){frames++;last=f;assert.ok(f.players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1));goals+=f.events.filter(e=>e.kind==='goal').length;}
  if(b.gate==='halftime'){assert.equal(s.step(1).steps,0);s.resume('attacking');halftime=true;}
  if(b.gate==='ended')break;
 }
 assert.ok(halftime);assert.equal(last.period,'ended');assert.equal(goals,last.score.home+last.score.away);
 return {frames,steps,last};
}
assert.deepEqual(run(),run());
console.log('Spatial session: deterministic, bounded retention, halftime gate passed');

import {mapSide,mapTactics,type EraSide,type EraPlayer} from './spatial-adapter';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const ctx=vm.createContext({});
for(const file of ['fm-data.js','fm-era.js'])vm.runInContext(readFileSync('../'+file,'utf8'),ctx);
const fixtures=vm.runInContext(`Object.keys(FORMATIONS).map(formation=>{
 const players=makeSquad('Liverpool',1);if(!pickFormation(players,formation))throw Error('Unavailable '+formation);
 const away=makeSquad('Everton',1);pickFormation(away,'4-4-2');
 return {home:{name:'Liverpool',formation,players,tactics:{style:'attacking',length:'short',height:'ground',marking:'man'}},away:{name:'Everton',formation:'4-4-2',players:away}};
})`,ctx);
for(const f of fixtures){
 const h=mapSide(f.home,true);assert.equal(h.ordered.length,11);
 assert.equal(mapTactics(f.home).style,'possession');
 const s=new SpatialSession(42,12,12,120,f),first=s.start();
 const expected=new Map<string,EraPlayer>([...f.home.players,...f.away.players].filter((p:EraPlayer)=>p.selected).map((p:EraPlayer)=>[p.id,p]));
 assert.equal(first.players.length,22);
 for(const p of first.players){assert.ok(expected.has(p.id));assert.equal(p.name,expected.get(p.id)!.name);assert.equal(p.stamina,expected.get(p.id)!.energy*5);}
 assert.ok(first.ball.ownerId&&expected.has(first.ball.ownerId));
 let last=first,done=false,halftime=false;
 for(let i=0;i<400;i++){
  const batch=s.step(128);
  for(const frame of batch.frames){last=frame;for(const event of frame.events){if(event.actorId)assert.ok(expected.has(event.actorId));if(event.targetId)assert.ok(expected.has(event.targetId));assert.notEqual(event.kind,'substitution');}}
  if(batch.gate==='halftime'){s.resume('defensive');halftime=true;}
  if(batch.gate==='ended'){done=true;break;}
 }
 assert.ok(halftime&&done);assert.equal(last.period,'ended');
 const invalid=JSON.parse(JSON.stringify(f.home)) as EraSide;
 invalid.players.find(p=>p.selected)!.energy=0;
 assert.throws(()=>mapSide(invalid,true));
}
console.log('Six historical formations, stable IDs, fitness, no automatic substitutions passed');
