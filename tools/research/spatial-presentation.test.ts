// Plays a complete real engine match through the graphical presentation on a simulated 60 Hz clock.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {SpatialSession} from './spatial-adapter';
const stub=()=>{const g:any=new Proxy({} as any,{get:(o,k)=>k in o?o[k]:k==='measureText'?(t:string)=>({width:t.length*8}):()=>{},set:(o,k,v)=>{o[k]=v;return true;}});return {getContext:()=>g};};
const ctx=vm.createContext({document:{createElement:stub}});
for(const f of ['fm-data.js','fm-era.js','fm-commentary.js','fm-spatial-playback.js','fm-match-timeline.js','fm-match-renderer.js','fm-match-presentation.js'])vm.runInContext(readFileSync('../'+f,'utf8'),ctx);
const get=(code:string)=>vm.runInContext(code,ctx);
const fixture=get(`({home:{name:'Liverpool',formation:'4-4-2',players:makeSquad('Liverpool',1)},away:{name:'Everton',formation:'4-4-2',players:makeSquad('Everton',1)}})`);
for(const [ownSide,speed] of [['home','standard'],['away','quick'],['home','relaxed'],['home','fast']]){
 const session=new SpatialSession(42,12,12,5400,fixture),first=session.start(),bridge=get('spatialPlayback')(ownSide,first);
 const emitted=first.events.length,expected:string[]=first.events.map(e=>e.kind),shown:string[]=[],gates:string[]=[];
 let fn:((now:number)=>void)|null=null,now=0,last:any=first,score=[0,0],lines=0,spoken='';
 const view=get('matchPresentation')({canvas:stub(),teams:{home:'Liverpool',away:'Everton'},ownSide,prefs:{view:'whole',speed},
  requestFrame:(f:any)=>{fn=f;return 1;},cancelFrame:()=>{fn=null;},
  step:async(n:number)=>{const b=session.step(n);for(const f of b.frames){last=f;expected.push(...f.events.map(e=>e.kind));}return b;},
  convert:(f:any)=>bridge.consume(f),voice:{speak:(t:string)=>{lines++;spoken=t;},isSpeaking:()=>false,scanMark:()=>null},
  onScore:(e:any)=>{shown.push(e.kind);score=[e.ms,e.os];},onClock(){},onText(){},onBoundary:(g:string)=>gates.push(g),onError:(e:Error)=>{throw e;}});
 assert.equal(emitted,first.events.length);
 view.start(first,bridge.initial);view.resize(990,480,1);view.play();
 while(fn){now+=1000/60;const f:(now:number)=>void=fn;fn=null;f(now);await new Promise<void>(r=>setImmediate(r));
  if(gates.length===1&&!fn){assert.equal(gates[0],'halftime');session.resume('balanced',ownSide as any);gates.push('resumed');view.play();}}
 assert.deepEqual(gates,['halftime','resumed','ended']);
 assert.deepEqual(shown,expected,'every engine event presented once, in order');
 assert.deepEqual(score,ownSide==='home'?[last.score.home,last.score.away]:[last.score.away,last.score.home]);
 assert.ok(spoken);
 console.log(JSON.stringify({ownSide,speed,minutes:+(now/60000).toFixed(1),events:shown.length,spokenLines:lines,score:last.score}));
}
console.log('Graphical presentation: complete engine stream shown once, both sides, all speeds');
