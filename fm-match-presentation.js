'use strict';
// FR05 / NFR06: plays the whole engine stream through the renderer. Owns pacing, replay, views and commentary timing only.
const MATCH_SPEEDS={relaxed:['Relaxed',4],standard:['Standard',8],fast:['Fast',16],quick:['Very fast',32]};
const MATCH_VIEWS={whole:['Whole pitch','see every player'],follow:['Follow the ball','closer view'],still:['Still pictures','no smooth movement'],text:['Words only','no pitch picture']};
// When the live match shows the pitch: only around these moments, or the whole match (docs/MATCH-HIGHLIGHTS.md).
const MATCH_HIGHLIGHTS={goals:['Goals','pictures for goals only'],key:['Key moments','goals, saves, penalties and red cards'],most:['Most moments','adds every shot, corners and free kicks near goal'],all:['All','pictures for the whole match']};
// A highlight's pictures play at the engine's live speed: one match second per real second.
const HIGHLIGHT_SPEED=1,CHANCE_SPEED=2.5,REPLAY_SPEED=2,BUFFER_SECONDS=64,STEP_TICKS=128;

function loadMatchPrefs(storage,reducedMotion=false){
 // Text commentary with pictures for key moments is the default; All is the full engine view.
 const prefs={speed:'standard',view:reducedMotion?'still':'whole',highlights:'key'};
 try{const saved=JSON.parse(storage.getItem('fm-match-view')||'{}');if(Object.hasOwn(MATCH_SPEEDS,saved.speed))prefs.speed=saved.speed;if(Object.hasOwn(MATCH_VIEWS,saved.view))prefs.view=saved.view;if(Object.hasOwn(MATCH_HIGHLIGHTS,saved.highlights))prefs.highlights=saved.highlights;}catch(_){}
 return prefs;
}
function saveMatchPrefs(storage,prefs){try{storage.setItem('fm-match-view',JSON.stringify(prefs));}catch(_){}}

// Speaks key moments only. Goals interrupt; anything else waits its turn and is dropped when stale,
// and in one-switch mode the scan must move at least once between lines so it can never be starved.
// A quiet line (from the commentary graph) is spoken only when nothing else is waiting or being said,
// at least QUIET_GAP after the last spoken line, and is dropped if it cannot start within QUIET_WAIT.
const QUIET_GAP=8000,QUIET_WAIT=1500;
function commentaryVoice({speak,isSpeaking,scanMark=()=>null}){
 let waiting=null,lastMark={},spokeAt=-Infinity;
 const say=(text,now)=>{waiting=null;lastMark={mark:scanMark()};spokeAt=now;speak(text,now);};
 return {
  offer(text,priority,now,quiet=false){
   if(quiet){if(!waiting&&!isSpeaking()&&now-spokeAt>=QUIET_GAP)waiting={text,priority:0,at:now,quiet:true};return;}
   if(priority>=6)say(text,now);else if(!waiting||priority>=waiting.priority||now-waiting.at>2000)waiting={text,priority,at:now};},
  tick(now){
   if(!waiting)return;
   if(now-waiting.at>(waiting.quiet?QUIET_WAIT:4000)){waiting=null;return;}
   const mark=scanMark();
   if(!isSpeaking()&&(mark===null||mark!==lastMark.mark))say(waiting.text,now);
  },
  clear(){waiting=null;}
 };
}

function commentaryLine(e,teams,ownSide){
 const name=e.side==='my'?teams[ownSide]:e.side==='opp'?teams[ownSide==='home'?'away':'home']:'';
 const score=ownSide==='home'?[e.ms,e.os]:[e.os,e.ms];
 const label=e.minuteLabel||String(e.min),when=label+(label==='1'?' minute. ':' minutes. ');
 // A commentary graph line carries its own sense of time, so it has no minute.
 if(e.quiet)return e.text;
 // FM24: lines from the commentary writer already name the teams and the score.
 if(Number.isInteger(e.priority))return when+e.text;
 if(e.kind==='goal')return when+'GOAL for '+name+'! '+e.text.replace(/^GOAL! /,'')+' '+teams.home+' '+score[0]+', '+teams.away+' '+score[1]+'.';
 return when+(name?name+': ':'')+e.text;
}

/* host: {canvas, teams:{home,away}, ownSide, prefs, step(count)→Promise<batch>, convert(frame)→commentary[],
          voice:{speak,isSpeaking,scanMark}, onScore(event), onClock(text, period, state), onText(lines), onBoundary(gate), onError(error),
          onPictures(showing): the pitch appears or goes back to words, for highlights} */
function matchPresentation(host){
 const timeline=matchTimeline(),renderer=matchRenderer(host.canvas,{ownSide:host.ownSide}),voice=commentaryVoice(host.voice);
 const raf=host.requestFrame||(fn=>requestAnimationFrame(fn)),caf=host.cancelFrame||(id=>cancelAnimationFrame(id));
 const actions=new Map(),cards=new Map();
 let flight=null,celebrating=null;
 let substitutionPending=false;
 let request=null,last=null,playing=false,stopped=false,busy=false,filling=null,gate='running',pace=MATCH_SPEEDS[host.prefs.speed][1];
 let hold=null,replay=null,lines=[],chance='',boundary=false,clockText='',stillAt=-Infinity,ballAt=-Infinity,lineAt=-Infinity,ballLine='';
 // Highlights: the pitch shows around the chosen moments and replays; otherwise the match is told in words.
 // Once showing, the pitch stays while another highlight is due within 20 seconds, so close moments run together.
 const level=()=>Object.hasOwn(MATCH_HIGHLIGHTS,host.prefs.highlights)?host.prefs.highlights:'all';
 const wanted=()=>host.prefs.view!=='text'&&(level()==='all'||!!replay||!!hold?.banner||timeline.highlightNear(level(),4,pictures?20:8));
 let pictures=false,shownAt=-Infinity;pictures=wanted();
 // Shown at least a second, so the screen never flickers between two moments close together.
 // A refresh (a change of setting, or a paused screen) applies at once.
 function settle(now,force=false){const want=wanted();if(want===pictures||(!want&&!force&&now-shownAt<1000))return;pictures=want;shownAt=force?-Infinity:now;stillAt=-Infinity;host.onPictures?.(pictures);}
 const viewNow=()=>pictures?host.prefs.view:'text';
 // Quiet spells show who is on the ball, so the commentary area never goes stale.
 const show=fresh=>host.onText(lines,ballLine,fresh);

 function add(frame){timeline.push(frame,host.convert(frame));}
 async function fill(){
  if(busy||stopped||gate!=='running'||timeline.ahead()>=BUFFER_SECONDS)return;
  busy=true;let done;filling=new Promise(r=>done=r);
  try{if(substitutionPending){await host.requestSubstitution();substitutionPending=false;}const batch=await host.step(STEP_TICKS);if(stopped)return;batch.frames.forEach(add);gate=batch.gate;}
  catch(e){if(!stopped){stop();host.onError(e);}}
  finally{busy=false;done();}
 }
 // Event → short pose for the players involved. Presentation only: never changes what happened.
 const POSE_FOR={pass:['kick',260],shot:['kick',320],penalty:['kick',360],free_kick:['kick',320],corner:['kick',320],goal_kick:['kick',320],
  kickoff:['kick',220],throw_in:['throw',520],save:['dive',900],goal:['cheer',6000],challenge:['tackle',620],foul:['tackle',620],aerial_duel:['header',520]};
 const TARGET_POSE={foul:['fall',1600],aerial_duel:['header',460]};
 // Lofted deliveries rise; ground passes stay low. Heights in metres at the top of the arc.
 const LOFT=/cross|long|switch|clear|lob|chip/;
 function act(e,now){
  const pose=POSE_FOR[e.kind],hit=TARGET_POSE[e.kind];
  if(pose&&e.actorId)actions.set(e.actorId,{pose:pose[0],until:now+pose[1]});
  if(hit&&e.targetId)actions.set(e.targetId,{pose:hit[0],until:now+hit[1]});
  if((e.kind==='yellow_card'||e.kind==='red_card')&&e.actorId)cards.set(e.actorId,{card:e.kind==='red_card'?'red':'yellow',until:now+3500});
  if(e.kind==='goal')celebrating=e.side==='my'?host.ownSide:e.side==='opp'?(host.ownSide==='home'?'away':'home'):null;
  if(!e.position)return;
  const restart=['corner','goal_kick','free_kick'].includes(e.kind),route=String(e.outcome||'');
  if(e.kind==='pass'||restart)flight={from:e.position,targetId:e.targetId||null,toward:null,height:restart&&route!=='short_build_up'?6:LOFT.test(route)?4.5:.35};
  else if(e.kind==='shot'||e.kind==='penalty')flight={from:e.position,targetId:null,toward:{x:e.position.x<.5?0:1,y:.5},height:LOFT.test(route)?2.2:.9};
 }
 function cross({frame,commentary},now){
  let best=null;
  for(const e of commentary){if(!e.quiet)host.onScore(e);act(e,now);const p=Number.isInteger(e.priority)?e.priority:KEY_EVENTS[e.kind]||0;if(p&&(!best||p>best.p))best={e,p};}
  stillAt=-Infinity;
  if(!best)return;
  // A shot and its outcome in the same moment are said together, so the shooter is never lost.
  const lead=['save','miss','blocked_shot'].includes(best.e.kind)&&Number.isInteger(best.e.priority)&&commentary.find(e=>e.kind==='shot'&&e.sequence<best.e.sequence);
  const text=commentaryLine(lead?{...best.e,text:lead.text+' '+(best.e.short||best.e.text)}:best.e,host.teams,host.ownSide);
  if(CHANCE_EVENTS.includes(best.e.kind))chance=text;
  // A quiet line is not spoken when a chance is moments away, so it never delays the chance's own words.
  lines=[text,...lines].slice(0,5);lineAt=now;show(true);
  if(!best.e.quiet)voice.offer(text,best.p,now);else if(!timeline.chanceNear(0,6))voice.offer(text,best.p,now,true);
  // Dwell on the moment before the engine's restart frame moves everyone.
  if(best.e.kind==='goal')hold={until:now+2600,limit:now+7000,banner:'GOAL! '+host.teams[frame.events.find(e=>e.kind==='goal').side]};
  else if(ballExit(frame))hold={until:now+700,limit:now+700,banner:''};
 }
 function advance(seconds,now){
  // A highlight plays at live speed from its first picture, never sped up; the words between
  // highlights keep the chosen match speed, and All keeps slowing down only near chances.
  if(pictures&&level()!=='all')pace=HIGHLIGHT_SPEED;
  else{const target=timeline.chanceNear()?Math.min(CHANCE_SPEED,MATCH_SPEEDS[host.prefs.speed][1]):MATCH_SPEEDS[host.prefs.speed][1];
   pace+=(target-pace)*(1-Math.exp(-seconds/.25));}
  let left=seconds*pace;
  while(left>0&&!hold){
   const from=timeline.time(),crossed=timeline.advance(left);left-=timeline.time()-from;
   if(!crossed.length)break;
   crossed.forEach(c=>cross(c,now));
  }
 }
 function describeBall(state,now){
  if(now-ballAt<2000||(viewNow()!=='text'&&now-lineAt<5000))return;
  const p=state.players.find(p=>p.id===state.ball.ownerId),keeper=p&&state.players.find(q=>q.side===p.side&&q.role==='GK');
  if(!p)return;
  ballAt=now;
  const forward=keeper&&keeper.x>.5?1-p.x:p.x;
  ballLine='On the ball: '+p.name+', '+host.teams[p.side]+', '+(forward<.34?'defending':forward<.67?'in midfield':'attacking')+'.';show(false);
 }
 function paint(now){
  for(const map of [actions,cards])for(const [id,a] of map)if(now>=a.until)map.delete(id);
  const state=replay?sampleFrames(replay.frames,replay.t,true):timeline.sample(!!hold);
  if(!state)return;
  // A flight ends when someone controls the ball.
  if(!replay&&state.ball.ownerId)flight=null;
  if(!replay){const text=matchClock(state.clockTime??state.time,state.period);if(text!==clockText){clockText=text;host.onClock(text,state.period,state);}describeBall(state,now);}
  const view=viewNow();
  if(view==='text')return;
  const still=view==='still';
  if(still&&now-stillAt<1000)return;
  stillAt=now;
  const poses=new Map(replay?[]:[...actions].map(([id,a])=>[id,a.pose]));
  renderer.draw(state,{now,still,zoom:view==='follow'?1.8:1,actions:poses,banner:!replay&&hold?.banner||'',tag:replay?'REPLAY':'',
   cards:new Map(replay?[]:[...cards].map(([id,c])=>[id,c.card])),flight:replay?null:flight,celebrating:!replay&&hold?.banner?celebrating:null});
 }
 function tick(now){
  request=null;if(stopped)return;
  const seconds=last===null?0:Math.min(.25,Math.max(0,(now-last)/1000));last=now;
  if(replay){replay.t+=seconds*REPLAY_SPEED;if(replay.t>=replay.until){replay=null;stillAt=-Infinity;}}
  else if(hold){if(playing&&now>=hold.until&&(now>=hold.limit||!host.voice.isSpeaking())){hold=null;stillAt=-Infinity;actions.clear();celebrating=null;}}
  else if(playing)advance(seconds,now);
  voice.tick(now);fill();settle(now);paint(now);
  if(playing&&!hold&&!replay&&!busy&&gate!=='running'&&timeline.drained()){playing=false;boundary=true;voice.clear();host.onBoundary(gate);}
  if(playing||replay)loop();else last=null;
 }
 function loop(){if(request===null&&!stopped)request=raf(tick);}
 // A paused screen still has to be redrawn after a resize or a change of view.
 function refresh(){stillAt=-Infinity;if(!stopped){settle(0,true);paint(last??0);}}
 function stop(){stopped=true;playing=false;if(request!==null)caf(request);request=null;voice.clear();}
 return {
  start(first,commentary){timeline.push(first,commentary);fill();},
  // Playing on from half time is only possible after the caller has resumed the engine.
  play(){if(boundary){boundary=false;gate='running';}playing=true;loop();},
  requestSubstitution(){if(gate==='running')substitutionPending=true;},
  pause(){playing=false;replay=null;voice.clear();},
  resize(w,h,ratio){renderer.resize(w,h,ratio);refresh();},
  refresh,stop,pictures:()=>pictures,
  // Stops playback for good and hands back every event the engine has produced but the screen has not
  // shown, plus where the engine stopped, so the caller can simulate the rest without losing or repeating one.
  async finish(){playing=false;replay=null;hold=null;if(request!==null)caf(request);request=null;voice.clear();if(busy)await filling;const rest=timeline.rest().filter(e=>!e.quiet);stop();return {commentary:rest,gate};},
  // Returns the words for the last chance, so a replay never depends on seeing it.
  replay(){const c=timeline.clip();if(!c)return '';if(host.prefs.view==='text')return chance;replay={...c,t:c.frames[0].time};stillAt=-Infinity;loop();return 'Replay. '+chance;}
 };
}
