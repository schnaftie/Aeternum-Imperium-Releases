(()=>{
 const assert=(test,msg)=>{if(!test)throw Error(msg)};
 const w=createWorld({npcCount:0,seed:141,now:0}),p=w.planets[w.empires.player.colonies[0]];
 for(const d of BUILDINGS)p.levels[d.id]=60;
 for(const d of LIFE_BUILDINGS)p.lifeLevels[d.id]=60;
 for(const d of ANOMALIES)p.anomaly[d.id]=60;
 let bound=0,geo=[];orbStructureGeometry174(geo,orbStructures174(p),[0,0,0],1,0,0,true);
 for(let i=0;i<geo.length;i+=10)bound=Math.max(bound,Math.hypot(...geo.slice(i,i+3)));
 const min=Math.max(1.32,bound+.13);
 assert(min<1.6,'near surface usable');let count=0;
 for(const a of [.46,1,1.9])for(let yaw=-Math.PI;yaw<=Math.PI;yaw+=.15)for(let pitch=-1.53;pitch<=1.53;pitch+=.15)for(const zoom of [.78,1,2.1,3.8,4.3,5,6.05]){
  const c=orbCamera174({yaw,pitch,zoom},a,true,min,.51);
  const target=c.target,dir=c.position.map((v,i)=>v-target[i]),m=[1.43,.60,-.18];
  assert(Math.hypot(...dir)>=min-1e-10,'surface and building clearance');
  assert(Math.hypot(...c.position.map((v,i)=>v-m[i]))>=.51-1e-9,'moon clearance');
  // World target must be exactly on optical axis, regardless of angle.
  assert(Math.abs(c.view[0]*dir[0]+c.view[3]*dir[1]+c.view[6]*dir[2])<1e-9,'view x axis');
  assert(Math.abs(c.view[1]*dir[0]+c.view[4]*dir[1]+c.view[7]*dir[2])<1e-9,'view y axis');
  assert(Math.abs(c.view[2]*dir[0]+c.view[5]*dir[1]+c.view[8]*dir[2]-c.distance)<1e-9,'camera distance');count++;
 }
 const c=orbCamera174({yaw:0,pitch:.16,zoom:1},1,false);
 assert(Math.abs(c.axes[0]/Math.sqrt(c.distance**2-1)-1/2.55)<1e-10,'initial silhouette scale retained');
 assert(orbCamera174({yaw:0,pitch:0,zoom:6.05},1,false,min).distance<1.6,'near distance');
 return 'PASS '+count+' camera samples, actual level-60 rough-body building outer bound '+bound.toFixed(5)+', minimum '+min.toFixed(5)+', camera axis and moon safety, unchanged initial projected sphere radius';
})()
