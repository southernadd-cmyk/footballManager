'use strict';
// Offline candidate squad constructor. Not loaded by browser or existing careers.
const assert=require('node:assert/strict');
const {buildPreview,loadInputs}=require('./preview-roster-integration.cjs');
const BASE_SKILL={1:14,2:12,3:10,4:8};
const DEFAULT_FORMATION='4-4-2';
function buildHistoricalCareers(research,game){
 const preview=buildPreview(research,game);
 const reviewByRow=new Map(preview.candidates.map(r=>[r.rowKey,r]));
 // Use the preview order, which is explicitly the source roster order.
 const byClub=new Map(Object.values(game.divisions).flat().map(c=>[c,[]]));
 const withheld=[];
 for(let i=0;i<research.players.length;i++){
  const p=research.players[i],r=preview.candidates[i];
  assert.equal(p.name,r.name);assert.equal(p.club,r.club);
  assert.equal(reviewByRow.get(r.rowKey),r);
  if(r.reviewFlags.length||!r.researchId){
   withheld.push({name:r.name,club:r.club,id:r.researchId,flags:r.reviewFlags});
   continue;
  }
  // Modest deterministic variation from division baseline. These are GAMEPLAY
  // ESTIMATES, not historical ability, financial records or reused legacy ratings.
  const offset=parseInt(r.researchId.slice(-8),16)%5-2;
  const skill=BASE_SKILL[p.division]+offset;
  const value=Math.max(1000,Math.round(game.valueScale[p.position][p.division]*skill/20/100)*100);
  assert.ok(Number.isFinite(value)&&skill>=1&&skill<=20);
  byClub.get(p.club).push({id:r.researchId,name:p.name,role:p.position,secondaryPositions:[...p.secondaryPositions],dateOfBirth:p.dateOfBirth,age:r.ageAtCutoff,nationality:p.nationality,skill,energy:18,value,selected:false,injured:false,injuryMatches:0,suspension:0,yellowCards:0,redCards:0,source:'historical research candidate',ratingSource:'division-based gameplay estimate',historicalConfidence:p.confidence});
 }
 const squads=Object.entries(game.divisions).flatMap(([division,clubs])=>clubs.map(team=>{
  const players=byClub.get(team);
  const formations=Object.keys(game.formations).filter(f=>Object.entries(game.formations[f]).every(([role,n])=>players.filter(p=>p.role===role).length>=n));
  const formation=formations.includes(DEFAULT_FORMATION)?DEFAULT_FORMATION:formations[0]??null;
  if(formation)for(const [role,n] of Object.entries(game.formations[formation])){
   players.filter(p=>p.role===role).sort((a,b)=>b.skill-a.skill||(a.id<b.id?-1:a.id>b.id?1:0)).slice(0,n).forEach(p=>p.selected=true);
  }
  const keeperCount=players.filter(p=>p.role==='GK').length;
  assert.equal(new Set(players.map(p=>p.id)).size,players.length);
  return {team,division:+division,formation,formations,keeperCount,players,releaseBlockers:[...(formation?[]:['no-legal-formation']),...(keeperCount<2?['missing-backup-keeper']:[])]};
 }));
 const all=squads.flatMap(s=>s.players);
 assert.equal(all.length+withheld.length,research.players.length);
 assert.equal(new Set(all.map(p=>p.id)).size,all.length);
 return {status:'offline-preview-only',cutoff:research.cutoff,squads,withheld,summary:{clubs:squads.length,players:all.length,withheld:withheld.length,defaultFormation:squads.filter(s=>s.formation===DEFAULT_FORMATION).length,missingBackup:squads.filter(s=>s.keeperCount<2).map(s=>s.team),noLegalFormation:squads.filter(s=>!s.formation).map(s=>s.team),activationAllowed:false}};
}
if(require.main===module){
 const {research,game}=loadInputs(),result=buildHistoricalCareers(research,game);
 console.log(JSON.stringify(process.argv.includes('--json')?result:result.summary,null,2));
}
module.exports={buildHistoricalCareers};
