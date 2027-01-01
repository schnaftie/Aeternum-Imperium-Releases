(async()=>{
 const A=(c,m)=>{if(!c)throw Error(m)};
 A(groupedMenu.length===15,'main entries');
 A(groupedMenu.reduce((n,x)=>n+(x[3]?.length||0),0)===12,'subentries');
 A(groupedMenu.map(x=>x[0]).join(',')==='overview,industry,facilities,anomaly,life,research,shipyard,defense,fleet,galaxy,empire,premium,tasks,tools,reports','order');
 A(groupedMenu.find(x=>x[0]==='tools')[3].map(x=>x[0]).join(',')==='playerSearch138','search only');
 A(!groupedMenu.find(x=>x[0]==='facilities')[3],'direct Anlagen');
 const w=createWorld({npcCount:0,seed:142,now:0,systems:12}),e=w.empires.player,p=w.planets[e.colonies[0]];
 for(const k of ['metal_extractor','crystal_extractor','isotope_refinery','solar_array','robotics_plant','research_institute','ship_construction_yard'])p.levels[k]=6;
 const other=claim(w,e,Object.values(w.planets).find(p=>!p.owner));
 other.levels.metal_extractor=4;other.levels.crystal_extractor=3;other.levels.isotope_refinery=2;other.levels.solar_array=4;
 const moon=makeMoon(w,p,e);p.queues.build=[{id:'pending',level:7,cat:'building',key:'metal_extractor',end:w.time+HOUR}];
 view=viewWorld(w,e.id,p.id,p.system);activeId=p.id;sector=p.system;
 const d=colonyTableData142(view,12);
 A(d.hours===12&&d.planets.length===2&&!d.planets.some(x=>x.id===moon.id),'planet-only and period');
 A(d.planets[0].levels.metal_extractor===6,'finished not pending');
 for(const [,r] of colonyMines142){
  A(Math.abs(d.totals[r]-(stats(w,e,p).rates[r]+stats(w,e,other).rates[r]))<1e-8,'sum '+r);
 }
 const before=JSON.stringify(view);
 for(const theme of ['Original','Redesign']){
  applyTheme157(theme,false);
  for(const h of [1,12,24]){
   colonyHours142=h;
   const page=colonies130();
   A(page.includes('Ertrag / '+h+' h')&&page.includes('auf '+h+' Spielstunden'),'period labels');
   A(page.includes(colonyRate142(d.totals.metal,h)),'period actual total');
   A(page.includes('data-key="'+p.id+'"')&&page.includes('data-key="'+other.id+'"')&&!page.includes('data-key="'+moon.id+'"'),'planet links');
   A(page.includes('>6</td>')&&!page.includes('>7</td>'),'no pending levels');
   A(page.includes('Roboterfabrik')&&page.includes('Forschungslabor')&&page.includes('Raumschiffwerft')&&!page.includes('Signalscanner'),'catalog selection');
  }
 }
 A(before===JSON.stringify(view),'read-only rendering');
 let v=structuredClone(view);v.actor.vacation=true;for(const t of v.planets)for(const r of ['metal','crystal','isotope'])v.colonyFields[t.id].rates[r]=0;
 A(Object.values(colonyTableData142(v,24).totals).every(n=>n===0),'zero rates');
 v.colonyFields[p.id].rates.isotope=-7.5;A(colonyTableData142(v,24).totals.isotope===-7.5&&colonyRate142(-7.5,24).includes('-180'),'negative net');
 // Real 30-colony state, distinct ownership, no duplicate headers or plan data changes.
 for(const n of Object.values(w.planets).filter(p=>!p.owner).slice(0,28))claim(w,e,n);
 view=viewWorld(w,e.id,p.id,p.system);
 A(colonyTableData142(view).planets.length===30,'30 planets');
 const large=colonies130();
 A((large.match(/data-action="colony-open130"/g)||[]).length===30,'30 column groups');
 A(large.includes('tabindex="0" role="region"'),'keyboard scroll');
 // View and routes: actual archive route exists; pageTo closes both planet and moon view.
 transport={mode:'solo'};
 archiveMode120='tech139';activePage='wiki';wikiKey='';
 A(wikiPage().includes('id="technology173"'),'archive technology access');
 activePage='overview';view=viewWorld(w,e.id,moon.id,moon.system);activeId=moon.id;
 let rendered=0;render=()=>{rendered++;A(!orbit174.open,'3D closed before render');};
 window.scrollTo=()=>{};
 closeMail120=()=>{};closeMobileMenu=()=>{};
 orbit174.open=true;pageTo('overview');
 A(activePage==='overview'&&view.active.id===moon.id&&rendered===1,'same moon overview');
 orbit174.open=true;pageTo('industry');A(activePage==='industry'&&!orbit174.open,'exit another tab');
 A(PATCH_NOTES134['1.4.2'].some(x=>x[0]==='navcolonies142')&&HANDBOOK120.some(x=>x[0]==='colonies142'),'archive');
 console.log('PASS nav15/12, 30 planet groups, real rates/stages, 1/12/24h, zero/net-negative, archive and moon navigation, no state writes');
})()
