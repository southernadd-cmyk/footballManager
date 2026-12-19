import assert from 'node:assert/strict';
import {Position} from './enums/Position';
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
 const homeName=formation==='4-2-4'?'Arsenal':'Liverpool';
 const players=makeSquad(homeName,1);if(!pickFormation(players,formation))throw Error('Unavailable '+formation);
 const away=makeSquad('Everton',1);pickFormation(away,'4-4-2');
 return {home:{name:homeName,formation,players,tactics:{style:'attacking',length:'short',height:'ground',marking:'man'}},away:{name:'Everton',formation:'4-4-2',players:away}};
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
  if(batch.gate==='substitution')s.resume();if(batch.gate==='halftime'){s.resume('defensive');halftime=true;}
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
 let done=false;for(let i=0;i<400;i++){{const g=s.step(128).gate;if(g==='substitution')s.resume();if(g==='ended'){done=true;break;}}}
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
   if(batch.gate==='substitution'||batch.gate==='halftime')session.resume();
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

 // The display clock resets at half time without rewinding the engine timeline.
 {
  const session=new SpatialSession(42,12,12,120,fixtures[0]);session.start();
  const engine=(session as any).engine;
  engine.state.addedTime.firstHalf=8;
  let boundary=false,previous=0;
  for(let i=0;i<400;i++){
   const batch=session.step(128);
   for(const f of batch.frames){
    assert.ok(f.time>=previous);previous=f.time;
    if(f.phase==='half_time'){assert.equal(f.time,68);assert.equal(f.clockTime,60);boundary=true;}
    if(boundary)assert.equal(f.clockTime,f.time-8);
   }
   if(batch.gate==='halftime')session.resume();
   if(batch.gate==='ended')break;
  }
  assert.ok(boundary);
 }
 // Era finishing: a clear chance at the edge of the box is taken more readily than carrying on into
 // the keeper, a team-mate better placed makes a long effort less likely, and a closing keeper
 // hurries the shot from close in.
 {
  const session=new SpatialSession(42,12,12,120,fixtures[0]);session.start();
  const engine=(session as any).engine;
  const striker=engine.state.players.find((p:any)=>p.side==='home'&&p.role!=='GK');
  const goal=engine.goalCenterAgainst('home'),dir=goal.x>52.5?-1:1;
  const keeper=engine.goalkeeperFor('away');
  for(const p of engine.state.players)if(p!==striker&&p!==keeper){p.x=52.5;p.y=p.side==='home'?2:66;}
  const at=(d:number)=>{striker.x=goal.x+dir*d;striker.y=goal.y;return engine.eraShootingIntent(striker,d);};
  keeper.x=goal.x;keeper.y=goal.y;
  const edge=at(15),close=at(5);
  assert.ok(edge>close*2,`edge ${edge} should beat close ${close}`);
  keeper.x=goal.x+dir*4;
  assert.ok(at(5)>close,'a closing keeper hurries the shot');
  keeper.x=goal.x;
  const alone=at(20);
  const mate=engine.state.players.find((p:any)=>p.side==='home'&&p!==striker&&p.role!=='GK');
  mate.x=goal.x+dir*9;mate.y=goal.y+4;
  assert.ok(at(20)<alone,'a better-placed team-mate makes the long shot less likely');
  console.log('Era finishing decisions passed');
 }
 // Positional offside: level with the second-last opponent or ball is onside.
 // Verify the actual pinned engine method, with directions reversed at half time.
 for(const period of [1,2]){
  for(const side of ['home','away']){
   const session=new SpatialSession(42,12,12,120,fixtures[0]);session.start();
   const engine=(session as any).engine;engine.state.period=period;
   const direction=(side==='home')===(period===1)?1:-1;
   const x=(progress:number)=>direction===1?progress:105-progress;
   const ours=engine.state.players.filter((p:any)=>p.side===side);
   const others=engine.state.players.filter((p:any)=>p.side!==side);
   others.forEach((p:any,i:number)=>p.x=x(i===0?95:i===1?80:65));
   ours.forEach((p:any)=>p.x=x(40));
   ours[1].x=x(80);ours[2].x=x(81);ours[3].x=x(85);
   const candidates=engine.offsideCandidateIds(side,{x:x(70),y:34});
   assert.ok(!candidates.includes(ours[1].id));
   assert.ok(candidates.includes(ours[2].id));
   assert.ok(candidates.includes(ours[3].id));
   assert.ok(!engine.offsideCandidateIds(side,{x:x(85),y:34}).includes(ours[3].id));
   for(const restart of ['goal_kick','throw_in','corner'])assert.deepEqual(engine.offsideCandidateIds(side,{x:x(70),y:34},restart),[]);
  }
 }
 console.log('Continuous timeline, display clock and positional offside regression passed');

 // 1990-91 keeper handling: both directions, exact box boundaries, same-team reception.
 for(const period of [1,2])for(const side of ['home','away']){
  const session=new SpatialSession(42,12,12,120,fixtures[0]);session.start();
  const engine=(session as any).engine;engine.state.period=period;
  const forward=(side==='home')===(period===1);
  const x=(d:number)=>forward?d:105-d;
  const players=engine.state.players.filter((p:any)=>p.side===side);
  const keeper=players[0],sender=players[1];
  assert.ok(engine.eraCanHandle(keeper,{x:x(16.5),y:34}));
  assert.ok(!engine.eraCanHandle(keeper,{x:x(16.51),y:34}));
  assert.ok(!engine.eraCanHandle(keeper,{x:x(5),y:55}));
  assert.ok(!engine.eraCanHandle(sender,{x:x(5),y:34}));
  engine.random=()=>0;
  keeper.x=x(5);keeper.y=34;
  const action={targetPlayer:keeper,from:sender,teamSide:side,quality:1,receiveDifficulty:0,route:'open_play',offsideCandidateIds:[],target:{x:keeper.x,y:keeper.y},origin:{x:sender.x,y:sender.y},type:'pass',passSpeed:18};
  const result=engine.resolveFirstTouch(action);
  assert.equal(result[0].outcome,'era_backpass_collected');
  assert.equal(engine.state.ball.owner,keeper);
  keeper.x=x(18);action.target={x:keeper.x,y:keeper.y};
  const outside=engine.resolveFirstTouch(action);
  assert.notEqual(outside[0].outcome,'era_backpass_collected');
 }
 console.log('Historical goalkeeper reception and handling boundaries passed');

 // Penalty area geometry is a law, not a referee personality setting.
 for(const period of [1,2])for(const side of ['home','away']){
  const s=new SpatialSession(42,12,12,120,fixtures[0]);s.start();
  const e=(s as any).engine;e.state.period=period;
  const x=(d:number)=>(side==='home')===(period===1)?d:105-d;
  for(const threshold of [0,50,100]){
   e.state.referee.penaltyThreshold=threshold;
   for(const [depth,y,expected] of [[16.5,34,true],[16.51,34,false],[10,54.15,true],[10,54.17,false],[0,34,true],[-0.01,34,false]] as const){
    assert.equal(e.isPenaltyFoul(side,{x:x(depth),y}),expected);
    assert.equal(e.ballIsInPenaltyArea(side,{x:x(depth),y}),expected);
   }
  }
  const defender=e.state.players.find((p:any)=>p.side===side);
  const victim=e.state.players.find((p:any)=>p.side!==side&&p!==defender);
  victim.x=x(16);victim.y=34;
  e.state.ball.x=x(18);e.state.ball.y=34;
  const penalty=e.prepareFoulRestart(defender,victim);
  assert.equal(penalty.type,'penalty');assert.equal(penalty.teamSide,victim.side);
  assert.equal(e.state.restart.position.x,x(11));
  victim.x=x(17);victim.y=34;
  e.state.ball.x=x(10);e.state.ball.y=34;
  const free=e.prepareFoulRestart(defender,victim);
  assert.equal(free.type,'free_kick');assert.equal(free.teamSide,victim.side);
  assert.equal(e.state.restart.position.x,x(17));
 }
 console.log('Fixed penalty boundaries and foul-location decisions passed');

 // Discipline: direct red, two yellows, ordinary foul and denied opportunity.
 for(const side of ['home','away'])for(const period of [1,2]){
  for(const scenario of ['ordinary','serious','second_yellow','denial','denial_spared']){
   const session=new SpatialSession(42,12,12,120,fixtures[0]);session.start();
   const e=(session as any).engine;e.state.period=period;
   const defender=e.state.players.find((p:any)=>p.side===side&&p.role!==Position.GK);
   const victim=e.state.players.find((p:any)=>p.side!==side&&p.role!==Position.GK);
   const direction=(victim.side==='home')===(period===1)?1:-1;
   const x=(d:number)=>direction===1?d:105-d;
   defender.x=x(40);defender.y=34;victim.x=x(41);victim.y=34;
   if(scenario.startsWith('denial')){
    e.state.players.filter((p:any)=>p.side===side&&p!==defender).forEach((p:any)=>{p.x=x(40);p.y=10;});
    defender.x=x(90);victim.x=x(91);
   }
   if(scenario==='second_yellow')defender.yellowCards=1;
   // FM26: a denial of a clear chance is judged (second roll), so the referee can also spare the defender.
   const rolls=scenario==='serious'?[0]:scenario==='second_yellow'?[.9,0]:scenario==='denial'?[.99,0]:[.99,.99];
   e.random=()=>rolls.shift()??.99;
   const events=e.bookingEvents(defender,victim);
   if(scenario==='ordinary'||scenario==='denial_spared'){assert.ok(!events.some((ev:any)=>ev.type==='red_card'));assert.ok(e.state.players.includes(defender)&&!defender.redCard);continue;}
   assert.deepEqual(events.map((ev:any)=>ev.type),scenario==='second_yellow'?['yellow_card','red_card']:['red_card']);
   assert.equal(events.at(-1).outcome,scenario==='serious'?'serious_foul_play':scenario==='denial'?'denial_of_goalscoring_opportunity':'second_yellow');
   assert.ok(defender.redCard&&!defender.onPitch);
   assert.equal(e.state.players.filter((p:any)=>p.side===side).length,10);
   assert.equal(e.bookingEvents(defender,victim).length,0);
   e.resetForKickoff(side);
   assert.ok(!e.state.players.includes(defender));
   assert.equal(e.state.players.filter((p:any)=>p.side===side).length,10);
  }
 }
 console.log('Discipline: ordinary fouls, straight reds, second yellows and permanent dismissals passed');

 // Set-piece positioning for either attacking direction, including reduced teams.
 for(const period of [1,2])for(const side of ['home','away']){
  const session=new SpatialSession(42,12,12,120,fixtures[0]);session.start();
  const e=(session as any).engine;e.state.period=period;
  const direction=(side==='home')===(period===1)?1:-1;
  const gx=direction===1?105:0;
  const point={x:gx-direction*24,y:34};
  const opponent=e.state.players.find((p:any)=>p.side!==side&&p.role!==Position.GK);
  e.applyRedCard(opponent);
  e.prepareRestart('free_kick',side,point,'foul');
  const distance=(p:any,q:any)=>Math.hypot(p.x-q.x,p.y-q.y);
  const defenders=e.state.players.filter((p:any)=>p.side!==side);
  assert.equal(defenders.length,10);
  assert.ok(defenders.every((p:any)=>distance(p,point)>=9.15-1e-7));
  assert.equal(defenders.filter((p:any)=>Math.abs(p.x-(point.x+direction*9.2))<.01&&Math.abs(p.y-34)<2).length,4);
  const spot={x:gx-direction*11,y:34};
  e.prepareRestart('penalty',side,spot,'penalty_foul');
  const keeper=defenders.find((p:any)=>p.role===Position.GK),taker=e.state.ball.owner;
  assert.equal(keeper.x,gx);assert.equal(keeper.y,34);
  assert.equal(taker.x,spot.x);assert.equal(taker.y,spot.y);
  for(const p of e.state.players.filter((p:any)=>p!==keeper&&p!==taker)){
   assert.ok(distance(p,spot)>=9.15);
   assert.ok((p.x-spot.x)*direction<0);
   assert.ok(!e.ballIsInPenaltyArea(keeper.side,p));
  }
  const corner={x:gx,y:0};
  e.prepareRestart('corner',side,corner,'goal_line');
  assert.ok(defenders.every((p:any)=>distance(p,corner)>=9.15-1e-7));
 }
 console.log('Set-piece wall, penalty and corner positioning passed');

 // Requested substitutions wait for a real restart, then freeze engine time.
 for(const side of ['home','away'] as const){
  const s=new SpatialSession(42,12,12,5400,fixtures[0]);s.start();
  assert.throws(()=>s.substitutions(side));
  s.requestSubstitution();
  let stopped=false;
  for(let i=0;i<400;i++){
   const batch=s.step(128);
   if(batch.gate==='substitution'){stopped=true;break;}
   if(batch.gate==='halftime'||batch.gate==='ended')break;
  }
  assert.ok(stopped);
  const e=(s as any).engine;
  assert.ok(e.state.restart&&!e.state.activeBallAction);
  const time=e.state.time;assert.equal(s.step(128).steps,0);assert.equal(e.state.time,time);
  const opts=s.substitutions(side),out=opts.players[0],incoming=opts.reserves.find(p=>p.role===out.role)!;
  const ev=s.substitute(side,out.id,incoming.id);
  assert.equal(ev.outcome,'manager_stoppage');assert.equal(ev.remaining,1);
  assert.throws(()=>s.substitute(side,incoming.id,out.id));
  s.resume('balanced',side);assert.ok(s.step(8).steps>0);
  assert.throws(()=>s.substitutions(side));
  for(let i=0;i<400;i++)if(s.step(128).gate==='halftime')break;
  assert.equal(s.substitutions(side).remaining,1);
 }
 console.log('Requested substitutions at dead-ball gates, shared halftime limit passed');

 // Forced injuries cannot remain on the pitch when play resumes.
 for(const side of ['home','away'] as const){
  const s=new SpatialSession(42,12,12,5400,fixtures[0]);s.start();
  const e=(s as any).engine;
  const player=e.state.players.find((p:any)=>p.side===side&&p.role!==Position.GK);
  const id=(s as any).ids.get(player.id);
  player.injurySeverity='forced';
  // Drive a genuine stoppage through the engine, without requesting a substitution.
  let stopped=false;
  for(let i=0;i<400;i++){const batch=s.step(128);if(batch.gate==='substitution'){stopped=true;break;}if(batch.gate==='halftime')break;}
  assert.ok(stopped);
  assert.ok(s.substitutions(side).forced.some(p=>p.id===id));
  s.resume('balanced',side);
  assert.ok(!e.state.players.includes(player));
  assert.equal(e.state.players.filter((p:any)=>p.side===side).length,10);
  assert.equal(e.state.substitutionsUsed[side],0);
  assert.ok(s.step(8).steps>0);
 }
 console.log('Forced injury withdrawal at stoppage without consuming substitution passed');
