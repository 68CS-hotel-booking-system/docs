import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const read=n=>JSON.parse(fs.readFileSync(path.join(dir,n),'utf8').replace(/^\uFEFF/,''));
const percentile=(xs,p)=>{const a=[...xs].sort((x,y)=>x-y),i=(a.length-1)*p,lo=Math.floor(i);return a.length?a[lo]+(a[Math.ceil(i)]-a[lo])*(i-lo):null;};
const partial=process.argv.includes('--partial');
const raw=zlib.gunzipSync(fs.readFileSync(path.join(dir,'survey-01-raw.json.gz')),partial?{finishFlush:zlib.constants.Z_SYNC_FLUSH}:{}).toString();
const values={},counts={},errors={};let httpRequests=0,mainRequests=0,auxRequests=0,dropped=0;
for(const line of raw.split('\n')){let r;try{r=JSON.parse(line)}catch{continue;}if(r.type!=='Point')continue;const m=r.metric,d=r.data;
 if(m.startsWith('latency_'))(values[m.slice(8)]??=[]).push(d.value);
 if(m.startsWith('samples_'))counts[m.slice(8)]=(counts[m.slice(8)]||0)+d.value;
 if(m==='unexpected_error')errors[d.tags.endpoint]=(errors[d.tags.endpoint]||0)+d.value;
 if(m==='http_reqs'){httpRequests+=d.value;if(d.tags.endpoint==='aux_login')auxRequests+=d.value;else mainRequests+=d.value;}
 if(m==='dropped_iterations')dropped+=d.value;
}
const endpoints=Object.entries(values).map(([endpoint,xs])=>({endpoint,samples:counts[endpoint],unexpectedErrors:errors[endpoint]||0,errorRate:(errors[endpoint]||0)/counts[endpoint],avgMs:xs.reduce((a,b)=>a+b,0)/xs.length,p95Ms:percentile(xs,.95),p99Ms:percentile(xs,.99),maxMs:Math.max(...xs)}));
const resourceLines=fs.readFileSync(path.join(dir,'resources.jsonl'),'utf8').trim().split('\n').map(x=>JSON.parse(x));
const resources=resourceLines.filter(x=>x.stage==='survey-01'&&!x.error),rss=resources.map(x=>x.rssBytes);
const result={at:new Date().toISOString(),partial,httpRequests,mainRequests,auxRequests,dropped,endpoints,resources:{samples:resources.length,failedSamples:resourceLines.filter(x=>x.stage==='survey-01'&&x.error).length,rssP95GiB:percentile(rss,.95)/2**30,rssMaxGiB:Math.max(...rss)/2**30,threadsMax:Math.max(...resources.map(x=>x.threads)),restartsMax:Math.max(...resources.map(x=>x.state.restartCount)),oomObserved:resources.some(x=>x.state.oomKilled),dbConnectionsMax:Math.max(...resources.map(x=>x.db.connections)),dbActiveMax:Math.max(...resources.map(x=>x.db.active))}};
if(!partial){result.k6Summary=read('survey-01-summary.json');fs.writeFileSync(path.join(dir,'analysis.json'),JSON.stringify(result,null,2));}
console.log(JSON.stringify({...result,k6Summary:undefined},null,2));
