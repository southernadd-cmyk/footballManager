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
export type EraPlayer={id:string,name:string,role:'GK'|'D'|'M'|'A',skill:number,energy:number,selected:boolean,injured?:boolean,suspension?:number,source?:string};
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
 // FM13F: every era option reaches the engine. Mentality sets the block's depth and
 // pressing; passing length sets tempo; passing height sets width and attacking focus;
 // marking selects the engine's man or zonal defending (see patch-era-engine.cjs).
 const man=t.marking==='man';
 const defensiveLine={attacking:60,balanced:50,defensive:36}[mentality];
 const press={attacking:60,balanced:50,defensive:38}[mentality]+(man?8:0);
 const compactness={attacking:46,balanced:52,defensive:64}[mentality]+(man?-6:6);
 const tempo=t.length==='long'?68:t.length==='short'?42:50;
 const width=t.height==='high'?62:t.height==='ground'?50:55;
 const focus=t.height==='high'?'wide':t.height==='ground'?'central':'balanced';
 return {formation:side.formation,mentality,style,press,width,tempo,defensiveLine,compactness,focus,marking:man?'man':'zonal'} as const;
}
export function mapSide(side:EraSide,home:boolean){
 if(!side||typeof side.name!=='string'||!side.name.trim()||!Array.isArray(side.players)||!Object.hasOwn(slots,side.formation))throw Error('Invalid squad or formation');
 const xi=side.players.filter(p=>p.selected);
 if(xi.length!==11||new Set(xi.map(p=>p.id)).size!==11||xi.some(p=>typeof p.id!=='string'||!p.id||typeof p.name!=='string'||!p.name.trim()||!Number.isFinite(p.skill)||p.skill<1||p.skill>20||!Number.isFinite(p.energy)||p.energy<=0||p.energy>20||p.injured||(p.suspension??0)>0))throw Error('Invalid selected XI');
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
 private reserves:Record<'home'|'away',EraPlayer[]>={home:[],away:[]};
 private roles=new Map<string,EraPlayer['role']>();
 private used:Record<'home'|'away',number>={home:0,away:0};
 private total=0;
 private firstHalfAdded=0;
 private duration:number;
 private retainHistory:boolean;
 private substitutionRequested=false;
 private managed=false;
 private sides:Partial<Record<'home'|'away',EraSide>>={};
 private gate:'running'|'halftime'|'substitution'|'ended'='running';
 constructor(seed:number,homeSkill=12,awaySkill=12,length=5400,fixture?:EraFixture,retainHistory=false){
  this.retainHistory=retainHistory;this.duration=length;
  if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('Invalid seed');
  if(![homeSkill,awaySkill].every(s=>Number.isFinite(s)&&s>=1&&s<=20))throw Error('Invalid skill');
  if(!Number.isInteger(length)||length<60||length>5400)throw Error('Invalid duration');
  let state=seed>>>0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
  const h=fixture?mapSide(fixture.home,true):null,a=fixture?mapSide(fixture.away,false):null;
  this.engine=new RealTimeEngine(h?.team??team(true,homeSkill),a?.team??team(false,awaySkill),{random,matchLengthSeconds:length,homeTactics:h?.tactics,awayTactics:a?.tactics});
  if(h&&a){
   this.managed=true;
   for(const side of ['home','away'] as const){
    const ordered=side==='home'?h.ordered:a.ordered;
    this.engine.state.players.filter(p=>p.side===side).forEach((p,i)=>{this.ids.set(p.id,ordered[i].id);p.stamina=ordered[i].energy*5;});
    // No invented reserves or automatic substitutions in mapped fixtures.
    this.engine.state.bench[side].length=0;
    const source=side==='home'?fixture!.home:fixture!.away;
    this.sides[side]=source;
    for(const p of ordered)this.roles.set(side+':'+p.id,p.role);
    this.reserves[side]=source.players.filter(p=>!p.selected&&!p.injured&&!(p.suspension&&p.suspension>0)&&Number.isFinite(p.energy)&&p.energy>0&&p.energy<=20&&Number.isFinite(p.skill)&&p.skill>=1&&p.skill<=20&&typeof p.id==='string'&&typeof p.name==='string').map(p=>({...p}));
    if(new Set(source.players.map(p=>p.id)).size!==source.players.length)throw Error('Duplicate squad ID');
   }
  }
 }
 private trim(){if(!this.retainHistory){this.engine.snapshots.length=0;this.engine.events.length=0;}}
 private translate(f:ReturnType<typeof frame>){const offset=f.period===1?0:this.firstHalfAdded;const id=(x:string|null)=>x===null?null:this.ids.get(x)??x;return {...f,clockTime:f.time-offset,ball:{...f.ball,ownerId:id(f.ball.ownerId)},players:f.players.map(p=>({...p,id:id(p.id)!})),events:f.events.map(e=>({...e,clockTime:e.time-(e.kind==='half_time'?0:offset),actorId:id(e.actorId),targetId:id(e.targetId)}))};}
 start(){const f={...this.translate(frame(this.engine.start())),tick:0};this.trim();return f;}
 get ticks(){return this.total;}
 get currentGate(){return this.gate;}
 requestSubstitution(){if(this.gate==='ended')throw Error('Match ended');this.substitutionRequested=this.gate==='running';return this.gate;}
 step(count:number){
  if(!Number.isInteger(count)||count<1||count>MAX_TICKS)throw Error('Invalid tick budget');
  const frames:(ReturnType<typeof frame>&{tick:number})[]=[];let steps=0;
  while(this.gate==='running'&&steps<count){
   if(this.total>=MAX_TOTAL_TICKS)throw Error('Match tick budget exceeded');
   const slice=this.engine.tick();steps++;this.total++;
   if(slice.snapshot.phase==='half_time'){this.firstHalfAdded=Math.max(0,slice.snapshot.time-this.duration/2);this.gate='halftime';}
   if(slice.snapshot.period==='ended')this.gate='ended';
   if(this.gate==='running'&&(this.substitutionRequested||(this.managed&&this.engine.state.players.some(p=>p.injurySeverity==='forced')))&&this.engine.state.restart&&!this.engine.state.activeBallAction){this.gate='substitution';}
   if(this.gate!=='running')this.substitutionRequested=false;
   if(slice.events.length||this.total%8===0||steps===count||this.gate!=='running')frames.push({...this.translate(frame(slice.snapshot)),tick:this.total});
   this.trim();
  }
  return {frames,steps,total:this.total,gate:this.gate,retainedSnapshots:this.engine.snapshots.length,retainedEvents:this.engine.events.length};
 }
 substitutions(side:'home'|'away'){
  if(!['home','away'].includes(side)||!['halftime','substitution'].includes(this.gate))throw Error('Substitutions require a stoppage');
  const remaining=2-this.used[side];
  const players=this.engine.state.players.filter(p=>p.side===side&&!p.redCard).map(p=>({id:this.ids.get(p.id)??p.id,name:p.player.info.name,role:this.roles.get(side+':'+(this.ids.get(p.id)??p.id)),stamina:p.stamina,forced:p.injurySeverity==='forced'}));
  return {remaining,forced:players.filter(p=>p.forced),players:players.filter(p=>remaining&&this.reserves[side].some(q=>q.role===p.role)).sort((a,b)=>Number(b.forced)-Number(a.forced)),reserves:remaining?this.reserves[side].map(p=>({...p})):[]};
 }
 substitute(side:'home'|'away',outId:string,inId:string){
  const options=this.substitutions(side);
  const out=options.players.find(p=>p.id===outId),incoming=options.reserves.find(p=>p.id===inId);
  if(!out||!incoming||out.role!==incoming.role)throw Error('Invalid substitution');
  const state=this.engine.state;
  const index=state.players.findIndex(p=>p.side===side&&this.ids.get(p.id)===outId);
  const old=state.players[index];
  if(!old||old.redCard||!old.onPitch||state.activeBallAction||(state.restart&&this.gate!=='substitution'))throw Error('Unsafe substitution state');
  const attributes=Object.fromEntries(keys.map(k=>[k,incoming.skill])) as unknown as PlayerAttributes;
  const player=new Player({name:incoming.name,number:90+this.used[side]},{height:180,weight:75},attributes,old.role);
  const id=side+'-manual-'+this.used[side];
  const replacement={...old,id,player,attributes,stamina:incoming.energy*5,foulsCommitted:0,foulsSuffered:0,yellowCards:0,redCard:false,injurySeverity:'none' as const,injuryPerformancePenalty:0,aggressionRisk:attributes.aggression/20,tackleTimingRisk:1-attributes.tackling/20};
  state.players[index]=replacement;
  if(state.ball.owner===old)state.ball.owner=replacement;
  if(state.ball.lastTouchPlayerId===old.id)state.ball.lastTouchPlayerId=id;
  this.ids.set(id,inId);this.roles.set(side+':'+inId,incoming.role);
  this.reserves[side]=this.reserves[side].filter(p=>p.id!==inId);
  this.used[side]++;state.substitutionsUsed[side]++;
  return {kind:'substitution',time:state.time,side,actorId:inId,targetId:outId,position:point(replacement),score:{...state.score},outcome:this.gate==='halftime'?'manager_halftime':'manager_stoppage',remaining:2-this.used[side],incomingName:incoming.name,outgoingName:out.name};
 }
 private withdrawForced(){
  if(!this.managed)return;
  const state=this.engine.state;
  const injured=state.players.filter(p=>p.injurySeverity==='forced');
  for(const p of injured){
   // Keep at least one player per team to preserve the pinned engine's restart invariants.
   if(state.players.filter(q=>q.side===p.side).length<=1)continue;
   p.onPitch=false;state.players=state.players.filter(q=>q!==p);
   if(state.ball.owner===p){const replacement=state.players.filter(q=>q.side===p.side).sort((a,b)=>Math.hypot(a.x-state.ball.x,a.y-state.ball.y)-Math.hypot(b.x-state.ball.x,b.y-state.ball.y))[0];state.ball.owner=replacement;if(replacement){replacement.x=state.ball.x;replacement.y=state.ball.y;state.ball.lastTouchPlayerId=replacement.id;}}
  }
 }
 resume(mentality:'defensive'|'balanced'|'attacking'='balanced',side:'home'|'away'='home'){
  if(!['home','away'].includes(side))throw Error('Invalid side');
  if(this.gate==='substitution'){this.withdrawForced();this.gate='running';return null;}
  if(this.gate!=='halftime')throw Error('Not at halftime');
  if(!['defensive','balanced','attacking'].includes(mentality))throw Error('Invalid mentality');
  this.withdrawForced();
  // A mapped side keeps its passing and marking; the new mentality resets line and press.
  const source=this.sides[side];
  const change=source?mapTactics({...source,tactics:{...source.tactics,style:mentality}}):{mentality};
  const e=event(this.engine.applyTacticalChange(side,change));this.trim();this.gate='running';return {...e,actorId:e.actorId===null?null:this.ids.get(e.actorId)??e.actorId,targetId:e.targetId===null?null:this.ids.get(e.targetId)??e.targetId};
 }
}

// FM13 match recovery. The engine is deterministic for a seed whatever the step batching,
// so a saved match is rebuilt by replaying the manager's decisions at the ticks they were made.
export type ReplayEntry={at:number,type:'requestSubstitution'|'substitute'|'resume',args?:{side?:'home'|'away',outId?:string,inId?:string,mentality?:'defensive'|'balanced'|'attacking'}};
export function applyEntry(s:SpatialSession,e:ReplayEntry){
 const a=e.args??{};
 if(e.type==='requestSubstitution')return s.requestSubstitution();
 if(e.type==='substitute')return s.substitute(a.side!,a.outId!,a.inId!);
 if(e.type==='resume')return s.resume(a.mentality,a.side);
 throw Error('Unknown replay entry');
}
export function replaySession(seed:number,fixture:EraFixture,log:ReplayEntry[],tick:number){
 if(!Number.isInteger(tick)||tick<0||tick>MAX_TOTAL_TICKS)throw Error('Invalid replay tick');
 if(!Array.isArray(log)||log.some((e,i)=>!Number.isInteger(e?.at)||e.at<0||(i&&e.at<log[i-1].at)))throw Error('Invalid replay log');
 const s=new SpatialSession(seed,12,12,5400,fixture);
 let frame:any=s.start(),i=0;
 for(;;){
  while(i<log.length&&log[i].at<=s.ticks)applyEntry(s,log[i++]);
  if(s.ticks>=tick)break;
  const next=i<log.length?Math.min(log[i].at,tick):tick;
  const b=s.step(Math.min(MAX_TICKS,Math.max(1,next-s.ticks)));
  if(b.frames.length)frame=b.frames[b.frames.length-1];
  // Stopped at half time or a stoppage with no decision recorded there: resume from the gate.
  if(!b.steps&&!(i<log.length&&log[i].at<=s.ticks))break;
 }
 // Only a requested substitution can be logged ahead of what was on screen.
 const pending=log.slice(i).filter(e=>e.type==='requestSubstitution');
 if(pending.length!==log.length-i)throw Error('Replay log ahead of saved point');
 return {session:s,frame,gate:s.currentGate,pending};
}
