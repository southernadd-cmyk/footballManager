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

for(const side of ['home','away'] as const){
 const f=fixtures[0],s=new SpatialSession(42,12,12,120,f);s.start();
 assert.throws(()=>s.substitutions(side));
 let paused=false;
 for(let i=0;i<400;i++){const b=s.step(128);if(b.gate==='halftime'){paused=true;break;}}
 assert.ok(paused);let opts=s.substitutions(side);assert.equal(opts.remaining,2);
 const replaced:string[]=[],added:string[]=[];
 for(let i=0;i<2;i++){
  opts=s.substitutions(side);
  const out=opts.players.find(p=>!added.includes(p.id)&&opts.reserves.some(q=>q.role===p.role))!;
  assert.ok(out);const incoming=opts.reserves.find(q=>q.role===out.role)!;
  assert.throws(()=>s.substitute(side,out.id,out.id));
  const ev=s.substitute(side,out.id,incoming.id);
  assert.equal(ev.kind,'substitution');assert.equal(ev.actorId,incoming.id);assert.equal(ev.targetId,out.id);assert.equal(ev.remaining,1-i);
  replaced.push(out.id);added.push(incoming.id);
  assert.throws(()=>s.substitute(side,incoming.id,out.id));
 }
 assert.equal(s.substitutions(side).remaining,0);
 assert.throws(()=>s.substitute(side,added[0],replaced[0]));
 s.resume('balanced',side);assert.throws(()=>s.substitutions(side));
 const batch=s.step(8),frame=batch.frames.at(-1)!;
 for(const id of added)assert.ok(frame.players.some(p=>p.id===id));
 for(const id of replaced)assert.ok(!frame.players.some(p=>p.id===id));
 let done=false;for(let i=0;i<400;i++){if(s.step(128).gate==='ended'){done=true;break;}}
 assert.ok(done);
}
console.log('Manager halftime substitutions: both sides, two-change cap, no reentry, stable IDs passed');

 // Kick-off legality at start, half-time and after goals, across every formation.
 function legalKickoff(f:ReturnType<SpatialSession['start']>){
  const owner=f.players.find(p=>p.id===f.ball.ownerId);assert.ok(owner);
  assert.equal(f.ball.x,0.5);assert.equal(f.ball.y,0.5);
  for(const p of f.players){
   const forward=(p.side==='home')===(f.period===1);
   assert.ok(forward?p.x<=0.5:p.x>=0.5,'player outside own half: '+p.name);
   if(p.side!==owner.side)assert.ok(Math.hypot((p.x-.5)*105,(p.y-.5)*68)>=9.15-1e-7,'opponent within centre circle');
  }
 }
 for(const fixture of fixtures){
  const session=new SpatialSession(42,12,12,120,fixture);
  legalKickoff(session.start());
  for(let i=0;i<400;i++){
   const batch=session.step(128);
   for(const f of batch.frames)if(f.events.some(e=>e.kind==='kickoff'))legalKickoff(f);
   if(batch.gate==='halftime')session.resume();
   if(batch.gate==='ended')break;
  }
 }
 // Force exact goal-line exits: the left goal line must not resolve to the right.
 for(const period of [1,2] as const){
  for(const x of [0,105]){
   for(const lastTouch of ['home','away'] as const){
    const session=new SpatialSession(42,12,12,120);
    session.start();
    const engine=(session as any).engine;
    engine.state.period=period;
    engine.state.ball.x=x;engine.state.ball.y=12;
    const attacker=(x===105)===(period===1)?'home':'away';
    const e=engine.prepareGoalLineRestart(lastTouch);
    assert.equal(e.type,lastTouch===attacker?'goal_kick':'corner');
    assert.equal(e.teamSide,lastTouch==='home'?'away':'home');
    assert.ok(x===0?engine.state.restart.position.x<=6:engine.state.restart.position.x>=99);
   }
  }
 }
 console.log('Era kick-off positions and exact goal-line restarts passed');
