// Achievements for the Switch Game Hub (switch/docs/game-achievements.md), worked out from the career
// itself whenever it is saved. The list players see is in hub.config.json. The hub ignores repeats.
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();
 else root.FMAchievements=factory();
})(typeof self!=='undefined'?self:this,function(){
 'use strict';
 function earned(st){
  if(!st)return [];
  const past=st.history||[],out=[],cup=key=>st.cups?.[key]?.winner===st.teamName||past.some(h=>h.cups?.[key]===st.teamName);
  if((st.results||[]).some(r=>r.f>r.a))out.push('first-win');
  if(past.length)out.push('full-season');
  // Division 1 has nowhere to go up to; elsewhere the top two are promoted.
  if(past.some(h=>h.division>1&&h.position<=2))out.push('promoted');
  if(past.some(h=>h.position===1))out.push('champions');
  if(past.some(h=>h.position===1&&h.division===1))out.push('top-of-the-land');
  if(cup('league'))out.push('league-cup');
  if(cup('fa'))out.push('fa-cup');
  return out;
 }
 // Only for a hub player's own career, and each one once a visit.
 const sent=new Set();
 function send(ids,profile,win){
  if(profile?.mode!=='profile'||!win||win.parent===win)return;
  for(const id of ids)if(!sent.has(id)){sent.add(id);try{win.parent.postMessage({type:'hub-achievement-unlocked',achievementId:id},win.location.origin);}catch(_){}}
 }
 return {earned,send};
});
