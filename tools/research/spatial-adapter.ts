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
export type EraPlayer={id:string,name:string,role:'GK'|'D'|'M'|'A',skill:number,energy:number,selected:boolean,injured?:boolean,source?:string};
export type EraSide={name:string,formation:string,players:EraPlayer[],tactics?:{style?:string,length?:string,height?:string,marking?:string}};
export type EraFixture={home:EraSide,away:EraSide};
const slots:Record<string,Position[][]>={
 '4-4-2':[[Position.GK],[Position.LB,Position.LCB,Position.RCB,Position.RB],[Position.LM,Position.LCM,Position.RCM,Position.RM],[Position.LF,Position.RF]],
 '4-3-3':[[Position.GK],[Position.LB,Position.LCB,Position.RCB,Position.RB],[Position.LCM,Position.CM,Position.RCM],[Position.LW,Position.CF,Position.RW]],
 '5-3-2':[[Position.GK],[Position.LWB,Position.LCB,Position.CB,Position.RCB,Position.RWB],[Position.LCM,Position.CM,Position.RCM],[Position.LF,Position.RF]],
 '3-5-2':[[Position.GK],[Position.LCB,Position.CB,Position.RCB],[Position.LM,Position.LCM,Position.CM,Position.RCM,Position.RM],[Position.LF,Position.RF]],
 '4-5-1':[[Position.GK],[Position.LB,Position.LCB,Position.RCB,Position.RB],[Position.LM,Position.LCM,Position.CM,Position.RCM,Position.RM],[Position.ST]],
 '4-2-4':[[Position.GK],[Position.LB,Position.LCB,Position.RCB,Position.RB],[Position.LCM,Position.RCM],[Position.LW,Position.LF,Position.RF,Position.RW]]
};
export function mapTactics(side:EraSide){
 const t=side.tactics??{};
 const mentality=t.style==='attacking'?'attacking':t.style==='defensive'?'defensive':'balanced';
 const style=t.length==='short'?'possession':t.length==='long'?'direct':'balanced';
 // Height and marking have no exact upstream equivalents; do not silently pretend otherwise.
 return {formation:side.formation,mentality,style} as const;
}
export function mapSide(side:EraSide,home:boolean){
 if(!side||typeof side.name!=='string'||!side.name.trim()||!Array.isArray(side.players)||!Object.hasOwn(slots,side.formation))throw Error('Invalid squad or formation');
 const xi=side.players.filter(p=>p.selected);
 if(xi.length!==11||new Set(xi.map(p=>p.id)).size!==11||xi.some(p=>typeof p.id!=='string'||!p.id||typeof p.name!=='string'||!p.name.trim()||!Number.isFinite(p.skill)||p.skill<1||p.skill>20||!Number.isFinite(p.energy)||p.energy<=0||p.energy>20||p.injured))throw Error('Invalid selected XI');
 const ordered:EraPlayer[]=[],positions:Position[]=[];
 (['GK','D','M','A'] as const).forEach((role,i)=>{
  const group=xi.filter(p=>p.role===role);
  if(group.length!==slots[side.formation][i].length)throw Error('Formation role mismatch');
  ordered.push(...group);positions.push(...slots[side.formation][i]);
 });
 const team=new Team(home,side.name,ordered.map((p,i)=>new Player({name:p.name,number:i+1},{height:180,weight:75},Object.fromEntries(keys.map(k=>[k,p.skill])) as unknown as PlayerAttributes,positions[i])));
 return {team,ordered,tactics:mapTactics(side)};
}
function point(p:{x:number,y:number}){return {x:p.x/105,y:p.y/68};}
function event(e:RealTimeMatchEvent){return {kind:e.type,time:e.time,side:e.teamSide??null,actorId:e.playerId??null,targetId:e.secondaryPlayerId??null,position:point(e.position),score:{...e.score},outcome:e.outcome??null};}
function frame(s:MatchSnapshot){return {time:s.time,phase:s.phase,period:s.period,score:{...s.score},ball:{...point(s.ball),ownerId:s.ball.ownerId},players:s.players.filter(p=>!p.redCard).map(p=>({id:p.id,side:p.teamSide,name:p.playerName,role:p.roleName,...point(p),stamina:p.stamina})),events:s.events.map(event)};}
export class SpatialSession{
 private engine:RealTimeEngine;
 private ids=new Map<string,string>();
 private total=0;
 private retainHistory:boolean;
 private gate:'running'|'halftime'|'ended'='running';
 constructor(seed:number,homeSkill=12,awaySkill=12,length=5400,fixture?:EraFixture,retainHistory=false){
  this.retainHistory=retainHistory;
  if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('Invalid seed');
  if(![homeSkill,awaySkill].every(s=>Number.isFinite(s)&&s>=1&&s<=20))throw Error('Invalid skill');
  if(!Number.isInteger(length)||length<60||length>5400)throw Error('Invalid duration');
  let state=seed>>>0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
  const h=fixture?mapSide(fixture.home,true):null,a=fixture?mapSide(fixture.away,false):null;
  this.engine=new RealTimeEngine(h?.team??team(true,homeSkill),a?.team??team(false,awaySkill),{random,matchLengthSeconds:length,homeTactics:h?.tactics,awayTactics:a?.tactics});
  if(h&&a){
   for(const side of ['home','away'] as const){
    const ordered=side==='home'?h.ordered:a.ordered;
    this.engine.state.players.filter(p=>p.side===side).forEach((p,i)=>{this.ids.set(p.id,ordered[i].id);p.stamina=ordered[i].energy*5;});
    // No invented reserves or automatic substitutions in mapped fixtures.
    this.engine.state.bench[side].length=0;
   }
  }
 }
 private trim(){if(!this.retainHistory){this.engine.snapshots.length=0;this.engine.events.length=0;}}
 private translate(f:ReturnType<typeof frame>){const id=(x:string|null)=>x===null?null:this.ids.get(x)??x;return {...f,ball:{...f.ball,ownerId:id(f.ball.ownerId)},players:f.players.map(p=>({...p,id:id(p.id)!})),events:f.events.map(e=>({...e,actorId:id(e.actorId),targetId:id(e.targetId)}))};}
 start(){const f=this.translate(frame(this.engine.start()));this.trim();return f;}
 step(count:number){
  if(!Number.isInteger(count)||count<1||count>MAX_TICKS)throw Error('Invalid tick budget');
  const frames:ReturnType<typeof frame>[]=[];let steps=0;
  while(this.gate==='running'&&steps<count){
   if(this.total>=MAX_TOTAL_TICKS)throw Error('Match tick budget exceeded');
   const slice=this.engine.tick();steps++;this.total++;
   if(slice.snapshot.phase==='half_time')this.gate='halftime';
   if(slice.snapshot.period==='ended')this.gate='ended';
   if(slice.events.length||this.total%8===0||steps===count||this.gate!=='running')frames.push(this.translate(frame(slice.snapshot)));
   this.trim();
  }
  return {frames,steps,total:this.total,gate:this.gate,retainedSnapshots:this.engine.snapshots.length,retainedEvents:this.engine.events.length};
 }
 resume(mentality:'defensive'|'balanced'|'attacking'='balanced',side:'home'|'away'='home'){
  if(!['home','away'].includes(side))throw Error('Invalid side');
  if(this.gate!=='halftime')throw Error('Not at halftime');
  if(!['defensive','balanced','attacking'].includes(mentality))throw Error('Invalid mentality');
  const e=event(this.engine.applyTacticalChange(side,{mentality}));this.trim();this.gate='running';return {...e,actorId:e.actorId===null?null:this.ids.get(e.actorId)??e.actorId,targetId:e.targetId===null?null:this.ids.get(e.targetId)??e.targetId};
 }
}
