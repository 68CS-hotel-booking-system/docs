import http from 'k6/http';
import {check} from 'k6';
import exec from 'k6/execution';
import {Rate,Trend,Counter} from 'k6/metrics';
const f=JSON.parse(open('./fixture.json'));
const base=__ENV.BASE_URL||'http://nfr-be-20261206:8080';
const duration=__ENV.DURATION||'30m';
const minimum=Number(__ENV.MIN_SAMPLES||1000);
const failures=new Rate('unexpected_error');
const endpoints=['search','detail','availability','quote','booking','rates','login'];
const latency={},samples={};
for(const e of endpoints){latency[e]=new Trend('latency_'+e,true);samples[e]=new Counter('samples_'+e);}
const scenarios={},thresholds={dropped_iterations:['count==0'],unexpected_error:['rate<0.01']};
for(const e of endpoints){
 const rate=['booking','rates'].includes(e)?3:e==='login'?1:4;
 const timeUnit=['booking','rates'].includes(e)?'2s':'1s';
 const pre=e==='login'?12:8;
 scenarios[e]={executor:'constant-arrival-rate',exec:e,rate,timeUnit,duration,preAllocatedVUs:pre,maxVUs:pre*2,gracefulStop:'30s'};
 thresholds['samples_'+e]=['count>='+minimum];
 thresholds['unexpected_error{endpoint:'+e+'}']=['rate<0.01'];
 thresholds['latency_'+e]=e==='login'?['p(95)<=2500','p(99)<=5000']:['booking','rates'].includes(e)?['p(95)<=2000','p(99)<=4000']:['p(95)<=1000','p(99)<=2000'];
}
export const options={scenarios,thresholds,summaryTrendStats:['avg','min','med','max','p(95)','p(99)'],systemTags:['status','method','name','scenario','expected_response'],discardResponseBodies:false};
const id=(g,n)=>`${String(g).padEnd(8,'0')}-0000-4000-8000-${String(n).padStart(12,'0')}`;
function loginRequest(email,endpoint='aux_login'){
 return http.post(base+'/api/v1/auth/login',JSON.stringify({email,password:f.password,rememberMe:false}),{headers:{'Content-Type':'application/json'},tags:{endpoint,name:'POST /auth/login ('+endpoint+')'},timeout:'30s'});
}
export function setup(){
 const customer=loginRequest(f.customerEmail).json('data');
 const owner=loginRequest(f.ownerEmail).json('data');
 const ownerB=loginRequest('nfr-owner-2@example.test').json('data');
 if(!customer?.accessToken||!owner?.accessToken||!ownerB?.accessToken)throw Error('Setup login failed');
 return {customer,owner,ownerB};
}
const cache={};
function token(data,kind){
 let session=cache[kind]||data[kind];
 if(Date.now()>=Date.parse(session.expiresAt)-60000){
  const email=kind==='customer'?f.customerEmail:kind==='owner'?f.ownerEmail:'nfr-owner-2@example.test';
  const r=loginRequest(email);session=r.json('data');
  if(!session?.accessToken)throw Error('Auxiliary login failed: '+r.status);
  cache[kind]=session;
 }
 return session.accessToken;
}
function params(endpoint,t){return {headers:{'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},tags:{endpoint,name:endpoint},timeout:'30s'};}
function observe(e,r,valid){
 let body;try{body=r.json()}catch{}
 const ok=valid(r,body);
 latency[e].add(r.timings.duration);samples[e].add(1);failures.add(!ok,{endpoint:e});
 check(r,{[e+' status and body']:()=>ok});
 if(!ok&&exec.scenario.iterationInTest<5)console.error(e+' '+r.status+' '+JSON.stringify(body));
}
const hotel=()=>((exec.scenario.iterationInTest%50)+1);
export function search(){observe('search',http.get(base+'/api/v1/hotels?cityId='+f.cityId+'&page=0&size=20',params('search')),(r,b)=>r.status===200&&!!b?.data);}
export function detail(){observe('detail',http.get(base+'/api/v1/hotels/'+id(2,hotel()),params('detail')),(r,b)=>r.status===200&&!!b?.data?.id);}
export function availability(){observe('availability',http.get(base+'/api/v1/hotels/'+id(2,hotel())+'/availability?checkInDate='+f.checkIn+'&checkOutDate='+f.checkOut+'&adults=2&children=0&quantity=1',params('availability')),(r,b)=>r.status===200&&!!b?.data);}
export function quote(){
 const h=hotel(),rt=(h-1)*5+1;
 observe('quote',http.post(base+'/api/v1/hotels/'+id(2,h)+'/quote',JSON.stringify({checkIn:f.checkIn,checkOut:f.checkOut,items:[{roomTypeId:id(3,rt),quantity:1,adults:2,children:0}]}),params('quote')),(r,b)=>r.status===200&&b?.data?.totalAmount===2000000);
}
export function booking(data){
 const iteration=exec.scenario.iterationInTest;
 const h=iteration%50+1,rt=(h-1)*5+(Math.floor(iteration/50)%4)+1;
 const p=params('booking',token(data,'customer'));
 p.headers['Idempotency-Key']='nfr-'+(__ENV.RUN_ID||'local')+'-'+iteration;
 observe('booking',http.post(base+'/api/v1/bookings',JSON.stringify({hotelId:id(2,h),checkIn:f.checkIn,checkOut:f.checkOut,booker:{fullName:'NFR Synthetic Guest',email:'synthetic@example.test',phone:'+84909998877'},items:[{roomTypeId:id(3,rt),quantity:1,adults:2,children:0}],quotedTotalAmount:2000000}),p),(r,b)=>r.status===201&&b?.data?.totalAmount===2000000&&!!b?.data?.id);
}
export function rates(data){
 const h=hotel();
 observe('rates',http.put(base+'/api/v1/management/hotels/'+id(2,h)+'/room-types/'+id(3,h*5)+'/rates',JSON.stringify({startDate:f.checkIn,endDateExclusive:f.checkOut,amount:1000000,currency:'VND'}),params('rates',token(data,h<=25?'owner':'ownerB'))),(r,b)=>r.status===200&&!!b?.data);
}
export function login(){const n=exec.scenario.iterationInTest%200+1;observe('login',loginRequest('nfr-customer-'+n+'@example.test','login'),(r,b)=>r.status===200&&!!b?.data?.accessToken);}
export function handleSummary(data){return {['/work/'+(__ENV.RUN_ID||'local')+'-summary.json']:JSON.stringify(data,null,2),stdout:JSON.stringify({run:__ENV.RUN_ID,checks:data.metrics.checks?.values,unexpected_error:data.metrics.unexpected_error?.values,dropped_iterations:data.metrics.dropped_iterations?.values},null,2)+'\n'};}
