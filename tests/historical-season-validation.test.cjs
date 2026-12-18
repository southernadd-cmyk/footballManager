'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {validateHistoricalSeasons}=require('../research/validate-historical-seasons.cjs');

for(const seed of [199091,947381])test('all historical candidate squads complete a season (seed '+seed+')',()=>{
 const {clubs,summary}=validateHistoricalSeasons(seed);
 assert.equal(summary.clubs,92);
 assert.equal(summary.leagueMatches,4072);
 assert.equal(summary.stressEvents,184);
 assert.ok(summary.cupMatches>0&&summary.substitutions>0&&summary.restoreChecks>0);
 assert.equal(summary.activationAllowed,false);
 assert.ok(summary.releaseBlockers.includes('source-reuse-permission-unconfirmed'));
 assert.ok(clubs.every(c=>c.openingPlayers>=11&&c.openingKeepers>=1&&c.restoreChecks>=1));
 assert.ok(clubs.filter(c=>c.openingKeepers===1).every(c=>c.emergencyCover>=1));
});
