import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {SpatialSession,MAX_TICKS} from './spatial-adapter';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const ctx=vm.createContext({});
for(const f of ['fm-data.js','fm-era.js'])vm.runInContext(readFileSync('../'+f,'utf8'),ctx);
const fixture=vm.runInContext(`({home:{name:'Liverpool',formation:'4-3-3',players:(()=>{const p=makeSquad('Liverpool',1);if(!pickFormation(p,'4-3-3'))throw Error('XI');return p;})(),tactics:{style:'attacking',length:'short'}},away:{name:'Everton',formation:'4-4-2',players:makeSquad('Everton',1)}})`,ctx);
function run(seed:number,skill:number,retain:boolean,real=false){
 global.gc?.();const before=process.memoryUsage();let peak=before.heapUsed,peakRss=before.rss;
 const s=new SpatialSession(seed,skill,12,5400,real?fixture:undefined,retain);
 const digest=createHash('sha256'),initial=s.start();digest.update(JSON.stringify(initial));
 let last=initial,steps=0,frames=0,shots=0,goals=0,half=false,done=false,maxBytes=0,maxHistory=0,maxEvents=0;
 const times:number[]=[];const begin=performance.now();
 while(steps<40000){
  const start=performance.now(),b=s.step(MAX_TICKS);times.push(performance.now()-start);
  steps+=b.steps;const json=JSON.stringify(b.frames);digest.update(json);maxBytes=Math.max(maxBytes,Buffer.byteLength(json));
  maxHistory=Math.max(maxHistory,b.retainedSnapshots);maxEvents=Math.max(maxEvents,b.retainedEvents);
  for(const f of b.frames){last=f;frames++;shots+=f.events.filter(e=>e.kind==='shot').length;goals+=f.events.filter(e=>e.kind==='goal').length;}
  const m=process.memoryUsage();peak=Math.max(peak,m.heapUsed);peakRss=Math.max(peakRss,m.rss);
  if(b.gate==='halftime'){assert.equal(s.step(1).steps,0);digest.update(JSON.stringify(s.resume('attacking')));half=true;}
  if(b.gate==='ended'){done=true;break;}
 }
 assert.ok(done&&half);assert.equal(goals,last.score.home+last.score.away);if(!retain)assert.equal(maxHistory+maxEvents,0);
 const elapsedMs=performance.now()-begin;times.sort((a,b)=>a-b);
 const result={seed,skill,real,retain,steps,frames,shots,score:last.score,elapsedMs,batchP95Ms:times[Math.ceil(times.length*.95)-1],batchMaxMs:times.at(-1),maxBytes,maxHistory,maxEvents,peakHeapIncreaseBytes:peak-before.heapUsed,peakRssIncreaseBytes:peakRss-before.rss,hash:digest.digest('hex')};
 console.log(JSON.stringify(result));return result;
}
const pruned=run(42,12,false),retained=run(42,12,true);
assert.equal(pruned.hash,retained.hash,'pruning changes emitted match stream');
for(const seed of [1,7,23,42,99,123]){run(seed,12,false);run(seed,16,false);}
run(42,12,false,true);
console.log('Full match equivalence and bounded history passed; timings are diagnostic, not device certification.');
