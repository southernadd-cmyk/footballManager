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
  ['tactics',()=>showTactics()],['tactical presets',()=>showTacticalPresets(nextMatch())],
  ['preset review, protect',()=>showTacticalPresets(nextMatch(),TACTICAL_PRESETS[1])],['preset review, chase',()=>showTacticalPresets(nextMatch(),TACTICAL_PRESETS[2])],['season end',()=>showSeasonEnd()],['season league',()=>{showSeasonEnd();press('Around the league');}],
  ['club picker',()=>showTeamSelect()],['formations',()=>showFormations()],['latest scores',()=>showLatestScores()],
  ['suggested releases',()=>showTrimPlan()],['transfer offer',()=>showOffer(ensureMarket().list[0]?.id)],
  ['season end, 20 seasons',()=>withHistory(()=>showSeasonEnd())],
  ['season league, 20 seasons',()=>withHistory(()=>{showSeasonEnd();press('Around the league');})],
  ['settings',()=>showSettings(showStart)],['settings, reset armed',()=>{showSettings(showStart);press('Reset progress');}],
  ['how to play',()=>showHowTo()],['how to play, page 2',()=>showHowTo(1)],['game closed',()=>{const was=window.speak;exitGame();window.speak=was;}],
  ['start season confirm',()=>{showSeasonEnd();press('Start season '+(ST.season+1));}],
  ['release confirm',()=>{showTrimPlan();const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/^Release (this player|these)/.test(x.textContent));b?.click();}],
  ['pick team, 12 defenders',()=>withBigSquad(()=>{showSquad(true);press('Next: Defenders');})],
  ['pick team, 12 defenders, last part',()=>withBigSquad(()=>{showSquad(true);press('Next: Defenders');for(let i=0;i<6;i++)press('More defenders');})],
 ];
 // A big squad: twelve defenders, as transfers can leave. The squad is put back straight away; the
 // drawn screen still shows the extra players when it is measured.
 function withBigSquad(open){
  const saved=ST.players,d=saved.filter(p=>p.role==='D');
  ST.players=saved.concat(Array.from({length:Math.max(0,12-d.length)},(_,i)=>({...d[i%d.length],id:'audit-'+i,name:'Audit Defender '+(i+1),selected:false})));
  try{open();}finally{ST.players=saved;}
 }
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
 // layoutAudit() checks the current display; layoutAudit({modes:true}) also checks high contrast and
 // large text, putting the display back as it was afterwards.
 window.layoutAuditScreens=screens;
 window.layoutAudit=function(options={}){
  if(typeof gameStore!=='undefined'){gameStore.setItem=()=>{};gameStore.removeItem=()=>{};}
  const speakWas=window.speak;window.speak=()=>{};
  const root=document.documentElement,classWas=root.className;
  const modes=options.modes?[['standard',''],['high contrast','hc'],['large text','large-text'],['both','hc large-text']]:[[null,null]];
  const failures=[];
  try{
   for(const [mode,cls] of modes){
    if(cls!==null)root.className=classWas.replace(/\b(hc|large-text)\b/g,'').trim()+' '+cls;
    for(const [name,open] of screens()){
     const label=(mode?mode+' · ':'')+name;
     try{open();}catch(e){failures.push(label+': error '+e.message);continue;}
     const m=measure();
     if(m.over||m.wide||m.off)failures.push(`${label}: ${m.over}px over, ${m.wide}px wide, ${m.off}/${m.buttons} buttons off screen`);
    }
   }
  }finally{window.speak=speakWas;root.className=classWas;}
  return {size:innerWidth+'x'+innerHeight,zoomText:getComputedStyle(document.documentElement).fontSize,failures};
 };
})();
