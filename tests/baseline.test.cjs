const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function game(){
 const storage=new Map();
 const ctx=vm.createContext({URLSearchParams,URL,setTimeout:()=>1,clearTimeout(){},document:{addEventListener(){},getElementById(){return null}},localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null}});
 vm.runInContext(fs.readFileSync('fm-data.js','utf8'),ctx);
 vm.runInContext(fs.readFileSync('fm-squads.js','utf8'),ctx);
 vm.runInContext(fs.readFileSync('fm-era.js','utf8'),ctx);
 vm.runInContext(fs.readFileSync('fm-match.js','utf8'),ctx);
 vm.runInContext(script.replace(/showStart\(\);\s*$/,''),ctx);
 return code=>vm.runInContext(code,ctx);
}
test('four divisions and 92 unique clubs',()=>{const g=game();assert.equal(g('Object.keys(DIVS).length'),4);assert.equal(g('new Set(Object.values(DIVS).flat()).size'),92);});
test('new career and save round trip',()=>{const g=game();assert.ok(g("ST=freshState(DIVS[4][0]); ST.players.length")>=20);assert.equal(g('ST.division'),4);assert.equal(g('selPlayers().length'),11);assert.equal(g('save(); ST=null; load()'),true);assert.equal(g('ST.matchDay'),0);});
test('match timeline agrees with final score',()=>{const g=game();assert.equal(g("ST=freshState(DIVS[4][0]); Array.from({length:100},()=>{const r=simMatch(getOpp());return r.events.every((e,i)=>e.min>=1&&e.min<=90&&(!i||e.min>=r.events[i-1].min))&&r.events.at(-1).ms===r.myG&&r.events.at(-1).os===r.oppG}).every(Boolean)"),true);});
test('result updates both teams and advances matchday',()=>{const g=game();assert.equal(g("ST=freshState(DIVS[4][0]); const opp=getOpp(); applyResult(2,1,opp); ST.matchDay===1 && ST.currentOpponent===null && ST.leagueTable.find(t=>t.name===ST.teamName).pts===3 && ST.leagueTable.find(t=>t.name===opp.name).a===2 && ST.leagueTable.every(t=>t.p===1)"),true);});
test('hub flags remain disabled during development',()=>{const m=JSON.parse(fs.readFileSync('hub.config.json','utf8').replace(/^\uFEFF/,''));assert.equal(m.hubs.switch,false);assert.equal(m.hubs.benny,false);});

test('manual scan begins neutral, wraps through neutral and selects only highlighted items',()=>{const g=game();assert.equal(g("scanPrefs.speech=false; let clicks=0; const el={classList:{contains:()=>false,remove(){},toggle(){}},dataset:{speak:'Test'},click(){clicks++}}; startScan([el]); scanSelect(); clicks===0 && scanIdx===-1"),true);assert.equal(g("scanAdvance(); scanSelect(); clicks===1 && scanIdx===0"),true);assert.equal(g("scanAdvance(); scanIdx===-1"),true);});
test('auto parking and resume do not activate choices',()=>{const g=game();assert.equal(g("scanPrefs.mode='auto';scanPrefs.parking='auto';scanPrefs.parkLoops=1;scanPrefs.speech=false;scanItems=[{classList:{toggle(){}},dataset:{speak:'Test'}}];scanIdx=0;scanAdvance();parked && scanIdx===-1"),true);});

test('recovered archive contains all 1700 source records, including excluded Colchester',()=>{const g=game();assert.equal(g('Object.keys(SQUAD_TEMPLATES).length'),85);assert.equal(g('Object.values(SQUAD_TEMPLATES).flat().length'),1700);assert.equal(g('SQUAD_TEMPLATES.Arsenal[0].name'),'David Seaman');assert.equal(g("Object.values(DIVS).flat().filter(t=>!SQUAD_TEMPLATES[t]).length"),8);});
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
test('half participation records fatigue for both outgoing and incoming players',()=>{const g=game();assert.equal(g("ST=freshState('Exeter');(()=>{const l=new Map(),out=ST.players.find(p=>p.selected&&p.role==='GK'),incoming=ST.players.find(p=>!p.selected&&p.role==='GK'),both=ST.players.find(p=>p.selected&&p.role!=='GK');recordHalf(l,ST.players,{});substitutePlayer(ST.players,out.id,incoming.id,0,new Set());recordHalf(l,ST.players,{marking:'man'});return l.get(out.id)===1&&l.get(incoming.id)===1.5&&l.get(both.id)===2.5})()"),true);});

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

test('normal weekly starters recover while congestion and man marking reward rotation',()=>{
 const g=game();
 assert.equal(g("recoverFitness({energy:18},2,false)===18&&recoverFitness({energy:18},2,true)===16&&recoverFitness({energy:18},3,false)===16&&recoverFitness({energy:10},0,false)===16"),true);
 assert.equal(g("ST=freshState('Liverpool');var starter=ST.players.find(p=>p.selected);starter.energy=18;for(let i=0;i<30;i++){const l=new Map([[starter.id,2]]);applyMatchFatigue(l);}starter.energy===18"),true);
 assert.equal(g("starter.injuryMatches=3;starter.injured=true;applyMatchFatigue(new Map());starter.injured&&!eligiblePlayer(starter)&&starter.injuryMatches===3"),true);
});

test('background results favour stronger squads and home sides without guaranteeing victory',()=>{
 const g=game();
 assert.equal(g("(()=>{const strong={attack:17,defence:17},weak={attack:8,defence:8};const x=computerExpectedGoals(strong,weak),y=computerExpectedGoals(weak,strong),z=computerExpectedGoals(strong,strong);return x.home>x.away&&y.away>y.home&&z.home>z.away&&x.home<=4.5&&x.away>=.15})()"),true);
 assert.equal(g("(()=>{let seed=42;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};let w=0,l=0,draw=0;const x=computerExpectedGoals({attack:17,defence:17},{attack:8,defence:8});for(let i=0;i<2000;i++){const h=poissonGoals(x.home,rng),a=poissonGoals(x.away,rng);if(h>a)w++;else if(h<a)l++;else draw++;}return w>l*3&&l>0&&draw>0})()"),true);
 assert.equal(g("Object.values(DIVS).flat().every(t=>{const p=computerProfile(t);return Number.isFinite(p.attack)&&Number.isFinite(p.defence)&&p.attack>0&&p.defence>0})"),true);
});

test('historical batch contains real named candidates without generated starting reserves',()=>{const g=game();assert.equal(g("Object.keys(HISTORICAL_STARTERS).every(t=>{const p=legacySquad(t,1);return formationAvailable(p,'4-4-2')&&p.every(q=>q.source==='historical candidate'&&q.historicalSource)&&new Set(p.map(q=>q.name)).size===p.length})"),true);});

test('documented later transfers are excluded from destination opening-day candidates without deleting season evidence',()=>{const g=game();assert.equal(g("OPENING_DAY_TRANSFERS.every(t=>{const all={...HISTORICAL_STARTERS,...FIRST_DIVISION_CANDIDATES,...SECOND_DIVISION_CANDIDATES,...THIRD_DIVISION_CANDIDATES,...FOURTH_DIVISION_CANDIDATES};return Object.values(all[t.to].players).flat().includes(t.name)&&!Object.values(openingDayCandidate(t.to,all[t.to]).players).flat().includes(t.name)&&Object.values(openingDayCandidate(t.from,all[t.from]).players).flat().includes(t.name)&&t.source&&t.date})"),true);});

test('club-history later arrivals are excluded while raw candidate evidence is preserved',()=>{const g=game();assert.equal(g("OPENING_DAY_LATE_ARRIVALS.every(t=>{const all={...HISTORICAL_STARTERS,...FIRST_DIVISION_CANDIDATES,...SECOND_DIVISION_CANDIDATES,...THIRD_DIVISION_CANDIDATES,...FOURTH_DIVISION_CANDIDATES};return Object.values(all[t.team].players).flat().includes(t.name)&&!Object.values(openingDayCandidate(t.team,all[t.team]).players).flat().includes(t.name)&&t.source&&t.date})"),true);});

test('opening-day evidence retains known players and adds missing Kernaghan',()=>{const g=game();assert.equal(g("Object.values(openingDayCandidate('Middlesbrough',SECOND_DIVISION_CANDIDATES.Middlesbrough).players).flat().includes('Alan Kernaghan')"),true);assert.equal(g("legacySquad('Chelsea',1).find(p=>p.name==='Dave Beasant').openingDaySource===OPENING_DAY_EVIDENCE.Chelsea.source"),true);});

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
 assert.match(html,/setupSummary\(theirSetup\)/);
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
 assert.ok(html.includes("['Yes, simulate to full time',simulateRest]"),'asks before simulating');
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
 assert.equal(a("scanPrefs.interval"),1500,'shared scan preferences not read');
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
 assert.match(fs.readFileSync('.github/workflows/pages.yml','utf8'),/build-spatial-worker\.cjs --test\r?\n(?:.*\r?\n)*?\s+- run: node tools\/stamp-assets\.cjs \.\r?\n\s+- uses: actions\/configure-pages/,'deploy stamps after building the worker');
 assert.ok(!/\?v=/.test(html),'committed page keeps plain addresses');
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
test('existing saves keep their squads, and the transfer market offers real players only',()=>{const g=game();
 g("ST=freshState('Hull');ST.players=legacySquad('Hull',2);save();ST=null;load()");
 assert.equal(g("ST.players.some(p=>p.source==='academy')"),false,'a saved squad is not rebuilt on load');
 assert.equal(g("save=()=>true;ST=freshState('Hull');ensureMarket().list.every(e=>{const squad=clubSquad(e.team,e.division),p=squad.find(q=>q.id===e.id);return p&&!isTemporary(p)&&!leaveBlock(squad,p);})"),true,'academy players are never offered, nor players their club cannot spare');
 assert.ok(html.includes("player.source==='academy'?' (academy)'"),'academy shown on the squad screen');
 assert.ok(html.includes("player.source==='academy'?', academy player':''"),'and read out');
 assert.match(html,/<script src="fm-data\.js"><\/script>\n<script src="fm-squads\.js"><\/script>\n<script src="fm-era\.js"><\/script>/);
 // Emergency cover for bans and injuries is also a labelled academy player.
 assert.equal(g("(()=>{const p=makeSquad('Hull',2);p.filter(q=>q.role==='GK').forEach(q=>q.injuryMatches=3);disciplinaryCover(p,'Hull',2);const c=p.find(q=>q.disciplinaryCover);return c.source+' '+c.temporary+' '+c.role})()"),'academy true GK');
});

test('classic theme: status bar on career screens, plain labels, accessible highlights kept',()=>{const g=game();
 // No emoji in any label; the league table keeps a non-colour marker for your club.
 assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html.replace("${me ? ' ★' : ''}",'')),'no emoji in the interface');
 assert.ok(html.includes("${me ? ' ★' : ''}"));
 assert.match(html,/\.btn\.scan-hi,\.player-card\.scan-hi\{outline:4px solid var\(--accent\)!important/,'thick scan outline');
 assert.match(html,/\.btn\{padding:10px 14px;margin:5px 0;min-height:44px\}/,'44px targets');
 assert.deepEqual(JSON.parse(g("JSON.stringify(CAREER_SCREENS)")),['s-squad','s-prematch','s-table','s-hub','s-transfers','s-finances','s-contracts']);
 // The bar summarises the club; the hub office shows the next match and league position.
 assert.ok(html.includes('<div id="career-bar" hidden></div>'));
 assert.ok(html.includes("item('Balance',money(ST.balance),ST.balance<0?'bad':'')"));
 assert.ok(html.includes('aria-label="Next match"')&&html.includes('aria-label="Club status"'));
 assert.ok(html.includes('aria-label="Morale ${ST.morale} out of 20"'));
});

test('league zones follow division rules: no promotion from Division 1, no relegation from Division 4',()=>{const g=game();
 assert.deepEqual(JSON.parse(g("JSON.stringify([1,2,3,4].map(d=>[0,1,2,21,22,23].map(i=>tableZone(i,24,d))))")),[
  [null,null,null,null,'relegation','relegation'],
  ['promotion','promotion',null,null,'relegation','relegation'],
  ['promotion','promotion',null,null,'relegation','relegation'],
  ['promotion','promotion',null,null,null,null]]);
 // The table marks zones with an arrow and spoken text as well as colour; season end uses the same rule.
 assert.ok(html.includes('<span class="sr">, ${zone} place</span>'));
 // Season end moves exactly the clubs the zones mark.
 assert.equal(g(`const order={1:DIVS[1],2:DIVS[2],3:DIVS[3],4:DIVS[4]},next=promoteRelegate(DIVS,order);
  [1,2,3,4].every(d=>order[d].every((t,i)=>{const z=tableZone(i,order[d].length,d),now=divisionOf(next,t);return now===(z==='promotion'?d-1:z==='relegation'?d+1:d);}))`),true);
});

test('screens that reuse a layout show their own title and the original returns afterwards',()=>{const g=game();
 assert.equal(g(`const h={dataset:{},innerHTML:'Pre-Match',set textContent(v){this.innerHTML=v;}};const screens={'s-prematch':{classList:{add(){},remove(){}},querySelector:()=>h}};
  document.getElementById=id=>screens[id]||null;document.querySelectorAll=()=>[];window={scrollTo(){}};
  const seen=[];showScreen('s-prematch','Cup Competitions');seen.push(h.innerHTML);showScreen('s-prematch');seen.push(h.innerHTML);seen.join('|')`),'Cup Competitions|Pre-Match');
 assert.ok(html.includes("showScreen('s-prematch','Match Tactics')")&&html.includes("showScreen('s-squad','Formation')"));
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
 assert.ok(html.includes("if(started)return;started=true;\n    applySeasonEnd(plan,")&&html.includes(" ST.balance+=prize+bonus;\n ST.season++;"));
 assert.ok(html.includes("if(ST.balance<0){embargoScreen(contentEl,actEl);return;}"),'overdrawn clubs cannot sign players');
 assert.ok(html.includes("const b1 = over?btn('Register squad: release '"),'an oversized squad registers before playing');
});

test('FM15 computer clubs keep their own squads: a player taken from a club is gone from its line-ups and results',()=>{const g=game();
 assert.equal(g("ST=freshState('Exeter');Object.keys(ST.clubs).length===91&&!ST.clubs['Exeter']"),true);
 assert.equal(g(`const star=clubSquad('Coventry',1).find(p=>p.selected&&p.role!=='GK');const row=registerTake(ST.clubs,ST.divisions,'Coventry',star.id);
  row[1]===star.name&&!clubSquad('Coventry',1).some(p=>p.name===star.name)&&clubSquad('Coventry',1).length>=20&&validXI(clubSquad('Coventry',1))`),true);
 // A player you sell joins a club in your division that has room.
 assert.equal(g("const buyer=registerBuyer(ST.clubs,ST.divisions,3,'Exeter','A');ST.divisions[3].includes(buyer)&&buyer!=='Exeter'&&ST.clubs[buyer].length<MAX_SQUAD"),true);
 assert.ok(html.includes("const row=registerTake(ST.clubs,ST.divisions,e.team,e.id)"),'signing removes the player from his old club');
 assert.ok(html.includes("if(buyer)ST.clubs[buyer].push(packPlayer("),'a sold player joins his new club');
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
 // Cards and injuries from both halves reach the squad after a classic match.
 assert.ok(html.includes("applyResult(curMyS,curOppS,opp,ledger,prior.concat(events))"));
 assert.ok(html.includes("events=simulateHalf(opp,2,curMyS,curOppS,undefined,prior).events"));
});

test('FM16 the classic match faces the line-up and tactics the pre-match screen shows',()=>{const g=game();
 assert.ok(html.includes("const setup=opponentSetup(opp);\n return matchHalf({ours:{name:ST.teamName,players:selPlayers()},theirs:{name:opp.name,players:setup.players.filter(p=>p.selected),tactics:setup.tactics}"));
 // Their tactics change the match: an attacking opponent concedes and scores more than a defensive one.
 const r=JSON.parse(g(`const side=(name)=>({name,players:['GK','D','D','D','D','M','M','M','M','A','A'].map((role,i)=>({id:name+i,name:name+' '+i,role,skill:12,energy:18,selected:true}))});
  const total=style=>{let t=0;for(let s=0;s<800;s++){const h=matchHalf({ours:side('A'),theirs:{...side('B'),tactics:{style}},seed:s});t+=h.myG+h.oppG;}return t;};
  JSON.stringify({attacking:total('attacking'),defensive:total('defensive')})`));
 assert.ok(r.attacking>r.defensive*1.15,JSON.stringify(r));
});

// FM17 manager's information.
const playSeason=`save=()=>true;ST=freshState('Exeter');for(const p of trimPlan(ST.players,ST.division))ST.players.splice(ST.players.indexOf(p),1);
 let opp,guard=0;while((opp=nextMatch())&&guard++<90){autoPickXI(ST.players);if(!formationValid(ST.players,ST.formation))Object.keys(FORMATIONS).some(f=>pickFormation(ST.players,ST.formation=f));const m=simMatch(opp);applyResult(m.myG,m.oppG,opp,null,m.events);}`;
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
 for(const s of ["btn('Read club status'","btn('Fixtures and results'","btn('Latest scores'".replace("btn(","add("),"btn('Final league table'","aria-label=\"Opposition report\"","aria-label=\"Honours\""])assert.ok(html.includes(s),s);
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
 for(const s of ["<span class=\"lbl\">Wage with you</span>","<span class=\"lbl\">Weekly balance</span>","<span class=\"lbl\">Club</span>","'Not enough money: this deal costs '","add('Walk away'","'Read shortlist'"])assert.ok(html.includes(s),s);
 assert.ok(!/showOffer[\s\S]*?classList\.add\('disabled'\)[\s\S]*?function makeOffer/.test(html),'no bid button is hidden from the scan');
});
