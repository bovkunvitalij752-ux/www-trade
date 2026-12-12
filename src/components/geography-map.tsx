'use client';
import {assetPath} from '@/content/assets';
import {useEffect, useId, useRef, useState} from 'react';
import type {FeatureCollection} from 'geojson';
import type {LatLngBounds, Map as LeafletMap} from 'leaflet';
import type {Content} from '@/content';
import 'leaflet/dist/leaflet.css';
import styles from './geography-map.module.css';

type Props = {text: Content['geography']; place: string; region: string; country: string; label: string};
type Extent = 'region' | 'district';
const imagery = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/Landsat_WELD_CorrectedReflectance_TrueColor_Global_Annual/default/2000-12-01/GoogleMapsCompatible_Level12/{z}/{y}/{x}.jpeg';

export function GeographyMap({text,place,region,country,label}: Props) {
 const titleId=useId();
 const canvas=useRef<HTMLDivElement>(null);
 const mapRef=useRef<LeafletMap|null>(null);
 const boundsRef=useRef<Record<Extent,LatLngBounds>|null>(null);
 const activeView=useRef<Extent>('region');
 const [view,setView]=useState<Extent>('region');
 const [ready,setReady]=useState(false);
 const [imageryState,setImageryState]=useState<'loading'|'loaded'|'unavailable'>('loading');

 useEffect(()=>{
  const node=canvas.current;
  if(!node)return;
  let disposed=false;
  let resize:ResizeObserver|undefined;
  const abort=new AbortController();
  async function initialize(){
   try{
    const [L,response]=await Promise.all([import('leaflet'),fetch(assetPath('/maps/osh-aravan.geojson'),{signal:abort.signal})]);
    if(!response.ok)throw new Error('Map boundaries unavailable');
    const data:FeatureCollection=await response.json();
    if(disposed||!node)return;
    const map=L.map(node,{zoomControl:false,scrollWheelZoom:false,zoomSnap:.25,minZoom:6,maxZoom:12,attributionControl:true}).setView([40.0575,73.2737],8);
    mapRef.current=map;
    map.attributionControl.setPrefix('<a href="https://leafletjs.com/">Leaflet</a>');
    L.control.zoom({position:'topright',zoomInTitle:text.zoomIn,zoomOutTitle:text.zoomOut}).addTo(map);
    L.control.scale({position:'bottomleft',imperial:false,maxWidth:90}).addTo(map);
    const base=L.tileLayer(imagery,{maxNativeZoom:12,maxZoom:12,keepBuffer:1,attribution:'<a href="https://www.earthdata.nasa.gov/data/tools/gibs">NASA GIBS</a> / Landsat WELD · 2000'});
    base.on('tileload',()=>{if(!disposed)setImageryState('loaded');});
    base.on('tileerror',()=>{if(!disposed)setImageryState(s=>s==='loaded'?s:'unavailable');});
    base.addTo(map);
    const regionLayer=L.geoJSON(data,{filter:f=>f.properties?.level===1,interactive:false,style:{color:'#f2ce87',weight:2.5,fillColor:'#d5b16f',fillOpacity:.06}}).addTo(map);
    L.geoJSON(data,{filter:f=>f.properties?.level===2&&f.properties.id!=='KGZ.005.002',interactive:false,style:{color:'#f8edd7',weight:.8,opacity:.35,fillOpacity:0}}).addTo(map);
    L.geoJSON(data,{filter:f=>f.properties?.id==='KGZ.005.002',interactive:false,style:{color:'#2d1318',weight:7,opacity:.5,fillOpacity:0}}).addTo(map);
    const districtLayer=L.geoJSON(data,{filter:f=>f.properties?.id==='KGZ.005.002',interactive:false,style:{className:'aravan-boundary',color:'#ff435b',weight:3.5,fillColor:'#ee2944',fillOpacity:.26}}).addTo(map);
    boundsRef.current={region:regionLayer.getBounds(),district:districtLayer.getBounds()};
    function labelAt(lat:number,lng:number,value:string,className:string){
     const span=document.createElement('span');span.textContent=value;
     return L.marker([lat,lng],{interactive:false,keyboard:false,icon:L.divIcon({className:`map-label ${className}`,html:span,iconSize:[0,0],iconAnchor:[0,0]})}).addTo(map);
    }
    labelAt(districtLayer.getBounds().getNorth(),districtLayer.getBounds().getCenter().lng,place,'map-label-district');
    labelAt(40.057532148,73.2736585,region,'map-label-region');
    L.circleMarker([40.533557642,72.797079956],{radius:3.5,weight:1.5,color:'#fff',fillColor:'#fff',fillOpacity:1,interactive:false}).addTo(map);
    const cityLabel=labelAt(40.533557642,72.797079956,text.oshCity,'map-label-city');
    const updateCity=()=>{if(map.getZoom()<9){cityLabel.remove();}else if(!map.hasLayer(cityLabel)){cityLabel.addTo(map);}};
    const fit=()=>{map.invalidateSize({pan:false});const bounds=boundsRef.current?.[activeView.current];if(bounds)map.fitBounds(bounds,{padding:[40,40],animate:false});};
    fit();updateCity();map.on('zoomend',updateCity);
    resize=new ResizeObserver(fit);resize.observe(node);
    setReady(true);
   }catch(error){
    if(!disposed)console.warn('Geography map initialization:',error);
    if(!disposed&&!(error instanceof DOMException&&error.name==='AbortError'))setImageryState('unavailable');
   }
  }
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();void initialize();}},{rootMargin:'300px'});
  observer.observe(node);
  return()=>{disposed=true;abort.abort();observer.disconnect();resize?.disconnect();mapRef.current?.remove();mapRef.current=null;boundsRef.current=null;};
 },[text,place,region]);

 function selectExtent(next:Extent){
  const map=mapRef.current,bounds=boundsRef.current?.[next];
  if(!map||!bounds)return;
  activeView.current=next;setView(next);
  map.stop();map.fitBounds(bounds,{padding:[40,40],animate:false});
 }

 return <figure className={styles.card} aria-labelledby={titleId} data-map-view={view} data-map-ready={ready}>
  <div className={styles.heading}><p className={styles.eyebrow}>{label}</p><h3 id={titleId}>{place}</h3><p>{region} · {country}</p></div>
  <div className={styles.views} role="group" aria-label={text.viewLabel}>
   <button type="button" onClick={()=>selectExtent('region')} aria-pressed={view==='region'} disabled={!ready}>{text.overview}</button>
   <button type="button" onClick={()=>selectExtent('district')} aria-pressed={view==='district'} disabled={!ready}>{text.detail}</button>
  </div>
  <div className={styles.frame}>
   <div ref={canvas} className={styles.canvas} role="region" aria-label={text.description}/>
   <div className={styles.north} aria-hidden="true"><span>{text.north}</span><svg viewBox="0 0 24 32" fill="none"><path d="M12 2 21 28 12 23 3 28 12 2Z" fill="#f5dfaf"/><path d="M12 2v21l9 5L12 2Z" fill="#9d7a42"/></svg></div>
   {imageryState!=='loaded'&&<p className={styles.status} role="status">{imageryState==='loading'?text.loading:text.unavailable}</p>}
  </div>
  <figcaption className={styles.caption}>
   <div className={styles.legend}><span><i className={styles.red}/>{place}</span><span><i className={styles.gold}/>{region}</span></div>
   <p className={styles.note}>{text.note}</p>
   <details className={styles.sources}><summary>{text.sources}</summary><p>{text.archive}</p><p>{text.boundaries} <a href="https://data.humdata.org/dataset/cod-ab-kgz" target="_blank" rel="noreferrer">OCHA HDX</a> · <a href="https://creativecommons.org/licenses/by/3.0/igo/" target="_blank" rel="noreferrer">CC BY 3.0 IGO</a></p><a href="/maps/osh-aravan.geojson" download>{text.download}</a></details>
  </figcaption>
 </figure>;
}
