import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';
const dir=path.dirname(fileURLToPath(import.meta.url)),f=JSON.parse(fs.readFileSync(path.join(dir,'fixture.json')));
const sql=(container,db,q)=>execFileSync('docker',['exec',container,'psql','-U','nfr','-d',db,'-At','-v','ON_ERROR_STOP=1','-c',q],{encoding:'utf8'}).trim();
const result={at:new Date().toISOString(),dumpSha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,'nfr-baseline.dump'))).digest('hex'),restoreTiming:JSON.parse(fs.readFileSync(path.join(dir,'restore-timing.json'))),checksums:[],smokes:[]};
for(const table of ['hotels','room_types','rooms','bookings','booking_items','booking_night_prices']){
 const where=table==='bookings'?" WHERE idempotency_key IS NULL":table==='booking_items'?" WHERE booking_id IN(SELECT id FROM bookings WHERE idempotency_key IS NULL)":table==='booking_night_prices'?" WHERE booking_item_id IN(SELECT i.id FROM booking_items i JOIN bookings b ON b.id=i.booking_id WHERE b.idempotency_key IS NULL)":"";
 const q=`SELECT json_build_object('rows',count(*),'md5',md5(string_agg(row_to_json(t)::text,E'\\n' ORDER BY row_to_json(t)::text))) FROM(SELECT * FROM ${table}${where})t`;
 const original=JSON.parse(sql('nfr-pg-20261206','nfr',q)),restored=JSON.parse(sql('nfr-restore-pg-20261206','restored',q));
 result.checksums.push({table,original,restored,pass:JSON.stringify(original)===JSON.stringify(restored)});
}
for(const url of ['/actuator/health','/api/v1/cities','/api/v1/hotels/'+f.hotelId]){const r=await fetch('http://127.0.0.1:18082'+url);const b=await r.json();result.smokes.push({url,status:r.status,pass:r.status===200&&(url!='/actuator/health'||b.status==='UP')});}
const r=await fetch('http://127.0.0.1:18082/api/v1/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:f.customerEmail,password:f.password})});const b=await r.json();
result.smokes.push({url:'/api/v1/auth/login',status:r.status,pass:r.status===200&&!!b?.data?.accessToken});
result.pass=result.checksums.every(x=>x.pass)&&result.smokes.every(x=>x.pass);
result.limits=['DB-only restore drill; no off-host copy, object storage or complete deployment recovery.','restoreSeconds times pg_restore only, not complete RTO.','RPO 24h and seven daily backups were not tested.'];
fs.writeFileSync(path.join(dir,'restore-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
