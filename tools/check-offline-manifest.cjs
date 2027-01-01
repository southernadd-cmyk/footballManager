'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),site=path.resolve(process.argv[2]||path.join(root,'_site')),mf=path.join(site,'offline-manifest.json');
const first=fs.readFileSync(mf),manifest=JSON.parse(first),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const files=fs.readdirSync(site,{withFileTypes:true}).filter(f=>!['offline-manifest.json','offline-worker.js'].includes(f.name)).map(f=>{
 assert(f.isFile()&&!f.isSymbolicLink(),`Unexpected release path ${f.name}`);const b=fs.readFileSync(path.join(site,f.name));return {path:f.name,bytes:b.length,sha256:sha(b)};
}).sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
assert.deepEqual(manifest,{schemaVersion:1,gameId:'football-manager',version:sha(JSON.stringify(files)),entry:'index.html',files,totalBytes:files.reduce((n,f)=>n+f.bytes,0)});
const html=fs.readFileSync(path.join(site,'index.html'),'utf8'),refs=[...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"|new Worker\('([^']+)'/g)].map(m=>m[1]??m[2]);
for(const ref of refs){const [name,tag]=ref.split('?v=');assert(files.some(f=>f.path===name&&f.sha256.startsWith(tag)&&/^[a-f0-9]{10}$/.test(tag)),`Unverified stamped reference ${ref}`);}
assert(refs.some(ref=>ref.startsWith('spatial-worker.mjs?v=')),'Graphical match worker missing');
assert(files.some(f=>f.path==='spatial-worker-LICENSE.txt')&&files.some(f=>f.path==='hub.config.json'));
assert.deepEqual(fs.readFileSync(path.join(site,'offline-worker.js')),fs.readFileSync(path.join(root,'offline-worker.js')));
execFileSync(process.execPath,[path.join(__dirname,'generate-offline-manifest.cjs'),site,'football-manager',...files.map(f=>f.path).reverse()],{stdio:'inherit'});
assert.deepEqual(fs.readFileSync(mf),first,'Reordered enumeration must generate identical release');
console.log('Exact stamped FM offline runtime verified:',files.length,manifest.totalBytes,manifest.version);
