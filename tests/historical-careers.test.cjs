'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {loadInputs}=require('../research/preview-roster-integration.cjs');
const {buildHistoricalCareers}=require('../research/build-historical-careers.cjs');
const inputs=loadInputs(),result=buildHistoricalCareers(inputs.research,inputs.game);
test('all candidate rows accounted for, no invented historical slots or automatic activation',()=>{
 const before=JSON.stringify(inputs);
 assert.deepEqual(buildHistoricalCareers(inputs.research,inputs.game),result);
 assert.equal(JSON.stringify(inputs),before);
 assert.equal(result.summary.clubs,92);
 assert.equal(result.summary.players+result.withheld.length,inputs.research.players.length);
 assert.equal(result.summary.activationAllowed,false);
 assert.equal(result.summary.withheld,42);
 assert.equal(result.summary.players,2023);
 const all=result.squads.flatMap(s=>s.players);
 assert.equal(new Set(all.map(p=>p.id)).size,all.length);
 assert.ok(all.every(p=>p.source==='historical research candidate'&&p.ratingSource==='division-based gameplay estimate'&&p.dateOfBirth&&p.age>=16));
 for(const s of result.squads)assert.ok(s.players.every(p=>inputs.research.players.some(r=>r.name===p.name&&r.club===s.team&&r.dateOfBirth===p.dateOfBirth)));
});
test('all 92 constructed XIs accepted by unchanged engine, with finite finances and correct values',()=>{
 const ctx=vm.createContext({});
 for(const f of ['fm-data.js','fm-era.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
 ctx.squads=JSON.parse(JSON.stringify(result.squads));
 assert.equal(vm.runInContext(`squads.every(s=>s.formation==='4-4-2'&&formationValid(s.players,s.formation)&&s.players.filter(p=>p.selected).length===11&&s.players.every(p=>p.value===marketValue(p.role,p.skill,s.division))&&Number.isFinite(clubFinance(s.players,s.division).net))`,ctx),true);
 assert.equal(vm.runInContext(`squads.every(s=>Object.keys(FORMATIONS).every(f=>{const copy=JSON.parse(JSON.stringify(s.players));return formationAvailable(copy,f)===s.formations.includes(f)&&(!formationAvailable(copy,f)||pickFormation(copy,f)&&formationValid(copy,f));}))`,ctx),true);
});
test('opening day source and role corrections close three positional gaps',()=>{
 const player=(team,name)=>result.squads.find(s=>s.team===team).players.find(p=>p.name===name);
 assert.equal(player('Chesterfield','Andy Morris').role,'A');
 assert.equal(player('Lincoln','John Schofield').role,'M');
 assert.equal(player('Oldham','Neil Adams').role,'M');
 assert.equal(result.summary.defaultFormation,92);
 assert.deepEqual(result.summary.noLegalFormation,[]);
});
test('missing keepers and uncertain players remain explicitly blocked',()=>{
 assert.equal(result.summary.missingBackup.length,10);
 assert.ok(result.squads.filter(s=>s.keeperCount<2).every(s=>s.releaseBlockers.includes('missing-backup-keeper')));
 assert.ok(result.withheld.find(p=>p.name==='Danny Hill').flags.includes('under-16'));
 assert.ok(result.withheld.find(p=>p.name==='Jan Stejskal').flags.includes('low-confidence'));
 assert.ok(result.squads.find(s=>s.team==='Coventry').players.some(p=>p.name==='Keith Waugh'&&p.role==='GK'));
 assert.ok(result.withheld.find(p=>p.name==='Peter Caldwell').flags.includes('senior-registration-review'));
 assert.ok(result.withheld.find(p=>p.name==='Barry Siddall').flags.includes('senior-registration-review'));
});

test('senior reserve keepers are recovered without advancing later transfers',()=>{
 const player=(team,name)=>result.squads.find(s=>s.team===team).players.find(p=>p.name===name);
 for(const [team,name] of [['West Ham','Allen McKnight'],['Notts County','Kevin Blackwell'],['Watford','Mel Rees'],['Doncaster','Mark Samways'],['QPR','Tony Parks'],['Torquay','Kenny Veysey'],['Exeter','Steve Berryman']]){
  assert.equal(player(team,name).role,'GK');
  assert.ok(!result.summary.missingBackup.includes(team));
 }
 assert.equal(player('West Brom','Mel Rees'),undefined);
 assert.equal(player('Brentford','Tony Parks'),undefined);
 assert.ok(!result.summary.missingBackup.includes('Brentford'));
});
