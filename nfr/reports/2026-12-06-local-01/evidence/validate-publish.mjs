import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),out=path.join(dir,'publish'),report=path.join(out,'reports/2026-12-06-local-01');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const r=read(path.join(report,'results.json')),load=read(path.join(dir,'load-run-metadata.json'));
assert.equal(r.statuses.length,20);assert.equal(new Set(r.statuses.map(x=>x.id)).size,20);
assert.equal(r.mainRequests,r.metrics.reduce((s,x)=>s+x.samples,0));assert.equal(r.httpRequests,r.mainRequests+r.auxRequests);
assert(r.metrics.every(x=>x.samples>=1000));assert.equal(r.droppedIterations,0);
const booking=r.metrics.find(x=>x.endpoint==='booking');assert.equal(load.afterCounts.newBookings,booking.samples-booking.unexpectedErrors);
assert.equal(load.afterCounts.orphanItems,0);assert.equal(load.afterCounts.orphanHolds,0);
assert.equal(load.stages.find(x=>x.name==='survey-01').exitCode,0);
assert(read(path.join(dir,'source-integrity.json')).repositories.every(x=>x.changes.length===0));
for(const file of [path.join(report,'README.md'),...['README.md','non-functional-requirements.md','implementation-status.md','verification-plan.md'].map(n=>path.join(out,n))]){
 const text=fs.readFileSync(file,'utf8');for(const m of text.matchAll(/\]\(([^)]+)\)/g)){
  const link=m[1];if(/^(https?:|#)/.test(link))continue;
  const resolved=path.resolve(path.dirname(file),link.split('#')[0]);
  if(!fs.existsSync(resolved)){
   const original=path.resolve(process.cwd(),'../../docs/nfr',path.relative(out,resolved));
   assert(fs.existsSync(original),'Missing link '+file+' -> '+link);
  }
 }
}
for(const e of read(path.join(report,'manifest.json'))){const file=path.join(report,e.path);assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),e.sha256);}
console.log('Validated 20 statuses, sample/error/DB counts, unchanged source, links and artifact checksums.');
