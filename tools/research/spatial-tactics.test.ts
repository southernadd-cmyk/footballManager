// FM13F: club tactics mapping, man/zonal marking, back line and transitions, in both halves and directions.
import assert from 'node:assert/strict';
import {Position} from './enums/Position';
import {SpatialSession,mapTactics,type EraSide} from './spatial-adapter';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

// Every era option reaches the engine.
const side=(tactics:EraSide['tactics']):EraSide=>({name:'X',formation:'4-4-2',players:[],tactics});
const man=mapTactics(side({style:'balanced',marking:'man'})),zonal=mapTactics(side({style:'balanced',marking:'zonal'}));
assert.equal(man.marking,'man');assert.equal(zonal.marking,'zonal');
assert.ok(man.press>zonal.press&&man.compactness<zonal.compactness,'man marking presses harder, less compact');
const attacking=mapTactics(side({style:'attacking'})),defensive=mapTactics(side({style:'defensive'}));
assert.ok(attacking.defensiveLine>zonal.defensiveLine&&zonal.defensiveLine>defensive.defensiveLine,'mentality sets line depth');
assert.ok(defensive.compactness>attacking.compactness,'defensive block is more compact');
assert.equal(mapTactics(side({length:'long'})).style,'direct');assert.ok(mapTactics(side({length:'long'})).tempo>mapTactics(side({length:'short'})).tempo);
assert.equal(mapTactics(side({height:'high'})).focus,'wide');assert.equal(mapTactics(side({height:'ground'})).focus,'central');
assert.ok(mapTactics(side({height:'high'})).width>mapTactics(side({height:'ground'})).width);
console.log('Era tactics mapping: mentality, passing length, passing height and marking reach the engine');

// Half-time mentality change keeps a mapped side's passing and marking.
const ctx=vm.createContext({});
for(const file of ['fm-data.js','fm-era.js'])vm.runInContext(readFileSync('../'+file,'utf8'),ctx);
const fixture=vm.runInContext(`(()=>{const h=makeSquad('Wimbledon',1),a=makeSquad('Liverpool',1);pickFormation(h,'4-4-2');pickFormation(a,'4-4-2');
 return {home:{name:'Wimbledon',formation:'4-4-2',players:h,tactics:{style:'balanced',length:'long',height:'high',marking:'man'}},away:{name:'Liverpool',formation:'4-4-2',players:a,tactics:{style:'attacking',length:'short',height:'ground',marking:'zonal'}}};})()`,ctx);
{
 const s=new SpatialSession(7,12,12,120,fixture);s.start();const e=(s as any).engine;
 assert.equal(e.tactics('home').marking,'man');assert.equal(e.tactics('home').style,'direct');assert.equal(e.tactics('away').focus,'central');
 let paused=false;for(let i=0;i<400&&!paused;i++)paused=s.step(128).gate==='halftime';
 assert.ok(paused);s.resume('defensive','home');
 const t=e.baseTactics.home;
 assert.equal(t.mentality,'defensive');assert.equal(t.marking,'man');assert.equal(t.style,'direct');assert.equal(t.defensiveLine,defensive.defensiveLine);
 console.log('Half-time mentality change keeps passing and marking, resets line depth');
}

const engine=()=>{const s=new SpatialSession(42,12,12,120);s.start();return (s as any).engine;};
const live=(p:any)=>p.onPitch&&!p.redCard;
for(const period of [1,2])for(const ownSide of ['home','away']){
 const e=engine();e.state.period=period;e.state.phase='open_play';
 const d=(ownSide==='home')===(period===1)?1:-1;
 const x=(progress:number)=>d===1?progress:105-progress; // progress towards our attacking goal
 const ours=e.state.players.filter((p:any)=>p.side===ownSide),theirs=e.state.players.filter((p:any)=>p.side!==ownSide);
 const other=ownSide==='home'?'away':'home';
 const place=(p:any,px:number,y:number)=>{p.x=x(px);p.y=y;p.target={x:p.x,y:p.y};p.actionCooldown=0;};
 const give=(p:any)=>{e.state.ball.owner=p;e.state.ball.x=p.x;e.state.ball.y=p.y;e.state.activeBallAction=null;e.state.secondBall=null;};
 ours.forEach((p:any,i:number)=>place(p,30+(i%5)*6,10+(i%4)*14));theirs.forEach((p:any,i:number)=>place(p,55+(i%5)*6,10+(i%4)*14));

 // Man marking: midfielders also pick up runners, and deeper in the field.
 const carrier=ours.find((p:any)=>p.role===Position.LCM);place(carrier,48,34);give(carrier);
 const runners=ours.filter((p:any)=>p!==carrier&&p.role!==Position.GK);runners.forEach((p:any,i:number)=>place(p,42+i,8+i*5));
 e.baseTactics[other]=e.state.tactics[other]={...e.state.tactics[other],marking:'zonal'};
 e.eraAssignChallengers();e.eraAssignMarkers(carrier);
 assert.equal(e.eraMarkers.size,0,'zonal: no tracking in own half of the opponent');
 e.baseTactics[other]=e.state.tactics[other]={...e.state.tactics[other],marking:'man'};
 e.eraAssignMarkers(carrier);
 const markers=[...e.eraMarkers.keys()].map((id:string)=>theirs.find((p:any)=>p.id===id));
 assert.ok(markers.length>=3,'man: runners picked up');
 assert.ok(markers.some((p:any)=>[Position.LM,Position.LCM,Position.RCM,Position.RM].includes(p.role)),'man: midfielders mark too');
 assert.equal(new Set([...e.eraMarkers.values()].map((r:any)=>r.id)).size,e.eraMarkers.size,'one marker per runner');

 // Back line: out of possession the defenders share one line, goal-side of a deep ball.
 e.baseTactics[other]=e.state.tactics[other]={...e.state.tactics[other],marking:'zonal'};
 place(carrier,80,34);give(carrier);e.updateTacticalTargetPositions();
 const line=theirs.filter((p:any)=>[Position.LB,Position.LCB,Position.RCB,Position.RB].includes(p.role));
 // Their goal is the one we attack, so their depth is 105 minus our progress.
 const depths=line.map((p:any)=>105-(d===1?p.target.x:105-p.target.x));
 assert.ok(Math.max(...depths)-Math.min(...depths)<0.01,'flat back line');
 assert.ok(depths.every((v:number)=>v<=105-80-3+0.01),'back line at least 3m goal-side of a deep ball');
 assert.ok(depths.every((v:number)=>v>=5.99),'line does not drop onto the goal line');

 // Transitions. Our side has the ball; their side wins it in open play.
 const reset=()=>{e.eraPossessor=null;e.eraTransition=null;};
 reset();place(carrier,60,34);give(carrier);e.decidePlayerIntents();
 const thief=theirs.find((p:any)=>p.role===Position.RCM);place(thief,60,34);give(thief);
 ours.filter((p:any)=>p!==carrier&&p.role!==Position.GK).forEach((p:any,i:number)=>place(p,66+i,6+i*6));
 place(carrier,58,30);
 // Balanced press: defenders and midfielders caught ahead of the ball sprint back, forwards stay.
 e.baseTactics[ownSide]=e.state.tactics[ownSide]={...e.state.tactics[ownSide],press:50,style:'balanced'};
 e.baseTactics[other]=e.state.tactics[other]={...e.state.tactics[other],tempo:50,style:'balanced'};
 e.decidePlayerIntents();
 assert.ok(e.eraTransition&&e.eraTransition.winner===other,'open-play turnover opens a transition');
 const recovering=ours.filter((p:any)=>p.currentIntent.type==='recover');
 assert.ok(recovering.length>=3&&recovering.every((p:any)=>![Position.LF,Position.RF].includes(p.role)),'recovery sprint, forwards stay up');
 assert.equal(theirs.filter((p:any)=>[Position.LF,Position.RF].includes(p.role)).every((p:any)=>p.currentIntent.type==='make_forward_run'),true,'winners break');
 // Pressing side: a second player counter-presses the new carrier.
 reset();give(carrier);e.decidePlayerIntents();give(thief);
 e.baseTactics[ownSide]=e.state.tactics[ownSide]={...e.state.tactics[ownSide],press:64};
 const helper=ours.find((p:any)=>p.role===Position.LCB);place(helper,61,37);
 e.decidePlayerIntents();
 assert.ok(ours.filter((p:any)=>live(p)&&p.currentIntent.type==='press').length>=2,'counter-press with two players');
 assert.equal(ours.filter((p:any)=>p.currentIntent.type==='recover').length,0,'pressing side does not drop off');
 // The window closes after four seconds, and restarts are not transitions.
 e.state.time+=4.5;e.decidePlayerIntents();assert.equal(e.eraTransition,null);
 reset();give(carrier);e.decidePlayerIntents();e.state.phase='throw_in';give(thief);e.decidePlayerIntents();
 assert.equal(e.eraTransition,null,'restart possession is not a transition');
}
console.log('Man/zonal marking, flat back line and transitions passed in both halves and directions');
