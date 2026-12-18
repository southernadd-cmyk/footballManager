// Exercise the production engine in both halves and on both flanks.
import assert from 'node:assert/strict';
import {Position} from './enums/Position.ts';
import {SpatialSession} from './spatial-adapter.ts';
for(const period of [1,2])for(const side of ['home','away'])for(const flank of [0,1]){
 const s=new SpatialSession(42,12,12,120);s.start();
 const e=(s as any).engine;e.state.period=period;e.state.phase='open_play';
 const ours=e.state.players.filter((p:any)=>p.side===side),theirs=e.state.players.filter((p:any)=>p.side!==side);
 const d=(side==='home')===(period===1)?1:-1;
 const x=(progress:number)=>d===1?progress:105-progress;
 const y=(value:number)=>flank===0?value:68-value;
 const w=ours.find((p:any)=>p.role===Position.LM),fb=ours.find((p:any)=>p.role===Position.LB);
 const far=ours.find((p:any)=>p.role===Position.RB),a=ours.find((p:any)=>p.role===Position.LF),b=ours.find((p:any)=>p.role===Position.RF);
 const place=(p:any,px:number,py:number)=>{p.x=x(px);p.y=y(py);p.target={x:p.x,y:p.y};p.currentIntent=e.intent('hold_shape',p.target);};
 ours.forEach((p:any,i:number)=>place(p,34+i,28+i));
 theirs.forEach((p:any,i:number)=>place(p,97,3+i*6));
 place(w,67,8);place(fb,57,12);place(far,57,60);place(a,77,24);place(b,78,44);
 e.state.ball.owner=w;e.state.ball.x=w.x;e.state.ball.y=w.y;e.state.activeBallAction=null;e.state.secondBall=null;
 const carry=e.dribbleIntent(w).target;
 assert.ok((carry.x-w.x)*d>0&&Math.abs(carry.y-w.y)<3,'wide player carries along flank');
 const overlap=e.intentForTeammateInPossession(fb,w);
 assert.equal(overlap.type,'overlap');assert.ok((overlap.target.x-w.x)*d>0&&Math.abs(overlap.target.y-34)>Math.abs(w.y-34));
 place(fb,71,4);assert.equal(e.intentForTeammateInPossession(fb,w).type,'overlap','overlap persists ahead of carrier');
 assert.notEqual(e.intentForTeammateInPossession(far,w).type,'overlap','far fullback holds');
 place(w,84,8);
 const ar=e.intentForTeammateInPossession(a,w),br=e.intentForTeammateInPossession(b,w);
 assert.equal(ar.type,'make_forward_run');assert.equal(br.type,'make_forward_run');
 assert.ok(Math.abs(ar.target.y-br.target.y)>=15);
 assert.ok([ar,br].every(r=>Math.abs(r.target.y-34)<=12&&(r.target.x-x(97))*d<0));
 place(a,90,24);place(b,90,44);
 assert.equal(e.passRoute(w,a),'cross');assert.equal(e.passRoute(w,b),'cross');
 const defenders=theirs.filter((p:any)=>[Position.LCB,Position.RCB,Position.CB].includes(p.role));
 assert.ok(defenders.length>=2);
 place(defenders[0],93,24);place(defenders[1],93,44);
 e.eraAssignChallengers();e.eraAssignMarkers(w);
 assert.equal(e.eraMarkers.get(defenders[0].id),a);
 assert.equal(e.eraMarkers.get(defenders[1].id),b);
 assert.equal(new Set([...e.eraMarkers.values()].map((p:any)=>p.id)).size,e.eraMarkers.size);
 for(const defender of defenders.slice(0,2)){
  const mark=e.intentForOutOfPossession(defender,w);
  assert.equal(mark.type,'track_runner');
  const runner=e.eraMarkers.get(defender.id);
  assert.ok((mark.target.x-runner.x)*d>=0&&Math.abs(mark.target.y-runner.y)<2);
 }
 e.eraAssignMarkers(null);assert.equal(e.eraMarkers.size,0);
}
console.log('Wide carries, same-flank overlaps, distinct box runs, crosses and goal-side marking passed in both halves and on both flanks');
