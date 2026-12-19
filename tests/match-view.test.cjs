'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const stubCanvas=()=>{const g=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='measureText'?t=>({width:t.length*8}):()=>{},set:(o,k,v)=>{o[k]=v;return true;}});return {getContext:()=>g};};
function load(){
 const ctx=vm.createContext({document:{createElement:stubCanvas}});
 for(const f of ['fm-commentary.js','fm-spatial-playback.js','fm-match-timeline.js','fm-match-renderer.js','fm-match-presentation.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
 return code=>vm.runInContext(code,ctx);
}
const plain=x=>JSON.parse(JSON.stringify(x));
const ev=(kind,time,side,actorId,score,position={x:.5,y:.5})=>({kind,time,side,actorId,targetId:null,position,score,outcome:null});
function frame(time,x,{events=[],score={home:0,away:0},phase='open_play',period=1,ball={x,y:.5,ownerId:'h1'}}={}){
 return {time,phase,period,score,ball,events,players:[{id:'h0',side:'home',name:'Keeper',role:'GK',x:.05,y:.5},{id:'h1',side:'home',name:'Rush',role:'ST',x,y:.5},{id:'a0',side:'away',name:'Southall',role:'GK',x:.95,y:.5}]};
}
// Two halves: goal at 20s with the engine's immediate kick-off repositioning, miss at 60s.
function script(){
 const one={home:1,away:0},a=[],b=[];
 for(let t=1;t<=40;t++){
  if(t===19)a.push(frame(t,.9,{events:[ev('shot',t,'home','h1',{home:0,away:0})],ball:{x:.95,y:.5,ownerId:null}}));
  else if(t===20)a.push(frame(t,.5,{events:[ev('goal',t,'home','h1',one,{x:1.03,y:.5}),ev('kickoff',t,'away','a0',one)],score:one,phase:'kickoff'}));
  else if(t===40)a.push(frame(t,.5,{events:[ev('half_time',t,'home',null,one)],score:one,phase:'half_time',period:2}));
  else a.push(frame(t,t<19?.5+t*.02:.5,{score:t<20?{home:0,away:0}:one}));
 }
 for(let t=41;t<=80;t++)b.push(t===60?frame(t,.5,{events:[ev('miss',t,'home','h1',one,{x:-.02,y:.6})],score:one,period:2,phase:'goal_kick'}):t===80?frame(t,.5,{events:[ev('full_time',t,'home',null,one)],score:one,period:'ended',phase:'full_time'}):frame(t,.5,{score:one,period:2}));
 return [a,b];
}
function player(g,{view='whole',speed='standard',speaking=()=>false,mark=()=>null}={}){
 const [first,second]=script(),said=[],scores=[],texts=[],gates=[],asked=[];let half=0,now=0,fn=null;
 const make=g('(h)=>matchPresentation(h)'),bridge=g('(f)=>spatialPlayback("home",f,false,{home:"Liverpool",away:"Everton"})')(frame(0,.5));
 const prefs={view,speed};
 const p=make({canvas:stubCanvas(),teams:{home:'Liverpool',away:'Everton'},ownSide:'home',prefs,
  requestFrame:f=>{fn=f;return 1;},cancelFrame:()=>{fn=null;},
  step:async()=>{asked.push(half);return half===0?{frames:first.splice(0,10),gate:first.length?'running':'halftime'}:{frames:second.splice(0,10),gate:second.length?'running':'ended'};},
  convert:f=>bridge.consume(f),voice:{speak:t=>said.push(t),isSpeaking:speaking,scanMark:mark},
  onScore:e=>scores.push([e.kind,e.ms,e.os]),onClock(){},onText:l=>texts.push(l[0]),onBoundary:x=>gates.push(x),onError:e=>{throw e;}});
 p.start(frame(0,.5),[]);p.resize(800,400,1);
 const run=async(ms)=>{for(const end=now+ms;now<end&&fn;){now+=50;const f=fn;fn=null;f(now);await null;await null;await null;}};
 return {p,run,said,scores,texts,gates,asked,prefs,next:()=>{half=1;},idle:()=>fn===null};
}

test('FR05 interpolation follows engine frames and cuts instead of sliding on restarts',()=>{
 const g=load();g('var sample=sampleFrames');const s=g('(f,t,b)=>sample(f,t,b)');
 const f=[frame(0,.5),frame(2,.6),frame(3,.1,{phase:'kickoff'})];
 assert.ok(Math.abs(s(f,1).players[1].x-.55)<1e-9);
 assert.equal(s(f,2.9).players[1].x,.6);assert.equal(s(f,3).players[1].x,.1);assert.equal(s(f,3,true).players[1].x,.6);
});
test('FR05 ball reaches the engine goal position before the kick-off frame is shown',()=>{
 const g=load(),s=g('(f,t,b)=>sampleFrames(f,t,b)'),[a]=script();
 assert.ok(Math.abs(s(a,20,true).ball.x-(1+1.8/105))<1e-9,'in the net');assert.equal(s(a,20).ball.x,.5);assert.equal(s(a,19.9).score.home,0);
});
test('FR05 timeline delivers every event frame once in order even for a huge step',()=>{
 const g=load(),t=g('matchTimeline()'),[a,b]=script(),all=a.concat(b),got=[];
 all.forEach(f=>t.push(f,[]));
 for(let i=0;i<50;i++)t.advance(1000).forEach(c=>got.push(c.frame.time));
 assert.deepEqual(got,all.filter(f=>f.events.length).map(f=>f.time));assert.ok(t.size()<60,'history stays bounded');
 assert.throws(()=>t.push(frame(1,.5),[]));
});
test('US08 full presentation stops untimed at half time and full time, with score from events only',async()=>{
 for(const view of ['whole','follow','still','text'])for(const speed of ['relaxed','quick']){
  const h=player(load(),{view,speed});h.p.play();await h.run(120000);
  assert.deepEqual(h.gates,['halftime']);assert.ok(h.idle(),'nothing runs while the manager decides');
  assert.ok(!h.asked.includes(1));await h.run(60000);assert.deepEqual(h.gates,['halftime']);
  h.next();h.p.play();await h.run(120000);assert.deepEqual(h.gates,['halftime','ended']);
  assert.deepEqual(h.scores.filter(s=>s[0]==='goal'),[['goal',1,0]]);
  assert.deepEqual(h.scores.map(s=>s[0]),['shot','goal','kickoff','half_time','miss','full_time']);
  assert.ok(h.texts.some(t=>t?.includes('GOAL! Rush scores. Liverpool lead. Liverpool 1, Everton 0.')),view);
 }
});
test('US08 pause freezes play and the last chance can be replayed without repeating events',async()=>{
 const h=player(load());h.p.play();await h.run(16000);
 const count=h.scores.length;assert.ok(count>=3);h.p.pause();await h.run(5000);assert.equal(h.scores.length,count);assert.ok(h.idle());
 assert.match(h.p.replay(),/^Replay\. .*GOAL! Rush scores/);assert.ok(!h.idle());await h.run(20000);
 assert.ok(h.idle(),'returns to the paused match');assert.equal(h.scores.length,count);
});
test('NFR06 commentary waits for speech, drops stale lines, lets goals interrupt and never starves the scan',()=>{
 const g=load(),said=[];let busy=true,mark='0:1';
 const v=g('(h)=>commentaryVoice(h)')({speak:t=>said.push(t),isSpeaking:()=>busy,scanMark:()=>mark});
 v.offer('corner',2,0);v.tick(100);assert.deepEqual(said,[]);
 busy=false;v.tick(200);assert.deepEqual(said,['corner']);
 v.offer('shot',3,300);v.tick(400);assert.deepEqual(said,['corner'],'scan has not moved yet');
 mark='0:2';v.tick(500);assert.deepEqual(said,['corner','shot']);
 v.offer('late',3,600);v.tick(6000);mark='0:3';v.tick(6100);assert.equal(said.length,2);
 busy=true;v.offer('goal',6,7000);assert.equal(said.at(-1),'goal');
});
test('US19 preferences validate, persist and default to still pictures for reduced motion',()=>{
 const g=load(),store={v:null,getItem(){return this.v;},setItem(_,v){this.v=v;}};
 assert.deepEqual(plain(g('(s,r)=>loadMatchPrefs(s,r)')(store,true)),{speed:'standard',view:'still'});
 g('(s,p)=>saveMatchPrefs(s,p)')(store,{speed:'fast',view:'text'});
 assert.deepEqual(plain(g('(s,r)=>loadMatchPrefs(s,r)')(store,true)),{speed:'fast',view:'text'});
 store.v='{"speed":"constructor","view":9}';assert.deepEqual(plain(g('(s)=>loadMatchPrefs(s)')(store)),{speed:'standard',view:'whole'});
});
test('match clock shows stoppage time',()=>{
 const c=load()('matchClock');assert.equal(c(65,1),'1:05');assert.equal(c(2700,1),'45:00');assert.equal(c(2701,1),'45+1');assert.equal(c(2700,2),'45:00');assert.equal(c(2780,2),'46:20');assert.equal(c(5480,2),'90+2');
});
test('pitch projection keeps every corner on the canvas at supported sizes',()=>{
 const g=load();
 for(const [w,h] of [[990,480],[1400,800],[1330,480],[359,260],[700,600],[620,120]]){
  const r=g('(c,h)=>matchRenderer(c,h)')(stubCanvas(),{});r.resize(w,h,1);
  for(const [x,y] of [[0,0],[105,0],[0,68],[105,68],[-2.2,30],[107.2,38]]){const p=r.project(x,y);assert.ok(p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h,w+'x'+h+' '+x+','+y);}
 }
});
test('presentation modules contain no randomness',()=>{
 for(const f of ['fm-match-timeline.js','fm-match-renderer.js','fm-match-presentation.js'])assert.doesNotMatch(fs.readFileSync(f,'utf8'),/Math\.random|matchRng|Date\.now/);
});

test('display clock resets while timeline remains monotonic',()=>{
 const g=load(),sample=g('sampleFrames'),clock=g('matchClock');
 const a={...frame(2779,.5),clockTime:2779},b={...frame(2780,.5,{period:2}),clockTime:2700},c={...frame(2782,.5,{period:2}),clockTime:2702};
 assert.equal(clock(sample([a,b,c],2779.5).clockTime,1),'45+2');
 assert.equal(clock(sample([a,b,c],2780).clockTime,2),'45:00');
 assert.equal(clock(sample([a,b,c],2781).clockTime,2),'45:01');
});

test('FM13 playback resumes from a restored frame without recounting its events',()=>{
 const g=load();
 const goal=ev('goal',1800,'home','h1',{home:2,away:0});
 const restored={...frame(1800,.7,{events:[goal],score:{home:2,away:0}}),tick:7200};
 assert.throws(()=>g('(f)=>spatialPlayback("home",f)')(restored),/score|Goal/,'a fresh bridge rejects a mid-match frame');
 const bridge=g('(f)=>spatialPlayback("home",f,true)')(restored);
 assert.equal(bridge.initial.length,0,'already-counted events are not replayed');
 assert.deepEqual(plain(bridge.score()),{myG:2,oppG:0});
 const next=bridge.consume(frame(1830,.8,{events:[ev('goal',1830,'away','a0',{home:2,away:1})],score:{home:2,away:1}}));
 assert.equal(next[0].type,'opp-goal');assert.equal(next[0].ms,2);assert.equal(next[0].os,1);
 assert.equal(g('sampleFrames')([restored],1800).tick,7200,'display state carries the frame tick');
});
test('Simulate to full time: finish hands back every unshown event once, even with a step in flight',async()=>{
 for(const watch of [0,1000,6000]){
  const g=load(),[first,second]=script(),shown=[];let fn=null,now=0,release=null;
  const bridge=g('(f)=>spatialPlayback("home",f,false,{home:"Liverpool",away:"Everton"})')(frame(0,.5));
  const p=g('(h)=>matchPresentation(h)')({canvas:stubCanvas(),teams:{home:'Liverpool',away:'Everton'},ownSide:'home',prefs:{view:'whole',speed:'standard'},
   requestFrame:f=>{fn=f;return 1;},cancelFrame:()=>{fn=null;},
   // The second batch is held back, so finish() is called while the engine is still answering.
   step:()=>new Promise(r=>{const reply=()=>r({frames:first.splice(0,10),gate:first.length?'running':'halftime'});if(first.length<40)release=reply;else reply();}),
   convert:f=>bridge.consume(f),voice:{speak(){},isSpeaking:()=>false,scanMark:()=>null},
   onScore:e=>shown.push(e.kind),onClock(){},onText(){},onBoundary(){},onError:e=>{throw e;}});
  p.start(frame(0,.5),[]);p.resize(800,400,1);p.play();
  for(const end=now+watch;now<end&&fn;){now+=50;const f=fn;fn=null;f(now);await null;await null;}
  const done=p.finish();release?.();const rest=await done;
  assert.equal(fn,null,'playback stopped');
  // The caller simulates the rest straight from the engine through the same bridge.
  const later=[...first,...second].flatMap(f=>bridge.consume(f).map(e=>e.kind));
  assert.deepEqual([...shown,...rest.commentary.map(e=>e.kind),...later],['shot','goal','kickoff','half_time','miss','full_time'],'watched '+watch+' ms');
  assert.ok(['running','halftime'].includes(rest.gate));
  assert.deepEqual(plain(bridge.score()),{myG:1,oppG:0});
 }
});

test('a scored penalty, stamped with the new score before its goal, counts once and does not stop the match',()=>{
 const g=load();
 // The exact sequence from a match that failed: penalty (goal) and goal share the new score, then the kick-off.
 const was={home:1,away:1},now={home:2,away:1};
 const bridge=g('(f)=>spatialPlayback("home",f,true)')(frame(3490,.8,{score:was}));
 const pen=ev('penalty',3495,'home','h1',now),goal=ev('goal',3495,'home','h1',now);pen.outcome='goal';goal.outcome='penalty_goal';
 const out=plain(bridge.consume(frame(3495,.5,{events:[pen,goal,ev('kickoff',3495,'away','a0',now)],score:now,phase:'kickoff'})));
 assert.deepEqual(out.map(e=>e.kind),['penalty','goal','kickoff']);
 assert.deepEqual([out[0].ms,out[0].os],[1,1],'the penalty is shown at the score before it');
 assert.deepEqual([out[1].ms,out[1].os],[2,1],'the goal counts it');assert.equal(out[1].type,'goal');
 assert.deepEqual(plain(bridge.score()),{myG:2,oppG:1});
 // The same for the side you are not managing.
 const theirs=g('(f)=>spatialPlayback("away",f,true)')(frame(3490,.8,{score:was}));
 const away=plain(theirs.consume(frame(3495,.5,{events:[pen,goal],score:now})));assert.equal(away[1].type,'opp-goal');assert.deepEqual(plain(theirs.score()),{myG:1,oppG:2});
 // A missed penalty leaves the score alone; a score change with no goal at all is still refused.
 const miss=ev('penalty',3600,'home','h1',now);miss.outcome='saved';
 assert.equal(plain(bridge.consume(frame(3600,.5,{events:[miss],score:now})))[0].kind,'penalty');
 assert.throws(()=>bridge.consume(frame(3700,.5,{events:[ev('shot',3700,'home','h1',{home:3,away:1})],score:{home:3,away:1}})),/Score changed without goal/);
});

