'use strict';
// FR04 / US08 / US09: causal, deterministic half simulation. Presentation consumes events.
function matchRng(seed){let state=seed>>>0;return ()=>{state=(state+0x6D2B79F5)>>>0;let x=state;x=Math.imul(x^(x>>>15),x|1);x^=x+Math.imul(x^(x>>>7),x|61);return ((x^(x>>>14))>>>0)/4294967296;};}
function matchHalf({ours,theirs,half=1,startMy=0,startOpp=0,seed=1,tactics={},home=null,morale=10}){
 const rng=matchRng(seed),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),pick=a=>a[Math.floor(rng()*a.length)];
 const sides={my:ours,opp:theirs},other=s=>s==='my'?'opp':'my';
 const role=(s,r)=>sides[s].players.filter(p=>p.role===r);
 // `not` is the player on the ball, so nobody passes to himself.
 const actor=(s,roles,not)=>{const others=sides[s].players.filter(p=>p!==not),list=others.filter(p=>roles.includes(p.role));return pick(list.length?list:others.length?others:sides[s].players);};
 const avg=p=>p.skill*(.5+p.energy/40);
 const strengths=s=>({attack:strength(sides[s].players,'A'),midfield:strength(sides[s].players,'M'),defence:strength(sides[s].players,'D')+strength(sides[s].players,'GK')});
 const my=strengths('my'),opp=strengths('opp'),t=normalizeTactics(tactics),adj=tacticalStrength(my.attack,my.midfield,my.defence,opp,t);
 const power={my:{attack:adj.attack*(home===true?1.08:1)*(1+(morale-10)*.012),defence:adj.defence*(home===true?1.04:1),midfield:my.midfield},opp:{attack:(opp.attack+opp.midfield*.4)*(home===false?1.08:1),defence:opp.defence+opp.midfield*.4,midfield:opp.midfield}};
 const events=[];let ms=startMy,os=startOpp,seq=0;
 const point=(s,x,y)=>({x:s==='my'?x:1-x,y});
 function emit(min,kind,side,p,target,from,to,outcome,text){
  if(kind==='goal'){if(side==='my')ms++;else os++;}
  events.push({id:half+':'+(++seq),min,sequence:seq,kind,type:kind==='goal'?(side==='my'?'goal':'opp-goal'):'n',side,actorId:p.id,actorName:p.name,targetId:target?.id??null,targetName:target?.name??null,from,to,outcome,text,ms,os});
 }
 // Each highlight is one possession; successful build-up can create a shot, and only a shot can produce a goal.
 const opportunities=5+Math.floor(rng()*3);
 const minutes=Array.from({length:opportunities},()=> (half===2?46:1)+Math.floor(rng()*45)).sort((a,b)=>a-b);
 for(const min of minutes){
  const possession=clamp(power.my.midfield/(power.my.midfield+power.opp.midfield||1),.25,.75);
  const side=rng()<possession?'my':'opp',def=other(side);
  let p=actor(side,['D','M']),at=point(side,.34,.2+rng()*.6);
  emit(min,'possession',side,p,null,at,at,'control',p.name+' controls the ball for '+sides[side].name+'.');
  const passes=1+Math.floor(rng()*2);
  let stopped=false;
  for(let i=0;i<passes;i++){
   const receiver=actor(side,i===passes-1?['A']:['M','A'],p);
   const target=point(side,.49+i*.20,.18+rng()*.64);
   const passType=side==='my'&&t.height==='high'?'cross':side==='my'&&t.length==='long'?'long pass':'pass';
   const success=clamp(.77+(avg(p)-10)*.016+(power[side].midfield-power[def].midfield)*.0015,.48,.93);
   if(rng()>success){
    const defender=actor(def,['D','M']),kind=rng()<.55?'interception':'tackle';
    emit(min,kind,def,defender,p,at,target,'turnover',defender.name+(kind==='tackle'?' tackles ':' intercepts a pass from ')+p.name+'.');stopped=true;break;
   }
   emit(min,passType==='cross'?'cross':'pass',side,p,receiver,at,target,'complete',p.name+' '+(passType==='cross'?'crosses':passType==='long pass'?'plays a long pass':'passes')+' to '+receiver.name+'.');
   p=receiver;at=target;
  }
  if(stopped)continue;
  const keeper=role(def,'GK')[0]||actor(def,['D']);
  const ratio=power[side].attack/(power[side].attack+power[def].defence||1);
  const chance=clamp(.23+(ratio-.5)*.6+(avg(p)-avg(keeper))*.012,.06,.55);
  const goal=point(side,.99,.5),roll=rng(),outcome=roll<chance?'goal':roll<chance+.42?'save':'miss';
  const end=outcome==='miss'?point(side,1,.12):goal;
  emit(min,'shot',side,p,keeper,at,end,'attempt',p.name+' shoots for '+sides[side].name+'!');
  if(outcome==='goal')emit(min,'goal',side,p,keeper,at,goal,'scored','GOAL! '+p.name+' scores for '+sides[side].name+'!');
  else if(outcome==='save')emit(min,'save',def,keeper,p,goal,goal,'saved',keeper.name+' saves the shot from '+p.name+'.');
  else emit(min,'miss',side,p,null,at,end,'wide',p.name+' shoots wide.');
 }
 return {events,myG:ms,oppG:os,seed:seed>>>0};
}
