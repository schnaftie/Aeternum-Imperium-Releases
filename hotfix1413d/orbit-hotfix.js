/* Aeternum Imperium: optional local 3D viewing scene. No gameplay commands. */
const orbit174={open:false,renderer:null,pose:{id:'',yaw:0,pitch:.16,zoom:1,pausedUntil:0,manual:false}};
// The old orthographic framing had span 2.55 at zoom 1. A fixed-lens
// perspective camera matches that apparent planet radius at its default distance.
const orbitLimits174={models:36,fortress:2,zoomMin:.78,zoomMax:6.05,defaultDistance:8,near:.035,far:40,fps:30};
const orbIdentity174=[1,0,0,0,1,0,0,0,1];
function orbCamera174(p,aspect,hasMoon=false,minDistance=1.32,moonSafeRadius=.51){
 let distance=Math.max(minDistance,orbitLimits174.defaultDistance/p.zoom);const focal=Math.sqrt(orbitLimits174.defaultDistance**2-1)/2.55;
 const view=orbMatrix174(p.yaw,p.pitch),target=hasMoon?[-.32,0,0]:[0,0,0];
 // A real, orbiting world-space camera; view is the inverse camera rotation.
 const direction=[view[2],view[5],view[8]];
 // A camera may pass inside the moon's orbital radius while zooming.
 // Never place it inside its solid surface/buildings either.
 if(hasMoon){const rel=orbAdd174([1.43,.60,-.18],orbMul174(target,-1)),along=orbDot174(rel,direction),lateral2=orbDot174(rel,rel)-along*along,delta2=moonSafeRadius**2-lateral2;
  if(delta2>0){const delta=Math.sqrt(delta2),low=along-delta,high=along+delta;
   if(distance>low&&distance<high)distance=low>=minDistance&&distance-low<high-distance?low:high;
  }
 }
 const position=orbAdd174(target,orbMul174(direction,distance));
 const axes=[focal/Math.max(aspect,1),focal/Math.max(1/aspect,1)];
 const shift=hasMoon?-.32/2.55/Math.max(aspect,1)*orbClamp174((distance-2)/6,0,1):0;
 return {distance,position,view,target,axes,shift};
}
function orbImageButton174(p,cls){return '<button type="button" class="orbit-image174 '+cls+'" data-action="orbit-open174" aria-label="'+esc(p.name)+' in 3D betrachten" title="3D-Ansicht: '+esc(p.name)+'">'+pic(planetImg(p),'orbit-art174',p.name)+'</button>';}
const orbBackupMarker174='agame-141-3d-hotfix-backup';
async function orbBackupBeforeLoad174(transport,saved){
 let done=false;try{done=localStorage.getItem(orbBackupMarker174)==='1'}catch{}
 if(done)return;
 // Keep the existing manual backup. Use the existing automatic backup slot.
 // Atomic IndexedDB compare-and-swap safeguards the live save. Do not copy
 // browser profile data or read unrelated localStorage settings.
 const before=structuredClone(saved),previous=transport.world.autoBackupAt;
 transport.world.autoBackupAt=Date.now();
 try{
  await transport.persist({auto:before});
  const backup=await get(AUTO);
  if(!backup||stamp(backup)!==stamp(before))throw Error('Autosicherung nicht bestätigt');
  try{localStorage.setItem(orbBackupMarker174,'1')}catch{}
 }catch(e){transport.world.autoBackupAt=previous;throw new GameError('Hotfix-Autosicherung nicht möglich. Bitte Spielstand sichern und erneut öffnen.','STORAGE');}
}
const orbClamp174=(x,a,b)=>Math.max(a,Math.min(b,x));
function orbHash174(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function orbQty174(n){return Number.isFinite(n)&&n>0?Math.floor(n):0;}
function orbFleet174(p,max=orbitLimits174.models){
 const entries=SHIPS.filter(d=>d.id!=='surface_crawler').map(d=>({d,count:orbQty174(p.ships?.[d.id])})).filter(x=>x.count>0);
 for(const x of entries){x.want=Math.min(x.count,x.d.id==='mobile_fortress'?orbitLimits174.fortress:1+Math.ceil(Math.log10(Math.max(1,x.count))*2));x.visible=1;}
 let left=Math.max(0,max-entries.length);
 while(left>0){const next=entries.filter(x=>x.visible<x.want).sort((a,b)=>(b.want/b.visible-a.want/a.visible)||a.d.id.localeCompare(b.d.id))[0];if(!next)break;next.visible++;left--;}
 return entries;
}
const orbStructureCatalog174=[...BUILDINGS.map(d=>({d,table:'levels'})),...LIFE_BUILDINGS.map(d=>({d,table:'lifeLevels'})),...ANOMALIES.map(d=>({d,table:'anomaly'}))];
function orbStructures174(p){
 return orbStructureCatalog174.map(({d,table},index)=>({d,table,index,level:orbQty174(p[table]?.[d.id])})).filter(x=>x.level>0);
}
function orbMoon174(v){return v.active.kind==='planet'?v.planets.find(p=>p.kind==='moon'&&p.parent===v.active.id)||null:null;}
function orbSceneData174(v){
 const planet=v.active,moon=orbMoon174(v),fleet=orbFleet174(planet,0),moonFleet=moon?orbFleet174(moon,0):[],all=[...fleet,...moonFleet];let left=orbitLimits174.models-all.length;
 // Keep the entire scene bounded, including a moon with its own station.
 while(left>0){const next=all.filter(x=>x.visible<x.want&&(x.d.id!=='mobile_fortress'||all.filter(y=>y.d.id==='mobile_fortress').reduce((n,y)=>n+y.visible,0)<orbitLimits174.fortress)).sort((a,b)=>b.want/b.visible-a.want/a.visible)[0];if(!next)break;next.visible++;left--;}
 return {planet,moon,structures:orbStructures174(planet),moonStructures:moon?orbStructures174(moon):[],fleet,moonFleet};
}
function orbReadout174(s){
 const fleet=s.fleet,moonFleet=s.moonFleet,tot=fleet.reduce((a,x)=>a+x.count,0),models=fleet.reduce((a,x)=>a+x.visible,0);
 return '<div class="orbit-label174"><b>'+esc(s.planet.name)+'</b><span>'+esc(s.planet.typeLabel)+' · '+fmt(planetDiameter125(s.planet))+' km</span></div><div class="orbit-stats174"><div><span>Stationierte Orbit-Einheiten</span><strong class="no-compact">'+fmt(tot)+'</strong></div><div><span>Fertiggestellte Gebäudearten</span><strong>'+s.structures.length+'</strong></div><div><span>Mond</span><strong>'+esc(s.moon?s.moon.name:'Keiner')+'</strong></div></div>'+
 (fleet.length?'<details class="orbit-fleet174"><summary>Orbitflotte · '+models+' repräsentative Modelle</summary><div>'+fleet.map(x=>'<span>'+pic(x.d.asset,'','')+'<b>'+esc(x.d.name)+'</b><strong class="no-compact">'+fmt(x.count)+'</strong></span>').join('')+'</div></details>':'<p class="mini">Keine stationierten Orbit-Einheiten.</p>')+
 (s.moon?'<details class="orbit-fleet174"><summary>'+esc(s.moon.name)+' · '+fmt(moonFleet.reduce((a,x)=>a+x.count,0))+' Orbit-Einheiten</summary><div>'+moonFleet.map(x=>'<span>'+pic(x.d.asset,'','')+'<b>'+esc(x.d.name)+'</b><strong class="no-compact">'+fmt(x.count)+'</strong></span>').join('')+'</div></details>':'')+
 (orbQty174(s.planet.ships?.surface_crawler)?'<p class="mini">Crawler auf der Oberfläche: '+fmt(s.planet.ships.surface_crawler)+'</p>':'');
}
function orbitPage174(){const s=orbSceneData174(view);return '<section id="orbit174" class="panel orbit-panel174"><header><h2>3D-Planetenansicht</h2>'+control('‹ Zurück zur Übersicht','orbit-close174','','small')+'</header><div class="orbit-stage174"><div class="orbit-fallback174">'+pic(planetImg(s.planet),'orbit-img174',s.planet.name)+(s.moon?pic(planetImg(s.moon),'orbit-moon-img174',s.moon.name):'')+'</div><canvas id="orbit-canvas174" aria-label="Dreidimensionale Betrachtung von '+esc(s.planet.name)+'" tabindex="0"></canvas><div class="orbit-controls174">'+control('−','orbit-zoom174','data-value="-1" aria-label="Herauszoomen"','small')+control('+','orbit-zoom174','data-value="1" aria-label="Hineinzoomen"','small')+control('Ansicht zurücksetzen','orbit-reset174','','small')+control(orbit174.pose.manual?'Kamerafahrt fortsetzen':'Kamerafahrt pausieren','orbit-pause174','aria-pressed="'+orbit174.pose.manual+'"','small')+'</div><span class="orbit-status174" role="status">3D-Ansicht wird geladen …</span></div><p class="mini orbit-help174">Maus / Finger: Kamera bewegen · Mausrad / zwei Finger: Nahzoom · Pfeiltasten: Kamera bewegen. Nur Betrachtung, keine Spielaktionen.</p><div id="orbit-readout174">'+orbReadout174(s)+'</div></section>';}
function orbV174(x,y,z){return [x,y,z];}
const orbAdd174=(a,b)=>a.map((x,i)=>x+b[i]),orbMul174=(a,k)=>a.map(x=>x*k),orbDot174=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),orbCross174=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],orbNorm174=a=>orbMul174(a,1/(Math.hypot(...a)||1));
function orbRotate174(v,yaw,pitch){const [x,y,z]=v,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),a=x*cy+z*sy,b=-x*sy+z*cy;return [a,y*cp-b*sp,y*sp+b*cp];}
function orbMatrix174(y,p){return [orbRotate174([1,0,0],y,p),orbRotate174([0,1,0],y,p),orbRotate174([0,0,1],y,p)].flat();}
function orbTriangle174(out,a,b,c,color,glow=0){const n=orbNorm174(orbCross174(orbAdd174(b,orbMul174(a,-1)),orbAdd174(c,orbMul174(a,-1))));for(const v of [a,b,c])out.push(...v,...n,...color,glow);}
function orbBox174(out,center,size,color,glow=0){
 const pts=Array.from({length:8},(_,i)=>center.map((x,j)=>x+size[j]*((i>>j)&1?.5:-.5)));
 for(const f of [[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3],[0,2,3,1],[4,5,7,6]]){orbTriangle174(out,pts[f[0]],pts[f[1]],pts[f[2]],color,glow);orbTriangle174(out,pts[f[0]],pts[f[2]],pts[f[3]],color,glow);}
}
function orbWedge174(out,c,s,col){const [x,y,z]=c,[w,h,l]=s;const a=[x-w/2,y-h/2,z-l/2],b=[x+w/2,y-h/2,z-l/2],d=[x,y-h/2,z+l/2],e=[x,y+h/2,z-l/4];orbTriangle174(out,a,d,b,col);orbTriangle174(out,a,b,e,col);orbTriangle174(out,a,e,d,col);orbTriangle174(out,b,d,e,col);}
function orbRingMesh174(out,inner,outer,center,color,tilt=0,steps=64){for(let i=0;i<steps;i++){const f=(r,a)=>orbAdd174(center,[Math.cos(a)*r,Math.sin(a)*r*Math.sin(tilt),Math.sin(a)*r*Math.cos(tilt)]),a=i*2*Math.PI/steps,b=(i+1)*2*Math.PI/steps;const v=[f(inner,a),f(outer,a),f(outer,b),f(inner,b)];orbTriangle174(out,v[0],v[1],v[2],color);orbTriangle174(out,v[0],v[2],v[3],color);}}
function orbRockRadius174(v){const a=Math.acos(orbClamp174(v[1],-1,1)),b=Math.atan2(v[0],v[2]);return 1+.065*Math.sin(b*5+a*3)*Math.sin(a*7);}
function orbSphere174(rough=false){const out=[];const pos=(i,j)=>{const a=i*Math.PI/48,b=j*Math.PI/48;const v=[Math.sin(a)*Math.sin(b),Math.cos(a),Math.sin(a)*Math.cos(b)];const r=rough?orbRockRadius174(v):1;return orbMul174(v,r);};for(let i=0;i<48;i++)for(let j=0;j<96;j++){const v=[pos(i,j),pos(i+1,j),pos(i+1,j+1),pos(i,j+1)];for(const k of [0,1,2,0,2,3])out.push(...v[k],...orbNorm174(v[k]),1,1,1,0);}return new Float32Array(out);}
const orbShipSpec174={
 light_freighter:['cargo',.065,.47,.8],heavy_freighter:['cargo',.10,.66,.9],nova_freighter:['nova',.105,.62,.9],
 scout_fighter:['wing',.045,1.05,.44],heavy_interceptor:['wing',.058,.93,.6],escort_cruiser:['wedge',.085,.57,.72],capital_vessel:['keel',.13,.53,.74],fast_capital_vessel:['wedge',.12,.46,.88],heavy_destroyer:['keel',.145,.68,.85],
 colony_vessel:['ring',.12,.63,.6],salvage_vessel:['fork',.09,.75,.66],recon_probe:['probe',.036,.67,.5],siege_vessel:['armored',.10,.79,.51],
 solar_satellite:['solar',.07,1.2,.3],mobile_fortress:['fortress',.245,1,.65],salvage_carrier:['fork',.145,.8,.83],pioneer_vessel:['wing',.085,.64,.76],exploration_vessel:['ring',.125,.76,.58]
};
function orbShipMesh174(id){const [kind,len,w,h]=orbShipSpec174[id];const out=[],steel=[.52,.62,.72],dark=[.23,.32,.44],light=[.42,.84,.96],purple=[.62,.35,.92];const box=(c,s,col=steel,g=0)=>orbBox174(out,c,s,col,g),wedge=(c,s,col=steel)=>orbWedge174(out,c,s,col);
 if(kind==='cargo'||kind==='nova'){box([0,0,0],[w*.48,.30,.96]);for(let k of [-1,1])box([k*w*.36,0,0],[w*.32,.42,.71],kind==='nova'?purple:dark);}
 else if(kind==='wing'){wedge([0,0,0],[w,.30,1]);box([0,.12,-.14],[.19,.25,.44],dark);for(let k of [-1,1])box([k*w*.35,0,-.28],[w*.18,.13,.43],light,.35);}
 else if(kind==='wedge'){wedge([0,0,0],[w,.50,1]);box([0,.22,-.1],[w*.25,.22,.46],dark);}
 else if(kind==='keel'||kind==='armored'){box([0,0,-.10],[w,.44,.74],dark);wedge([0,0,.28],[w,.38,.50]);box([0,.23,-.14],[w*.72,.21,.56]);for(let k of [-1,1])box([k*w*.38,0,0],[w*.16,.23,.88]);}
 else if(kind==='ring'){box([0,0,0],[w*.32,.22,1]);orbRingMesh174(out,w*.30,w*.48,[0,0,.03],steel,Math.PI/2,20);}
 else if(kind==='fork'){box([0,0,-.12],[w*.55,.36,.77]);for(let k of [-1,1]){box([k*w*.35,0,.10],[w*.2,.2,.77],dark);box([k*w*.36,-.09,.43],[w*.35,.22,.20]);}}
 else if(kind==='probe'){box([0,0,0],[w,.45,.6]);box([0,.25,0],[.11,.48,.12]);}
 else if(kind==='solar'){box([0,0,0],[.26,.28,.65]);for(let k of [-1,1])box([k*.46,0,0],[.58,.045,.58],[.18,.40,.73]);}
 else if(kind==='fortress'){box([0,0,0],[.72,.55,.72],dark);box([.18,.32,.06],[.55,.29,.55]);box([-.2,.05,.22],[.46,.75,.52]);orbRingMesh174(out,.4,.52,[0,0,0],steel,.24,24);}
 if(kind!=='solar')box([0,0,-.48],[.18,.12,.08],kind==='nova'?purple:light,.9);
 const seed=orbHash174(id);for(let i=0;i<out.length;i+=10){out[i+1]*=h/.65;out[i+6]*=.92+(seed%13)/100;out[i+7]*=.94+((seed>>>8)%9)/100;}return {mesh:new Float32Array(out),scale:len,profile:h};
}
const orbShipMeshes174=new Map();
function orbStructureMesh174(entry){const {d,index,level}=entry,h=orbHash174(d.id),mode=h%7,s=1+Math.min(3,Math.log2(level+1)*.35),height=.016+.012*s,foot=.021*s,base=[.48+(h%19)/100,.55+(h%13)/100,.65+(h%11)/100],metal=[.25,.34,.44],accent=[.97,.74,.36],out=[];
 orbBox174(out,[0,.004,0],[foot*1.65,.008,foot*1.45],metal);const n=Math.min(5,Math.floor(Math.log2(level))+1);
 if(mode===0){orbBox174(out,[0,height*.55,0],[foot,height,foot],base);orbBox174(out,[0,height,0],[foot*.38,height*.65,foot*.38],metal);}
 if(mode===1){orbWedge174(out,[0,height*.45,0],[foot*1.3,height,foot],base);orbBox174(out,[0,height*.7,0],[foot*.24,height*.35,foot*.24],metal);}
 if(mode===2){orbBox174(out,[0,height*.42,0],[foot*1.25,height*.64,foot*.84],base);orbBox174(out,[0,height*.85,0],[foot*.45,height*.27,foot*.95],metal);}
 if(mode===3){for(let k of [-1,1])orbBox174(out,[foot*.33*k,height*.5,0],[foot*.46,height,foot*.82],base);}
 if(mode===4){orbBox174(out,[0,height*.38,0],[foot*.9,height*.7,foot*1.25],base);orbWedge174(out,[0,height,0],[foot*.68,height*.7,foot*.8],metal);}
 if(mode===5){orbBox174(out,[0,height*.55,0],[foot*.6,height*1.1,foot*.6],base);orbRingMesh174(out,foot*.28,foot*.65,[0,height*.85,0],metal,0,12);}
 if(mode===6){orbBox174(out,[0,height*.5,0],[foot*1.1,height,foot*.7],base);orbBox174(out,[0,height*.3,0],[foot*.55,height*.48,foot*1.45],metal);}
 // Distinct deterministic rooftop signature per catalogue entry; additional completed levels add wings/towers.
 orbBox174(out,[((h>>>6)%7-3)*foot*.1,height*1.04,((h>>>11)%7-3)*foot*.1],[foot*(.16+(h%5)*.045),height*(.18+(h%7)*.07),foot*.23],base);
 for(let i=0;i<n;i++){const a=i*2.399963+(h%63)*.1;orbBox174(out,[Math.sin(a)*foot*.78,height*.28,Math.cos(a)*foot*.78],[foot*.20,height*(.45+i*.07),foot*.20],base);}
 // Lights are purely optical, positioned on the actual built module.
 for(let k=0;k<3;k++)orbBox174(out,[((k-1)*foot*.27),height*.34,foot*.48],[foot*.09,height*.14,foot*.045],accent,-1);
 return new Float32Array(out);
}
function orbAppendMesh174(out,mesh,center,basis,scale=1){for(let i=0;i<mesh.length;i+=10){const tr=(a,b,c)=>[0,1,2].map(j=>basis[0][j]*a+basis[1][j]*b+basis[2][j]*c),p=orbAdd174(center,orbMul174(tr(mesh[i],mesh[i+1],mesh[i+2]),scale)),n=tr(mesh[i+3],mesh[i+4],mesh[i+5]);out.push(...p,...n,mesh[i+6],mesh[i+7],mesh[i+8],mesh[i+9]);}}
function orbStructureGeometry174(out,structures,center,radius,yaw,pitch,rough=false){const spin=v=>orbRotate174(v,yaw,pitch),count=orbStructureCatalog174.length;for(const e of structures){const y=1-2*(e.index+.5)/count,a=e.index*2.399963,r=Math.sqrt(1-y*y),up=spin([r*Math.sin(a),y,r*Math.cos(a)]),right=orbNorm174(orbCross174([0,1,0],up)),front=orbNorm174(orbCross174(right,up));orbAppendMesh174(out,e.mesh||orbStructureMesh174(e),orbAdd174(center,orbMul174(up,radius*.998*(rough?orbRockRadius174(up):1))),[right,up,front],radius);}}
function orbFleetGeometry174(out,fleet,center,radius,t,tilt=.25){
 const flightTeams=fleet.length;for(let g=0;g<flightTeams;g++){const x=fleet[g],id=x.d.id,spec=orbShipSpec174[id];if(!spec)continue;let model=orbShipMeshes174.get(id);if(!model){model=orbShipMesh174(id);orbShipMeshes174.set(id,model);}const seed=orbHash174(id),count=x.visible,ring=1.48+Math.min(.6,Math.log10(Math.max(1,x.count))*.065)+(g%3)*.10+(id==='mobile_fortress'?.24:0),phase=g*2.399963+t*(id==='solar_satellite'?.009:.016+(seed%7)*.001);
  for(let k=0;k<count;k++){const a=phase+(k-(count-1)/2)*(.16+model.scale*.4),lift=(g%4-1.5)*.08+(k%2)*.07;const radial=orbRotate174([Math.cos(a),lift,Math.sin(a)],0,tilt+(g%2)*.17),forward=orbRotate174([-Math.sin(a),0,Math.cos(a)],0,tilt+(g%2)*.17),up=orbNorm174(orbCross174(forward,radial)),right=orbNorm174(orbCross174(up,forward));orbAppendMesh174(out,model.mesh,orbAdd174(center,orbMul174(radial,ring*radius)),[right,up,forward],model.scale*Math.max(.62,radius));}
 }
}
function orbPrepareData174(v){const s=orbSceneData174(v);for(const x of [...s.structures,...s.moonStructures])x.mesh=orbStructureMesh174(x);return s;}
function orbDataKey174(v){const p=v.active,m=orbMoon174(v),key=x=>x?[x.id,x.name,x.type,x.slots,x.diameter,x.levels,x.lifeLevels,x.anomaly,x.ships]:null;return JSON.stringify([key(p),key(m)]);}
const orbVert174=`attribute vec3 aPos,aNormal,aColor;attribute float aGlow;
uniform vec3 uCenter,uCamera;uniform mat3 uRot,uView;uniform float uScale,uShift;uniform vec2 uLens,uClip;
varying vec3 vNorm,vViewNorm,vLocal,vColor;varying float vGlow;
void main(){vec3 p=uCenter+uRot*aPos*uScale;vec3 v=uView*(p-uCamera);
 float depth=-v.z;float n=uClip.x,f=uClip.y;
 gl_Position=vec4(v.xy*uLens+vec2(uShift*depth,0.),((f+n)*depth-2.*f*n)/(f-n),depth);
 vNorm=normalize(uRot*aNormal);vViewNorm=normalize(uView*vNorm);vLocal=normalize(aPos);vColor=aColor;vGlow=aGlow;}`;
const orbFrag174=`precision mediump float;
uniform sampler2D uImage;uniform int uMode;uniform vec3 uLight;uniform vec2 uCrop;uniform vec3 uTint;
varying vec3 vNorm,vViewNorm,vLocal,vColor;varying float vGlow;
void main(){vec3 n=normalize(vNorm);float sun=dot(n,uLight);float lit=smoothstep(-.30,.33,sun);
vec3 color=vColor;float shade=.30+.70*max(0.,sun);
if(uMode==1){vec3 l=normalize(vLocal);vec2 uv=vec2(.5,.5)+vec2(l.x,-l.y)*uCrop;vec3 art=texture2D(uImage,uv).rgb;vec3 body=mix(uTint,art,.94);color=body*(.19+.81*lit);color+=body*.13*lit*pow(1.-abs(normalize(vViewNorm).z),2.); }
else{color*=shade;if(vGlow<-.5){color+=vColor*(1.-lit)*.85;}else color+=vColor*max(0.,vGlow)*.70;}
gl_FragColor=vec4(min(color,vec3(1.)),1.);}`;
function orbProgram174(gl){const compile=(type,source)=>{let sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){const msg=gl.getShaderInfoLog(sh);gl.deleteShader(sh);throw Error(msg);}return sh;};const v=compile(gl.VERTEX_SHADER,orbVert174),f=compile(gl.FRAGMENT_SHADER,orbFrag174),p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){const msg=gl.getProgramInfoLog(p);gl.deleteProgram(p);throw Error(msg);}return p;}
function orbCrop174(type){return type==='ringed_gas'?[.37,.37]:type==='moon_asteroid'?[.39,.39]:[.445,.445];}
class OrbitRenderer174{
 constructor(canvas,root,pose){this.canvas=canvas;this.root=root;this.pose=pose;this.points=new Map();this.disposed=false;this.textures=new Map();this.key='';this.last=0;this.nextData=0;this.events=[];this.gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false});if(!this.gl)throw Error('WebGL nicht verfügbar');const gl=this.gl;
  this.program=orbProgram174(gl);this.attr=Object.fromEntries(['aPos','aNormal','aColor','aGlow'].map(k=>[k,gl.getAttribLocation(this.program,k)]));this.uniform=Object.fromEntries(['uCenter','uRot','uScale','uCamera','uView','uLens','uShift','uClip','uImage','uMode','uLight','uCrop','uTint'].map(k=>[k,gl.getUniformLocation(this.program,k)]));
  this.sphere=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.sphere);const sphere=orbSphere174();this.sphereCount=sphere.length/10;gl.bufferData(gl.ARRAY_BUFFER,sphere,gl.STATIC_DRAW);
  this.rough=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.rough);const rock=orbSphere174(true);gl.bufferData(gl.ARRAY_BUFFER,rock,gl.STATIC_DRAW);
  this.dynamic=gl.createBuffer();this.planetStructures=gl.createBuffer();this.moonStructures=gl.createBuffer();this.structureCounts=[0,0];gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,0);this.light=orbNorm174([-.7,.45,.58]);this.motionTime=0;this.reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  this.attach();this.frame=this.frame.bind(this);this.handle=requestAnimationFrame(this.frame);
 }
 on(el,type,fn,opts){el.addEventListener(type,fn,opts);this.events.push([el,type,fn,opts]);}
 attach(){const c=this.canvas,p=this.pose;
  this.on(c,'pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0||this.points.size>=2)return;try{c.setPointerCapture?.(e.pointerId)}catch{}this.points.set(e.pointerId,[e.clientX,e.clientY]);p.pausedUntil=Infinity;});
  this.on(c,'pointermove',e=>{if(!this.points.has(e.pointerId))return;const old=this.points.get(e.pointerId),other=[...this.points.entries()].find(([id])=>id!==e.pointerId),now=[e.clientX,e.clientY];if(other){const a=Math.hypot(old[0]-other[1][0],old[1]-other[1][1]),b=Math.hypot(now[0]-other[1][0],now[1]-other[1][1]);if(a>5&&b>5)p.zoom=orbClamp174(p.zoom*b/a,orbitLimits174.zoomMin,orbitLimits174.zoomMax);}else{const speed=1/Math.max(1,p.zoom*.65);p.yaw+=(now[0]-old[0])*.009*speed;p.pitch=orbClamp174(p.pitch+(now[1]-old[1])*.007*speed,-1.53,1.53);}this.points.set(e.pointerId,now);});
  const end=e=>{this.points.delete(e.pointerId);if(!this.points.size)p.pausedUntil=performance.now()+3000;};for(const ev of ['pointerup','pointercancel','lostpointercapture'])this.on(c,ev,end);
  this.on(c,'wheel',e=>{e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?c.clientHeight:1);p.zoom=orbClamp174(p.zoom*Math.exp(orbClamp174(-delta*.0018,-.4,.4)),orbitLimits174.zoomMin,orbitLimits174.zoomMax);p.pausedUntil=performance.now()+3000;},{passive:false});
  this.on(c,'keydown',e=>{const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(d){e.preventDefault();const speed=1/Math.max(1,p.zoom*.65);p.yaw+=d[0]*speed;p.pitch=orbClamp174(p.pitch+d[1]*speed,-1.53,1.53);p.pausedUntil=performance.now()+3000;}});
  this.on(c,'webglcontextlost',e=>{e.preventDefault();this.disposed=true;cancelAnimationFrame(this.handle);this.root.classList.remove('orbit-ready174');this.root.querySelector('.orbit-status174').textContent='3D-Kontext verloren – statische Ansicht.';},false);
  this.on(c,'webglcontextrestored',()=>{if(orbit174.renderer===this){this.dispose();orbit174.renderer=null;orbMount174();}},false);
 }
 texture(p){const path=planetImg(p);if(this.textures.has(path))return this.textures.get(path);const gl=this.gl,tx=gl.createTexture(),entry={tx,ready:false};this.textures.set(path,entry);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([105,123,141,255]));const img=new Image();entry.img=img;
  img.onload=()=>{if(this.disposed)return;gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);entry.ready=true;};img.onerror=()=>{entry.error=true;};gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);img.src=asset(path);return entry;
 }
 bind(b){const g=this.gl;g.bindBuffer(g.ARRAY_BUFFER,b);for(const [k,size,off] of [['aPos',3,0],['aNormal',3,12],['aColor',3,24],['aGlow',1,36]]){g.enableVertexAttribArray(this.attr[k]);g.vertexAttribPointer(this.attr[k],size,g.FLOAT,false,40,off);}}
 drawSphere(p,c,r,yaw,pitch){const g=this.gl,u=this.uniform,t=this.texture(p);this.bind(p.type==='moon_asteroid'?this.rough:this.sphere);g.uniform1i(u.uMode,1);g.uniform3fv(u.uCenter,c);g.uniform1f(u.uScale,r);g.uniformMatrix3fv(u.uRot,false,orbMatrix174(yaw,pitch));g.uniform2fv(u.uCrop,orbCrop174(p.type));g.uniform3fv(u.uTint,[.42,.48,.55]);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t.tx);g.uniform1i(u.uImage,0);g.drawArrays(g.TRIANGLES,0,this.sphereCount);}
 uploadStructures(){const g=this.gl;for(const [i,entries,b] of [[0,this.data.structures,this.planetStructures],[1,this.data.moonStructures,this.moonStructures]]){const geo=[];orbStructureGeometry174(geo,entries,[0,0,0],1,0,0,i===0?this.data.planet.type==='moon_asteroid':this.data.moon?.type==='moon_asteroid');let bound=(i===0?this.data.planet.type:this.data.moon?.type)==='moon_asteroid'?1.065:1;for(let j=0;j<geo.length;j+=10)bound=Math.max(bound,Math.hypot(geo[j],geo[j+1],geo[j+2]));if(i===0)this.minDistance=Math.max(1.32,bound+.13);else this.moonSafeRadius=bound*orbClamp174(planetDiameter125(this.data.moon||this.data.planet)/Math.max(1,planetDiameter125(this.data.planet)),.19,.36)+.08;if(i===0&&this.data.planet.type==='ringed_gas'){for(let j=0;j<4;j++)orbRingMesh174(geo,1.14+j*.13,1.24+j*.13,[0,0,0],[.39+j*.045,.35+j*.045,.31+j*.045],.45,64);}this.structureCounts[i]=geo.length/10;g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(geo),g.STATIC_DRAW);}}
 drawStructures(b,count,center,r,yaw,pitch){if(!count)return;const g=this.gl,u=this.uniform;this.bind(b);g.uniform1i(u.uMode,0);g.uniform3fv(u.uCenter,center);g.uniform1f(u.uScale,r);g.uniformMatrix3fv(u.uRot,false,orbMatrix174(yaw,pitch));g.drawArrays(g.TRIANGLES,0,count);}
 resize(){const c=this.canvas,r=c.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(1000000/Math.max(1,r.width*r.height)));const w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return [w,h];}
 frame(now){if(this.disposed||!this.canvas.isConnected||!orbit174.open||activePage!=='overview'){this.dispose();return;}this.handle=requestAnimationFrame(this.frame);if(document.visibilityState==='hidden'||now-this.last<1000/orbitLimits174.fps)return;
  const dt=this.last?Math.min(.1,(now-this.last)/1000):0;this.last=now;if(!this.pose.manual&&!this.points.size&&now>this.pose.pausedUntil&&!this.reduced.matches)this.pose.yaw=(this.pose.yaw+dt*.065/Math.max(1,this.pose.zoom*1.5))%(2*Math.PI);if(!this.reduced.matches)this.motionTime+=dt;
  if(!this.data||now>=this.nextData){this.nextData=now+350;const key=orbDataKey174(view);if(key!==this.key){this.key=key;const previous=this.data;this.data=orbPrepareData174(view);this.uploadStructures();orbUpdateReadout174(this.data,previous);}}
  const {planet,moon,structures,fleet,moonStructures,moonFleet}=this.data,g=this.gl,u=this.uniform,[w,h]=this.resize(),p=this.pose,aspect=w/h,camera=orbCamera174(p,aspect,!!moon,this.minDistance||1.32,this.moonSafeRadius||.51);this.camera=camera;g.viewport(0,0,w,h);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.useProgram(this.program);g.uniform3fv(u.uCamera,camera.position);g.uniformMatrix3fv(u.uView,false,camera.view);g.uniform2fv(u.uLens,camera.axes);g.uniform2fv(u.uClip,[orbitLimits174.near,orbitLimits174.far]);g.uniform1f(u.uShift,camera.shift);g.uniform3fv(u.uLight,this.light);
  const c=camera.target,radius=1,mc=[1.43,.60,-.18],mr=moon?orbClamp174(planetDiameter125(moon)/Math.max(1,planetDiameter125(planet)),.19,.36):0;
  this.drawSphere(planet,c,radius,0,0);if(moon)this.drawSphere(moon,mc,mr,0,0);
  this.drawStructures(this.planetStructures,this.structureCounts[0],c,radius,0,0);if(moon)this.drawStructures(this.moonStructures,this.structureCounts[1],mc,mr,0,0);
  const geom=[];orbFleetGeometry174(geom,fleet,c,radius,this.motionTime);if(moon)orbFleetGeometry174(geom,moonFleet,mc,mr,this.motionTime);
  this.bind(this.dynamic);g.bufferData(g.ARRAY_BUFFER,new Float32Array(geom),g.DYNAMIC_DRAW);g.uniform1i(u.uMode,0);g.uniform3fv(u.uCenter,[0,0,0]);g.uniform1f(u.uScale,1);g.uniformMatrix3fv(u.uRot,false,orbMatrix174(0,0));if(geom.length)g.drawArrays(g.TRIANGLES,0,geom.length/10);
  if(this.texture(planet).ready&&(!moon||this.texture(moon).ready)){this.root.classList.add('orbit-ready174');this.root.querySelector('.orbit-status174').textContent='';}
  else if(this.texture(planet).error||moon&&this.texture(moon).error){this.root.querySelector('.orbit-status174').textContent='Planetentextur konnte nicht geladen werden – statische Ansicht.';}
 }
 dispose(){if(this.cleaned)return;this.cleaned=true;this.disposed=true;cancelAnimationFrame(this.handle);for(const [el,t,fn,opt] of this.events)el.removeEventListener(t,fn,opt);for(const entry of this.textures.values()){if(entry.img){entry.img.onload=null;entry.img.onerror=null;}this.gl.deleteTexture(entry.tx);}for(const b of [this.sphere,this.rough,this.dynamic,this.planetStructures,this.moonStructures])this.gl.deleteBuffer(b);this.gl.deleteProgram(this.program);this.gl.getExtension('WEBGL_lose_context')?.loseContext();if(this.pose.pausedUntil===Infinity)this.pose.pausedUntil=performance.now()+3000;}
}
function orbUpdateReadout174(data,old){const el=document.getElementById('orbit-readout174');if(!el)return;const open=[...el.querySelectorAll('details')].map(e=>e.open);el.innerHTML=orbReadout174(data);[...el.querySelectorAll('details')].forEach((e,i)=>e.open=!!open[i]);const fallback=document.querySelector('#orbit174 .orbit-fallback174');if(fallback&&(!old||old.planet.id!==data.planet.id||old.moon?.id!==data.moon?.id||old.moon?.type!==data.moon?.type)){fallback.innerHTML=pic(planetImg(data.planet),'orbit-img174',data.planet.name)+(data.moon?pic(planetImg(data.moon),'orbit-moon-img174',data.moon.name):'');}}
function orbMount174(){const root=document.getElementById('orbit174'),c=document.getElementById('orbit-canvas174');if(!root||!c||!orbit174.open)return;const pose=orbit174.pose;if(pose.id!==view.active.id){Object.assign(pose,{id:view.active.id,yaw:0,pitch:.16,zoom:1,pausedUntil:0});}try{orbit174.renderer=new OrbitRenderer174(c,root,pose);}catch(e){root.querySelector('.orbit-status174').textContent='3D auf diesem Gerät nicht verfügbar – statische Ansicht.';for(const b of root.querySelectorAll('.orbit-controls174 button'))b.disabled=true;orbit174.renderer=null;}}

const orbDisplayBefore174=displayPage;
displayPage=function(){return activePage==='overview'&&orbit174.open?orbitPage174():orbDisplayBefore174();};
const orbRenderBefore174=render;
render=function(preserveDraft=false){if(orbit174.renderer){orbit174.renderer.dispose();orbit174.renderer=null;}if(activePage!=='overview'||orbit174.pose.id!==view?.active?.id)orbit174.open=false;orbRenderBefore174(preserveDraft);if(orbit174.open&&activePage==='overview')orbMount174();};
const orbPageToBefore174=pageTo;
pageTo=function(page){if(page!=='overview')orbit174.open=false;return orbPageToBefore174(page);};
const orbPageKeyBefore174=pageRenderKey;
pageRenderKey=function(v,page,selectedSector){if(page==='overview'&&orbit174.open)return JSON.stringify(['orbit174',v.active.id,theme157]);return orbPageKeyBefore174(v,page,selectedSector);};
const orbLiveBefore174=updateLiveUi;
updateLiveUi=function(){orbLiveBefore174();if(orbit174.open&&activePage==='overview'&&(!orbit174.renderer||orbit174.renderer.disposed)){const key=orbDataKey174(view);if(key!==orbit174.fallbackKey){orbit174.fallbackKey=key;orbUpdateReadout174(orbSceneData174(view),null);}}};
document.addEventListener('click',ev=>{const button=ev.target.closest?.('[data-action]');const action=button?.dataset.action;if(!['orbit-open174','orbit-close174','orbit-reset174','orbit-zoom174','orbit-pause174'].includes(action))return;ev.preventDefault();ev.stopImmediatePropagation();const p=orbit174.pose;
 if(action==='orbit-open174'){if(activePage!=='overview')return;Object.assign(p,{id:view.active.id,yaw:0,pitch:.16,zoom:1,pausedUntil:performance.now()+3000});orbit174.open=true;render();requestAnimationFrame(()=>document.querySelector('#orbit-canvas174')?.focus({preventScroll:true}));return;}
 if(action==='orbit-close174'){orbit174.open=false;render();requestAnimationFrame(()=>document.querySelector('[data-action=orbit-open174]')?.focus());return;}
 if(action==='orbit-reset174'){Object.assign(p,{yaw:0,pitch:.16,zoom:1,pausedUntil:performance.now()+3000});return;}
 if(action==='orbit-zoom174'){p.zoom=orbClamp174(p.zoom*Math.exp(Number(button.dataset.value)*.12),orbitLimits174.zoomMin,orbitLimits174.zoomMax);return;}
 p.manual=!p.manual;button.textContent=p.manual?'Kamerafahrt fortsetzen':'Kamerafahrt pausieren';button.setAttribute('aria-pressed',String(p.manual));
},true);
HANDBOOK120.push(['orbit174','3D-Planetenansicht und Orbit','assets/ui/menu_overview.webp',[['Betrachten','Das große Planetenbild in der Übersicht anklicken, antippen oder per Enter/Leertaste aktivieren. Bei ausgewähltem Mond öffnet sich dessen Modell. Die Kamera umkreist den festen Planeten; Gebäude, Textur und Tageslicht bleiben an ihrer Weltposition. Mausziehen/ein Finger bewegt die Kamera, Mausrad/zwei Finger bzw. +/− zoomen bis zur sicheren Nahdistanz. Pfeiltasten bewegen die Kamera. Automatische Kamerafahrt und Zurücksetzen sind verfügbar. Die Ausgangsansicht zeigt weiterhin den vollständigen Planeten; Nahzoom nur manuell. Keine Gebäudeinteraktion.'],['Planeten und Ausbau','Die vorhandenen Planetenbilder sind Grundlage der Rundumdarstellung. Auf der Nachtseite leuchten fertiggestellte Anlagen. Vollendete Gebäude, Lebensformgebäude und Anomalieanlagen erscheinen mit individuellen vereinfachten Modellen, visuell wachsen sie bei Ausbau (mit Darstellungsgrenze). Ein abgerissenes Gebäude verschwindet nach der Synchronisierung; unfertige Aufträge werden nicht vorweggenommen. Keine neue Wettermechanik. Ein tatsächlich vorhandener Mond wird zusätzlich dargestellt, neu entstehende Monde erhalten eine von vier vorhandenen Grafikvarianten; bestehende behalten ihr Aussehen.'],['Orbit','Nur tatsächlich stationierte Orbit-Einheiten erscheinen; unterwegs befindliche Schiffe und Crawler auf der Oberfläche nicht. Formationen repräsentieren auch sehr große Bestände, die tatsächlichen Stückzahlen stehen unter der Ansicht. Ein leerer Orbit bleibt leer. Die vorläufige Modellobergrenze dient nur der Darstellung und verändert keine Bestände. Bei fehlendem WebGL steht das normale Planetenbild zur Verfügung.']]]);
PATCH_NOTES134['1.4.1'].push(['orbit174','3D-Planetenansicht','assets/ui/menu_overview.webp',[['Betrachtung','Optionale planetare 3D-Ansicht mit Tag- und Nachtseite, ausgebauten Gebäuden, Monden und repräsentativen Orbitflotten. Hotfix 01.01.2027: direkter Einstieg ausschließlich über das flächige Planetenbild in beiden Designs; feste Welt mit umlaufender Kamera, unveränderte Anfangsgröße und deutlich erweiterter manueller Nahzoom, Rückkehr zur Übersicht und statischer WebGL-Fallback.'],['Kompatibilität','Echte Kolonie- und Schiffsdaten, keine Spielmechanik geändert. Neue Monde wählen eine bestehende Grafikvariante; alte Monde behalten ihren Typ.']]]);

PATCH_NOTES134['1.4.1'].push(['hotfix1413d','Hotfix 3D · 01.01.2027','assets/ui/menu_overview.webp',[['Übersicht','Planetenbild füllt die vorgesehene Fläche und ist der einzige 3D-Einstieg. Kein separater Knopf, normale Kolonieauswahl bleibt.'],['Kamera','Feste Planetengeometrie und Gebäude, perspektivische Kamerafahrt, manuelle Nahsicht mit Schutzabstand, beide Designs und Maus/Touch.'],['Installer und Sicherung','Gleicher Installationsordner, dieselbe HTML-Datei und dasselbe Browserprofil. Erststart sichert vorhandenen Spielstand vor Offline-Fortschritt im bisherigen Autosicherungsplatz; manuelle Sicherung bleibt. Vor Installation zusätzlich JSON exportieren. Keine Spielregeln geändert.']]]);
