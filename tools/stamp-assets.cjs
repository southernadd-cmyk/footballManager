'use strict';
// Deploy step: tag every script and worker address in index.html with a hash of that file's
// contents (fm-era.js → fm-era.js?v=1a2b3c4d5e). A browser keeps a cached copy only while the
// file is unchanged, so players get each release at once, and unchanged files stay cached.
// Run on the deploy copy only; the committed index.html keeps plain addresses for local work.
// Fails closed: a missing file, an absolute or external address, or an already tagged page stops
// the deploy rather than publishing a page that mixes old and new files.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const REF=/(<script\b[^>]*\bsrc=")([^"]+)(")|(new Worker\(')([^']+)(')/g;
function stamp(dir){
 const page=path.join(dir,'index.html'),html=fs.readFileSync(page,'utf8'),tags={};
 const out=html.replace(REF,(m,a1,f1,z1,a2,f2,z2)=>{
  const file=f1??f2;
  if(file.includes('?'))throw Error('Already tagged: '+file);
  if(!/^[\w.-]+\.m?js$/.test(file))throw Error('Not a local script beside index.html: '+file);
  const body=fs.readFileSync(path.join(dir,file));
  if(!body.length)throw Error('Empty asset: '+file);
  const v=crypto.createHash('sha256').update(body).digest('hex').slice(0,10);
  tags[file]=v;
  return (a1??a2)+file+'?v='+v+(z1??z2);
 });
 if(!tags['spatial-worker.mjs'])throw Error('Worker address not found');
 fs.writeFileSync(page,out);
 return tags;
}
if(require.main===module){
 const tags=stamp(process.argv[2]||'.');
 for(const [f,v] of Object.entries(tags))console.log(f+'?v='+v);
}
module.exports={stamp};
