'use strict';
// A small stand-in for the browser DOM, enough for the game's screens to render in Node so tests can
// read what a screen shows and press its buttons. HTML set through innerHTML is kept as text: tests read
// it with text() or html(). Elements built with createElement (buttons, panels) are real child nodes.
class ClassList{
 constructor(el){this.el=el;}
 get list(){return this.el.className.split(/\s+/).filter(Boolean);}
 add(...c){this.el.className=[...new Set([...this.list,...c])].join(' ');}
 remove(...c){this.el.className=this.list.filter(x=>!c.includes(x)).join(' ');}
 toggle(c,force){const on=force===undefined?!this.contains(c):!!force;on?this.add(c):this.remove(c);return on;}
 contains(c){return this.list.includes(c);}
}
const strip=h=>String(h).replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
class El{
 constructor(tag,doc){this.tagName=tag.toUpperCase();this.ownerDocument=doc;this.children=[];this.parentNode=null;this.listeners={};this.dataset={};this.style={};this.attributes={};
  this.className='';this.classList=new ClassList(this);this.hidden=false;this.disabled=false;this._text='';this._html='';this.id='';}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
 set textContent(v){this._text=String(v);this._html='';this.children=[];}
 get innerHTML(){return this._html+this.children.map(c=>c.outerHTML).join('');}
 set innerHTML(v){this._html=String(v);this._text=strip(v);this.children=[];}
 get outerHTML(){return '<'+this.tagName.toLowerCase()+(this.className?' class="'+this.className+'"':'')+'>'+(this._html||this._text)+this.children.map(c=>c.outerHTML).join('')+'</'+this.tagName.toLowerCase()+'>';}
 appendChild(c){if(c.parentNode)c.remove();this.children.push(c);c.parentNode=this;return c;}
 append(...cs){for(const c of cs)typeof c==='string'?this._text+=c:this.appendChild(c);}
 prepend(...cs){for(const c of cs.reverse()){if(typeof c==='string')this._text=c+this._text;else{if(c.parentNode)c.remove();this.children.unshift(c);c.parentNode=this;}}}
 replaceChildren(...cs){this.children.forEach(c=>c.parentNode=null);this.children=[];this._text='';this._html='';this.append(...cs);}
 insertBefore(c,ref){if(c.parentNode)c.remove();const i=this.children.indexOf(ref);this.children.splice(i<0?this.children.length:i,0,c);c.parentNode=this;return c;}
 remove(){if(this.parentNode){this.parentNode.children=this.parentNode.children.filter(c=>c!==this);this.parentNode=null;}}
 insertAdjacentHTML(pos,html){if(pos==='afterbegin'||pos==='beforebegin')this._html=html+this._html;else this._html+=html;this._text=strip(this._html);}
 setAttribute(k,v){this.attributes[k]=String(v);if(k==='id')this.id=String(v);}
 getAttribute(k){return this.attributes[k]??null;}
 removeAttribute(k){delete this.attributes[k];}
 addEventListener(t,f){(this.listeners[t]??=[]).push(f);}
 removeEventListener(t,f){this.listeners[t]=(this.listeners[t]||[]).filter(x=>x!==f);}
 click(){for(const f of this.listeners.click||[])f({type:'click',target:this,currentTarget:this,preventDefault(){},stopPropagation(){}});if(this.onclick)this.onclick({target:this});}
 focus(){} blur(){} scrollIntoView(){}
 getBoundingClientRect(){return {top:0,left:0,right:0,bottom:0,width:0,height:0};}
 matches(sel){return matches(this,sel);}
 closest(sel){let e=this;while(e){if(matches(e,sel))return e;e=e.parentNode;}return null;}
 contains(n){while(n){if(n===this)return true;n=n.parentNode;}return false;}
 get descendants(){return this.children.flatMap(c=>[c,...c.descendants]);}
 querySelectorAll(sel){
  if(sel.startsWith(':scope>')){const s=sel.slice(7);return this.children.filter(c=>matches(c,s));}
  return this.descendants.filter(e=>matches(e,sel));
 }
 querySelector(sel){return this.querySelectorAll(sel)[0]||null;}
 // Test helpers: visible words, and the labels of buttons inside.
 text(){return this.textContent.replace(/\s+/g,' ').trim();}
 html(){return this.innerHTML;}
 buttons(){return this.descendants.filter(e=>e.tagName==='BUTTON');}
 button(label){const b=this.buttons().find(x=>x.textContent===label)||this.buttons().find(x=>x.textContent.startsWith(label));if(!b)throw Error('No button "'+label+'" in: '+this.buttons().map(x=>x.textContent).join(' | '));return b;}
}
function matches(el,sel){
 return sel.split(',').some(s=>{s=s.trim();
  const m=s.match(/^([a-z0-9]*)((?:[.#][\w-]+)*)$/i);if(!m)return false;
  if(m[1]&&el.tagName!==m[1].toUpperCase())return false;
  return (m[2].match(/[.#][\w-]+/g)||[]).every(p=>p[0]==='.'?el.classList.contains(p.slice(1)):el.id===p.slice(1));
 });
}
// Built from index.html's body, so each screen holds its own elements and heading, as in the page.
function fakeDocument(page=''){
 const doc={listeners:{},byId:new Map()};
 doc.createElement=tag=>new El(tag,doc);
 doc.body=doc.createElement('body');doc.documentElement=doc.createElement('html');
 const body=(page.match(/<body[^>]*>([\s\S]*?)<script/)||[,''])[1];
 let screen=null;
 for(const m of body.matchAll(/<(\w+)([^>]*?)\bid="([^"]+)"([^>]*)>|<h2[^>]*>([\s\S]*?)<\/h2>/g)){
  if(m[5]!==undefined){if(screen&&!screen.querySelector(':scope>h2')){const h=doc.createElement('h2');h.innerHTML=m[5];screen.prepend(h);}continue;}
  const el=doc.createElement(m[1]);el.id=m[3];const cls=((m[2]+m[4]).match(/class="([^"]*)"/)||[,''])[1];el.className=cls;el.hidden=/\shidden\b/.test(m[2]+m[4]);
  if(el.classList.contains('screen')){screen=el;doc.body.appendChild(el);}else (screen||doc.body).appendChild(el);
  doc.byId.set(el.id,el);
 }
 // Any other id the game asks for exists, outside every screen.
 doc.getElementById=id=>{if(!doc.byId.has(id)){const el=doc.createElement('div');el.id=id;doc.body.appendChild(el);doc.byId.set(id,el);}return doc.byId.get(id);};
 doc.querySelectorAll=sel=>doc.body.querySelectorAll(sel);
 doc.querySelector=sel=>doc.body.querySelector(sel);
 doc.addEventListener=(t,f)=>{(doc.listeners[t]??=[]).push(f);};
 doc.removeEventListener=()=>{};
 doc.activeElement=null;
 // The screen on view: the one showScreen marked active.
 doc.active=()=>doc.querySelectorAll('.screen').find(s=>s.classList.contains('active'))||null;
 return doc;
}
module.exports={fakeDocument};
