import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),f=JSON.parse(fs.readFileSync(path.join(dir,'fixture.json')));
async function request(method,url,body,token){const r=await fetch('http://127.0.0.1:18081'+url,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body)});return {status:r.status,body:await r.json()};}
const owner=(await request('POST','/api/v1/auth/login',{email:f.ownerEmail,password:f.password})).body.data.accessToken;
const customer=(await request('POST','/api/v1/auth/login',{email:f.customerEmail,password:f.password})).body.data.accessToken;
const avail=await request('GET',`/api/v1/hotels/${f.hotelId}/availability?checkInDate=${f.checkIn}&checkOutDate=${f.checkOut}&adults=2&children=0&quantity=1`);
const url=`/api/v1/management/hotels/${f.hotelId}/room-types/${f.ratesRoomTypeId}/rates`,body={startDate:f.checkIn,endDateExclusive:f.checkOut,amount:1000000,currency:'VND'};
const allowed=await request('PUT',url,body,owner),denied=await request('PUT',url,body,customer),other=await request('PUT','/api/v1/management/hotels/20000000-0000-4000-8000-000000000026/room-types/30000000-0000-4000-8000-000000000130/rates',body,owner);
const results={at:new Date().toISOString(),supersedes:['smoke-availability','authorization-selected-cases status expectation only'],corrections:['Availability query uses checkInDate/checkOutDate, confirmed from DTO.','Out-of-scope hotel management returns 404 to conceal existence, allowed by NFR-007; positive control added.'],availability:{status:avail.status,pass:avail.status===200,roomTypes:avail.body.data?.roomTypes?.length},authorization:{owner:allowed.status,customer:denied.status,otherHotel:other.status,pass:allowed.status===200&&denied.status===404&&other.status===404}};
fs.writeFileSync(path.join(dir,'preflight-corrections.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));
