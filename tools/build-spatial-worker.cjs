'use strict';
// Local research build: bundles the pinned spatial engine worker exactly as engine-trials.yml does.
// Usage: node tools/build-spatial-worker.cjs [--test]   Output (git-ignored): spatial-worker.mjs
// --test runs every tools/research/spatial-*.test.ts against the patched engine before bundling.
const {execSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const workflow=fs.readFileSync(path.join(root,'.github/workflows/engine-trials.yml'),'utf8');
const pin=workflow.match(/repo: (tbleckert\/football-simulator)\s+revision: ([0-9a-f]{40})/);
if(!pin)throw Error('Pinned engine revision not found in engine-trials.yml');
const test=process.argv.includes('--test');
// Tests read game files from '../', so the test build runs one level inside the repository.
const dir=test?path.join(root,'.spatial-build'):fs.mkdtempSync(path.join(os.tmpdir(),'fm-spatial-'));
if(test){fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir);}
const run=(cmd,cwd=dir)=>execSync(cmd,{cwd,stdio:'inherit'});
try{
 // Keep upstream LF endings on Windows so the patch anchors match.
 run('git init -q && git config core.autocrlf false && git fetch -q --depth 1 https://github.com/'+pin[1]+'.git '+pin[2]+' && git checkout -q FETCH_HEAD');
 run('node '+JSON.stringify(path.join(root,'tools/research/patch-era-engine.cjs'))+' .');
 // Keep only the upstream module type (the tests use top-level await), dropping its dependencies.
 const type=JSON.parse(fs.readFileSync(path.join(dir,'package.json'),'utf8')).type;
 fs.rmSync(path.join(dir,'package-lock.json'),{force:true});
 fs.writeFileSync(path.join(dir,'package.json'),JSON.stringify({name:'spatial-build',private:true,...(type?{type}:{})})+'\n');
 run('npm install --ignore-scripts --no-audit --no-fund events@3.3.0 esbuild@0.25.12'+(test?' tsx@4.20.6':''));
 if(test){
  const tests=fs.readdirSync(path.join(root,'tools/research')).filter(f=>/^spatial-.*\.ts$/.test(f));
  for(const f of tests)fs.copyFileSync(path.join(root,'tools/research',f),path.join(dir,f));
  for(const f of tests.filter(f=>f.endsWith('.test.ts')).sort()){console.log('Spatial test: '+f);run('npx tsx '+f);}
 }
 for(const f of ['spatial-adapter.ts','spatial-worker.ts'])fs.copyFileSync(path.join(root,'tools/research',f),path.join(dir,f));
 run('npx esbuild spatial-worker.ts --bundle --platform=browser --format=esm --outfile=spatial-worker.mjs');
 fs.copyFileSync(path.join(dir,'spatial-worker.mjs'),path.join(root,'spatial-worker.mjs'));
 const notice=fs.readFileSync(path.join(dir,'LICENSE'),'utf8');
 const eventsNotice=fs.readFileSync(path.join(dir,'node_modules/events/LICENSE'),'utf8');
 fs.writeFileSync(path.join(root,'spatial-worker-LICENSE.txt'),notice+'\n\nBundled events dependency:\n'+eventsNotice);

 console.log('Built spatial-worker.mjs from '+pin[1]+' '+pin[2]);
}finally{fs.rmSync(dir,{recursive:true,force:true});}
