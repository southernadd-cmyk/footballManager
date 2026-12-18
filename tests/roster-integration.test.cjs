'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {buildPreview,loadInputs,openingAge}=require('../research/preview-roster-integration.cjs');
test('all research and live rows accounted for, with stable dated identities',()=>{
 const {research,game}=loadInputs(),before=JSON.stringify({research,game});
 const result=buildPreview(research,game),next=buildPreview(research,game);
 assert.deepEqual(result,next);
 assert.equal(JSON.stringify({research,game}),before);
 assert.equal(result.summary.counts.clubs,92);
 assert.equal(result.candidates.length,research.players.length);
 assert.equal(result.liveReview.length,game.players.length);
 const ids=result.candidates.map(p=>p.researchId).filter(Boolean);
 assert.equal(new Set(ids).size,ids.length);
 assert.equal(ids.length,research.players.filter(p=>p.dateOfBirth).length);
 assert.equal(result.summary.counts.liveFictional,game.players.filter(p=>p.source==='fictional reserve').length);
 assert.ok(result.candidates.every(p=>p.legacyOptions.every(o=>o.source!=='fictional reserve')));
});
test('legacy name matches are suggestions, including cross-club and position conflicts',()=>{
 const {research,game}=loadInputs(),r=buildPreview(research,game);
 for(const p of r.candidates){
  if(p.ratingReview==='legacy-estimate-candidate'){
   assert.equal(p.match,'same-club-role');assert.equal(p.legacyOptions.length,1);
   assert.equal(p.legacyOptions[0].club,p.club);assert.equal(p.legacyOptions[0].role,p.position);
   assert.equal(p.reviewFlags.length,0);
  }else assert.equal(p.ratingReview,'manual-review');
 }
 const m=r.candidates.filter(p=>p.name==='Steve Morgan');
 assert.equal(m.length,2);assert.notEqual(m[0].researchId,m[1].researchId);
 assert.ok(m.every(p=>p.match==='ambiguous-name'&&p.ratingReview==='manual-review'));
 assert.ok(r.candidates.some(p=>p.match==='different-club'));
 assert.ok(r.candidates.some(p=>p.match==='role-conflict'));
 assert.ok(r.candidates.some(p=>p.match==='not-in-live-roster'));
});
test('date, confidence and schoolboy flags never grant automatic rating reuse',()=>{
 const {research,game}=loadInputs(),r=buildPreview(research,game);
 assert.equal(openingAge('1970-08-25','1990-08-25'),20);
 assert.equal(openingAge('1970-08-26','1990-08-25'),19);
 assert.equal(openingAge(null,'1990-08-25'),null);
 assert.throws(()=>openingAge('1969-02-29','1990-08-25'));
 const hill=r.candidates.find(p=>p.name==='Danny Hill');
 assert.ok(hill.reviewFlags.includes('under-16')&&hill.reviewFlags.includes('senior-registration-review'));
 assert.equal(hill.ratingReview,'manual-review');
 const ste=r.candidates.find(p=>p.name==='Jan Stejskal');
 assert.ok(ste.reviewFlags.includes('low-confidence'));
 assert.ok(r.candidates.filter(p=>!p.dateOfBirth).every(p=>p.researchId===null&&p.reviewFlags.includes('unknown-dob')));
});
test('report flags missing goalkeeper and formation coverage rather than fabricating players',()=>{
 const {research,game}=loadInputs(),{summary}=buildPreview(research,game);
 assert.deepEqual(summary.rawMissingDefaultFormation,['Chesterfield','Lincoln']);
 assert.equal(summary.rawMissingBackup.length,12);
 assert.ok(summary.reviewScreenedMissingDefaultFormation.includes('Oldham'));
 assert.ok(summary.reviewScreenedMissingBackup.length>=summary.rawMissingBackup.length);
 assert.ok(summary.clubsDetail.every(c=>c.research.players>=18&&c.withoutReviewFlags.players<=c.research.players));
});
test('invalid division or duplicated identity fails closed',()=>{
 const {research,game}=loadInputs();
 const p=research.players[0];
 assert.throws(()=>buildPreview({...research,players:[...research.players,p]},game),/Duplicate research identity/);
 assert.throws(()=>buildPreview({...research,players:[{...p,division:4},...research.players.slice(1)]},game),/Invalid research record/);
});
