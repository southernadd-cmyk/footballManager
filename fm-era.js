'use strict';
// Circa-1990 scenario. Original recovered database is preserved byte-for-byte in fm-data.js.
// Club membership: 1990/91 final tables (not the archive's mixed 1989/90 list).
// https://whywebother.com/seasons/1990-91/
// The historical names and ratings in the archive are provisional, not a verified census.
const DIVS = {
  1: ['Arsenal','Aston Villa','Chelsea','Coventry','Crystal Palace','Derby','Everton','Leeds','Liverpool','Luton','Man City','Man Utd','Norwich','Nottm Forest','QPR','Sheffield Utd','Southampton','Sunderland','Tottenham','Wimbledon'],
  2: ['Barnsley','Blackburn','Brighton','Bristol City','Bristol Rovers','Charlton','Hull','Ipswich','Leicester','Middlesbrough','Millwall','Newcastle','Notts County','Oldham','Oxford','Plymouth','Port Vale','Portsmouth','Sheffield Wed','Swindon','Watford','West Brom','West Ham','Wolves'],
  3: ['Birmingham','Bolton','Bournemouth','Bradford City','Brentford','Bury','Cambridge','Chester','Crewe','Exeter','Fulham','Grimsby','Huddersfield','Leyton Orient','Mansfield','Preston','Reading','Rotherham','Shrewsbury','Southend','Stoke','Swansea','Tranmere','Wigan'],
  4: ['Aldershot','Blackpool','Burnley','Cardiff','Carlisle','Chesterfield','Darlington','Doncaster','Gillingham','Halifax','Hartlepool','Hereford','Lincoln','Maidstone','Northampton','Peterborough','Rochdale','Scarborough','Scunthorpe','Stockport','Torquay','Walsall','Wrexham','York']
};
const ROLE_NAMES={GK:'Goalkeeper',D:'Defender',M:'Midfielder',A:'Attacker'};
const FORMATIONS={'4-4-2':{GK:1,D:4,M:4,A:2},'4-3-3':{GK:1,D:4,M:3,A:3},'5-3-2':{GK:1,D:5,M:3,A:2},'3-5-2':{GK:1,D:3,M:5,A:2},'4-5-1':{GK:1,D:4,M:5,A:1},'4-2-4':{GK:1,D:4,M:2,A:4}};
const XI_FORMATION=FORMATIONS['4-4-2'];
function formationCounts(name){return Object.hasOwn(FORMATIONS,name)?FORMATIONS[name]:XI_FORMATION;}
function eligiblePlayer(p){return p.energy>0&&!p.injured&&!(p.injuryMatches>0)&&!(p.suspension>0);}
function formationAvailable(players,name){return Object.entries(formationCounts(name)).every(([role,count])=>players.filter(p=>p.role===role&&eligiblePlayer(p)).length>=count);}
function formationValid(players,name){return validXI(players)&&Object.entries(formationCounts(name)).every(([role,count])=>players.filter(p=>p.selected&&p.role===role).length===count);}
function pickFormation(players,name){if(!formationAvailable(players,name))return false;players.forEach(p=>p.selected=false);for(const [role,count] of Object.entries(formationCounts(name)))players.filter(p=>p.role===role&&eligiblePlayer(p)).sort((a,b)=>b.skill*b.energy-a.skill*a.energy||b.skill-a.skill).slice(0,count).forEach(p=>p.selected=true);return formationValid(players,name);}
const SQUAD_TARGET={GK:2,D:6,M:6,A:6};
const MIN_KEEPERS=2, MAX_KEEPERS=3;
// Abstract match-week receipts (gate share and other income), game-balance estimates. Division 1 was raised
// from £85k in FM14 so a 24-man top-flight squad can roughly break even (see docs/FM14-SQUAD-MONEY.md).
const ERA_INCOME={1:100000,2:34000,3:12000,4:4200};
const ERA_RENT={1:5000,2:2000,3:750,4:300};
function marketValue(role,skill,division){return Math.max(1000,Math.round(VALUE_SCALE[role][division]*skill/20/100)*100);}
function weeklyWage(player,division){const r=WAGES_PER_WEEK[division];return Math.round((r.min+(r.max-r.min)*(Math.max(1,Math.min(20,player.skill))-1)/19)/10)*10;}
function clubFinance(players,division){const wages=players.reduce((s,p)=>s+weeklyWage(p,division),0),rent=ERA_RENT[division],income=ERA_INCOME[division];return {wages,rent,income,net:income-wages-rent};}

// FM14 squad and money rules. Provisional game-balance figures, documented in docs/FM14-SQUAD-MONEY.md.
const MAX_SQUAD=24,MIN_SQUAD_AFTER_SALE=16,PAYOFF_WEEKS=10,SALE_SHARE=.85;
const PRIZE_TOP={1:500000,2:200000,3:80000,4:30000}; // champions' prize, falling evenly to nothing for last place
function isTemporary(p){return !!(p.temporary||p.disciplinaryCover||p.source==='academy');}
// Releasing pays up the contract (ten weeks' wages); temporary academy players leave for free.
function releaseCost(p,division){return isTemporary(p)?0:weeklyWage(p,division)*PAYOFF_WEEKS;}
// Another club pays 85% of value. Temporary academy players have no transfer value.
function saleValue(p,division){return isTemporary(p)?0:Math.round((p.value||marketValue(p.role,p.skill,division))*SALE_SHARE/100)*100;}
function prizeMoney(position,total,division){return total>1?Math.round(PRIZE_TOP[division]*(total-position)/(total-1)/1000)*1000:0;}
function promotionBonus(newDivision){return PRIZE_TOP[newDivision]/2;}
// Why a player may not leave: the squad must keep 16 players, two keepers and enough players to fill a formation.
function leaveBlock(players,p){
 const rest=players.filter(q=>q!==p),count=r=>rest.filter(q=>q.role===r).length;
 if(rest.length<MIN_SQUAD_AFTER_SALE)return 'The squad cannot drop below '+MIN_SQUAD_AFTER_SALE+' players';
 if(p.role==='GK'&&count('GK')<MIN_KEEPERS)return 'You need at least two goalkeepers';
 if(!Object.values(FORMATIONS).some(f=>Object.entries(f).every(([r,n])=>count(r)>=n)))return 'No formation could be filled without him';
 return null;
}
function squadExcess(players){return {players:Math.max(0,players.length-MAX_SQUAD),keepers:Math.max(0,players.filter(p=>p.role==='GK').length-MAX_KEEPERS)};}
// Suggested order to leave: spare keepers when over the keeper limit, then temporary academy players, then the least skilled.
function leaveOrder(players,division){
 const extraKeepers=squadExcess(players).keepers>0;
 return players.filter(p=>!leaveBlock(players,p)).sort((a,b)=>(extraKeepers?Number(b.role==='GK')-Number(a.role==='GK'):0)||Number(isTemporary(b))-Number(isTemporary(a))||a.skill-b.skill||releaseCost(a,division)-releaseCost(b,division));
}
// Players the registration trim would release, in order, without changing the squad.
function trimPlan(players,division){
 const left=[...players],out=[];
 while(squadExcess(left).players||squadExcess(left).keepers){const p=leaveOrder(left,division)[0];if(!p)break;out.push(p);left.splice(left.indexOf(p),1);}
 return out;
}
// Emergency academy cover leaves once the regular squad can fill a formation again.
function coverNoLongerNeeded(players){
 const regulars=players.filter(p=>!p.disciplinaryCover);
 if(!Object.keys(FORMATIONS).some(f=>formationAvailable(regulars,f)))return [];
 return players.filter(p=>p.disciplinaryCover&&!p.selected);
}
// Opening 1990/91 squads (fm-squads.js): every reviewed real player, unchanged, plus temporary
// academy players only where a club needs them. Academy players are fictional and always labelled:
// source 'academy', temporary:true. They are generated from the data, so a later import that adds
// real players automatically leaves fewer of them in new careers. Existing saves keep their squads.
const SQUAD_CUTOFF='1990-08-25';
// Two keepers, enough of each role for every formation (4-2-4 included) plus one spare for an injury
// or ban, and at least 20 players in all.
const ACADEMY_COVER=Object.fromEntries(['GK','D','M','A'].map(r=>[r,Math.max(...Object.values(FORMATIONS).map(f=>f[r]))+1]));
const MIN_SQUAD=20;
const ACADEMY_SKILL={1:10,2:8,3:5,4:4};
const ACADEMY_FIRST=['Lee','Darren','Craig','Wayne','Jason','Gary','Paul','Mark','Stuart','Neil','Dean','Carl','Scott','Kevin','Martin','Andrew','Simon','Richard','Jamie','Steven','Matthew','Ian','Robert','Christopher','Daniel','Anthony','Michael','Shaun','Glen','Ross','Gavin','Barry','Colin','Stephen','Nicky','Adrian','Damian','Jonathan','Marcus','Tony','Philip','Alan','Graham','Russell','Kieran','Ryan','Liam','Danny','Jody','Trevor'];
const ACADEMY_LAST=['Hargreaves','Whitlock','Pennington','Ashworth','Brindley','Catterall','Dunmore','Fairclough','Gatenby','Holroyd','Ingleby','Kershaw','Lomax','Marland','Netherwood','Oddie','Pickering','Ramsbottom','Sowerby','Tattersall','Underwood','Varley','Wadsworth','Yeadon','Aspinall','Birtwistle','Coupland','Dewhurst','Eccleston','Fenwick','Greenhalgh','Haworth','Illingworth','Jowett','Kitchener','Lightfoot','Mottram','Nuttall','Ormerod','Pilling','Rawcliffe','Shuttleworth','Thistlethwaite','Uttley','Walmsley','Bramall','Clegg','Dransfield','Earnshaw','Foulds','Gledhill','Hepworth','Kenworthy','Lumb','Midgley','Normington','Oldroyd','Pashley','Riley','Stansfield','Thewlis','Wainwright','Battersby','Calvert','Driffield','Entwistle','Fawcett','Grimshaw','Horsfall','Jagger','Lister','Marsden','Pollard','Roebuck','Sugden','Townend','Whiteley','Ackroyd','Brearley','Crowther'];
const squadHash=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619)>>>0;return h;};
let realNames=null;
// A fictional academy player never shares a name with a researched player anywhere in the league,
// or with anyone already in the squad.
function academyPlayer(team,division,role,players,tag){
  realNames??=new Set(Object.values(typeof OPENING_SQUADS==='undefined'?{}:OPENING_SQUADS).flat().map(r=>r[1].toLowerCase()));
  const taken=new Set(players.map(p=>p.name.toLowerCase()));
  let n=0,name,h;
  do{h=squadHash(team+'|'+tag+'|'+n++);name=ACADEMY_FIRST[h%ACADEMY_FIRST.length]+' '+ACADEMY_LAST[(h>>>8)%ACADEMY_LAST.length];}while(realNames.has(name.toLowerCase())||taken.has(name.toLowerCase()));
  // Born between 26 August 1970 and 25 August 1974: aged 16 to 19 at the cut-off.
  const born=new Date(Date.UTC(1970,7,26)+((h>>>3)%1460)*86400000),age=1990-born.getUTCFullYear()-(born.toISOString().slice(5,10)>SQUAD_CUTOFF.slice(5)?1:0);
  const skill=Math.max(2,ACADEMY_SKILL[division]+(h>>>16)%3-1);
  return {id:team+':academy:'+tag,name,role,dateOfBirth:born.toISOString().slice(0,10),age,skill,energy:18,value:marketValue(role,skill,division),selected:false,injured:false,source:'academy',temporary:true};
}
function padAcademy(team,division,players){
  let n=0;const count=r=>players.filter(p=>p.role===r).length;
  for(const [role,need] of Object.entries(ACADEMY_COVER))while(count(role)<need)players.push(academyPlayer(team,division,role,players,role+(++n)));
  const order=['M','D','A','M','D','GK'];let i=0;
  while(players.length<MIN_SQUAD){const role=order[i++%order.length];players.push(academyPlayer(team,division,role,players,role+(++n)));}
  return players;
}
function makeSquad(team,division){
  const rows=typeof OPENING_SQUADS==='undefined'?null:OPENING_SQUADS[team];
  // Every club has a researched squad; the research tools load the older archive (research/legacy-squads.js).
  if(!rows){if(typeof legacySquad==='function')return legacySquad(team,division);const academy=padAcademy(team,division,[]);autoPickXI(academy);return academy;}
  const players=rows.map(([id,name,role,dateOfBirth,skill,secondary,rated])=>({id:'h:'+id,name,role,skill,energy:18,value:marketValue(role,skill,division),selected:false,injured:false,source:'historical',...(dateOfBirth?{dateOfBirth}:{}),...(secondary?{secondaryRoles:secondary.split('')}:{}),ratingSource:rated?'earlier game rating':'estimate'}));
  padAcademy(team,division,players);
  autoPickXI(players);
  return players;
}
function matchValue(p){return p.skill*(.5+p.energy/40);}
function autoPickXI(players){
  players.forEach(p=>p.selected=false);
  // Ranked by what each player brings to a match today (skill scaled by energy, as the match engines do).
  const fit=players.filter(eligiblePlayer).sort((a,b)=>(matchValue(b)-matchValue(a))||b.skill-a.skill);
  for(const [role,count] of Object.entries(XI_FORMATION))fit.filter(p=>p.role===role).slice(0,count).forEach(p=>p.selected=true);
  for(const p of fit)if(players.filter(q=>q.selected).length<11&&!p.selected&&p.role!=='GK')p.selected=true;
  return validXI(players);
}
function validXI(players){
  const xi=players.filter(p=>p.selected);
  return xi.length===11&&xi.every(eligiblePlayer)&&xi.filter(p=>p.role==='GK').length===1&&['D','M','A'].every(r=>xi.some(p=>p.role===r));
}
function strength(players,role){return players.filter(p=>p.selected&&p.role===role).reduce((s,p)=>s+p.skill*(0.5+p.energy/40),0);}
function leagueRows(teams){return teams.map(name=>({name,p:0,w:0,d:0,l:0,f:0,a:0,pts:0}));}
function fixtures(teams,legs=2){
  if(teams.length%2)throw Error('Even club count required');
  const ring=teams.slice(),rounds=[];
  for(let day=0;day<teams.length-1;day++){
    const pairs=[];
    for(let i=0;i<ring.length/2;i++){const pair=[ring[i],ring[ring.length-1-i]];if(legs!==1&&(i===0?day%2:i%2))pair.reverse();pairs.push(pair);}
    rounds.push(pairs);
    ring.splice(1,0,ring.pop());
  }
  return legs===1?rounds:rounds.concat(rounds.map(round=>round.map(([home,away])=>[away,home])));
}
function updateLeagueRow(row,gf,ga){row.p++;row.f+=gf;row.a+=ga;if(gf>ga){row.w++;row.pts+=3;}else if(gf===ga){row.d++;row.pts++;}else row.l++;}
function swapDivisionClub(divisions,team,from,to){
  if(from===to)return;
  const index=divisions[from].indexOf(team),other=divisions[to][divisions[to].length-1];
  if(index<0||!other)throw Error('Invalid division membership');
  divisions[from][index]=other;
  divisions[to][divisions[to].length-1]=team;
}

// FM21: help says what each choice does in plain words; the tactics screen adds its effect on the next match.
const TACTIC_OPTIONS={
 style:{label:'Playing style',help:'How many players commit forward.',choices:{balanced:['Balanced','No extra risk or protection'],attacking:['Attacking','More players go forward: more chances for both sides'],defensive:['Defensive','More players stay back: fewer chances for both sides']}},
 length:{label:'Passing length',help:'Build up through midfield, or play long balls to the forwards.',choices:{mixed:['Mixed','A bit of both: no adjustment'],short:['Short','Builds through midfield: helps if your midfield is stronger than theirs, hurts if weaker'],long:['Long','Plays over midfield: helps if their midfield is stronger, or your attack beats their defence']}},
 height:{label:'Passing height',help:'Passes along the ground, or crosses and balls in the air.',choices:{mixed:['Mixed','A bit of both: no adjustment'],ground:['Ground','Along the floor: helps if your midfield is stronger than theirs'],high:['High','In the air: helps if your attack is stronger than their defence']}},
 marking:{label:'Marking',help:'How your defenders track the opposition.',choices:{zonal:['Zonal','Defenders hold their areas: no extra tiredness'],man:['Man-to-man','Each defender follows a player: fewer chances against, more tiredness']}}
};
const DEFAULT_TACTICS={style:'balanced',length:'mixed',height:'mixed',marking:'zonal'};
function normalizeTactics(input){const out={...DEFAULT_TACTICS};for(const k of Object.keys(out))if(typeof input?.[k]==='string'&&Object.hasOwn(TACTIC_OPTIONS[k].choices,input[k]))out[k]=input[k];return out;}
function tacticalStrength(attack,midfield,defence,opp,input){
 const t=normalizeTactics(input);
 const ratio=(a,b)=>(a-b)/Math.max(1,a+b);
 let a=attack+midfield*.4,d=defence+midfield*.4;
 if(t.style==='attacking'){a*=1.18;d*=.85;}else if(t.style==='defensive'){a*=.85;d*=1.18;}
 if(t.length==='short')a*=1+.22*ratio(midfield,opp.midfield);
 else if(t.length==='long')a*=1+.22*ratio(opp.midfield,midfield)+.12*ratio(attack,opp.defence);
 if(t.height==='ground')a*=1+.14*ratio(midfield,opp.midfield);
 else if(t.height==='high')a*=1+.14*ratio(attack,opp.defence);
 if(t.marking==='man')d*=1.12;
 return {attack:a,defence:d,extraEnergy:t.marking==='man'?1:0};
}
function tacticalSummary(input){const t=normalizeTactics(input);return Object.keys(TACTIC_OPTIONS).map(k=>TACTIC_OPTIONS[k].choices[t[k]][0]).join(' · ');}
// FM13F: computer-managed clubs set up from their own squad and the fixture. A few clubs
// carry a playing identity widely reported for 1990-91; these are game profiles, not records.
const CLUB_STYLE_PROFILES={Wimbledon:{length:'long',height:'high',marking:'man'},Liverpool:{length:'short',height:'ground'},'Nottm Forest':{length:'short',height:'ground'}};
function squadLines(players){
 const best=(role,n)=>players.filter(p=>p.role===role&&eligiblePlayer(p)).map(p=>p.skill).sort((a,b)=>b-a).slice(0,n);
 const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
 const attack=avg(best('A',2)),midfield=avg(best('M',4)),defence=avg(best('D',4));
 return {attack,midfield,defence,level:(attack+midfield+defence)/3};
}
// context.opponent: the other side's squadLines level; context.home: whether this club is at home.
function clubSetup(name,players,context={}){
 const l=squadLines(players),profile=CLUB_STYLE_PROFILES[name]||{};
 // Forwards are usually rated about half a point above midfield, so measure from there.
 const lean=l.attack-l.midfield-0.5;
 const gap=Number.isFinite(context.opponent)?l.level-context.opponent:0;
 const style=gap<=-1.5?'defensive':gap>=1.5&&context.home?'attacking':'balanced';
 const tactics=normalizeTactics({style,length:profile.length||(lean>=0.8?'long':lean<=-0.8?'short':'mixed'),height:profile.height||(lean>=0.5?'high':lean<=-0.5?'ground':'mixed'),marking:profile.marking||(l.defence-l.midfield>=0.6?'man':'zonal')});
 // Most sides play 4-4-2; outmatched sides pack midfield or add a sweeper.
 let formation='4-4-2';
 if(style==='defensive')formation=l.defence>=l.midfield+0.5?'5-3-2':'4-5-1';
 if(!formationAvailable(players,formation))formation='4-4-2';
 return {formation,tactics};
}
function setupSummary(setup){return setup.formation+' · '+tacticalSummary(setup.tactics);}

const CUP_NAMES={fa:'FA Cup',league:'League Cup'};
function cupShuffle(items,rng=Math.random){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function cupRoundLabel(count){return count===2?'Final':count===4?'Semi-final':count===8?'Quarter-final':count===16?'Round of 16':count===32?'Round of 32':count===64?'Round of 64':'Preliminary round';}
function drawCup(teams,rng=Math.random){
 const shuffled=cupShuffle(teams,rng),target=2**Math.floor(Math.log2(teams.length)),ties=teams.length===target?teams.length/2:teams.length-target;
 return {label:cupRoundLabel(teams.length),pairs:Array.from({length:ties},(_,i)=>shuffled.slice(i*2,i*2+2)),byes:shuffled.slice(ties*2)};
}
function newCups(divisions,rng=Math.random){return Object.fromEntries(Object.keys(CUP_NAMES).map(k=>[k,{round:drawCup(Object.values(divisions).flat(),rng),history:[],winner:null}]));}
function advanceCup(cup,player,goals,against,rng=Math.random,divisions=DIVS){
 if(cup.winner||!cup.round)return null;
 const round=cup.round,playerPair=round.pairs.find(p=>p.includes(player));
 if(playerPair&&(!Number.isInteger(goals)||!Number.isInteger(against)||goals<0||against<0))throw Error('Cup result required');
 const results=round.pairs.map(([home,away])=>{
 const isPlayer=home===player||away===player;
 const simulated=isPlayer?null:computerResult(home,away,divisions,rng);
 const h=isPlayer?(home===player?goals:against):simulated.home,a=isPlayer?(home===player?against:goals):simulated.away;
 const winner=h>a?home:a>h?away:rng()<.5?home:away;
 return {home,away,h,a,winner,penalties:h===a};
 });
 const survivors=round.byes.concat(results.map(r=>r.winner));
 cup.history.push({label:round.label,results,byes:round.byes.slice()});
 if(survivors.length===1){cup.winner=survivors[0];cup.round=null;}else cup.round=drawCup(survivors,rng);
 return results.find(r=>r.home===player||r.away===player)||null;
}
function cupDates(length,key){const start=key==='league'?1:6;return Array.from({length:7},(_,i)=>Math.min(length,start+Math.floor(i*(length-start)/7)));}

 // Provisional gameplay sanctions, not a verified 1990-91 FA disciplinary tariff.
 function settleDiscipline(players,events=[]){
  for(const p of players){
   p.yellowCards=Number.isSafeInteger(p.yellowCards)&&p.yellowCards>=0?p.yellowCards:0;
   p.redCards=Number.isSafeInteger(p.redCards)&&p.redCards>=0?p.redCards:0;
   p.suspension=Math.max(0,(Number.isSafeInteger(p.suspension)?p.suspension:0)-1);
  }
  const seen=new Set();
  for(const e of events){
   if(e.side!=='my'||!['yellow_card','red_card'].includes(e.kind)||seen.has(e.id))continue;
   seen.add(e.id);
   const p=players.find(p=>p.id===e.actorId);if(!p)continue;
   if(e.kind==='yellow_card'){p.yellowCards++;if(p.yellowCards%5===0)p.suspension=Math.max(p.suspension,1);}
   else{p.redCards++;p.suspension=Math.max(p.suspension,e.outcome==='serious_foul_play'?3:1);}
  }
  players.forEach(p=>{if(p.suspension>0)p.selected=false;});
 }
 // Emergency academy cover prevents a ban from making the career impossible.
 function disciplinaryCover(players,team,division){
  if(Object.keys(FORMATIONS).some(f=>Object.entries(formationCounts(f)).every(([role,count])=>players.filter(p=>p.role===role&&!(p.suspension>0)&&!(p.injuryMatches>0)).length>=count)))return 0;
  let added=0;
  for(const [role,count] of Object.entries(XI_FORMATION)){
   while(players.filter(p=>p.role===role&&!(p.suspension>0)&&!(p.injuryMatches>0)).length<count){
    let i=1;while(players.some(p=>p.id===team+':academy:cover'+i))i++;
    players.push({...academyPlayer(team,division,role,players,'cover'+i),disciplinaryCover:true});added++;
   }
  }
  return added;
 }

 // Recovery measured in completed competitive fixtures; provisional gameplay durations.
 function settleInjuries(players,events=[]){
  for(const p of players){
   p.injuryMatches=Math.max(0,(Number.isSafeInteger(p.injuryMatches)?p.injuryMatches:0)-1);
   p.injured=p.energy<=0||p.injuryMatches>0;
  }
  for(const e of events){
   if(e.side!=='my'||e.kind!=='injury')continue;
   const p=players.find(p=>p.id===e.actorId);if(!p)continue;
   const duration=e.outcome==='forced'?4:e.outcome==='minor'?2:0;
   p.injuryMatches=Math.max(p.injuryMatches,duration);
   if(duration)p.injured=true;
  }
  players.forEach(p=>{if(p.injured)p.selected=false;});
 }

// FM20 fitness (energy 0–20). Workload is 1 per half played, 1.25 with man-to-man marking, so a
// full match costs 5 energy (about 6 marking man-to-man). A league week then recovers 2 plus a quarter
// of what is missing; a congested cup week 1 plus a tenth; a player who did not play gets 2 more.
// So an ever-present settles at 15 in league weeks, lower around cup ties, and 11 marking man-to-man;
// a week's rest brings him back to 19 or 20: rotation pays. Provisional game-balance figures,
// docs/FM20-FATIGUE-MORALE.md.
const TIRED_ENERGY=13;
// Computer clubs rotate sensibly, so the eleven you face carries the energy of a rotated squad.
const OPPONENT_ENERGY=15;
function recoverFitness(player,workload,congested=false){
 const start=Math.max(0,Math.min(20,Number.isFinite(player.energy)?player.energy:0));
 const load=Math.max(0,Number.isFinite(workload)?workload:0);
 const after=Math.max(0,start-load*2.5),gap=20-after;
 const recovery=congested?1+gap*.1:2+gap*.25,bonus=load===0?2:0;
 return Math.min(20,Math.max(0,Math.round(after+recovery+bonus)));
}
function isTired(p){return Number.isFinite(p.energy)&&p.energy<=TIRED_ENERGY;}

// FM20 morale (1–20). A result counts for more against the odds, judged on the two elevens'
// skill and energy. Rises shrink near 20 and falls near 1, and morale drifts 15% of the way back
// to 10 after every match, so even an unbeaten run levels off near 16 and a losing one near 5.
// Provisional game-balance figures.
const MORALE_SWING={W:{favourites:2,even:3,underdogs:4},D:{favourites:-1,even:0,underdogs:1},L:{favourites:-3,even:-2,underdogs:-1}};
function teamRating(players){const xi=players.filter(p=>p.selected);return xi.reduce((s,p)=>s+p.skill*(.5+(Number.isFinite(p.energy)?p.energy:18)/40),0)/Math.max(1,xi.length);}
function matchOdds(ours,theirs){const r=teamRating(ours)/Math.max(.1,teamRating(theirs));return r>=1.1?'favourites':r<=1/1.1?'underdogs':'even';}
function moraleAfter(morale,result,odds){
 const m=Math.max(1,Math.min(20,Number.isFinite(morale)?morale:10)),swing=MORALE_SWING[result][odds];
 const room=swing>0?Math.min(1,(20-m)/8):Math.min(1,(m-1)/8);
 return Math.max(1,Math.min(20,Math.round(m+swing*room+(10-m)*.15)));
}
function moraleLevel(m){return m>=14?'High':m>=7?'Steady':'Low';}
const ODDS_LABEL={favourites:'Favourites',even:'Evenly matched',underdogs:'Underdogs'};
const ODDS_NOTE={favourites:'A win lifts morale a little; a defeat hurts.',even:'A win lifts morale; a defeat lowers it.',underdogs:'A win lifts morale a lot; a defeat costs little.'};

// Lightweight background result simulation. Keep the career's actual match engine
// for the managed club; do not run 45 full spatial matches per league round.
function computerProfile(team,divisions=DIVS){
 const division=Number(Object.keys(divisions).find(d=>divisions[d].includes(team)))||4;
 const squad=clubSquadFor(team,division);
 pickFormation(squad,'4-4-2');
 const average=role=>{const p=squad.filter(q=>q.selected&&q.role===role);return p.reduce((sum,q)=>sum+q.skill*(.5+q.energy/40),0)/Math.max(1,p.length);};
 return {attack:.65*average('A')+.35*average('M'),defence:.65*average('D')+.35*average('GK')};
}
function computerExpectedGoals(home,away){
 const clamp=x=>Math.max(.15,Math.min(4.5,x));
 return {home:clamp(1.62*Math.exp((home.attack-away.defence)/10)),away:clamp(0.94*Math.exp((away.attack-home.defence)/10))};
}
function poissonGoals(lambda,rng=Math.random){
 const limit=Math.exp(-lambda);let product=1,k=0;
 do{product*=Math.max(0,Math.min(1,rng()));k++;}while(product>limit&&k<16);
 return k-1;
}
// Shared scoring component allows correlated scores and more draws without
// changing the expected total. Keep independent components non-negative.
function computerScore(xg,rng=Math.random){
 const shared=Math.min(.25,xg.home*.3,xg.away*.3);
 const common=poissonGoals(shared,rng);
 return {home:common+poissonGoals(xg.home-shared,rng),away:common+poissonGoals(xg.away-shared,rng)};
}
function computerResult(home,away,divisions=DIVS,rng=Math.random){
 return computerScore(computerExpectedGoals(computerProfile(home,divisions),computerProfile(away,divisions)),rng);
}

// ── FM15 living league ──────────────────────────────────────────────────────
// Every club keeps its own squad in the save, so transfers move players and squads change between seasons.
// Compact rows: [id, name, role, dateOfBirth, skill, flags, secondaryRoles]; flags 'a' temporary academy, 'y' youth graduate.
// Provisional game-balance rules, documented in docs/FM15-LIVING-LEAGUE.md.
function packPlayer(p){return [p.id,p.name,p.role,p.dateOfBirth||'',p.skill,(p.temporary||p.source==='academy'?'a':'')+(p.source==='youth'?'y':''),(p.secondaryRoles||[]).join('')];}
function unpackSquad(rows,division){
 const players=rows.map(([id,name,role,dob,skill,flags,sec])=>({id,name,role,skill,energy:18,value:marketValue(role,skill,division),selected:false,injured:false,
  source:flags.includes('a')?'academy':flags.includes('y')?'youth':'historical',...(flags.includes('a')?{temporary:true}:{}),...(dob?{dateOfBirth:dob}:{}),...(sec?{secondaryRoles:sec.split('')}:{})}));
 autoPickXI(players);return players;
}
function newLeagueRegister(divisions,managed){const reg={};for(const [d,teams] of Object.entries(divisions))for(const t of teams)if(t!==managed)reg[t]=makeSquad(t,+d).map(packPlayer);return reg;}
// The career points this at its register; research tools and tests fall back to the opening squads.
let squadSource=null;
function useSquadSource(fn){squadSource=fn||null;}
function clubSquadFor(team,division){return squadSource?squadSource(team,division):makeSquad(team,division);}
function divisionOf(divisions,team){return Number(Object.keys(divisions).find(d=>divisions[d].includes(team)))||null;}
// Take a player out of a computer club, keeping its academy cover; returns the player or null.
function registerTake(reg,divisions,team,id){
 const rows=reg[team];if(!rows)return null;const i=rows.findIndex(r=>r[0]===id);if(i<0)return null;
 const [row]=rows.splice(i,1),division=divisionOf(divisions,team)||4,players=unpackSquad(rows,division);
 padAcademy(team,division,players);reg[team]=players.map(packPlayer);return row;
}
// A player you sell joins the club in your division with room and the fewest players in his position.
function registerBuyer(reg,divisions,division,managed,role){
 return divisions[division].filter(t=>t!==managed&&reg[t]&&reg[t].length<MAX_SQUAD).sort((a,b)=>reg[a].filter(r=>r[2]===role).length-reg[b].filter(r=>r[2]===role).length||reg[a].length-reg[b].length||(a<b?-1:1))[0]||null;
}

// Ages are taken on each season's registration cut-off, 25 August.
function seasonCutoff(season){return (1989+season)+SQUAD_CUTOFF.slice(4);}
function ageOn(dob,date){if(!dob)return null;let a=+date.slice(0,4)-+dob.slice(0,4);if(dob.slice(5)>date.slice(5))a--;return a;}
const unit=t=>(squadHash(t)%10000)/10000;
// Young players improve, peak years hold, and players decline from 30. Deterministic per player and season.
function developedSkill(p,age,season){
 const r=unit(p.id+'|dev|'+season);let d=0;
 if(age<=20)d=r<.4?1:r<.55?2:0;else if(age<=23)d=r<.35?1:r>.92?-1:0;else if(age<=29)d=r<.1?1:r>.85?-1:0;else if(age<=32)d=r<.55?-1:r>.95?-2:0;else d=r<.5?-1:-2;
 return Math.max(1,Math.min(20,p.skill+d));
}
// Retirement from 33, certain at 37. Temporary academy players never retire.
function retires(p,age,season){if(p.temporary||p.source==='academy'||age===null||age<33)return false;if(age>=37)return true;return unit(p.id+'|retire|'+season)<[.15,.3,.5,.7][age-33];}
// Youth graduates: aged 16 or 17 at the new cut-off, permanent members of the squad.
function youthPlayer(team,division,role,players,season,n){
 const base=academyPlayer(team,division,role,players,'y'+season+'-'+n),cut=seasonCutoff(season),h=squadHash(team+'|youth|'+season+'|'+n);
 const born=new Date(Date.UTC(+cut.slice(0,4)-18,7,26)+(h%730)*86400000).toISOString().slice(0,10);
 const skill=Math.max(2,ACADEMY_SKILL[division]+h%3);
 return {...base,id:team+':youth:'+season+':'+n,dateOfBirth:born,age:ageOn(born,cut),skill,value:marketValue(role,skill,division),source:'youth',temporary:undefined};
}
// One club's summer: everyone ages a year, develops or declines, some retire, two youths join.
// `season` is the season about to start. Returns who retired and who joined.
function ageSquad(team,division,players,season){
 const cut=seasonCutoff(season),retired=[],joined=[];
 for(const p of [...players]){
  const age=ageOn(p.dateOfBirth,cut);
  if(retires(p,age,season)){players.splice(players.indexOf(p),1);retired.push(p);continue;}
  if(age!==null){p.skill=developedSkill(p,age,season);p.age=age;}
  p.value=marketValue(p.role,p.skill,division);
 }
 const need=['GK','D','M','A'].sort((a,b)=>players.filter(p=>p.role===a).length/SQUAD_TARGET[a]-players.filter(p=>p.role===b).length/SQUAD_TARGET[b]);
 for(let n=0;n<2;n++){const y=youthPlayer(team,division,need[n],players,season,n+1);delete y.temporary;players.push(y);joined.push(y);}
 return {retired,joined};
}
// Seeded random numbers, so a season-end preview and the applied season agree.
function seededRng(seed){let a=squadHash(String(seed));return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
// A whole computer-only division season, for the divisions the manager is not in.
function simulateDivision(teams,divisions,seed){
 const rows=new Map(leagueRows(teams).map(r=>[r.name,r])),rng=seededRng(seed),profiles=new Map(teams.map(t=>[t,computerProfile(t,divisions)]));
 for(const round of fixtures(teams,2))for(const [home,away] of round){const g=computerScore(computerExpectedGoals(profiles.get(home),profiles.get(away)),rng);updateLeagueRow(rows.get(home),g.home,g.away);updateLeagueRow(rows.get(away),g.away,g.home);}
 return [...rows.values()];
}
// Two up and two down between every pair of divisions; each division's list is kept alphabetical.
function promoteRelegate(divisions,order){
 const next=Object.fromEntries(Object.entries(divisions).map(([d,t])=>[d,[...t]]));
 for(const d of [1,2,3]){const down=order[d].slice(-2),up=order[d+1].slice(0,2);next[d]=next[d].filter(t=>!down.includes(t)).concat(up);next[d+1]=next[d+1].filter(t=>!up.includes(t)).concat(down);}
 for(const d of Object.keys(next))next[d].sort((a,b)=>a<b?-1:a>b?1:0);
 return next;
}

// ── FM17 manager's information ──────────────────────────────────────────────
// Results, other scores, form and scorers. Kept compact: the season's records clear at season end.
const FORM_LENGTH=5,SCORER_WEIGHT={A:6,M:2.5,D:.7,GK:0};
// Who scored a computer club's goal: forwards most often, better players more often. Provisional.
function pickScorer(players,rng=Math.random){
 const pool=players.filter(p=>p.selected&&SCORER_WEIGHT[p.role]>0),list=pool.length?pool:players.filter(p=>p.role!=='GK');
 if(!list.length)return null;
 const weight=p=>SCORER_WEIGHT[p.role]*Math.max(1,p.skill);let r=rng()*list.reduce((s,p)=>s+weight(p),0);
 for(const p of list){r-=weight(p);if(r<=0)return p;}
 return list.at(-1);
}
function addGoals(scorers,team,names){for(const name of names){const club=scorers[team]??={};club[name]=(club[name]||0)+1;}}
function topScorers(scorers={},limit=10){
 return Object.entries(scorers).flatMap(([team,list])=>Object.entries(list).map(([name,goals])=>({name,team,goals})))
  .sort((a,b)=>b.goals-a.goals||(a.name<b.name?-1:a.name>b.name?1:0)).slice(0,limit);
}
function addForm(form,team,gf,ga){form[team]=((form[team]||'')+(gf>ga?'W':gf===ga?'D':'L')).slice(-FORM_LENGTH);}
function formWords(form=''){return form?form.split('').map(c=>({W:'won',D:'drawn',L:'lost'})[c]).join(', '):'no league matches yet';}
// A scorer list read aloud or shown: "Gall 2, Hathaway".
function scorerText(names=[]){
 const counts=new Map();for(const n of names)counts.set(n,(counts.get(n)||0)+1);
 return [...counts].map(([n,c])=>c>1?n+' '+c:n).join(', ');
}

// ── FM18 transfer market ────────────────────────────────────────────────────
// A fixed shortlist each match week from your division and the ones either side, priced by the selling
// club, which can accept, counter or refuse. Provisional game-balance figures, docs/FM18-TRANSFER-MARKET.md.
const SHORTLIST_SIZE=6,STARTER_PREMIUM=1.25,BID_SHARES=[1,.85,.7];
function shortlistKey(season,matchDay){return season+':'+matchDay;}
function askingPrice(p,sellerDivision){return Math.max(1000,Math.round(marketValue(p.role,p.skill,sellerDivision)*(p.selected?STARTER_PREMIUM:1)/500)*500);}
// Players worth a look: near your eleven's level, never temporary, and only those their club can spare.
function marketShortlist({team,division,divisions,players,season,matchDay,squadOf}){
 const rng=seededRng('market|'+team+'|'+shortlistKey(season,matchDay)),taken=new Set(players.map(p=>p.name.toLowerCase()));
 const xi=players.filter(p=>p.selected),level=xi.length?xi.reduce((s,p)=>s+p.skill,0)/xi.length:10;
 const pool=[division-1,division,division+1].filter(d=>divisions[d]).flatMap(d=>divisions[d].filter(t=>t!==team).flatMap(t=>{
  const squad=squadOf(t,d);return squad.filter(p=>!isTemporary(p)&&!taken.has(p.name.toLowerCase())&&!leaveBlock(squad,p)).map(p=>({p,team:t,division:d}));}));
 const near=(c,w)=>c.p.skill>=level-w&&c.p.skill<=level+w+2,chosen=[];
 const take=list=>{const left=list.filter(c=>!chosen.includes(c));if(left.length)chosen.push(left[Math.floor(rng()*left.length)]);};
 // One of each position first, then the best of the rest, widening the search when a position is thin.
 for(const role of ['GK','D','M','A']){const r=pool.filter(c=>c.p.role===role);take(r.filter(c=>near(c,2)).length?r.filter(c=>near(c,2)):r.filter(c=>near(c,5)).length?r.filter(c=>near(c,5)):r);}
 while(chosen.length<SHORTLIST_SIZE&&chosen.length<pool.length){const w=pool.filter(c=>near(c,2));take(w.filter(c=>!chosen.includes(c)).length?w:pool);}
 return chosen.map(({p,team:club,division:d})=>({id:p.id,name:p.name,role:p.role,skill:p.skill,...(p.dateOfBirth?{dateOfBirth:p.dateOfBirth}:{}),secondaryRoles:p.secondaryRoles||[],
  team:club,division:d,starter:!!p.selected,asking:askingPrice(p,d)}));
}
// Transfer brief is read-only advisory context for the existing weekly list. Ask-price (or
// current counter-offer), any registration release, and projected weekly net must all fit.
function transferReleaseCandidate(players,division,role){
 const arrival={role,id:'arrival'},squad=[...players,arrival];
 return leaveOrder(squad,division).filter(p=>p!==arrival).sort((a,b)=>Number(a.selected)-Number(b.selected))[0]||null;
}
function transferBrief({players,division,balance,formation,market}){
 const needs=formationCounts(formation);
 const available=(squad,r)=>squad.filter(p=>p.role===r&&eligiblePlayer(p));
 const level=(squad,r)=>available(squad,r).map(p=>p.skill).sort((a,b)=>b-a).slice(0,needs[r]).reduce((a,b)=>a+b,0);
 const suggestions=[];
 for(const entry of market.list){
  const role=entry.role,talk=market.talks?.[entry.id];if(!needs[role]||talk?.status==='refused')continue;
  const fee=talk?.status==='countered'?talk.price:entry.asking;
  if(!Number.isFinite(fee)||fee<0)continue;
  const full=players.length>=MAX_SQUAD,leaving=full?transferReleaseCandidate(players,division,role):null;
  if(full&&!leaving)continue;
  const payoff=leaving?releaseCost(leaving,division):0,cost=fee+payoff;
  const next=[...players.filter(p=>p!==leaving),{...entry,energy:18,injured:false,injuryMatches:0,suspension:0}];
  const excess=squadExcess(next),net=clubFinance(next,division).net;
  if(balance<cost||net<0||excess.players||excess.keepers)continue;
  // A proposed release must not worsen an existing starter shortage or create a new one.
  if(Object.keys(needs).some(r=>available(next,r).length<Math.min(needs[r],available(players,r).length)))continue;
  const before=available(players,role).length,after=available(next,role).length,required=needs[role];
  const shortage=before<required?(after-before):0;
  const cover=before===required?(after-before):0;
  const gain=level(next,role)-level(players,role);
  if(shortage<=0&&cover<=0&&gain<=0)continue;
  suggestions.push({entry,fee,payoff,cost,wage:weeklyWage(entry,division),net,leaving,before,required,shortage,cover,gain});
 }
 return suggestions.sort((a,b)=>b.shortage-a.shortage||b.cover-a.cover||b.gain-a.gain||a.cost-b.cost).slice(0,3);
}
// The selling club's answer. Deterministic for a given week, player and offer, so asking again changes nothing.
function sellerResponse(entry,offer,key){
 if(offer>=entry.asking)return {answer:'accept'};
 const share=offer/entry.asking;
 if(share<.7)return {answer:'refuse'};
 const r=seededRng('bid|'+key+'|'+entry.id+'|'+offer)(),accept=(share-.7)/.3*(entry.starter?.3:.55);
 if(r<accept)return {answer:'accept'};
 if(r<accept+.5)return {answer:'counter',price:Math.round((offer+entry.asking)/2/500)*500};
 return {answer:'refuse'};
}
