'use strict';
// FR05 / US08: pure playback clock over spatial engine frames. Never creates, reorders or drops a football event.
const PITCH_M={length:105,width:68};
const CUT_SPEED=13;        // m/s. Faster than any player in the engine: a restart has repositioned them.
const BALL_CUT_SPEED=55;   // m/s. Faster than any kick in the engine.
const KEY_EVENTS={goal:6,red_card:5,penalty:5,save:4,miss:4,blocked_shot:4,shot:3,yellow_card:3,injury:3,substitution:3,offside:2,corner:2,foul:2,free_kick:1};
const CHANCE_EVENTS=['shot','goal','save','miss','blocked_shot','penalty'];
const OUT_OF_PLAY=['goal','miss'];
// Match highlights: which moments the live match shows on the pitch. Rank 0 is a goal, 1 a key moment,
// 2 most moments, 3 everything else. A level shows every frame ranked at or below its own index.
// See docs/MATCH-HIGHLIGHTS.md.
const HIGHLIGHT_ORDER=['goals','key','most','all'];
const DANGER_METRES=27; // about 30 yards from the goal line's centre
function dangerous(e,frame){
 if(!e.position||!e.side)return false;
 // A foul is by the defending side; a free kick is taken by the attacking side.
 const defending=e.kind==='foul'?e.side:e.side==='home'?'away':'home';
 const keeper=frame.players?.find(p=>p.role==='GK'&&p.side===defending);
 const goal=keeper?(keeper.x<.5?0:1):(e.position.x<.5?0:1);
 return Math.hypot((e.position.x-goal)*PITCH_M.length,(e.position.y-.5)*PITCH_M.width)<=DANGER_METRES;
}
function highlightRank(frame){
 let rank=3;
 for(const e of frame.events||[]){
  const r=e.kind==='goal'?0
   :['save','penalty','red_card'].includes(e.kind)?1
   :['shot','miss','blocked_shot'].includes(e.kind)||(e.kind==='corner'&&e.outcome!=='goal_line')||(['foul','free_kick'].includes(e.kind)&&dangerous(e,frame))?2:3;
  rank=Math.min(rank,r);
 }
 return rank;
}

function gapMetres(a,b){return Math.hypot((b.x-a.x)*PITCH_M.length,(b.y-a.y)*PITCH_M.width);}
// Where the ball really finished when a frame already shows the following restart.
// Engine ticks overshoot the line by several metres, so a goal is held at the net.
function ballExit(frame){
 const e=frame.events.find(e=>OUT_OF_PLAY.includes(e.kind));if(!e)return null;
 const net=1.8/PITCH_M.length;
 return e.kind==='goal'?{x:Math.max(-net,Math.min(1+net,e.position.x)),y:e.position.y}:e.position;
}

// State at time t from ordered frames. `before` gives the instant just before a frame's restart repositioning.
function sampleFrames(frames,t,before=false){
 if(!frames.length)return null;
 let i=0,hi=frames.length-1;
 while(i<hi){const m=(i+hi+1)>>1;if(before?frames[m].time<t:frames[m].time<=t)i=m;else hi=m-1;}
 const a=frames[i],b=frames[i+1];
 if(!b||t<=a.time)return {time:a.time,tick:a.tick,clockTime:a.clockTime??a.time,score:a.score,phase:a.phase,period:a.period,ball:{...a.ball,vx:0,vy:0},players:a.players.map(p=>({...p,vx:0,vy:0}))};
 const dt=b.time-a.time,u=Math.min(1,(t-a.time)/dt),next=new Map(b.players.map(p=>[p.id,p]));
 const mix=(p,q,limit)=>{
  if(!q||gapMetres(p,q)/dt>limit)return {x:p.x,y:p.y,vx:0,vy:0};
  return {x:p.x+(q.x-p.x)*u,y:p.y+(q.y-p.y)*u,vx:(q.x-p.x)*PITCH_M.length/dt,vy:(q.y-p.y)*PITCH_M.width/dt};
 };
 const exit=ballExit(b);
 return {time:t,tick:a.tick,clockTime:(a.clockTime??a.time)+(t-a.time),score:a.score,phase:a.phase,period:a.period,
  ball:{ownerId:exit?null:a.ball.ownerId,...mix(a.ball,exit||b.ball,exit?Infinity:BALL_CUT_SPEED)},
  players:a.players.map(p=>({...p,...mix(p,next.get(p.id),CUT_SPEED)}))};
}

// Buffers frames, advances a game clock, stops exactly on every event frame so none can be skipped.
function matchTimeline({keep=20}={}){
 let frames=[],cursor=0,t=null,clip=null,clipStart=null,clipEnd=null;
 const items=new WeakMap();
 function push(frame,commentary=[]){
  const last=frames.at(-1);
  if(!Number.isFinite(frame?.time)||(last&&frame.time<last.time))throw Error('Frames out of order');
  frames.push(frame);items.set(frame,commentary);
  if(t===null)t=frame.time;
 }
 const end=()=>frames.length?frames.at(-1).time:0;
 const ahead=()=>t===null?0:end()-t;
 const drained=()=>cursor>=frames.length;
 // Chance within the window around now, so the presentation can slow down for it.
 function chanceNear(back=1.5,forward=6){
  return frames.some(f=>f.time>=t-back&&f.time<=t+forward&&f.events.some(e=>CHANCE_EVENTS.includes(e.kind)));
 }
 // A highlight within the window: eight seconds of build-up before it and a moment after it.
 function highlightNear(level,back=4,forward=8){
  const most=HIGHLIGHT_ORDER.indexOf(level);if(most<0||t===null)return false;
  return frames.some(f=>f.time>=t-back&&f.time<=t+forward&&f.events.length&&highlightRank(f)<=most);
 }
 function saveClip(){if(clipStart===null)return;
  const part=frames.filter(f=>f.time>=clipStart&&f.time<=clipEnd),exit=part.findLast(ballExit);
  // End on the goal or miss itself, not on the restart that follows it.
  clip={frames:part,until:(exit||part.at(-1)).time};clipStart=clipEnd=null;
 }
 function advance(seconds){
  if(t===null)return [];
  let target=Math.min(t+Math.max(0,seconds),end());
  const crossed=[];
  while(cursor<frames.length&&frames[cursor].time<=target){
   const f=frames[cursor++];
   if(f.events.some(e=>CHANCE_EVENTS.includes(e.kind))){if(clipStart===null)clipStart=f.time-8;clipEnd=f.time+2;}
   if(f.events.length){crossed.push({frame:f,commentary:items.get(f)});target=f.time;break;}
  }
  t=Math.max(t,target);
  if(clipStart!==null&&(t>=clipEnd||cursor>=frames.length))saveClip();
  let drop=0;while(drop<cursor-1&&frames[drop+1].time<t-keep)drop++;
  if(drop){frames.splice(0,drop);cursor-=drop;}
  return crossed;
 }
 return {push,advance,ahead,drained,chanceNear,highlightNear,time:()=>t,size:()=>frames.length,
  sample:(before=false)=>sampleFrames(frames,t,before),clip:()=>clip,
  // Commentary of frames fetched but not yet played, in order. Used when the rest of a match is simulated.
  rest:()=>frames.slice(cursor).flatMap(f=>items.get(f)||[])};
}

// Display seconds are supplied by the adapter, separately from monotonic simulation time.
function matchClock(seconds,period){
 const s=Math.max(0,Math.floor(seconds)),limit=period===1?2700:5400;
 if(s>limit)return limit/60+'+'+(Math.floor((s-limit)/60)+1);
 return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
