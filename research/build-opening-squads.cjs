"use strict";
// Deterministic opening-day research overlay. Never writes to the live game files.
const fs=require("node:fs");
const path=require("node:path");
const crypto=require("node:crypto");
const assert=require("node:assert/strict");
function buildOpeningSquads(raw, corrections, conflicts, batches, reserves, supplemental, dobReview) {
  const cutoff="1990-08-25", norm=s=>s.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^a-z0-9]/g,"");
  const key=r=>`${norm(r.name)}|${r.dateOfBirth??""}`, clubKey=r=>`${r.club}|${norm(r.name)}`;
  const assert=(condition,message)=>{if(!condition)throw new Error(message)};
  const rows=JSON.parse(JSON.stringify(raw));
  const divisions=new Map();
  for(const r of rows){assert(!divisions.has(r.club)||divisions.get(r.club)===r.division,`Division conflict ${r.club}`);divisions.set(r.club,r.division);}
  assert([corrections,conflicts,...batches,reserves,supplemental,dobReview].every(x=>x.cutoff===cutoff),"Cutoff mismatch");
  const used=new Set(), excluded=[], candidates=[];
  function exclude(r,reason){assert(!used.has(r),"Row accounted twice");used.add(r);excluded.push({name:r.name,dateOfBirth:r.dateOfBirth,club:r.club,reason});}
  function keep(r,result){assert(!used.has(r),"Row accounted twice");used.add(r);candidates.push(result??{...r,assignmentStatus:"staged-opening-day"});}
  for(const patch of corrections.corrections){
    const matches=rows.filter(r=>clubKey(r)===clubKey(patch));assert(matches.length===1,`Correction target ${patch.name}`);
    const r=matches[0];for(const [field,v] of Object.entries(patch.before))assert(r[field]===v,`Correction precondition ${patch.name} ${field}`);
    Object.assign(r,patch.after);r.sources=[...new Set([...r.sources,...patch.sources])];r.notes=[r.notes,patch.note].filter(Boolean).join("; ");
  }
  for(const q of corrections.quarantine){const matches=rows.filter(r=>clubKey(r)===clubKey(q));assert(matches.length===1,`Quarantine target ${q.name}`);exclude(matches[0],"source-contamination");}
  const decisions=new Map(), unresolved=new Map();
  for(const b of batches){
    for(const d of b.decisions){assert(!decisions.has(key(d)),`Duplicate decision ${d.name}`);decisions.set(key(d),d);}
    for(const d of b.unresolvedCases??[]){assert(!unresolved.has(key(d)),`Duplicate unresolved ${d.name}`);unresolved.set(key(d),d);}
  }
  const groupKeys=new Set(conflicts.groups.map(key));assert(groupKeys.size===conflicts.groups.length,"Duplicate conflict groups");
  for(const k of [...decisions.keys(),...unresolved.keys()])assert(groupKeys.has(k),"Unknown decision");
  const recovered=[];
  for(const g of conflicts.groups){
    const k=key(g), d=decisions.get(k), u=unresolved.get(k);
    assert(!(d&&u),`Conflicting decision ${g.name}`);
    const items=rows.filter(r=>!used.has(r)&&r.openingDayMember===true&&key(r)===k);
    if(u){for(const r of items)exclude(r,"unresolved-playing-club");continue;}
    if(!d){assert(g.status==="quarantine-resolved"&&items.length===1&&items[0].club===g.preferredClub,`Unresolved conflict ${g.name}`);keep(items[0],{...items[0],assignmentStatus:"quarantine-resolved"});continue;}
    assert(divisions.has(d.playingClub)&&items.length>0,`Invalid decision ${g.name}`);
    let selected=items.filter(r=>r.club===d.playingClub);
    assert(selected.length<=1,`Multiple chosen records ${g.name}`);
    // Only these two missing-DOB aliases were manually corroborated by the decision evidence.
    if(d.name==="Darren Boughey"||d.name==="Ken De Mange"){
      const aliases=rows.filter(r=>!used.has(r)&&r.openingDayMember===true&&!r.dateOfBirth&&norm(r.name)===norm(d.name));
      assert(aliases.length===1,`Alias precondition ${d.name}`);
      if(d.name==="Darren Boughey"){assert(aliases[0].club===d.playingClub&&!selected.length,"Boughey alias mismatch");selected=aliases;items.push(aliases[0]);}
      else {assert(aliases[0].club==="Cardiff","De Mange alias mismatch");exclude(aliases[0],"corroborated-name-alias");}
    }
    if(selected.length){
      const r=selected[0];keep(r,{...r,name:d.name,dateOfBirth:d.dateOfBirth,sources:[...new Set([...r.sources,...d.sources])],assignmentStatus:"research-preferred",parentClub:d.parentClub??null,assignmentNote:d.note});
    }else{
      // Do not copy club-specific season statistics, contract dates or database linkage to a different club.
      const positions=new Set(items.map(r=>r.position));assert(positions.size===1,`Position conflict ${d.name}`);
      const nationalities=[...new Set(items.map(r=>r.nationality).filter(Boolean))];
      candidates.push({name:d.name,dateOfBirth:d.dateOfBirth,club:d.playingClub,division:divisions.get(d.playingClub),position:items[0].position,secondaryPositions:[],nationality:nationalities.length===1?nationalities[0]:null,dateJoined:null,dateDeparted:null,apps1990_91:null,goals1990_91:null,openingDayMember:true,confidence:"strongly supported",sources:d.sources,notes:"Reassigned from research; club-specific fields not verified.",inExistingDatabase:null,assignmentStatus:"research-reassigned",parentClub:d.parentClub??null,assignmentNote:d.note});
      recovered.push({name:d.name,club:d.playingClub});
    }
    for(const r of items)if(!used.has(r))exclude(r,"competing-club");
  }
  for(const r of rows)if(!used.has(r)&&r.openingDayMember!==true)exclude(r,"not-opening-day");
  for(const r of rows)if(!used.has(r)&&r.name==="+Player statistics")exclude(r,"non-player-heading");
  // Resolve only explicitly corroborated missing-DOB name clusters.
  for(const d of supplemental.resolvedMissingDob){
    const matches=rows.filter(r=>!used.has(r)&&norm(r.name)===norm(d.name));
    assert(matches.length===1+d.competingClubs.length&&matches.every(r=>!r.dateOfBirth&&r.openingDayMember===true),`Missing-DOB resolution precondition ${d.name}`);
    const selected=matches.find(r=>r.club===d.club);
    assert(selected&&d.competingClubs.every(c=>matches.some(r=>r.club===c)),`Missing-DOB clubs ${d.name}`);
    assert(/^\d{4}-\d{2}-\d{2}$/.test(d.dateOfBirth)&&d.sources.length>0,`Missing-DOB evidence ${d.name}`);
    keep(selected,{...selected,dateOfBirth:d.dateOfBirth,nationality:d.nationality,apps1990_91:d.apps1990_91,goals1990_91:d.goals1990_91,sources:[...new Set([...selected.sources,...d.sources])],assignmentStatus:"research-dob-resolved",assignmentNote:d.note});
    for(const r of matches)if(r!==selected)exclude(r,"corroborated-later-club");
  }
  // Explicit, evidence-backed review of all remaining undated identities.
  const reviewedNames=new Set();
  function reviewRows(d){
    const n=norm(d.name);
    assert(!reviewedNames.has(n),`Duplicate DOB review ${d.name}`);
    reviewedNames.add(n);
    assert(d.note&&d.sources.length>0&&d.sources.every(s=>s.startsWith("https://")),`Invalid DOB evidence ${d.name}`);
    assert(!candidates.some(r=>norm(r.name)===n),`Already selected DOB review ${d.name}`);
    return rows.filter(r=>!used.has(r)&&norm(r.name)===n);
  }
  const validDob=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<cutoff;
  for(const d of dobReview.clusters){
    const matches=reviewRows(d);
    assert(matches.length===d.records.length&&matches.some(r=>!r.dateOfBirth)&&d.records.every(x=>matches.filter(r=>r.club===x.club&&r.dateOfBirth===x.dateOfBirth).length===1),`DOB cluster drift ${d.name}`);
    assert((d.status==="resolved"&&d.placements.length>0)||(d.status==="unresolved"&&d.placements.length===0),`Invalid cluster status ${d.name}`);
    for(const x of d.placements){
      const r=matches.find(r=>r.club===x.club);
      assert(r&&!used.has(r)&&validDob(x.dateOfBirth)&&(!r.dateOfBirth||r.dateOfBirth===x.dateOfBirth)&&matches.some(m=>m.dateOfBirth===x.dateOfBirth),`Invalid cluster placement ${d.name}`);
      keep(r,{...r,dateOfBirth:x.dateOfBirth,sources:[...new Set([...r.sources,...d.sources])],assignmentStatus:"research-dob-resolved",assignmentNote:d.note});
    }
    for(const r of matches)if(!used.has(r))exclude(r,d.status==="resolved"?"dob-reviewed-competing-club":"dob-reviewed-unresolved-placement");
  }
  for(const d of dobReview.unique){
    const matches=reviewRows(d);
    assert(matches.length===1&&matches[0].club===d.club&&!matches[0].dateOfBirth,`Unique DOB review drift ${d.name}`);
    const r=matches[0];
    if(d.status==="exclude"||d.status==="hold"){exclude(r,d.status==="exclude"?"dob-reviewed-not-opening-day":"dob-reviewed-unresolved-placement");continue;}
    assert((d.status==="dob"&&validDob(d.dateOfBirth))||(d.status==="unresolved"&&d.dateOfBirth===null),`Invalid unique DOB review ${d.name}`);
    keep(r,{...r,dateOfBirth:d.dateOfBirth,...(d.position?{position:d.position}:{}),...(d.membershipBasis?{membershipBasis:d.membershipBasis}:{}),sources:[...new Set([...r.sources,...d.sources])],assignmentStatus:d.status==="dob"?"research-dob-verified":"undated-identity",assignmentNote:d.note});
  }
  // A missing DOB cannot distinguish namesakes. Hold ambiguous null-DOB records;
  // keep dated records without conflating the identity. Unique undated names are flagged.
  const nameGroups=new Map();
  for(const r of [...candidates,...rows.filter(r=>!used.has(r))]){const k=norm(r.name);if(!nameGroups.has(k))nameGroups.set(k,[]);nameGroups.get(k).push(r);}
  const missingDobConflicts=[], ambiguousNames=new Set();
  for(const [k,group] of nameGroups){
    if(group.length<2||!group.some(r=>!r.dateOfBirth))continue;
    ambiguousNames.add(k);
    const undated=group.filter(r=>!r.dateOfBirth);
    missingDobConflicts.push({normalisedName:k,records:group.map(r=>({name:r.name,club:r.club,dateOfBirth:r.dateOfBirth}))});
    for(const r of undated){assert(!used.has(r),"Unexpected undated preselected row");exclude(r,"ambiguous-missing-dob");}
  }
  for(const r of rows)if(!used.has(r))keep(r,{...r,assignmentStatus:ambiguousNames.has(norm(r.name))?"dated-name-collision":r.dateOfBirth?"staged-opening-day":"undated-identity"});
  assert(used.size===raw.length,"Unaccounted raw rows");
  for(const r of candidates)if(ambiguousNames.has(norm(r.name)))r.nameCollisionReview=true;
  // Keep reserve evidence distinct from the raw senior appearance/transfer records.
  const reviewedClubs=new Set();
  const shortBefore=[...divisions.keys()].filter(club=>candidates.filter(r=>r.club===club&&r.position==="GK").length<2);
  for(const r of [...reserves.additions,...reserves.unresolved]){
    assert(shortBefore.includes(r.club)&&!reviewedClubs.has(r.club),`Unexpected reserve review ${r.club}`);
    reviewedClubs.add(r.club);
    assert(r.sources.length>0&&r.sources.every(s=>s.startsWith("https://")),`Missing reserve evidence ${r.club}`);
  }
  assert(reviewedClubs.size===shortBefore.length,"Incomplete goalkeeper review");
  for(const r of reserves.additions){
    assert(/^\d{4}-\d{2}-\d{2}$/.test(r.dateOfBirth)&&/^\d{4}-\d{2}$/.test(r.joinedMonth)&&r.joinedMonth<=cutoff.slice(0,7),`Invalid reserve dates ${r.name}`);
    assert(!candidates.some(c=>norm(c.name)===norm(r.name)),`Reserve identity collision ${r.name}`);
    assert(r.membershipBasis&&r.note,`Missing reserve membership basis ${r.name}`);
    candidates.push({...r,division:divisions.get(r.club),position:"GK",secondaryPositions:[],dateJoined:null,dateDeparted:null,apps1990_91:null,goals1990_91:null,openingDayMember:true,inExistingDatabase:null,assignmentStatus:"research-reserve"});
  }
  for(const r of reserves.unresolved)assert(candidates.some(c=>c.club===r.club&&c.position==="GK"&&c.name===r.existingKeeper),`Keeper mismatch ${r.club}`);
  // Add documented players missing entirely from the raw season-appearance dataset.
  const reviewedShortages=new Set();
  for(const r of supplemental.goalkeeperFollowups){
    assert(reserves.unresolved.some(c=>c.club===r.club)&&!reviewedShortages.has(r.club)&&r.status==="unresolved"&&r.sources.length>0,`Invalid keeper follow-up ${r.club}`);
    reviewedShortages.add(r.club);
  }
  assert(reviewedShortages.size===reserves.unresolved.length,"Incomplete goalkeeper follow-up");
  for(const r of supplemental.additions){
    assert(divisions.has(r.club)&&["GK","D","M","A"].includes(r.position),`Bad supplemental club or position ${r.name}`);
    assert(/^\d{4}-\d{2}-\d{2}$/.test(r.dateOfBirth)&&/^\d{4}(-\d{2})?$/.test(r.joinedPeriod)&&r.joinedPeriod<=cutoff.slice(0,7),`Bad supplemental dates ${r.name}`);
    assert(r.sources.length>0&&r.sources.every(s=>s.startsWith("https://"))&&r.note&&r.membershipBasis,`Missing supplemental evidence ${r.name}`);
    const sameNameRows=rows.filter(c=>norm(c.name)===norm(r.name));
    assert(!candidates.some(c=>norm(c.name)===norm(r.name)),`Supplemental identity collision ${r.name}`);
    if(r.recoveredLaterClub){
      // The historical club is evidenced independently. Never re-enable the later-club row.
      assert(r.recoveredLaterClub!==r.club&&sameNameRows.length===1,`Later-club recovery collision ${r.name}`);
      const old=sameNameRows[0];
      assert(old.club===r.recoveredLaterClub&&old.dateOfBirth===r.dateOfBirth&&old.position===r.position&&old.openingDayMember===false&&old.dateJoined>cutoff&&used.has(old),`Later-club recovery precondition ${r.name}`);
      assert(excluded.some(e=>e.name===old.name&&e.club===old.club&&e.reason==="not-opening-day"),`Later-club recovery lacks exclusion ${r.name}`);
    }else assert(!sameNameRows.length,`Supplemental identity collision ${r.name}`);
    candidates.push({...r,division:divisions.get(r.club),dateJoined:null,dateDeparted:null,apps1990_91:null,goals1990_91:null,openingDayMember:true,inExistingDatabase:null,assignmentStatus:"research-supplement"});
  }
  // Relocate a corroborated opening-day loan without duplicating the parent-club player.
  for(const d of supplemental.openingLoanPlacements??[]){
    const matches=candidates.filter(r=>key(r)===key(d));
    assert(matches.length===1&&matches[0].club===d.parentClub&&matches[0].position===d.position&&d.club!==d.parentClub&&divisions.has(d.club),`Opening loan precondition ${d.name}`);
    assert(/^\d{4}-\d{2}$/.test(d.joinedPeriod)&&d.joinedPeriod<=cutoff.slice(0,7)&&d.sources.length>=2&&d.sources.every(s=>s.startsWith("https://"))&&d.note&&d.membershipBasis,`Missing opening loan evidence ${d.name}`);
    const old=matches[0];
    candidates[candidates.indexOf(old)]={name:old.name,dateOfBirth:old.dateOfBirth,nationality:old.nationality,club:d.club,division:divisions.get(d.club),position:old.position,secondaryPositions:[],parentClub:d.parentClub,confidence:d.confidence,membershipBasis:d.membershipBasis,joinedPeriod:d.joinedPeriod,openingDayMember:true,dateJoined:null,dateDeparted:null,apps1990_91:null,goals1990_91:null,inExistingDatabase:null,sources:d.sources,assignmentStatus:"research-opening-loan",assignmentNote:d.note};
  }
  const ids=new Set();
  for(const r of candidates){assert(!ids.has(key(r)),`Duplicate candidate ${r.name}`);ids.add(key(r));}
  const clubs=[...divisions].map(([club,division])=>{const members=candidates.filter(r=>r.club===club);const positions={GK:0,D:0,M:0,A:0};for(const r of members){assert(r.position in positions,`Bad position ${r.name}`);positions[r.position]++;}return {club,division,players:members.length,positions,needsReview:members.length<18||positions.GK<2};});
  const reasons={};for(const r of excluded)reasons[r.reason]=(reasons[r.reason]??0)+1;
  return {cutoff,policy:"Research candidate squads only; unverified loan placements and ambiguous missing-DOB records held out, unique undated names flagged. No gameplay activation.",counts:{raw:raw.length,candidates:candidates.length,clubs:clubs.length,rawExcluded:excluded.length,newClubRows:recovered.length,reserveAdditions:reserves.additions.length,supplementalAdditions:supplemental.additions.length,resolvedMissingDob:supplemental.resolvedMissingDob.length,decisions:decisions.size,unresolved:unresolved.size,dobClustersResolved:dobReview.clusters.filter(d=>d.status==="resolved").length,dobClustersHeld:dobReview.clusters.filter(d=>d.status==="unresolved").length,uniqueDobVerified:dobReview.unique.filter(d=>d.status==="dob").length,missingDobConflicts:missingDobConflicts.length,uniqueUndated:candidates.filter(r=>!r.dateOfBirth).length},clubs,recovered,reserveReview:reserves,supplementalReview:supplemental,identityDobReview:dobReview,excludedByReason:reasons,unresolvedCases:[...unresolved.values()],missingDobConflicts,excluded,candidates};
}

function render(result){
  const {candidates,...audit}=result;
  const records=candidates.map(({name,dateOfBirth,club,division,position,secondaryPositions,nationality,confidence,assignmentStatus,parentClub,nameCollisionReview,membershipBasis,joinedMonth,joinedPeriod})=>({name,dateOfBirth,club,division,position,secondaryPositions,nationality,confidence,assignmentStatus,parentClub:parentClub??null,nameCollisionReview:nameCollisionReview??false,...(membershipBasis?{membershipBasis,joinedMonth,joinedPeriod}:{})}));
  const roster="{\n  \"cutoff\": "+JSON.stringify(result.cutoff)+",\n  \"status\": \"research-only\",\n  \"players\": [\n"+records.map(x=>"    "+JSON.stringify(x)).join(",\n")+"\n  ]\n}\n";
  return {"opening-squads-1990-91.json":roster,"opening-squad-audit.json":JSON.stringify(audit,null,2)+"\n"};
}
function main(){
  const read=p=>JSON.parse(fs.readFileSync(path.join(__dirname,p),"utf8"));
  const rawBytes=fs.readFileSync(path.join(__dirname,"staging","squads_1990_91.json"));
  const manifest=read("staging-manifest.json");
  const entry=manifest.files.find(x=>x.name==="squads_1990_91.json");
  assert.equal(crypto.createHash("sha256").update(rawBytes).digest("hex"),entry.sha256,"Raw player file integrity");
  const raw=JSON.parse(rawBytes);
  assert.equal(raw.length,manifest.records);
  const batches=fs.readdirSync(__dirname).filter(p=>/^identity-decisions-batch\d+\.json$/.test(p)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0])).map(read);
  const result=buildOpeningSquads(raw,read("staging-corrections.json"),read("identity-conflicts.json"),batches,read("goalkeeper-reserve-review.json"),read("supplemental-opening-review.json"),read("identity-dob-review.json"));
  assert.equal(result.clubs.length,manifest.clubs);
  assert.equal(result.counts.raw-result.counts.rawExcluded+result.counts.newClubRows+result.counts.reserveAdditions+result.counts.supplementalAdditions,result.counts.candidates);
  const find=(name,club)=>result.candidates.find(r=>r.name===name&&r.club===club);
  assert.equal(find("Darren Boughey","Stoke").dateOfBirth,"1970-11-30");
  assert.ok(find("Ken De Mange","Hull"));
  assert.ok(!result.candidates.some(r=>r.name==="Ken DeMange"||r.name==="+Player statistics"));
  assert.equal(find("David Wilson","Man Utd").apps1990_91,null);
  assert.equal(find("Steve Wilson","Hull").membershipBasis,"YTS trainee");
  assert.equal(find("Simon Sheppard","Watford").joinedMonth,"1989-07");
  assert.ok(!find("Steve Berryman","Cambridge"));
  assert.equal(find("Steve Berryman","Exeter").dateJoined,null);
  assert.equal(find("Robbie Earle","Port Vale").dateOfBirth,"1965-01-27");
  assert.equal(find("Robbie Earle","Port Vale").apps1990_91,35);
  assert.ok(!find("Robbie Earle","Wimbledon"));
  assert.ok(find("Mark Draper","Notts County"));
  assert.ok(find("Paul Cox","Notts County"));
  assert.equal(find("Steve Sutton","Nottm Forest").dateOfBirth,"1961-04-16");
  assert.ok(!find("Steve Sutton","Coventry"));
  assert.equal(find("Steve Morgan","Plymouth").dateOfBirth,"1968-09-19");
  assert.equal(find("Steve Morgan","Oldham").dateOfBirth,"1970-12-28");
  assert.ok(!find("Steve Morgan","Rochdale"));
  assert.ok(!result.candidates.some(r=>r.name==="Andy Rowland"||r.name==="Gary Chapmam"||r.name==="Brian Stein"||r.name==="Ivo Staš"));
  assert.equal(find("Danny Hill","Tottenham").membershipBasis,"schoolboy");
  assert.equal(find("Oleksiy Cherednyk","Southampton").dateOfBirth,null);
  assert.equal(find("Andy Morris","Chesterfield").position,"A");
  assert.equal(find("Keith Waugh","Coventry").confidence,"confirmed");
  assert.equal(find("Jan Stejskal","QPR").confidence,"unresolved");
  assert.equal(find("Kenny Veysey","Torquay").position,"GK");
  assert.equal(find("Allen McKnight","West Ham").position,"GK");
  assert.equal(find("Kevin Blackwell","Notts County").position,"GK");
  assert.equal(find("Mel Rees","Watford").position,"GK");
  assert.equal(find("Mel Rees","Watford").dateJoined,null);
  assert.ok(!find("Mel Rees","West Brom"));
  assert.equal(find("Mark Samways","Doncaster").position,"GK");
  assert.equal(find("Barry Siddall","West Brom").position,"GK");
  assert.equal(find("Barry Siddall","West Brom").dateJoined,null);
  assert.equal(find("Barry Siddall","West Brom").apps1990_91,null);
  assert.ok(!find("Barry Siddall","Carlisle"));
  assert.equal(find("Tony Parks","QPR").parentClub,"Brentford");
  assert.equal(find("Tony Parks","QPR").dateJoined,null);
  assert.equal(find("Tony Parks","QPR").apps1990_91,null);
  assert.ok(!find("Tony Parks","Brentford"));
  assert.equal(find("Peter Caldwell","QPR").membershipBasis,"apprentice");
  assert.equal(find("John Schofield","Lincoln").position,"M");
  assert.equal(find("Neil Adams","Oldham").position,"M");
  assert.equal(result.counts.missingDobConflicts,0);
  assert.equal(result.counts.uniqueUndated,2);
  assert.ok(result.clubs.every(c=>c.players>=18),"Supplemental coverage regression");
  for(const [file,content] of Object.entries(render(result))){
    const out=path.join(__dirname,file);
    if(process.argv.includes("--check"))assert.equal(crypto.createHash("sha256").update(fs.readFileSync(out)).digest("hex"),crypto.createHash("sha256").update(content).digest("hex"),file+" does not match regenerated output");
    else fs.writeFileSync(out,content);
  }
  console.log(JSON.stringify(result.counts));
  console.log(result.clubs.filter(c=>c.needsReview).length+" clubs require roster review; no gameplay activation.");
}
if(require.main===module)main();
module.exports={buildOpeningSquads,render};
