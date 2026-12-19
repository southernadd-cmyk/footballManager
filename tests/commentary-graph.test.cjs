'use strict';
// The commentary graph (docs/COMMENTARY-GRAPH.md): phase lines, momentum, time beats and callbacks,
// all from engine events, short enough for text to speech, and spoken only in quiet spells.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function load(){
 const ctx=vm.createContext({document:{createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({width:0})})})}});
 for(const f of ['fm-commentary.js','fm-spatial-playback.js','fm-match-timeline.js','fm-match-renderer.js','fm-match-presentation.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
 return code=>vm.runInContext(code,ctx);
}
const NAMES={h9:'Rush',h8:'Barnes',h7:'Beardsley',h5:'Hansen',h4:'Nicol',h1:'Grobbelaar',a9:'Sharp',a8:'Cottee',a5:'Ratcliffe',a4:'Watson',a1:'Southall'};
const SIDE=id=>id[0]==='h'?'home':'away';
// Home keeper at the left goal, so home attack the right-hand goal (x=1) and away attack x=0.
const KEEPERS={time:0,players:[{id:'h1',side:'home',role:'GK',x:.03,y:.5},{id:'a1',side:'away',role:'GK',x:.97,y:.5}],ball:{ownerId:null}};
function writer(g){
 const w=g('commentaryWriter')({home:'Liverpool',away:'Everton'});w.observe(KEEPERS,SIDE);
 const say=(kind,o={})=>w.describe({kind,time:o.time??100,clockTime:o.clock,side:o.side??'home',actorId:o.actor??null,targetId:o.target??null,
  position:o.position??{x:.5,y:.5},score:o.score??{home:0,away:0},outcome:o.outcome??null},id=>NAMES[id],SIDE);
 return {w,say};
}
const words=t=>t.replace(/Liverpool|Everton/g,'Team').split(/\s+/).filter(Boolean).length;

test('phase lines follow the edges of play: build-up, attack, a quick break and a clearance',()=>{
 const g=load(),{say}=writer(g);
 // Home win the ball in their own half and play forward: contest → build-up.
 assert.equal(say('recovery',{actor:'h5',time:100,position:{x:.2,y:.5}}).aside,undefined,'winning the ball in midfield is not announced');
 const forward=say('pass',{actor:'h5',target:'h8',outcome:'switch_of_play',time:103,position:{x:.3,y:.3}});
 assert.match(forward.aside.text,/Hansen (switches the play|swings it out to the far side)\.|A long crossfield ball from Hansen\./);
 assert.equal(forward.priority,0,'the pass itself stays off the commentary');
 // Into the last third: build-up → attack, but the next line waits for the phase gap.
 assert.equal(say('receive',{actor:'h9',time:120,position:{x:.8,y:.5}}).aside,undefined,'too soon after the last line');
 // Away win it in their own third while home attack: attack → cleared, named for the tackler.
 const cleared=say('tackle',{side:'away',actor:'a5',time:170,position:{x:.85,y:.5}});
 assert.match(cleared.aside.text,/Ratcliffe/);
 // Away win it in their own half and are in the last third within eight seconds: a break.
 say('pass',{side:'home',actor:'h4',outcome:'lateral_support',time:400,position:{x:.6,y:.5}});
 say('interception',{side:'away',actor:'a4',time:401,position:{x:.6,y:.5}});
 const brk=say('receive',{side:'away',actor:'a9',time:406,position:{x:.2,y:.5}});
 assert.match(brk.aside.text,/^(Everton break quickly!|Everton on the break!|A swift break from Everton\.)$/);
 // Winning it in the other side's half is not a break.
 const {say:say2}=writer(g);
 say2('interception',{side:'away',actor:'a4',time:500,position:{x:.3,y:.5}});
 assert.doesNotMatch(say2('receive',{side:'away',actor:'a9',time:503,position:{x:.2,y:.5}}).aside?.text||'',/break/);
 // An inaccurate pass moves nothing.
 assert.equal(say2('pass',{actor:'h5',outcome:'through_ball_inaccurate',time:600,position:{x:.3,y:.5}}).aside,undefined);
});

test('graph lines never go with a chance, card or set piece, and stay short',()=>{
 const {say}=writer(load());
 say('recovery',{actor:'h5',time:100,position:{x:.2,y:.5}});
 for(const kind of ['shot','save','miss','foul','corner','yellow_card','offside'])
  assert.equal(say(kind,{actor:'h9',time:1000+kind.length,position:{x:.8,y:.5},outcome:kind==='corner'?'goal_line':null}).aside,undefined,kind);
 const g=load(),src=g('[PHASE_LINES,MOMENTUM_LINES,BEATS,ASIDE_WORDS]'),[phase,momentum,beats,limit]=src;
 const all=[];const walk=x=>Array.isArray(x)?all.push(...x):typeof x==='object'&&Object.values(x).forEach(walk);
 walk(phase);walk(momentum);for(const b of beats)for(const k of ['level','drawn','lead','lead2'])if(b[k])all.push(...b[k]);
 for(const line of all){
  const t=line.replace(/\{[TOLB]\}/g,'Team').replace(/\{[ab]\}/g,'Name');
  assert.ok(words(t)<=limit,'short enough to speak quickly: '+line);
  assert.doesNotMatch(t,/\{|\}|  /);
 }
});

test('time beats are said once each, with the score, in their own half',()=>{
 const {say}=writer(load());
 const quiet=(clock,score={home:0,away:0})=>say('pass',{actor:'h5',outcome:'lateral_support',time:clock,clock,score,position:{x:.4,y:.5}}).aside?.text;
 assert.equal(quiet(14*60),undefined);
 assert.match(quiet(15*60+5),/^(A quarter of an hour gone, and no score\.|Fifteen minutes played\. Still goalless\.)$/);
 assert.doesNotMatch(quiet(16*60)||'',/quarter of an hour|Fifteen minutes/,'once only');
 // A beat that could not be said within five minutes is dropped, not said late.
 assert.doesNotMatch(quiet(36*60)||'',/Half an hour/);
 say('goal',{actor:'h9',time:40*60,clock:40*60,score:{home:1,away:0},outcome:'second_ball_goal'});
 assert.match(quiet(43*60+10,{home:1,away:0}),/^Not long to half time\. Liverpool lead\.$/);
 // A second-half beat waits for the second half, even in first-half stoppage time.
 say('half_time',{time:46*60,clock:46*60});
 assert.equal(quiet(46*60+30,{home:1,away:0}),undefined);
 say('goal',{actor:'a9',side:'away',time:70*60,clock:70*60,score:{home:1,away:1},outcome:'second_ball_goal'});
 assert.match(quiet(75*60+1,{home:1,away:1}),/^Fifteen minutes left, and all square\.$/);
 say('goal',{actor:'h9',time:80*60,clock:80*60,score:{home:2,away:1},outcome:'second_ball_goal'});
 assert.match(quiet(85*60+1,{home:2,away:1}),/Liverpool hang on|Everton need a goal/);
 assert.match(quiet(91*60,{home:2,away:1}),/stoppage time/i);
});

test('restarts after a goal say what the goal means for the side kicking off',()=>{
 const {say}=writer(load());
 say('goal',{actor:'h9',time:600,score:{home:1,away:0},outcome:'second_ball_goal'});
 assert.match(say('kickoff',{side:'away',actor:'a9',time:605,score:{home:1,away:0}}).aside.text,/^Everton (restart, a goal down|kick off, needing a reply)\.$/);
 say('goal',{actor:'a9',side:'away',time:900,score:{home:1,away:1},outcome:'second_ball_goal'});
 assert.match(say('kickoff',{actor:'h9',time:905,score:{home:1,away:1}}).aside.text,/^Liverpool (restart\. All square again|kick off, level once more)\.$/);
 // A kick-off that is not after a goal says nothing, except the start of the second half.
 assert.equal(say('kickoff',{actor:'h9',time:0}).aside,undefined);
});

test('callbacks count what really happened: shots, saves, corners, fouls and bookings',()=>{
 const {say}=writer(load());
 const shots=[1,2,3].map(i=>say('shot',{actor:'h9',time:100*i,position:{x:.85,y:.5}}).text);
 assert.doesNotMatch(shots[1],/second shot/);assert.match(shots[2],/ His third shot of the match\.$/);
 for(const i of [1,2])say('save',{side:'away',actor:'a1',time:1000+i});
 assert.match(say('save',{side:'away',actor:'a1',time:1003}).text,/That's his third save\.$/);
 for(let i=1;i<5;i++)say('corner',{outcome:'goal_line',time:2000+i});
 assert.match(say('corner',{outcome:'goal_line',time:2005}).text,/Their fifth of the match\.$/);
 say('foul',{side:'away',actor:'a5',target:'h9',time:3000});
 assert.match(say('foul',{side:'away',actor:'a5',target:'h9',time:3100}).text,/His second foul\.$/);
 say('yellow_card',{side:'away',actor:'a5',time:3101,outcome:'reckless_tackle'});
 assert.match(say('foul',{side:'away',actor:'a5',target:'h9',time:3200}).text,/And he's already booked!$/);
 // Another player's foul is his own count.
 assert.doesNotMatch(say('foul',{side:'away',actor:'a4',target:'h9',time:3300}).text,/second|booked/);
});

test('a goal against the run of play is said so, and only then',()=>{
 const {say}=writer(load());
 for(let i=0;i<4;i++)say('shot',{side:'away',actor:'a9',time:1000+i*60,position:{x:.15,y:.5}});
 assert.match(say('goal',{actor:'h9',time:1400,score:{home:1,away:0},outcome:'second_ball_goal'}).text,/Liverpool lead, against the run of play\. Liverpool 1, Everton 0\.$/);
 const {say:say2}=writer(load());
 assert.doesNotMatch(say2('goal',{actor:'h9',time:1400,score:{home:1,away:0},outcome:'second_ball_goal'}).text,/run of play/);
});

test('a restored match makes no callbacks and skips time beats already passed',()=>{
 const {w,say}=writer(load());
 w.restore({home:0,away:0},50*60,2);
 for(let i=1;i<=3;i++)assert.doesNotMatch(say('shot',{actor:'h9',time:3000+i*10,position:{x:.85,y:.5}}).text,/third/);
 const q=clock=>say('pass',{actor:'h5',outcome:'lateral_support',time:clock,clock,position:{x:.4,y:.5}}).aside?.text||'';
 assert.doesNotMatch(q(51*60),/half time|Half an hour|quarter of an hour gone|goalmouth|few and far|scrappy/);
 // Straight after a restore, with nothing seen yet, it never claims a quiet spell.
 const {w:w2,say:say2}=writer(load());w2.restore({home:0,away:0},50*60,2);
 for(const m of [51,52,60])assert.doesNotMatch(say2('pass',{actor:'h5',outcome:'lateral_support',time:m*60,clock:m*60,position:{x:.4,y:.5}}).aside?.text||'',/goalmouth|few and far|scrappy/,'no quiet spell it did not see');
 assert.match(q(60*60+5),/An hour gone/);
});

test('a whole match: deterministic, never the same line twice in six, about one line a minute at most',()=>{
 const g=load();
 function play(){
  const {w,say}=writer(g);let seed=7,score={home:0,away:0},half=1;
  const r=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;
  const kinds=['pass','pass','pass','receive','dribble','recovery','tackle','interception','second_ball','shot','foul','corner'];
  const outcomes={pass:['progressive_pass','through_ball','switch_of_play','line_breaking_pass','lateral_support','cross','cutback_inaccurate'],corner:['goal_line'],shot:['second_ball']};
  const out=[];
  for(let t=0;t<95*60;t+=4){
   if(half===1&&t>=46*60){say('half_time',{time:t,clock:t});half=2;}
   const kind=kinds[Math.floor(r()*kinds.length)],side=r()<.5?'home':'away',o=outcomes[kind];
   const actor=(side==='home'?'h':'a')+[4,5,8,9][Math.floor(r()*4)];
   if(kind==='shot'&&r()<.1){score={...score,[side]:score[side]+1};say('shot',{side,actor,time:t,clock:t,score:{...score,[side]:score[side]-1},position:{x:side==='home'?.9:.1,y:.5}});
    out.push(say('goal',{side,actor,time:t+1,clock:t+1,score,outcome:'second_ball_goal'}));continue;}
   out.push(say(kind,{side,actor,time:t,clock:t,score,outcome:o?o[Math.floor(r()*o.length)]:null,position:{x:r(),y:r()}}));
  }
  w.summary();return out;
 }
 const a=play(),b=play();
 assert.deepEqual(a.map(x=>x.aside?.text||null),b.map(x=>x.aside?.text||null),'the same events give the same words');
 const asides=a.filter(x=>x.aside).map(x=>x.aside.text);
 assert.ok(asides.length>=40&&asides.length<=95*1.1,'a line a minute at most: '+asides.length);
 for(let i=0;i<asides.length;i++)assert.ok(!asides.slice(Math.max(0,i-6),i).includes(asides[i]),'repeated too soon: '+asides[i]);
 assert.deepEqual(asides.filter(t=>/undefined|\{|\}|  /.test(t)),[]);
});

test('the voice speaks a quiet line only in a quiet spell, and never ahead of an event line',()=>{
 const g=load();let speaking=false;const said=[];
 const v=g('commentaryVoice')({speak:t=>{said.push(t);},isSpeaking:()=>speaking,scanMark:()=>null});
 v.offer('Liverpool come forward.',2,0,true);v.tick(10);
 assert.deepEqual(said,['Liverpool come forward.']);
 // Within eight seconds of the last spoken line: not spoken.
 v.offer('Danger here for Everton.',2,3000,true);v.tick(3010);assert.equal(said.length,1);
 // A real line waiting, or the voice still speaking: the quiet line is not offered.
 v.offer('Corner to Liverpool.',2,9000);speaking=true;v.offer('Everton break quickly!',2,9001,true);speaking=false;v.tick(9002);
 assert.deepEqual(said.at(-1),'Corner to Liverpool.');
 // An event line replaces a waiting quiet line.
 speaking=true;v.offer('Liverpool are pressing forward.',2,20000,true);v.tick(20000);
 v.offer('Rush shoots.',3,20001);speaking=false;v.tick(20002);assert.equal(said.at(-1),'Rush shoots.');
 // A quiet line that cannot start within a second and a half is dropped.
 speaking=true;v.offer('Liverpool build from the back.',2,40000,true);v.tick(41600);speaking=false;v.tick(41700);
 assert.notEqual(said.at(-1),'Liverpool build from the back.');
});

test('the presentation shows a graph line without a minute and keeps it out of the match events',()=>{
 const g=load();
 assert.equal(g('commentaryLine')({quiet:true,text:'Liverpool come forward.',priority:2,min:12,minuteLabel:'12',side:'my'},{home:'Liverpool',away:'Everton'},'home'),'Liverpool come forward.');
 const bridge=g('(f)=>spatialPlayback("home",f,false,{home:"Liverpool",away:"Everton"})')({...KEEPERS,events:[],score:{home:0,away:0},period:1});
 const ev=(kind,time,o={})=>({kind,time,side:'home',actorId:'h5',targetId:'h8',position:{x:.3,y:.5},score:{home:0,away:0},outcome:null,...o});
 const out=bridge.consume({...KEEPERS,time:110,period:1,score:{home:0,away:0},events:[ev('recovery',100),ev('pass',103,{outcome:'switch_of_play'})]});
 const aside=out.find(e=>e.kind==='aside');
 assert.ok(aside&&aside.quiet&&aside.priority===2,'the line comes as its own item');
 assert.equal(out.filter(e=>!e.quiet).length,2,'the engine events are unchanged');
});
