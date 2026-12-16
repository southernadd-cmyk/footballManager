'use strict';
// FR05: draws a sampled match state on a canvas. Original procedural artwork; no simulation, randomness or outcome logic.
const KITS={
 own:{shirt:'#ffe14d',trim:'#ffe14d',shorts:'#15151c',socks:'#ffe14d'},
 other:{shirt:'#1c2f80',trim:'#ffffff',shorts:'#ffffff',socks:'#1c2f80'},
 ownKeeper:{shirt:'#ff9a3d',trim:'#ff9a3d',shorts:'#15151c',socks:'#ff9a3d'},
 otherKeeper:{shirt:'#5b1a55',trim:'#ffffff',shorts:'#5b1a55',socks:'#5b1a55'}
};
// H hair, S skin, A shirt, B second shirt colour (hoops), P shorts, K socks, O boots. All face right.
const BODY=['...HHHH...','...HHSS...','...HSSS...','....SS....','..AAAAAA..','.ABBBBBBA.','.AAAAAAAA.','.SBBBBBBS.','.SAAAAAAS.'];
const CHEER=['.S.HHHH.S.','.S.HHSS.S.','.A.HSSS.A.','.AA.SS.AA.','..AAAAAA..','..BBBBBB..','..AAAAAA..','..BBBBBB..','..AAAAAA..'];
const STAND=['..PPPPPP..','..PP..PP..','..SS..SS..','..KK..KK..','..KK..KK..','..OOO.OOO.'];
const STRIDE=['..PPPPPP..','.PPP..PPP.','.SS....SS.','KKK....KK.','KO......KK','O.......OO'];
const PASSING=['..PPPPPP..','...PPPP...','...SSSS...','..KKKK....','..OKK.....','...OOO....'];
const KICK=['..PPPPPP..','..PPPPPPP.','..SS..SSKK','..KK....KO','..KK......','..OOO.....'];
const POSES={stand:BODY.concat(STAND),run0:BODY.concat(STRIDE),run1:BODY.concat(PASSING),kick:BODY.concat(KICK),cheer:CHEER.concat(STAND)};
const SPRITE={w:12,h:17};

function matchRenderer(canvas,{ownSide='home',kits=KITS,makeCanvas=()=>document.createElement('canvas')}={}){
 const ctx=canvas.getContext('2d'),M=PITCH_M,MARGIN=5;
 let W=0,H=0,dpr=1,view=null,layer=null,layerScale=1,cam=null;
 const sprites=new Map(),facing=new Map();
 let label={id:null,since:-Infinity};

 // One-point perspective from the near touchline. Straight pitch lines stay straight.
 function setup(){
  const D=230,far=D/(D+M.width);
  let near=W/(M.length+2*MARGIN);
  const tall=H*.84,natural=M.width*near;
  if(tall<natural*.42)near=tall/(M.width*.42);
  const depth=Math.min(tall,M.width*near*.8),rise=depth/(near*(1-far));
  const bottom=H-Math.max(8,(H-depth)*.22);
  view={D,near,rise,horizon:bottom-rise*near};
 }
 function project(x,y,z=0){
  const s=view.near*view.D/(view.D+M.width-y);
  return {x:W/2+(x-M.length/2)*s,y:view.horizon+(view.rise-z)*s,s};
 }
 function resize(width,height,ratio=1){
  W=Math.max(1,Math.round(width));H=Math.max(1,Math.round(height));dpr=Math.min(2,Math.max(1,ratio));
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);layer=null;cam=null;setup();
 }
 const trace=(g,points)=>{g.beginPath();points.forEach(([x,y,z],i)=>{const p=project(x,y,z);if(i)g.lineTo(p.x,p.y);else g.moveTo(p.x,p.y);});};
 const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]];
 const arc=(cx,cy,r,from,to)=>Array.from({length:33},(_,i)=>{const a=from+(to-from)*i/32;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];});

 // Static ground: stand, boards, mown turf, markings and goals. Cached, so each frame only draws people.
 function buildLayer(zoom){
  layerScale=Math.min(dpr*zoom,4096/W);
  layer=makeCanvas();layer.width=Math.round(W*layerScale);layer.height=Math.round(H*layerScale);
  const g=layer.getContext('2d');g.setTransform(layerScale,0,0,layerScale,0,0);
  g.fillStyle='#1d5a2c';g.fillRect(0,0,W,H);
  const top=project(0,-3).y,board=Math.max(5,view.near*.9),standTop=Math.max(0,top-board);
  g.fillStyle='#171a2b';g.fillRect(0,0,W,standTop);
  // Fixed speckle pattern: spectators in rows, with gangways.
  const step=Math.max(4,view.near*.62),shades=['#3c4468','#4a3f5e','#59607f','#2e3552','#6b5a5a'];
  for(let row=0,y=standTop-step;y>-step;row++,y-=step)for(let col=0,x=(row%2)*step/2;x<W;col++,x+=step){
   if(col%19===0)continue;
   g.fillStyle=shades[(row*7+col*13+(row*col)%11)%5];g.fillRect(x,y,step*.62,step*.7);
  }
  g.fillStyle='#e9ecf5';g.fillRect(0,standTop,W,board);
  g.fillStyle='#24407a';for(let x=0,i=0;x<W;x+=board*9,i++)if(i%2)g.fillRect(x,standTop,board*9,board);
  for(let i=0;i<14;i++){trace(g,rect(i*7.5,0,(i+1)*7.5,M.width));g.fillStyle=i%2?'#2c7a3d':'#328746';g.fill();}
  g.strokeStyle='#f2fff2';g.lineWidth=Math.max(1.2,view.near*.16);g.lineJoin='round';
  const line=points=>{trace(g,points);g.stroke();};
  line(rect(0,0,M.length,M.width));line([[52.5,0],[52.5,M.width]]);line(arc(52.5,34,9.15,0,Math.PI*2));
  for(const left of [true,false]){
   const x=d=>left?d:M.length-d;
   line(rect(x(0),13.84,x(16.5),54.16));line(rect(x(0),24.84,x(5.5),43.16));
   const a=Math.acos(5.5/9.15);line(left?arc(11,34,9.15,-a,a):arc(94,34,9.15,Math.PI-a,Math.PI+a));
   for(const [sx,sy] of [[x(11),34],[x(0),0],[x(0),M.width]]){const p=project(sx,sy);g.fillStyle='#f2fff2';g.beginPath();g.ellipse(p.x,p.y,p.s*.3,p.s*.2,0,0,Math.PI*2);g.fill();}
   const back=x(-2.2),front=x(0),a0=30.34,b0=37.66,h=2.44;
   g.save();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=1;
   for(let i=0;i<=6;i++){const y=a0+(b0-a0)*i/6;line([[front,y,h],[back,y,0]]);}
   for(let i=1;i<4;i++)line([[front+(back-front)*i/4,a0,h*(1-i/4)],[front+(back-front)*i/4,b0,h*(1-i/4)]]);
   g.restore();g.save();g.strokeStyle='#fff';g.lineWidth=Math.max(2,view.near*.22);
   line([[front,a0,0],[front,a0,h],[front,b0,h],[front,b0,0]]);g.restore();
  }
 }
 function sprite(kitName,pose){
  const key=kitName+pose;if(sprites.has(key))return sprites.get(key);
  const k=kits[kitName],c={H:'#2b1d14',S:'#d9a066',A:k.shirt,B:k.trim,P:k.shorts,K:k.socks,O:'#0b0b0f'};
  const s=makeCanvas();s.width=SPRITE.w;s.height=SPRITE.h;const g=s.getContext('2d'),rows=POSES[pose];
  const each=f=>rows.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch!=='.')f(x+1,y+1,c[ch]);}));
  each((x,y)=>{g.fillStyle='#0b1a10';g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,3);});
  each((x,y,colour)=>{g.fillStyle=colour;g.fillRect(x,y,1,1);});
  sprites.set(key,s);return s;
 }
 function text(str,x,y,size,{fill='#fff',back='rgba(8,10,20,.86)'}={}){
  ctx.font='700 '+size+'px "Segoe UI",system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const w=ctx.measureText(str).width+size*.9,h=size*1.5;
  const cx=Math.max(w/2+2,Math.min(W-w/2-2,x)),cy=Math.max(h/2+2,Math.min(H-h/2-2,y));
  ctx.fillStyle=back;ctx.fillRect(cx-w/2,cy-h/2,w,h);ctx.fillStyle=fill;ctx.fillText(str,cx,cy+size*.04);
 }
 /* state: sampleFrames() result. options: now (real ms), zoom, still, actions Map(playerId → pose), banner, tag */
 function draw(state,{now=0,zoom=1,still=false,actions=new Map(),banner='',tag=''}={}){
  if(!W||!state)return;
  if(!layer||layer.zoom!==zoom){buildLayer(zoom);layer.zoom=zoom;cam=null;}
  const ballAt=project(state.ball.x*M.length,state.ball.y*M.width);
  const aim={x:Math.max(W/2/zoom,Math.min(W-W/2/zoom,ballAt.x)),y:Math.max(H/2/zoom,Math.min(H-H/2/zoom,ballAt.y-H*.04))};
  if(!cam||still)cam={...aim,now};
  const ease=1-Math.exp(-Math.min(100,Math.max(0,now-cam.now))/260);
  cam={x:cam.x+(aim.x-cam.x)*ease,y:cam.y+(aim.y-cam.y)*ease,now};
  const sx=x=>(x-cam.x)*zoom+W/2,sy=y=>(y-cam.y)*zoom+H/2;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=true;
  ctx.drawImage(layer,sx(0),sy(0),W*zoom,H*zoom);
  const owner=state.players.find(p=>p.id===state.ball.ownerId);
  // Names change at a readable rate even when possession changes quickly.
  if(owner&&owner.id!==label.id&&(now-label.since>700||now<label.since||!state.players.some(p=>p.id===label.id)))label={id:owner.id,since:now};
  const people=state.players.map(p=>({p,at:project(p.x*M.length,p.y*M.width)})).sort((a,b)=>a.at.y-b.at.y);
  for(const {at} of people){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(sx(at.x),sy(at.y),at.s*zoom*1.1,at.s*zoom*.4,0,0,Math.PI*2);ctx.fill();}
  const ball={x:sx(ballAt.x),y:sy(ballAt.y),r:Math.max(3.2,ballAt.s*zoom*.42)};
  let ballDrawn=false;
  const drawBall=()=>{
   ballDrawn=true;
   if(owner&&actions.get(owner.id)!=='dive')ball.x+=(facing.get(owner.id)||1)*ballAt.s*zoom*1.1;
   ctx.fillStyle='#fff';ctx.strokeStyle='#0b0b0f';ctx.lineWidth=Math.max(1.2,ball.r*.32);
   ctx.beginPath();ctx.arc(ball.x,ball.y-ball.r*.7,ball.r,0,Math.PI*2);ctx.fill();ctx.stroke();
  };
  ctx.imageSmoothingEnabled=false;
  people.forEach(({p,at},i)=>{
   if(!ballDrawn&&at.y>ballAt.y&&!owner)drawBall();
   const own=p.side===ownSide,keeper=p.role==='GK',speed=Math.hypot(p.vx,p.vy);
   if(Math.abs(p.vx)>.6)facing.set(p.id,Math.sign(p.vx));
   else if(!facing.has(p.id)||speed<.2)facing.set(p.id,state.ball.x>=p.x?1:-1);
   const action=actions.get(p.id),kit=(own?'own':'other')+(keeper?'Keeper':'');
   const pose=action&&action!=='dive'?action:!still&&speed>.8?(Math.floor(now/125+i*.5)%2?'run1':'run0'):'stand';
   const unit=Math.max(1.05,at.s*zoom*.235),x=sx(at.x),y=sy(at.y);
   if(p.id===state.ball.ownerId){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,unit*8,unit*3,0,0,Math.PI*2);ctx.stroke();}
   ctx.save();ctx.translate(x,y+unit);ctx.scale(facing.get(p.id),1);
   if(action==='dive'){ctx.translate(0,-unit*5);ctx.rotate(Math.PI/2);ctx.drawImage(sprite(kit,'cheer'),-unit*SPRITE.w/2,-unit*SPRITE.h/2,unit*SPRITE.w,unit*SPRITE.h);}
   else ctx.drawImage(sprite(kit,pose),-unit*SPRITE.w/2,-unit*SPRITE.h,unit*SPRITE.w,unit*SPRITE.h);
   ctx.restore();
   if(p===owner)drawBall();
  });
  if(!ballDrawn)drawBall();
  const size=Math.max(13,Math.min(18,W/62)),named=people.find(({p})=>p.id===label.id);
  if(named){const unit=Math.max(1.05,named.at.s*zoom*.235);text(named.p.name,sx(named.at.x),sy(named.at.y)-unit*SPRITE.h-size*.8,size);}
  if(tag)text(tag,W-60,size*1.2,size,{fill:'#101018',back:'#ffb703'});
  if(banner)text(banner,W/2,H*.08,Math.max(20,Math.min(44,W/22)),{fill:'#101018',back:'#ffb703'});
 }
 return {resize,draw,project};
}
