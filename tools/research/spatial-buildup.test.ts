// Targeted production-engine decisions, followed by deterministic sampled matches.
import assert from 'node:assert/strict';
import {Position} from './enums/Position';
import {SpatialSession} from './spatial-adapter';
for(const period of [1,2])for(const side of ['home','away']){
 const session=new SpatialSession(42,12,12,120);session.start();
 const e=(session as any).engine;e.state.period=period;e.state.phase='open_play';
 const ours=e.state.players.filter((p:any)=>p.side===side),theirs=e.state.players.filter((p:any)=>p.side!==side);
 const direction=(side==='home')===(period===1)?1:-1;
 const x=(progress:number)=>direction===1?progress:105-progress;
 const owner=ours.find((p:any)=>p.role===Position.LCM),a=ours.find((p:any)=>p.role===Position.LF),b=ours.find((p:any)=>p.role===Position.RF);
 const place=(p:any,px:number,y:number)=>{p.x=x(px);p.y=y;p.target={x:p.x,y};p.currentIntent=e.intent('hold_shape',p.target);};
 ours.forEach((p:any)=>place(p,5,4));theirs.forEach((p:any,i:number)=>place(p,90+i%3,2+i*5));
 place(owner,40,34);place(a,52,24);place(b,52,44);
 const defender=theirs.find((p:any)=>p.role!==Position.GK);place(defender,46,29);
 e.state.ball.owner=owner;e.state.ball.x=owner.x;e.state.ball.y=owner.y;e.state.activeBallAction=null;e.state.secondBall=null;
 e.random=()=>0.5;
 assert.ok(e.eraLaneRisk(owner,a)>0.9&&e.eraLaneRisk(owner,b)<0.1);
 assert.equal(e.selectPassTarget(owner),b,'prefer the open lane');
 // Immediate return is discouraged only when unnecessary and in same possession.
 e.eraLastPass={from:b.id,to:owner.id,time:e.state.time,possessionId:e.state.possession.id};
 assert.ok(e.eraReturnPassPenalty(owner,b,0)>0);
 assert.equal(e.eraReturnPassPenalty(owner,b,1),0);
 e.eraLastPass.possessionId++;assert.equal(e.eraReturnPassPenalty(owner,b,0),0);
 // An onside runner in midfield can now receive a forward lead instead of a pass to their feet.
 place(owner,49,34);place(a,62,24);place(defender,80,50);
 a.currentIntent=e.intent('make_forward_run',{x:x(68),y:24});
 assert.equal(e.passRoute(owner,a),'through_ball');
 const point=e.passTargetPoint(owner,a,'through_ball',16);
 assert.ok((point.x-a.x)*direction>=2&&point.x>=0&&point.x<=105);
 // Attacking possession must not reset while a pass is airborne.
 e.state.ball.owner=null;e.state.activeBallAction={type:'pass',teamSide:side,targetPlayer:a,from:owner,target:point,estimatedArrivalTime:e.state.time+1};
 assert.equal(e.eraPossessingSide(),side);
 e.updateTacticalTargetPositions();e.decidePlayerIntents();
 assert.equal(a.currentIntent.type,'receive_pass');
 assert.ok(ours.filter((p:any)=>p!==a).every((p:any)=>p.currentIntent.type!=='recover'&&p.currentIntent.type!=='recover_shape'));
 // On turnover the old team starts recovering immediately, and the new team progresses gradually.
 for(let i=0;i<20;i++)e.updateTacticalTargetPositions();
 const before=e.eraShapeShift[side];assert.ok(before>5.5);
 e.state.activeBallAction=null;e.state.ball.owner=defender;e.state.ball.x=defender.x;e.state.ball.y=defender.y;
 assert.notEqual(e.eraPossessingSide(),side);
 e.updateTacticalTargetPositions();assert.ok(e.eraShapeShift[side]<before);
 assert.ok(e.eraShapeShift[side]>-5,'not an instant position jump');
 // A slightly backward ball across the box remains a cross; a byline ball is a cutback.
 place(owner,95,6);place(a,90,34);
 assert.equal(e.passRoute(owner,a),'cross');
 place(owner,101,6);place(a,94,34);
 assert.equal(e.passRoute(owner,a),'cutback');
}
console.log('Open passing lanes, pressure-aware return passes, onside lead passes and possession transitions passed in both directions');
let passes=0,receives=0,interceptions=0,backward=0,forward=0,through=0,cross=0,shots=0,goals=0,returnPasses=0;
for(const seed of [42,43,44,45,46,47]){
 const s=new SpatialSession(seed,12,12,1200);s.start();let done=false,lastReceive:any=null;
 for(let i=0;i<40000;i++){
  const b=s.step(1),f=b.frames.at(-1);
  if(f)for(const ev of f.events){
    if(ev.kind==='pass'){
     passes++;const route=ev.outcome??'';
     if(route.startsWith('backward_reset'))backward++;
     if(/^(progressive_pass|line_breaking_pass|through_ball)/.test(route))forward++;
     if(route.startsWith('through_ball'))through++;
     if(route.startsWith('cross'))cross++;
     if(lastReceive&&lastReceive.actorId===ev.actorId&&lastReceive.targetId===ev.targetId&&ev.time-lastReceive.time<=5)returnPasses++;
    }
    if(ev.kind==='receive'){receives++;lastReceive=ev;}
    if(ev.kind==='interception'){interceptions++;lastReceive=null;}
    if(ev.kind==='shot')shots++;if(ev.kind==='goal')goals++;
  }
  if(b.gate==='halftime'||b.gate==='substitution'){lastReceive=null;s.resume();}
  if(b.gate==='ended'){done=true;break;}
 }assert.ok(done);
}
console.log(JSON.stringify({passes,receives,interceptions,backward,forward,through,cross,shots,goals,returnPasses}));
// Guard against regression to sterile passing; not real-world calibration.
assert.ok(through>=1&&cross>=5&&shots>=25&&passes>500&&passes<2500);
assert.ok(interceptions/passes<0.12&&backward/passes<0.53&&returnPasses/passes<0.28);
console.log('Build-up and progression regression passed');
