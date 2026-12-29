// Targeted tests against pinned, patched engine in both directions.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const commentary=vm.createContext({});
vm.runInContext(readFileSync('../fm-commentary.js','utf8'),commentary);
const writer=vm.runInContext('commentaryWriter',commentary);
import {Position} from './enums/Position.ts';
import {SpatialSession} from './spatial-adapter.ts';
for(const period of [1,2])for(const side of ['home','away']){
 const s=new SpatialSession(42,12,12,120);s.start();
 const e=(s as any).engine;e.state.period=period;e.state.phase='open_play';
 const ours=e.state.players.filter((p:any)=>p.side===side),theirs=e.state.players.filter((p:any)=>p.side!==side);
 const d=(side==='home')===(period===1)?1:-1;
 const x=(progress:number)=>d===1?progress:105-progress;
 const shooter=ours.find((p:any)=>p.role===Position.LF),keeper=theirs.find((p:any)=>p.role===Position.GK),defender=theirs.find((p:any)=>p.role===Position.LCB);
 const place=(p:any,px:number,y:number)=>{p.x=x(px);p.y=y;p.target={x:p.x,y:p.y};p.actionCooldown=0;};
 ours.forEach((p:any)=>place(p,25,5));theirs.forEach((p:any)=>place(p,70,65));
 place(shooter,92,34);place(keeper,101,34);
 e.state.ball.owner=shooter;e.state.ball.x=shooter.x;e.state.ball.y=shooter.y;e.state.activeBallAction=null;e.state.secondBall=null;
 const central=e.eraKeeperAnchor(keeper,shooter);
 assert.ok(Math.abs(central.x-x(105))>4&&Math.abs(central.y-34)<0.1,'close down central attacker');
 place(shooter,92,15);const wide=e.eraKeeperAnchor(keeper,shooter);
 assert.ok(wide.y<34&&wide.y>29,'shift toward near post');
 place(shooter,103,34);assert.ok(Math.abs(e.eraKeeperAnchor(keeper,shooter).x-x(105))<2);
 const dribble=e.dribbleIntent(shooter).target;assert.ok(Math.abs(dribble.x-x(105))>=5);
 place(shooter,105,34);e.random=()=>0;
 assert.notEqual(e.intentForBallOwner(shooter).type,'shoot','no shot from goal line');
 place(shooter,90,34);const distance=e.distance(shooter,{x:x(105),y:34});
 shooter.attributes.finishing=2;const poor=e.shotQuality(shooter,distance,'central_combination');
 shooter.attributes.finishing=20;assert.ok(e.shotQuality(shooter,distance,'central_combination')>poor+0.15);
 e.random=()=>0.98;
 const errLow=Math.abs(e.eraShotTarget(shooter,{x:x(105),y:34},0.2).y-34);
 const errHigh=Math.abs(e.eraShotTarget(shooter,{x:x(105),y:34},0.8).y-34);
 assert.ok(errHigh<errLow/2);
 const action={type:'shot',from:shooter,teamSide:side,origin:{x:shooter.x,y:shooter.y},target:{x:x(105),y:36},quality:0.55,chanceQuality:0.55,route:'central_combination',inaccurate:false,offsideCandidateIds:[]};
 place(keeper,102,36);keeper.attributes.reflexes=4;
 const weak=e.eraSaveChance(keeper,action,36);keeper.attributes.reflexes=20;
 const skilled=e.eraSaveChance(keeper,action,36);assert.ok(skilled>weak+0.15);
 place(keeper,102,44);assert.ok(e.eraSaveChance(keeper,action,36)<skilled-0.2);
 place(keeper,102,36);keeper.attributes.handling=2;const spill=e.eraSpillChance(keeper,action);
 keeper.attributes.handling=20;assert.ok(e.eraSpillChance(keeper,action)<spill-0.15);
 // Keeper tracks the projected shot while other players remain in open play.
 e.state.ball.owner=null;e.state.activeBallAction=action;e.state.ball.x=x(97);e.state.ball.y=35;
 e.decidePlayerIntents();assert.ok(Math.abs(keeper.currentIntent.target.x-x(105))<=8&&keeper.currentIntent.type==='hold_shape');
 // A defender between the tick's endpoints can block the shot; a failed attempt is not rerolled.
 place(defender,94,34.5);e.state.ball.x=x(98);e.state.ball.y=35;e.state.ball.velocity={x:d*33.5,y:4};
 e.random=()=>0.99;assert.equal(e.detectShotBlock(action),null);
 e.random=()=>0;assert.equal(e.detectShotBlock(action),null);
 const newShot={...action};e.state.activeBallAction=newShot;
 assert.equal(e.detectShotBlock(newShot).type,'blocked_shot');assert.ok(Math.abs(e.state.ball.x-defender.x)<2);
 // An overshooting tick may be outside the post even though the crossing point was inside.
 place(defender,70,60);place(keeper,102,34);
 e.state.ball.x=x(108);e.state.ball.y=38.1;e.state.ball.velocity={x:d*30,y:10};
 e.state.activeBallAction={...action,target:{x:x(105),y:37.1}};e.state.secondBall=null;e.random=()=>0.999;
 const scored=e.detectShotOutcome(e.state.activeBallAction);
 assert.equal(scored[0].type,'goal');assert.ok(Math.abs(scored[0].position.y-37.1)<0.01);
 keeper.onPitch=false;assert.equal(e.goalkeeperFor(keeper.side),null,'no ghost saves from inactive keeper');
 keeper.onPitch=true;
 // The real engine has no ordinary shot event for a direct free kick. Ensure its
 // emitted kick + goal produce one attempt and one shot on target, in either direction.
 place(shooter,86,34);place(keeper,103,34);
 e.state.restart={teamSide:side,position:{x:shooter.x,y:34},freeKickKind:'direct'};
 e.state.ball.owner=shooter;e.state.ball.x=shooter.x;e.state.ball.y=34;e.random=()=>0.1;
 const kick=e.executeFreeKick();
 assert.equal(kick.type,'free_kick');assert.equal(kick.outcome,'direct_free_kick');
 e.state.ball.x=x(106);e.state.ball.y=34;e.state.ball.velocity={x:d*30,y:0};e.random=()=>0.999;
 const result=e.detectShotOutcome(e.state.activeBallAction);
 assert.equal(result[0].type,'goal');assert.equal(result[0].outcome,'direct_free_kick_goal');
 const w=writer({home:'Home',away:'Away'});
 for(const ev of [kick,...result])w.describe({kind:ev.type,time:ev.time,side:ev.teamSide,actorId:ev.playerId,targetId:ev.secondaryPlayerId,position:{x:ev.position.x/105,y:ev.position.y/68},score:ev.score,outcome:ev.outcome},(id:any)=>id,()=>side);
 assert.equal(w.stats[side].shots,1);assert.equal(w.stats[side].onTarget,1);
}
console.log('Keeper angles, goal-line dribble cap, finishing, save/handling attributes, continuous shot blocks and line-crossing geometry passed in both directions');
