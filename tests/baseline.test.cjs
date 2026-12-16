const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function game(){
 const storage=new Map();
 const ctx=vm.createContext({setTimeout:()=>1,clearTimeout(){},document:{addEventListener(){},getElementById(){return null}},localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null}});
 vm.runInContext(script.replace(/showStart\(\);\s*$/,''),ctx);
 return code=>vm.runInContext(code,ctx);
}
test('four divisions and 64 unique clubs',()=>{const g=game();assert.equal(g('Object.keys(DIVS).length'),4);assert.equal(g('new Set(Object.values(DIVS).flat()).size'),64);});
test('new career and save round trip',()=>{const g=game();assert.equal(g("ST=freshState(DIVS[4][0]); ST.players.length"),24);assert.equal(g('ST.division'),4);assert.equal(g('selPlayers().length'),11);assert.equal(g('save(); ST=null; load()'),true);assert.equal(g('ST.matchDay'),0);});
test('match timeline agrees with final score',()=>{const g=game();assert.equal(g("ST=freshState(DIVS[4][0]); Array.from({length:100},()=>{const r=simMatch(getOpp());return r.events.every((e,i)=>e.min>=1&&e.min<=90&&(!i||e.min>=r.events[i-1].min))&&r.events.at(-1).ms===r.myG&&r.events.at(-1).os===r.oppG}).every(Boolean)"),true);});
test('result updates both teams and advances matchday',()=>{const g=game();assert.equal(g("ST=freshState(DIVS[4][0]); const opp=getOpp(); applyResult(2,1,opp); ST.matchDay===1 && ST.currentOpponent===null && ST.leagueTable.find(t=>t.name===ST.teamName).pts===3 && ST.leagueTable.find(t=>t.name===opp.name).a===2 && ST.leagueTable.every(t=>t.p===1)"),true);});
test('hub flags remain disabled during development',()=>{const m=JSON.parse(fs.readFileSync('hub.config.json','utf8').replace(/^\uFEFF/,''));assert.equal(m.hubs.switch,false);assert.equal(m.hubs.benny,false);});

test('manual scan begins neutral, wraps through neutral and selects only highlighted items',()=>{const g=game();assert.equal(g("scanPrefs.speech=false; let clicks=0; const el={classList:{contains:()=>false,remove(){},toggle(){}},dataset:{speak:'Test'},click(){clicks++}}; startScan([el]); scanSelect(); clicks===0 && scanIdx===-1"),true);assert.equal(g("scanAdvance(); scanSelect(); clicks===1 && scanIdx===0"),true);assert.equal(g("scanAdvance(); scanIdx===-1"),true);});
test('auto parking and resume do not activate choices',()=>{const g=game();assert.equal(g("scanPrefs.mode='auto';scanPrefs.parking='auto';scanPrefs.parkLoops=1;scanPrefs.speech=false;scanItems=[{classList:{toggle(){}},dataset:{speak:'Test'}}];scanIdx=0;scanAdvance();parked && scanIdx===-1"),true);});
