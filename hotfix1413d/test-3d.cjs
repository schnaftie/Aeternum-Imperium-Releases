const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const original=path.resolve(process.argv[2]),filename=original+'.ci-fixture.html',dir=path.resolve(process.argv[3]||'hf3d/work/visual');fs.mkdirSync(dir,{recursive:true});
// The shipped app is an ES module; fixture setup must run in module scope.
 // Instrument a separate throwaway copy, NEVER the distributable HTML.
 const source=fs.readFileSync(original,'utf8'),end=source.lastIndexOf('</script>');
 assert.ok(end>0);fs.writeFileSync(filename,source.slice(0,end)+'\n;globalThis.__agameTest=(code,arg)=>eval("("+code+")(arg)");\n'+source.slice(end),'utf8');
 const scoped=(page,fn,arg)=>page.evaluate(({code,arg})=>globalThis.__agameTest(code,arg),{code:fn.toString(),arg});
 const scopedWait=(page,fn)=>page.waitForFunction(code=>globalThis.__agameTest?.(code),fn.toString());
 const cfg={...(process.platform==='win32'?{channel:'msedge'}:{executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']};
(async()=>{
const browser=await chromium.launch(cfg);try{
if(!process.argv.includes('--fallback-only'))for(const [width,height,theme] of [[1440,900,'Original'],[1440,900,'Redesign'],[768,930,'Original'],[390,844,'Redesign'],[390,844,'Original']]){
 const mobile=width<600,page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>{errors.push(String(e));console.error('PAGE ERROR',e)});
 await page.goto(pathToFileURL(filename).href,{waitUntil:'domcontentloaded'});
 await scoped(page,t=>{const w=createWorld({npcCount:0,seed:174,now:0}),e=w.empires.player,p=w.planets[e.colonies[0]];
 for(const [i,d] of BUILDINGS.entries())p.levels[d.id]=i%8+1;
 p.levels.metal_extractor=60;const moon=makeMoon(w,p,e);moon.levels.lunar_habitat=2;p.ships={capital_vessel:60,light_freighter:5000,heavy_destroyer:13,mobile_fortress:2,solar_satellite:30,nova_freighter:50};
 globalThis.fixture={w,e,p,moon};
 transport={mode:'solo',snapshot:async(pid,sys)=>viewWorld(w,e.id,pid,sys),command:async(cmd)=>{if(cmd.type!=='visit')throw Error('3D navigation must not issue gameplay command')}};
 document.getElementById('menu32')?.remove();view=viewWorld(w,e.id,p.id,p.system);activeId=p.id;sector=p.system;activePage='overview';applyTheme157(t,false);render();globalThis.baseline=JSON.stringify(w);
 },theme);
 const pic=page.locator('button.orbit-image174');await pic.waitFor();assert.equal(await pic.count(),1);
 assert.equal(await page.locator('.orbit-entry174').count(),0);
 assert.equal(await page.getByText('3D-Planetenansicht öffnen',{exact:true}).count(),0);
 assert.ok(await pic.evaluate(el=>{const r=el.getBoundingClientRect(),im=el.querySelector('img'),i=im.getBoundingClientRect();return Math.abs(r.width-i.width)<2&&Math.abs(r.height-i.height)<2&&r.width>120&&r.height>120&&getComputedStyle(im).objectFit==='cover'}),'image fills button');
 await page.screenshot({path:dir+'/'+width+'-'+theme+'-overview.png'});
 if(mobile)await pic.tap();else {await pic.focus();await page.keyboard.press('Enter');}
 await page.locator('.orbit-ready174').waitFor({timeout:20000});
 await scopedWait(page,()=>orbit174.renderer?.camera);
 let start=await scoped(page,()=>({camera:orbit174.renderer.camera,zoom:orbit174.pose.zoom,id:orbit174.renderer.data.planet.id,gl:orbit174.renderer.gl.getError(),bounds:orbit174.renderer.minDistance,arrived:orbit174.renderer.structureCounts[0]}));
 assert.equal(start.zoom,1);assert.equal(start.camera.distance,8);assert.equal(start.gl,0);assert.ok(start.arrived>0);assert.equal(start.id,await scoped(page,()=>fixture.p.id));
 assert.ok(Math.abs(start.camera.axes[1]/Math.sqrt(8**2-1)-1/2.55)<.00001 || Math.abs(start.camera.axes[0]/Math.sqrt(8**2-1)-1/2.55)<.00001);
 const canvas=page.locator('#orbit-canvas174');await canvas.scrollIntoViewIfNeeded();
 await page.screenshot({path:dir+'/'+width+'-'+theme+'-start.png'});
 const box=await canvas.boundingBox(),x=box.x+box.width*.52,y=box.y+box.height*.38;
 if(mobile){
   const cdp=await page.context().newCDPSession(page);
   const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
   await send('touchStart',[{x:x-22,y,id:1},{x:x+22,y,id:2}]);await send('touchMove',[{x:x-80,y,id:1},{x:x+80,y,id:2}]);await send('touchEnd',[]);
   await scopedWait(page,()=>orbit174.pose.zoom>2);
   await send('touchStart',[{x,y,id:1}]);await send('touchMove',[{x:x+45,y:y+8,id:1}]);await send('touchEnd',[]);
   await cdp.detach();
 }else{
   await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+65,y+25,{steps:5});await page.mouse.up();
   for(let j=0;j<12;j++){await page.mouse.wheel(0,-360);await page.waitForTimeout(35);}
 }
 for(let i=0;i<20;i++)await page.locator('[data-action=orbit-zoom174][data-value="1"]').click();
 await scopedWait(page,()=>orbit174.renderer?.camera.distance<1.6);
 let near=await scoped(page,()=>({camera:orbit174.renderer.camera,zoom:orbit174.pose.zoom,min:orbit174.renderer.minDistance,gl:orbit174.renderer.gl.getError(),yaw:orbit174.pose.yaw,pitch:orbit174.pose.pitch}));
 assert.ok(near.zoom>=6&&near.camera.distance>=near.min&&near.camera.distance<1.6);assert.equal(near.gl,0);assert.ok(near.yaw!==0);
 // World position + camera position produce genuinely distinct eye-space coordinates.
 assert.notDeepEqual(near.camera.position,start.camera.position);
 assert.ok(Math.abs(Math.hypot(...near.camera.position.map((v,i)=>v-near.camera.target[i]))-near.camera.distance)<1e-8);
 await page.screenshot({path:dir+'/'+width+'-'+theme+'-near.png'});
 await page.locator('[data-action=orbit-reset174]').click();await scopedWait(page,()=>orbit174.renderer.camera.distance===8);
 await page.locator('[data-action=orbit-close174]').click();await pic.waitFor();
 assert.equal(await page.locator('#orbit174').count(),0);assert.ok(await scoped(page,()=>JSON.stringify(fixture.w)===baseline),'planet view read-only');
 // The ordinary colony selector stays, but is not a second 3D entry. Select actual moon.
 await scoped(page,()=>{const w=fixture.w,e=fixture.e,m=fixture.moon;view=viewWorld(w,e.id,m.id,m.system);activeId=m.id;render();globalThis.baseline=JSON.stringify(w)});
 await pic.waitFor();if(mobile)await pic.tap();else await pic.click();
 await page.locator('.orbit-ready174').waitFor();await scopedWait(page,()=>orbit174.renderer?.data?.planet?.kind==='moon');
 assert.equal(await scoped(page,()=>orbit174.renderer.data.planet.id),await scoped(page,()=>fixture.moon.id));
 assert.equal(await scoped(page,()=>orbit174.pose.zoom),1);
 await page.locator('[data-action=orbit-close174]').click();await pic.waitFor();assert.ok(await scoped(page,()=>JSON.stringify(fixture.w)===baseline),'view read-only');
 assert.ok(await scoped(page,()=>document.documentElement.scrollWidth<=innerWidth+3),'no global horizontal overflow');
 assert.deepEqual(errors,[]);await page.close();console.log(width,theme,'PASS full art, opening, real WebGL, initial framing, camera drag/pinch, near zoom, reset, moon, close, read-only');
}
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
await page.addInitScript(()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl'?null:old.call(this,t,...a)}});
await page.goto(pathToFileURL(filename).href);await scoped(page,()=>{const w=createWorld({npcCount:0,seed:174,now:0}),e=w.empires.player,p=w.planets[e.colonies[0]];document.getElementById('menu32')?.remove();transport={mode:'solo'};view=viewWorld(w,e.id,p.id,p.system);activeId=p.id;sector=p.system;activePage='overview';render();});
await page.locator('.orbit-image174').tap();await page.getByText('3D auf diesem Gerät nicht verfügbar – statische Ansicht.').waitFor();
assert.equal(await page.locator('.orbit-controls174 button:disabled').count(),4);await page.locator('[data-action=orbit-close174]').tap();await page.locator('.orbit-image174').waitFor();await page.close();console.log('PASS WebGL unavailable touch fallback and return');
}finally{await browser.close();fs.rmSync(filename,{force:true})}
})().catch(err=>{console.error(err);process.exitCode=1});
