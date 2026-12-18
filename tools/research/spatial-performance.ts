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
 const outcomes:Record<string,number>={};const counts:Record<string,number>={};const times:number[]=[];const begin=performance.now();
 while(steps<40000){
  const start=performance.now(),b=s.step(MAX_TICKS);times.push(performance.now()-start);
  steps+=b.steps;const json=JSON.stringify(b.frames);digest.update(json);maxBytes=Math.max(maxBytes,Buffer.byteLength(json));
  maxHistory=Math.max(maxHistory,b.retainedSnapshots);maxEvents=Math.max(maxEvents,b.retainedEvents);
  for(const f of b.frames){last=f;frames++;for(const e of f.events){counts[e.kind]=(counts[e.kind]||0)+1;if(['goal','save','miss','blocked_shot','red_card'].includes(e.kind)){const key=e.kind+':'+e.outcome;outcomes[key]=(outcomes[key]||0)+1;}}shots+=f.events.filter(e=>e.kind==='shot').length;goals+=f.events.filter(e=>e.kind==='goal').length;}
  const m=process.memoryUsage();peak=Math.max(peak,m.heapUsed);peakRss=Math.max(peakRss,m.rss);
  if(b.gate==='substitution'){digest.update(JSON.stringify(s.resume()));}
  if(b.gate==='halftime'){assert.equal(s.step(1).steps,0);digest.update(JSON.stringify(s.resume('attacking')));half=true;}
  if(b.gate==='ended'){done=true;break;}
 }
 assert.ok(done&&half);assert.equal(goals,last.score.home+last.score.away);if(!retain)assert.equal(maxHistory+maxEvents,0);
 const elapsedMs=performance.now()-begin;times.sort((a,b)=>a-b);
 const result={seed,skill,real,retain,steps,frames,shots,counts,outcomes,score:last.score,elapsedMs,batchP95Ms:times[Math.ceil(times.length*.95)-1],batchMaxMs:times.at(-1),maxBytes,maxHistory,maxEvents,peakHeapIncreaseBytes:peak-before.heapUsed,peakRssIncreaseBytes:peakRss-before.rss,hash:digest.digest('hex')};
 console.log(JSON.stringify(result));return result;
}
const pruned=run(42,12,false),retained=run(42,12,true);
assert.equal(pruned.hash,retained.hash,'pruning changes emitted match stream');
const samples=[];for(const seed of [1,7,23,42,99,123,211,307,401,509,601,709]){samples.push(run(seed,12,false),run(seed,16,false));}
for(const skill of [12,16]){const group=samples.filter(r=>r.skill===skill);const mean=(f:(r:typeof group[number])=>number)=>group.reduce((a,r)=>a+f(r),0)/group.length;console.log(JSON.stringify({statisticalBaseline:true,homeSkill:skill,awaySkill:12,matches:group.length,goalsPerMatch:mean(r=>r.score.home+r.score.away),homeGoals:mean(r=>r.score.home),awayGoals:mean(r=>r.score.away),shotsPerMatch:mean(r=>r.shots),goallessRate:mean(r=>Number(r.score.home+r.score.away===0)),foulsPerMatch:mean(r=>r.counts.foul||0),yellowCardsPerMatch:mean(r=>r.counts.yellow_card||0),redCardsPerMatch:mean(r=>r.counts.red_card||0),injuriesPerMatch:mean(r=>r.counts.injury||0)}));}
// Broad seeded calibration guardrails; not a claim of historical league statistics.
const equal=samples.filter(r=>r.skill===12),strong=samples.filter(r=>r.skill===16);
const mean=(group:typeof samples,f:(r:typeof samples[number])=>number)=>group.reduce((a,r)=>a+f(r),0)/group.length;
const equalGoals=mean(equal,r=>r.score.home+r.score.away),equalShots=mean(equal,r=>r.shots);
assert.ok(equalGoals>=0.8&&equalGoals<=5,'equal-skill scoring drift');
assert.ok(equalShots>=12&&equalShots<=50,'equal-skill shot-volume drift');
assert.ok(mean(strong,r=>r.score.home)>mean(strong,r=>r.score.away),'stronger side should score more on average');
assert.ok(mean(strong,r=>r.score.home+r.score.away)<=7.0,'stronger-side scoring drift');
run(42,12,false,true);
console.log('Full match equivalence and bounded history passed; timings are diagnostic, not device certification.');
