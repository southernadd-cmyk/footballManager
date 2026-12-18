// Test the actual production patch; flight height is a gameplay proxy, not 3D rendering.
import assert from 'node:assert/strict';
import {Position} from './enums/Position.ts';
import {SpatialSession} from './spatial-adapter.ts';
for(const period of [1,2])for(const side of ['home','away']){
 const s=new SpatialSession(42,12,12,120);s.start();
 const e=(s as any).engine;e.state.period=period;e.state.phase='open_play';
 const ours=e.state.players.filter((p:any)=>p.side===side),theirs=e.state.players.filter((p:any)=>p.side!==side);
 const d=(side==='home')===(period===1)?1:-1;
 const x=(progress:number)=>d===1?progress:105-progress;
 const owner=ours.find((p:any)=>p.role===Position.LM),runner=ours.find((p:any)=>p.role===Position.LF),keeper=theirs.find((p:any)=>p.role===Position.GK),defender=theirs.find((p:any)=>p.role===Position.LCB);
 const place=(p:any,px:number,y:number)=>{p.x=x(px);p.y=y;p.target={x:p.x,y};p.actionCooldown=0;};
 const ball=(px:number,y:number)=>{e.state.ball.x=x(px);e.state.ball.y=y;e.state.ball.owner=null;e.state.ball.velocity={x:d*10,y:0};};
 ours.forEach((p:any)=>place(p,10,5));theirs.forEach((p:any)=>place(p,55,65));
 place(owner,82,7);place(runner,93,34);place(defender,87.5,20.5);place(keeper,103,34);
 owner.attributes.crossing=2;const low=e.eraDeliveryQuality(owner,26,0.2,'cross');
 const ordinary=e.eraDeliveryQuality(owner,26,0.2,'progressive_pass');owner.attributes.crossing=20;
 assert.ok(e.eraDeliveryQuality(owner,26,0.2,'cross')-low>0.2);
 assert.equal(e.eraDeliveryQuality(owner,26,0.2,'progressive_pass'),ordinary);
 assert.ok(e.eraDeliveryQuality(owner,26,0,'cross')>e.eraDeliveryQuality(owner,26,1,'cross'));
 const action={type:'pass',from:owner,teamSide:side,origin:{x:owner.x,y:owner.y},target:{x:runner.x,y:runner.y},targetPlayer:runner,inaccurate:false,quality:0.8,targetKind:'contest',route:'cross',offsideCandidateIds:[]};
 ball(87.5,20.5);e.state.activeBallAction=action;e.random=()=>0;
 assert.ok(e.eraFlightHeight(action)>3);
 assert.equal(e.detectPassOutcome(action).length,0,'cannot intercept at apex even with favourable roll');
 assert.equal(e.state.activeBallAction,action);
 assert.equal(e.eraFlightHeight({...action,route:'cutback'}),0);
 ball(93,34);place(defender,94,34);
 e.random=()=>0.1;const duel=e.detectPassOutcome(action);
 assert.equal(duel[0].type,'aerial_duel');assert.equal(duel[0].outcome,'attacker_wins');assert.equal(e.state.ball.owner,runner);
 assert.equal(e.state.possession.lastSuccessfulPassRoute,'cross');
 ball(93,34);e.state.activeBallAction={...action};e.random=()=>0.8;
 const clearance=e.detectPassOutcome(e.state.activeBallAction);
 assert.equal(clearance[0].outcome,'defender_wins');assert.equal(e.state.ball.owner,defender);
 ball(93,34);e.state.activeBallAction={...action};e.random=()=>0.99;
 const loose=e.detectPassOutcome(e.state.activeBallAction);
 assert.equal(loose[0].outcome,'loose_second_ball');assert.equal(e.state.ball.owner,null);assert.ok(e.state.secondBall);
 // A player flagged at the kick cannot win a header to bypass offside.
 ball(93,34);e.state.activeBallAction={...action,offsideCandidateIds:[runner.id]};
 assert.equal(e.detectPassOutcome(e.state.activeBallAction)[0].type,'offside');
 e.state.phase='open_play';e.state.restart=null;
 // Keeper cannot claim a grounded cutback and gets only one attempt at a reachable delivery.
 place(keeper,97,34);ball(93,34);const fresh={...action};
 e.state.activeBallAction=fresh;
 let rolls=0;e.random=()=>{rolls++;return 0.99;};
 assert.equal(e.detectGoalkeeperSetPieceAction({...fresh,route:'cutback'}),null);
 assert.equal(rolls,0);
 assert.equal(e.detectGoalkeeperSetPieceAction(fresh),null);
 assert.equal(rolls,1);assert.equal(e.detectGoalkeeperSetPieceAction(fresh),null);assert.equal(rolls,1);
 const claim={...action};e.state.activeBallAction=claim;e.random=()=>0;
 assert.equal(e.detectGoalkeeperSetPieceAction(claim).type,'goalkeeper_claim');assert.equal(e.state.ball.owner,keeper);
 // Same defender cannot spam tackle attempts on the same instant.
 place(owner,60,34);place(defender,61,34);place(keeper,100,34);
 e.state.ball.owner=owner;e.state.activeBallAction=null;
 e.random=()=>0.99;assert.equal(e.detectTackleOrFoul(owner)[0].type,'challenge');
 assert.ok(defender.actionCooldown>=1.8);assert.deepEqual(e.detectTackleOrFoul(owner),[]);
 defender.actionCooldown=0;e.random=()=>0.1;
 const foulOrTackle=e.detectTackleOrFoul(owner);
 assert.equal(foulOrTackle[0].type,'challenge');assert.equal(foulOrTackle[1].type,'tackle');
 assert.equal(e.state.ball.owner,defender);
}
console.log('Crossing skill, airborne interception, legal aerial contests, single keeper attempt and paced challenges passed in both halves/directions');
let crosses=0,inaccurate=0,aerial=0,claims=0,challenges=0,tackles=0,fouls=0;
for(const seed of [42,43,44,45,46,47]){
 const s=new SpatialSession(seed,12,12,1200);s.start();let done=false;
 for(let i=0;i<40000;i++){
  const b=s.step(1),f=b.frames.at(-1);
  if(f)for(const ev of f.events){
    if(ev.kind==='pass'&&ev.outcome?.startsWith('cross')){crosses++;if(ev.outcome.endsWith('inaccurate'))inaccurate++;}
    if(ev.kind==='aerial_duel')aerial++;
    if(ev.kind==='goalkeeper_claim'&&ev.outcome==='cross')claims++;
    if(ev.kind==='challenge')challenges++;
    if(ev.kind==='tackle')tackles++;
    if(ev.kind==='foul')fouls++;
  }
  if(b.gate==='halftime'||b.gate==='substitution')s.resume();
  if(b.gate==='ended'){done=true;break;}
 }assert.ok(done);
}
console.log(JSON.stringify({crosses,inaccurate,aerial,claims,challenges,tackles,fouls}));
// FM13F's back line and transition recovery add contested possession: FM13E 1110, FM13F 1221
// (1170-1233 across tuning variants). The ceiling still catches a return to challenge spam.
assert.ok(crosses>=5&&aerial>=1&&challenges>50&&challenges<1300&&tackles>10);
