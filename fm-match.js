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

 // FM25 commentary: the kind of chance, its build-up and its words, from a stream of its own.
 const say=matchRng((seed^0x5bd1e995)>>>0),vary=a=>a[Math.floor(say()*a.length)],team=s=>sides[s].name;
 const goalsBy=new Map();for(const e of prior)if(e.kind==='goal')goalsBy.set(e.actorId,(goalsBy.get(e.actorId)||0)+1);
 const best=(s,roles,not)=>{const l=sides[s].players.filter(x=>roles.includes(x.role)&&x!==not);return l.length?l.reduce((a,b)=>q(b)>q(a)?b:a):actor(s,roles,not);};
 const someone=(s,roles,not)=>{const l=sides[s].players.filter(x=>roles.includes(x.role)&&x!==not);return l.length?vary(l):actor(s,roles,not);};
 // How often each kind of chance comes, shaped by the attacking side's passing.
 function chanceKind(side,end){
  const tt=side==='my'?t:normalizeTactics(sides.opp.tactics||{});
  const w={open:34,cross:16,corner:13,free_kick:6,long_shot:12,through:9,penalty:end==='goal'?8:2};
  if(tt.height==='high'){w.cross*=1.8;w.corner*=1.2;}else if(tt.height==='ground'){w.open*=1.3;w.cross*=.6;}
  if(tt.length==='long'){w.through*=2;w.long_shot*=1.2;}else if(tt.length==='short'){w.open*=1.3;w.through*=.7;}
  let r=say()*Object.values(w).reduce((a,b)=>a+b,0);for(const [k,v] of Object.entries(w)){r-=v;if(r<0)return k;}return 'open';
 }
 function openPlay(min,side,chain){
  const [first,...rest]=chain;let from=first;
  emit(min,'possession',side,first.p,null,first.at,first.at,'control',vary([first.p.name+' brings the ball forward for '+team(side)+'.',team(side)+' build from the back through '+first.p.name+'.',first.p.name+' wins the ball for '+team(side)+'.']));
  const style=side==='my'&&t.height==='high'?'cross':side==='my'&&t.length==='long'?'long':'pass';
  for(const step of rest){
   emit(min,style==='cross'?'cross':'pass',side,from.p,step.p,from.at,step.at,'complete',style==='cross'?from.p.name+' crosses for '+step.p.name+'.':style==='long'?from.p.name+' hits a long ball towards '+step.p.name+'.':vary([from.p.name+' passes to '+step.p.name+'.',from.p.name+' finds '+step.p.name+'.',from.p.name+' plays it into '+step.p.name+'.']));
   from=step;
  }
 }
 // Builds up to the shot and says it; returns who shoots, from where, and how.
 function chance(min,side,chain,keeper,end){
  const def=other(side),kind=chanceKind(side,end),last=chain.at(-1);
  const box=(x,y)=>point(side,x,clamp(y,.02,.98)),wing=say()<.5?.08:.92,flank=wing<.5?'left':'right';
  let shooter=last.p,at=last.at,way='shot',text,assist=null;
  if(kind==='open'||kind==='through'&&chain.length<2){
   openPlay(min,side,chain);
   if(say()<.3){way='one_on_one';at=box(.88,.4+say()*.2);text=vary([shooter.name+' is clean through on goal!',shooter.name+' gets in behind and only the keeper to beat!']);}
   else{at=box(.8+say()*.08,.3+say()*.4);text=vary([shooter.name+' shoots from the edge of the box!',shooter.name+' turns and shoots!',shooter.name+' tries a low shot!']);}
   if(chain.length>1)assist=chain.at(-2).p;
  }else if(kind==='through'){
   const passer=chain[0].p;emit(min,'pass',side,passer,shooter,chain[0].at,box(.82,.5),'complete',vary([passer.name+' plays a long ball over the top for '+shooter.name+'.',passer.name+' sends '+shooter.name+' clear with a pass over the top.']));
   way='one_on_one';at=box(.88,.42+say()*.16);assist=passer;text=vary([shooter.name+' is through on goal for '+team(side)+'!',shooter.name+' races clear, one on one with '+keeper.name+'!']);
  }else if(kind==='cross'){
   const crosser=someone(side,['M','D'],shooter);emit(min,'possession',side,crosser,null,box(.75,wing),box(.75,wing),'control',crosser.name+' gets down the '+flank+' for '+team(side)+'.');
   emit(min,'cross',side,crosser,shooter,box(.9,wing),box(.92,.5),'complete',vary([crosser.name+' whips in a cross.',crosser.name+' curls a cross into the box.',crosser.name+' crosses from the '+flank+'.']));
   way='header';at=box(.92,.42+say()*.16);assist=crosser;text=vary([shooter.name+' rises to head it towards goal!',shooter.name+' meets it with a header!']);
  }else if(kind==='corner'){
   const taker=best(side,['M','A']);shooter=say()<.4?someone(side,['D']):someone(side,['A'],taker);
   emit(min,'corner',side,taker,null,box(1,wing<.5?0:1),box(.94,.5),'corner',vary(['Corner to '+team(side)+'. '+taker.name+' swings it in.',team(side)+' win a corner, and '+taker.name+' takes it.']));
   way='header';at=box(.93,.4+say()*.2);assist=taker;text=vary([shooter.name+' gets above his marker and heads at goal!',shooter.name+' climbs highest to meet the corner!']);
  }else if(kind==='free_kick'){
   const fouler=someone(def,['D','M']),victim=last.p,spot=box(.76+say()*.06,.3+say()*.4);shooter=best(side,['M','A']);
   emit(min,'foul',def,fouler,victim,spot,spot,'foul',vary(['Foul by '+fouler.name+' on '+victim.name+', twenty-five yards out. Free kick to '+team(side)+'.',fouler.name+' brings down '+victim.name+' on the edge of the area. Free kick to '+team(side)+'.']));
   way='free_kick';at=spot;text=vary([shooter.name+' steps up and curls the free kick over the wall!',shooter.name+' strikes the free kick!']);
  }else if(kind==='long_shot'){
   shooter=someone(side,['M'],null);at=box(.7+say()*.05,.3+say()*.4);way='long_shot';
   text=vary([shooter.name+' tries his luck from thirty yards!',shooter.name+' lets fly from long range!']);
  }else{
   const fouler=someone(def,['D']),victim=last.p,spot=box(.885,.5);shooter=best(side,['A','M']);
   emit(min,'penalty',def,fouler,victim,box(.9,.4+say()*.2),spot,'penalty_foul',vary([fouler.name+' brings down '+victim.name+' in the box. Penalty to '+team(side)+'!',victim.name+' goes down under '+fouler.name+'\'s challenge. The referee points to the spot! Penalty to '+team(side)+'!']));
   way='penalty';at=spot;text=shooter.name+' steps up to take the penalty.';
  }
  return {shooter,at,way,text,assist,kind};
 }
 function finishChance(min,side,{shooter:p,at,way,text,assist},keeper,outcome){
  const def=other(side),goal=point(side,.99,.4+say()*.2),wide=point(side,1,say()<.5?.12:.88);
  emit(min,'shot',side,p,keeper,at,outcome==='miss'?wide:goal,way,text);
  if(outcome==='goal'){
   const was=side==='my'?ms-os:os-ms;emit(min,'goal',side,p,keeper,at,goal,'scored','');const e=events.at(-1);
   const n=(goalsBy.get(p.id)||0)+1;goalsBy.set(p.id,n);
   const mine=side==='my'?ms:os,theirs=side==='my'?os:ms;
   const how={header:vary(['He heads it in!','A powerful header, and it\'s in!']),free_kick:'Straight into the top corner!',long_shot:vary(['What a strike!','It flies into the net!']),one_on_one:vary(['He rounds '+keeper.name+' and scores.','He slots it past '+keeper.name+'.']),penalty:'He sends '+keeper.name+' the wrong way.',shot:vary(['It\'s in the bottom corner.','He beats '+keeper.name+'.','It goes in off the post!'])}[way];
   const situation=mine===theirs?'That\'s the equaliser.':mine-theirs===1&&was===0?(min>=85?'A late goal, and '+team(side)+' are in front!':team(side)+' take the lead.'):mine>theirs?team(side)+' extend their lead.':'A goal back for '+team(side)+'.';
   const extra=n===3?' A hat-trick for '+p.name+'!':n===2?' His second of the match.':'';
   e.text='GOAL! '+p.name+' scores for '+team(side)+'! '+how+(assist&&way!=='penalty'?' Made by '+assist.name+'.':'')+' '+situation+extra+' '+team('my')+' '+ms+', '+team('opp')+' '+os+'.';
  }else if(outcome==='save')emit(min,'save',def,keeper,p,goal,goal,'saved',{header:vary([keeper.name+' tips the header over the bar.','Saved! '+keeper.name+' keeps out the header.']),free_kick:vary([keeper.name+' pushes it round the post.',keeper.name+' gets across to save.']),long_shot:keeper.name+' gets down to save.',one_on_one:vary(['Great save! '+keeper.name+' comes out to block.',keeper.name+' stands tall and saves!']),penalty:keeper.name+' dives to save the penalty!',shot:vary(['Saved by '+keeper.name+'.',keeper.name+' holds on.',keeper.name+' makes the save.'])}[way]);
  else emit(min,'miss',side,p,null,at,wide,'wide',{header:vary(['The header goes just over.','He heads it wide.']),free_kick:'It clears the bar.',long_shot:vary(['It flies over the bar.','Well wide.']),one_on_one:vary([p.name+' drags it wide!','He shoots straight past the post!']),penalty:p.name+' puts the penalty wide!',shot:vary(['Wide of the post.','Just over the bar.','Off target.'])}[way]);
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
   if(end==='injury'){const forced=rng()<.4;emit(min,'injury',side,p,null,at,at,forced?'forced':'minor',p.name+' of '+team(side)+(forced?' is injured and cannot carry on.':' takes a knock but plays on.'));if(forced)sides[side].players=sides[side].players.filter(x=>x!==p);continue;}
   if(end==='yellow'&&!booked.has(p.id)){booked.add(p.id);emit(min,'yellow_card',side,p,null,at,at,'caution',vary([p.name+' of '+team(side)+' is booked.','The referee books '+p.name+' of '+team(side)+'.',p.name+' goes into the book for '+team(side)+' after a late tackle.']));continue;}
   // A second booking, or a serious foul, is a sending-off.
   const second=end==='yellow';
   emit(min,'red_card',side,p,null,at,at,second?'second_yellow':'serious_foul_play',p.name+' of '+team(side)+(second?' is shown a second yellow card and sent off!':' is sent off for a serious foul!')+' '+team(side)+' are down to '+(sides[side].players.length-1)+' men.');
   sides[side].players=sides[side].players.filter(x=>x!==p);continue;
  }
  // The same draws as before for the players and the move, so a seed keeps its goals, cards and actors;
  // the kind of chance and its words come from the separate commentary stream.
  let p=actor(side,['D','M']),at=point(side,.34,.2+rng()*.6);
  const chain=[{p,at}],passes=1+Math.floor(rng()*2);let lost=null;
  for(let i=0;i<passes;i++){
   const last=i===passes-1,target=point(side,.49+i*.20,.18+rng()*.64);
   if(end==='turnover'&&last){const defender=actor(def,['D','M']);lost={defender,target,kind:rng()<.55?'interception':'tackle'};break;}
   const receiver=actor(side,last?['A']:['M','A'],p);chain.push({p:receiver,at:target});p=receiver;at=target;
  }
  if(end==='turnover'){
   openPlay(min,side,chain);const {defender,target,kind}=lost,from=chain.at(-1);
   emit(min,kind,def,defender,from.p,from.at,target,'turnover',kind==='tackle'?vary([defender.name+' puts in a firm tackle on '+from.p.name+'.',defender.name+' tackles '+from.p.name+', and '+team(def)+' have it back.']):vary([defender.name+' reads it and intercepts.',defender.name+' cuts out the pass for '+team(def)+'.']));
   continue;
  }
  const keeper=role(def,'GK')[0]||actor(def,['D']);
  const story=chance(min,side,chain,keeper,end);
  // A better keeper saves more of the chances that are not goals; the rest go wide.
  const outcome=end==='goal'?'goal':rng()<clamp(.5+(q(keeper)-q(story.shooter))*.02,.3,.75)?'save':'miss';
  finishChance(min,side,story,keeper,outcome);
 }
 return {events,myG:ms,oppG:os,seed:seed>>>0};
}
// FM25: a whole minute is "1 minute", every other "N minutes".
function minuteText(m){return m+(m===1?' minute. ':' minutes. ');}
// Shots and shots on target from a text match's events, your side first (the page names sendings-off itself).
function classicSummary(events,names){
 const c=s=>({shots:events.filter(e=>e.side===s&&e.kind==='shot').length,on:events.filter(e=>(e.kind==='goal'&&e.side===s)||(e.kind==='save'&&e.side!==s&&e.side)).length});
 const my=c('my'),opp=c('opp');
 return 'Shots: '+names.my+' '+my.shots+' ('+my.on+' on target), '+names.opp+' '+opp.shots+' ('+opp.on+' on target).';
}
