'use strict';
// Local research build: bundles the pinned spatial engine worker exactly as engine-trials.yml does.
// Usage: node tools/build-spatial-worker.cjs   Output (git-ignored): spatial-worker.mjs
const {execSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const workflow=fs.readFileSync(path.join(root,'.github/workflows/engine-trials.yml'),'utf8');
const pin=workflow.match(/repo: (tbleckert\/football-simulator)\s+revision: ([0-9a-f]{40})/);
if(!pin)throw Error('Pinned engine revision not found in engine-trials.yml');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fm-spatial-'));
const run=(cmd,cwd=dir)=>execSync(cmd,{cwd,stdio:'inherit'});
try{
 // Keep upstream LF endings on Windows so the patch anchors match.
 run('git init -q && git config core.autocrlf false && git fetch -q --depth 1 https://github.com/'+pin[1]+'.git '+pin[2]+' && git checkout -q FETCH_HEAD');
 run('node '+JSON.stringify(path.join(root,'tools/research/patch-era-engine.cjs'))+' .');
 fs.rmSync(path.join(dir,'package.json'));fs.rmSync(path.join(dir,'package-lock.json'),{force:true});
 run('npm init -y --silent > '+(process.platform==='win32'?'NUL':'/dev/null')+' && npm install --ignore-scripts --no-audit --no-fund events@3.3.0 esbuild@0.25.12');
 for(const f of ['spatial-adapter.ts','spatial-worker.ts'])fs.copyFileSync(path.join(root,'tools/research',f),path.join(dir,f));
 run('npx esbuild spatial-worker.ts --bundle --platform=browser --format=esm --outfile=spatial-worker.mjs');
 fs.copyFileSync(path.join(dir,'spatial-worker.mjs'),path.join(root,'spatial-worker.mjs'));
 const notice=fs.readFileSync(path.join(dir,'LICENSE'),'utf8');
 const eventsNotice=fs.readFileSync(path.join(dir,'node_modules/events/LICENSE'),'utf8');
 fs.writeFileSync(path.join(root,'spatial-worker-LICENSE.txt'),notice+'\n\nBundled events dependency:\n'+eventsNotice);

 console.log('Built spatial-worker.mjs from '+pin[1]+' '+pin[2]);
}finally{fs.rmSync(dir,{recursive:true,force:true});}
