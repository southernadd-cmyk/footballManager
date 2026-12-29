'use strict';
// FM24 match commentary. Turns the graphical engine's raw events into lines a listener can follow:
// teams named, set pieces said once, chances described from their build-up, saves graded, goals put in
// their score context, and a summary with the match statistics. Deterministic: the same events always
// give the same words, so a restored or replayed match reads the same.
// priority: 0 context only (not shown), 1–2 shown, 3+ spoken, 6 interrupts (goals).
const PITCH={length:105,width:68};
const SHOT_WAYS={
 second_ball:['reacts first to the loose ball','pounces on the loose ball','gets to the rebound first'],
 cutback:['meets {p}\'s cutback','arrives to meet {p}\'s pull-back'],
 dribble_cut_inside:['cuts inside','jinks inside his marker'],
 central_combination:['is slipped through by {p}','plays a one-two with {p}'],
 late_midfield_run:['arrives late in the box','makes a late run into the box'],
 cross:['meets {p}\'s cross','gets on the end of {p}\'s cross'],
 set_piece:['meets the {d}','gets on the end of the {d}']
};
const GOAL_WAYS={
 cutback_goal:'turns in {p}\'s cutback',second_ball_goal:'pounces on the loose ball',dribble_cut_inside_goal:'cuts inside and finishes',
 central_combination_goal:'slots it home after a one-two with {p}',late_midfield_run_goal:'arrives late to finish',cross_goal:'finishes {p}\'s cross',
 set_piece_goal:'scores from the {d}',penalty_goal:'sends the keeper the wrong way from the spot',
 direct_free_kick_goal:'curls the free kick in',long_shot_goal:'scores with a long shot'
};
const CORNER_TAKES={near_post:'to the near post',far_post:'to the far post',penalty_spot:'towards the penalty spot',short_corner:'short'};

// The commentary graph (docs/COMMENTARY-GRAPH.md), after The Office's narration graph.
// Nodes are phases of play. The graph moves only on an engine event, and a line is said only on an
// edge listed here, so every line describes something the engine really did. {T} is the side on the
// ball, {O} the other side, {a} the player and {b} the receiver. Lines are short and in a 1990 voice.
const PHASE_LINES={
 // A forward pass from the side's own half or midfield.
 'contest>buildup':{
  through_ball:['{a} plays it over the top.','{a} knocks it in behind.','A ball over the top from {a}.'],
  switch_of_play:['{a} switches the play.','{a} swings it out to the far side.','A long crossfield ball from {a}.'],
  line_breaking_pass:['{a} finds {b} with a good ball.','{a} splits them with a pass to {b}.'],
  progressive_pass:['{T} come forward.','{T} build from the back.','{T} look to get forward.']
 },
 // The side on the ball reaches the last third of the pitch.
 'buildup>attack':['{T} are in around the box.','{T} have men forward now.','Danger here for {O}.','{T} are pressing forward.'],
 'contest>attack':['{T} are in around the box.','{T} have men forward now.','Danger here for {O}.'],
 // Won back in the side's own half and in the last third within eight seconds.
 'turnover>attack':['{T} break quickly!','{T} on the break!','A swift break from {T}.'],
 // An attack ends with the defending side winning the ball in its own third.
 'attack>cleared':{
  tackle:['Good tackle by {a}.','{a} wins it with a fine tackle.','Strong in the tackle, {a}.'],
  interception:['{a} cuts it out.','{a} reads it well and intercepts.'],
  goalkeeper_claim:['{a} comes to claim it.','Safe hands from {a}.'],
  recovery:['{O} clear their lines.','The danger is cleared.','{a} gets it away.']
 },
 // A cross is delivered from the last third.
 'attack>cross':['In comes the cross from {a}.','{a} puts the cross in.','{a} whips it into the box.']
};
// One side on top: by possession and attempts over the last ten minutes of play.
const MOMENTUM_LINES={
 on_top:['{T} are well on top now.','It\'s all {T} at the moment.','{O} can\'t get out of their half.','{T} are pinning {O} back.'],
 back_in:['{T} are coming back into it.','{T} have found a foothold now.'],
 quiet:['Not much goalmouth action lately.','Chances are few and far between.','A scrappy spell, this.']
};
// Time beats, said once each with the score. 'lead' has a side; 'level' does not.
const BEATS=[
 {minute:15,level:['A quarter of an hour gone, and no score.','Fifteen minutes played. Still goalless.'],drawn:['Fifteen minutes gone, all square.'],lead:['A quarter of an hour gone. {L} lead.']},
 {minute:30,level:['Half an hour gone. Still no goals.'],drawn:['Half an hour gone, and it\'s level.'],lead:['Half an hour played. {L} still lead.','Thirty minutes gone, {L} in front.']},
 {minute:43,level:['Not long to half time. Still goalless.'],drawn:['Nearly half time, and all square.'],lead:['Not long to half time. {L} lead.']},
 {minute:60,level:['An hour gone, and still no goal.'],drawn:['An hour gone, and it\'s level.'],lead:['An hour gone. {L} still in front.','Sixty minutes played. {L} lead.']},
 {minute:75,level:['Fifteen minutes left. Still goalless.'],drawn:['Fifteen minutes left, and all square.'],lead:['Fifteen minutes left. {B} need a goal.','A quarter of an hour left. {L} lead.']},
 {minute:85,level:['Five minutes left. Can anyone find a winner?'],drawn:['Five minutes to go, and it\'s level.'],lead:['Five minutes left. {L} hang on.','Five minutes to go. {B} need a goal.'],lead2:['Five minutes left. {L} are cruising.']},
 {minute:91,level:['Into stoppage time. Still no goal.'],drawn:['Into stoppage time, all square.'],lead:['Into stoppage time. {B} are running out of time.','Stoppage time. {L} are nearly there.'],lead2:['Into stoppage time. {L} have this won.']}
];
const BUILDUP_PASSES=['through_ball','switch_of_play','line_breaking_pass','progressive_pass'];
const PHASE_GAP=60,FAMILY_GAP=180,MOMENTUM_GAP=600,MOMENTUM_WINDOW=600;// match seconds
// Graph lines are never longer than this, so text to speech stays quick (tests check every line).
const ASIDE_WORDS=10;
const ORDINAL=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
function commentaryWriter(teams={home:'Home',away:'Away'}){
 const other=s=>s==='home'?'away':'home';
 const stats={home:{shots:0,onTarget:0,corners:0,fouls:0,yellow:0,red:0,offside:0,owned:0},away:{shots:0,onTarget:0,corners:0,fouls:0,yellow:0,red:0,offside:0,owned:0}};
 const goals=new Map(),keeper={};let lastPass={},delivery=null,aerial=null,shot=null,lastTime=null,owner=null,score={home:0,away:0};
 // A stable choice of words: the same event always picks the same variant.
 const pick=(list,e)=>list[Math.abs(Math.round((e.time||0)*7)+String(e.actorId||'').length*13)%list.length];
 const fill=(t,v)=>t.replace('{p}',v.p).replace('{d}',v.d||'set piece');
 // Without a known passer, only the variants that need no name are used.
 const way=(list,v,e)=>{const fit=list.filter(t=>v.p||!t.includes('{p}'));return fit.length?fill(pick(fit,e),v):null;};
 // Distance in yards to the goal a side attacks: the one away from its own goalkeeper, which swaps at half time.
 function yards(pos,side){if(!pos)return null;const goal=side&&keeper[side]!==undefined?(keeper[side]<.5?1:0):null;
  const dx=(goal===null?Math.min(pos.x,1-pos.x):Math.abs(pos.x-goal))*PITCH.length,dy=(pos.y-.5)*PITCH.width;return Math.round(Math.hypot(dx,dy)*1.0936);}
 // Beyond 40 yards the position is not a believable shooting spot, so no distance is given.
 function from(d){return d===null||d>40?'':d>=25?' from '+d+' yards out':d<=8?' from close range':' from '+d+' yards';}
 // Possession: time with the ball, by the side of the player who has it.
 function observe(frame,sideOf){
  if(lastTime!==null&&owner&&frame.time>lastTime)stats[owner].owned+=frame.time-lastTime;
  lastTime=frame.time;const id=frame.ball?.ownerId;owner=id?sideOf(id)||owner:owner;
  for(const p of frame.players||[])if(p.role==='GK'&&p.side)keeper[p.side]=p.x;
 }
 function line(e,nameOf,sideOf){
  const name=id=>nameOf(id)||'A player',team=teams[e.side]||'',side=e.side,t=e.time||0,a=name(e.actorId);
  const s=stats[side];
  switch(e.kind){
   case 'match_start':return {text:'Kick off: '+teams.home+' against '+teams.away+'.',priority:0};
   case 'kickoff':return {text:team+' kick off.',priority:0};
   case 'pass':if(side&&e.targetId)lastPass[side]={from:e.actorId,to:e.targetId,time:t};return {text:e.targetId&&e.targetId!==e.actorId?a+' passes to '+name(e.targetId)+'.':a+' plays the ball on.',priority:0};
   case 'aerial_duel':if(e.outcome==='attacker_wins')aerial={id:e.actorId,time:t};return {text:a+' wins the header.',priority:0};
   case 'corner':
    if(e.outcome==='goal_line'){s.corners++;return {text:pick(['Corner to '+team+'.',team+' win a corner.','It\'s turned behind for '+(/^[AEIOU]/i.test(team)?'an ':'a ')+team+' corner.'],e),priority:2};}
    delivery={kind:'corner',side,time:t,actor:e.actorId};return {text:a+' takes the corner'+(CORNER_TAKES[e.outcome]?' '+CORNER_TAKES[e.outcome]:'')+'.',priority:0};
   case 'free_kick':
    // The engine emits a direct restart shot as a free kick, not a second shot event.
    if(e.outcome==='direct_free_kick'){s.shots++;shot={id:e.actorId,side,d:yards(e.position,side),time:t,headed:false,p:null,setPiece:'free kick'};return {text:a+' strikes the free kick!',priority:3};}
    if(e.outcome==='indirect_free_kick'){delivery={kind:'free kick',side,time:t,actor:e.actorId};return {text:a+' takes the free kick.',priority:0};}
    return {text:'Free kick to '+team+'.',priority:0};// said with the foul or offside it follows
   case 'foul':{s.fouls++;const d=yards(e.position,other(side)),danger=d!==null&&d<=30;
    return {text:'Foul by '+a+(e.targetId?' on '+name(e.targetId):'')+'. Free kick to '+teams[other(side)]+(danger?', in a dangerous position':'')+'.',priority:2};}
   case 'advantage':return {text:'The referee plays advantage.',priority:1};
   case 'offside':s.offside++;return {text:pick([a+' is caught offside.','The flag goes up: '+a+' is offside.',a+' strays offside, and it\'s a free kick to '+teams[other(side)]+'.'],e),priority:2};
   case 'yellow_card':if(e.outcome==='second_yellow')return {text:'Second yellow card for '+a+'.',priority:0};
    s.yellow++;return {text:e.outcome==='reckless_tackle'?pick([a+' is booked for a reckless tackle.','The referee books '+a+' for a late challenge.',a+' goes into the book after a reckless tackle.'],e):a+' is booked.',priority:3};
   case 'red_card':{s.red++;const left=11-s.red,why=e.outcome==='second_yellow'?'a second yellow card':e.outcome==='serious_foul_play'?'serious foul play':e.outcome==='denial_of_goalscoring_opportunity'?'denying a clear goalscoring chance':'a sending-off offence';
    return {text:a+' is sent off for '+why+'! '+team+' are down to '+left+'.',priority:5};}
   case 'injury':return e.outcome==='forced'?{text:a+' is hurt and cannot carry on.',priority:3}:{text:a+' takes a knock but carries on.',priority:1};
   case 'penalty':
    if(e.outcome==='penalty_foul')return {text:'Penalty to '+team+'!',priority:5};
    s.shots++;if(e.outcome!=='miss')s.onTarget++;shot=null;
    if(e.outcome==='goal')return {text:a+' steps up to take the penalty.',priority:0};return {text:a+'\'s penalty is '+(['saved','save','save_rebound'].includes(e.outcome)?'saved!':'missed!'),priority:4};
   case 'shot':{
    s.shots++;const d=yards(e.position,side),p=lastPass[side]&&lastPass[side].to===e.actorId&&t-lastPass[side].time<8?name(lastPass[side].from):null;
    const setPiece=delivery&&delivery.side===side&&t-delivery.time<8?delivery.kind:null,headed=aerial&&aerial.id===e.actorId&&t-aerial.time<3;
    shot={id:e.actorId,side,d,time:t,headed,p,setPiece};
    const ways=SHOT_WAYS[e.outcome],how=ways?way(ways,{p,d:setPiece||'set piece'},e):null;
    const act=headed?pick(['heads at goal','gets his head to it'],e):d!==null&&d>=25&&d<=40?pick(['tries his luck','lets fly'],e):pick(['shoots','fires in a shot','strikes it'],e);
    return {text:a+(how?' '+how+' and '+act:' '+act)+from(headed?null:d)+'.',priority:3};}
   case 'save':{if(shot)stats[shot.side].onTarget++;const by=shot?name(shot.id):'the shot';
    const text=e.outcome==='close_down_one_v_one'?pick(['Great save! '+a+' rushes out to block '+by+'.',a+' comes off his line to smother it. Great goalkeeping!','Brave from '+a+', out quickly to deny '+by+'.'],e)
     :e.outcome==='goalkeeper_spill'?pick([a+' can only parry it, and the ball is loose!',a+' spills it! The ball is loose in the box.'],e)
     :pick(['Saved by '+a+'.',a+' holds on comfortably.',a+' gets down well to save.'],e);
    shot=null;return {text,priority:4};}
   case 'miss':{const near=e.position&&Math.abs(e.position.y-.5)*PITCH.width<6;
    const text=(shot&&shot.headed?'The header goes ':'')+(shot&&shot.headed?(near?'just wide.':'wide.'):pick(near?['Just wide!','Inches wide of the post!','So close, just past the post.']:['Wide.','Well off target.','Over the bar.'],e));
    shot=null;return {text,priority:4};}
   case 'blocked_shot':{const by=shot?name(shot.id)+'\'s shot':'The shot';shot=null;
    // short: the same moment said straight after the shot line, without naming the shooter again.
    return {text:pick([by+' is blocked by '+a+'.',by+' is charged down by '+a+'.'],e),short:pick(['Blocked by '+a+'.',a+' throws himself in the way.','Charged down by '+a+'.'],e),priority:4};}
   case 'goal':{
    const before=score;score={...e.score};const mine=score[side],theirs=score[other(side)],was=before[side]-before[other(side)];
    const n=(goals.get(e.actorId)||0)+1;goals.set(e.actorId,n);
    const p=shot&&shot.id===e.actorId?shot.p:null,d=shot&&shot.id===e.actorId?shot.d:null,headed=shot&&shot.id===e.actorId&&shot.headed;
    if(shot&&shot.id===e.actorId)s.onTarget++;
    const how=headed?'heads in'+(p?' '+p+'\'s cross':''):(p||!(GOAL_WAYS[e.outcome]||'').includes('{p}'))?fill(GOAL_WAYS[e.outcome]||'scores',{p,d:shot?.setPiece||'set piece'}):'scores';
    const minute=Math.ceil((e.clockTime??t)/60),total=score.home+score.away;
    const situation=total===1?team+' lead':mine===theirs?'That\'s the equaliser':mine-theirs===1&&was===0?(minute>=85?'A late goal, and '+team+' are in front':team+' take the lead'):mine>theirs?team+' extend their lead':'A goal back for '+team;
    // Against the run of play: the other side had four or more attempts in the last fifteen minutes, this side one at most before it.
    const run=!G.resumed&&recent(ledger.attempts[other(side)],t,900)>=4&&ledger.attempts[side].filter(x=>x>t-900&&x<t-15).length<=1?', against the run of play':'';
    const extra=n===3?' A hat-trick for '+a+'!':n===2?' His second of the match.':'';
    shot=null;
    return {text:'GOAL! '+a+' '+how+(e.outcome==='penalty_goal'||headed?'':from(d))+'. '+situation+run+'.'+extra+' '+teams.home+' '+score.home+', '+teams.away+' '+score.away+'.',priority:6};}
   case 'substitution':return {text:team+' substitution: '+a+' comes on for '+name(e.targetId)+'.',priority:3};
   case 'goalkeeper_claim':return {text:a+' claims the ball.',priority:0};
   case 'goalkeeper_punch':return {text:pick([a+' punches clear.',a+' comes out to punch it away.'],e),priority:1};
   case 'half_time':return {text:'Half time.',priority:0};
   case 'full_time':return {text:'Full time.',priority:0};
   case 'receive':return {text:a+' receives the ball.',priority:0};
   default:return {text:a+' '+e.kind.replaceAll('_',' ')+'.',priority:0};
  }
 }
 // Shots, shots on target, corners and possession, home side first.
 function summary(){
  const h=stats.home,w=stats.away,own=h.owned+w.owned,ph=own?Math.round(h.owned/own*100):50;
  return 'Shots: '+teams.home+' '+h.shots+' ('+h.onTarget+' on target), '+teams.away+' '+w.shots+' ('+w.onTarget+' on target). Corners: '+h.corners+'–'+w.corners+'. Possession: '+ph+'%–'+(100-ph)+'%.'+(h.red||w.red?' Sent off: '+teams.home+' '+h.red+', '+teams.away+' '+w.red+'.':'');
 }
 // ---- The commentary graph (docs/COMMENTARY-GRAPH.md) ----
 // node: where play is. side: who has the ball, if anyone. Only engine events move it.
 const G={node:'restart',side:null,half:1,wonAt:-Infinity,lastAside:-Infinity,top:null,topAt:{home:-Infinity,away:-Infinity},
  familyAt:{},lastAttempt:0,quietAt:-Infinity,momentumAt:-Infinity,beat:0,afterGoal:false,count:{},recent:[],resumed:false};
 const ledger={shots:new Map(),saves:new Map(),fouls:new Map(),booked:new Set(),attempts:{home:[],away:[]}},possession=new Map();
 // Rotating, never the last six lines said: the same events always give the same words.
 const hash=e=>Math.abs(Math.round((e.time||0)*7)+String(e.actorId||'').length*13);
 // A line that needs a name nobody knows is skipped, never said with a gap.
 const put=(text,v)=>{let ok=true;const out=text.replace(/\{(\w)\}/g,(_,k)=>{if(!v[k])ok=false;return v[k]||'';});return ok?out:null;};
 function choose(key,list,e,v){
  const c=G.count[key]||0,n=list.length;
  for(let i=0;i<n;i++){const text=put(list[(hash(e)+c+i)%n],v);
   if(text&&!G.recent.includes(text)){G.count[key]=c+1;G.recent=[...G.recent.slice(-5),text];return text;}}
  return null;
 }
 // The goal a side attacks is the one away from its own goalkeeper.
 const metresFrom=(pos,side,own)=>{if(!pos||!side||keeper[side]===undefined)return null;const goal=(keeper[side]<.5)!==own?1:0;return Math.abs(pos.x-goal)*PITCH.length;};
 const lastThird=(pos,side)=>{const m=metresFrom(pos,side,false);return m!==null&&m<35;};
 const ownThird=(pos,side)=>{const m=metresFrom(pos,side,true);return m!==null&&m<35;};
 const ownHalf=(pos,side)=>{const m=metresFrom(pos,side,true);return m!==null&&m<PITCH.length/2;};
 const recent=(list,t,window)=>list.filter(x=>x<=t&&x>t-window).length;
 function share(side,t){let mine=0,all=0;for(const [b,o] of possession)if(b*30>t-MOMENTUM_WINDOW&&b*30<=t){mine+=o[side]||0;all+=(o.home||0)+(o.away||0);}return all?mine/all:.5;}
 const minuteOf=e=>(e.clockTime??e.time??0)/60;
 // A time beat with the score story, once each, in its own half and only within five minutes of it.
 function beat(e){
  while(G.beat<BEATS.length){
   const b=BEATS[G.beat],m=minuteOf(e),half=b.minute<45?1:2;
   if(G.half>half||m>b.minute+5){G.beat++;continue;}
   if(G.half<half||m<b.minute)return null;
   G.beat++;
   const gap=score.home-score.away,lead=gap>0?'home':gap<0?'away':null;
   const list=!lead?(score.home?b.drawn:b.level):Math.abs(gap)>=2&&b.lead2?b.lead2:b.lead;
   return choose('beat'+b.minute,list,e,{L:lead&&teams[lead],B:lead&&teams[other(lead)]});
  }
  return null;
 }
 // Momentum over the last ten minutes: possession and attempts (shots and corners won).
 function momentum(e,t){
  if(t-G.momentumAt<30)return null;G.momentumAt=t;
  for(const s of ['home','away']){
   const o=other(s),mine=recent(ledger.attempts[s],t,MOMENTUM_WINDOW),theirs=recent(ledger.attempts[o],t,MOMENTUM_WINDOW),own=share(s,t);
   if(G.top!==s&&own>=.6&&mine>=3&&theirs<=1&&t-G.topAt[s]>=MOMENTUM_GAP){G.top=s;G.topAt[s]=t;return choose('on_top',MOMENTUM_LINES.on_top,e,{T:teams[s],O:teams[o]});}
   if(G.top===o&&own>=.5&&mine>=2){G.top=null;return choose('back_in',MOMENTUM_LINES.back_in,e,{T:teams[s]});}
  }
  if(t-G.lastAttempt>=900&&t-G.quietAt>=1200&&t>=900){G.quietAt=t;return choose('quiet',MOMENTUM_LINES.quiet,e,{});}
  return null;
 }
 const TURNOVERS=['tackle','interception','recovery','goalkeeper_claim','goalkeeper_punch'];
 const STOPS=['foul','offside','free_kick','corner','penalty','yellow_card','red_card','injury','substitution','throw_in','goal_kick','advantage'];
 const CHANCES=['shot','save','miss','blocked_shot','goal'];
 // Moves the graph on one event. Returns the phase line of the edge it took, if that edge has one.
 function step(e,name){
  const t=e.time||0,side=e.side,kind=e.kind,a=name(e.actorId),v={T:teams[side],O:teams[other(side)],a,b:e.targetId?name(e.targetId):''};
  if(kind==='half_time'){G.half=2;G.node='restart';G.side=null;return null;}
  if(kind==='kickoff'){
   const after=G.afterGoal;G.afterGoal=false;G.node='restart';G.side=side;
   if(!after){if(G.half===2&&t>60)return choose('second_half',['{T} get the second half under way.','{T} start the second half.'],e,v);return null;}
   const gap=score[side]-score[other(side)];
   return choose('restart'+Math.sign(gap)+(gap<-1?'x':''),gap===0?['{T} restart. All square again.','{T} kick off, level once more.']
    :gap>0?['{T} kick off, still in front.','{T} restart, still a goal up.']:gap<-1?['{T} kick off. A long way back now.','{T} restart. A mountain to climb.']
    :['{T} restart, a goal down.','{T} kick off, needing a reply.'],e,v);
  }
  const attempt=kind==='shot'||(kind==='free_kick'&&e.outcome==='direct_free_kick');
  if(attempt||CHANCES.includes(kind)){if(kind==='goal')G.afterGoal=true;G.node=attempt?'chance':'restart';G.side=null;return null;}
  if(STOPS.includes(kind)){G.node='restart';G.side=kind==='free_kick'||kind==='throw_in'||kind==='goal_kick'?side:null;return null;}
  if(kind==='second_ball'||kind==='aerial_duel'||kind==='challenge'){if(kind==='second_ball'){G.node='contest';G.side=null;}return null;}
  if(!side)return null;
  let edge=null,key=null,list=null;
  if(TURNOVERS.includes(kind)){
   if(G.side===side)return null;
   if(G.node==='attack'&&G.side&&ownThird(e.position,side)){
    const lines=PHASE_LINES['attack>cleared'];list=lines[kind]||lines.recovery;key='cleared:'+kind;
    v.T=teams[G.side];v.O=teams[side];edge=list;
   }
   G.side=side;G.node='contest';G.wonAt=ownHalf(e.position,side)?t:-Infinity;
  }
  else if(['pass','receive','dribble'].includes(kind)){
   if(/_inaccurate$/.test(e.outcome||''))return null;
   if(G.side!==side){G.side=side;G.node='contest';}
   if(kind==='pass'&&e.outcome==='cross'){if(G.node==='attack'){key='cross';edge=PHASE_LINES['attack>cross'];}}
   else if(lastThird(e.position,side)){
    if(G.node!=='attack'){key=G.node==='contest'&&t-G.wonAt<=8?'turnover>attack':G.node==='buildup'?'buildup>attack':'contest>attack';edge=PHASE_LINES[key];G.node='attack';}
   }
   else if(kind==='pass'&&G.node==='contest'&&BUILDUP_PASSES.includes(e.outcome)){
    key='buildup:'+e.outcome;edge=PHASE_LINES['contest>buildup'][e.outcome];G.node='buildup';
   }
  }
  // A family of lines (breaks, attacks, build-up, clearances, crosses) waits FAMILY_GAP before it is used again.
  const family=key&&key.split(/[:>]/)[0]==='turnover'?'break':key&&key.split(/[:>]/).at(-1);
  if(!edge||t-G.lastAside<PHASE_GAP||t-(G.familyAt[family]??-Infinity)<FAMILY_GAP)return null;
  const text=choose(key,edge,e,v);if(text)G.familyAt[family]=t;return text;
 }
 // Callbacks to what has happened before: said with the event, only when the count is known.
 function callback(e,out,name){
  const id=e.actorId,count=(map,k)=>{const n=(map.get(k)||0)+1;map.set(k,n);return n;},side=e.side,t=e.time||0;
  const attempt=e.kind==='shot'||(e.kind==='free_kick'&&e.outcome==='direct_free_kick');
  if(attempt||(e.kind==='penalty'&&e.outcome!=='penalty_foul')){G.lastAttempt=t;ledger.attempts[side]?.push(t);}
  if(e.kind==='corner'&&e.outcome==='goal_line'){G.lastAttempt=t;ledger.attempts[side]?.push(t);}
  if(e.kind==='yellow_card')ledger.booked.add(id);
  if(G.resumed)return out;
  let add='';
  if(attempt){const n=count(ledger.shots,id);if(n===3||n===5)add=' His '+ORDINAL[n]+' shot of the match.';}
  else if(e.kind==='save'){const n=count(ledger.saves,id);if(n===3||n===5||n===7)add=' That\'s his '+ORDINAL[n]+' save.';}
  else if(e.kind==='corner'&&e.outcome==='goal_line'){const n=stats[side].corners;if(n===5||n===10)add=' Their '+ORDINAL[n]+' of the match.';}
  else if(e.kind==='foul'){const n=count(ledger.fouls,id);if(ledger.booked.has(id))add=' And he\'s already booked!';else if(n===2)add=' His second foul.';else if(n===3||n===5)add=' He\'s living dangerously.';}
  else if(e.kind==='goal'&&side){
  }
  return add?{...out,text:out.text+add}:out;
 }
 function describe(e,nameOf,sideOf){
  const name=id=>nameOf(id)||'A player';
  let out=callback(e,line(e,nameOf,sideOf),name);
  // Phase, momentum and time lines go only with quiet events, never over a chance, card or set piece.
  const edge=step(e,name);
  if(out.priority<=1&&!CHANCES.includes(e.kind)){
   const t=e.time||0,aside=edge||beat(e)||momentum(e,t);
   if(aside){G.lastAside=t;out={...out,aside:{text:aside,priority:2}};}
  }
  return out;
 }
 // Possession by half-minute, for momentum.
 function observeGraph(frame,side){if(!side||!(frame.time>0))return;const b=Math.floor(frame.time/30),o=possession.get(b)||{};o[side]=(o[side]||0)+1;possession.set(b,o);
  for(const k of possession.keys())if(k<b-40)possession.delete(k);}
 // A restored match carries on from its saved score, so goals keep their context. It has not seen the
 // earlier events, so it makes no callbacks to them, says nothing about a quiet spell it did not see,
 // and time beats already passed are not said. time: the engine's own time at the restore.
 function restore(s,clock=0,half=1,time=clock){score={home:s.home,away:s.away};G.resumed=true;G.half=half;G.lastAttempt=time;G.quietAt=time;
  while(G.beat<BEATS.length&&clock/60>=BEATS[G.beat].minute&&(BEATS[G.beat].minute<45||half===2))G.beat++;}
 return {observe:(f,sideOf)=>{observe(f,sideOf);observeGraph(f,owner);},describe,summary,restore,stats};
}
