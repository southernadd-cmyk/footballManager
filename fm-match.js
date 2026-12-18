'use strict';
// FR04 / US08 / US09: causal, deterministic half simulation. Presentation consumes events.
// FM16: each side's expected goals come from line quality, the formation's shape, the midfield battle,
// both sides' tactics, venue and morale; goals, chances, cards and injuries are then drawn from those
// rates and told as highlights. Provisional game-balance figures, documented in docs/FM16-MATCH-BALANCE.md.
function matchRng(seed){let state=seed>>>0;return ()=>{state=(state+0x6D2B79F5)>>>0;let x=state;x=Math.imul(x^(x>>>15),x|1);x^=x+Math.imul(x^(x>>>7),x|61);return ((x^(x>>>14))>>>0)/4294967296;};}
const CLASSIC={
 base:1.22,           // expected goals per side per match between equal sides on neutral ground
 spread:1.8,          // power of the attack-to-defence quality ratio (ratios, so it works at every division's skill level)
 home:1.16,away:.86,  // venue multipliers
 forward:.08,back:.08,middle:.04, // per player away from 4-4-2 in attack, defence and midfield
 cap:3,               // most expected goals a side can have in a match
 possession:.5,       // how much the midfield battle moves expected goals (share .5 = no change)
 yellow:.55,red:.012,injury:.05   // per side per half
};
// How one side's set-up turns into attacking and defensive multipliers.
function classicShape(players,tactics,oppPlayers,oppTactics){
 const t=normalizeTactics(tactics),count=r=>players.filter(p=>p.role===r).length;
 const nD=count('D'),nM=count('M'),nA=count('A');
 const lines=sideLines(players),opp=sideLines(oppPlayers);
 const ratio=(a,b)=>(a-b)/Math.max(1,a+b);
 let own=1+CLASSIC.forward*(nA-2)+CLASSIC.middle*(nM-4),allow=1-CLASSIC.back*(nD-4)-CLASSIC.middle*(nM-4);
 if(t.style==='attacking'){own*=1.15;allow*=1.12;}else if(t.style==='defensive'){own*=.85;allow*=.87;}
 // Passing suits a stronger midfield (short, ground) or a stronger front line against their defence (long, high).
 if(t.length==='short')own*=1+.22*ratio(lines.midfield,opp.midfield);
 else if(t.length==='long')own*=1+.22*ratio(opp.midfield,lines.midfield)+.12*ratio(lines.attack,opp.defence);
 if(t.height==='ground')own*=1+.14*ratio(lines.midfield,opp.midfield);
 else if(t.height==='high')own*=1+.14*ratio(lines.attack,opp.defence);
 if(t.marking==='man')allow*=.92;
 return {own,allow,lines,man:t.marking==='man'};
}
// Line quality on the skill scale (average, so a line is not stronger just for having more players) and
// midfield weight (more midfielders win more of the ball, with diminishing returns).
function sideLines(players){
 const q=p=>p.skill*(.5+p.energy/40),mean=r=>{const l=players.filter(p=>p.role===r);return l.length?l.reduce((s,p)=>s+q(p),0)/l.length:0;};
 const a=mean('A'),m=mean('M'),d=mean('D'),gk=mean('GK'),nM=players.filter(p=>p.role==='M').length;
 return {attack:.65*a+.35*m,defence:.65*d+.35*gk,midfield:m*Math.sqrt(Math.max(1,nM)/4)*4};
}
function classicExpectedGoals({ours,theirs,tactics,home,morale,missing}){
 const my=classicShape(ours.players,tactics,theirs.players,theirs.tactics),op=classicShape(theirs.players,theirs.tactics,ours.players,tactics);
 const share=my.lines.midfield/Math.max(1,my.lines.midfield+op.lines.midfield);
 const ball=s=>1+CLASSIC.possession*(s-.5)*2*.4;
 const venue={my:home===true?CLASSIC.home:home===false?CLASSIC.away:1,opp:home===true?CLASSIC.away:home===false?CLASSIC.home:1};
 // A side down to ten men creates less and allows more.
 const short={my:Math.pow(.8,missing.my)*Math.pow(1.15,missing.opp),opp:Math.pow(.8,missing.opp)*Math.pow(1.15,missing.my)};
 // Capped so a mismatch is a heavy defeat, not a cricket score.
 const xg=(a,d,own,allow,s,v,m)=>Math.min(CLASSIC.cap,CLASSIC.base*Math.pow(Math.max(.5,a)/Math.max(.5,d),CLASSIC.spread)*own*allow*ball(s)*v*m);
 return {
  my:xg(my.lines.attack,op.lines.defence,my.own,op.allow,share,venue.my,short.my)*(1+(morale-10)*.012),
  opp:xg(op.lines.attack,my.lines.defence,op.own,my.allow,1-share,venue.opp,short.opp),
  share,man:{my:my.man,opp:op.man}
 };
}
function matchHalf({ours,theirs,half=1,startMy=0,startOpp=0,seed=1,tactics={},home=null,morale=10,prior=[]}){
 const rng=matchRng(seed),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),pick=a=>a[Math.floor(rng()*a.length)];
 const poisson=l=>{const limit=Math.exp(-l);let k=0,p=rng();while(p>limit&&k<12){p*=rng();k++;}return k;};
 // Players sent off or badly injured earlier in the match take no further part.
 const gone=new Set(prior.filter(e=>e.kind==='red_card'||(e.kind==='injury'&&e.outcome==='forced')).map(e=>e.actorId));
 const missing={my:prior.filter(e=>e.kind==='red_card'&&e.side==='my').length,opp:prior.filter(e=>e.kind==='red_card'&&e.side==='opp').length};
 const booked=new Set(prior.filter(e=>e.kind==='yellow_card').map(e=>e.actorId));
 const sides={my:{...ours,players:ours.players.filter(p=>!gone.has(p.id))},opp:{...theirs,players:theirs.players.filter(p=>!gone.has(p.id))}},other=s=>s==='my'?'opp':'my';
 for(const s of ['my','opp'])if(!sides[s].players.length)sides[s].players=(s==='my'?ours:theirs).players;
 const role=(s,r)=>sides[s].players.filter(p=>p.role===r);
 // `not` is the player on the ball, so nobody passes to himself.
 const actor=(s,roles,not)=>{const others=sides[s].players.filter(p=>p!==not),list=others.filter(p=>roles.includes(p.role));return pick(list.length?list:others.length?others:sides[s].players);};
 const q=p=>p.skill*(.5+p.energy/40);
 const xg=classicExpectedGoals({ours:sides.my,theirs:sides.opp,tactics,home,morale,missing});
 const t=normalizeTactics(tactics);
 const events=[];let ms=startMy,os=startOpp,seq=0;
 const point=(s,x,y)=>({x:s==='my'?x:1-x,y});
 function emit(min,kind,side,p,target,from,to,outcome,text){
  if(kind==='goal'){if(side==='my')ms++;else os++;}
  events.push({id:half+':'+(++seq),min,sequence:seq,kind,type:kind==='goal'?(side==='my'?'goal':'opp-goal'):'n',side,actorId:p.id,actorName:p.name,targetId:target?.id??null,targetName:target?.name??null,from,to,outcome,text,ms,os});
 }
 // Draw what happens this half: goals and other chances from expected goals, then turnovers to fill the story.
 const plan=[];
 const minute=()=>(half===2?46:1)+Math.floor(rng()*45);
 for(const s of ['my','opp']){
  const rate=(s==='my'?xg.my:xg.opp)/2;
  for(let i=poisson(rate);i>0;i--)plan.push({min:minute(),side:s,end:'goal'});
  for(let i=poisson(rate*1.6+.45);i>0;i--)plan.push({min:minute(),side:s,end:'chance'});
  for(let i=poisson(CLASSIC.yellow*(xg.man[s]?1.2:1));i>0;i--)plan.push({min:minute(),side:s,end:'yellow'});
  if(rng()<CLASSIC.red)plan.push({min:minute(),side:s,end:'red'});
  if(rng()<CLASSIC.injury)plan.push({min:minute(),side:s,end:'injury'});
 }
 const turnovers=1+poisson(1.2);
 for(let i=0;i<turnovers;i++)plan.push({min:minute(),side:rng()<xg.share?'my':'opp',end:'turnover'});
 plan.sort((a,b)=>a.min-b.min);
 for(const {min,side,end} of plan){
  const def=other(side);
  if(end==='yellow'||end==='red'||end==='injury'){
   // Referees rarely book the same player twice: most cautions go to someone not yet booked.
   const unbooked=sides[side].players.filter(x=>!booked.has(x.id)&&x.role!=='GK');
   const p=end==='yellow'&&unbooked.length&&rng()<.92?pick(unbooked):end==='injury'?actor(side,['D','M','A']):actor(side,['D','M']),at=point(def,.4+rng()*.3,.15+rng()*.7);
   if(end==='injury'){const forced=rng()<.4;emit(min,'injury',side,p,null,at,at,forced?'forced':'minor',p.name+(forced?' is injured and cannot carry on.':' takes a knock but plays on.'));if(forced)sides[side].players=sides[side].players.filter(x=>x!==p);continue;}
   if(end==='yellow'&&!booked.has(p.id)){booked.add(p.id);emit(min,'yellow_card',side,p,null,at,at,'caution',p.name+' is booked for '+sides[side].name+'.');continue;}
   // A second booking, or a serious foul, is a sending-off.
   const second=end==='yellow';
   emit(min,'red_card',side,p,null,at,at,second?'second_yellow':'serious_foul_play',p.name+(second?' is shown a second yellow card and sent off!':' is sent off for a serious foul!'));
   sides[side].players=sides[side].players.filter(x=>x!==p);continue;
  }
  let p=actor(side,['D','M']),at=point(side,.34,.2+rng()*.6);
  emit(min,'possession',side,p,null,at,at,'control',p.name+' controls the ball for '+sides[side].name+'.');
  const passes=1+Math.floor(rng()*2);
  for(let i=0;i<passes;i++){
   const last=i===passes-1,target=point(side,.49+i*.20,.18+rng()*.64);
   if(end==='turnover'&&last){
    const defender=actor(def,['D','M']),kind=rng()<.55?'interception':'tackle';
    emit(min,kind,def,defender,p,at,target,'turnover',defender.name+(kind==='tackle'?' tackles ':' intercepts a pass from ')+p.name+'.');break;
   }
   const receiver=actor(side,last?['A']:['M','A'],p);
   const passType=side==='my'&&t.height==='high'?'cross':side==='my'&&t.length==='long'?'long pass':'pass';
   emit(min,passType==='cross'?'cross':'pass',side,p,receiver,at,target,'complete',p.name+' '+(passType==='cross'?'crosses':passType==='long pass'?'plays a long pass':'passes')+' to '+receiver.name+'.');
   p=receiver;at=target;
  }
  if(end==='turnover')continue;
  const keeper=role(def,'GK')[0]||actor(def,['D']);
  // A better keeper saves more of the chances that are not goals; the rest go wide.
  const outcome=end==='goal'?'goal':rng()<clamp(.5+(q(keeper)-q(p))*.02,.3,.75)?'save':'miss';
  const goal=point(side,.99,.5),wide=point(side,1,.12);
  emit(min,'shot',side,p,keeper,at,outcome==='miss'?wide:goal,'attempt',p.name+' shoots for '+sides[side].name+'!');
  if(outcome==='goal')emit(min,'goal',side,p,keeper,at,goal,'scored','GOAL! '+p.name+' scores for '+sides[side].name+'!');
  else if(outcome==='save')emit(min,'save',def,keeper,p,goal,goal,'saved',keeper.name+' saves the shot from '+p.name+'.');
  else emit(min,'miss',side,p,null,at,wide,'wide',p.name+' shoots wide.');
 }
 return {events,myG:ms,oppG:os,seed:seed>>>0};
}
