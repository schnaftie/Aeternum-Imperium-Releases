const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const original=path.resolve(process.argv[2]),filename=original+'.test142-fixture.html',dir=path.resolve(process.argv[3]||'visual-proof142');
fs.mkdirSync(dir,{recursive:true});
const source=fs.readFileSync(original,'utf8'),end=source.lastIndexOf('</script>');
fs.writeFileSync(filename,source.slice(0,end)+'\n;globalThis.__agameTest=(code,arg)=>eval("("+code+")(arg)");\n'+source.slice(end),'utf8');
const scoped=(page,fn,arg)=>page.evaluate(({code,arg})=>globalThis.__agameTest(code,arg),{code:fn.toString(),arg});
const cfg={...(process.platform==='win32'?{channel:'msedge'}:{executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']};
(async()=>{
 const browser=await chromium.launch(cfg);
 try {
 for(const [width,height,theme] of [[1440,900,'Original'],[1440,900,'Redesign'],[390,844,'Original'],[390,844,'Redesign']]){
  const mobile=width<600,page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>{errors.push(String(e));console.error('PAGE ERROR',e)});
  await page.goto(pathToFileURL(filename).href,{waitUntil:'domcontentloaded'});
  await scoped(page,t=>{
   const w=createWorld({npcCount:0,seed:142,now:0,systems:12}),e=w.empires.player,p=w.planets[e.colonies[0]];
   p.name='Aurora Prime';p.levels={metal_extractor:15,crystal_extractor:12,isotope_refinery:10,solar_array:30,robotics_plant:6,research_institute:4,ship_construction_yard:5};
   const free=Object.values(w.planets).filter(x=>!x.owner).slice(0,29);
   free.forEach((v,i)=>{claim(w,e,v);v.name='Haven '+(i+2);v.levels={metal_extractor:i%10+2,crystal_extractor:i%7+1,isotope_refinery:i%5,solar_array:i%10+10,robotics_plant:2};});
   e.research.stellar_science=56;
   const moon=makeMoon(w,p,e);moon.levels.lunar_habitat=2;
   globalThis.fixture={w,e,p,moon};
   transport={mode:'solo',snapshot:async(pid,sys)=>viewWorld(w,e.id,pid,sys),command:async(cmd)=>{assertNavigation(cmd)}};
   function assertNavigation(cmd){if(cmd.type!=='visit')throw Error('Unexpected game command');}
   document.getElementById('menu32')?.remove();view=viewWorld(w,e.id,moon.id,moon.system);activeId=moon.id;sector=moon.system;activePage='overview';applyTheme157(t,false);render();
  },theme);
  const root=page.locator('#nav');
  assert.equal(await root.locator(':scope > button,:scope > .nav-group').count(),15);
  const showMenu=async()=>{if(mobile&&!await page.locator('#sidebar').evaluate(el=>el.classList.contains('open')))await page.locator('#mobile-nav [data-action=toggle-nav]').tap();};
  await page.locator('.orbit-image174').click();await page.locator('.orbit-ready174').waitFor({timeout:20000});
  const old=await scoped(page,()=>{globalThis.oldRenderer=orbit174.renderer;return view.active.id});
  if(mobile)await page.locator('#mobile-nav [data-page=overview]').tap();else await root.locator('[data-page=overview]').click();
  await page.locator('.orbit-image174').waitFor();
  assert.ok(await scoped(page,()=>!orbit174.open&&orbit174.renderer===null&&oldRenderer.disposed));assert.equal(await scoped(page,()=>view.active.id),old);
  await page.locator('.orbit-image174').click();await page.locator('.orbit-ready174').waitFor({timeout:20000});
  await page.locator('[data-action=orbit-close174]').click();await page.locator('.orbit-image174').waitFor();
  await showMenu();
  await root.locator('[data-page=facilities]').click();
  assert.equal(await scoped(page,()=>activePage),'facilities');
  await showMenu();await root.locator('[data-page=anomaly]').click();assert.equal(await scoped(page,()=>activePage),'anomaly');
  await showMenu();await root.locator('[data-page=life]').click();assert.equal(await scoped(page,()=>activePage),'life');
  await showMenu();await root.locator('[data-key=tools]').click();assert.equal(await scoped(page,()=>activePage),'playerSearch138');
  await showMenu();await root.locator('[data-key=empire]').click();
  await showMenu();await root.locator('[data-page=colonies130]').click();
  const t=page.locator('.colony-table142'),scroll=page.locator('.colony-scroll142');await t.waitFor();assert.equal(await t.locator('.colony-name142').count(),30);
  const before=await scoped(page,()=>JSON.stringify(fixture.w));
  await scroll.evaluate(el=>el.scrollLeft=750);
  const sticky=await scroll.evaluate(el=>{const left=el.getBoundingClientRect().left;const th=el.querySelector('tbody th.colony-sticky142');return {x:el.scrollLeft,relative:th.getBoundingClientRect().left-left}});
  assert.ok(sticky.x>100&&Math.abs(sticky.relative)<3,'sticky first column and actual table scrolling');
  const first=await t.locator('tbody tr:not(.colony-group142)').first().locator('td').nth(1).textContent();
  await page.locator('[data-action=colony-hours142][data-hours="12"]').click();
  assert.ok((await t.locator('thead').innerText()).includes('12 h'));
  assert.ok(await scroll.evaluate(el=>el.scrollLeft>100),'scroll retained on change');
  const second=await t.locator('tbody tr:not(.colony-group142)').first().locator('td').nth(1).textContent();assert.notEqual(first,second);
  await page.locator('[data-action=colony-hours142][data-hours="24"]').click();
  assert.equal(await scoped(page,()=>colonyHours142),24);
  assert.ok(await scoped(page,()=>JSON.stringify(fixture.w))===before,'no game mutation');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'no page overflow');
  await scroll.evaluate(el=>el.scrollLeft=0);await page.screenshot({path:path.join(dir,width+'-'+theme+'-colonies.png')});
  await t.locator('.colony-name142').first().click();await page.locator('.orbit-image174').waitFor();
  assert.ok(await scoped(page,()=>view.active.id===fixture.p.id&&!orbit174.open),'go to normal planet');
  assert.deepEqual(errors,[]);
  console.log('PASS',width,theme,'15 tabs, tools, moon close/reopen, 30 planet table, sticky, scrolling, 1/12/24h, read-only, normal overview');await page.close();
 }
 }finally{await browser.close();fs.rmSync(filename,{force:true})}
})().catch(err=>{console.error(err);process.exitCode=1;});
