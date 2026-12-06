const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('C:/Users/Admin/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const f=JSON.parse(fs.readFileSync(path.join(__dirname,'fixture.json'))),axePath=path.join(__dirname,'browser-tools/node_modules/axe-core/axe.min.js');
const report={startedAt:new Date().toISOString(),base:'http://127.0.0.1:15174',backend:'restored test backend :18082',axeVersion:require('./browser-tools/node_modules/axe-core/package.json').version,engines:[],cases:[],limits:['Installed desktop Chrome and Edge only; no two-version coverage, Firefox, Android device or iOS Safari.','Viewport emulation is not real mobile-browser testing.','Automated WCAG A/AA checks only; screen reader, complete keyboard flows and true browser 200% zoom not certified.','Frontend served by Vite dev server, not public gateway or production FE artifact.']};
const save=()=>fs.writeFileSync(path.join(__dirname,'browser-results.json'),JSON.stringify(report,null,2));
const pages=[['home','/'],['login','/login'],['forgot-password','/forgot-password'],['search','/explore'],['hotel',`/stays/${f.hotelId}?checkIn=${f.checkIn}&checkOut=${f.checkOut}&adults=2&children=0`]];
(async()=>{
for(const channel of ['chrome','msedge']){
 const browser=await chromium.launch({channel,headless:true});report.engines.push({channel,version:browser.version()});
 for(const width of [360,390,768,1366]){
  const context=await browser.newContext({viewport:{width,height:900},locale:'vi-VN'});
  for(const [name,url]of pages){
   const page=await context.newPage(),errors=[],api=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.url().startsWith(report.base+'/api/'))api.push({path:new URL(r.url()).pathname,status:r.status()});});
   const result={channel,viewport:{width,height:900},page:name,path:url};
   try{
    const response=await page.goto(report.base+url,{waitUntil:'domcontentloaded'});
    await page.waitForLoadState('networkidle',{timeout:20000}).catch(()=>{});
    await page.addScriptTag({path:axePath});
    const scan=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,helpUrl:v.helpUrl,nodes:v.nodes.map(n=>({target:n.target,html:n.html,failureSummary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length})),passes:r.passes.length};});
    result.status=response.status();result.axe=scan;result.runtimeErrors=errors;result.apiResponses=api;
    result.layout=await page.evaluate(()=>({innerWidth,scrollWidth:document.documentElement.scrollWidth,horizontalOverflow:document.documentElement.scrollWidth>innerWidth+1}));
    result.seriousCritical=scan.violations.filter(v=>['serious','critical'].includes(v.impact)).length;
    result.pass=result.status===200&&errors.length===0&&result.seriousCritical===0&&!result.layout.horizontalOverflow;
    if(channel==='chrome'&&((name==='login'&&width===1366)||(name==='hotel'&&width===390)||!result.pass)){
     const file=`browser-${channel}-${name}-${width}.png`;await page.screenshot({path:path.join(__dirname,file),fullPage:true});result.screenshot=file;
    }
   }catch(e){result.error=e.message;result.pass=false;}
   report.cases.push(result);save();console.log(channel,name,width,'pass='+result.pass,'a11ySerious='+result.seriousCritical,'overflow='+result.layout?.horizontalOverflow);await page.close();
  }
  await context.close();
 }
 // Exercise actual login using synthetic credentials; no real payment/provider operation.
 const context=await browser.newContext({viewport:{width:1366,height:900}}),page=await context.newPage();
 try{
  await page.goto(report.base+'/login?returnTo=%2Fmy-bookings');
  await page.locator('input[name=email]').fill(f.customerEmail);await page.locator('input[name=password]').fill(f.password);
  await page.getByRole('dialog').locator('button[type=submit]').click();
  await page.waitForURL('**/my-bookings',{timeout:20000});
  report.cases.push({channel,page:'login-functional',path:'/login -> /my-bookings',pass:true,finalPath:new URL(page.url()).pathname});
 }catch(e){report.cases.push({channel,page:'login-functional',pass:false,error:e.message});}
 save();await context.close();await browser.close();
}
report.finishedAt=new Date().toISOString();save();console.log('Browser probes complete',report.cases.length,'cases');
})().catch(e=>{report.fatal=e.message;save();console.error(e);process.exitCode=1});
