// Research only: execute with node tools/engine-benchmark.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
const c=vm.createContext({});
for(const f of ['fm-data.js','fm-squads.js','fm-era.js','fm-match.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const baseline=vm.runInContext(`(seed,skill=12)=>{
 const team=(name,s)=>({name,players:['GK','D','D','D','D','M','M','M','M','A','A'].map((role,i)=>({id:name+i,name:name+i,role,skill:s,energy:20,selected:true}))});
 const ours=team('Home',skill),theirs=team('Away',12);
 const a=matchHalf({ours,theirs,seed,home:true}),b=matchHalf({ours,theirs,seed:seed+100000,home:true,half:2,startMy:a.myG,startOpp:a.oppG});
 return {home:b.myG,away:b.oppG,events:a.events.concat(b.events)};
}`,c);
for(const skill of [12,16]){
 const start=performance.now();let goals=0,shots=0,home=0,away=0,possessions=0;
 for(let i=1;i<=200;i++){
  const r=baseline(i,skill);assert.deepEqual(JSON.stringify(r),JSON.stringify(baseline(i,skill)));
  const e=r.events;assert.equal(e.filter(x=>x.kind==='goal').length,r.home+r.away);
  goals+=r.home+r.away;home+=r.home;away+=r.away;shots+=e.filter(x=>x.kind==='shot').length;possessions+=e.filter(x=>x.kind==='possession').length;
 }
 console.log(JSON.stringify({engine:'FM06A',homeSkill:skill,awaySkill:12,matches:200,goalsPerMatch:goals/200,homeGoals:home/200,awayGoals:away/200,shotsPerMatch:shots/200,highlightPossessions:possessions/200,elapsedMs:Math.round(performance.now()-start),note:'includes deterministic rerun; highlight possessions are not possession percentage'}));
}
