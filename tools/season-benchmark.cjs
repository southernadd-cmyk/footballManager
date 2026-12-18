'use strict';
// Deterministic diagnostic, not a claim of historical calibration.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({SEED:process.argv[2]||20261216});
for(const f of ['fm-data.js','fm-squads.js','fm-era.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const report=vm.runInContext(`(()=>{
 let seed=Number(SEED)>>>0;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const reports=[];
 for(const [division,clubs] of Object.entries(DIVS)){
  const profiles=new Map(clubs.map(t=>[t,computerProfile(t)]));
  let games=0,goals=0,homeGoals=0,awayGoals=0,homeWins=0,awayWins=0,draws=0,goalless=0,highScoring=0,upsets=0,mismatches=0;
  const champions={},championPoints=[],lastPoints=[];
  for(let season=0;season<40;season++){
   const rows=new Map(leagueRows(clubs).map(r=>[r.name,r]));
   for(const round of fixtures(clubs))for(const [home,away] of round){
    const x=computerExpectedGoals(profiles.get(home),profiles.get(away));
    const {home:h,away:a}=computerScore(x,rng);
    updateLeagueRow(rows.get(home),h,a);updateLeagueRow(rows.get(away),a,h);
    games++;goals+=h+a;homeGoals+=h;awayGoals+=a;
    if(h>a)homeWins++;else if(a>h)awayWins++;else draws++;
    if(!h&&!a)goalless++;if(h+a>=6)highScoring++;
    if(Math.abs(x.home-x.away)>=.8){mismatches++;if((x.home>x.away&&a>h)||(x.away>x.home&&h>a))upsets++;}
   }
   const ordered=[...rows.values()].sort((a,b)=>b.pts-a.pts||(b.f-b.a)-(a.f-a.a)||b.f-a.f||a.name.localeCompare(b.name));
   if(ordered.some(r=>r.p!==2*(clubs.length-1)))throw Error('Incomplete season');
   if(ordered.reduce((s,r)=>s+r.f-r.a,0)!==0)throw Error('Goals not conserved');
   champions[ordered[0].name]=(champions[ordered[0].name]||0)+1;
   championPoints.push(ordered[0].pts);lastPoints.push(ordered.at(-1).pts);
  }
  reports.push({division:Number(division),seasons:40,games,goalsPerMatch:goals/games,homeGoals:homeGoals/games,awayGoals:awayGoals/games,homeWinRate:homeWins/games,awayWinRate:awayWins/games,drawRate:draws/games,goallessRate:goalless/games,sixPlusRate:highScoring/games,upsetRate:mismatches?upsets/mismatches:null,mismatches,champions,meanChampionPoints:championPoints.reduce((a,b)=>a+b,0)/40,meanLastPoints:lastPoints.reduce((a,b)=>a+b,0)/40});
 }
 return reports;
})()`,ctx);
for(const r of report){
 assert.ok(Number.isFinite(r.goalsPerMatch)&&r.goalsPerMatch>0);
 assert.ok(Math.abs(r.homeWinRate+r.awayWinRate+r.drawRate-1)<1e-9);
 if(r.division===1){assert.ok(r.goalsPerMatch>=2.55&&r.goalsPerMatch<=2.95,'top-flight scoring');assert.ok(r.homeWinRate>.4536,'home wins should improve');assert.ok(r.awayWinRate<.3243,'away wins should decline');assert.ok(r.drawRate>.222,'draw frequency should improve');}
 console.log(JSON.stringify(r));
}
console.log('Season benchmark complete: 160 seasons; rates are diagnostic, not historical acceptance thresholds.');
