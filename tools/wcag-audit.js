// WCAG checks for the browser console, alongside tools/layout-audit.js (docs/WCAG-2-2-AA.md).
// Load a career, paste or eval tools/layout-audit.js and this file, then run wcagAudit().
// It opens every screen the layout audit knows and reports, for standard and high contrast:
//  - text below 4.5:1 contrast (3:1 for large text) against the colour behind it,
//  - control and focus-ring borders below 3:1,
//  - buttons smaller than 24 by 24 px (WCAG 2.2 target size),
//  - sideways overflow, and with { spacing: true } text cut off under WCAG 1.4.12 text spacing.
// Run it at 320 px wide for reflow (WCAG 1.4.10), which is what 400% zoom gives on a 1280 px screen.
(function(){
 function rgb(c){const m=c.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0];}
 function lum([r,g,b]){const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);};return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b);}
 function ratio(a,b){const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+0.05)/(y+0.05);}
 function mix(top,under){const a=top[3]===undefined?1:top[3];return [0,1,2].map(i=>top[i]*a+under[i]*(1-a));}
 function background(el){
  const layers=[];
  for(let e=el;e;e=e.parentElement){const c=rgb(getComputedStyle(e).backgroundColor);if(c[3]===undefined||c[3]>0)layers.push(c);if(c[3]===undefined||c[3]===1)break;}
  let base=[255,255,255];for(const c of layers.reverse())base=mix(c,base);return base;
 }
 function textNodes(root){
  const out=[];const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  while(walk.nextNode()){const n=walk.currentNode;if(n.textContent.trim()&&n.parentElement)out.push(n.parentElement);}
  return [...new Set(out)];
 }
 function visible(el){const r=el.getBoundingClientRect();const s=getComputedStyle(el);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&!el.closest('.sr,[hidden]');}
 function check(name,problems,spacing){
  const screen=document.querySelector('.screen.active');if(!screen)return;
  const roots=[screen,document.getElementById('career-bar'),document.getElementById('scan-status')].filter(Boolean);
  for(const root of roots)for(const el of textNodes(root)){
   if(!visible(el))continue;const s=getComputedStyle(el);
   const fg=rgb(s.color),bg=background(el),r=ratio(mix(fg,bg),bg);
   const size=parseFloat(s.fontSize),bold=parseInt(s.fontWeight,10)>=700,large=size>=24||(bold&&size>=18.66);
   const need=large?3:4.5;
   if(r<need-0.01)problems.push(`${name}: "${el.textContent.trim().slice(0,30)}" ${r.toFixed(2)}:1 (needs ${need})`);
   if(spacing&&el.scrollWidth>el.clientWidth+1&&s.overflow!=='visible'&&el.clientWidth>0)problems.push(`${name}: "${el.textContent.trim().slice(0,30)}" cut off with text spacing`);
  }
  for(const b of screen.querySelectorAll('button')){
   if(!visible(b))continue;const r=b.getBoundingClientRect();
   if(r.width<24||r.height<24)problems.push(`${name}: "${b.textContent.trim().slice(0,30)}" is ${Math.round(r.width)}x${Math.round(r.height)} px`);
   const s=getComputedStyle(b),edge=rgb(s.borderTopColor),bg=background(b.parentElement||b);
   if(parseFloat(s.borderTopWidth)>0&&ratio(edge,bg)<3&&ratio(background(b),bg)<3)problems.push(`${name}: "${b.textContent.trim().slice(0,30)}" edge ${ratio(edge,bg).toFixed(2)}:1`);
  }
  if(document.documentElement.scrollWidth>innerWidth+1)problems.push(`${name}: ${document.documentElement.scrollWidth-innerWidth}px sideways overflow`);
 }
 const SPACING='*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}';
 window.wcagAudit=function(options={}){
  if(typeof window.layoutAuditScreens!=='function')throw Error('Load tools/layout-audit.js first');
  if(typeof gameStore!=='undefined'){gameStore.setItem=()=>{};gameStore.removeItem=()=>{};}
  const speakWas=window.speak;window.speak=()=>{};
  const root=document.documentElement,classWas=root.className;
  let style=null;if(options.spacing){style=document.createElement('style');style.textContent=SPACING;document.head.appendChild(style);}
  const problems=[];
  try{
   for(const [mode,cls] of [['standard',''],['high contrast','hc']]){
    root.className=(classWas.replace(/\bhc\b/g,'').trim()+' '+cls).trim();
    for(const [name,open] of window.layoutAuditScreens()){
     try{open();}catch(e){problems.push(mode+' · '+name+': error '+e.message);continue;}
     check(mode+' · '+name,problems,!!options.spacing);
    }
   }
  }finally{window.speak=speakWas;root.className=classWas;if(style)style.remove();}
  return {size:innerWidth+'x'+innerHeight,problems:[...new Set(problems)]};
 };
})();
