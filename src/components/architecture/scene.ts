import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createArchitectureModel} from './models';

export type Projection='perspective'|'front'|'top';
export type ArchitectureScene=ReturnType<typeof createArchitectureScene>;

export function createArchitectureScene(host:HTMLDivElement,onInteract:()=>void,onFailure:()=>void){
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.6));
 renderer.setClearColor('#ebe6da',0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
 const canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');host.appendChild(canvas);
 const scene=new THREE.Scene();
 const environment=new RoomEnvironment(),pmrem=new THREE.PMREMGenerator(renderer),environmentMap=pmrem.fromScene(environment,.04);
 scene.environment=environmentMap.texture;scene.environmentIntensity=.65;environment.dispose();pmrem.dispose();
 const camera=new THREE.OrthographicCamera(-15,15,10,-10,.1,180);
 const controls=new OrbitControls(camera,canvas);
 controls.enablePan=false;controls.enableDamping=true;controls.dampingFactor=.08;
 controls.cursor.set(0,1.2,0);controls.maxTargetRadius=12;
 controls.minPolarAngle=.01;controls.maxPolarAngle=Math.PI/2.05;controls.minZoom=.65;controls.maxZoom=2.6;controls.autoRotateSpeed=.55;
 // Keep page scrolling available; explicit buttons and keyboard control zoom.
 controls.enableZoom=false;
 controls.touches.TWO=THREE.TOUCH.DOLLY_ROTATE;
 canvas.style.touchAction='pan-y';
 const start=()=>{controls.autoRotate=false;onInteract();};controls.addEventListener('start',start);
 const hemisphere=new THREE.HemisphereLight('#fff8e7','#718578',1.7);scene.add(hemisphere);
 const sun=new THREE.DirectionalLight('#fff4de',3);sun.position.set(-10,22,14);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:1,far:70});sun.shadow.bias=-.0003;sun.shadow.normalBias=.05;scene.add(sun);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.12}));floor.rotation.x=-Math.PI/2;floor.position.y=-.72;floor.receiveShadow=true;scene.add(floor);
 const grid=new THREE.GridHelper(44,44,'#b4b8a6','#cbd0bd');grid.position.y=-.7;(grid.material as THREE.Material).transparent=true;(grid.material as THREE.Material).opacity=.25;grid.visible=false;scene.add(grid);
 let building=createArchitectureModel(0),sketch=false,cutaway=false;scene.add(building.model);
 host.dataset.terrariums=String(building.terrariumCount);
 let disposed=false,visible=true,frame=0,last=0,lastStamp=0,dirty=true;
 const changed=()=>{dirty=true;};controls.addEventListener('change',changed);
 function view(projection:Projection){
  // Finish any inertial pan/orbit before assigning an exact preset camera.
  const damping=controls.enableDamping;controls.enableDamping=false;controls.update(0);
  controls.target.set(0,1.2,0);camera.zoom=1;
  camera.position.copy(projection==='front'?new THREE.Vector3(0,1.2,32):projection==='top'?new THREE.Vector3(0,36,.01):new THREE.Vector3(23,cutaway?26:19,27));
  camera.updateProjectionMatrix();controls.update(0);controls.enableDamping=damping;dirty=true;
 }
 function resize(){
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h);const aspect=w/h,frustum=aspect<1.15?23/aspect:19;
  camera.left=-frustum*aspect/2;camera.right=frustum*aspect/2;camera.top=frustum/2;camera.bottom=-frustum/2;camera.updateProjectionMatrix();dirty=true;
 }
 const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);resize();view('perspective');
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{rootMargin:'80px'});observer.observe(host);
 const contextLost=(event:Event)=>{event.preventDefault();onFailure();};canvas.addEventListener('webglcontextlost',contextLost);
 function animate(time:number){
  if(disposed)return;frame=requestAnimationFrame(animate);
  const delta=Math.min((time-last)/1000,.05);last=time;
  if(!visible||document.hidden)return;
  if(controls.update(delta)||dirty){renderer.render(scene,camera);dirty=false;}
  if(time-lastStamp>200){host.dataset.angle=camera.position.x.toFixed(3);host.dataset.zoom=camera.zoom.toFixed(3);host.dataset.target=controls.target.toArray().map(v=>v.toFixed(2)).join(',');lastStamp=time;}
 }
 frame=requestAnimationFrame(animate);
 return {
  select(index:number){scene.remove(building.model);building.dispose();building=createArchitectureModel(index);building.setSketch(sketch);building.setCutaway(cutaway);scene.add(building.model);host.dataset.terrariums=String(building.terrariumCount);dirty=true;},
  view,
  setSketch(value:boolean){sketch=value;building.setSketch(value);grid.visible=value;dirty=true;},
  setCutaway(value:boolean){cutaway=value;building.setCutaway(value);controls.enablePan=value;controls.touches.TWO=value?THREE.TOUCH.DOLLY_PAN:THREE.TOUCH.DOLLY_ROTATE;host.dataset.cutaway=String(value);dirty=true;},
  rotate(value:boolean){controls.autoRotate=value;},
  zoom(factor:number){camera.zoom=THREE.MathUtils.clamp(camera.zoom*factor,.65,2.6);camera.updateProjectionMatrix();controls.update();},
  nudge(horizontal:number,vertical:number){
   const offset=camera.position.clone().sub(controls.target),spherical=new THREE.Spherical().setFromVector3(offset);
   spherical.theta+=horizontal;spherical.phi=THREE.MathUtils.clamp(spherical.phi+vertical,.01,Math.PI/2.05);
   camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(spherical));controls.update();
  },
  dispose(){
   disposed=true;cancelAnimationFrame(frame);resizeObserver.disconnect();observer.disconnect();
   canvas.removeEventListener('webglcontextlost',contextLost);controls.removeEventListener('start',start);controls.removeEventListener('change',changed);controls.dispose();
   building.dispose();floor.geometry.dispose();floor.material.dispose();grid.geometry.dispose();(grid.material as THREE.Material).dispose();environmentMap.dispose();renderer.dispose();canvas.remove();
  }
 };
}
