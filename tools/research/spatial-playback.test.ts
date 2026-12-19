import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {SpatialSession} from './spatial-adapter';
const ctx=vm.createContext({});vm.runInContext(readFileSync('../fm-commentary.js','utf8'),ctx);vm.runInContext(readFileSync('../fm-spatial-playback.js','utf8'),ctx);
const playback=vm.runInContext('spatialPlayback',ctx);
for(const side of ['home','away']){
 const session=new SpatialSession(42,12,12,120),bridge=playback(side,session.start());
 let final,goals=0,done=false;
 for(let i=0;i<400;i++){
  const b=session.step(128);for(const f of b.frames){final=f;for(const e of bridge.consume(f)){assert.ok(e.text);if(e.kind==='goal')goals++;}}
  if(b.gate==='halftime')session.resume('defensive',side);
  if(b.gate==='ended'){done=true;break;}
 }
 assert.ok(done&&final);assert.equal(goals,final.score.home+final.score.away);
 assert.equal(bridge.score().myG,final.score[side]);
}
console.log('Spatial playback: both sides, score invariants and halftime passed');
