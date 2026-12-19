'use strict';
// Offline, read-only comparison. Never loads or writes career saves or game data.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const ROOT=path.join(__dirname,'..');
const norm=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const validRole=r=>['GK','D','M','A'].includes(r);
function openingAge(dob,cutoff){
 if(dob===null)return null;
 assert.match(dob,/^\d{4}-\d{2}-\d{2}$/);
 const d=new Date(dob+'T00:00:00Z');
 assert.ok(Number.isFinite(+d)&&d.toISOString().slice(0,10)===dob&&dob<=cutoff,'Invalid birth date '+dob);
 return +cutoff.slice(0,4)-+dob.slice(0,4)-(cutoff.slice(5)<dob.slice(5)?1:0);
}
function group(rows,key){const m=new Map();for(const row of rows){const k=key(row);if(!m.has(k))m.set(k,[]);m.get(k).push(row);}return m;}
function counts(rows,key){const out={};for(const x of rows){const k=key(x);out[k]=(out[k]||0)+1;}return out;}
function coverage(rows,formations){
 const roles=Object.fromEntries(['GK','D','M','A'].map(r=>[r,rows.filter(p=>p.position===r).length]));
 return {players:rows.length,roles,unavailableFormations:Object.entries(formations).filter(([,needs])=>Object.entries(needs).some(([r,n])=>roles[r]<n)).map(([f])=>f),missingBackupKeeper:roles.GK<2};
}
function buildPreview(research,game){
 const cutoff=research.cutoff;
 assert.equal(cutoff,'1990-08-25');
 assert.equal(research.status,'research-only');
 const clubs=new Map(Object.entries(game.divisions).flatMap(([d,cs])=>cs.map(c=>[c,+d])));
 assert.equal(clubs.size,Object.values(game.divisions).flat().length,'Duplicate club');
 assert.equal(clubs.size,92);
 const live=game.players;
 const liveIDs=new Set();
 for(const p of live){assert.ok(clubs.get(p.club)===p.division&&validRole(p.role)&&p.id&&!liveIDs.has(p.id));liveIDs.add(p.id);}
 const named=live.filter(p=>p.source!=='fictional reserve');
 const oldByName=group(named,p=>norm(p.name)),researchByName=group(research.players,p=>norm(p.name));
 const seen=new Set();
 const candidates=research.players.map(p=>{
  assert.ok(clubs.get(p.club)===p.division&&validRole(p.position)&&norm(p.name),'Invalid research record '+p.name);
  const age=openingAge(p.dateOfBirth,cutoff);
  // Stable across club changes; null DOB rows receive review keys rather than player IDs.
  const identity=p.dateOfBirth?norm(p.name)+'|'+p.dateOfBirth:null;
  const id=identity?'historical-'+crypto.createHash('sha256').update(identity).digest('hex'):null;
  const rowKey=id??'undated-'+p.club+'|'+norm(p.name);
  assert.ok(!seen.has(rowKey),'Duplicate research identity '+p.name);seen.add(rowKey);
  const sameName=oldByName.get(norm(p.name))??[],sameClub=sameName.filter(o=>o.club===p.club);
  const researchNames=researchByName.get(norm(p.name));
  // No legacy DOB exists. A name/club/role match is only a rating-review suggestion.
  let match;
  if(researchNames.length>1||sameName.length>1)match='ambiguous-name';
  else if(!sameName.length)match='not-in-live-roster';
  else if(!sameClub.length)match='different-club';
  else if(sameClub[0].role!==p.position)match='role-conflict';
  else match='same-club-role';
  const reviewFlags=[];
  if(age===null)reviewFlags.push('unknown-dob');
  if(age!==null&&age<16)reviewFlags.push('under-16');
  if(!['confirmed','strongly supported'].includes(p.confidence))reviewFlags.push('low-confidence');
  if(p.nameCollisionReview)reviewFlags.push('unresolved-name-collision');
  if(p.membershipBasis&&/schoolboy|youth|trainee|apprentice|YTS|unverified/i.test(p.membershipBasis))reviewFlags.push('senior-registration-review');
  return {researchId:id,rowKey,name:p.name,club:p.club,division:p.division,position:p.position,dateOfBirth:p.dateOfBirth,ageAtCutoff:age,confidence:p.confidence,membershipBasis:p.membershipBasis??null,match,reviewFlags,legacyOptions:sameName.map(o=>({id:o.id,club:o.club,name:o.name,role:o.role,source:o.source,skill:o.skill})),ratingReview:match==='same-club-role'&&!reviewFlags.length?'legacy-estimate-candidate':'manual-review'};
 });
 // Account for every live slot, even fictional reserves; do not treat them as real identities.
 const liveReview=live.map(p=>{
  const matches=researchByName.get(norm(p.name))??[];
  const status=p.source==='fictional reserve'?'fictional-reserve':matches.some(r=>r.club===p.club)?'same-club-name':matches.length?'other-club-name':'name-not-in-research';
  return {id:p.id,name:p.name,club:p.club,role:p.role,source:p.source,status};
 });
 const byClub=group(candidates,p=>p.club),oldByClub=group(liveReview,p=>p.club);
 const blocks=candidates.filter(p=>p.reviewFlags.length),withoutFlags=candidates.filter(p=>!p.reviewFlags.length);
 const clubReports=[...clubs].map(([club,division])=>{
  const rows=byClub.get(club)??[],old=oldByClub.get(club)??[];
  assert.ok(rows.length&&old.length,'Missing club '+club);
  return {club,division,livePlayers:old.length,liveFictional:old.filter(p=>p.status==='fictional-reserve').length,research:coverage(rows,game.formations),withoutReviewFlags:coverage(rows.filter(p=>!p.reviewFlags.length),game.formations),matches:counts(rows,p=>p.match),legacySlots:counts(old,p=>p.status),withReviewFlags:rows.filter(p=>p.reviewFlags.length).length};
 });
 const summary={cutoff,status:'preview-only',policy:'No historical identity verified by a legacy name match. No rating copied, player activated, or save rewritten.',counts:{clubs:clubs.size,livePlayers:live.length,liveFictional:live.length-named.length,researchPlayers:candidates.length,datedResearchIds:candidates.filter(p=>p.researchId).length,reviewFlagged:blocks.length,withoutReviewFlags:withoutFlags.length,matchTypes:counts(candidates,p=>p.match),reviewFlags:counts(blocks.flatMap(p=>p.reviewFlags),x=>x),legacySlotTypes:counts(liveReview,p=>p.status),ratingReviewCandidates:candidates.filter(p=>p.ratingReview==='legacy-estimate-candidate').length},rawMissingBackup:clubReports.filter(c=>c.research.missingBackupKeeper).map(c=>c.club),rawMissingDefaultFormation:clubReports.filter(c=>c.research.unavailableFormations.includes('4-4-2')).map(c=>c.club),reviewScreenedMissingBackup:clubReports.filter(c=>c.withoutReviewFlags.missingBackupKeeper).map(c=>c.club),reviewScreenedMissingDefaultFormation:clubReports.filter(c=>c.withoutReviewFlags.unavailableFormations.includes('4-4-2')).map(c=>c.club),clubsDetail:clubReports};
 assert.equal(Object.values(summary.counts.matchTypes).reduce((a,b)=>a+b,0),research.players.length);
 assert.equal(Object.values(summary.counts.legacySlotTypes).reduce((a,b)=>a+b,0),live.length);
 return {summary,candidates,liveReview};
}
function loadInputs(){
 const ctx=vm.createContext({});
 for(const file of ['fm-data.js','fm-era.js','research/legacy-squads.js'])vm.runInContext(fs.readFileSync(path.join(ROOT,file),'utf8'),ctx,{filename:file});
 const game=JSON.parse(vm.runInContext(`JSON.stringify({divisions:DIVS,formations:FORMATIONS,valueScale:VALUE_SCALE,players:Object.entries(DIVS).flatMap(([d,clubs])=>clubs.flatMap(club=>legacySquad(club,+d).map(p=>({...p,club,division:+d}))))})`,ctx));
 const research=JSON.parse(fs.readFileSync(path.join(__dirname,'opening-squads-1990-91.json'),'utf8'));
 return {research,game};
}
function main(){
 const {research,game}=loadInputs(),result=buildPreview(research,game);
 const summary=JSON.stringify(result.summary,null,2)+'\n';
 if(process.argv.includes('--check'))assert.equal(fs.readFileSync(path.join(__dirname,'roster-integration-summary.json'),'utf8'),summary,'Integration preview drift');
 else if(process.argv.includes('--write-summary'))fs.writeFileSync(path.join(__dirname,'roster-integration-summary.json'),summary);
 if(process.argv.includes('--json'))console.log(JSON.stringify(result));
 else console.log(JSON.stringify(result.summary.counts), '\nMissing default XI: '+result.summary.rawMissingDefaultFormation.join(', '), '\nPreview only; gameplay unchanged.');
}
if(require.main===module)main();
module.exports={buildPreview,loadInputs,openingAge};
