// Experimental adapter. Build against pinned upstream checkout, not production.
import Player,{type PlayerAttributes} from './Player';
import Team from './Team';
import RealTimeEngine,{type MatchSnapshot,type RealTimeMatchEvent} from './RealTimeEngine';
import {Position} from './enums/Position';
const roles=[Position.GK,Position.LB,Position.LCB,Position.RCB,Position.RB,Position.LM,Position.LCM,Position.RCM,Position.RM,Position.LF,Position.RF];
const keys='aggression anticipation bravery composure concentration decisions determination flair leadership offTheBall positioning teamwork vision workRate acceleration agility balance jumpingReach naturalFitness pace stamina strength corners crossing dribbling finishing firstTouch freeKickTaking heading longShots longThrows marking passing penaltyTaking tackling technique aerialReach commandOfArea communication eccentricity handling oneOnOnes reflexes rushingOut tendencyToPunch throwing'.split(' ');
export const MAX_TICKS=128;
export const MAX_TOTAL_TICKS=40000;
function team(home:boolean,skill:number){return new Team(home,home?'Home':'Away',roles.map((role,i)=>new Player({name:(home?'H':'A')+i,number:i+1},{height:180,weight:75},Object.fromEntries(keys.map(k=>[k,skill])) as unknown as PlayerAttributes,role)));}
function point(p:{x:number,y:number}){return {x:p.x/105,y:p.y/68};}
function event(e:RealTimeMatchEvent){return {kind:e.type,time:e.time,side:e.teamSide??null,actorId:e.playerId??null,targetId:e.secondaryPlayerId??null,position:point(e.position),score:{...e.score},outcome:e.outcome??null};}
function frame(s:MatchSnapshot){return {time:s.time,phase:s.phase,period:s.period,score:{...s.score},ball:{...point(s.ball),ownerId:s.ball.ownerId},players:s.players.filter(p=>!p.redCard).map(p=>({id:p.id,side:p.teamSide,name:p.playerName,role:p.roleName,...point(p),stamina:p.stamina})),events:s.events.map(event)};}
export class SpatialSession{
 private engine:RealTimeEngine;
 private total=0;
 private gate:'running'|'halftime'|'ended'='running';
 constructor(seed:number,homeSkill=12,awaySkill=12,length=5400){
  if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('Invalid seed');
  if(![homeSkill,awaySkill].every(s=>Number.isFinite(s)&&s>=1&&s<=20))throw Error('Invalid skill');
  if(!Number.isInteger(length)||length<60||length>5400)throw Error('Invalid duration');
  let state=seed>>>0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
  this.engine=new RealTimeEngine(team(true,homeSkill),team(false,awaySkill),{random,matchLengthSeconds:length});
 }
 private trim(){this.engine.snapshots.length=0;this.engine.events.length=0;}
 start(){const f=frame(this.engine.start());this.trim();return f;}
 step(count:number){
  if(!Number.isInteger(count)||count<1||count>MAX_TICKS)throw Error('Invalid tick budget');
  const frames:ReturnType<typeof frame>[]=[];let steps=0;
  while(this.gate==='running'&&steps<count){
   if(this.total>=MAX_TOTAL_TICKS)throw Error('Match tick budget exceeded');
   const slice=this.engine.tick();steps++;this.total++;
   if(slice.snapshot.phase==='half_time')this.gate='halftime';
   if(slice.snapshot.period==='ended')this.gate='ended';
   if(slice.events.length||this.total%8===0||steps===count||this.gate!=='running')frames.push(frame(slice.snapshot));
   this.trim();
  }
  return {frames,steps,total:this.total,gate:this.gate,retainedSnapshots:this.engine.snapshots.length,retainedEvents:this.engine.events.length};
 }
 resume(mentality:'defensive'|'balanced'|'attacking'='balanced'){
  if(this.gate!=='halftime')throw Error('Not at halftime');
  if(!['defensive','balanced','attacking'].includes(mentality))throw Error('Invalid mentality');
  const e=event(this.engine.applyTacticalChange('home',{mentality}));this.trim();this.gate='running';return e;
 }
}
