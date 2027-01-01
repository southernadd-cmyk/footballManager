const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
// The game's own files only. game(true) adds the research-only squad archive; game({dom:true}) renders
// screens into a fake DOM (tests/fake-dom.cjs): g.doc is the document and g.said what the game spoke.
const {fakeDocument}=require('./fake-dom.cjs');
function game(options=false){
 const {legacy=false,dom=false}=typeof options==='object'?options:{legacy:options};
 const storage=new Map(),said=[];
 const document=dom?fakeDocument(html):{addEventListener(){},getElementById(){return null}};
 const ctx=vm.createContext({URLSearchParams,URL,setTimeout:()=>1,clearTimeout(){},document,localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k)},
  ...(dom?{window:{scrollTo(){},addEventListener(){},innerHeight:800,innerWidth:1024}}:{})});
 vm.runInContext(fs.readFileSync('fm-data.js','utf8'),ctx);
 vm.runInContext(fs.readFileSync('fm-squads.js','utf8'),ctx);
 vm.runInContext(fs.readFileSync('fm-era.js','utf8'),ctx);
 vm.runInContext(fs.readFileSync('fm-match.js','utf8'),ctx);
 vm.runInContext(fs.readFileSync('fm-match-timeline.js','utf8'),ctx);
 vm.runInContext(fs.readFileSync('fm-match-presentation.js','utf8'),ctx);
 if(legacy)vm.runInContext(fs.readFileSync('research/legacy-squads.js','utf8'),ctx);
 vm.runInContext(script.replace(/showStart\(\);\s*$/,''),ctx);
 if(dom){ctx.__said=said;vm.runInContext('speak=t=>{__said.push(t);}',ctx);}
 const g=code=>vm.runInContext(code,ctx);
 g.doc=document;g.said=said;
 // The screen on view, and pressing one of its buttons by label.
 g.screen=()=>document.active();
 g.press=label=>{g.screen().button(label).click();return g.screen();};
 return g;
}
test('four divisions and 92 unique clubs',()=>{const g=game();assert.equal(g('Object.keys(DIVS).length'),4);assert.equal(g('new Set(Object.values(DIVS).flat()).size'),92);});
test('new career and save round trip',()=>{const g=game();assert.ok(g("ST=freshState(DIVS[4][0]); ST.players.length")>=20);assert.equal(g('ST.division'),4);assert.equal(g('selPlayers().length'),11);assert.equal(g('save(); ST=null; load()'),true);assert.equal(g('ST.matchDay'),0);});
test('match timeline agrees with final score',()=>{const g=game();assert.equal(g("ST=freshState(DIVS[4][0]); Array.from({length:100},()=>{const r=simMatch(getOpp());return r.events.every((e,i)=>e.min>=1&&e.min<=90&&(!i||e.min>=r.events[i-1].min))&&r.events.at(-1).ms===r.myG&&r.events.at(-1).os===r.oppG}).every(Boolean)"),true);});
test('result updates both teams and advances matchday',()=>{const g=game();assert.equal(g("ST=freshState(DIVS[4][0]); const opp=getOpp(); applyResult(2,1,opp); ST.matchDay===1 && ST.currentOpponent===null && ST.leagueTable.find(t=>t.name===ST.teamName).pts===3 && ST.leagueTable.find(t=>t.name===opp.name).a===2 && ST.leagueTable.every(t=>t.p===1)"),true);});
test('listed in the switch hub only; Benny flag stays off until his hub lists it',()=>{const m=JSON.parse(fs.readFileSync('hub.config.json','utf8').replace(/^\uFEFF/,''));assert.equal(m.hubs.switch,true);assert.equal(m.hubs.benny,false);assert.equal(m.profileSaves,1);});

test('manual scan begins neutral, wraps through neutral and selects only highlighted items',()=>{const g=game();assert.equal(g("scanPrefs.mode='manual';scanPrefs.speech=false; let clicks=0; const el={classList:{contains:()=>false,remove(){},toggle(){}},dataset:{speak:'Test'},click(){clicks++}}; startScan([el]); scanSelect(); clicks===0 && scanIdx===-1"),true);assert.equal(g("scanAdvance(); scanSelect(); clicks===1 && scanIdx===0"),true);assert.equal(g("scanAdvance(); scanIdx===-1"),true);});
test('auto parking and resume do not activate choices',()=>{const g=game();assert.equal(g("scanPrefs.mode='auto';scanPrefs.parking='auto';scanPrefs.parkLoops=1;scanPrefs.speech=false;scanItems=[{classList:{toggle(){}},dataset:{speak:'Test'}}];scanIdx=0;scanAdvance();parked && scanIdx===-1"),true);});

test('recovered archive contains all 1700 source records, including excluded Colchester',()=>{const g=game(true);assert.equal(g('Object.keys(SQUAD_TEMPLATES).length'),85);assert.equal(g('Object.values(SQUAD_TEMPLATES).flat().length'),1700);assert.equal(g('SQUAD_TEMPLATES.Arsenal[0].name'),'David Seaman');assert.equal(g("Object.values(DIVS).flat().filter(t=>!SQUAD_TEMPLATES[t]).length"),8);});
test('every club starts with a unique playable squad and legal XI, numeric values and budget',()=>{const g=game();assert.equal(g("Object.values(DIVS).flat().every(t=>{ST=freshState(t);return ST.players.length>=Math.max(20,OPENING_SQUADS[t].length) && new Set(ST.players.map(p=>p.name.toLowerCase())).size===ST.players.length && validXI(ST.players) && ST.balance===STARTING_BALANCE[ST.division] && ST.players.every(p=>Number.isFinite(p.value)&&p.value>0)})"),true);});
test('matchweeks have paired fixtures, home and away opponents and balanced league totals',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');const opponents=new Set(); for(let i=0;i<seasonLength();i++){autoPickXI(ST.players);const opp=getOpp();opponents.add(opp.name+':'+opp.home);applyResult(1,1,opp);} opponents.size===seasonLength() && ST.leagueTable.every(t=>t.p===seasonLength()) && ST.leagueTable.reduce((a,t)=>a+t.f-t.a,0)===0 && ST.leagueTable.find(t=>t.name===ST.teamName).pts===seasonLength()"),true);});
test('all division wage ranges and budgets match the recovered data and income is applied',()=>{const g=game();assert.equal(g("Object.keys(DIVS).every(d=>{ST=freshState(DIVS[d][0]);return ST.players.every(p=>weeklyWage(p,d)>=WAGES_PER_WEEK[d].min && weeklyWage(p,d)<=WAGES_PER_WEEK[d].max) && Number.isFinite(clubFinance(ST.players,d).net)})"),true);assert.equal(g("ST=freshState('Aldershot');const before=ST.balance,net=clubFinance(ST.players,ST.division).net;applyResult(0,0,getOpp());ST.balance===before+net"),true);});
test('promotion preserves 92 unique league memberships and correct division sizes',()=>{const g=game();assert.equal(g("ST=freshState('Aldershot');swapDivisionClub(ST.divisions,ST.teamName,4,3);ST.divisions[3].includes(ST.teamName)&&ST.divisions[4].length===24&&ST.divisions[3].length===24&&new Set(Object.values(ST.divisions).flat()).size===92"),true);});

test('hub preference mapping accepts current and legacy scan settings',()=>{const g=game();assert.equal(g("applyHubSettings('narbe-scan-settings-changed',{autoScan:true,scanSpeedIndex:2,inputSensitivityIndex:3,spaceBrake:false,waitForSpeech:true,parking:'auto',loopsBeforeParking:3});scanPrefs.mode==='auto'&&scanPrefs.interval===3000&&scanPrefs.filter===300&&!scanPrefs.brake&&scanPrefs.wait&&scanPrefs.parking==='auto'&&scanPrefs.parkLoops===3"),true);assert.equal(g("applyHubSettings('narbe-scan-settings-changed',{scanInterval:5000,inputSensitivity:50});scanPrefs.interval===5000&&scanPrefs.filter===50"),true);assert.equal(g("applyHubSettings('narbe-scan-settings-changed',{scanInterval:-1,autoScan:'false',parking:'invalid'});scanPrefs.interval===5000&&scanPrefs.mode==='auto'&&scanPrefs.parking==='auto'"),true);});
test('voice preference mapping validates settings and resolves saved name first',()=>{const g=game();assert.equal(g("applyHubSettings('narbe-voice-settings-changed',{ttsEnabled:false,voiceName:'B',voiceIndex:0,rate:1.5,pitch:0.75,volume:0.5});!scanPrefs.speech&&voicePrefs.rate===1.5&&voicePrefs.pitch===0.75&&voicePrefs.volume===0.5&&resolveVoice([{name:'A',lang:'en-GB'},{name:'B',lang:'en-US'}]).name==='B'"),true);assert.equal(g("applyHubSettings('narbe-voice-settings-changed',{rate:99,volume:-1});voicePrefs.rate===1.5&&voicePrefs.volume===0.5"),true);});

test('pagination visits every player and league row without duplication',()=>{const g=game();assert.equal(g("ST=freshState('Exeter'); [ST.players,ST.leagueTable].every(list=>[3,5,8].every(size=>{const first=pageSlice(list,0,size);const all=Array.from({length:first.pages},(_,i)=>pageSlice(list,i,size).items).flat();return all.length===list.length&&all.every((v,i)=>v===list[i])&&pageSlice(list,-1,size).index===0&&pageSlice(list,999,size).index===first.pages-1}))"),true);});
test('empty pagination is safe',()=>{const g=game();assert.equal(g("pageSlice([],9,5).pages===1&&pageSlice([],9,5).items.length===0"),true);});

test('all 92 clubs have two or three keepers and a fit replacement',()=>{const g=game();assert.equal(g("Object.values(DIVS).flat().every(team=>{ST=freshState(team);const keepers=ST.players.filter(p=>p.role==='GK');if(keepers.length<2)return false;keepers.find(p=>p.selected).energy=0;return autoPickXI(ST.players)&&validXI(ST.players)})"),true);});

test('formations select exact role counts or leave selection unchanged when unavailable',()=>{const g=game();assert.equal(g("Object.values(DIVS).flat().every(team=>{ST=freshState(team);return Object.keys(FORMATIONS).every(name=>{const before=JSON.stringify(ST.players);const possible=formationAvailable(ST.players,name);return possible?(pickFormation(ST.players,name)&&formationValid(ST.players,name)):(!pickFormation(ST.players,name)&&JSON.stringify(ST.players)===before)})})"),true);});
test('formation persists in a career save',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');ST.formation='4-3-3';save();ST=null;load()&&ST.formation==='4-3-3'"),true);});

test('tactics preserve baseline and create attack defence tradeoffs',()=>{const g=game();assert.equal(g("(()=>{const opp={attack:40,midfield:40,defence:40};const base=tacticalStrength(40,40,40,opp,{}),a=tacticalStrength(40,40,40,opp,{style:'attacking'}),d=tacticalStrength(40,40,40,opp,{style:'defensive'});return base.attack===56&&base.defence===56&&a.attack>base.attack&&a.defence<base.defence&&d.attack<base.attack&&d.defence>base.defence})()"),true);});
test('passing choices respond to positional strength and marking has energy cost',()=>{const g=game();assert.equal(g("(()=>{const opp={attack:40,midfield:60,defence:40};const f=t=>tacticalStrength(60,30,40,opp,t);return f({length:'long'}).attack>f({length:'short'}).attack&&f({height:'high'}).attack>f({height:'ground'}).attack&&f({marking:'man'}).defence>f({}).defence&&f({marking:'man'}).extraEnergy===1})()"),true);});
test('tactics normalize invalid data and persist between sessions',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');ST.tactics={style:'attacking',length:'long',height:'bad',marking:'man'};save();ST=null;load()&&ST.tactics.style==='attacking'&&ST.tactics.length==='long'&&ST.tactics.height==='mixed'&&ST.tactics.marking==='man'"),true);});

test('halves have separate time ranges and second half carries score forward',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');Array.from({length:100},()=>{const a=simulateHalf(getOpp(),1),b=simulateHalf(getOpp(),2,a.myG,a.oppG);return a.events.every(e=>e.min>=1&&e.min<=45)&&b.events.every(e=>e.min>=46&&e.min<=90&&e.ms>=a.myG&&e.os>=a.oppG)&&b.events.at(-1).ms===b.myG&&b.events.at(-1).os===b.oppG}).every(Boolean)"),true);});
test('halftime substitutions are position compatible, limited and cannot re-enter',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');(()=>{const out=ST.players.find(p=>p.selected&&p.role==='GK'),incoming=ST.players.find(p=>!p.selected&&p.role==='GK'),wrong=ST.players.find(p=>!p.selected&&p.role!=='GK'),removed=new Set();return !substitutePlayer(ST.players,out.id,wrong.id,0,removed)&&!substitutePlayer(ST.players,out.id,incoming.id,2,removed)&&substitutePlayer(ST.players,out.id,incoming.id,0,removed)&&formationValid(ST.players,ST.formation)&&!substitutePlayer(ST.players,incoming.id,out.id,1,removed)})()"),true);});
test('half participation records fatigue for both outgoing and incoming players',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');(()=>{const l=new Map(),out=ST.players.find(p=>p.selected&&p.role==='GK'),incoming=ST.players.find(p=>!p.selected&&p.role==='GK'),both=ST.players.find(p=>p.selected&&p.role!=='GK');recordHalf(l,ST.players,{});substitutePlayer(ST.players,out.id,incoming.id,0,new Set());recordHalf(l,ST.players,{marking:'man'});return l.get(out.id)===1&&l.get(incoming.id)===1.25&&l.get(both.id)===2.25})()"),true);});

test('full league schedule has exactly one home and away meeting per opponent',()=>{const g=game();assert.equal(g("Object.values(DIVS).every(teams=>{const rounds=fixtures(teams);return rounds.length===2*(teams.length-1)&&rounds.every(r=>new Set(r.flat()).size===teams.length)&&teams.every(team=>{const home=rounds.flat().filter(p=>p[0]===team),away=rounds.flat().filter(p=>p[1]===team);return home.length===teams.length-1&&away.length===teams.length-1&&new Set(home.map(p=>p[1])).size===teams.length-1&&new Set(away.map(p=>p[0])).size===teams.length-1})})"),true);});
test('old mid-season saves retain original fixture ordering and shortened season',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');delete ST.leagueLegs;ST.matchDay=3;save();ST=null;load()&&ST.leagueLegs===1&&seasonLength()===23&&JSON.stringify(currentRound())===JSON.stringify(fixtures(ST.divisions[ST.division],1)[3])"),true);});
test('new careers play 38 or 46 league matches',()=>{const g=game();assert.equal(g("Object.keys(DIVS).every(d=>{ST=freshState(DIVS[d][0]);return seasonLength()===(Number(d)===1?38:46)})"),true);});

test('both cups have 92 entrants, 91 knockout ties and one winner',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');Object.values(ST.cups).every(c=>{let count=0;while(c.round){const r=c.round;const entrants=r.pairs.flat().concat(r.byes);if(new Set(entrants).size!==entrants.length)return false;count+=r.pairs.length;advanceCup(c,ST.teamName,2,1,()=>.4);}return count===91&&c.history.length===7&&c.winner==='Exeter'})"),true);});
test('cup result advances only cup and leaves league standings untouched',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');ST.matchDay=seasonLength();const before=JSON.stringify(ST.leagueTable),day=ST.matchDay;const opp=nextCupOpponent();const result=applyResult(2,1,opp);result.winner===ST.teamName&&ST.matchDay===day&&JSON.stringify(ST.leagueTable)===before"),true);});

test('FR04 seeded halves reproduce the exact event stream',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');JSON.stringify(simulateHalf(getOpp(),1,0,0,12345))===JSON.stringify(simulateHalf(getOpp(),1,0,0,12345))"),true);});
test('FR04 goals require shots, outcomes carry score and events identify actors and coordinates',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');Array.from({length:100},(_,seed)=>{const r=simulateHalf(getOpp(),1,0,0,seed);let m=0,o=0;return r.events.every((e,i)=>{if(e.kind==='goal'){if(e.side==='my')m++;else o++;}const shotOutcome=['goal','save','miss'].includes(e.kind);return e.ms===m&&e.os===o&&e.actorId&&e.actorName&&[e.from,e.to].every(p=>p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1)&&(!shotOutcome||(i>0&&r.events[i-1].kind==='shot'&&r.events[i-1].min===e.min))})&&m===r.myG&&o===r.oppG}).every(Boolean)"),true);});
test('US09 second half uses changed tactics and lineup rather than precomputed scores',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');const opp=getOpp(),first=simulateHalf(opp,1,0,0,25);const before=simulateHalf(opp,2,first.myG,first.oppG,26);ST.tactics={style:'attacking',height:'high',length:'long',marking:'man'};const after=simulateHalf(opp,2,first.myG,first.oppG,26);JSON.stringify(before)!==JSON.stringify(after)&&after.events.every(e=>e.min>=46&&e.ms>=first.myG&&e.os>=first.oppG)"),true);});

test('a tired squad is rested until a legal eleven exists, so careers never lock',()=>{const g=game();assert.equal(g("Object.values(DIVS).flat().every(team=>{ST=freshState(team);ST.tactics.marking='man';for(let guard=0;guard<120;guard++){const o=nextMatch();if(!o)return true;if(!pickFormation(ST.players,ST.formation)){const f=Object.keys(FORMATIONS).find(f=>pickFormation(ST.players,f));if(!f)return false;ST.formation=f;}const l=new Map();recordHalf(l,ST.players,ST.tactics);recordHalf(l,ST.players,ST.tactics);applyResult(1,1,o,l);}return false;})"),true);});
test('rest leaves a playable squad alone and repairs a locked save on load',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');const was=JSON.stringify(ST);restExhaustedSquad()===0&&JSON.stringify(ST)===was"),true);assert.equal(g("ST.players.forEach(p=>p.energy=0);save();load()&&ST.restNotice&&pickFormation(ST.players,'4-4-2')"),true);});
test('FR07 table order uses goals scored then a stable tie-break',()=>{const g=game();assert.equal(g("leagueOrder([{name:'B',pts:5,f:3,a:2},{name:'A',pts:5,f:3,a:2},{name:'C',pts:5,f:8,a:7},{name:'D',pts:6,f:1,a:0}]).map(r=>r.name).join('')"),'DCAB');});
test('a damaged save is refused without leaving a partial career',()=>{const g=game();assert.equal(g("localStorage.setItem(SAVE_KEY,'{\"teamName\":\"Exeter\"}');load()===false&&ST===null"),true);});
test('save reports storage failure',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');const ok=save();localStorage.setItem=()=>{throw Error('full')};ok===true&&save()===false"),true);});
test('FR09 player leaving a full squad is identified and role cover is kept',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');['GK','D','M','A'].every(role=>{const p=releaseCandidate(role);return p&&!p.selected&&(p.role!=='GK'||role==='GK'||ST.players.filter(q=>q.role==='GK').length>MIN_KEEPERS)})"),true);});

test('career disciplinary records count once, survive saving, and expire by completed fixture',()=>{
 const g=game();
 assert.equal(g("ST=freshState('Liverpool'); var p=ST.players.find(p=>p.selected); var id=p.id; var opp=getOpp(); var ev={id:'card1',side:'my',kind:'red_card',actorId:id,outcome:'serious_foul_play'}; applyResult(1,0,opp,null,[ev,ev]); p.redCards===1&&p.suspension===3&&!p.selected"),true);
 assert.equal(g("save();load();p=ST.players.find(p=>p.id===id);p.suspension===3&&p.redCards===1&&!p.selected"),true);
 assert.equal(g("for(let i=0;i<3;i++){pickFormation(ST.players,ST.formation);applyResult(1,0,getOpp());} p.suspension===0&&p.redCards===1"),true);
});
test('fifth yellow, opposing cards ignored, and emergency academy cover avoids a lock',()=>{
 const g=game();
 assert.equal(g("ST=freshState('Liverpool'); var p=ST.players[0]; p.yellowCards=4;settleDiscipline(ST.players,[{id:'y',kind:'yellow_card',side:'my',actorId:p.id},{id:'o',kind:'red_card',side:'opp',actorId:p.id}]);p.yellowCards===5&&p.redCards===0&&p.suspension===1&&!eligiblePlayer(p)"),true);
 assert.equal(g("ST.players.filter(p=>p.role==='GK').forEach(p=>{p.suspension=2;p.selected=false});restExhaustedSquad();pickFormation(ST.players,'4-4-2')&&ST.players.some(p=>p.disciplinaryCover&&p.selected)&&ST.players.filter(p=>p.selected).every(eligiblePlayer)"),true);
});

test('career injuries survive save, fatigue rest and expire after completed matches',()=>{
 const g=game();
 assert.equal(g("ST=freshState('Liverpool'); var p=ST.players.find(p=>p.selected); var id=p.id; applyResult(1,0,getOpp(),null,[{id:'i',side:'my',kind:'injury',actorId:id,outcome:'forced'}]);p.injuryMatches===4&&p.injured&&!p.selected"),true);
 assert.equal(g("ST.players.forEach(p=>p.energy=0);save();load();p=ST.players.find(p=>p.id===id);p.injuryMatches===4&&p.injured&&!eligiblePlayer(p)"),true);
 assert.equal(g("for(let i=0;i<4;i++){pickFormation(ST.players,ST.formation);applyResult(1,0,getOpp());}p.injuryMatches===0&&!p.injured&&eligiblePlayer(p)"),true);
});
test('injuries and bans together cannot lock squad selection',()=>{
 const g=game();
 assert.equal(g("ST=freshState('Liverpool');ST.players.filter(p=>p.role==='GK').forEach((p,i)=>{if(i===0)p.suspension=2;else{p.injuryMatches=4;p.injured=true;}p.selected=false;});restExhaustedSquad();pickFormation(ST.players,'4-4-2')&&ST.players.filter(p=>p.selected).every(eligiblePlayer)"),true);
});

test('FM20 ever-presents tire, a week out restores them, and congestion and man marking cost more',()=>{
 const g=game();
 const settle=(load,congested=false)=>g(`(()=>{const p={energy:20};for(let i=0;i<40;i++)p.energy=recoverFitness(p,${load},${congested});return p.energy})()`);
 assert.equal(settle(2),15,'a player who starts every league match settles at 15');
 assert.equal(settle(2.5),11,'man-to-man marking settles at 11');
 assert.ok(settle(2,true)<=12,'every week a cup week: lower still');
 assert.equal(g("recoverFitness({energy:13},0,false)"),19,'one week out brings him back to about 19');
 assert.ok(g("recoverFitness({energy:16},2,true)")<g("recoverFitness({energy:16},2,false)"),'a congested cup week recovers less');
 assert.equal(g("isTired({energy:13})&&!isTired({energy:14})"),true);
 // Through the career: the same starter every week tires, then recovers when left out.
 assert.equal(g("ST=freshState('Liverpool');var starter=ST.players.find(p=>p.selected);starter.energy=20;for(let i=0;i<10;i++)applyMatchFatigue(new Map([[starter.id,2]]));starter.energy"),15);
 assert.equal(g("applyMatchFatigue(new Map());starter.energy"),20);
 assert.equal(g("starter.injuryMatches=3;starter.injured=true;applyMatchFatigue(new Map());starter.injured&&!eligiblePlayer(starter)&&starter.injuryMatches===3"),true);
});
test('FM20 auto pick ranks by what a player brings today, so a tired star still beats a fresh reserve',()=>{const g=game();
 const pick=g(`(()=>{const mk=(id,role,skill,energy)=>({id,name:id,role,skill,energy,selected:false,injured:false});
  const players=[mk('gk','GK',12,18),mk('gk2','GK',8,20),...[1,2,3,4,5].map(i=>mk('d'+i,'D',12,18)),...[1,2,3,4,5].map(i=>mk('m'+i,'M',12,18)),
   mk('star','A',18,14),mk('fresh','A',15,20),mk('a2','A',16,18),mk('tired','A',17,4)];
  autoPickXI(players);return players.filter(p=>p.selected&&p.role==='A').map(p=>p.id).sort().join()})()`);
 assert.equal(pick,'a2,star','18 skill at energy 14 is worth more than 15 at 20 (skill times energy alone picked the fresh one); 17 at energy 4 is rested');
});
test('FM20 morale counts results against the odds and drifts back to 10',()=>{const g=game();
 assert.deepEqual(JSON.parse(g("JSON.stringify(['favourites','even','underdogs'].map(o=>moraleAfter(10,'W',o)))")),[12,13,14]);
 assert.deepEqual(JSON.parse(g("JSON.stringify(['favourites','even','underdogs'].map(o=>moraleAfter(10,'L',o)))")),[7,8,9]);
 assert.equal(g("(()=>{let m=10;for(let i=0;i<60;i++)m=moraleAfter(m,'W','favourites');return m})()"),16,'an unbeaten run as favourites levels off near 16');
 assert.equal(g("(()=>{let m=10;for(let i=0;i<60;i++)m=moraleAfter(m,'L','even');return m})()"),5,'a losing run against equals levels off near 5');
 assert.equal(g("(()=>{let m=10;for(let i=0;i<60;i++)m=moraleAfter(m,'L','underdogs');return m})()"),7,'losing as underdogs hurts less');
 assert.equal(g("(()=>{let m=4;m=moraleAfter(m,'W','underdogs');return m})()"),9,'one upset lifts a struggling side');
 assert.equal(g("JSON.stringify([moraleLevel(14),moraleLevel(13),moraleLevel(7),moraleLevel(6)])"),'["High","Steady","Steady","Low"]');
 // In a career: beating a much weaker side is worth less than beating a stronger one.
 assert.equal(g("ST=freshState('Liverpool');const weak={name:'Walsall',division:4,home:true};matchOdds(ST.players,opponentSetup(weak).players)"),'favourites');
});
test('FM20 squad, player, pre-match and hub screens show tiredness, odds and morale level',()=>{const d=game({dom:true});
 d("save=()=>true;ST=freshState('Exeter');ST.morale=15;var tired=ST.players.find(p=>p.selected&&p.role==='GK');tired.energy=9");
 d('showSquad(true)');const sq=d.screen().text();
 assert.ok(sq.includes('1 tired'),'squad status counts tired starters');
 assert.ok(d.screen().html().includes('sv bad">9<'),'tired energy marked');
 assert.ok(d.doc.querySelectorAll('.player-card').some(c=>c.dataset.speak.startsWith(d('tired.name'))&&c.dataset.speak.includes('energy 9, tired')),'card speech says tired');
 d('showPlayer(tired.id)');assert.ok(d.screen().text().includes('9/20 · tired: a week out of the team brings him back'));
 d('showPreMatch()');const pm=d.screen().text();
 assert.ok(pm.includes('15/20 · High'));
 assert.ok(/Odds(Favourites|Evenly matched|Underdogs)/.test(pm.replace(/\s+/g,'')),'odds shown');
 assert.ok(pm.includes('Tired in your eleven')&&pm.includes('1 of 11')&&pm.includes(d('tired.name')+' (9)'));
 d.said.length=0;d.press('Read match preview');assert.ok(d.said.at(-1).includes('Morale 15 out of 20, high.')&&d.said.at(-1).includes('Tired in your eleven: 1: '+d('tired.name')));
 d('showHub()');assert.ok(d.screen().text().includes('15/20 · High'));
 d.said.length=0;d.press('Read club status');assert.ok(d.said.at(-1).includes('Morale 15 out of 20, high. 1 of your eleven tired.'));
});


test('background results favour stronger squads and home sides without guaranteeing victory',()=>{
 const g=game();
 assert.equal(g("(()=>{const strong={attack:17,defence:17},weak={attack:8,defence:8};const x=computerExpectedGoals(strong,weak),y=computerExpectedGoals(weak,strong),z=computerExpectedGoals(strong,strong);return x.home>x.away&&y.away>y.home&&z.home>z.away&&x.home<=4.5&&x.away>=.15})()"),true);
 assert.equal(g("(()=>{let seed=42;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};let w=0,l=0,draw=0;const x=computerExpectedGoals({attack:17,defence:17},{attack:8,defence:8});for(let i=0;i<2000;i++){const h=poissonGoals(x.home,rng),a=poissonGoals(x.away,rng);if(h>a)w++;else if(h<a)l++;else draw++;}return w>l*3&&l>0&&draw>0})()"),true);
 assert.equal(g("Object.values(DIVS).flat().every(t=>{const p=computerProfile(t);return Number.isFinite(p.attack)&&Number.isFinite(p.defence)&&p.attack>0&&p.defence>0})"),true);
});

test('historical batch contains real named candidates without generated starting reserves',()=>{const g=game(true);assert.equal(g("Object.keys(HISTORICAL_STARTERS).every(t=>{const p=legacySquad(t,1);return formationAvailable(p,'4-4-2')&&p.every(q=>q.source==='historical candidate'&&q.historicalSource)&&new Set(p.map(q=>q.name)).size===p.length})"),true);});

test('documented later transfers are excluded from destination opening-day candidates without deleting season evidence',()=>{const g=game(true);assert.equal(g("OPENING_DAY_TRANSFERS.every(t=>{const all={...HISTORICAL_STARTERS,...FIRST_DIVISION_CANDIDATES,...SECOND_DIVISION_CANDIDATES,...THIRD_DIVISION_CANDIDATES,...FOURTH_DIVISION_CANDIDATES};return Object.values(all[t.to].players).flat().includes(t.name)&&!Object.values(openingDayCandidate(t.to,all[t.to]).players).flat().includes(t.name)&&Object.values(openingDayCandidate(t.from,all[t.from]).players).flat().includes(t.name)&&t.source&&t.date})"),true);});

test('club-history later arrivals are excluded while raw candidate evidence is preserved',()=>{const g=game(true);assert.equal(g("OPENING_DAY_LATE_ARRIVALS.every(t=>{const all={...HISTORICAL_STARTERS,...FIRST_DIVISION_CANDIDATES,...SECOND_DIVISION_CANDIDATES,...THIRD_DIVISION_CANDIDATES,...FOURTH_DIVISION_CANDIDATES};return Object.values(all[t.team].players).flat().includes(t.name)&&!Object.values(openingDayCandidate(t.team,all[t.team]).players).flat().includes(t.name)&&t.source&&t.date})"),true);});

test('opening-day evidence retains known players and adds missing Kernaghan',()=>{const g=game(true);assert.equal(g("Object.values(openingDayCandidate('Middlesbrough',SECOND_DIVISION_CANDIDATES.Middlesbrough).players).flat().includes('Alan Kernaghan')"),true);assert.equal(g("legacySquad('Chelsea',1).find(p=>p.name==='Dave Beasant').openingDaySource===OPENING_DAY_EVIDENCE.Chelsea.source"),true);});

test('graphical match clock names the competition and round instead of a generic label',()=>{assert.ok(!html.includes('League or cup match'));assert.match(html,/const mode=!career\?'Research preview':opp\.competition\?CUP_NAMES\[opp\.competition\]\+' · '\+opp\.round:'Division '\+ST\.division\+' · League match '/);});

test('FM13F computer clubs choose a valid, deterministic set-up from their own squad',()=>{const g=game();assert.equal(g(`Object.entries(DIVISIONS).every(([d,teams])=>teams.every(t=>{const p=makeSquad(t,+d),lvl=squadLines(p).level;return [[lvl,true],[lvl+2,false],[lvl-2,true]].every(([opponent,home])=>{const a=clubSetup(t,p,{opponent,home}),b=clubSetup(t,makeSquad(t,+d),{opponent,home});return JSON.stringify(a)===JSON.stringify(b)&&Object.hasOwn(FORMATIONS,a.formation)&&formationAvailable(p,a.formation)&&JSON.stringify(normalizeTactics(a.tactics))===JSON.stringify(a.tactics);});}))`),true);});

test('FM13F set-up reacts to the fixture and keeps club profiles',()=>{const g=game();
 assert.equal(g(`(()=>{const p=makeSquad('Wimbledon',1),t=clubSetup('Wimbledon',p,{opponent:squadLines(p).level,home:true}).tactics;return t.length+t.height+t.marking})()`),'longhighman');
 assert.equal(g(`(()=>{const p=makeSquad('Liverpool',1),t=clubSetup('Liverpool',p,{opponent:squadLines(p).level,home:false}).tactics;return t.length+t.height})()`),'shortground');
 assert.equal(g(`(()=>{const p=makeSquad('Walsall',4),s=clubSetup('Walsall',p,{opponent:squadLines(p).level+3,home:false});return s.tactics.style+(s.formation!=='4-4-2')})()`),'defensivetrue');
 assert.equal(g(`(()=>{const p=makeSquad('Liverpool',1);return clubSetup('Liverpool',p,{opponent:squadLines(p).level-3,home:true}).tactics.style})()`),'attacking');
 assert.equal(g(`(()=>{const p=makeSquad('Liverpool',1);return clubSetup('Liverpool',p,{opponent:squadLines(p).level-3,home:false}).tactics.style})()`),'balanced');
});

test('FM13F graphical match and pre-match screen use the opponent set-up',()=>{
 assert.ok(!html.includes("theirs={name:opp.name,formation:'4-4-2'"));
 assert.match(html,/theirs=\{name:opp\.name,formation:setup\.formation,players:setup\.players,tactics:setup\.tactics\}/);
 {const d=game({dom:true});d("ST=freshState('Burnley');showPreMatch()");assert.ok(d.screen().text().includes(d("setupSummary(opponentSetup(getOpp()))")),'pre-match shows the set-up they will play');}
 const g=game();g("ST=freshState('Burnley')");
 assert.equal(g(`(()=>{const opp={name:'Walsall',home:true},a=opponentSetup(opp),b=opponentSetup(opp);return formationValid(a.players,a.formation)&&setupSummary(a)===setupSummary(b)})()`),true);
});

test('FM13 saves are versioned and schema 1 careers still load',()=>{const g=game();
 g("ST=freshState('Burnley');save()");
 assert.equal(g("JSON.parse(localStorage.getItem(SAVE_KEY)).schema"),2);
 assert.equal(g("JSON.parse(localStorage.getItem(SAVE_KEY)).career.teamName"),'Burnley');
 g("localStorage.setItem(SAVE_KEY,JSON.stringify(freshState('Walsall')))");
 assert.equal(g("ST=null;load()&&ST.teamName+':'+(MATCH===null)"),'Walsall:true');
 g("localStorage.setItem(SAVE_KEY,JSON.stringify({schema:3,career:freshState('Walsall')}))");
 assert.equal(g("ST=null;load()"),false,'a save from a newer version is refused, not misread');
});

test('FM13 match checkpoint travels with the career and clears with the result',()=>{const g=game();
 g("ST=freshState(DIVS[4][0]);var opp=getOpp();MATCH={kind:'classic',key:fixtureKey(opp),opp,phase:'play',half:2,events:[],idx:0,myG:0,oppG:2,used:1,removed:[],ledger:[]};save()");
 assert.equal(g("ST=null;MATCH=null;load()&&MATCH.kind+':'+MATCH.oppG+':'+MATCH.used"),'classic:2:1','reload keeps the match in progress');
 g("applyResult(0,2,MATCH.opp)");
 const saved=JSON.parse(g("localStorage.getItem(SAVE_KEY)"));
 assert.equal(saved.match,null,'result and checkpoint clearance in one write');
 assert.equal(saved.career.matchDay,1);
 // Applying the same fixture again changes nothing.
 g("var before=JSON.stringify(ST.leagueTable);applyResult(0,2,opp)");
 assert.equal(g("ST.matchDay"),1);assert.equal(g("JSON.stringify(ST.leagueTable)===before"),true);
 // A checkpoint for a fixture whose result is already recorded is dropped on load.
 g("ST.matchDay=0;MATCH={kind:'classic',key:ST.lastResult.key,opp,phase:'fulltime',half:2,events:[],idx:0,myG:0,oppG:2,used:0,removed:[],ledger:[]};save()");
 assert.equal(g("load()&&MATCH===null"),true);
 // A new career never inherits another career's match.
 g("MATCH={kind:'classic',opp};ST=freshState('Burnley')");assert.equal(g("MATCH"),null);
});

test('FM13 Continue returns to a match in progress, and both matches checkpoint',()=>{
 assert.match(html,/if \(load\(\)\) \{ if\(MATCH\)resumeMatch\(\); else showHub\(\); \}/);
 for(const phase of ["checkpoint('play')","checkpoint('halftime')","checkpoint('fulltime')"])assert.ok(html.includes(phase),phase);
 assert.match(html,/client\.request\('replay',\{seed,fixture:kickoff,log,tick:resume\.tick\}\)/);
 assert.match(html,/kickoff=JSON\.parse\(JSON\.stringify\(fixture\)\)/,'kick-off squads saved before substitutions change them');
 assert.ok(html.includes("function leave(){forget();"),'leaving the research preview clears its checkpoint');
});

test('A career match cannot be abandoned: it can be simulated to full time instead',()=>{
 assert.ok(!html.includes('Abandon match'),'no abandon option');
 assert.match(html,/const exitChoice=\(\)=>career\?\[\]:\[\['Exit experimental preview',leave\]\]/,'only the research preview can be left');
 assert.match(html,/function simulateChoice\(\)\{return career\?\[\['Simulate to full time',confirmSimulate\]\]:\[\];\}/);
 assert.ok(html.includes("['Back to match',back],['Repeat warning'"),'safe choice precedes explicit simulation');
 assert.ok(html.includes('const rest=await view.finish();'),'events already fetched but not shown are counted');
 assert.ok(html.includes('for(const f of r.frames)bridge.consume(f).forEach(noteEvent);'),'simulated events reach the career like watched ones');
 assert.ok(html.includes("onScore:noteEvent,"),'watched and simulated events share one path');
 assert.ok(html.includes("controls(career?[['Restart with classic text match',classicFallback]]:[['Return to pre-match',leave]])"),'a failure offers only the classic restart in a career');
 assert.equal((html.match(/simulateChoice\(\)/g)||[]).length,3,'offered during play and at half time');
});

// US16: a game loaded as if the Switch hub launched it, sharing one localStorage between launches.
function hubGame(storage,search,{parentOrigin='https://host.test',path='/switch/'}={}){
 const parent={location:{origin:parentOrigin,pathname:path},postMessage(){}};
 const win={location:{origin:'https://host.test',search},parent,addEventListener(){}};
 const ctx=vm.createContext({URLSearchParams,URL,window:win,location:win.location,setTimeout:()=>1,clearTimeout(){},document:{referrer:'',addEventListener(){},getElementById(){return null}},
  localStorage:{setItem:(k,v)=>storage.set(k,String(v)),getItem:k=>storage.get(k)??null}});
 for(const f of ['fm-data.js','fm-squads.js','fm-era.js','fm-match.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
 vm.runInContext(script.replace(/showStart\(\);\s*$/,''),ctx);
 return code=>vm.runInContext(code,ctx);
}
const PLAYER_A='0123456789abcdef0123456789abcdef',PLAYER_B='fedcba9876543210fedcba9876543210';

test('US16 profile launch validation follows the hub contract',()=>{const g=game();
 const win=(search,parent)=>{const w={location:{origin:'https://host.test',search}};w.parent=parent===undefined?{location:{origin:'https://host.test',pathname:'/switch/'}}:parent===null?w:parent;return w;};
 const mode=(search,parent)=>g('storageProfile')(search,win(search,parent)).mode;
 assert.equal(mode(''),'standalone');
 assert.equal(mode('?hubProfile='+PLAYER_A),'profile');
 assert.equal(mode('?hubProfile=ABC'),'invalid','malformed identity');
 assert.equal(mode('?hubProfile='+PLAYER_A.toUpperCase()),'invalid','must be lowercase');
 assert.equal(mode('?hubProfile='+PLAYER_A,null),'invalid','not inside a frame');
 assert.equal(mode('?hubProfile='+PLAYER_A,{location:{origin:'https://other.test',pathname:'/switch/'}}),'invalid','different origin');
 assert.equal(mode('?hubProfile='+PLAYER_A,{location:{origin:'https://host.test',pathname:'/benny/'}}),'invalid','not the Switch hub');
 assert.equal(mode('?hubProfile='+PLAYER_A,{get location(){throw Error('cross-origin')}}),'invalid','unreadable parent');
});

test('US16 each hub player keeps a separate career and the shared save is untouched',()=>{
 const storage=new Map();
 const solo=game();solo("ST=freshState('Burnley');save()");
 // game() keeps its own storage, so seed the shared standalone save directly.
 storage.set('football-manager-1990-save',JSON.stringify({schema:2,career:solo("ST"),match:null}));storage.set('fm-scan-prefs','{"interval":2000}');
 const a=hubGame(storage,'?hubProfile='+PLAYER_A);
 assert.equal(a("PROFILE.mode"),'profile');
 assert.equal(a("hasSave()"),false,'no fallback to the shared save');
 assert.equal(a("scanPrefs.interval"),2000,'shared scan preferences not read: the 2 s default stays');
 a("ST=freshState('Walsall');save();scanPrefs.interval=900;gameStore.setItem('fm-scan-prefs',JSON.stringify(scanPrefs))");
 const b=hubGame(storage,'?hubProfile='+PLAYER_B);
 assert.equal(b("hasSave()"),false,'another player sees no career');
 b("ST=freshState('Aldershot');save()");
 assert.equal(JSON.parse(storage.get('switch-hub-save-v1:'+PLAYER_A+':football-manager:career')).career.teamName,'Walsall');
 assert.equal(JSON.parse(storage.get('switch-hub-save-v1:'+PLAYER_B+':football-manager:career')).career.teamName,'Aldershot');
 assert.equal(JSON.parse(storage.get('switch-hub-save-v1:'+PLAYER_A+':football-manager:scan-prefs')).interval,900);
 assert.equal(JSON.parse(storage.get('football-manager-1990-save')).career.teamName,'Burnley','standalone save unchanged');
 assert.equal(storage.get('fm-scan-prefs'),'{"interval":2000}','standalone preferences unchanged');
 assert.equal(hubGame(storage,'?hubProfile='+PLAYER_A)("load()&&ST.teamName"),'Walsall','player A resumes their own career');
 assert.ok([...storage.keys()].every(k=>['football-manager-1990-save','fm-scan-prefs'].includes(k)||/^switch-hub-save-v1:[0-9a-f]{32}:football-manager:(career|scan-prefs)$/.test(k)),'only contract keys written');
});

test('US16 a malformed hub launch saves nothing',()=>{
 const storage=new Map([['football-manager-1990-save','{"schema":2,"career":{"teamName":"Burnley"},"match":null}']]);
 const bad=hubGame(storage,'?hubProfile=not-a-player');
 assert.equal(bad("PROFILE.mode"),'invalid');
 assert.equal(bad("hasSave()"),false);
 assert.equal(bad("ST=freshState('Walsall');save()"),false,'save reports failure');
 assert.deepEqual([...storage.keys()],['football-manager-1990-save']);
 assert.equal(JSON.parse(storage.get('football-manager-1990-save')).career.teamName,'Burnley');
 assert.match(html,/This hub launch could not be matched to a player, so progress will not be saved/);
});

test('Deploy tags every script and the worker with a hash of its contents',()=>{
 const os=require('node:os'),path=require('node:path'),{stamp}=require('../tools/stamp-assets.cjs');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fm-stamp-'));
 try{
  const scripts=[...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(scripts.length>=7,'scripts found');
  fs.writeFileSync(path.join(dir,'index.html'),html);
  for(const f of scripts)fs.copyFileSync(f,path.join(dir,f));
  fs.writeFileSync(path.join(dir,'spatial-worker.mjs'),'self.onmessage=()=>{};');
  const tags=stamp(dir),out=fs.readFileSync(path.join(dir,'index.html'),'utf8');
  assert.deepEqual(Object.keys(tags).sort(),[...scripts,'spatial-worker.mjs'].sort());
  for(const f of scripts)assert.ok(out.includes('src="'+f+'?v='+tags[f]+'"'),f);
  assert.ok(out.includes("new Worker('spatial-worker.mjs?v="+tags['spatial-worker.mjs']+"'"),'worker tagged');
  assert.ok(Object.values(tags).every(v=>/^[0-9a-f]{10}$/.test(v)));
  assert.equal(out.replace(/\?v=[0-9a-f]{10}/g,''),html,'nothing else changes');
  assert.throws(()=>stamp(dir),/Already tagged/,'never stamps twice');
  // A changed file gets a new tag; an unchanged one keeps its tag, so it stays cached.
  fs.writeFileSync(path.join(dir,'index.html'),html);fs.appendFileSync(path.join(dir,'fm-era.js'),'\n');
  const again=stamp(dir);
  assert.notEqual(again['fm-era.js'],tags['fm-era.js']);assert.equal(again['fm-data.js'],tags['fm-data.js']);
  fs.writeFileSync(path.join(dir,'index.html'),html);fs.rmSync(path.join(dir,'spatial-worker.mjs'));
  assert.throws(()=>stamp(dir),/ENOENT/,'a missing worker stops the deploy');
  fs.writeFileSync(path.join(dir,'index.html'),html.replace('src="fm-era.js"','src="https://cdn.test/fm-era.js"'));
  assert.throws(()=>stamp(dir),/Not a local script/);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
 assert.match(fs.readFileSync('.github/workflows/pages.yml','utf8'),/build-spatial-worker\.cjs --test\r?\n(?:.*\r?\n)*?\s+- run: node tools\/build-offline\.cjs _site\r?\n\s+- run: node tools\/check-offline-manifest\.cjs _site\r?\n\s+- uses: actions\/configure-pages[\s\S]*?path: _site/,'deploy builds the worker, then builds and verifies the offline package');
 assert.match(fs.readFileSync('tools/build-offline.cjs','utf8'),/const files=buildSite\(site\);stamp\(site\);[\s\S]*execFileSync\(process\.execPath,\[path\.join\(__dirname,'generate-offline-manifest\.cjs'\)/,'manifest generated after stamping the copied site');
 assert.ok(!/\?v=/.test(html),'committed page keeps plain addresses');
});

test('the published site holds only what the game loads',()=>{
 const os=require('node:os'),path=require('node:path'),{siteFiles,buildSite}=require('../tools/build-site.cjs');
 const files=siteFiles();
 assert.deepEqual(files.filter(f=>f.endsWith('.js')||f.endsWith('.mjs')).sort(),['fm-achievements.js','fm-commentary.js','fm-data.js','fm-era.js','fm-match-presentation.js','fm-match-renderer.js','fm-match-timeline.js','fm-match.js','fm-spatial-playback.js','fm-squads.js','spatial-worker.mjs']);
 for(const f of ['index.html','favicon.svg','hub.config.json','cover.svg','cover.webp','spatial-worker-LICENSE.txt'])assert.ok(files.includes(f),f);
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'fm-site-root-')),out=path.join(root,'_site');
 try{
  for(const f of files)fs.writeFileSync(path.join(root,f),f==='index.html'?html:'x');
  fs.mkdirSync(path.join(root,'research'));fs.writeFileSync(path.join(root,'research','legacy-squads.js'),'x');
  buildSite(out,root);
  assert.deepEqual(fs.readdirSync(out).sort(),[...files].sort(),'research, tools, tests and docs stay out');
  fs.rmSync(path.join(root,'cover.svg'));assert.throws(()=>buildSite(out,root),/Missing site file: cover.svg/);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

// 1990/91 squad import: reviewed real players unchanged, temporary academy players only as cover.
test('new careers use every reviewed 1990/91 player, unchanged, at all 92 clubs',()=>{const g=game();
 assert.equal(g("Object.keys(OPENING_SQUADS).length"),92);
 assert.equal(g("Object.values(OPENING_SQUADS).flat().length"),2023);
 assert.equal(g(`Object.entries(DIVS).every(([d,teams])=>teams.every(t=>{const s=makeSquad(t,+d),real=s.filter(p=>p.source==='historical');
  return JSON.stringify(real.map(p=>[p.id,p.name,p.role,p.skill,p.dateOfBirth||'']))===JSON.stringify(OPENING_SQUADS[t].map(r=>['h:'+r[0],r[1],r[2],r[4],r[3]]))
   &&real.every(p=>p.value===marketValue(p.role,p.skill,+d)&&['earlier game rating','estimate'].includes(p.ratingSource))
   &&s.every(p=>p.source==='historical'||p.source==='academy');}))`),true);
 // Ratings the game already had are kept for the same player at the same club.
 assert.equal(g("makeSquad('Arsenal',1).find(p=>p.name==='David Seaman').skill"),19);
 assert.equal(g("makeSquad('Arsenal',1).find(p=>p.name==='David Seaman').selected"),true);
});
test('academy players cover keepers, every formation and a spare in each role, and are always labelled',()=>{const g=game();
 assert.equal(g("JSON.stringify(ACADEMY_COVER)"),'{"GK":2,"D":6,"M":6,"A":5}');
 assert.equal(g(`Object.entries(DIVS).every(([d,teams])=>teams.every(t=>{const s=makeSquad(t,+d),count=r=>s.filter(p=>p.role===r).length;
  return s.length>=20&&count('GK')>=2&&Object.values(FORMATIONS).every(f=>Object.entries(f).every(([r,n])=>count(r)>=n+1))&&Object.keys(FORMATIONS).every(f=>formationAvailable(s,f))
   &&new Set(s.map(p=>p.name.toLowerCase())).size===s.length;}))`),true);
 const academy=g(`JSON.stringify(Object.entries(DIVS).flatMap(([d,teams])=>teams.flatMap(t=>makeSquad(t,+d).filter(p=>p.source==='academy').map(p=>({...p,team:t,division:+d})))))`);
 const list=JSON.parse(academy),real=new Set(g("JSON.stringify(Object.values(OPENING_SQUADS).flat().map(r=>r[1].toLowerCase()))").length&&JSON.parse(g("JSON.stringify(Object.values(OPENING_SQUADS).flat().map(r=>r[1].toLowerCase()))")));
 assert.equal(list.length,111);
 for(const p of list){
  assert.ok(p.temporary&&p.id.startsWith(p.team+':academy:'),p.name);
  assert.ok(p.age>=16&&p.age<=19,p.name+' age '+p.age);
  assert.match(p.name,/^[A-Z][a-z]+ [A-Z][a-z]+$/);
  assert.ok(!real.has(p.name.toLowerCase()),'shares a real player name: '+p.name);
  assert.ok(p.skill>=2&&p.skill<=[0,11,9,6,5][p.division],p.name+' skill');
 }
 // Hull have one researched keeper, so an academy keeper is added; Walsall need none.
 assert.equal(g("makeSquad('Hull',2).filter(p=>p.role==='GK'&&p.source==='academy').length"),1);
 assert.equal(g("makeSquad('Walsall',4).filter(p=>p.source==='academy').length"),0);
 assert.equal(g("JSON.stringify(makeSquad('Rochdale',4))===JSON.stringify(makeSquad('Rochdale',4))"),true,'deterministic');
});
test('adding real players to the data automatically drops the academy players they replace',()=>{const g=game();
 const before=g("makeSquad('Hull',2).filter(p=>p.source==='academy').map(p=>p.role).join()");
 assert.ok(before.includes('GK'));
 g("OPENING_SQUADS.Hull.push(['0000000000aa','Test Keeper','GK','1965-01-01',9,'',0])");
 const after=g("makeSquad('Hull',2)");
 assert.equal(g("makeSquad('Hull',2).filter(p=>p.role==='GK'&&p.source==='academy').length"),0);
 assert.equal(g("makeSquad('Hull',2).some(p=>p.name==='Test Keeper')"),true);
 g("OPENING_SQUADS.Hull.pop()");
});
test('existing saves keep their squads, and the transfer market offers real players only',()=>{const g=game(true);
 g("ST=freshState('Hull');ST.players=legacySquad('Hull',2);save();ST=null;load()");
 assert.equal(g("ST.players.some(p=>p.source==='academy')"),false,'a saved squad is not rebuilt on load');
 assert.equal(g("save=()=>true;ST=freshState('Hull');ensureMarket().list.every(e=>{const squad=clubSquad(e.team,e.division),p=squad.find(q=>q.id===e.id);return p&&!isTemporary(p)&&!leaveBlock(squad,p);})"),true,'academy players are never offered, nor players their club cannot spare');
 {const d=game({dom:true});d("ST=freshState('Exeter');ST.players.filter(p=>p.role==='GK').slice(1).forEach(p=>ST.players.splice(ST.players.indexOf(p),1));ST.players.push(academyPlayer('Exeter',3,'GK',ST.players,'test'));showSquad(true)");
  const card=d.screen().querySelectorAll('.player-card').find(c=>c.dataset.speak.includes('academy player'));
  assert.ok(card,'academy player read out on the squad screen');assert.match(card.text(),/\(academy\)/,'and shown');}
 assert.match(html,/<script src="fm-data\.js"><\/script>\n<script src="fm-squads\.js"><\/script>\n<script src="fm-era\.js"><\/script>/);
 // Emergency cover for bans and injuries is also a labelled academy player.
 assert.equal(g("(()=>{const p=makeSquad('Hull',2);p.filter(q=>q.role==='GK').forEach(q=>q.injuryMatches=3);disciplinaryCover(p,'Hull',2);const c=p.find(q=>q.disciplinaryCover);return c.source+' '+c.temporary+' '+c.role})()"),'academy true GK');
});

test('classic theme: status bar on career screens, plain labels, accessible highlights kept',()=>{const g=game();
 // No emoji in any label; the league table keeps a non-colour marker for your club.
 assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html.replace("${me ? ' ★' : ''}",'')),'no emoji in the interface');
 assert.match(html,/\.btn\.scan-hi,\.player-card\.scan-hi\{outline:4px solid var\(--accent\)!important/,'thick scan outline');
 assert.match(html,/\.btn\{padding:10px 14px;margin:5px 0;min-height:44px\}/,'44px targets');
 assert.deepEqual(JSON.parse(g("JSON.stringify(CAREER_SCREENS)")),['s-squad','s-prematch','s-table','s-hub','s-transfers','s-finances','s-contracts']);
 // The bar summarises the club on career screens only; the hub office shows the next match and league position.
 const d=game({dom:true}),bar=d.doc.getElementById('career-bar');
 assert.equal(bar.hidden,true,'hidden until a career starts');
 d("ST=freshState('Exeter');ST.balance=-1000;showHub()");
 assert.equal(bar.hidden,false);assert.equal(bar.text(),'Exeter Division 3 Season 1 · Match 1 of 46 Balance -£1k');assert.ok(bar.html().includes('cb-v bad'),'an overdraft is marked');
 const office=d.doc.getElementById('s7-header').html();
 for(const label of ['aria-label="Next match"','aria-label="Club status"','aria-label="Morale 10 out of 20"'])assert.ok(office.includes(label),label);
 d("showTeamSelect()");assert.equal(bar.hidden,true,'not on the club choice screen');
});

test('league zones follow division rules: no promotion from Division 1, no relegation from Division 4',()=>{const g=game();
 assert.deepEqual(JSON.parse(g("JSON.stringify([1,2,3,4].map(d=>[0,1,2,21,22,23].map(i=>tableZone(i,24,d))))")),[
  [null,null,null,null,'relegation','relegation'],
  ['promotion','promotion',null,null,'relegation','relegation'],
  ['promotion','promotion',null,null,'relegation','relegation'],
  ['promotion','promotion',null,null,null,null]]);
 // The table marks zones with an arrow and spoken text as well as colour; season end uses the same rule.
 {const d=game({dom:true});d("ST=freshState('Burnley');showTable(0)");const rows=d.doc.getElementById('s6-table').html();
  assert.match(rows,/<td>1<span class="zone-mark" aria-hidden="true">▲<\/span><span class="sr">, promotion place<\/span><\/td>/,'a marker and spoken text, not only colour');
  d("showTable(2)");assert.ok(!d.doc.getElementById('s6-table').html().includes('relegation place'),'no relegation from Division 4');
  d("showTable()");assert.match(d.doc.getElementById('s6-table').html(),/<tr class="me[^"]*">[\s\S]*?Burnley ★/,'your club is starred');}
 // Season end moves exactly the clubs the zones mark.
 assert.equal(g(`const order={1:DIVS[1],2:DIVS[2],3:DIVS[3],4:DIVS[4]},next=promoteRelegate(DIVS,order);
  [1,2,3,4].every(d=>order[d].every((t,i)=>{const z=tableZone(i,order[d].length,d),now=divisionOf(next,t);return now===(z==='promotion'?d-1:z==='relegation'?d+1:d);}))`),true);
});

test('screens that reuse a layout show their own title and the original returns afterwards',()=>{const g=game({dom:true});
 g("ST=freshState('Exeter')");const title=()=>g.screen().querySelector(':scope>h2').text();
 const seen=[];for(const show of ['showCups()','showPreMatch()','showTactics()','showFormations()','showSquad(true)','showFixtures()','showTransfers()'])seen.push((g(show),title()));
 assert.deepEqual(seen,['Cup Competitions','Pre-Match','Match Tactics','Formation','Pick Your Squad','Fixtures and Results','Transfer Market']);
});

test('classic commentary never has a player passing to himself',()=>{const g=game();
 assert.equal(g(`const teams=Object.keys(OPENING_SQUADS);let self=0,passes=0;for(let i=0;i<120;i++){const a=makeSquad(teams[i%92],1).filter(p=>p.selected),b=makeSquad(teams[(i*7+3)%92],1).filter(p=>p.selected);
  for(const half of [1,2])for(const e of matchHalf({ours:{name:'A',players:a},theirs:{name:'B',players:b},half,seed:i*31+half}).events)if(e.kind==='pass'||e.kind==='cross'){passes++;if(e.actorId===e.targetId)self++;}}
  passes>500&&self===0`),true);
});

test('choosing a squad player keeps the scan on that player and says what changed',()=>{const g=game();
 assert.equal(g(`scanPrefs.speech=false;const item=n=>({n,classList:{contains:()=>false,remove(){},toggle(){}},dataset:{speak:n}});const a=item('A'),b=item('B'),c=item('C');
  let status='';document.getElementById=id=>id==='scan-status'?{set textContent(v){status=v;}}:null;
  startScan([a,b,c],b,'B selected. 9 of 11 picked');const kept=scanIdx+':'+status;startScan([a,b,c]);kept+'|'+scanIdx`),'1:B selected. 9 of 11 picked|-1');
});

test('FM14 money rules: release pays ten weeks, academy players leave free, sales fetch 85% of value, prize money falls to nothing',()=>{const g=game();
 assert.deepEqual(JSON.parse(g(`const p={role:'M',skill:12,value:100000},a={role:'M',skill:5,source:'academy',temporary:true};
  JSON.stringify([releaseCost(p,2),weeklyWage(p,2)*10,releaseCost(a,2),saleValue(p,2),saleValue(a,2),prizeMoney(1,24,1),prizeMoney(24,24,1),prizeMoney(12,24,4),promotionBonus(2)])`)),
  [JSON.parse(g("weeklyWage({skill:12},2)*10")),JSON.parse(g("weeklyWage({skill:12},2)*10")),0,85000,0,500000,0,16000,100000]);
});

test('FM14 squad registration: every club can be trimmed to 24 players and 3 keepers, academy players first, never below a playable squad',()=>{const g=game();
 assert.equal(g(`Object.values(DIVS).flat().every(t=>{ST=freshState(t);const plan=trimPlan(ST.players,ST.division),left=ST.players.filter(p=>!plan.includes(p)),ex=squadExcess(left);
  const academyFirst=plan.every((p,i)=>!plan.slice(i+1).some(q=>isTemporary(q)&&!isTemporary(p)&&p.role!=='GK'));
  return ex.players===0&&ex.keepers===0&&left.filter(p=>p.role==='GK').length>=MIN_KEEPERS&&Object.keys(FORMATIONS).some(f=>formationAvailable(left,f))&&academyFirst;})`),true);
 // Man Utd start with 31 players and 5 keepers.
 assert.equal(g("ST=freshState('Man Utd');const ex=squadExcess(ST.players);ex.players+':'+ex.keepers"),'7:2');
 assert.equal(g("trimPlan(ST.players,ST.division).filter(p=>p.role==='GK').length>=2"),true);
});

test('FM14 a player may not leave if it breaks the squad, and signings never release the new arrival',()=>{const g=game();
 assert.match(g("ST=freshState('Exeter');const gk=ST.players.filter(p=>p.role==='GK');while(gk.length>2)ST.players.splice(ST.players.indexOf(gk.pop()),1);leaveBlock(ST.players,gk[0])"),/two goalkeepers/);
 assert.match(g("ST.players=ST.players.slice(0,16);leaveBlock(ST.players,ST.players.find(p=>p.role!=='GK'))"),/below 16/);
 assert.equal(g("ST=freshState('Liverpool');const c=releaseCandidate('M');c&&c.id!=='arrival'&&!c.selected"),true);
 // A temporary academy player goes before any professional.
 assert.equal(g("ST=freshState('Hartlepool');const kid={...academyPlayer(ST.teamName,4,'D',ST.players,'test1'),selected:false};ST.players.push(kid);releaseCandidate('A')===kid"),true);
});

test('FM14 emergency cover returns to the academy once the regulars can play, and the season prize is paid once',()=>{const g=game();
 assert.equal(g("ST=freshState('Exeter');ST.players.filter(p=>p.role==='GK').forEach(p=>p.suspension=2);const added=disciplinaryCover(ST.players,ST.teamName,ST.division);const stays=coverNoLongerNeeded(ST.players).length;ST.players.forEach(p=>{if(!p.disciplinaryCover)p.suspension=0;});added>0&&stays===0&&coverNoLongerNeeded(ST.players).length===added"),true);
 const d=game({dom:true});
 // Pressing Start season twice pays the prize once.
 const r=JSON.parse(d(`save=()=>true;ST=freshState('Exeter');ST.matchDay=seasonLength();for(const c of Object.values(ST.cups)){c.round=null;c.winner='Arsenal';}
  const order=leagueOrder(ST.leagueTable),pos=order.findIndex(t=>t.name===ST.teamName)+1,prize=prizeMoney(pos,order.length,3);showHub();JSON.stringify({screen:document.active().id,before:ST.balance,prize})`));
 assert.equal(r.screen,'s-season');
 d.press('Start season 2');const start=d.screen().button('Yes, start season 2');start.click();start.click();
 assert.equal(d('ST.season'),2);assert.equal(d('ST.balance')-r.before,r.prize);
 // Overdrawn clubs cannot sign players; an oversized squad registers before playing.
 d("ST.balance=-1;showTransfers()");assert.match(d.screen().text(),/Transfer embargo/);assert.deepEqual(d.screen().buttons().map(b=>b.textContent),['Squad and contracts','Back to club']);
 d("ST.balance=100000;while(ST.players.length<25)ST.players.push(academyPlayer('Exeter',3,'M',ST.players,'x'+ST.players.length));showHub()");
 assert.equal(d.screen().buttons()[0].textContent,'Register squad: release 1 player');
});

test('FM15 computer clubs keep their own squads: a player taken from a club is gone from its line-ups and results',()=>{const g=game();
 assert.equal(g("ST=freshState('Exeter');Object.keys(ST.clubs).length===91&&!ST.clubs['Exeter']"),true);
 assert.equal(g(`const star=clubSquad('Coventry',1).find(p=>p.selected&&p.role!=='GK');const row=registerTake(ST.clubs,ST.divisions,'Coventry',star.id);
  row[1]===star.name&&!clubSquad('Coventry',1).some(p=>p.name===star.name)&&clubSquad('Coventry',1).length>=20&&validXI(clubSquad('Coventry',1))`),true);
 // A player you sell joins a club in your division that has room.
 assert.equal(g("const buyer=registerBuyer(ST.clubs,ST.divisions,3,'Exeter','A');ST.divisions[3].includes(buyer)&&buyer!=='Exeter'&&ST.clubs[buyer].length<MAX_SQUAD"),true);
 // A player you sell from the contracts screen turns up in his new club's squad.
 const d=game({dom:true});
 assert.equal(d(`save=()=>true;ST=freshState('Exeter');const p=ST.players.find(q=>!isTemporary(q)&&!leaveBlock(ST.players,q)&&saleValue(q,3));leaveClub(p,'sell',0);
  !ST.players.includes(p)&&Object.entries(ST.clubs).filter(([t,rows])=>rows.some(r=>r[1]===p.name)).map(([t])=>divisionOf(ST.divisions,t)).join()`),'3');
 assert.match(d.said.at(-1),/ sold to .+ for £/);
});

test('FM15 saves from before the living league gain a register without the players already signed',()=>{const g=game();
 assert.equal(g(`ST=freshState('Exeter');const bought=clubSquad('Bury',3).find(p=>!isTemporary(p));ST.players.push({...bought,id:'transfer:1:3:x'});delete ST.clubs;delete ST.history;save();ST=null;load();
  !!ST.clubs&&Array.isArray(ST.history)&&!clubSquad('Bury',3).some(p=>p.name===bought.name)`),true);
});

test('FM15 ageing rules: youths join at 16 or 17, veterans retire by 37, skills stay within 1 to 20',()=>{const g=game();
 assert.equal(g("[2,3,4,5].every(s=>{const y=youthPlayer('Exeter',3,'M',[],s,1);return [16,17].includes(y.age)&&y.source==='youth'&&!y.temporary;})"),true);
 assert.equal(g("retires({id:'x',dateOfBirth:'1950-01-01'},37,2)&&!retires({id:'x',source:'academy',temporary:true},40,2)&&!retires({id:'x'},32,2)"),true);
 assert.equal(g("[...Array(200).keys()].every(i=>{const a=developedSkill({id:'p'+i,skill:20},18,3),b=developedSkill({id:'p'+i,skill:1},35,3);return a<=20&&b>=1;})"),true);
});

test('FM15 season change: every division promotes and relegates, squads age and stay legal, and the preview is what happens',()=>{const g=game();
 assert.equal(g(`save=()=>true;ST=freshState('Exeter');const before=ST.players.map(p=>p.id+':'+p.skill).join();
  for(let s=0;s<2;s++){
   ST.leagueTable=leagueRows(ST.divisions[ST.division]).map((r,i)=>({...r,p:46,pts:100-i}));ST.matchDay=seasonLength();
   ST.players[0].suspension=3;ST.players[0].yellowCards=4;ST.morale=20;
   const a=JSON.stringify(planSeasonEnd()),plan=planSeasonEnd();if(a!==JSON.stringify(plan))throw Error('plan not deterministic');
   const order=leagueOrder(ST.leagueTable),pos=order.findIndex(t=>t.name===ST.teamName)+1,expected=plan.squad.map(p=>p.id).join();
   applySeasonEnd(plan,{prize:0,bonus:0,pos,row:order[pos-1]});
   if(ST.players.map(p=>p.id).join()!==expected||ST.division!==plan.nextDivision)throw Error('applied season differs from preview');
   for(const p of trimPlan(ST.players,ST.division))ST.players.splice(ST.players.indexOf(p),1);
  }
  const teams=Object.values(ST.divisions).flat(),legal=Object.entries(ST.clubs).every(([t,r])=>{const p=unpackSquad(r,divisionOf(ST.divisions,t)),ex=squadExcess(p);return !ex.players&&!ex.keepers&&p.filter(x=>x.role==='GK').length>=2&&validXI(p);});
  const moved=Object.keys(DIVS).some(d=>DIVS[d].some(t=>t!=='Exeter'&&divisionOf(ST.divisions,t)!==+d));
  [new Set(teams).size===92,[1,2,3,4].map(d=>ST.divisions[d].length).join()==='20,24,24,24',legal,moved,ST.history.length===2,ST.season===3,
   ST.players.every(p=>!p.suspension&&!p.yellowCards),ST.morale===15,ST.players.map(p=>p.id+':'+p.skill).join()!==before,ST.players.some(p=>p.source==='youth')].join()`),
  'true,true,true,true,true,true,true,true,true,true');
});

test('FM16 classic match: about 2.6 goals between equal sides, a real home edge, and quality decides',()=>{const g=game();
 const r=JSON.parse(g(`const side=(name,skill)=>({name,players:['GK','D','D','D','D','M','M','M','M','A','A'].map((role,i)=>({id:name+i,name:name+' '+i,role,skill,energy:20,selected:true}))});
  const play=(a,b,home,seed)=>{const x=matchHalf({ours:a,theirs:b,home,seed,half:1}),y=matchHalf({ours:a,theirs:b,home,seed:seed+1,half:2,startMy:x.myG,startOpp:x.oppG,prior:x.events});return [y.myG,y.oppG];};
  let goals=0,home=0,away=0,strong=0;const n=1500;
  for(let i=0;i<n;i++){const [m,o]=play(side('A',12),side('B',12),null,i*7);goals+=m+o;
   const [h1,h2]=play(side('H',12),side('V',12),true,i*7+3);home+=h1;away+=h2;
   const [s1,s2]=play(side('S',15),side('W',11),null,i*7+5);strong+=s1>s2?3:s1===s2?1:0;}
  JSON.stringify({goals:goals/n,home:home/n,away:away/n,strong:strong/n})`));
 assert.ok(r.goals>2.3&&r.goals<2.9,'goals per match '+r.goals);
 assert.ok(r.home>r.away*1.2,'home side scores clearly more');
 assert.ok(r.strong>2,'a much stronger side takes over two points a game: '+r.strong);
});

test('FM16 classic match has cards and injuries, and a sent-off player misses the second half',()=>{const g=game();
 assert.equal(g(`const side=name=>({name,players:['GK','D','D','D','D','M','M','M','M','A','A'].map((role,i)=>({id:name+i,name:name+' '+i,role,skill:10,energy:18,selected:true}))});
  let y=0,red=null,inj=0;for(let s=0;s<400&&(!red||!inj);s++){const h=matchHalf({ours:side('A'),theirs:side('B'),seed:s});y+=h.events.filter(e=>e.kind==='yellow_card').length;inj+=h.events.filter(e=>e.kind==='injury').length;red=red||h.events.find(e=>e.kind==='red_card')&&h;}
  const off=red.events.find(e=>e.kind==='red_card'),next=matchHalf({ours:side('A'),theirs:side('B'),seed:99,half:2,prior:red.events});
  y>3&&inj>0&&!next.events.some(e=>e.actorId===off.actorId)`),true);
 // Played through the classic match screen: a first-half sending-off keeps him out of the second half,
 // and the ban from it reaches the squad at full time.
 const d=game({dom:true});
 const r=JSON.parse(d(`save=()=>true;ST=freshState('Exeter');const opp=getOpp();let first,s=0;
  do first=simulateHalf(opp,1,0,0,s++);while(!first.events.some(e=>e.side==='my'&&e.kind==='red_card'));
  const off=first.events.find(e=>e.side==='my'&&e.kind==='red_card');
  showMatch(opp,{kind:'classic',key:fixtureKey(opp),opp,phase:'halftime',half:1,events:first.events,prior:[],idx:first.events.length,myG:first.myG,oppG:first.oppG,used:0,removed:[],ledger:[]});
  JSON.stringify({off:off.actorId,name:off.actorName,halftime:document.getElementById('s5-events').text()})`));
 assert.match(r.halftime,new RegExp('Sent off: '+r.name));
 d.press('Start second half');
 assert.equal(d("MATCH.prior.some(e=>e.kind==='red_card'&&e.actorId===MATCH.prior.find(x=>x.kind==='red_card'&&x.side==='my').actorId)"),true,'the first half is carried into the second');
 assert.equal(d(`MATCH.events.some(e=>e.actorId===${JSON.stringify(r.off)})`),false,'the sent-off player takes no part');
 d(`showMatch(MATCH.opp,{...MATCH,phase:'fulltime',idx:MATCH.events.length,myG:MATCH.events.at(-1)?.ms??MATCH.myG,oppG:MATCH.events.at(-1)?.os??MATCH.oppG})`);
 d.press('Continue');
 assert.ok(d(`ST.players.find(p=>p.id===${JSON.stringify(r.off)}).suspension`)>0,'banned after the match');
});

test('FM16 the classic match faces the line-up and tactics the pre-match screen shows',()=>{const g=game();
 // Every opposition player in the match is in the eleven the pre-match screen shows, and their set-up's tactics are used.
 assert.equal(g(`ST=freshState('Exeter');const opp=getOpp(),xi=new Set(opponentSetup(opp).players.filter(p=>p.selected).map(p=>p.id));
  Array.from({length:40},(_,s)=>simulateHalf(opp,1,0,0,s)).every(h=>h.events.filter(e=>e.side==='opp'&&e.kind!=='red_card').every(e=>xi.has(e.actorId)))`),true);
 assert.equal(g(`const real=opponentSetup,goals=style=>{opponentSetup=o=>({...real(o),tactics:{...real(o).tactics,style}});let t=0;for(let s=0;s<400;s++){const h=simulateHalf(getOpp(),1,0,0,s);t+=h.myG+h.oppG;}opponentSetup=real;return t;};
  goals('attacking')>goals('defensive')`),true,'an attacking opponent makes for more goals');
 // Their tactics change the match: an attacking opponent concedes and scores more than a defensive one.
 const r=JSON.parse(g(`const side=(name)=>({name,players:['GK','D','D','D','D','M','M','M','M','A','A'].map((role,i)=>({id:name+i,name:name+' '+i,role,skill:12,energy:18,selected:true}))});
  const total=style=>{let t=0;for(let s=0;s<800;s++){const h=matchHalf({ours:side('A'),theirs:{...side('B'),tactics:{style}},seed:s});t+=h.myG+h.oppG;}return t;};
  JSON.stringify({attacking:total('attacking'),defensive:total('defensive')})`));
 assert.ok(r.attacking>r.defensive*1.15,JSON.stringify(r));
});

// FM17 manager's information.
const playSeason=`save=()=>true;ST=freshState('Exeter');for(const p of trimPlan(ST.players,ST.division))ST.players.splice(ST.players.indexOf(p),1);
 let opp,guard=0;while((opp=nextMatch())&&guard++<90){autoPickXI(ST.players);if(!formationValid(ST.players,ST.formation))Object.keys(FORMATIONS).some(f=>pickFormation(ST.players,ST.formation=f));const m=simMatch(opp);applyResult(m.myG,m.oppG,opp,null,m.events);}`;
// Season rollover: a season played match by match through the real screens rolls into the next, which plays to its end.
// Exeter keeps the season it played; Burnley is put top of Division 4 and Liverpool bottom of Division 1 after
// playing theirs, so promotion and relegation are both rolled over every run.
for(const [club,finish] of [['Exeter','played'],['Burnley','top'],['Liverpool','bottom']])test('season rollover ('+club+', '+finish+'): a played season rolls over cleanly, survives a reload and the next season plays to its end',()=>{
 const d=game({dom:true});
 const playOn=`{let opp,guard=0;while((opp=nextMatch())&&guard++<90){if(!opp.competition&&!ST.divisions[ST.division].includes(opp.name))throw Error('league opponent outside the division: '+opp.name);
  autoPickXI(ST.players);if(!formationValid(ST.players,ST.formation))Object.keys(FORMATIONS).some(f=>pickFormation(ST.players,ST.formation=f));const m=simMatch(opp);applyResult(m.myG,m.oppG,opp,null,m.events);}
  for(const p of trimPlan(ST.players,ST.division))ST.players.splice(ST.players.indexOf(p),1);}`;
 const end=JSON.parse(d(`ST=freshState('${club}');const startDivision=ST.division;for(const p of trimPlan(ST.players,ST.division))ST.players.splice(ST.players.indexOf(p),1);${playOn}
  const mine=ST.leagueTable.find(t=>t.name===ST.teamName),pts=ST.leagueTable.map(t=>t.pts);
  if('${finish}'==='top')mine.pts=Math.max(...pts)+10;else if('${finish}'==='bottom')mine.pts=Math.min(...pts)-10;
  const plan=planSeasonEnd(),order=leagueOrder(ST.leagueTable),pos=order.findIndex(t=>t.name===ST.teamName)+1;
  const prize=prizeMoney(pos,order.length,ST.division),bonus=plan.nextDivision<ST.division?promotionBonus(plan.nextDivision):0;
  showHub();JSON.stringify({screen:document.active().id,league:ST.results.filter(r=>!r.comp).length,season:seasonLength(),pos,prize,bonus,startDivision,balance:ST.balance,
   next:plan.nextDivision,squad:plan.squad.map(p=>p.id),cupsDone:Object.values(ST.cups).every(c=>c.winner||!c.round||!c.round.pairs.some(p=>p.includes(ST.teamName)))})`));
 assert.equal(end.screen,'s-season','after the last fixture the hub hands over to the season review');
 assert.equal(end.league,end.season,'every league fixture was played');assert.ok(end.cupsDone,'no cup tie is left for the club');
 assert.match(d.screen().text(),/Season 1 Complete/);
 d.press('Start season 2');d.press('Yes, start season 2');
 const r=JSON.parse(d(`const teams=Object.values(ST.divisions).flat(),fresh=ST.leagueTable.every(r=>!r.p&&!r.pts&&!r.f&&!r.a);
  JSON.stringify({screen:document.active().id,season:ST.season,matchDay:ST.matchDay,division:ST.division,sizes:[1,2,3,4].map(n=>ST.divisions[n].length),unique:new Set(teams).size,
   inDivision:ST.divisions[ST.division].includes(ST.teamName),rows:ST.leagueTable.length,tableTeams:ST.leagueTable.every(r=>ST.divisions[ST.division].includes(r.name)),fresh,
   cups:Object.values(ST.cups).every(c=>c.round&&!c.winner&&!c.history.length),empty:[ST.results.length,Object.keys(ST.scorers).length,Object.keys(ST.form).length,ST.news.length,ST.roundScores===null],
   players:ST.players.every(p=>!p.apps&&!p.goals&&!p.suspension&&!p.yellowCards&&!p.injured&&p.energy===20),squad:ST.players.map(p=>p.id),balance:ST.balance,
   history:ST.history.map(h=>[h.season,h.position,h.division]),legal:formationValid(ST.players,ST.formation),opp:nextMatch().name,current:ST.currentOpponent?.name||null})`));
 if(finish==='top')assert.equal(end.next,end.startDivision-1,'promoted');else if(finish==='bottom')assert.equal(end.next,end.startDivision+1,'relegated');
 assert.equal(r.screen,'s-hub');assert.equal(r.season,2);assert.equal(r.matchDay,0);assert.equal(r.division,end.next,'the club plays in the division the review promised');
 assert.deepEqual(r.sizes,[20,24,24,24]);assert.equal(r.unique,92);assert.ok(r.inDivision);
 assert.equal(r.rows,r.sizes[r.division-1]);assert.ok(r.tableTeams&&r.fresh,'a new, empty table for the new division');
 assert.ok(r.cups,'cups are redrawn');assert.deepEqual(r.empty,[0,0,0,0,true],'results, scorers, form, news and latest scores start again');
 assert.ok(r.players,'everyone starts fit with clean records');assert.deepEqual(r.squad,end.squad,'the squad is the one the review announced');
 assert.equal(r.balance-end.balance,end.prize+end.bonus,'prize money paid once');
 assert.deepEqual(r.history,[[1,end.pos,end.startDivision]]);assert.ok(r.legal);
 // The new season survives a save and reload, and the first opponent is the same afterwards.
 // load() always clears the pending opponent and re-runs its migrations, so the season's own state is compared.
 assert.equal(d(`const keep=()=>JSON.stringify(['season','division','matchDay','leagueLegs','divisions','leagueTable','players','cups','history','balance','morale','results','clubs'].map(k=>ST[k]));save();const before=keep();ST=null;load()&&keep()===before`),true);
 assert.equal(d('nextMatch().name'),r.opp);
 // Season 2 plays to its end and hands over to its own review.
 const two=JSON.parse(d(`${playOn}const row=ST.leagueTable.find(t=>t.name===ST.teamName);showHub();
  JSON.stringify({screen:document.active().id,league:ST.results.filter(r=>!r.comp).length,season:seasonLength(),p:row.p,points:ST.leagueTable.reduce((s,t)=>s+t.p,0),clubs:ST.leagueTable.length})`));
 assert.equal(two.screen,'s-season');assert.equal(two.league,two.season);assert.equal(two.p,two.season);
 assert.equal(two.points,two.clubs*two.season,'every club in the new division played a full season');
 assert.match(d.screen().text(),/Season 2 Complete/);assert.ok(d.screen().text().includes('Season 1: '),'last season is in the club history');
 assert.ok(d.screen().button('Start season 3'));
});
test('FM17 every result is recorded once with its scorers, and the scorer table matches the league table',()=>{const g=game();
 const r=JSON.parse(g(playSeason+`const row=ST.leagueTable.find(r=>r.name===ST.teamName),league=ST.results.filter(r=>!r.comp);
  JSON.stringify({league:league.length,season:seasonLength(),gf:league.reduce((s,r)=>s+r.f,0),tableF:row.f,named:league.every(r=>r.scorers.length===r.f&&r.oppScorers.length===r.a),
   cups:ST.results.filter(r=>r.comp).every(r=>CUP_NAMES[r.comp]),divisionGoals:ST.leagueTable.reduce((s,r)=>s+r.f,0),scorerGoals:Object.values(ST.scorers).flatMap(o=>Object.values(o)).reduce((a,b)=>a+b,0),
   form:Object.values(ST.form).every(f=>/^[WDL]{1,5}$/.test(f)),round:ST.roundScores.scores.length,clubs:ST.divisions[ST.division].length,apps:ST.players.some(p=>p.apps>0),goals:ST.players.reduce((s,p)=>s+(p.goals||0),0),allGoals:ST.results.reduce((s,r)=>s+r.f,0)})`));
 assert.equal(r.league,r.season);assert.equal(r.gf,r.tableF);assert.ok(r.named);assert.ok(r.cups);
 assert.equal(r.scorerGoals,r.divisionGoals,'every league goal in the division has a scorer');
 assert.ok(r.form);assert.equal(r.round,r.clubs/2,'latest scores hold the whole round');
 assert.ok(r.apps);assert.equal(r.goals,r.allGoals,'player goal tallies count every competition');
});
test('FM17 a result replayed after a reload is not recorded twice',()=>{const g=game();
 assert.equal(g(`save=()=>true;ST=freshState('Exeter');const opp=getOpp();applyResult(2,1,{...opp},null,[]);applyResult(2,1,{...opp},null,[]);ST.results.length`),1);
});
test('FM17 the hub, fixtures, pre-match and season review carry the new information',()=>{const g=game();
 const r=JSON.parse(g(playSeason.replace('guard++<90','guard++<12')+`const next=nextMatch();
  JSON.stringify({status:clubStatusText(next),scout:opponentInfo(next),rows:fixtureRows().length,played:ST.results.length,legs:seasonLength()+ST.results.filter(r=>r.comp).length,line:resultLine(ST.results[0])})`));
 assert.match(r.status,/Exeter, \d+(st|nd|rd|th) of 24 in Division 3/);assert.match(r.status,/Last result: /);assert.match(r.status,/Next match: /);
 assert.equal(r.scout.rows.length,5);assert.match(r.scout.said,/report\. League position: /);
 assert.equal(r.rows,r.legs,'fixtures list every league match plus cup results');
 assert.match(r.line,/ · (League|League Cup|FA Cup)/);
 // On screen: the hub's new buttons, fixtures' scores and scorers, the opposition report and the season review.
 const d=game({dom:true});d("ST=freshState('Exeter');showHub()");
 const hub=d.screen().buttons().map(b=>b.textContent);assert.ok(hub.includes('Read club status')&&hub.includes('Fixtures and results'));
 d.press('Read club status');assert.match(d.said.at(-1),/^Exeter, \d+(st|nd|rd|th) of 24 in Division 3/);
 d.press('Fixtures and results');assert.match(d.screen().text(),/Match 1 · \w+/);
 d.press('Latest scores');assert.match(d.screen().text(),/No league round has been played yet/);
 d("showPreMatch()");assert.ok(d.screen().html().includes('aria-label="Opposition report"'));assert.match(d.screen().text(),/ report League position/);
 d("ST.matchDay=seasonLength();for(const c of Object.values(ST.cups)){c.round=null;c.winner='Arsenal';}showHub()");
 assert.ok(d.screen().html().includes('aria-label="Honours"'));assert.deepEqual(d.screen().buttons().map(b=>b.textContent).slice(2),['Final league table','Top scorers']);
});
test('FM17 season end keeps honours and scorers in the club history, then clears the season records',()=>{const g=game();
 const r=JSON.parse(g(playSeason+`const order=leagueOrder(ST.leagueTable),pos=order.findIndex(t=>t.name===ST.teamName)+1,plan=planSeasonEnd();applySeasonEnd(plan,{prize:0,bonus:0,pos,row:order[pos-1]});
  JSON.stringify({h:ST.history.at(-1),results:ST.results.length,scorers:Object.keys(ST.scorers).length,form:Object.keys(ST.form).length,apps:ST.players.every(p=>!p.apps&&!p.goals)})`));
 assert.ok(Array.isArray(r.h.honours));assert.ok(r.h.topScorer.goals>0);assert.ok('fa' in r.h.cups&&'league' in r.h.cups);
 assert.equal(r.results+r.scorers+r.form,0);assert.ok(r.apps);
});
test('FM17 saves from before the information screens load with empty records',()=>{const g=game();
 assert.equal(g(`ST=freshState('Exeter');for(const k of ['results','scorers','form','roundScores'])delete ST[k];save();ST=null;load();JSON.stringify([ST.results,ST.scorers,ST.form,ST.roundScores])`),'[[],{},{},null]');
});
test('FM17 the graphical match passes its goals, with names, to the result',()=>{
 assert.ok(html.includes("if(career&&e.kind==='goal'&&!discipline.some(d=>d.id===e.id))"));
});

// FM18 transfer market.
test('FM18 the shortlist is fixed for the match week, then renewed, and offers spare players near your level',()=>{const g=game();
 const r=JSON.parse(g(`save=()=>true;ST=freshState('Exeter');const ids=()=>ensureMarket().list.map(e=>e.id).join();const a=ids(),again=ids();ST.matchDay=1;const b=ids();
  const list=ensureMarket().list;JSON.stringify({a,again,b,size:list.length,roles:[...new Set(list.map(e=>e.role))].length,divisions:list.every(e=>Math.abs(e.division-3)<=1&&e.team!=='Exeter'),
   priced:list.every(e=>e.asking===askingPrice(clubSquad(e.team,e.division).find(p=>p.id===e.id),e.division))})`));
 assert.equal(r.a,r.again,'leaving and returning does not reroll the list');assert.notEqual(r.a,r.b,'a new week brings a new list');
 assert.equal(r.size,6);assert.equal(r.roles,4,'every position is on the list');assert.ok(r.divisions);assert.ok(r.priced);
});
test('FM18 clubs accept the asking price, refuse lowballs, and answer the same way when asked again',()=>{const g=game();
 const r=JSON.parse(g(`const e={id:'x',asking:100000,starter:true};const answers=[];for(let k=0;k<300;k++)answers.push(sellerResponse(e,85000,'k'+k));
  JSON.stringify({full:sellerResponse(e,100000,'k').answer,low:sellerResponse(e,60000,'k').answer,same:JSON.stringify(sellerResponse(e,85000,'k7'))===JSON.stringify(sellerResponse(e,85000,'k7')),
   kinds:[...new Set(answers.map(a=>a.answer))].sort(),counter:answers.find(a=>a.answer==='counter').price})`));
 assert.equal(r.full,'accept');assert.equal(r.low,'refuse');assert.ok(r.same);
 assert.deepEqual(r.kinds,['accept','counter','refuse']);assert.ok(r.counter>85000&&r.counter<100000,'a counter-offer meets in the middle');
});
test('FM18 a signing pays the fee, moves the player from his old club and takes him off the list; a refusal ends talks',()=>{const g=game();
 const r=JSON.parse(g(`save=()=>true;showTransfers=()=>{};showOffer=()=>{};ST=freshState('Exeter');ST.balance=5000000;const m=ensureMarket(),e=m.list[0],before=ST.balance,squad=ST.players.length;
  completeSigning(e,e.asking,null,0);
  const at=ST.players.find(p=>p.name===e.name),stillThere=ST.clubs[e.team].some(r=>r[0]===e.id);
  const next=m.list[0];
  makeOffer(next,Math.round(next.asking*.7/500)*500,null,0);
  JSON.stringify({paid:before-ST.balance,fee:e.asking,squad:ST.players.length-squad,at:!!at,selected:at.selected,stillThere,listed:m.list.some(x=>x.id===e.id),talk:m.talks[next.id]||(ST.players.some(p=>p.name===next.name)?'signed':null)})`));
 assert.equal(r.paid,r.fee);assert.equal(r.squad,1);assert.ok(r.at);assert.equal(r.selected,false);assert.equal(r.stillThere,false);assert.equal(r.listed,false);
 assert.ok(r.talk==='signed'||['refused','countered'].includes(r.talk.status),'a low bid is answered and remembered');
});
test('FM18 offers show the wage and weekly balance, current club, and keep unaffordable bids reachable with a reason',()=>{
 const d=game({dom:true});d("save=()=>true;ST=freshState('Exeter');showTransfers()");
 assert.ok(d.screen().buttons().some(b=>b.textContent==='Read shortlist'));
 const e=JSON.parse(d("JSON.stringify(ST.market.list[0])"));d.press(e.name);
 const text=d.screen().text();
 assert.match(text,/Wage with you £[\d,]+ a week/);assert.match(text,/Weekly balance -?£[\d,]+ now · -?£[\d,]+ after signing/);assert.ok(text.includes('Club '+e.team+' · Division '+e.division));
 // Too dear: the bid stays in the scan and says why when chosen.
 d("ST.balance=0;showOffer(ST.market.list[0].id)");
 const bid=d.screen().button('Offer the asking price');assert.ok(d('scanItems').includes(bid),'still reachable by switch');
 bid.click();assert.match(d.said.at(-1),/^Not enough money: this deal costs /);
 // After a counter-offer: accept it or walk away.
 d(`ST.balance=5000000;ST.market.talks[ST.market.list[0].id]={status:'countered',price:12345};showOffer(ST.market.list[0].id)`);
 d.press('Walk away');assert.equal(d("ST.market.talks[ST.market.list[0].id].status"),'refused');
});

test('names are shown as text on every screen, never read as markup',()=>{const d=game({dom:true});
 const bad='<img src=x onerror=alert(1)>';
 d(`save=()=>true;ST=freshState('Exeter');const p=ST.players.find(q=>q.role==='GK');p.name=${JSON.stringify(bad)};p.goals=3;p.apps=4;
  ST.scorers={Exeter:{[p.name]:3}};ST.results=[{season:1,comp:null,round:'Match 1',opp:'Bury',home:true,f:1,a:0,scorers:[p.name],oppScorers:[]}];ST.form={Exeter:'W'};
  ensureMarket();ST.market.list[0].name=${JSON.stringify(bad)};`);
 const screens=['showHub()','showSquad(true)','showContracts()','showPlayer(ST.players.find(q=>q.goals).id)','showTopScorers()','showFixtures()','showTransfers()','showOffer(ST.market.list[0].id)','showPreMatch()','showTable()','showFinances()'];
 for(const show of screens){d(show);const shown=d.screen().html()+d.doc.getElementById('career-bar').html();assert.ok(!shown.includes('<img'),show+' inserts the name as markup');}
 d('showTopScorers()');assert.ok(d.screen().html().includes('&lt;img src=x'),'the name is still shown, as text');
 d('showSquad(true)');assert.ok(d.screen().html().includes('&lt;img src=x'),'and on the squad screen');
});

test('FM21 the tactics screen explains each setting and its effect on the next match',()=>{const d=game({dom:true});
 d("save=()=>true;ST=freshState('Exeter');var opp=nextMatch()");const opp=d('opp.name');
 d('showTactics()');let t=d.screen().text();
 assert.ok(t.includes('Tactics change how many chances you make and allow')&&t.includes('against '+opp));
 for(const help of ['How many players commit forward.','How your defenders track the opposition.'])assert.ok(t.includes(help),help);
 d.press('Passing length');t=d.screen().text();
 assert.ok(t.includes('Build up through midfield')&&t.includes('estimates for your next match, against '+opp));
 assert.ok(d.doc.querySelectorAll('button').filter(b=>b.textContent.startsWith('Mixed')).every(b=>b.textContent.includes('Against '+opp+': no change')),'the neutral choice changes nothing');
 // A far stronger midfield: building through it helps, going long over it hurts.
 d("ST.players.filter(p=>p.selected&&p.role==='M').forEach(p=>{p.skill=20;p.energy=20;})");
 assert.ok(d("tacticEffect('length','short').made")>0&&d("tacticEffect('length','long').made")<0);
 assert.match(d("effectText(tacticEffect('length','short'),'length','short')"),/^Against .+: chances made \+\d+%$/);
 assert.equal(d("effectText(tacticEffect('marking','man'),'marking','man')"),'Against '+opp+': chances allowed −8%, more tiredness');
 assert.equal(d("effectText(tacticEffect('style','attacking'),'style','attacking')"),'Against '+opp+': chances made +15%, chances allowed +12%');
 // Choosing goes back to the list, which then shows the current choice and its effect.
 d('showTactics("marking")');d.press('Man-to-man');t=d.screen().text();
 assert.equal(d('ST.tactics.marking'),'man');assert.ok(t.includes('Marking: Man-to-man')&&t.includes('chances allowed −8%'));
});
test('FM21 the hub says what its match button does, Finances labels match, pre-match colours are from your side',()=>{const d=game({dom:true});
 d("save=()=>true;ST=freshState('Exeter')");
 d('showHub()');const label=d.doc.querySelectorAll('button').map(b=>b.textContent).find(l=>l.startsWith('Pick team for '));
 assert.match(label,/^Pick team for .+ \((home|away)\)$/);assert.ok(!d.doc.querySelectorAll('button').some(b=>/^Play \S/.test(b.textContent)&&b.textContent!=='Play match'));
 d.press(label);assert.ok(d.screen().text().includes('Pick Your Squad'),'it opens squad selection');
 d('showFinances()');const f=d.screen().text();
 for(const l of ['Wages per match week','Ground rent per match week','Income per match week','Net per match week'])assert.ok(f.includes(l),l);
 assert.ok(!f.includes('Match-week'));
 // Their stronger defence is red on both numbers (their edge), never green for them.
 d("atk=()=>5;mid=()=>40;def=()=>30;showPreMatch()");
 const rows=d.screen().html().split('<div class="cmp-row"').slice(1);assert.equal(rows.length,3);
 const first=rows[0].slice(0,rows[0].indexOf('</div>\n      </div>'));
 assert.equal((first.match(/class="cmp-(you|opp) worse"/g)||[]).length,2,'their edge in red on both numbers');assert.ok(!first.includes('better'));
 assert.ok(first.includes('Your attack v their defence')&&first.includes('their edge'));
 assert.match(first,/aria-label="Your attack v their defence: you 5, them \d+, their edge"/);
 assert.match(rows[1],/class="cmp-you better">40</,'a midfield edge is green');
});

test('FM22 the cup draw lists every tie, yours first with its match week, then last round\'s results',()=>{const d=game({dom:true});
 d("save=()=>true;ST=freshState('Exeter');const r0=ST.cups.fa.round;if(!r0.pairs.some(p=>p.includes('Exeter'))){r0.byes[r0.byes.indexOf('Exeter')]=r0.pairs[0][1];r0.pairs[0][1]='Exeter';}var c=ST.cups.fa,mine=c.round.pairs.find(p=>p.includes('Exeter'))");
 d('showCups()');const label=d.doc.querySelectorAll('button').map(b=>b.textContent).find(t=>t.startsWith('FA Cup draw: '));
 assert.equal(label,'FA Cup draw: '+d('c.round.label'));d.press(label);
 const head=d.screen().text();
 assert.ok(head.includes('Your tie: '+d('tieText(mine)'))&&head.includes('match week '+(d("cupDates(seasonLength(),'fa')[0]")+1)));
 assert.ok(head.includes(d('c.round.pairs.length')+' ties'));
 const html=d.screen().html();assert.ok(html.indexOf('class="me"')>-1&&html.indexOf('class="me"')<html.indexOf('<li class="">'),'your tie is listed first');
 // Paging covers every tie exactly once.
 const pages=[];let guard=0;do{pages.push(...[...d.screen().html().matchAll(/<li class="(?:me)?"><span class="sc-team">([^<]*)<\/span><span class="sc-num">v<\/span><span class="sc-team">([^<]*)</g)].map(m=>m[1]+' v '+m[2]));
  if(!d.doc.querySelectorAll('button').some(b=>b.textContent==='Next ties'))break;d.press('Next ties');}while(pages.length<d('c.round.pairs.length')&&guard++<20);
 assert.equal(new Set(pages).size,d('c.round.pairs.length'));
 d.said.length=0;d.press('Read draw');assert.ok(d.said.at(-1).startsWith('FA Cup '+d('c.round.label')+' draw:'));
 // After the tie, the next round's draw comes with last round's results.
 d("advanceCup(c,'Exeter',2,0,()=>.3,ST.divisions);showCupDraw('fa')");
 assert.ok(d.screen().text().includes(d('c.round.label')+' draw'));
 d.press("Last round's results");const res=d.screen().text();
 assert.ok(res.includes('results'));assert.match(d.screen().html(),/class="me"><span class="sc-team">[^<]*<\/span><span class="sc-num">(2–0|0–2)</);
 d.press('Back to the draw');assert.ok(d.screen().text().includes('draw'));
 // A bye is said on the draw and on last round's results.
 d("ST=freshState('Exeter');c=ST.cups.league;const p=c.round.pairs.find(q=>q.includes('Exeter'));if(p){const i=c.round.byes.length?0:-1;if(i<0)c.round.byes.push(p[p.indexOf('Exeter')]);else{p[p.indexOf('Exeter')]=c.round.byes[0];c.round.byes[0]='Exeter';}}showCupDraw('league')");
 assert.ok(d.screen().text().includes('You have a bye.'));
 d("advanceCup(c,'Exeter',undefined,undefined,()=>.3,ST.divisions);showCupDraw('league',0,true)");assert.ok(d.screen().text().includes('You had a bye.'));
});
test('FM22 every match brings a news bulletin: result, table, cup draw and squad; shown on the hub and the News screen',()=>{const d=game({dom:true});
 d(`save=()=>true;ST=freshState('Exeter');var opp=getOpp(),hurt=ST.players.find(p=>p.selected&&p.role==='D'),booked=ST.players.find(p=>p.selected&&p.role==='M');
  applyResult(2,1,opp,null,[{id:'g1',kind:'goal',side:'my',actorId:booked.id,actorName:booked.name},{id:'g2',kind:'goal',side:'my',actorId:booked.id,actorName:booked.name},{id:'g3',kind:'goal',side:'opp',actorName:'Someone'},
   {id:'i1',kind:'injury',side:'my',actorId:hurt.id,outcome:'forced'},{id:'r1',kind:'red_card',side:'my',actorId:booked.id}]);var n=ST.news.at(-1)`);
 const items=JSON.parse(d('JSON.stringify(n.items)'));
 assert.equal(d('n.title'),'Match 1');
 assert.equal(items[0],'Exeter beat '+d('opp.name')+' 2–1 '+(d('opp.home')?'at home':'away')+'. Scorers: '+d('booked.name')+' 2.');
 assert.match(items[1],/^(Up to|Down to|Still) \d+(st|nd|rd|th) in Division 3/);
 assert.ok(items.includes(d('hurt.name')+' is injured: out for 4 matches.'));
 assert.ok(items.includes(d('booked.name')+' is suspended for 1 match.'));
 // The hub shows the bulletin without repeating the result panel's headline.
 d('showHub()');const hub=d.screen().html();
 assert.ok(hub.includes('News · Match 1')&&hub.includes(d('hurt.name')+' is injured')&&!hub.includes('<li>Exeter beat'));
 d.press('News');assert.ok(d.screen().text().includes('Latest · 1 of 1')&&d.screen().text().includes('Exeter beat'));
 d.said.length=0;d.press('Read news');assert.ok(d.said.at(-1).startsWith('Match 1. Exeter beat'));
 // A cup tie reports progress and the next draw.
 d(`const r0=ST.cups.fa.round;if(!r0.pairs.some(p=>p.includes('Exeter'))){r0.byes[r0.byes.indexOf('Exeter')]=r0.pairs[0][1];r0.pairs[0][1]='Exeter';}var cupOpp={name:ST.cups.fa.round.pairs.find(p=>p.includes('Exeter')).find(t=>t!=='Exeter'),competition:'fa',round:ST.cups.fa.round.label,home:ST.cups.fa.round.pairs.find(p=>p.includes('Exeter'))[0]==='Exeter',division:3};
  cupOpp.fixture=[ST.season,'fa',cupOpp.round,cupOpp.name].join('|');applyResult(3,0,cupOpp,null,[])`);
 const cupNews=JSON.parse(d('JSON.stringify(ST.news.at(-1))'));
 assert.ok(cupNews.title.startsWith('FA Cup · '));
 assert.ok(cupNews.items.some(i=>/^Through to the FA Cup .+\. (The draw: .+, match week \d+\.|A bye in the draw\.)$/.test(i)),cupNews.items.join(' | '));
 d('showNews()');assert.ok(d.screen().text().includes('Latest · 1 of 2'));d.press('Earlier news');assert.ok(d.screen().text().includes('Match 1'));
 // The season's news clears with the season, and old saves gain an empty list.
 const g=game();assert.equal(g("ST=freshState('Exeter');delete ST.news;save();ST=null;load();JSON.stringify(ST.news)"),'[]');
 assert.equal(d("ST.news.length>0&&(applySeasonEnd(planSeasonEnd(),{prize:0,bonus:0,pos:1,row:leagueOrder(ST.leagueTable)[0]}),ST.news.length)"),0);
});


// No-scroll layout (docs/NO-SCROLL-LAYOUT.md): on compact screens (a phone, or under 650 px tall) the
// long screens become two pages behind one button instead of scrolling. Wide screens show everything.
test('no-scroll: compact pre-match and season review page with one button, wide screens show all',()=>{
 const d=game({dom:true});
 const size=(w,h)=>d(`window.innerWidth=${w};window.innerHeight=${h}`);
 d("ST=freshState('Exeter');");
 size(1280,720);d('showPreMatch()');
 assert.ok(!d.screen().buttons().some(b=>b.textContent==='Opposition report'),'wide pre-match has no page button');
 assert.equal(d.doc.getElementById('s4-content').className,'prematch-grid wide-layout');
 size(390,844);d('showPreMatch()');
 const grid=d.doc.getElementById('s4-content');
 assert.ok(grid.classList.contains('paged')&&!grid.classList.contains('show-b'),'opens on the overview page');
 const labels=d.screen().buttons().map(b=>b.textContent);
 assert.equal(labels.indexOf('Opposition report'),labels.indexOf('Back to club')-1,'page button sits before Back');
 d.press('Opposition report');
 assert.ok(grid.classList.contains('show-b'));assert.match(d.said.at(-1),/ report\. League position: /);
 d.press('Match overview');
 assert.ok(!grid.classList.contains('show-b'));assert.match(d.said.at(-1),/^Match overview: /);
 // Another screen sharing the content area starts clean.
 d('showCups()');assert.equal(grid.className,'');
 // Season review: under 900 px wide or compact, the league round-up and history are the second page.
 size(1280,720);d('showSeasonEnd()');
 assert.ok(!d.screen().buttons().some(b=>b.textContent==='Around the league'));
 assert.equal(d.doc.getElementById('ss-content').className,'');
 size(768,1024);d('showSeasonEnd()');
 const content=d.doc.getElementById('ss-content');
 assert.ok(content.classList.contains('paged'));
 d.press('Around the league');assert.ok(content.classList.contains('show-b'));assert.match(d.said.at(-1),/^Around the league\. Champions: /);
 d.press('Your season');assert.ok(!content.classList.contains('show-b'));
 size(1280,720);d('showSeasonEnd()');assert.equal(content.className,'','a fresh render on a wide screen is not paged');
});
test('club office: only an offscreen scan choice scrolls, and scan order is unchanged',()=>{
 const d=game({dom:true});
 d("ST=freshState('Burnley');scanPrefs.mode='manual';showHub();window.innerHeight=667;let scrolls=0;scanItems.forEach(b=>{b.getBoundingClientRect=()=>({top:0,bottom:50});b.scrollIntoView=()=>{scrolls++;}});");
 const labelsBefore=d('scanItems.map(b=>b.textContent).join("|")');
 d('scanAdvance()');assert.equal(d('scrolls'),0);
 d('scanItems.at(-1).getBoundingClientRect=()=>({top:700,bottom:745});scanIdx=scanItems.length-2;scanAdvance()');
 assert.equal(d('scrolls'),1);assert.equal(d('scanItems[scanIdx].textContent'),'Return to main menu');
 d('scanAdvance()');assert.equal(d('scrolls'),1);assert.equal(d('scanIdx'),-1);
 assert.equal(d('scanItems.map(b=>b.textContent).join("|")'),labelsBefore);
});
test('suggested releases: singular and plural wording, safe option first and exact player count',()=>{
 for(const [club,count] of [['Burnley',1],['Burnley',3]]){
  const d=game({dom:true});d("ST=freshState('"+club+"');");
  // Create a deterministic, valid trim of the requested size.
  d("while(trimPlan(ST.players,ST.division).length<"+count+")ST.players.push({...ST.players.find(p=>p.role==='D'),id:'extra-'+ST.players.length,selected:false});");
  const actual=d('trimPlan(ST.players,ST.division).length');
  assert.equal(actual,count);
  d('showTrimPlan()');
  const first=count===1?'Release this player':'Release these '+count+' players';
  assert.equal(labels(d)[0],first);
  d.press(first);
  const noun=count+' player'+(count===1?'':'s');
  assert.deepEqual(labels(d),['No, keep them','Yes, release '+noun]);
  assert.match(d.doc.getElementById('s10-content').text(),new RegExp('Release '+noun+' for'));
  d.press('No, keep them');assert.equal(d('trimPlan(ST.players,ST.division).length'),count);
  d.press(first);d.press('Yes, release '+noun);
  assert.match(d.said.at(-1),new RegExp(noun+' released for'));
  assert.equal(d('trimPlan(ST.players,ST.division).length'),0);
 }
});
test('no-scroll: the club history shows the latest seasons that fit and the review reads them all',()=>{
 const d=game({dom:true});
 d("ST=freshState('Exeter');ST.history=Array.from({length:12},(_,i)=>({season:i+1,division:4,position:i+1,points:50,honours:[]}));window.innerWidth=1280;window.innerHeight=720;showSeasonEnd()");
 const html=d.doc.getElementById('ss-content').innerHTML;
 assert.equal((html.match(/<li>/g)||[]).length,8);assert.match(html,/Season 12: /);assert.doesNotMatch(html,/Season 4: /);
 assert.match(html,/Latest 8 of 12 seasons\. Read season review lists them all\./);
 d.press('Read season review');assert.match(d.said.at(-1),/Season 1: 1st in Division 4.*Season 12: /);
 d("window.innerHeight=480;showSeasonEnd()");
 assert.equal((d.doc.getElementById('ss-content').innerHTML.match(/<li>/g)||[]).length,6);
});
test('no-scroll: the layout audit covers every screen the game can show',()=>{
 const audit=fs.readFileSync('tools/layout-audit.js','utf8');
 const shown=[...new Set([...html.matchAll(/function (show[A-Z]\w*)\s*\(/g)].map(m=>m[1]))];
 // Match screens fill the viewport by design and are checked separately (docs/NO-SCROLL-LAYOUT.md).
 const separate=['showScreen','showMatch','showSpatialPreview'];
 const missing=shown.filter(n=>!separate.includes(n)&&!audit.includes(n+'('));
 assert.deepEqual(missing,[],'screens missing from tools/layout-audit.js');
});

// WCAG 2.2 AA (docs/WCAG-2-2-AA.md).
test('WCAG: one main landmark and page heading, and every screen has its own heading',()=>{
 assert.equal((html.match(/role="main"/g)||[]).length,1);assert.equal((html.match(/<h1\b/g)||[]).length,1);
 const d=game({dom:true});const missing=d.doc.querySelectorAll('.screen').filter(s=>!s.querySelector(':scope>h2')).map(s=>s.id);
 // The season review draws its heading inside the season card, which the fake DOM keeps as text.
 assert.deepEqual(missing,['s-season'],'screens without a heading');assert.match(html,/<div class="season-card[^`]*?<h2>/);
});
test('WCAG: contrast and text size are player choices in Settings, saved and applied',()=>{
 const d=game({dom:true});d('showStart()');d.press('Settings');const root=d.doc.documentElement;
 assert.ok(!root.classList.contains('hc')&&!root.classList.contains('large-text'));
 d.press('Contrast: Standard');assert.ok(root.classList.contains('hc'));assert.ok(d.screen().button('Contrast: High'));
 d.press('Text size: Standard');assert.ok(root.classList.contains('large-text'));assert.ok(d.screen().button('Text size: Large'));
 assert.deepEqual(JSON.parse(d("gameStore.getItem('fm-display')")),{contrast:true,text:'large'});
 d.press('Contrast: High');assert.ok(!root.classList.contains('hc'));
 d("window.innerHeight=800;window.innerWidth=1280;ST=freshState('Walsall');ST.matchDay=1;showPreMatch()");
 assert.ok(d.doc.getElementById('s4-content').classList.contains('paged'),'large text splits pre-match into pages');
});
test('WCAG: selected and unavailable choices say so to assistive technology',()=>{
 const d=game({dom:true});assert.equal(d("btn('Confirm squad',null,'disabled').getAttribute('aria-disabled')"),'true');assert.equal(d("btn('Back',null).getAttribute('aria-disabled')"),null);
 d("ST=freshState('Walsall');showSquad(true)");const cards=d.screen().buttons().filter(b=>b.classList.contains('player-card'));
 assert.ok(cards.length>0);for(const c of cards)assert.equal(c.getAttribute('aria-pressed'),c.classList.contains('sel')?'true':'false');
 assert.ok(cards.some(c=>c.getAttribute('aria-pressed')==='true'));
});
test('WCAG: game messages reach screen readers when the game\'s own speech is off',()=>{
 const d=game({dom:true});assert.equal(d("announce('Squad full.');document.getElementById('announcer').textContent"),'Squad full.');
 assert.match(html,/function speak\(txt\)\{\s*if\(txt&&\(!scanPrefs\.speech[^\n]*\{announce\(txt\);scanStatus\(txt\);\}/);
 assert.match(html,/id="announcer" class="sr" aria-live="polite"/);
});
test('squad selection: one page per position with every player in it, wrapping round, opening where players are needed',()=>{
 const d=game({dom:true});d("ST=freshState('Walsall');showSquad(true)");
 const cards=()=>d.screen().buttons().filter(b=>b.classList.contains('player-card'));
 const count=r=>d(`ST.players.filter(p=>p.role==='${r}').length`);
 assert.equal(cards().length,count('GK'),'every goalkeeper on the first page');assert.match(d.screen().text(),/Goalkeepers — \d+ of 1 picked · page 1 of 4/);
 d.press('Next: Defenders');assert.equal(cards().length,count('D'));assert.ok(count('D')>3,'more than the old three a page');
 d.press('Next: Midfielders');d.press('Next: Attackers');assert.equal(cards().length,count('A'));
 d.press('Next: Goalkeepers');assert.match(d.screen().text(),/Goalkeepers — /);
 d.press('Previous: Attackers');assert.match(d.screen().text(),/Attackers — /);
 // Picking keeps the page and says what changed.
 d.press('Next: Goalkeepers');d.press('Next: Defenders');const drop=cards().find(c=>c.classList.contains('sel'));drop.click();assert.match(d.screen().text(),/Defenders — \d+ of 4 picked/);
 // A new visit opens on the position the formation is short of.
 d('showSquad(true)');assert.match(d.screen().text(),/Defenders — /);
 // The formations screen shares the list area and does not keep the position grid.
 d('showFormations()');assert.equal(d.doc.getElementById('s3-players').className,'');
});

// Benny's hub standard shape and switch input (docs/HUB-STANDARD-SHAPE.md).
const labels=d=>d.screen().buttons().map(b=>b.textContent);
test('hub shape: the main menu offers play, How to Play, Settings and Exit Game',()=>{
 const d=game({dom:true});d('showStart()');assert.deepEqual(labels(d),['New game','How to Play','Settings','Exit Game']);
 d("ST=freshState('Walsall');save();showStart()");assert.deepEqual(labels(d),['New game','Continue','How to Play','Settings','Exit Game']);
 d("scanPrefs.mode='manual';showStart()");d.press('How to Play');assert.match(d.screen().text(),/Controls · page 1 of 2/);assert.match(d.said.at(-1),/^Controls\. Use the Next switch.*Select switch/);assert.doesNotMatch(d.said.at(-1),/\b(Space|Enter)\b/);
 d.press('Next page: The game');assert.match(d.screen().text(),/The game · page 2 of 2/);d.press('Back');assert.equal(d.screen().id,'s-start');
 d("scanPrefs.mode='auto';showStart()");d.press('How to Play');assert.match(d.said.at(-1),/press your switch/);assert.doesNotMatch(d.said.at(-1),/Next switch|Select switch|\b(Space|Enter)\b/);d.press('Back');
 d.press('Exit Game');assert.equal(d.screen().id,'s-bye','standalone Exit Game closes to a saved message');d.press('Back to main menu');assert.equal(d.screen().id,'s-start');
});
test('hub shape: Settings follow the standard order, label Auto Scan by switches, and keep the highlight on a change',()=>{
 const d=game({dom:true});d("ST=freshState('Walsall');save();showSettings(showStart)");
 const order=labels(d).map(l=>l.split(':')[0]);
 assert.deepEqual(order,['Text to speech','Voice','Contrast','Text size','Match pictures','Auto scan','Scan speed','Reset progress','Back']);
 assert.ok(d.screen().button('Auto scan: On — One Switch'),'first run defaults to auto scan');
 d("scanIdx=scanItems.findIndex(b=>b.textContent.startsWith('Auto scan'));scanSelect()");
 assert.equal(d("scanItems[scanIdx].textContent"),'Auto scan: Off — Two Switches','the changed setting stays highlighted');
 assert.match(d.said.at(-1),/^Auto scan off\. Two switches\./);
 d.press('Scan speed: 2 seconds');assert.ok(d.screen().button('Scan speed: 3 seconds'));
 assert.deepEqual([JSON.parse(d("gameStore.getItem('fm-scan-prefs')")).mode,JSON.parse(d("gameStore.getItem('fm-scan-prefs')")).interval],['manual',3000]);
 d.press('Text to speech: On');assert.ok(d.screen().button('Text to speech: Off'));
 d.press('Back');assert.equal(d.screen().id,'s-start');
});
test('match highlights: Match pictures in Settings cycles Goals, Key moments, Most, All, keeps the highlight and saves with the match view',()=>{
 const d=game({dom:true});d("gameStore.setItem('fm-match-view',JSON.stringify({speed:'fast',view:'follow'}));showSettings(showStart)");
 assert.ok(d.screen().button('Match pictures: All'),'whole-match pictures are the default');
 const seen=[];
 for(let i=0;i<4;i++){
  d("scanIdx=scanItems.findIndex(b=>b.textContent.startsWith('Match pictures'));scanSelect()");
  const label=d("scanItems[scanIdx].textContent");assert.match(label,/^Match pictures: /,'the changed setting stays highlighted');seen.push(label.split(': ')[1]);
  assert.match(d.said.at(-1),/^Match pictures: /);
 }
 assert.deepEqual(seen,['Goals','Key moments','Most moments','All']);
 d.press('Match pictures: All');
 assert.deepEqual(JSON.parse(d("gameStore.getItem('fm-match-view')")),{speed:'fast',view:'follow',highlights:'goals'},'speed and view are kept');
 assert.match(d.said.at(-1),/pitch appears for goals\./);
});
test('hub shape: Reset Progress arms on the first choice and deletes only on a second',()=>{
 const d=game({dom:true});d("ST=freshState('Walsall');save();showSettings(showStart)");
 d.press('Reset progress');assert.ok(d.screen().button('Reset progress: choose again'));assert.equal(d('hasSave()'),true,'one choice deletes nothing');
 assert.match(d.said.at(-1),/delete your saved career, and it cannot be undone/);
 d.press('Contrast');assert.ok(d.screen().button('Reset progress'),'any other choice disarms');assert.equal(d.screen().buttons().some(b=>b.textContent.startsWith('Reset progress:')),false);
 d.press('Reset progress');d.press('Reset progress: choose again');assert.equal(d('hasSave()'),false);assert.equal(d('ST'),null);
 assert.ok(!d.screen().buttons().some(b=>b.textContent.startsWith('Reset')),'nothing left to reset');
});
test('hub shape: the match pause menu has Continue, Settings, I Need Help, Main menu and Exit Game, and leaving keeps the match',()=>{
 const d=game({dom:true});d("ST=freshState('Walsall');showMatch(getOpp())");
 d.press('Pause match');assert.deepEqual(labels(d).filter(l=>!/Repeat/.test(l)),['Continue match','Settings','I Need Help','Main menu','Exit Game']);
 d("scanPrefs.speech=false");d.press('I Need Help');assert.equal(d.doc.getElementById('announcer').textContent,'I need help, please! I need help, please!','heard even with speech off');
 assert.equal(d.doc.getElementById('scan-status').textContent,'I need help, please!','one visible plea when speech is unavailable');
 assert.equal(d.screen().id,'s-match','help keeps the menu open');
 d.press('Settings');assert.equal(d.screen().id,'s-settings');d.press('Back');assert.equal(d.screen().id,'s-match');assert.ok(d.screen().button('Continue match'));
 d.press('Main menu');assert.equal(d.screen().id,'s-start');assert.equal(d('MATCH.kind'),'classic');assert.ok(d.screen().button('Continue'));
});
test('hub shape: one-way doors ask first, with the safe choice first',()=>{
 const d=game({dom:true});d("ST=freshState('Walsall');ST.matchDay=seasonLength();showSeasonEnd()");
 d.press('Start season 2');assert.deepEqual(labels(d),['Stay on the season review','Yes, start season 2']);assert.match(d.said.at(-1),/cannot be opened again/);
 d.press('Stay on the season review');assert.ok(d.screen().button('Start season 2'));assert.equal(d('ST.season'),1);
});
test('switch input: choices act on release, the blank stop is inert, held Space goes back, and the brake freezes on press',()=>{
 const d=game({dom:true});d("scanPrefs.mode='manual';showStart();scanPrefs.filter=0");
 const key=(code,type)=>d.doc.listeners[type].forEach(f=>f({code,preventDefault(){}}));
 const tap=code=>{key(code,'keydown');key(code,'keyup');};
 key('Space','keydown');assert.equal(d('scanIdx'),-1,'nothing moves until release');key('Space','keyup');assert.equal(d('scanItems[scanIdx].textContent'),'New game');
 d('scanIdx=-1;hilite()');tap('Enter');assert.equal(d.screen().id,'s-start','Enter on the blank stop does nothing');
 d('scanBack()');assert.equal(d('scanItems[scanIdx].textContent'),'Exit Game','backwards from the blank reaches the last choice');d('scanBack();scanBack();scanBack();scanBack()');assert.equal(d('scanIdx'),-1,'and the blank again');
 tap('Space');tap('Space');tap('Space');key('Enter','keydown');assert.equal(d.screen().id,'s-start');key('Enter','keyup');assert.equal(d.screen().id,'s-settings','Enter chooses on release');
 d("showStart();scanPrefs.mode='auto';scanPrefs.brake=true;scanIdx=1;hilite()");
 key('Space','keydown');assert.equal(d('braked'),true,'frozen on press');assert.ok(d('scanItems[1].classList.contains("scan-paused")'),'dotted outline on the paused choice');
 key('Space','keyup');assert.equal(d('braked'),true,'a short release stays paused');tap('Space');assert.equal(d('braked'),false,'a second tap resumes');
 d('scanIdx=-1;hilite()');tap('Space');assert.equal(d('braked'),false,'Space on the blank stop does nothing');
});
test('switch input: new screens open parked with Auto Scan and parking on, Enter starts at the first choice, and Back returns to the item chosen',()=>{
 const d=game({dom:true});d("ST=freshState('Walsall');showHub()");
 d("scanIdx=scanItems.findIndex(b=>b.textContent==='League table');scanSelect()");assert.equal(d.screen().id,'s-table');
 d("scanIdx=scanItems.findIndex(b=>/^Back/.test(b.textContent));scanSelect()");assert.equal(d.screen().id,'s-hub');assert.equal(d('scanItems[scanIdx].textContent'),'League table','Back lands on the choice that left');
 d("scanPrefs.mode='auto';scanPrefs.parking='chosen';showTable()");assert.equal(d('parked'),true);assert.match(d.doc.getElementById('scan-status').textContent,/^Parked\. Press your switch to start scanning\./);
 d('scanSelect()');assert.equal(d('parked'),false);assert.equal(d('scanIdx'),0,'Enter resumes at the first choice without choosing');assert.equal(d.screen().id,'s-table');
});
test('hub shape: the hub\'s display settings are the starting point inside the hub',()=>{
 const d=game({dom:true});
 assert.equal(d("window.parent={};localStorage.setItem('switch-hub-v1',JSON.stringify({highContrast:true,largeText:true,reducedMotion:true,highlight:'pink'}));applyDisplay();document.documentElement.className"),'hc large-text reduced-motion');
 assert.equal(d("displayPrefs.contrast=false;applyDisplay();document.documentElement.classList.contains('hc')"),false,'a choice made in the game wins');
});
test('simulation review cancels safely, repeats details and ignores detached confirmation buttons',async()=>{
 for(const paused of [false,true])for(const stoppage of ['running','halftime','substitution']){
  const g=game({dom:true});
  g(`ST=freshState('Exeter');scanPrefs.mode='manual';scanPrefs.speech=false;
   globalThis.Worker=function(){};
   globalThis.ResizeObserver=function(){this.observe=()=>{};this.disconnect=()=>{};};
   globalThis.loadMatchPrefs=()=>({view:'text',highlights:'all',speed:'standard'});
   globalThis.matchClock=()=> '0:00';
   globalThis.calls={finish:0,play:0,pause:0,closed:0};
   globalThis.spatialWorkerClient=()=>({request:async(type)=>type==='init'?{score:{home:0,away:0}}:type==='replay'?{total:0,gate:'running',frame:{score:{home:0,away:0}}}:{forced:[]},close(){calls.closed++;}});
   globalThis.spatialPlayback=()=>({initial:[],consume:()=>[],summary:()=>''});
   globalThis.matchPresentation=o=>{globalThis.presentation=o;return {pictures:()=>false,resize(){},start(){},play(){calls.play++;},pause(){calls.pause++;},stop(){},finish:async()=>{calls.finish++;return {gate:'ended',commentary:[]};}};};
   showSpatialPreview(getOpp(),true);`);
  for(let i=0;i<10;i++)await Promise.resolve();
  if(paused&&stoppage==='running'){
   g('showSpatialPreview(MATCH.opp,true,MATCH)');
   for(let i=0;i<10;i++)await Promise.resolve();
  }
  if(stoppage!=='running')g(`presentation.onBoundary('${stoppage}')`);
  if(stoppage==='substitution'){
   // Simulation is intentionally unavailable at a forced substitution.
   assert.ok(!g.screen().buttons().some(b=>b.textContent==='Simulate to full time'));
   continue;
  }
  const before=g('JSON.stringify(ST)'),saved=g('JSON.stringify(MATCH)');
  g.press('Simulate to full time');
  const review=g.screen().buttons();
  assert.deepEqual(review.map(b=>b.textContent),['Back to match','Repeat warning','Yes, simulate to full time']);
  const stale=review[2];
  assert.equal(g('scanIdx'),-1);
  g('scanSelect();scanSelect();');
  assert.equal(g('calls.finish'),0,'repeated Select on a fresh menu is inert');
  g.press('Repeat warning');assert.match(g.said.at(-1),/Exeter 0.*Simulate to full time/);
  g.press('Back to match');stale.click();
  assert.equal(g('calls.finish'),0,'cancel invalidates the old confirm');
  assert.equal(g('JSON.stringify(ST)'),before);
  assert.equal(g('JSON.stringify(MATCH)'),saved);
  assert.match(g.doc.getElementById('s5-events').textContent,stoppage==='halftime'?/Half time/:paused?/Match restored/:/Kick off/);
  if(stoppage==='running')assert.ok(g.screen().buttons().some(b=>b.textContent===(paused?'Resume match':'Pause match')));
  g.press('Simulate to full time');const confirm=g.screen().button('Yes, simulate to full time');
  confirm.click();confirm.click();
  for(let i=0;i<10;i++)await Promise.resolve();
  assert.equal(g('calls.finish'),1,'one deliberate confirmation finishes once');
  assert.equal(g('ST.matchDay'),0,'result awaits the normal record-result action');
  g.press('Continue and record result');
  assert.equal(g('ST.matchDay'),1);
  confirm.click();assert.equal(g('ST.matchDay'),1,'stale confirm cannot record a second result');
 }
});



test('transfer brief ranks up to three current market options without changing career or talks',()=>{const g=game();
 assert.equal(g("ST=freshState('Barnsley'); const market=ensureMarket(); const before=JSON.stringify(ST); const brief=transferBrief({...ST,market}); brief.length===3&&JSON.stringify(ST)===before&&brief.every(s=>market.list.includes(s.entry)&&s.cost<=ST.balance&&s.net>=0&&s.wage===weeklyWage(s.entry,ST.division)&&(s.shortage>0||s.cover>0||s.gain>0))"),true);
 assert.equal(g("market.talks[brief[0].entry.id]={status:'refused'};transferBrief({...ST,market}).every(s=>s.entry!==brief[0].entry)"),true);
 assert.equal(g("ST.balance=0;transferBrief({...ST,market}).length"),0);
 assert.equal(g("ST.balance=10000000;ST.players.forEach(p=>p.skill=20);clubFinance(ST.players,ST.division).net<0&&transferBrief({...ST,market}).length===0"),true);
});
test('transfer brief accounts for full-squad release costs and counter-offer price',()=>{const g=game();
 assert.equal(g("ST=freshState('Blackburn');const market=ensureMarket();const brief=transferBrief({...ST,market});brief.length>0&&ST.players.length===MAX_SQUAD&&brief.every(s=>s.leaving===transferReleaseCandidate(ST.players,ST.division,s.entry.role)&&s.payoff===releaseCost(s.leaving,ST.division)&&s.cost===s.fee+s.payoff&&s.net===clubFinance([...ST.players.filter(p=>p!==s.leaving),s.entry],ST.division).net)"),true);
 assert.equal(g("const target=brief[0];market.talks[target.entry.id]={status:'countered',price:ST.balance+100000};transferBrief({...ST,market}).every(s=>s.entry!==target.entry)"),true);
});
test('transfer brief recognises current formation selection and unavailable players',()=>{const g=game();
 assert.equal(g("ST=freshState('Barnsley');ST.players.filter(p=>p.role==='D').slice(3).forEach(p=>p.injuryMatches=2);const market=ensureMarket();const shortlist=transferBrief({...ST,market});shortlist[0].entry.role==='D'&&shortlist[0].shortage===1&&shortlist[0].before===3&&shortlist[0].required===4"),true);
});
test('transfer market brief is informational and spoken by the existing Read shortlist action',()=>{const g=game({dom:true});
 g("ST=freshState('Barnsley');showTransfers()");
 assert.match(g.screen().text(),/Transfer brief/);
 assert.equal(g('scanItems.length===ST.market.list.length+2'),true);
 assert.deepEqual(g.screen().buttons().slice(-2).map(b=>b.textContent),['Read shortlist','Back to club']);
 const list=g('JSON.stringify(ST.market)');
 g.press('Read shortlist');
 assert.match(g.said.at(-1),/Transfer brief.*Full shortlist/);
 assert.equal(g('JSON.stringify(ST.market)'),list);
 g('showTransfers()');assert.equal(g('JSON.stringify(ST.market)'),list);
});

test('tactical presets forecast combined changes against the actual current tactics and only commit after review',()=>{
 const d=game({dom:true});
 d("ST=freshState('Exeter');ST.tactics={style:'attacking',length:'short',height:'ground',marking:'zonal'};var fixture=nextMatch();save();var beforePreset=JSON.stringify(ST),beforeSave=gameStore.getItem(SAVE_KEY)");
 const result=JSON.parse(d("JSON.stringify(TACTICAL_PRESETS.map(p=>{const e=presetEffect(p,fixture),setup=opponentSetup(fixture),ours=ST.players.filter(x=>x.selected),theirs=setup.players.filter(x=>x.selected),a=classicShape(ours,ST.tactics,theirs,setup.tactics),b=classicShape(ours,p.tactics,theirs,setup.tactics);return {e,expected:{made:Math.round((b.own/a.own-1)*100),allowed:Math.round((b.allow/a.allow-1)*100),fatigue:Number(b.man)-Number(a.man)}}}))"));
 for(const {e,expected} of result)assert.deepEqual(e,expected);
 assert.ok(result[1].e.allowed<0&&result[1].e.fatigue===1);
 d('showTactics()');d.press('Tactical presets');
 assert.match(d.screen().text(),/Compared with your current tactics|compared with your current tactics/);
 for(const name of ['Balanced','Protect the Lead','Chase the Game'])assert.ok(d.screen().button(name).textContent.includes('Chances allowed:'));
 assert.equal(d('JSON.stringify(ST)===beforePreset&&gameStore.getItem(SAVE_KEY)===beforeSave'),true);
 d.press('Protect the Lead');assert.match(d.screen().text(),/Man-to-man marking costs extra energy/);
 assert.equal(d('scanItems[0].textContent'),'Back without applying');
 assert.equal(d('scanIdx'),-1,'review opens at the neutral stop');
 assert.match(d.screen().button('Apply Protect the Lead').dataset.speak,/Defensive.*Man-to-man.*Chances allowed/);
 d('scanSelect()');assert.match(d.screen().text(),/Apply Protect the Lead/);
 d.press('Back without applying');assert.equal(d('JSON.stringify(ST)===beforePreset&&gameStore.getItem(SAVE_KEY)===beforeSave'),true);
 d.press('Protect the Lead');d.press('Apply Protect the Lead');
 assert.equal(d("JSON.stringify(ST.tactics)===JSON.stringify(TACTICAL_PRESETS[1].tactics)"),true);
 assert.equal(d("JSON.stringify({...ST,tactics:JSON.parse(beforePreset).tactics})===beforePreset"),true);
 assert.equal(d("load()&&ST.tactics.style==='defensive'&&ST.tactics.marking==='man'"),true);
 d('showTactics()');d.press('Tactical presets');d.press('Chase the Game');d.press('Apply Chase the Game');
 assert.equal(d("ST.tactics.style==='attacking'&&ST.tactics.length==='long'&&ST.tactics.height==='high'&&ST.tactics.marking==='zonal'"),true);
 d.press('Tactical presets');d.press('Balanced');d.press('Apply Balanced');
 assert.equal(d('JSON.stringify(ST.tactics)===JSON.stringify(DEFAULT_TACTICS)'),true);
 d.press('Passing length');d.press('Short');
 assert.equal(d("ST.tactics.length==='short'"),true,'individual editor remains available');
 d.press('Reset to balanced defaults');assert.equal(d('JSON.stringify(ST.tactics)===JSON.stringify(DEFAULT_TACTICS)'),true);
});
test('tactical preset forecasts honestly handle a missing fixture or invalid starting XI',()=>{
 const d=game();d("ST=freshState('Exeter');var fixture=nextMatch()");
 assert.match(d('presetForecast(TACTICAL_PRESETS[0],null)'),/Forecast unavailable/);
 assert.deepEqual(JSON.parse(d('JSON.stringify(presetEffect(TACTICAL_PRESETS[0],fixture))')),{made:0,allowed:0,fatigue:0});
 d('ST.players.forEach(p=>p.selected=false)');
 assert.equal(d('presetEffect(TACTICAL_PRESETS[0],fixture)'),null);
});

test('pre-match readiness reflects the launch gate, role shortages and unavailable selections without changing the squad',()=>{
 const d=game({dom:true});
 d("ST=freshState('Exeter');save();var savedXI=JSON.stringify(ST.players);showPreMatch()");
 assert.match(d.screen().text(),/Starting eleven Ready · 11 of 11 selected/);
 d.press('Read match preview');assert.match(d.said.at(-1),/Starting eleven: ready, 11 of 11 selected/);
 assert.equal(d("JSON.stringify(ST.players)===savedXI"),true);
 d("var removed=ST.players.find(p=>p.selected&&p.role==='D');removed.selected=false;var ill=ST.players.find(p=>p.selected&&p.role==='M');ill.injuryMatches=2;var banned=ST.players.find(p=>p.selected&&p.role==='A');banned.suspension=1;var invalid=JSON.stringify(ST.players);showPreMatch()");
 assert.match(d.screen().text(),/Starting eleven Not ready · 10 of 11 selected/);
 assert.match(d.screen().text(),/Select 1 defender/);
 assert.match(d.screen().text(),/injured/);
 assert.match(d.screen().text(),/suspended/);
 d.press('Read match preview');assert.match(d.said.at(-1),/Starting eleven: not ready, 10 of 11 selected/);
 assert.ok(d.said.at(-1).includes(d('ill.name')+' (injured)'));
 assert.ok(d.said.at(-1).includes(d('banned.name')+' (suspended)'));
 assert.equal(d("JSON.stringify(ST.players)===invalid"),true);
 assert.equal(d("formationValid(ST.players,ST.formation)"),false);
 d.press('Play match');assert.match(d.screen().text(),/Selected:/);
 d('showPreMatch()');d.press('Classic text match');assert.match(d.screen().text(),/Selected:/);
});
test('readiness uses existing formation and eligibility rules for old saves and all supported formations',()=>{
 const g=game();g("ST=freshState('Exeter')");
 assert.equal(g("Object.keys(FORMATIONS).every(f=>{pickFormation(ST.players,f);return startingElevenReadiness(ST.players,f).ready===formationValid(ST.players,f)})"),true);
 assert.equal(g("ST.formation='4-4-2';pickFormation(ST.players,ST.formation);ST.players.forEach(p=>{delete p.injuryMatches;delete p.suspension;delete p.injured;});startingElevenReadiness(ST.players,ST.formation).ready"),true);
 assert.equal(g("ST.players.find(p=>p.selected).energy=0;startingElevenReadiness(ST.players,ST.formation).ready"),false);
 assert.match(g("startingElevenReadiness(ST.players,ST.formation).speech"),/no usable energy/);
 assert.equal(g("pickFormation(ST.players,'4-4-2');startingElevenReadiness(ST.players,'4-3-3').ready"),false);
 assert.match(g("startingElevenReadiness(ST.players,'4-3-3').speech"),/Deselect 1 midfielder.*Select 1 attacker/);
});

test('compact readiness keeps one summary row and uses the existing report choice for full visible details',()=>{
 const d=game({dom:true});
 d("window.innerHeight=390;window.innerWidth=844;ST=freshState('Exeter');ST.players.find(p=>p.selected&&p.role==='D').selected=false;var ill=ST.players.find(p=>p.selected&&p.role==='M');ill.injuryMatches=2;showPreMatch()");
 assert.match(d.screen().text(),/Starting eleven Not ready · 10\/11/);
 assert.match(d.screen().html(),/pm-squad-readiness.*Squad changes needed:.*Select 1 defender/s);
 assert.ok(d.screen().html().includes('pm-report'));
 assert.equal(d('scanItems.length'),7);
 d.press('Squad and opposition report');
 assert.equal(d.doc.getElementById('s4-content').classList.contains('show-b'),true);
 assert.match(d.said.at(-1),/Starting eleven: not ready/);
 assert.ok(d.said.at(-1).includes(d('ill.name')+' (injured)'));
 d.press('Match overview'); assert.equal(d.doc.getElementById('s4-content').classList.contains('show-b'),false);
 d.press('Read match preview');assert.match(d.said.at(-1),/Select 1 defender/);
});
