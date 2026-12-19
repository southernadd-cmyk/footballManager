'use strict';
// Audits the legacy candidate lists (pre-1990/91 import). New careers use fm-squads.js; see tools/build-squads.cjs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({});
for(const f of ['fm-data.js','fm-era.js','research/legacy-squads.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const report=vm.runInContext(`(()=>{
 const candidates={...HISTORICAL_STARTERS,...FIRST_DIVISION_CANDIDATES,...SECOND_DIVISION_CANDIDATES,...THIRD_DIVISION_CANDIDATES,...FOURTH_DIVISION_CANDIDATES};
 const norm=s=>s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9]/g,'');
 const names=new Map(),clubs=[];
 for(const [division,teams] of Object.entries(DIVS))for(const team of teams){
  const entry=candidates[team],raw=SQUAD_TEMPLATES[team]||[],squad=legacySquad(team,Number(division));
  const players=Object.entries(entry?.players||{}).flatMap(([role,list])=>list.map(name=>({name,role})));
  const local=new Map();
  for(const p of players){const k=norm(p.name);if(!local.has(k))local.set(k,[]);local.get(k).push(p);if(!names.has(k))names.set(k,[]);names.get(k).push({team,...p});}
  const counts=Object.fromEntries(Object.keys(ROLE_NAMES).map(role=>[role,players.filter(p=>p.role===role).length]));
  const unavailable=Object.entries(FORMATIONS).filter(([f,needs])=>Object.entries(needs).some(([role,count])=>counts[role]<count)).map(([f])=>f);
  clubs.push({team,division:Number(division),candidateEntries:players.length,source:entry?.source||null,active:!!HISTORICAL_STARTERS[team],status:entry?.status||'active provisional',roleCounts:counts,invalidRoles:players.filter(p=>!ROLE_NAMES[p.role]),localCollisions:[...local.values()].filter(x=>x.length>1),unavailable,archiveEntries:raw.length,startingPlayers:squad.length,fictional:squad.filter(p=>p.source==='fictional reserve').length,recovered:squad.filter(p=>p.source==='recovered').length,activeHistorical:squad.filter(p=>p.source==='historical candidate').length,openingDayVerified:0,ageVerified:0});
 }
 const crossClubCollisions=[...names.values()].filter(x=>new Set(x.map(p=>p.team)).size>1);
 return {clubs,crossClubCollisions,summary:{clubs:clubs.length,candidateClubs:clubs.filter(c=>c.candidateEntries).length,candidateEntries:clubs.reduce((s,c)=>s+c.candidateEntries,0),activeClubs:clubs.filter(c=>c.active).length,stagedClubs:clubs.filter(c=>!c.active&&c.candidateEntries).length,fictionalStartingPlayers:clubs.reduce((s,c)=>s+c.fictional,0),activeHistoricalPlayers:clubs.reduce((s,c)=>s+c.activeHistorical,0),recoveredStartingPlayers:clubs.reduce((s,c)=>s+c.recovered,0),missingBackupKeeper:clubs.filter(c=>c.roleCounts.GK<2).map(c=>c.team),extraKeepers:clubs.filter(c=>c.roleCounts.GK>3).map(c=>c.team),localCollisionClubs:clubs.filter(c=>c.localCollisions.length).map(c=>c.team),crossClubCollisionGroups:crossClubCollisions.length,missingSource:clubs.filter(c=>!c.source).map(c=>c.team),missingDefaultFormation:clubs.filter(c=>c.unavailable.includes('4-4-2')).map(c=>c.team),openingDayVerified:0,ageVerified:0}};
})()`,ctx);
assert.equal(report.summary.clubs,92);
assert.equal(report.summary.candidateClubs,92);
assert.equal(report.summary.missingSource.length,0);
assert.ok(report.clubs.every(c=>!c.invalidRoles.length));
if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
else {
 console.table(report.clubs.map(c=>({team:c.team,division:c.division,candidates:c.candidateEntries,active:c.active,keepers:c.roleCounts.GK,fictional:c.fictional,localCollisions:c.localCollisions.length,unavailableFormations:c.unavailable.join(',')})));
 console.log(JSON.stringify(report.summary));
 console.log('Cross-club name matches are review candidates, not proven duplicate identities.');
 for(const group of report.crossClubCollisions)console.log(group.map(p=>p.name+' ['+p.team+' '+p.role+']').join(' | '));
}
