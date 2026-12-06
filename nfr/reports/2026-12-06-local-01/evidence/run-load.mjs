import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn,execFileSync} from 'node:child_process';
import os from 'node:os';
const dir=path.dirname(fileURLToPath(import.meta.url));
const docker=args=>execFileSync('docker',args,{encoding:'utf8',maxBuffer:20*1024*1024}).trim();
const sql=q=>docker(['exec','nfr-pg-20261206','psql','-U','nfr','-d','nfr','-At','-v','ON_ERROR_STOP=1','-c',q]);
const clean=()=>sql("BEGIN; DELETE FROM inventory_reservations WHERE booking_id IN (SELECT id FROM bookings WHERE idempotency_key LIKE 'nfr-%'); DELETE FROM bookings WHERE idempotency_key LIKE 'nfr-%'; COMMIT;");
const metadata={startedAt:new Date().toISOString(),profile:'LOCAL-D1-20RPS',host:{platform:os.platform(),release:os.release(),cpus:os.cpus().length,cpu:os.cpus()[0].model,memoryBytes:os.totalmem()},deviations:['Windows Docker Desktop host; generator, DB and backend share physical host.','Local HTTP directly to backend, without public TLS gateway/frontend.','One 30-minute measurement run, not three E1 acceptance runs.','No 2-hour soak in this run.'],stages:[]};
const save=()=>fs.writeFileSync(path.join(dir,'load-run-metadata.json'),JSON.stringify(metadata,null,2));
const resource=fs.createWriteStream(path.join(dir,'resources.jsonl'));
let busy=false;
function sample(){if(busy)return;busy=true;try{
 const status=docker(['exec','nfr-be-20261206','cat','/proc/1/status']);
 const rss=Number(status.match(/^VmRSS:\s+(\d+)/m)?.[1])*1024;
 const threads=Number(status.match(/^Threads:\s+(\d+)/m)?.[1]);
 const stats=docker(['stats','--no-stream','--format','{{json .}}','nfr-be-20261206','nfr-pg-20261206']).split('\n').map(s=>JSON.parse(s));
 const state=JSON.parse(docker(['inspect','--format','{"restartCount":{{.RestartCount}},"oomKilled":{{.State.OOMKilled}},"running":{{.State.Running}}}','nfr-be-20261206']));
 const db=JSON.parse(sql("SELECT json_build_object('connections',count(*),'active',count(*) FILTER(WHERE state='active'),'idleInTransaction',count(*) FILTER(WHERE state='idle in transaction')) FROM pg_stat_activity WHERE datname='nfr'"));
 resource.write(JSON.stringify({at:new Date().toISOString(),stage:metadata.currentStage,rssBytes:rss,threads,stats,state,db})+'\n');
}catch(e){resource.write(JSON.stringify({at:new Date().toISOString(),stage:metadata.currentStage,error:e.message})+'\n');}finally{busy=false;}}
async function stage(name,duration,min){
 metadata.currentStage=name;const s={name,duration,startedAt:new Date().toISOString()};metadata.stages.push(s);save();
 const args=['run','--rm','--name','nfr-load-'+name,'--network','nfr-local-20261206','--cpus','2','--memory','2g','--user','0','--mount',`type=bind,source=${dir},target=/work`,'-w','/work','-e','DURATION='+duration,'-e','MIN_SAMPLES='+min,'-e','RUN_ID='+name,'grafana/k6@sha256:3d8e5c7f1d53ec59408c2ffbd9943602a0985ffcbd4a2430ec00f3ffca89796e','run','--quiet','--no-usage-report','--out','json=/work/'+name+'-raw.json.gz','load.js'];
 const log=fs.createWriteStream(path.join(dir,name+'-load.log'));const child=spawn('docker',args,{stdio:['ignore','pipe','pipe'],windowsHide:true});child.stdout.pipe(log);child.stderr.pipe(log);
 const timer=setInterval(sample,10000);sample();
 s.exitCode=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('exit',resolve)});clearInterval(timer);sample();log.end();s.finishedAt=new Date().toISOString();save();console.log('Completed',name,'exit',s.exitCode);
 return s.exitCode;
}
clean();
docker(['exec','nfr-pg-20261206','pg_dump','-U','nfr','-d','nfr','-Fc','-f','/tmp/nfr-baseline.dump']);
docker(['cp','nfr-pg-20261206:/tmp/nfr-baseline.dump',path.join(dir,'nfr-baseline.dump')]);
metadata.fixtureCounts=JSON.parse(sql("SELECT json_build_object('hotels',(SELECT count(*) FROM hotels),'roomTypes',(SELECT count(*) FROM room_types),'rooms',(SELECT count(*) FROM rooms),'rates',(SELECT count(*) FROM room_rates),'bookings',(SELECT count(*) FROM bookings),'bookingItems',(SELECT count(*) FROM booking_items),'nightPrices',(SELECT count(*) FROM booking_night_prices),'users',(SELECT count(*) FROM users))"));
save();
if(await stage('warmup','2m',1)!==0){metadata.aborted='Warmup failed; inspect response checks before measuring';save();process.exitCode=1;}
else{clean();await stage('survey-01','30m',1000);metadata.afterCounts=JSON.parse(sql("SELECT json_build_object('bookings',(SELECT count(*) FROM bookings),'newBookings',(SELECT count(*) FROM bookings WHERE idempotency_key LIKE 'nfr-survey-01-%'),'orphanHolds',(SELECT count(*) FROM inventory_reservations r LEFT JOIN bookings b ON b.id=r.booking_id WHERE r.booking_id IS NOT NULL AND b.id IS NULL),'orphanItems',(SELECT count(*) FROM booking_items i LEFT JOIN bookings b ON b.id=i.booking_id WHERE b.id IS NULL))"));}
metadata.finishedAt=new Date().toISOString();delete metadata.currentStage;save();resource.end();
