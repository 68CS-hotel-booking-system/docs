const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const {chromium}=require('C:/Users/Admin/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const f=JSON.parse(fs.readFileSync(path.join(__dirname,'fixture.json'))),base='http://127.0.0.1:18085',store='http://127.0.0.1:18084';
const report={startedAt:new Date().toISOString(),base,store:'In-memory S3 protocol test double, not Cloudflare R2',tests:[]};
const save=()=>fs.writeFileSync(path.join(__dirname,'media-results.json'),JSON.stringify(report,null,2));
const sql=q=>execFileSync('docker',['exec','nfr-restore-pg-20261206','psql','-U','nfr','-d','restored','-At','-v','ON_ERROR_STOP=1','-c',q],{encoding:'utf8'}).trim();
const state=async()=>({dbRows:+sql('SELECT count(*) FROM media_objects'),storage:await(await fetch(store+'/__state')).json()});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true}),page=await browser.newPage();
 async function image(width,height,type){return Buffer.from(await page.evaluate(([w,h,t])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#3785a0';x.fillRect(0,0,w,h);return c.toDataURL(t).split(',')[1];},[width,height,type]),'base64');}
 const png=await image(2,2,'image/png'),jpeg=await image(2,2,'image/jpeg'),webp=await image(2,2,'image/webp'),pixelsMax=await image(4000,4000,'image/png'),pixelsOver=await image(4001,4000,'image/png');await browser.close();
 const exact=Buffer.alloc(5*1024*1024);png.copy(exact);const over=Buffer.alloc(5*1024*1024+1);png.copy(over);
 const login=await fetch(base+'/api/v1/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:f.ownerEmail,password:f.password})});const token=(await login.json()).data.accessToken;
 async function upload(bytes,name){const data=new FormData();data.set('hotelId',f.hotelId);data.set('purpose','HOTEL_IMAGE');data.set('file',new Blob([bytes],{type:'application/octet-stream'}),name);const start=performance.now();const r=await fetch(base+'/api/v1/media',{method:'POST',headers:{Authorization:'Bearer '+token},body:data,signal:AbortSignal.timeout(50000)});return {status:r.status,body:await r.json(),ms:performance.now()-start};}
 for(const [name,bytes,expected]of [['valid-png',png,201],['valid-jpeg',jpeg,201],['valid-webp',webp,201],['exact-5MiB',exact,201],['over-5MiB',over,413],['exact-16M-pixels',pixelsMax,201],['over-16M-pixels',pixelsOver,400],['empty',Buffer.alloc(0),400],['text-disguised-jpg',Buffer.from('This is not an image'),415],['svg',Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),415]]){
  const before=await state(),r=await upload(bytes,'nfr-'+name+'.jpg'),after=await state();const negative=expected!==201;
  const result={name,inputBytes:bytes.length,inputSha256:crypto.createHash('sha256').update(bytes).digest('hex'),expected,status:r.status,code:r.body.code,contentType:r.body.data?.contentType,elapsedMs:r.ms,dbRowsBefore:before.dbRows,dbRowsAfter:after.dbRows,objectsBefore:before.storage.objects,objectsAfter:after.storage.objects,pass:r.status===expected&&(!negative||(before.dbRows===after.dbRows&&before.storage.objects===after.storage.objects))};
  report.tests.push(result);save();console.log(name,JSON.stringify(result));
 }
 // Model an uncertain provider outcome: PUT commits 45s after receipt, beyond the SDK 30s deadline.
 await fetch(store+'/__delay?ms=45000');const before=await state(),start=Date.now();const timeout=await upload(png,'nfr-provider-uncertain.png');const immediate=await state();
 await fetch(store+'/__delay?ms=0');
 // Three SDK attempts may already be in flight; wait beyond all delayed commits.
 await new Promise(r=>setTimeout(r,45000));const delayed=await state();
 const deleted=JSON.parse(sql("SELECT coalesce(json_agg(json_build_object('id',id,'status',status,'objectKey',object_key)),'[]'::json) FROM media_objects WHERE original_filename='nfr-provider-uncertain.png'"));
 const orphan=deleted.filter(m=>m.status==='DELETED'&&delayed.storage.keys.some(k=>k.endsWith('/'+m.objectKey)));
 report.providerFault={requestStatus:timeout.status,code:timeout.body.code,elapsedMs:timeout.ms,deadline45sPass:timeout.ms<=45000,objectsBefore:before.storage.objects,objectsImmediately:immediate.storage.objects,objectsAfterDelayedCommit:delayed.storage.objects,metadata:deleted,deletedMetadataWithRemainingObjects:orphan.length,observedUnknownOutcomeReconciled:orphan.length===0,waitUntil:new Date().toISOString(),model:'S3 PUT accepted, finishes after client timeout; cleanup DELETE occurs before delayed PUT commit.',events:delayed.storage.events.filter(e=>e.at>=start)};
 report.finishedAt=new Date().toISOString();save();console.log('Provider fault',JSON.stringify(report.providerFault));
})().catch(e=>{report.error=e.message;save();console.error(e);process.exitCode=1});
