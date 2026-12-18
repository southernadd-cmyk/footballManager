// FM13: a saved graphical match is rebuilt exactly from its seed, kick-off squads and decision log.
import assert from 'node:assert/strict';
import {SpatialSession,replaySession,applyEntry,MAX_TICKS,type ReplayEntry} from './spatial-adapter';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const ctx=vm.createContext({});
for(const file of ['fm-data.js','fm-era.js'])vm.runInContext(readFileSync('../'+file,'utf8'),ctx);
const kickoff=()=>vm.runInContext(`(()=>{const h=makeSquad('Burnley',4),a=makeSquad('Walsall',4);pickFormation(h,'4-4-2');pickFormation(a,'4-4-2');
 return {home:{name:'Burnley',formation:'4-4-2',players:h,tactics:{style:'balanced',marking:'man'}},away:{name:'Walsall',formation:'4-4-2',players:a,tactics:{style:'defensive',length:'long'}}};})()`,ctx);
const seed=987654;
const key=(f:any)=>JSON.stringify({tick:f.tick,time:f.time,score:f.score,ball:f.ball,players:f.players,events:f.events});

// The original match: a half-time substitution and mentality change, and a stoppage requested mid-half.
const log:ReplayEntry[]=[];const frames=new Map<number,string>();
const s=new SpatialSession(seed,12,12,5400,kickoff());const first=s.start();frames.set(first.tick,key(first));
const act=(type:ReplayEntry['type'],args?:ReplayEntry['args'])=>{const e:ReplayEntry={at:s.ticks,type,...(args?{args}:{})};applyEntry(s,e);log.push(e);};
let requested=false,gates:string[]=[];
for(let i=0;i<1000;i++){
 const b=s.step(MAX_TICKS);
 for(const f of b.frames)frames.set(f.tick,key(f));
 if(b.gate==='halftime'){
  gates.push('halftime');
  const opts=s.substitutions('home');const out=opts.players[0],incoming=opts.reserves.find(p=>p.role===out.role)!;
  act('substitute',{side:'home',outId:out.id,inId:incoming.id});act('resume',{mentality:'attacking',side:'home'});
 }else if(b.gate==='substitution'){gates.push('substitution');act('resume',{side:'home'});}
 else if(b.gate==='ended')break;
 if(!requested&&s.ticks>16000){act('requestSubstitution');requested=true;}
}
assert.ok(gates[0]==='halftime'&&requested&&s.currentGate==='ended','match exercised half time, a requested stoppage and full time');
const end=s.ticks;
console.log(JSON.stringify({ticks:end,gates,log:log.map(e=>e.type+'@'+e.at)}));

// Rebuild at several saved points, then play on: every later frame matches the original.
const halftimeTick=log[0].at;
for(const tick of [0,1234,halftimeTick,halftimeTick+1,log.find(e=>e.type==='requestSubstitution')!.at-40,end]){
 const savedLog=log.filter(e=>e.at<=tick||e.type==='requestSubstitution');
 const r=replaySession(seed,kickoff(),savedLog,tick);
 assert.equal(r.frame.tick,tick===halftimeTick+1?tick:Math.min(tick,r.session.ticks),'resumes at the saved point');
 if(frames.has(r.frame.tick))assert.equal(key(r.frame),frames.get(r.frame.tick),'restored frame matches the original at tick '+tick);
 // Play on, applying pending requests and the remaining gate decisions as the client would.
 const session=r.session;const pending=[...r.pending];const later=log.filter(e=>e.at>tick&&e.type!=='requestSubstitution');let checked=0;
 for(let i=0;i<1000&&session.currentGate!=='ended';i++){
  while(pending.length&&pending[0].at<=session.ticks)applyEntry(session,pending.shift()!);
  while(later.length&&later[0].at<=session.ticks&&session.currentGate!=='running')applyEntry(session,later.shift()!);
  if(session.currentGate!=='running'&&session.currentGate!=='ended'&&!(later.length&&later[0].at<=session.ticks))break;
  const room=pending.length?pending[0].at-session.ticks:MAX_TICKS;
  const b=session.step(Math.max(1,Math.min(MAX_TICKS,room)));
  for(const f of b.frames){if(frames.has(f.tick)){assert.equal(key(f),frames.get(f.tick),'replayed play-on frame at tick '+f.tick);checked++;}}
 }
 assert.equal(session.ticks,end,'restored match reaches the same full time');
 console.log('Restored at tick '+tick+': '+checked+' later frames identical');
}

// Malformed logs are refused rather than producing a different match.
assert.throws(()=>replaySession(seed,kickoff(),[{at:50,type:'resume'},{at:10,type:'requestSubstitution'}],100));
assert.throws(()=>replaySession(seed,kickoff(),log,-1));
assert.throws(()=>replaySession(seed,kickoff(),[{at:halftimeTick+500,type:'resume',args:{side:'home'}}],halftimeTick),/ahead/);
console.log('Graphical match recovery: exact replay of seed and decisions, pending requests and refused logs passed');
