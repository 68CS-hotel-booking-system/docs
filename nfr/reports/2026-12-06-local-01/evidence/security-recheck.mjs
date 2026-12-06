import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';
const dir=path.dirname(fileURLToPath(import.meta.url)),f=JSON.parse(fs.readFileSync(path.join(dir,'fixture.json'))),base='http://127.0.0.1:18083';
const sql=q=>execFileSync('docker',['exec','nfr-restore-pg-20261206','psql','-U','nfr','-d','restored','-At','-v','ON_ERROR_STOP=1','-c',q],{encoding:'utf8'}).trim();
async function req(method,url,body,token,headers={}){const start=performance.now();const r=await fetch(base+url,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...headers},body:body===undefined?undefined:JSON.stringify(body)});return {at:new Date().toISOString(),status:r.status,body:await r.json(),cookies:r.headers.getSetCookie(),ms:performance.now()-start};}
const report={at:new Date().toISOString(),base,tests:[]};const add=(name,data)=>{report.tests.push({name,...data});fs.writeFileSync(path.join(dir,'security-results.json'),JSON.stringify(report,null,2));console.log(name,JSON.stringify(data));};
const start=Date.now(),attempts=[];for(let i=0;i<11;i++){const r=await req('POST','/api/v1/auth/login',{email:'nfr-customer-196@example.test',password:'WrongPassword2026'});attempts.push({at:r.at,attempt:i+1,status:r.status,code:r.body.code,ms:r.ms});}
add('NFR-003-timed-invalid-logins',{startedAt:new Date(start).toISOString(),elapsedSeconds:(Date.now()-start)/1000,attempts,pass:Date.now()-start<60000&&attempts[10].status===429});
const salts=[];for(const n of [197,198]){
 const email=`nfr-customer-${n}@example.test`,session=await req('POST','/api/v1/auth/login',{email,password:f.password});const oldToken=session.body.data.accessToken;
 const changed=await req('POST','/api/v1/users/me/password',{currentPassword:f.password,newPassword:'NfrChanged2026'},oldToken);
 const hash=sql(`SELECT password_hash FROM users WHERE email='${email}'`),bytes=Buffer.from(hash.slice('{pbkdf2-v1}'.length),'hex'),salt=bytes.subarray(0,16),expected=crypto.pbkdf2Sync('NfrChanged2026',salt,600000,32,'sha256');salts.push(salt.toString('hex'));
 const stale=await req('GET','/api/v1/users/me',undefined,oldToken);
 const fresh=await req('POST','/api/v1/auth/login',{email,password:'NfrChanged2026'});
 add('NFR-008-password-hash-'+n,{changeStatus:changed.status,encoding:hash.startsWith('{pbkdf2-v1}')?'pbkdf2-v1':'other',saltBytes:salt.length,verifiedIterations:600000,derivedHashMatches:crypto.timingSafeEqual(expected,bytes.subarray(16)),oldAccessTokenStatus:stale.status,newLoginStatus:fresh.status,pass:changed.status===200&&stale.status===401&&fresh.status===200&&crypto.timingSafeEqual(expected,bytes.subarray(16))});
}
add('NFR-008-new-password-salts',{samples:2,distinctSalts:new Set(salts).size,pass:new Set(salts).size===2});
const session=await req('POST','/api/v1/auth/login',{email:'nfr-customer-195@example.test',password:f.password});
const raw=session.cookies.find(x=>x.startsWith('refresh_token=')).split(';')[0].slice(14),digest=crypto.createHash('sha256').update(raw).digest('hex');
const original=sql(`SELECT expires_at FROM refresh_tokens WHERE token_hash='${digest}'`);const ttl=(Date.parse(original)-Date.now())/1000;
const csrf=await req('POST','/api/v1/auth/refresh',undefined,undefined,{Cookie:'refresh_token='+raw});
const rotate=await req('POST','/api/v1/auth/refresh',{refreshToken:raw});const child=rotate.cookies.find(x=>x.startsWith('refresh_token='))?.split(';')[0].slice(14),childDigest=crypto.createHash('sha256').update(child).digest('hex');
const next=sql(`SELECT expires_at FROM refresh_tokens WHERE token_hash='${childDigest}'`);
add('NFR-008-refresh-ttl-and-csrf',{refreshTtlSeconds:ttl,originalExpiresAt:original,rotatedExpiresAt:next,csrfMissingHeaderStatus:csrf.status,rotationStatus:rotate.status,invalidHashRows:+sql("SELECT count(*) FROM refresh_tokens WHERE token_hash !~ '^[0-9a-f]{64}$'"),pass:Math.abs(ttl-604800)<10&&original===next&&csrf.status===400&&csrf.body.detail.includes('CSRF')&&rotate.status===200});
const customer=await req('POST','/api/v1/auth/login',{email:f.customerEmail,password:f.password});const t=customer.body.data.accessToken;
const book={hotelId:f.hotelId,checkIn:f.checkIn,checkOut:f.checkOut,booker:{fullName:'NFR Guest',email:'guest@example.test',phone:'+84909998877'},items:[{roomTypeId:f.roomTypeId,quantity:1,adults:2,children:0}],quotedTotalAmount:2000000};
const key='nfr-mismatched-content',one=await req('POST','/api/v1/bookings',book,t,{'Idempotency-Key':key}),other=await req('POST','/api/v1/bookings',{...book,booker:{...book.booker,fullName:'Changed Content'}},t,{'Idempotency-Key':key});
add('NFR-005-same-key-different-content',{firstStatus:one.status,changedContentStatus:other.status,code:other.body.code,dbRows:+sql(`SELECT count(*) FROM bookings WHERE idempotency_key='${key}'`),pass:one.status===201&&other.status===409});
