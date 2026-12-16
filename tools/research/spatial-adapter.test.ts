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
