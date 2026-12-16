import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {initiateGame,playIteration,startSecondHalf} from './src/engine.ts';
import {setMatchSeed} from './src/lib/common.ts';
const pitch=JSON.parse(readFileSync('src/init_config/pitch.json','utf8'));
function team(name,skill){const t=JSON.parse(readFileSync('src/init_config/team1.json','utf8'));t.name=name;t.rating=skill*5;t.players.forEach((p,i)=>{p.name=name+i;p.rating=String(skill*5);for(const k of Object.keys(p.skill))p.skill[k]=k==='jumping'?skill*12:skill*5;});return t;}
function run(seed,skill){setMatchSeed(seed);let m=initiateGame(team('Home',skill),team('Away',12),pitch);const start=performance.now();for(let i=0;i<5400;i++){if(i===2700)m=startSecondHalf(m);m=playIteration(m);assert.ok(m.ball.position.every(Number.isFinite));}const stats=[m.kickOffTeamStatistics,m.secondTeamStatistics];return {stats,half:m.half,final:JSON.stringify(m),elapsedMs:performance.now()-start};}
for(const skill of [12,16]){const a=run(42,skill),b=run(42,skill);assert.equal(a.half,2);assert.equal(a.final,b.final,'seeded final state');console.log(JSON.stringify({engine:'FootballSim',skill,iterations:5400,stats:a.stats,elapsedMs:a.elapsedMs,stateBytes:a.final.length,note:'iteration budget, not calibrated match clock'}));}
