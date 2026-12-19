'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {validateHistoricalSeasons}=require('../research/validate-historical-seasons.cjs');

// One seed on every pull request (about 17 s); main also runs the second (FM_HISTORICAL_SEEDS=947381).
const seeds=(process.env.FM_HISTORICAL_SEEDS||'199091').split(',').map(Number);
for(const seed of seeds)test('every club completes a season with its 1990/91 squad (seed '+seed+')',()=>{
 const {clubs,summary}=validateHistoricalSeasons(seed);
 assert.equal(summary.clubs,92);
 assert.equal(summary.historicalPlayers,2023,'every reviewed real player is in a squad');
 assert.equal(summary.leagueMatches,4072);
 assert.equal(summary.stressEvents,184);
 assert.ok(summary.cupMatches>0&&summary.substitutions>0&&summary.restoreChecks>0);
 assert.ok(clubs.every(c=>c.historicalPlayers>=17&&c.restoreChecks>=1));
 // Clubs with one researched keeper are the ones the academy has to cover.
 assert.ok(clubs.filter(c=>c.historicalKeepers<2).every(c=>c.academyPlayers>=1));
 assert.ok(summary.clubsWithOneRealKeeper.length>0);
});
