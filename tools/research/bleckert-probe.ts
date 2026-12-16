// Disposable research adapter, run using upstream tsx from its checkout.
import Player,{type PlayerAttributes} from './Player';
import Team from './Team';
import RealTimeEngine from './RealTimeEngine';
import {Position} from './enums/Position';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
const roles=[Position.GK,Position.LB,Position.LCB,Position.RCB,Position.RB,Position.LM,Position.LCM,Position.RCM,Position.RM,Position.LF,Position.RF];
const keys='aggression anticipation bravery composure concentration decisions determination flair leadership offTheBall positioning teamwork vision workRate acceleration agility balance jumpingReach naturalFitness pace stamina strength corners crossing dribbling finishing firstTouch freeKickTaking heading longShots longThrows marking passing penaltyTaking tackling technique aerialReach commandOfArea communication eccentricity handling oneOnOnes reflexes rushingOut tendencyToPunch throwing'.split(' ');
function team(home:boolean,skill:number){return new Team(home,home?'Home':'Away',roles.map((role,i)=>new Player({name:(home?'H':'A')+i,number:i+1},{height:180,weight:75},Object.fromEntries(keys.map(k=>[k,skill])) as unknown as PlayerAttributes,role)));}
function run(seed:number,skill=12){let state=seed>>>0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};const e=new RealTimeEngine(team(true,skill),team(false,12),{random,matchLengthSeconds:5400});
let ticks=0;const start=performance.now();let changed=false;while(e.state.period!=='ended'&&ticks<40000){const slice=e.tick();ticks++;if(!changed&&slice.snapshot.phase==='half_time'){e.applyTacticalChange('home',{mentality:'attacking'});changed=true;}assert.ok(slice.snapshot.players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));assert.ok(Number.isFinite(slice.snapshot.ball.x));}
assert.equal(e.state.period,'ended','bounded full match');assert.ok(changed,'halftime observed');const last=e.snapshots.at(-1)!;assert.equal(last.score.home+last.score.away,e.events.filter(x=>x.type==='goal').length);return {ticks,score:last.score,events:e.events.map(x=>x.type),snapshot:JSON.stringify(last),elapsedMs:performance.now()-start};}
for(const skill of [12,16]){const a=run(42,skill),b=run(42,skill);assert.deepEqual({score:a.score,events:a.events,snapshot:a.snapshot},{score:b.score,events:b.events,snapshot:b.snapshot});console.log(JSON.stringify({engine:'Football Simulator',skill,ticks:a.ticks,score:a.score,shots:a.events.filter(x=>x==='shot').length,elapsedMs:a.elapsedMs,snapshotBytes:a.snapshot.length}));}
