'use strict';
// Research playback bridge: no career result is committed by this module.
// resumed: the initial frame comes from a restored match, so its events were already counted.
function spatialPlayback(ownSide,initial,resumed=false){
 if(!['home','away'].includes(ownSide))throw Error('Invalid side');
 const names=new Map();let seq=0,clock=0,ms=0,os=0,half=1;
 const score=s=>ownSide==='home'?[s.home,s.away]:[s.away,s.home];
 function remember(f){for(const p of f.players)names.set(p.id,p.name);}
 function convert(f){
  remember(f);const out=[];
  for(let i=0;i<f.events.length;i++){
   const e=f.events[i];let [my,opp]=score(e.score);
   // The engine stamps a scored penalty with the new score before the goal event that follows it,
   // so the penalty is shown at the score before the goal and the goal itself counts it.
   const ahead=my!==ms||opp!==os;
   if(e.kind!=='goal'&&ahead&&((e.kind==='penalty'&&e.outcome==='goal')||f.events.slice(i+1).some(g=>g.kind==='goal'&&score(g.score).join()===[my,opp].join()))){my=ms;opp=os;}
   if(![my,opp].every(Number.isSafeInteger)||my<ms||opp<os)throw Error('Invalid score progression');
   if(e.kind==='goal'){if(my+opp!==ms+os+1|| (e.side===ownSide?my!==ms+1:opp!==os+1))throw Error('Goal score mismatch');}
   else if(my!==ms||opp!==os)throw Error('Score changed without goal');
   ms=my;os=opp;
   if(e.kind==='half_time')half=2;
   const min=Math.max(clock,Math.min(90,Math.ceil(e.time/60)));clock=min;
   const display=e.clockTime??e.time,limit=(half===1||e.kind==='half_time')?45:90;
   const minuteLabel=display>limit*60?limit+'+'+Math.ceil((display-limit*60)/60):String(Math.ceil(display/60));
   const actor=names.get(e.actorId)||'A player',target=names.get(e.targetId)||'another player';
   const side=e.side===ownSide?'my':e.side?'opp':null;
   const phrases={match_start:'Match starts.',kickoff:'Kick off.',half_time:'Half time.',full_time:'Full time.',pass:e.targetId&&e.targetId===e.actorId?actor+' plays the ball on.':actor+' passes to '+target+'.',receive:e.outcome==='era_backpass_collected'?actor+' picks up a teammate’s back-pass.':actor+' receives the ball.',shot:actor+' shoots.',goal:'GOAL! '+actor+' scores.',goalkeeper_claim:e.outcome==='sweeper_foot_control'?actor+' controls the ball with his feet.':actor+' claims the ball.',save:actor+' saves.',miss:actor+' misses.',interception:actor+' intercepts.',tackle:actor+' tackles.',foul:actor+' commits a foul.',offside:actor+' is offside.',yellow_card:'Yellow card for '+actor+'.',red_card:'Red card for '+actor+(e.outcome==='second_yellow'?' — second booking.':e.outcome==='serious_foul_play'?' — serious foul play.':e.outcome==='denial_of_goalscoring_opportunity'?' — denying a goalscoring opportunity.':'.'),corner:'Corner kick.',throw_in:'Throw in.',goal_kick:'Goal kick.',free_kick:'Free kick.',penalty:'Penalty.',tactical_change:'Tactics changed.'};
   const text=phrases[e.kind]|| (e.actorId?actor+': ':'')+e.kind.replaceAll('_',' ')+'.';
   out.push({id:'spatial:'+ ++seq,min,minuteLabel,sequence:seq,kind:e.kind,type:e.kind==='goal'?(side==='my'?'goal':'opp-goal'):'n',side,outcome:e.outcome,actorId:e.actorId,targetId:e.targetId,text,ms,os,position:e.position});
  }
  const [my,opp]=score(f.score);if(my!==ms||opp!==os)throw Error('Frame score mismatch');
  return out;
 }
 if(resumed){remember(initial);[ms,os]=score(initial.score);half=initial.period===1?1:2;clock=Math.min(90,Math.ceil(initial.time/60));}
 return {initial:resumed?[]:convert(initial),consume:convert,score:()=>({myG:ms,oppG:os}),half:()=>half};
}
function spatialWorkerClient(worker,timeoutMs=15000){
 let next=0,closed=false,pending=null;
 function close(reason='Worker closed'){closed=true;if(pending){clearTimeout(pending.timer);pending.reject(Error(reason));pending=null;}worker.terminate();}
 worker.onmessage=({data})=>{if(!pending||data?.id!==pending.id)return;const p=pending;pending=null;clearTimeout(p.timer);if(data.ok)p.resolve(data.result);else p.reject(Error(data.error||'Worker failure'));};
 worker.onerror=()=>close('Spatial worker error');
 return {request(type,args={}){if(closed||pending)return Promise.reject(Error('Worker unavailable or busy'));return new Promise((resolve,reject)=>{const id=++next;const timer=setTimeout(()=>close('Spatial worker timeout'),timeoutMs);pending={id,resolve,reject,timer};try{worker.postMessage({...args,type,id});}catch(e){close(String(e));}});},close};
}
