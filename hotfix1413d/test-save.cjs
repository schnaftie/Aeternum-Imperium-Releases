const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{const [stage,file,dir,report]=process.argv.slice(2);
 const browser=await chromium.launchPersistentContext(dir,{channel:'msedge',headless:true,args:['--no-first-run','--disable-dev-shm-usage']});try{
 const page=browser.pages()[0]||await browser.newPage();await page.goto(pathToFileURL(file).href,{waitUntil:'domcontentloaded'});
 if(stage==='seed'){
  const seed=await page.evaluate(async()=>{const w=createWorld({npcCount:0,seed:141,now:Date.now()}),p=w.planets[w.empires.player.colonies[0]];
   p.resources.metal=1234567;p.ships.light_freighter=18;p.levels.metal_extractor=6;
   const manual=structuredClone(w);manual.planets[p.id].resources.metal=321000;
   const r=await put(w,expect(null),{backup:manual});applyTheme157('Redesign');localStorage.setItem('agame-number-format','full');localStorage.setItem('agame-effects120','off');
   return {id:p.id,stamp:stamp(r.world),schema:w.schema,metal:p.resources.metal,ship:p.ships.light_freighter};
  });fs.writeFileSync(report,JSON.stringify(seed));console.log('PASS real original 1.4.1 browser IndexedDB, manual backup and settings seeded',seed);
 }else{
  const seed=JSON.parse(fs.readFileSync(report,'utf8'));
  const r=await page.evaluate(async id=>{const before=await get(KEY),manual=await get(BACKUP),t=new LocalTransport();const saved=await t.load(),auto=await get(AUTO);t.close();return {before:stamp(before),autoStamp:stamp(auto),autoMetal:auto?.planets[id]?.resources.metal,autoShips:auto?.planets[id]?.ships.light_freighter,manual:manual?.planets[id]?.resources.metal,manualAfter:(await get(BACKUP))?.planets[id]?.resources.metal,schema:saved.schema,theme:theme157,number:localStorage.getItem('agame-number-format'),effects:localStorage.getItem('agame-effects120'),marker:localStorage.getItem(orbBackupMarker174),world:!!saved.planets[id]};},seed.id);
  assert.equal(r.before,seed.stamp);assert.equal(r.autoStamp,seed.stamp);assert.equal(r.autoMetal,seed.metal);assert.equal(r.autoShips,seed.ship);assert.equal(r.manual,321000);assert.equal(r.manualAfter,321000);assert.equal(r.schema,seed.schema);assert.equal(r.theme,'Redesign');assert.equal(r.number,'full');assert.equal(r.effects,'off');assert.equal(r.marker,'1');assert.ok(r.world);console.log('PASS actual updated HTML at same file URL/profile: existing save, prior-state auto backup, manual backup and settings preserved',r);
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
