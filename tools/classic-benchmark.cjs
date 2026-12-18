'use strict';
// Classic text-match balance benchmark. Usage: node tools/classic-benchmark.cjs [matchesPerCell] [--check]
// Plays the managed club's match engine (matchHalf) for sample clubs in every division against their
// division, opponents using their own set-up (clubSetup), and reports goals, home advantage, formation
// and style points per game, and whether stronger squads win more. --check enforces the FM16 targets.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const c=vm.createContext({console,Math,JSON,Date});
for(const f of ['fm-data.js','fm-squads.js','fm-era.js','fm-match.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c);
const per=Number(process.argv.find(a=>/^\d+$/.test(a)))||6,check=process.argv.includes('--check');
const run=vm.runInContext(`(per)=>{
 const FORMS=Object.keys(FORMATIONS),STYLES=['balanced','attacking','defensive'];
 const xi=(team,div,formation)=>{const p=makeSquad(team,div);if(!pickFormation(p,formation))pickFormation(p,'4-4-2');return p.filter(q=>q.selected);};
 const level=p=>squadLines(p).level;
 let seed=1;
 const play=(team,div,opp,{formation='4-4-2',style='balanced',home=true})=>{
  const mine=xi(team,div,formation),theirAll=makeSquad(opp,div),setup=clubSetup(opp,theirAll,{opponent:level(mine),home:!home});
  if(!pickFormation(theirAll,setup.formation))pickFormation(theirAll,'4-4-2');
  const theirs=theirAll.filter(q=>q.selected),tactics={...normalizeTactics(),style};
  const a=matchHalf({ours:{name:team,players:mine},theirs:{name:opp,players:theirs,tactics:setup.tactics},seed:seed++,tactics,home,half:1});
  const b=matchHalf({ours:{name:team,players:mine},theirs:{name:opp,players:theirs,tactics:setup.tactics},seed:seed++,tactics,home,half:2,startMy:a.myG,startOpp:a.oppG,prior:a.events});
  const ev=a.events.concat(b.events);
  return {my:b.myG,opp:b.oppG,cards:ev.filter(e=>e.kind==='yellow_card').length,reds:ev.filter(e=>e.kind==='red_card').length,injuries:ev.filter(e=>e.kind==='injury').length};
 };
 const pts=r=>r.my>r.opp?3:r.my===r.opp?1:0;
 const out={goals:0,matches:0,home:{pts:0,n:0,gf:0,ga:0},away:{pts:0,n:0,gf:0,ga:0},draws:0,cards:0,reds:0,injuries:0,formation:{},style:{},strength:[]};
 for(const [d,teams] of Object.entries(DIVS)){
  const div=+d,ranked=[...teams].sort((a,b)=>level(xi(b,div,'4-4-2'))-level(xi(a,div,'4-4-2')));
  const sample=[ranked[0],ranked[Math.floor(ranked.length/2)],ranked[ranked.length-1]];
  for(const team of sample){
   for(const opp of teams){if(opp===team)continue;
    for(let i=0;i<per;i++)for(const home of [true,false]){
     const r=play(team,div,opp,{home}),side=home?out.home:out.away;
     side.pts+=pts(r);side.n++;side.gf+=r.my;side.ga+=r.opp;out.goals+=r.my+r.opp;out.matches++;if(r.my===r.opp)out.draws++;out.cards+=r.cards;out.reds+=r.reds;out.injuries+=r.injuries;
     for(const f of FORMS){const k=d+':'+f,x=play(team,div,opp,{formation:f,home});(out.formation[k]??=[0,0]);out.formation[k][0]+=pts(x);out.formation[k][1]++;}
     for(const s of STYLES){const k=d+':'+s,x=play(team,div,opp,{style:s,home});(out.style[k]??=[0,0]);out.style[k][0]+=pts(x);out.style[k][1]++;}
    }
   }
  }
  // Strongest against weakest squad in the division, both venues.
  let strong=0,n=0;for(let i=0;i<per*20;i++)for(const home of [true,false]){strong+=pts(play(ranked[0],div,ranked[ranked.length-1],{home}));n++;}
  out.strength.push([div,strong/n]);
 }
 return out;
}`,c);
const r=run(per),ppg=([p,n])=>+(p/n).toFixed(2);
const summary={matches:r.matches,goalsPerMatch:+(r.goals/r.matches).toFixed(2),homePpg:ppg([r.home.pts,r.home.n]),awayPpg:ppg([r.away.pts,r.away.n]),homeGoals:+(r.home.gf/r.home.n).toFixed(2),awayGoals:+(r.home.ga/r.home.n).toFixed(2),drawRate:+(r.draws/r.matches).toFixed(2),
 yellowsPerMatch:+(r.cards/r.matches).toFixed(2),redsPerMatch:+(r.reds/r.matches).toFixed(3),injuriesPerMatch:+(r.injuries/r.matches).toFixed(3),strongestVsWeakestPpg:Object.fromEntries(r.strength.map(([d,v])=>['D'+d,+v.toFixed(2)]))};
console.log(JSON.stringify(summary,null,1));
const table=(obj)=>{const rows={};for(const [k,v] of Object.entries(obj)){const [d,name]=k.split(':');(rows[name]??={})['D'+d]=ppg(v);}return rows;};
console.log('Formation points per game');console.table(table(r.formation));
console.log('Style points per game');console.table(table(r.style));
if(check){
 const fail=[];
 if(summary.goalsPerMatch<2.3||summary.goalsPerMatch>2.9)fail.push('goals per match '+summary.goalsPerMatch+' outside 2.3–2.9');
 if(summary.homePpg-summary.awayPpg<.25)fail.push('home advantage too small');
 // No formation may be best in every division by a clear margin, and none may be far behind everywhere.
 const forms=table(r.formation);for(const [f,row] of Object.entries(forms)){const v=Object.values(row);const others=Object.entries(forms).filter(([g])=>g!==f).map(([,o])=>o);
  if(Object.keys(row).every(d=>others.every(o=>row[d]>o[d]+.05)))fail.push(f+' is clearly best in every division');
  if(Object.keys(row).every(d=>others.every(o=>row[d]<o[d]-.2)))fail.push(f+' is far worst in every division');}
 for(const [d,v] of r.strength)if(v<1.7)fail.push('Division '+d+' strongest squad earns only '+v.toFixed(2)+' ppg against the weakest');
 if(summary.yellowsPerMatch<.8||summary.yellowsPerMatch>3)fail.push('yellow cards per match '+summary.yellowsPerMatch);
 if(fail.length){console.error('FAIL\n'+fail.join('\n'));process.exit(1);}
 console.log('Classic benchmark targets met');
}
