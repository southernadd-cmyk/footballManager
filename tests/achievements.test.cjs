'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const A=require('../fm-achievements.js'),{siteFiles}=require('../tools/build-site.cjs');
const listed=JSON.parse(fs.readFileSync('hub.config.json','utf8').replace(/^\uFEFF/,'')).achievements.map(a=>a.id);
const career=change=>({teamName:'Us',results:[],history:[],cups:{fa:{winner:null},league:{winner:null}},...change});
const season=change=>({division:4,position:12,cups:{fa:'Them',league:'Them'},...change});
test('a new career has earned nothing, and an old save without records does not fail',()=>{assert.deepEqual(A.earned(career()),[]);assert.deepEqual(A.earned({teamName:'Us'}),[]);assert.deepEqual(A.earned(null),[]);});
test('matches, seasons and cups earn achievements',()=>{
 assert.deepEqual(A.earned(career({results:[{f:1,a:1},{f:0,a:2}]})),[]);
 assert.deepEqual(A.earned(career({results:[{f:2,a:1}]})),['first-win']);
 assert.deepEqual(A.earned(career({history:[season()]})),['full-season']);
 assert.deepEqual(A.earned(career({history:[season({position:2})]})),['full-season','promoted']);
 assert.deepEqual(A.earned(career({history:[season({division:1,position:2})]})),['full-season']);
 assert.deepEqual(A.earned(career({history:[season({division:1,position:1})]})),['full-season','champions','top-of-the-land']);
 assert.deepEqual(A.earned(career({cups:{fa:{winner:'Us'},league:{winner:'Them'}}})),['fa-cup']);
 assert.deepEqual(A.earned(career({history:[season({cups:{fa:'Them',league:'Us'}})]})),['full-season','league-cup']);
});
test('sent once, to the hub, for a hub player only',()=>{
 const got=[],win={location:{origin:'https://x'},parent:{postMessage:(m,o)=>got.push([m.achievementId,o])}};
 A.send(['first-win'],{mode:'standalone'},win);A.send(['first-win'],{mode:'invalid'},win);assert.deepEqual(got,[]);
 A.send(['first-win'],{mode:'profile'},win);A.send(['first-win','champions'],{mode:'profile'},win);
 assert.deepEqual(got,[['first-win','https://x'],['champions','https://x']]);
});
test('every one is in the hub listing, and the file is published',()=>{
 const all=A.earned(career({results:[{f:1,a:0}],history:[season({division:1,position:1}),season({position:1})],cups:{fa:{winner:'Us'},league:{winner:'Us'}}}));
 assert.deepEqual([...all,'new-signing'].sort(),[...listed].sort());assert.ok(siteFiles().includes('fm-achievements.js'));
});
