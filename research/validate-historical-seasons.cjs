'use strict';
// Offline integration exercise: no production roster, browser or save is modified.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {buildHistoricalCareers}=require('./build-historical-careers.cjs');
const {loadInputs}=require('./preview-roster-integration.cjs');
const ROOT=path.join(__dirname,'..');
const clone=x=>JSON.parse(JSON.stringify(x));
function validateHistoricalSeasons(seed=199091){
 const {research,game}=loadInputs(),candidate=buildHistoricalCareers(research,game);
 const memory=new Map(),ctx=vm.createContext({assert,HISTORICAL:clone(candidate.squads),SEED:seed,
  setTimeout:()=>1,clearTimeout(){},document:{addEventListener(){},getElementById(){return null}},
  localStorage:{setItem:(k,v)=>memory.set(k,v),getItem:k=>memory.get(k)??null}});
 for(const file of ['fm-data.js','fm-era.js','fm-match.js'])vm.runInContext(fs.readFileSync(path.join(ROOT,file),'utf8'),ctx,{filename:file});
 const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 assert.equal(scripts.length,1,'Expected one inline career controller');
 const controller=scripts[0][1];
 assert.match(controller,/showStart\(\);\s*$/);
 vm.runInContext(controller.replace(/showStart\(\);\s*$/,''),ctx,{filename:'index.html'});
 const results=vm.runInContext(`
  (() => {
   const original=makeSquad,originalProfile=computerProfile;
   const legacy=JSON.stringify(original(DIVS[1][0],1));
   const byTeam=new Map(HISTORICAL.map(s=>[s.team,s])),profiles=new Map();
   Math.random=matchRng(SEED);
   makeSquad=(team,division)=>{
    const squad=byTeam.get(team);
    assert.ok(squad,'Unexpected club '+team);
    assert.equal(squad.division,division);
    return JSON.parse(JSON.stringify(squad.players));
   };
   // Background fixtures use the production profile algorithm with immutable opening
   // data; cache only these identical profiles, not managed squads or results.
   computerProfile=(team,divisions=DIVS)=>{
    if(!profiles.has(team))profiles.set(team,originalProfile(team,divisions));
    return profiles.get(team);
   };
   const report=[];
   try {
    for(const squad of HISTORICAL){
     ST=freshState(squad.team);
     const label=squad.team,originalIDs=ST.players.map(p=>p.id);
     assert.equal(ST.players.length,squad.players.length,label);
     assert.ok(ST.players.every(p=>p.source==='historical research candidate'),label);
     assert.ok(formationValid(ST.players,ST.formation),label+' opening XI');
     let fixtures=0,cupMatches=0,substitutions=0,restoreChecks=0,stressEvents=0;
     const expected=seasonLength(),seen=new Set();
     let opponent;
     while((opponent=nextMatch())){
      assert.ok(++fixtures<=expected+14,label+' fixture loop');
      ST.tactics=normalizeTactics({marking:fixtures%2?'man':'zonal'});
      restExhaustedSquad();
      const choices=Object.keys(FORMATIONS).filter(f=>formationAvailable(ST.players,f));
      assert.ok(choices.length,label+' no available XI');
      ST.formation=choices[(fixtures-1)%choices.length];
      assert.ok(pickFormation(ST.players,ST.formation),label+' selection');
      const opposition=opponentSetup(opponent);
      assert.ok(formationValid(opposition.players,opposition.formation),label+' opponent XI');
      const ledger=new Map(),first=simulateHalf(opponent,1);
      recordHalf(ledger,ST.players,ST.tactics);
      const removed=new Set();
      const outgoing=ST.players.find(p=>p.selected&&p.role!=='GK'&&ST.players.some(q=>q.role===p.role&&!q.selected&&eligiblePlayer(q)));
      if(outgoing){
       const incoming=ST.players.find(q=>q.role===outgoing.role&&!q.selected&&eligiblePlayer(q));
       assert.ok(substitutePlayer(ST.players,outgoing.id,incoming.id,0,removed),label+' substitution');
       substitutions++;
      }
      assert.ok(formationValid(ST.players,ST.formation),label+' halftime XI');
      const second=simulateHalf(opponent,2,first.myG,first.oppG);
      recordHalf(ledger,ST.players,ST.tactics);
      const events=first.events.concat(second.events);
      // Deliberate forced absence of the starting goalkeeper plus subsequent bans:
      // tests real recovery and cover paths, not a claim about match-engine events.
      if(fixtures===1||fixtures===10){
       const actor=ST.players.find(p=>p.selected&&p.role==='GK');
       events.push({id:'stress-'+fixtures,side:'my',actorId:actor.id,kind:fixtures===1?'injury':'red_card',outcome:fixtures===1?'forced':'serious_foul_play'});
       stressEvents++;
      }
      const matchDay=ST.matchDay;
      const goals=events.filter(e=>e.kind==='goal');
      assert.equal(goals.filter(e=>e.side==='my').length,second.myG,label+' goals');
      assert.equal(goals.filter(e=>e.side==='opp').length,second.oppG,label+' conceded');
      applyResult(second.myG,second.oppG,opponent,ledger,events);
      if(opponent.competition){cupMatches++;assert.equal(ST.matchDay,matchDay);}
      else {
       assert.equal(ST.matchDay,matchDay+1,label+' matchday');
       const key=opponent.name+':'+opponent.home;
       assert.ok(!seen.has(key),label+' repeated fixture');seen.add(key);
      }
      assert.ok(Number.isFinite(ST.balance),label+' finances');
      assert.ok(ST.players.every(p=>Number.isFinite(p.energy)&&p.energy>=0&&p.energy<=20),label+' fitness');
      assert.equal(new Set(ST.players.map(p=>p.id)).size,ST.players.length,label+' duplicate IDs');
      if(fixtures===1||fixtures%12===0){
       assert.ok(save(),label+' save');
       const before=JSON.stringify(ST.players.map(p=>[p.id,p.name,p.source,p.energy,p.injuryMatches,p.suspension]));
       const balance=ST.balance,day=ST.matchDay;
       ST=null;assert.ok(load(),label+' reload');
       assert.equal(JSON.stringify(ST.players.map(p=>[p.id,p.name,p.source,p.energy,p.injuryMatches,p.suspension])),before,label+' save identity');
       assert.equal(ST.balance,balance);assert.equal(ST.matchDay,day);restoreChecks++;
      }
     }
     assert.equal(ST.matchDay,expected,label+' season length');
     assert.equal(seen.size,expected,label+' all league fixtures');
     for(const row of ST.leagueTable){
      assert.equal(row.p,expected,label+' table fixtures');
      assert.equal(row.w+row.d+row.l,row.p,label+' table WDL');
      assert.equal(row.pts,row.w*3+row.d,label+' points');
     }
     assert.equal(ST.leagueTable.reduce((s,r)=>s+r.f,0),ST.leagueTable.reduce((s,r)=>s+r.a,0),label+' goal conservation');
     for(const cup of Object.values(ST.cups)){
      assert.ok(cup.winner&&!cup.round,label+' unfinished cup');
      assert.equal(cup.history.reduce((s,r)=>s+r.results.length,0),91,label+' cup bracket');
     }
     assert.ok(originalIDs.every(id=>ST.players.some(p=>p.id===id)),label+' historical identity lost');
     const cover=ST.players.filter(p=>!originalIDs.includes(p.id));
     assert.ok(cover.every(p=>p.source==='fictional reserve'&&p.disciplinaryCover),label+' unlabelled cover');
     if(squad.keeperCount===1)assert.ok(cover.some(p=>p.role==='GK'),label+' missing emergency keeper');
     report.push({club:label,division:squad.division,openingPlayers:originalIDs.length,openingKeepers:squad.keeperCount,leagueMatches:expected,cupMatches,substitutions,restoreChecks,stressEvents,emergencyCover:cover.length});
    }
   } finally {makeSquad=original;computerProfile=originalProfile;}
   assert.equal(JSON.stringify(makeSquad(DIVS[1][0],1)),legacy,'Legacy roster changed');
   return report;
  })()
 `,ctx,{filename:'isolated-historical-season-validation',timeout:120000});
 const clubs=clone(results),sum=k=>clubs.reduce((s,c)=>s+c[k],0);
 return {status:'offline-validation-only',seed,clubs,summary:{clubs:clubs.length,openingPlayers:sum('openingPlayers'),leagueMatches:sum('leagueMatches'),cupMatches:sum('cupMatches'),substitutions:sum('substitutions'),restoreChecks:sum('restoreChecks'),stressEvents:sum('stressEvents'),emergencyCover:sum('emergencyCover'),clubsNeedingEmergencyCover:clubs.filter(c=>c.emergencyCover>0).length,withheld:candidate.withheld.length,missingBackup:candidate.summary.missingBackup,activationAllowed:false,releaseBlockers:['opening-day-registration-not-certified','source-reuse-permission-unconfirmed',...(candidate.withheld.length?['flagged-candidates-unresolved']:[]),...(candidate.summary.missingBackup.length?['missing-backup-keepers']:[])]}};
}
if(require.main===module){
 if(process.argv.includes('--release')){console.error('Historical activation is blocked; see FM12K.');process.exitCode=1;}
 else {
  const result=validateHistoricalSeasons();
  console.log(JSON.stringify(process.argv.includes('--json')?result:result.summary,null,2));
 }
}
module.exports={validateHistoricalSeasons};
