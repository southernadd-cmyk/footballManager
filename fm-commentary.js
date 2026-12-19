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
 set_piece_goal:'scores from the {d}',penalty_goal:'sends the keeper the wrong way from the spot'
};
const CORNER_TAKES={near_post:'to the near post',far_post:'to the far post',penalty_spot:'towards the penalty spot',short_corner:'short'};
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
 function describe(e,nameOf,sideOf){
  const name=id=>nameOf(id)||'A player',team=teams[e.side]||'',side=e.side,t=e.time||0,a=name(e.actorId);
  const s=stats[side];
  switch(e.kind){
   case 'match_start':return {text:'Kick off: '+teams.home+' against '+teams.away+'.',priority:0};
   case 'kickoff':return {text:team+' kick off.',priority:0};
   case 'pass':if(side&&e.targetId)lastPass[side]={from:e.actorId,to:e.targetId,time:t};return {text:e.targetId&&e.targetId!==e.actorId?a+' passes to '+name(e.targetId)+'.':a+' plays the ball on.',priority:0};
   case 'aerial_duel':if(e.outcome==='attacker_wins')aerial={id:e.actorId,time:t};return {text:a+' wins the header.',priority:0};
   case 'corner':
    if(e.outcome==='goal_line'){s.corners++;return {text:pick(['Corner to '+team+'.',team+' win a corner.','It\'s turned behind for a '+team+' corner.'],e),priority:2};}
    delivery={kind:'corner',side,time:t,actor:e.actorId};return {text:a+' takes the corner'+(CORNER_TAKES[e.outcome]?' '+CORNER_TAKES[e.outcome]:'')+'.',priority:0};
   case 'free_kick':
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
    if(e.outcome==='goal')return {text:a+' steps up to take the penalty.',priority:0};return {text:a+'\'s penalty is '+(e.outcome==='saved'?'saved!':'missed!'),priority:4};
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
    const extra=n===3?' A hat-trick for '+a+'!':n===2?' His second of the match.':'';
    shot=null;
    return {text:'GOAL! '+a+' '+how+(e.outcome==='penalty_goal'||headed?'':from(d))+'. '+situation+'.'+extra+' '+teams.home+' '+score.home+', '+teams.away+' '+score.away+'.',priority:6};}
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
 // A restored match carries on from its saved score, so goals keep their context.
 function restore(s){score={home:s.home,away:s.away};}
 return {observe,describe,summary,restore,stats};
}
