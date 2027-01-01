'use strict';
// Build, stamp, then generate the snapshot from the exact Pages release. New
// scripts added to index.html are enumerated by the existing site builder.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {buildSite}=require('./build-site.cjs'),{stamp}=require('./stamp-assets.cjs');
const root=path.join(__dirname,'..'),site=path.resolve(process.argv[2]||path.join(root,'_site'));
const files=buildSite(site);stamp(site);
fs.copyFileSync(path.join(root,'offline-worker.js'),path.join(site,'offline-worker.js'));
execFileSync(process.execPath,[path.join(__dirname,'generate-offline-manifest.cjs'),site,'football-manager',...files],{stdio:'inherit'});
