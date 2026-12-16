const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function game(){
 const storage=new Map();
 const ctx=vm.createContext({setTimeout:()=>1,clearTimeout(){},document:{addEventListener(){},getElementById(){return null}},localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null}});
 vm.runInContext(fs.readFileSync('fm-data.js','utf8'),ctx);
 vm.runInContext(fs.readFileSync('fm-era.js','utf8'),ctx);
 vm.runInContext(script.replace(/showStart\(\);\s*$/,''),ctx);
 return code=>vm.runInContext(code,ctx);
}
test('four divisions and 92 unique clubs',()=>{const g=game();assert.equal(g('Object.keys(DIVS).length'),4);assert.equal(g('new Set(Object.values(DIVS).flat()).size'),92);});
test('new career and save round trip',()=>{const g=game();assert.equal(g("ST=freshState(DIVS[4][0]); ST.players.length"),20);assert.equal(g('ST.division'),4);assert.equal(g('selPlayers().length'),11);assert.equal(g('save(); ST=null; load()'),true);assert.equal(g('ST.matchDay'),0);});
test('match timeline agrees with final score',()=>{const g=game();assert.equal(g("ST=freshState(DIVS[4][0]); Array.from({length:100},()=>{const r=simMatch(getOpp());return r.events.every((e,i)=>e.min>=1&&e.min<=90&&(!i||e.min>=r.events[i-1].min))&&r.events.at(-1).ms===r.myG&&r.events.at(-1).os===r.oppG}).every(Boolean)"),true);});
test('result updates both teams and advances matchday',()=>{const g=game();assert.equal(g("ST=freshState(DIVS[4][0]); const opp=getOpp(); applyResult(2,1,opp); ST.matchDay===1 && ST.currentOpponent===null && ST.leagueTable.find(t=>t.name===ST.teamName).pts===3 && ST.leagueTable.find(t=>t.name===opp.name).a===2 && ST.leagueTable.every(t=>t.p===1)"),true);});
test('hub flags remain disabled during development',()=>{const m=JSON.parse(fs.readFileSync('hub.config.json','utf8').replace(/^\uFEFF/,''));assert.equal(m.hubs.switch,false);assert.equal(m.hubs.benny,false);});

test('manual scan begins neutral, wraps through neutral and selects only highlighted items',()=>{const g=game();assert.equal(g("scanPrefs.speech=false; let clicks=0; const el={classList:{contains:()=>false,remove(){},toggle(){}},dataset:{speak:'Test'},click(){clicks++}}; startScan([el]); scanSelect(); clicks===0 && scanIdx===-1"),true);assert.equal(g("scanAdvance(); scanSelect(); clicks===1 && scanIdx===0"),true);assert.equal(g("scanAdvance(); scanIdx===-1"),true);});
test('auto parking and resume do not activate choices',()=>{const g=game();assert.equal(g("scanPrefs.mode='auto';scanPrefs.parking='auto';scanPrefs.parkLoops=1;scanPrefs.speech=false;scanItems=[{classList:{toggle(){}},dataset:{speak:'Test'}}];scanIdx=0;scanAdvance();parked && scanIdx===-1"),true);});

test('recovered archive contains all 1700 source records, including excluded Colchester',()=>{const g=game();assert.equal(g('Object.keys(SQUAD_TEMPLATES).length'),85);assert.equal(g('Object.values(SQUAD_TEMPLATES).flat().length'),1700);assert.equal(g('SQUAD_TEMPLATES.Arsenal[0].name'),'David Seaman');assert.equal(g("Object.values(DIVS).flat().filter(t=>!SQUAD_TEMPLATES[t]).length"),8);});
test('every club starts with a unique 20-player squad and legal XI, numeric values and budget',()=>{const g=game();assert.equal(g("Object.values(DIVS).flat().every(t=>{ST=freshState(t);return ST.players.length===20 && new Set(ST.players.map(p=>p.name.toLowerCase())).size===20 && validXI(ST.players) && ST.balance===STARTING_BALANCE[ST.division] && ST.players.every(p=>Number.isFinite(p.value)&&p.value>0)})"),true);});
test('matchweeks have paired fixtures, no repeated opponent and balanced league totals',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');const opponents=new Set(); for(let i=0;i<seasonLength();i++){autoPickXI(ST.players);const opp=getOpp();opponents.add(opp.name);applyResult(1,1,opp);} opponents.size===seasonLength() && ST.leagueTable.every(t=>t.p===seasonLength()) && ST.leagueTable.reduce((a,t)=>a+t.f-t.a,0)===0 && ST.leagueTable.find(t=>t.name===ST.teamName).pts===seasonLength()"),true);});
test('all division wage ranges and budgets match the recovered data and income is applied',()=>{const g=game();assert.equal(g("Object.keys(DIVS).every(d=>{ST=freshState(DIVS[d][0]);return ST.players.every(p=>weeklyWage(p,d)>=WAGES_PER_WEEK[d].min && weeklyWage(p,d)<=WAGES_PER_WEEK[d].max) && Number.isFinite(clubFinance(ST.players,d).net)})"),true);assert.equal(g("ST=freshState('Aldershot');const before=ST.balance,net=clubFinance(ST.players,ST.division).net;applyResult(0,0,getOpp());ST.balance===before+net"),true);});
test('promotion preserves 92 unique league memberships and correct division sizes',()=>{const g=game();assert.equal(g("ST=freshState('Aldershot');swapDivisionClub(ST.divisions,ST.teamName,4,3);ST.divisions[3].includes(ST.teamName)&&ST.divisions[4].length===24&&ST.divisions[3].length===24&&new Set(Object.values(ST.divisions).flat()).size===92"),true);});
