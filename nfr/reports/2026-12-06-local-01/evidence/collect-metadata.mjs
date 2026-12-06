import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';
const dir=path.dirname(fileURLToPath(import.meta.url)),backend=process.cwd(),root=path.resolve(backend,'../..');
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const git=(cwd,args)=>execFileSync('git',['-c','safe.directory=*',...args],{cwd,encoding:'utf8'}).trim();
const result={at:new Date().toISOString(),node:process.version,repositories:[],artifacts:{},images:{}};
for(const [name,cwd]of [['backend',backend],['frontend',path.join(root,'hotel-booking-frontend')],['infrastructure',path.join(root,'infrastructure/infrastructure')]]){
 const files=git(cwd,['ls-files']).split('\n').filter(p=>p.startsWith('src/')||['pom.xml','package.json','package-lock.json','Dockerfile'].includes(p));
 const entries=files.filter(p=>fs.existsSync(path.join(cwd,p))).map(p=>({path:p,sha256:sha(fs.readFileSync(path.join(cwd,p))),modifiedAt:fs.statSync(path.join(cwd,p)).mtime.toISOString()}));
 fs.writeFileSync(path.join(dir,name+'-source-manifest.json'),JSON.stringify(entries,null,2));
 result.repositories.push({name,path:cwd,head:git(cwd,['rev-parse','HEAD']),status:git(cwd,['status','--short']),sourceFiles:entries.length,sourceManifestSha256:sha(JSON.stringify(entries))});
}
const jar=path.join(backend,'target/hotel-booking-backend-0.0.1-SNAPSHOT.jar');result.artifacts.backendJarSha256=sha(fs.readFileSync(jar));
for(const image of ['grafana/k6:latest','eclipse-temurin:21-jre-jammy','postgres:17'])result.images[image]=execFileSync('docker',['inspect','--format','{{json .RepoDigests}}',image],{encoding:'utf8'}).trim();
result.docker=execFileSync('docker',['info','--format','{"serverVersion":"{{.ServerVersion}}","os":"{{.OSType}}","logicalCPUs":{{.NCPU}},"memoryBytes":{{.MemTotal}}}'],{encoding:'utf8'}).trim();
result.postgres=execFileSync('docker',['exec','nfr-pg-20261206','psql','-U','nfr','-d','nfr','-At','-c','SELECT version()'],{encoding:'utf8'}).trim();
result.containerLimits={backend:{cpus:2,memoryBytes:2147483648,heapMaxBytes:1073741824},postgres:{cpus:2,memoryBytes:3221225472},loadGenerator:{cpus:2,memoryBytes:2147483648}};
result.observations=['Working tree contains pre-existing uncommitted frontend changes; measurements describe this working tree, not a clean HEAD-only build.','Only documentation and measurement artifacts were authored by this NFR task; no product-source fixes.','Source manifests captured during run; FE modified files inspected were from previous day.'];
fs.writeFileSync(path.join(dir,'environment.json'),JSON.stringify(result,null,2));console.log(result.repositories.map(r=>({name:r.name,head:r.head,files:r.sourceFiles})));console.log('Backend jar',result.artifacts.backendJarSha256);
