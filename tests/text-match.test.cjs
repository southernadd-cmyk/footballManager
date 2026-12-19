'use strict';
// FM25 text match: chance types with matching build-up, context-aware commentary and summaries.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function load(){const ctx=vm.createContext({});for(const f of ['fm-data.js','fm-era.js','fm-match.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);return code=>vm.runInContext(code,ctx);}
const g=load(),matchHalf=g('matchHalf'),plain=x=>JSON.parse(JSON.stringify(x));
const side=(name,skill=12,tactics={})=>({name,tactics,players:['GK','D','D','D','D','M','M','M','M','A','A'].map((role,i)=>({id:name+i,name:name+' '+['Keeper','Back','Stopper','Sweeper','Full','Winger','Anchor','Playmaker','Runner','Striker','Poacher'][i],role,skill,energy:20,selected:true}))});
function play(seed,a=side('Exeter'),b=side('Mansfield'),tactics={}){
 const x=matchHalf({ours:a,theirs:b,seed,half:1,tactics}),y=matchHalf({ours:a,theirs:b,seed:seed+1,half:2,startMy:x.myG,startOpp:x.oppG,prior:x.events,tactics});
 return {events:x.events.concat(y.events),my:y.myG,opp:y.oppG};
}
const matches=Array.from({length:400},(_,i)=>play(i*7+1));
const all=matches.flatMap(m=>m.events);

test('every kind of chance happens, each with the build-up that makes sense',()=>{
 const ways={};for(const e of all)if(e.kind==='shot')ways[e.outcome]=(ways[e.outcome]||0)+1;
 for(const w of ['shot','one_on_one','header','free_kick','long_shot','penalty'])assert.ok(ways[w]>0,w+' chances happen');
 for(const m of matches)m.events.forEach((e,i)=>{
  if(e.kind!=='shot')return;const before=m.events[i-1];
  if(e.outcome==='penalty')assert.equal(before.kind,'penalty','a penalty is awarded before it is taken');
  if(e.outcome==='free_kick')assert.equal(before.kind,'foul','a free kick follows a foul');
  if(e.outcome==='header')assert.ok(['cross','corner'].includes(before.kind),'a header follows a cross or a corner');
  for(const p of [e.from,e.to])assert.ok(p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1);
 });
 // About one penalty every four matches, as in the era.
 const pens=all.filter(e=>e.kind==='penalty').length/matches.length;assert.ok(pens>.12&&pens<.4,'penalties per match '+pens);
});
test('the passing style changes the chances: high balls bring crosses and headers, long balls bring one-on-ones',()=>{
 const share=(tactics,way)=>{let n=0,t=0;for(let i=0;i<300;i++)for(const e of play(i*5+3,side('Exeter',12),side('Mansfield',12),tactics).events)if(e.kind==='shot'&&e.side==='my'){t++;if(e.outcome===way)n++;}return n/t;};
 assert.ok(share({height:'high'},'header')>share({height:'ground'},'header')*1.5);
 assert.ok(share({length:'long'},'one_on_one')>share({length:'short'},'one_on_one'));
});
test('goals are told in context: who made it, what it means and the score',()=>{
 const goals=all.filter(e=>e.kind==='goal');assert.ok(goals.length>500);
 for(const e of goals){
  assert.match(e.text,/^GOAL! .+ scores for (Exeter|Mansfield)! /);
  assert.ok(e.text.endsWith(' Exeter '+e.ms+', Mansfield '+e.os+'.'),e.text);
  assert.match(e.text,/That's the equaliser\.|take the lead\.|are in front!|extend their lead\.|A goal back for/);
 }
 assert.ok(goals.some(e=>/Made by /.test(e.text)),'assists are named');
 assert.ok(goals.some(e=>/His second of the match\./.test(e.text)));
 // An opening goal is never an equaliser, and the score in the words matches the event.
 for(const m of matches){const first=m.events.find(e=>e.kind==='goal');if(first)assert.match(first.text,/take the lead\.|are in front!/);}
 assert.doesNotMatch(all.map(e=>e.text).join('\n'),/undefined|null|NaN|\{|\.\.|!\./);
});
test('chance types and words leave the measured balance alone',()=>{
 // Same seeds as the FM16 balance test: goals depend only on expected goals.
 const goals=matches.reduce((s,m)=>s+m.my+m.opp,0)/matches.length;assert.ok(goals>2.1&&goals<3.1,'goals per match '+goals);
 const again=play(8);assert.deepEqual(plain(again),plain(play(8)),'the same seed tells the same match');
});
test('minutes and the match summary read correctly',()=>{
 assert.equal(g('minuteText')(1),'1 minute. ');assert.equal(g('minuteText')(46),'46 minutes. ');
 const ev=(kind,side)=>({kind,side});
 const events=[ev('shot','my'),ev('goal','my'),ev('shot','my'),ev('save','opp'),ev('shot','my'),ev('miss','my'),ev('shot','opp'),ev('save','my')];
 assert.equal(g('classicSummary')(events,{my:'Exeter',opp:'Mansfield'}),'Shots: Exeter 3 (2 on target), Mansfield 1 (1 on target).');
});
