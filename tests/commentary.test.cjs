'use strict';
// FM24 match commentary: the graphical match's words, from engine events.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function load(){
 const ctx=vm.createContext({document:{createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({width:0})})})}});
 for(const f of ['fm-commentary.js','fm-spatial-playback.js','fm-match-timeline.js','fm-match-renderer.js','fm-match-presentation.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
 return code=>vm.runInContext(code,ctx);
}
const NAMES={h9:'Rush',h8:'Barnes',h7:'Beardsley',h5:'Hansen',h1:'Grobbelaar',a9:'Sharp',a5:'Ratcliffe',a1:'Southall'};
const SIDE=id=>id[0]==='h'?'home':'away';
// Home keeper at the left goal, so home attack the right-hand goal (x=1).
const KEEPERS={time:0,players:[{id:'h1',side:'home',role:'GK',x:.03,y:.5},{id:'a1',side:'away',role:'GK',x:.97,y:.5}],ball:{ownerId:null}};
function writer(g){const w=g('commentaryWriter')({home:'Liverpool',away:'Everton'});w.observe(KEEPERS,SIDE);
 const say=(kind,o={})=>w.describe({kind,time:o.time??100,side:o.side??'home',actorId:o.actor??null,targetId:o.target??null,position:o.position??{x:.9,y:.5},score:o.score??{home:0,away:0},outcome:o.outcome??null},id=>NAMES[id],SIDE);
 return {w,say};}

test('set pieces are said once and engine words never reach the listener',()=>{
 const {say}=writer(load());
 const award=say('corner',{outcome:'goal_line'}),kick=say('corner',{actor:'h8',outcome:'far_post'});
 assert.match(award.text,/^(Corner to Liverpool|Liverpool win a corner|It's turned behind for a Liverpool corner)\.$/);assert.equal(award.priority,2);
 assert.equal(kick.priority,0,'the corner kick itself is not announced again');assert.equal(kick.text,'Barnes takes the corner to the far post.');
 const foul=say('foul',{side:'away',actor:'a5',target:'h9',outcome:'late_challenge',position:{x:.5,y:.5}});
 assert.equal(foul.text,'Foul by Ratcliffe on Rush. Free kick to Liverpool.');
 assert.equal(say('free_kick',{outcome:'foul'}).priority,0,'the free kick award is said with its foul');
 assert.equal(say('injury',{actor:'h9',outcome:'knock'}).text,'Rush takes a knock but carries on.');
 for(let t=0;t<6;t++)assert.match(say('offside',{actor:'h9',time:t}).text,/^(Rush is caught offside\.|The flag goes up: Rush is offside\.|Rush strays offside, and it's a free kick to Everton\.)$/);
 assert.equal(say('injury',{actor:'h9',outcome:'forced'}).text,'Rush is hurt and cannot carry on.');
 for(const kind of ['dribble','second_ball','recovery','challenge','throw_in','goal_kick'])assert.equal(say(kind,{actor:'h9'}).priority,0,kind+' stays off the commentary');
});
test('a dangerous free kick is judged from the goal the fouled side attacks',()=>{
 const {say}=writer(load());
 // Everton foul 20 yards from Everton's goal (x=1): dangerous for Liverpool.
 assert.match(say('foul',{side:'away',actor:'a5',target:'h9',position:{x:.83,y:.5}}).text,/Free kick to Liverpool, in a dangerous position\./);
 // The same foul 20 yards from Liverpool's own goal is not.
 assert.doesNotMatch(say('foul',{side:'away',actor:'a5',target:'h9',position:{x:.17,y:.5}}).text,/dangerous/);
});
test('chances carry their build-up, the passer and the distance; blocks name the right players',()=>{
 const {say}=writer(load());
 say('pass',{actor:'h8',target:'h9',time:90});
 const shot=say('shot',{actor:'h9',outcome:'cutback',time:93,position:{x:.9,y:.5}});
 assert.match(shot.text,/^Rush (meets|arrives to meet) Barnes's (cutback|pull-back) and (shoots|fires in a shot|strikes it) from 11 yards\.$/);assert.equal(shot.priority,3);
 const block=say('blocked_shot',{side:'away',actor:'a5',time:94});
 assert.match(block.text,/^Rush's shot is (blocked|charged down) by Ratcliffe\.$/,'the shooter and the blocker, not the blocker\'s team as the shooter');
 assert.ok(block.short&&!block.short.includes('Rush'),'joined to the shot line, the shooter is not named twice');
 // No pass to go on: no made-up "team-mate".
 const alone=say('shot',{actor:'h7',outcome:'central_combination',time:300});assert.doesNotMatch(alone.text,/team-mate|\{p\}/);
 // A header from a won aerial duel.
 say('aerial_duel',{actor:'h9',outcome:'attacker_wins',time:400});
 assert.match(say('shot',{actor:'h9',outcome:'cross',time:401}).text,/heads at goal|gets his head to it/);
 assert.match(say('miss',{position:{x:1.01,y:.52},time:402}).text,/^The header goes just wide\.$/);
 // Saves are graded.
 say('shot',{actor:'a9',side:'away',time:500,position:{x:.1,y:.5}});
 assert.match(say('save',{actor:'h1',outcome:'close_down_one_v_one',time:501}).text,/Grobbelaar/);
 say('shot',{actor:'a9',side:'away',time:600,position:{x:.1,y:.5}});
 assert.match(say('save',{actor:'h1',outcome:'goalkeeper_spill',time:601}).text,/loose/);
});
test('goals are told in their score context, with hat-tricks and late winners',()=>{
 const {w,say}=writer(load());
 const goal=(actor,side,score,time=600,outcome='second_ball_goal')=>say('goal',{actor,side,score,time,outcome}).text;
 assert.match(goal('h9','home',{home:1,away:0}),/^GOAL! Rush .*\. Liverpool lead\. Liverpool 1, Everton 0\.$/);
 assert.match(goal('a9','away',{home:1,away:1}),/That's the equaliser\. Liverpool 1, Everton 1\.$/);
 assert.match(goal('h9','home',{home:2,away:1},5200),/A late goal, and Liverpool are in front\. His second of the match\./);
 assert.match(goal('h9','home',{home:3,away:1}),/Liverpool extend their lead\. A hat-trick for Rush!/);
 assert.match(goal('a9','away',{home:3,away:2}),/A goal back for Everton\./);
 assert.equal(say('goal',{actor:'h9',side:'home',score:{home:4,away:2},outcome:'goal'}).priority,6);
 assert.doesNotMatch(JSON.stringify(w.stats),/null|NaN/);
});
test('penalties count as shots, and the summary gives shots, corners and possession',()=>{
 const g=load(),{w,say}=writer(g);
 assert.equal(say('penalty',{actor:'h9',outcome:'penalty_foul'}).text,'Penalty to Liverpool!');
 assert.equal(say('penalty',{actor:'h9',outcome:'goal',score:{home:1,away:0}}).priority,0,'the goal line that follows says it');
 say('penalty',{actor:'a9',side:'away',outcome:'miss'});
 say('corner',{outcome:'goal_line'});say('corner',{outcome:'goal_line',side:'away'});say('corner',{outcome:'goal_line'});
 say('shot',{actor:'h7',time:900});say('save',{actor:'a1',side:'away',time:901});
 // Liverpool have the ball for 60 seconds, Everton for 20.
 const at=(time,ownerId)=>w.observe({time,players:KEEPERS.players,ball:{ownerId}},SIDE);
 at(1000,'h9');at(1060,'a9');at(1080,'a9');
 assert.equal(w.summary(),'Shots: Liverpool 2 (2 on target), Everton 1 (0 on target). Corners: 2–1. Possession: 75%–25%.');
 // A restored match has not seen its earlier events, so it shows no statistics rather than wrong ones.
 const restored=g('(f)=>spatialPlayback("home",f,true,{home:"Liverpool",away:"Everton"})')({time:1800,period:2,score:{home:2,away:0},players:KEEPERS.players,events:[],ball:{ownerId:null}});
 assert.equal(restored.summary(),'');
});
test('direct free kicks are shots, whether scored, saved, blocked or missed',()=>{
 const {w,say}=writer(load());
 // Two open-play goals plus seven other open-play attempts previously gave 9 (2 on target).
 for(let i=1;i<=2;i++){
  say('shot',{actor:'h9',time:100*i});
  say('goal',{actor:'h9',time:100*i+1,score:{home:i,away:0}});
 }
 for(let i=0;i<7;i++){
  say('shot',{actor:'h7',time:300+i*4});
  say('miss',{actor:'h7',time:301+i*4});
 }
 say('free_kick',{outcome:'foul',time:400});
 say('free_kick',{actor:'h8',outcome:'indirect_free_kick',time:401});
 const kick=say('free_kick',{actor:'h8',outcome:'direct_free_kick',time:500});
 assert.equal(kick.priority,3);assert.match(kick.text,/Barnes.*free kick/);
 say('goal',{actor:'h8',outcome:'direct_free_kick_goal',time:501,score:{home:3,away:0}});
 assert.match(w.summary(),/Liverpool 10 \(3 on target\), Everton 0 \(0 on target\)/);
 for(const kind of ['save','miss','blocked_shot']){
  say('free_kick',{actor:'a9',side:'away',outcome:'direct_free_kick',time:600});
  say(kind,{actor:kind==='save'?'h1':kind==='miss'?'a9':'h5',side:kind==='miss'?'away':'home',time:601});
 }
 assert.match(w.summary(),/Everton 3 \(1 on target\)/);
});
test('the engine penalty save and rebound outcome names are narrated as saves, and goals are not double-counted',()=>{
 const {w,say}=writer(load());
 for(const outcome of ['save','save_rebound'])assert.match(say('penalty',{actor:'h9',outcome}).text,/saved!/);
 assert.match(say('penalty',{actor:'h9',outcome:'miss'}).text,/missed!/);
 say('penalty',{actor:'h9',outcome:'goal',score:{home:1,away:0}});
 say('goal',{actor:'h9',outcome:'penalty_goal',score:{home:1,away:0}});
 assert.match(w.summary(),/Liverpool 4 \(3 on target\)/);
});
test('the bridge hands the writer\'s lines to the presentation, said in whole minutes',()=>{
 const g=load(),frame=(time,events,score={home:0,away:0})=>({time,period:1,phase:'open_play',score,ball:{x:.5,y:.5,ownerId:null},players:[...KEEPERS.players,{id:'h9',side:'home',name:'Rush',role:'ST',x:.8,y:.5},{id:'a5',side:'away',name:'Ratcliffe',role:'CB',x:.85,y:.5}],events});
 const ev=(kind,time,side,actorId,o={})=>({kind,time,side,actorId,targetId:null,position:{x:.9,y:.5},score:{home:0,away:0},outcome:null,...o});
 const bridge=g('(f)=>spatialPlayback("home",f,false,{home:"Liverpool",away:"Everton"})')(frame(0,[]));
 const [shot]=bridge.consume(frame(40,[ev('shot',40,'home','h9')]));
 assert.equal(shot.priority,3);assert.equal(g('commentaryLine')(shot,{home:'Liverpool',away:'Everton'},'home'),'1 minute. '+shot.text);
 const [block]=bridge.consume(frame(41,[ev('blocked_shot',41,'away','a5')]));assert.match(block.text,/^Rush's shot is/);
 assert.ok(block.short);
 // The same events always give the same words.
 const again=g('(f)=>spatialPlayback("home",f,false,{home:"Liverpool",away:"Everton"})')(frame(0,[]));
 assert.equal(again.consume(frame(40,[ev('shot',40,'home','h9')]))[0].text,shot.text);
});
