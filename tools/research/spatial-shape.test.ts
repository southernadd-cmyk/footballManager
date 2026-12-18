// Actual pinned-engine intent and open-play spacing regressions. Not a renderer test.
import assert from 'node:assert/strict';
import {Position} from './enums/Position';
import {SpatialSession} from './spatial-adapter';
const distance=(a:any,b:any)=>Math.hypot(a.x-b.x,a.y-b.y);
for(const period of [1,2])for(const side of ['home','away']){
 const session=new SpatialSession(42,12,12,120);session.start();
 const e=(session as any).engine;e.state.period=period;e.state.phase='open_play';
 const ours=e.state.players.filter((p:any)=>p.side===side),theirs=e.state.players.filter((p:any)=>p.side!==side);
 const owner=ours.find((p:any)=>p.role!==Position.GK);owner.x=52.5;owner.y=34;
 e.state.ball.owner=owner;e.state.ball.x=owner.x;e.state.ball.y=owner.y;e.state.activeBallAction=null;e.state.secondBall=null;
 theirs.forEach((p:any,i:number)=>{p.x=52.5+(i%3-1)*2;p.y=34+(i-5)*0.8;});
 e.updateTacticalTargetPositions();e.decidePlayerIntents();
 const press=theirs.filter((p:any)=>p.currentIntent.type==='press');
 assert.equal(press.length,1,'only one assigned presser');
 assert.notEqual(press[0].role,Position.GK,'keeper cannot press in midfield');
 const keeper=theirs.find((p:any)=>p.role===Position.GK);
 const keeperDepth=(side==='home')===(period===1)?105-keeper.target.x:keeper.target.x;
 assert.ok(keeperDepth>=3&&keeperDepth<=9,'keeper recovery anchor in own end');
 // A crowd of players around a loose ball is not a licence for everyone to chase.
 e.state.ball.owner=null;e.decidePlayerIntents();
 for(const team of [ours,theirs])assert.equal(team.filter((p:any)=>p.currentIntent.type==='recover').length,1);
 e.state.secondBall={x:52.5,y:34,expiresAt:e.state.time+2};
 e.decidePlayerIntents();
 for(const team of [ours,theirs])assert.equal(team.filter((p:any)=>p.currentIntent.type==='attack_second_ball').length,1);
 // A deliberate pass receiver can still move towards the pass.
 e.state.secondBall=null;
 e.state.activeBallAction={type:'pass',teamSide:side,targetPlayer:ours[2],from:owner,target:{x:60,y:25},estimatedArrivalTime:e.state.time+1};
 e.decidePlayerIntents();
 assert.equal(ours[2].currentIntent.type,'receive_pass');
 assert.equal(ours.filter((p:any)=>p.currentIntent.type==='recover').length,0);
}
console.log('Designated press, loose/second-ball recovery, goalkeeper anchor and pass receiver passed in both halves and directions');

let frames=0,near=0,crowded=0,overlap=0,wide=0,passes=0,shots=0,goals=0;
for(const seed of [42,43,44,45,46,47]){
 const s=new SpatialSession(seed,12,12,1200),e=(s as any).engine;s.start();
 let ended=false,last:any,half=false,matchGoals=0;
 for(let i=0;i<40000;i++){
  const b=s.step(1);const f=b.frames.at(-1);
  if(f){last=f;for(const ev of f.events){if(ev.kind==='pass')passes++;if(ev.kind==='shot')shots++;if(ev.kind==='goal'){goals++;matchGoals++;}}}
  if(e.state.phase==='open_play'&&e.state.ball.owner){
   const ps=e.state.players.filter((p:any)=>p.onPitch&&!p.redCard),ball=e.state.ball;
   const neighbours=ps.filter((p:any)=>p!==ball.owner&&distance(p,ball)<8).length;
   frames++;near+=neighbours;crowded+=Number(neighbours>=5);
   for(const p of ps){
    wide+=Number(p.y<12||p.y>56);
    overlap+=Number(ps.some((q:any)=>q.side===p.side&&q!==p&&distance(q,p)<2));
    assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=105&&p.y>=0&&p.y<=68);
   }
  }
  if(b.gate==='halftime'){s.resume('balanced');half=true;}
  if(b.gate==='substitution')s.resume();
  if(b.gate==='ended'){ended=true;break;}
 }
 assert.ok(half&&ended);
 assert.equal(matchGoals,last.score.home+last.score.away);
}
const metrics={matches:6,frames,nearby:near/frames,crowdedRate:crowded/frames,overlapPlayers:overlap/frames,widePlayers:wide/frames,passes,shots,goals};
console.log(JSON.stringify(metrics));
// Broad regression guardrails, not claims of real-world match calibration.
// The previous engine averaged 5+ neighbours and crowded over half of possession frames.
assert.ok(frames>10000);
assert.ok(metrics.nearby<3&&metrics.crowdedRate<0.1);
assert.ok(metrics.overlapPlayers<0.5&&metrics.widePlayers>1.5);
assert.ok(passes>500&&passes<2500&&shots>10);
console.log('Open-play spacing and possession tempo regression passed');
