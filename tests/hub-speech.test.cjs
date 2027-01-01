'use strict';
// The Switch Game Hub's enhanced voice (SwitchHubSpeech in the hub's app.js): used when the player has it on,
// and the browser's own speech in every other case. Runs the speech and scan code of index.html on its own clock.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {fakeDocument}=require('./fake-dom.cjs');
const html=fs.readFileSync('index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/showStart\(\);\s*$/,'');
const ORIGIN='https://example.github.io';
// Like the real hub: refuses while enhanced speech is off, and a new line or cancel() ends the old one as 'cancelled'.
function hubPage(){
 const hub={on:true,lines:[],cancels:0,current:null};
 const drop=()=>{const c=hub.current;hub.current=null;if(c)c.done('cancelled');};
 hub.finish=()=>{const c=hub.current;hub.current=null;c.done('ended');};
 hub.api={version:1,
  speak(caller,text,done){if(!hub.on||caller!==hub.game)return false;drop();hub.lines.push(text);hub.current={done};return true;},
  cancel(caller){if(caller!==hub.game||!hub.current)return false;hub.cancels++;drop();return true;}};
 return hub;
}
function game({hub=hubPage(),parentOrigin=ORIGIN,synth=true,offline=false,voices=[]}={}){
 let now=0,id=0;const timers=new Map(),browser=[],listeners={},storage=new Map();
 const tick=ms=>{const end=now+ms;for(;;){const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;timers.delete(next[0]);now=next[1].at;next[1].f();}now=end;};
 const engine=synth?{getVoices:()=>voices,cancel(){},speak:u=>browser.push(u)}:undefined;
 const window={location:{origin:ORIGIN,search:offline?'?hubOffline=1':''},scrollTo(){},addEventListener:(t,f)=>{(listeners[t]??=[]).push(f);},innerHeight:800,innerWidth:1024,speechSynthesis:engine};
 window.parent=hub?{location:{origin:parentOrigin,pathname:'/switch/'},SwitchHubSpeech:hub.api,postMessage(){},document:{documentElement:{dataset:{}}}}:window;
 if(hub)hub.game=window;
 const ctx=vm.createContext({URLSearchParams,URL,setTimeout:(f,ms)=>{timers.set(++id,{at:now+ms,f});return id;},clearTimeout:i=>timers.delete(i),document:fakeDocument(html),window,location:window.location,
  speechSynthesis:engine,SpeechSynthesisUtterance:function(t){this.text=t;},localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)}});
 for(const f of ['fm-data.js','fm-squads.js','fm-era.js','fm-match.js','fm-match-timeline.js','fm-match-presentation.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
 vm.runInContext(script,ctx);
 const g=code=>vm.runInContext(code,ctx);
 g("scanPrefs.speech=true;scanPrefs.wait=true;scanPrefs.mode='auto';scanPrefs.interval=1000;stopTimer();let steps=0;scanItems=[{}];scanAdvance=()=>{steps++;}");timers.clear();
 return {g,hub,window,tick,browser,said:()=>browser.map(u=>u.text),leave:()=>(listeners.pagehide||[]).forEach(f=>f())};
}
test('hub voice: used when the player has it on, and scanning waits for it to end',()=>{
 const r=game();r.g("speak('Next match');schedule()");assert.deepEqual(r.hub.lines,['Next match']);assert.deepEqual(r.said(),[]);
 r.tick(15000);assert.equal(r.g('steps'),0);assert.equal(r.g('speaking'),true);
 r.hub.finish();assert.equal(r.g('speaking'),false);r.tick(900);assert.equal(r.g('steps'),0,'a full interval follows');r.tick(200);assert.equal(r.g('steps'),1);
});
test('hub voice: a new line replaces the old one, whose ending then changes nothing',()=>{
 const r=game();r.g("speak('first')");const old=r.hub.current;r.g("speak('second')");assert.equal(r.hub.cancels,1);
 old.done('ended');assert.equal(r.g('speaking'),true);r.hub.finish();assert.equal(r.g('speaking'),false);
});
test('hub voice: cancelling or leaving the game stops it',()=>{
 const r=game();r.g("speak('one');cancelSpeech()");assert.equal(r.hub.cancels,1);assert.equal(r.g('speaking'),false);
 r.g("speak('two')");r.leave();assert.equal(r.hub.cancels,2);assert.equal(r.hub.current,null);r.leave();assert.equal(r.hub.cancels,2);
});
test('hub voice: muted speech stays muted, and I Need Help is still called out by the browser',()=>{
 const r=game();r.g("scanPrefs.speech=false;speak('quiet')");assert.deepEqual(r.hub.lines,[]);assert.deepEqual(r.said(),[]);
 r.g('helpCall()');assert.deepEqual(r.hub.lines,[]);assert.equal(r.browser.length,1);assert.ok(r.browser[0].volume>=0.8);assert.equal(r.browser[0].text,'I need help, please! I need help, please!');
});
test('hub voice: the browser speaks when it is off, missing, broken or on another site, or the game is alone',()=>{
 const off=hubPage();off.on=false;const missing=hubPage();missing.api=undefined;const broken=hubPage();broken.api.speak=()=>{throw Error('broken');};
 const guarded=game();Object.defineProperty(guarded.window.parent,'location',{get(){throw Error('blocked by the browser');}});
 for(const [name,r] of Object.entries({off:game({hub:off}),missing:game({hub:missing}),broken:game({hub:broken}),elsewhere:game({parentOrigin:'https://elsewhere.io'}),guarded,alone:game({hub:null})})){
  r.g("speak('hello')");assert.deepEqual(r.said(),['hello'],name);assert.equal(r.g('speaking'),true,name);
  r.browser[0].onend();assert.equal(r.g('speaking'),false,name);
 }
});
test('hub voice: works without browser speech, and a hub that never answers cannot stop the scan for good',()=>{
 const r=game({synth:false});r.g("speak('hello')");assert.deepEqual(r.hub.lines,['hello']);
 r.tick(16000);assert.equal(r.g('speaking'),true);r.tick(3000);assert.equal(r.g('speaking'),false);assert.equal(r.g('steps'),1);assert.equal(r.hub.cancels,1);
});

const cloud={name:'Cloud',lang:'en-GB',localService:false},device={name:'Device',lang:'en-GB',localService:true},other={name:'Other',lang:'fr-FR',localService:true};
test('offline: saved cloud voice stays selected, but local output and forced help never call the Hub',()=>{
 const r=game({offline:true,voices:[cloud,other,device]});
 r.g("voicePrefs.voiceName='Cloud';voicePrefs.voiceIndex=0;speak('Next match');schedule()");
 assert.equal(r.browser[0].voice,device);assert.deepEqual(r.hub.lines,[]);assert.equal(r.g('voicePrefs.voiceName'),'Cloud');assert.match(r.g('offlineSpeechNotice()'),/device voice/);
 r.tick(2000);assert.equal(r.g('steps'),0);r.browser[0].onerror();r.tick(1000);assert.equal(r.g('steps'),1);
 r.g('scanPrefs.speech=false;helpCall()');assert.equal(r.browser[1].voice,device);assert.equal(r.browser[1].text,'I need help, please! I need help, please!');assert.equal(r.g('helpHold'),true);
 r.tick(12000);assert.equal(r.g('helpHold'),false);r.tick(1000);assert.equal(r.g('steps'),2);assert.equal(r.g('voicePrefs.voiceName'),'Cloud');
});
test('offline: no known local voice means text and immediate scanning; Help never claims it called aloud',()=>{
 const r=game({offline:true,voices:[cloud]});r.g("voicePrefs.voiceName='Cloud';speak('Match');schedule()");
 assert.equal(r.browser.length,0);assert.deepEqual(r.hub.lines,[]);assert.equal(r.g('speaking'),false);assert.equal(r.g("document.getElementById('announcer').textContent"),'Match');
 assert.match(r.g('offlineSpeechNotice()'),/unavailable/);r.tick(1000);assert.equal(r.g('steps'),1);
 r.g('scanPrefs.speech=false;helpCall()');assert.equal(r.g('helpHold'),false);assert.equal(r.g('speaking'),false);assert.match(r.g("document.getElementById('announcer').textContent"),/I need help/);assert.doesNotMatch(r.g("document.getElementById('scan-status').textContent"),/Calling aloud/);r.tick(1000);assert.equal(r.g('steps'),2);assert.equal(r.browser.length,0);assert.equal(r.g('voicePrefs.voiceName'),'Cloud');
});
test('offline: explicitly saved local voice remains preferred and a stalled device voice releases scan',()=>{
 const r=game({offline:true,voices:[cloud,device,other]});r.g("voicePrefs.voiceName='Other';speak('A very long line '.repeat(100));schedule()");
 assert.equal(r.browser[0].voice,other);r.tick(9999);assert.equal(r.g('speaking'),true);r.tick(1001);assert.equal(r.g('speaking'),false);assert.equal(r.g('steps'),1);
});
