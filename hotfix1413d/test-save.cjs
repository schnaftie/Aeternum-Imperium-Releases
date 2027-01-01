const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{const [stage,file,dir,report]=process.argv.slice(2);
 // Seed the actual old game's storage through a test-only module hook at its
 // same file URL, restoring exact bytes before the upgrade/installer check.
 // Verification uses ONLY the unmodified installed hotfix and real UI.
 const original=stage==='seed'?fs.readFileSync(file):null;
 if(original){const s=original.toString('utf8'),end=s.lastIndexOf('</script>');assert.ok(end>0);fs.writeFileSync(file,s.slice(0,end)+'\n;globalThis.__agameTest=(code,arg)=>eval("("+code+")(arg)");\n'+s.slice(end),'utf8');}
 let browser;
 try{
 browser=await chromium.launchPersistentContext(dir,{channel:'msedge',headless:true,args:['--no-first-run','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=browser.pages()[0]||await browser.newPage();page.on('pageerror',e=>console.error('PAGE ERROR',e));await page.goto(pathToFileURL(file).href,{waitUntil:'domcontentloaded'});
 if(stage==='seed'){
  const fn=async()=>{const w=createWorld({npcCount:0,seed:141,now:Date.now()}),p=w.planets[w.empires.player.colonies[0]];
   p.resources.metal=1234567;p.ships.light_freighter=18;p.levels.metal_extractor=6;
   const manual=structuredClone(w);manual.planets[p.id].resources.metal=321000;
   const r=await put(w,expect(null),{backup:manual});applyTheme157('Redesign');localStorage.setItem('agame-number-format','full');localStorage.setItem('agame-effects120','off');
   return {id:p.id,stamp:stamp(r.world),schema:w.schema,metal:p.resources.metal,ship:p.ships.light_freighter};
  };
  const seed=await page.evaluate(code=>globalThis.__agameTest(code),fn.toString());
  fs.writeFileSync(report,JSON.stringify(seed));console.log('PASS real original 1.4.1 browser IndexedDB, manual backup and settings seeded',seed);
 }else{
  const seed=JSON.parse(fs.readFileSync(report,'utf8'));
  const read=async id=>{const d=await new Promise((resolve,reject)=>{const a=indexedDB.open('agame_universe_v040',1);a.onsuccess=()=>resolve(a.result);a.onerror=()=>reject(a.error)});
   const get=k=>new Promise((resolve,reject)=>{const a=d.transaction('state','readonly').objectStore('state').get(k);a.onsuccess=()=>resolve(a.result);a.onerror=()=>reject(a.error)});
   const [w,m,a]=await Promise.all([get('solo'),get('backup'),get('autoBackup')]);d.close();return {stamp:w?.saveStamp,autoStamp:a?.saveStamp,autoMetal:a?.planets[id]?.resources.metal,autoShips:a?.planets[id]?.ships.light_freighter,manual:m?.planets[id]?.resources.metal,schema:w?.schema,theme:document.documentElement.dataset.agameTheme157,number:localStorage.getItem('agame-number-format'),effects:localStorage.getItem('agame-effects120'),marker:localStorage.getItem('agame-141-3d-hotfix-backup'),world:!!w?.planets[id]};
  };
  const before=await page.evaluate(read,seed.id);assert.equal(before.stamp,seed.stamp);assert.equal(before.manual,321000);
  await page.locator('#solar32').click();await page.locator('.orbit-image174').waitFor({timeout:30000});
  const r=await page.evaluate(read,seed.id);
  assert.equal(r.autoStamp,seed.stamp);assert.equal(r.autoMetal,seed.metal);assert.equal(r.autoShips,seed.ship);assert.equal(r.manual,321000);assert.equal(r.schema,seed.schema);assert.equal(r.theme,'Redesign');assert.equal(r.number,'full');assert.equal(r.effects,'off');assert.equal(r.marker,'1');assert.ok(r.world);
  await page.locator('.orbit-image174').click();await page.locator('.orbit-ready174').waitFor({timeout:20000});await page.locator('[data-action=orbit-close174]').click();await page.locator('.orbit-image174').waitFor();
  console.log('PASS unmodified updated HTML at same file URL/profile: existing save, prior-state auto backup, manual backup and settings preserved; actual game UI and WebGL',r);
 }
 }finally{if(browser)await browser.close();if(original)fs.writeFileSync(file,original)}
})().catch(err=>{console.error(err);process.exitCode=1});
