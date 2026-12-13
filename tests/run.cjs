'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const run=require('./baseline.cjs');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const load=(files,env)=>{vm.createContext(env);for(const file of files)vm.runInContext(read(file),env,{filename:file,timeout:5000})};
const execute=(code,bindings={})=>vm.runInNewContext('(function(){'+code+'\n})()',bindings,{timeout:5000});
let errors=0,syntax=0;
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){if(['.git','assets','node_modules','tests'].includes(entry.name))continue;const p=path.join(dir,entry.name);if(entry.isDirectory())walk(p);else if(p.endsWith('.js')||p.endsWith('.html')){const raw=fs.readFileSync(p,'utf8'),parts=p.endsWith('.js')?[raw]:[...raw.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(s=>s.trim());for(const script of parts){try{new vm.Script(script,{filename:path.relative(root,p)});syntax++}catch(e){errors++;console.error(e.message)}}}}}
walk(root);
const result=run({load,read,execute,report:r=>console.log((r.ok?'PASS ':'FAIL ')+r.name+(r.error?' — '+r.error:''))});
console.log('語法 '+syntax+' 段；回歸 '+result.passed+' 通過 / '+result.failed+' 失敗；語法錯誤 '+errors);
process.exitCode=result.failed||errors?1:0;
