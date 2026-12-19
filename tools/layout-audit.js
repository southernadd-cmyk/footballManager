// No-scroll layout audit (docs/NO-SCROLL-LAYOUT.md). Paste into the browser console on a loaded
// career (or load with `await import('/tools/layout-audit.js')`), resize to each hub audit size and
// run `layoutAudit()`. It opens every screen and reports any page overflow, sideways overflow or
// visible button below the fold. It changes no save: storage writes are switched off first.
(function(){
 const screens=()=>[
  ['start',()=>showStart()],['hub',()=>showHub()],['squad',()=>showSquad()],['pick team',()=>showSquad(true)],
  ['table',()=>showTable()],['fixtures',()=>showFixtures()],['transfers',()=>showTransfers()],['finances',()=>showFinances()],
  ['cups',()=>showCups()],['cup draw',()=>showCupDraw(Object.keys(CUP_NAMES)[0])],['news',()=>showNews()],
  ['pre-match',()=>showPreMatch()],['pre-match report',()=>{showPreMatch();press('Opposition report');}],
  ['contracts',()=>showContracts()],['top scorers',()=>showTopScorers()],['player',()=>showPlayer(ST.players[0].id)],
  ['tactics',()=>showTactics()],['season end',()=>showSeasonEnd()],['season league',()=>{showSeasonEnd();press('Around the league');}],
  ['club picker',()=>showTeamSelect()],['formations',()=>showFormations()],['latest scores',()=>showLatestScores()],
  ['suggested releases',()=>showTrimPlan()],['transfer offer',()=>showOffer(ensureMarket().list[0]?.id)],
  ['season end, 20 seasons',()=>withHistory(()=>showSeasonEnd())],
  ['season league, 20 seasons',()=>withHistory(()=>{showSeasonEnd();press('Around the league');})],
 ];
 // A long career: twenty past seasons in the club history, put back afterwards.
 function withHistory(open){
  const saved=ST.history;
  ST.history=Array.from({length:20},(_,i)=>({season:i+1,division:1+i%4,position:1+i%20,points:60,honours:i%5?[]:['Division '+(1+i%4)+' champions']}));
  try{open();}finally{ST.history=saved;}
 }
 function press(label){[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.trim()===label)?.click();}
 function measure(){
  const se=document.scrollingElement,buttons=[...document.querySelectorAll('button')].filter(b=>b.offsetParent);
  return {over:Math.max(0,se.scrollHeight-innerHeight),wide:Math.max(0,se.scrollWidth-innerWidth),
   off:buttons.filter(b=>b.getBoundingClientRect().bottom>innerHeight+0.5).length,buttons:buttons.length};
 }
 window.layoutAudit=function(){
  if(typeof gameStore!=='undefined')gameStore.setItem=()=>{};
  const speakWas=window.speak;window.speak=()=>{};
  const failures=[];
  try{
   for(const [name,open] of screens()){
    try{open();}catch(e){failures.push(name+': error '+e.message);continue;}
    const m=measure();
    if(m.over||m.wide||m.off)failures.push(`${name}: ${m.over}px over, ${m.wide}px wide, ${m.off}/${m.buttons} buttons off screen`);
   }
  }finally{window.speak=speakWas;}
  return {size:innerWidth+'x'+innerHeight,zoomText:getComputedStyle(document.documentElement).fontSize,failures};
 };
})();
