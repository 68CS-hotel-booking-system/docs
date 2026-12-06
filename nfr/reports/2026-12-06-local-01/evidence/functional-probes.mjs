import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const dir=path.dirname(fileURLToPath(import.meta.url));
const f=JSON.parse(fs.readFileSync(path.join(dir,'fixture.json')));
const base='http://127.0.0.1:18081';
const results={startedAt:new Date().toISOString(),base,tests:[]};
const id=(g,n)=>`${String(g).padEnd(8,'0')}-0000-4000-8000-${String(n).padStart(12,'0')}`;
const sql=q=>execFileSync('docker',['exec','nfr-pg-20261206','psql','-U','nfr','-d','nfr','-At','-v','ON_ERROR_STOP=1','-c',q],{encoding:'utf8'}).trim();
const addDays=n=>new Date(Date.parse(f.checkIn+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
async function req(method,url,body,token,headers={}){
 const start=performance.now();
 const r=await fetch(base+url,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...headers},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
 const text=await r.text();let json;try{json=JSON.parse(text)}catch{json={raw:text.slice(0,200)}}
 return {status:r.status,json,ms:performance.now()-start,cookies:r.headers.getSetCookie()};
}
const record=(name,data)=>{results.tests.push({name,...data});fs.writeFileSync(path.join(dir,'functional-results.json'),JSON.stringify(results,null,2));console.log(name,JSON.stringify(data));};
async function login(email=f.customerEmail){const r=await req('POST','/api/v1/auth/login',{email,password:f.password,rememberMe:false});if(r.status!==200||!r.json.data?.accessToken)throw Error('Login smoke failed: '+JSON.stringify(r.json));return r;}
const customer=await login(),owner=await login(f.ownerEmail),customerB=await login('nfr-customer-2@example.test');
const token=customer.json.data.accessToken,ot=owner.json.data.accessToken;
const payload=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString());
record('login-and-token-smoke',{status:customer.status,accessTtlSeconds:payload.exp-payload.iat,refreshCookieHttpOnly:customer.cookies.some(c=>c.startsWith('refresh_token=')&&/HttpOnly/.test(c)),sameSiteLax:customer.cookies.some(c=>c.startsWith('refresh_token=')&&/SameSite=Lax/.test(c)),hashRows:sql("SELECT count(*) FROM users WHERE password_hash LIKE '{pbkdf2-v1}%'"),pass:payload.exp-payload.iat===900});
for(const [name,url] of [['health','/actuator/health'],['search','/api/v1/hotels?page=0&size=20'],['detail',`/api/v1/hotels/${f.hotelId}`],['availability',`/api/v1/hotels/${f.hotelId}/availability?checkInDate=${f.checkIn}&checkOutDate=${f.checkOut}&adults=2&children=0&quantity=1`]]){const r=await req('GET',url);record('smoke-'+name,{status:r.status,pass:r.status===200,body:r.status!==200?r.json:undefined});}
const book=(hotel=f.hotelId,rt=f.roomTypeId,n=0)=>({hotelId:hotel,checkIn:addDays(n),checkOut:addDays(n+2),booker:{fullName:'NFR Guest',email:'synthetic@example.test',phone:'+84909998877'},items:[{roomTypeId:rt,quantity:1,adults:2,children:0}],quotedTotalAmount:2000000});
const valid=await req('POST','/api/v1/bookings',book(),token,{'Idempotency-Key':'nfr-positive-smoke'});
record('booking-smoke',{status:valid.status,pass:valid.status===201,bookingId:valid.json.data?.id,body:valid.status!==201?valid.json:undefined});
const rquote=await req('POST',`/api/v1/hotels/${f.hotelId}/quote`,{checkIn:f.checkIn,checkOut:f.checkOut,items:[{roomTypeId:f.roomTypeId,quantity:1,adults:2,children:0}]});
record('quote-smoke',{status:rquote.status,pass:rquote.status===200&&rquote.json.data?.totalAmount===2000000,body:rquote.status!==200?rquote.json:undefined});
const rates=`/api/v1/management/hotels/${f.hotelId}/room-types/${f.ratesRoomTypeId}/rates`;
const rb={startDate:f.checkIn,endDateExclusive:f.checkOut,amount:1000000,currency:'VND'};
const access=[];
for(const [name,url,t,expected] of [['no-token',rates,null,401],['customer-as-owner',rates,token,404],['owner-other-hotel',`/api/v1/management/hotels/${id(2,26)}/room-types/${id(3,130)}/rates`,ot,404],['invalid-token',rates,'invalid',401]]){const r=await req('PUT',url,rb,t);access.push({name,status:r.status,code:r.json.code,expected,pass:r.status===expected});}
if(valid.json.data?.id){const r=await req('GET',`/api/v1/bookings/${valid.json.data.id}`,undefined,customerB.json.data.accessToken);access.push({name:'other-customer-booking',status:r.status,code:r.json.code,pass:[403,404].includes(r.status)});}
record('authorization-selected-cases',{cases:access,pass:access.every(x=>x.pass)});
const bad=await req('PUT',rates,{...rb,amount:0},ot);const missing=await req('POST','/api/v1/bookings',{},token);
record('validation-selected-cases',{zeroRateStatus:bad.status,emptyBookingStatus:missing.status,pass:bad.status===400&&missing.status===400});
const attempts=[];for(let i=0;i<11;i++){const r=await req('POST','/api/v1/auth/login',{email:'nfr-customer-200@example.test',password:'WrongPassword2026'});attempts.push({attempt:i+1,status:r.status,code:r.json.code});}
record('NFR-003-login-rate-limit',{windowSeconds:60,attempts,pass:attempts[10].status===429});
const rounds=[];
for(let round=0;round<20;round++){
 const b=book(f.raceHotelId,f.raceRoomTypeId,round*2);
 const responses=await Promise.all(Array.from({length:100},(_,i)=>req('POST','/api/v1/bookings',b,token,{'Idempotency-Key':`nfr-race-${round}-${i}`})));
 const counts={};for(const r of responses){const k=r.status+':'+(r.json.code??'success');counts[k]=(counts[k]??0)+1;}
 const success=responses.filter(r=>r.status===201).length;
 const conflict=responses.filter(r=>r.status===409&&r.json.code==='INSUFFICIENT_INVENTORY').length;
 const db=JSON.parse(sql(`SELECT json_build_object('bookings',count(*),'items',(SELECT count(*) FROM booking_items i JOIN bookings b ON i.booking_id=b.id WHERE b.hotel_id='${f.raceHotelId}' AND b.check_in='${b.checkIn}'),'holds',(SELECT count(*) FROM inventory_reservations r JOIN bookings b ON r.booking_id=b.id WHERE b.hotel_id='${f.raceHotelId}' AND b.check_in='${b.checkIn}')) FROM bookings WHERE hotel_id='${f.raceHotelId}' AND check_in='${b.checkIn}'`));
 rounds.push({round:round+1,checkIn:b.checkIn,counts,db,pass:success===1&&conflict===99&&db.bookings===1&&db.items===1&&db.holds===2});
 console.log('race round',round+1,JSON.stringify(counts));
}
record('NFR-004-last-room-http-race',{concurrentRequests:100,rounds,pass:rounds.every(r=>r.pass),failureInjection:'not part of this HTTP probe'});
const idemKey='nfr-idempotency-20';const idem=await Promise.all(Array.from({length:20},()=>req('POST','/api/v1/bookings',book(f.raceHotelId,f.raceRoomTypeId,44),token,{'Idempotency-Key':idemKey})));
const bookingIds=[...new Set(idem.map(r=>r.json.data?.id).filter(Boolean))];
const idemRows=+sql(`SELECT count(*) FROM bookings WHERE idempotency_key='${idemKey}'`);
record('NFR-005-booking-idempotency',{responses:idem.map(r=>({status:r.status,code:r.json.code,bookingId:r.json.data?.id})),bookingIds,dbRows:idemRows,pass:idem.every(r=>[200,201].includes(r.status))&&bookingIds.length===1&&idemRows===1,ipnReplay:'covered only by existing automated tests, not 100-request HTTP probe'});
const toggles=await Promise.all(Array.from({length:20},()=>req('PATCH',`/api/v1/management/hotels/${f.hotelId}/vouchers/${f.voucherId}`,{enabled:false,expectedVersion:0},ot)));
const vc=JSON.parse(sql(`SELECT json_build_object('enabled',enabled,'version',version) FROM hotel_vouchers WHERE id='${f.voucherId}'`));
record('NFR-006-voucher-version',{statuses:toggles.map(r=>({status:r.status,code:r.json.code})),db:vc,pass:toggles.filter(r=>r.status===200).length===1&&toggles.filter(r=>r.status===409).length===19&&vc.version===1&&vc.enabled===false});
const session=await login('nfr-customer-199@example.test');
const raw=session.cookies.find(c=>c.startsWith('refresh_token=')).split(';')[0].slice('refresh_token='.length);
const rotate=await req('POST','/api/v1/auth/refresh',{refreshToken:raw});
const rotated=rotate.cookies.find(c=>c.startsWith('refresh_token='))?.split(';')[0].slice('refresh_token='.length);
const replay=await req('POST','/api/v1/auth/refresh',{refreshToken:raw});
const afterReplay=rotated?await req('POST','/api/v1/auth/refresh',{refreshToken:rotated}):null;
record('NFR-008-refresh-family-replay',{rotateStatus:rotate.status,replayStatus:replay.status,childAfterReplayStatus:afterReplay?.status,pass:rotate.status===200&&replay.status===401&&afterReplay?.status===401});
results.finishedAt=new Date().toISOString();fs.writeFileSync(path.join(dir,'functional-results.json'),JSON.stringify(results,null,2));
console.log('Completed functional probes; failures:',results.tests.filter(x=>!x.pass).map(x=>x.name).join(', '));
