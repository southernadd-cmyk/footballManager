'use strict';
const fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({});
for(const f of ['fm-data.js','fm-era.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const report=vm.runInContext(`Object.entries(DIVS).flatMap(([division,clubs])=>clubs.map(team=>{
 const raw=SQUAD_TEMPLATES[team]||[], squad=makeSquad(team,Number(division));
 const names=new Set(raw.map(p=>p.name.trim().toLowerCase()));
 const real=squad.filter(p=>p.source==='recovered');
 return {team,division:Number(division),archiveEntries:raw.length,duplicateEntries:raw.length-names.size,startingPlayers:squad.length,unverifiedRecovered:real.length,fictional:squad.length-real.length,goalkeepers:squad.filter(p=>p.role==='GK').length,verified:0};
}))`,ctx);
console.table(report);
console.log(JSON.stringify({clubs:report.length,missingTemplates:report.filter(r=>!r.archiveEntries).map(r=>r.team),fictional:report.reduce((s,r)=>s+r.fictional,0),unverifiedRecovered:report.reduce((s,r)=>s+r.unverifiedRecovered,0),duplicates:report.reduce((s,r)=>s+r.duplicateEntries,0),verified:0}));
