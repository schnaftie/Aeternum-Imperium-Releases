/* Aeternum Imperium 1.4.2 – comparative colony table; presentation only. */
let colonyHours142=1;
const colonyMines142=[['metal_extractor','metal'],['crystal_extractor','crystal'],['isotope_refinery','isotope']];
const colonySections142=[
 ['Energie',['solar_array','fusion_reactor']],
 ['Lager',['metal_warehouse','crystal_warehouse','isotope_tank_farm']],
 ['Anlagen',['robotics_plant','research_institute','ship_construction_yard','nano_fabricator','atmospheric_reclaimer']]
];
function colonyTableData142(v,hours=1){
 const h=[1,12,24].includes(hours)?hours:1;
 const planets=v.planets.filter(p=>p.kind==='planet').map(p=>({
  id:p.id,name:p.name,coords:coord(p),levels:p.levels,
  rates:Object.fromEntries(colonyMines142.map(([,r])=>[r,Number(v.colonyFields[p.id]?.rates?.[r])||0]))
 }));
 const totals=Object.fromEntries(colonyMines142.map(([,r])=>[r,planets.reduce((n,p)=>n+p.rates[r],0)]));
 return {hours:h,planets,totals};
}
function colonyRate142(rate,hours=1){
 const n=rate*hours;return '<span class="colony-rate142 '+(n<0?'bad':n>0?'good':'muted')+'" title="'+esc(n.toLocaleString('de-DE',{maximumFractionDigits:6}))+'">'+esc(n.toLocaleString('de-DE',{maximumFractionDigits:2}))+'</span>';
}
colonies130=function(){
 const d=colonyTableData142(view,colonyHours142),ps=d.planets,h=d.hours;
 const span=2*ps.length+2;
 const section=name=>'<tr class="colony-group142"><th scope="row" class="colony-sticky142">'+esc(name)+'</th><td colspan="'+(span-1)+'"></td></tr>';
 const buildingName=id=>esc(BY_CATEGORY.building[id].name);
 const label=id=>'<th scope="row" class="colony-sticky142"><span>'+pic(BY_CATEGORY.building[id].asset,'colony-icon142','')+buildingName(id)+'</span></th>';
 const rows=section('Minen')+colonyMines142.map(([id,r])=>'<tr>'+label(id)+ps.map(p=>'<td>'+fmt(p.levels[id]||0)+'</td><td>'+colonyRate142(p.rates[r],h)+'</td>').join('')+'<td class="colony-total142">'+colonyRate142(d.totals[r],h)+'</td></tr>').join('')+colonySections142.map(([n,ids])=>section(n)+ids.map(id=>'<tr>'+label(id)+ps.map(p=>'<td colspan="2">'+fmt(p.levels[id]||0)+'</td>').join('')+'<td class="colony-total142 muted">—</td></tr>').join('')).join('');
 return heading('Kolonieübersicht',ps.length+' / '+view.stats.colonyLimit+' Planeten · '+view.planets.filter(p=>p.kind==='moon').length+' Monde')+
 '<section class="panel colony-panel142"><div class="colony-scroll142" tabindex="0" role="region" aria-label="Planeten vergleichen, horizontal scrollbar"><table class="colony-table142"><thead><tr><th class="colony-sticky142" scope="col" rowspan="2">Gebäude</th>'+ps.map(p=>'<th scope="colgroup" colspan="2"><button type="button" class="colony-name142" data-action="colony-open130" data-key="'+esc(p.id)+'">'+esc(p.name)+'<small>['+esc(p.coords)+']</small></button></th>').join('')+'<th scope="col" class="colony-total142" rowspan="2">Gesamt<br><small>'+h+' h</small></th></tr><tr>'+ps.map(()=>'<th scope="col">Stufe</th><th scope="col">Ertrag / '+h+' h</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>'+
 '<div class="colony-summary142"><div class="section-title"><h2>Gesamtproduktion</h2><div class="colony-period142" role="group" aria-label="Produktionszeitraum">'+[1,12,24].map(t=>'<button type="button" class="'+(h===t?'primary':'ghost')+'" data-action="colony-hours142" data-hours="'+t+'" aria-pressed="'+(h===t)+'">'+t+' h</button>').join('')+'</div></div><div class="colony-totals142">'+colonyMines142.map(([,r])=>'<div>'+pic(resourcePic(r),'','')+'<span>'+esc(RESOURCE_INFO[r][0])+'<b>'+colonyRate142(d.totals[r],h)+'</b></span></div>').join('')+'</div><p class="mini">Aktuelle Netto-Produktionsraten der Planeten, auf '+h+' Spielstunden hochgerechnet. Boni, Energie und Produktionseinstellungen sind berücksichtigt; volle Lager oder spätere Änderungen können die tatsächliche Gutschrift begrenzen.</p></div></section>';
}
;
const colonyKeyBefore142=pageRenderKey;
pageRenderKey=function(v,page,selectedSector){
 if(page==='colonies130')return JSON.stringify([page,v.active.id,v.stats.colonyLimit,colonyHours142,v.planets.map(p=>[p.id,p.kind,p.name,p.system,p.slot,p.levels,v.colonyFields[p.id]?.rates])]);
 return colonyKeyBefore142(v,page,selectedSector);
};
const colonyRenderBefore142=render;
render=function(preserveDraft=false){
 const old=activePage==='colonies130'?document.querySelector('.colony-scroll142'):null;
 const x=old?.scrollLeft||0;
 const hadFocus=old&&document.activeElement===old;
 colonyRenderBefore142(preserveDraft);
 const cur=activePage==='colonies130'?document.querySelector('.colony-scroll142'):null;
 if(cur&&old){cur.scrollLeft=x;if(hadFocus)cur.focus?.({preventScroll:true});}
};
document.addEventListener('click',ev=>{
 const b=ev.target.closest?.('[data-action=colony-hours142]');if(!b||activePage!=='colonies130'||b.disabled)return;
 const h=Number(b.dataset.hours);if(![1,12,24].includes(h))return;
 ev.preventDefault();ev.stopImmediatePropagation();colonyHours142=h;render();
 document.querySelector('[data-action=colony-hours142][data-hours="'+h+'"]')?.focus?.({preventScroll:true});
},true);
HANDBOOK120.push(['colonies142','Kolonieübersicht – Planeten vergleichen','assets/ui/menu_overview.webp',[
 ['Vergleich','Unter Imperium > Kolonieübersicht stehen die eigenen Planeten mit Namen und Koordinaten nebeneinander. Die linke Beschriftung bleibt beim horizontalen Scrollen sichtbar. Klick auf einen Planetennamen öffnet dessen normale Übersicht, nicht die 3D-Ansicht. Monde werden gezählt, aber nicht als Produktionsplaneten aufgeführt.'],
 ['Produktion','Metall-, Kristall- und Deuteriummine zeigen fertiggestellte Stufen und tatsächliche aktuelle Netto-Produktionsraten einschließlich wirksamer Energieversorgung, Boni und Einstellungen. Die Gesamtsäule und die Zusammenfassung summieren nur die Rohstoffraten, keine Gebäudestufen. 1/12/24 Spielstunden verwenden überall denselben Faktor. Die Hochrechnung garantiert nicht die Gutschrift bei vollem Lager oder späteren Änderungen.'],
 ['Navigation','Anlagen, Anomalieanlagen und Lebensformen sind eigenständige Hauptreiter. Spielersuche bleibt unter Werkzeuge; der Technologiebaum ist weiterhin über das Imperiale Archiv erreichbar. Ein Klick auf Übersicht schließt die geöffnete 3D-Ansicht und kehrt zum aktuell gewählten Himmelskörper zurück.']
]]);
(PATCH_NOTES134['1.4.2']??=[]).push(['navcolonies142','Navigation und Kolonievergleich','assets/ui/menu_overview.webp',[
 ['Navigation','15 Hauptreiter, 12 Unterreiter. Anlagen, Anomalieanlagen und Lebensformen direkt erreichbar. Die Übersicht schließt die geöffnete 3D-Ansicht auch über die mobile Hauptnavigation.'],
 ['Kolonien','Vergleichende Tabelle mit tatsächlichen fertiggestellten Gebäudestufen, aktuellen Ressourcenraten, Summen und 1/12/24-Stunden-Umschaltung. Horizontaler Bildlauf mit festen Zeilenbeschriftungen. Beide Designs; keine Änderung von Spielwerten.']
]]);
