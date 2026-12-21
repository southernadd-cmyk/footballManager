'use strict';
// Deploy step: copy only the files the game needs into a site folder, so research data, tools, tests
// and docs are not published. Usage: node tools/build-site.cjs <out-dir>
// The scripts and worker come from index.html itself, so a new script cannot be left out. Fails if any
// is missing; the worker (spatial-worker.mjs) must be built first (tools/build-spatial-worker.cjs).
const fs=require('node:fs'),path=require('node:path');
const ROOT=path.join(__dirname,'..');
// Not referenced as a script: the icon, the hub's listing and its cover, and the worker's licence.
const ASSETS=['index.html','favicon.svg','hub.config.json','cover.svg','cover.webp','spatial-worker-LICENSE.txt'];
function siteFiles(root=ROOT){
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const scripts=[...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"|new Worker\('([^']+)'/g)].map(m=>m[1]??m[2]);
 for(const f of scripts)if(!/^[\w.-]+\.m?js$/.test(f))throw Error('Not a local script beside index.html: '+f);
 return [...new Set([...ASSETS,...scripts])];
}
function buildSite(out,root=ROOT){
 const files=siteFiles(root);
 fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
 for(const f of files){
  const from=path.join(root,f);
  if(!fs.existsSync(from)||!fs.statSync(from).size)throw Error('Missing site file: '+f);
  fs.copyFileSync(from,path.join(out,f));
 }
 return files;
}
if(require.main===module){
 const out=process.argv[2];if(!out)throw Error('Usage: node tools/build-site.cjs <out-dir>');
 const files=buildSite(path.resolve(out));
 console.log('Site: '+files.length+' files → '+out+'\n'+files.join('\n'));
}
module.exports={siteFiles,buildSite};
