import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Presentation-scale exterior massing models, not construction drawings.
// Repeated architectural parts are merged to keep mobile draw calls low.
export function createArchitectureModel(stage:number) {
 const root=new THREE.Group();
 const material=(color:string,roughness=.75,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const m={stone:material('#d4c9b5'),wall:material('#eee7d7'),wood:material('#a87543'),dark:material('#29423d'),glass:material('#86b6b7',.2,.45),gold:material('#ba8e46',.35,.45),solar:material('#233d53',.32,.3),line:material('#7494a6'),ground:material('#aeb69a'),path:material('#e4dac6'),trunk:material('#7c6146'),leaf:material('#607b65'),leafLight:material('#8c9a72'),water:material('#78a7a2',.25,.25)};
 const mesh=(parent:THREE.Group,geometry:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0,edge=true)=>{
  const item=new THREE.Mesh(geometry,mat);item.position.set(x,y,z);item.userData.outline=edge;parent.add(item);return item;
 };
 const box=(p:THREE.Group,x:number,y:number,z:number,w:number,h:number,d:number,mat:THREE.Material,edge=true)=>mesh(p,new THREE.BoxGeometry(w,h,d),mat,x,y,z,edge);
 const group=(x=0,z=0,angle=0)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=angle;root.add(g);return g;};
 const beam=(p:THREE.Group,a:THREE.Vector3,b:THREE.Vector3,size:number,mat:THREE.Material)=>{
  const item=mesh(p,new THREE.BoxGeometry(size,a.distanceTo(b),size),mat);item.position.copy(a).add(b).multiplyScalar(.5);item.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());
 };
 function solar(p:THREE.Group,x:number,y:number,z:number,columns:number,rows:number){
  for(let c=0;c<columns;c++)for(let r=0;r<rows;r++){
   const xx=x+(c-(columns-1)/2)*1.35,zz=z+(r-(rows-1)/2)*.95;
   box(p,xx,y,zz,1.23,.075,.82,m.solar);
   for(let k=1;k<4;k++)box(p,xx-.615+k*.3075,y+.04,zz,.012,.008,.82,m.line,false);
   box(p,xx,y+.04,zz,1.23,.008,.012,m.line,false);
  }
 }
 function motif(p:THREE.Group,x:number,y:number,z:number,count=3){
  for(let i=0;i<count;i++){
   const ring=mesh(p,new THREE.TorusGeometry(.13,.025,4,4),m.gold,x+(i-(count-1)/2)*.4,y,z);ring.rotation.z=Math.PI/4;
  }
 }
 function tree(x:number,z:number,size=1){
  const p=group(x,z);p.scale.setScalar(size);
  mesh(p,new THREE.CylinderGeometry(.07,.1,1.6,6),m.trunk,0,.9,0,false);
  mesh(p,new THREE.IcosahedronGeometry(.7,1),m.leaf,0,1.9,0,false);
  mesh(p,new THREE.IcosahedronGeometry(.53,1),m.leafLight,.28,2.27,.1,false);
 }
 function base(w:number,d:number){
  box(root,0,-.19,0,w,.5,d,m.stone);
  box(root,0,.075,0,w-.16,.05,d-.16,m.ground,false);
  box(root,0,-.34,0,w+.08,.07,d+.08,m.wood);
 }
 function path(x:number,z:number,w:number,d:number){box(root,x,.12,z,w,.05,d,m.path,false);}
 function bench(x:number,z:number){
  box(root,x,.47,z,1.6,.11,.5,m.wood);
  for(const dx of [-.55,.55])box(root,x+dx,.28,z,.08,.4,.4,m.dark);
 }
 function module(x:number,z:number,angle=0){
  const p=group(x,z,angle);
  box(p,0,.28,0,8.5,.32,4,m.stone);
  box(p,0,1.7,0,8,2.6,3.5,m.dark);
  box(p,0,3.06,0,8.2,.16,3.7,m.dark);
  for(let i=0;i<28;i++)box(p,-3.9+i*.29,1.7,-1.78,.035,2.56,.055,m.wood,false);
  for(const side of [-1,1])for(let i=0;i<12;i++)box(p,side*4.02,1.7,-1.6+i*.29,.05,2.56,.035,m.wood,false);
  box(p,-.7,1.75,1.78,5.5,2.12,.07,m.glass);
  box(p,2.67,1.55,1.79,1.05,2.25,.07,m.glass);
  for(const xx of [-3.5,-2.1,-.7,.7,2.1,3.25])box(p,xx,1.7,1.85,.065,2.5,.09,m.gold);
  for(const yy of [.53,2.92])box(p,0,yy,1.85,7.8,.07,.1,m.gold);
  box(p,0,.29,2.6,8.5,.17,1.5,m.wood);
  for(let i=0;i<7;i++)box(p,0,.39,2.01+i*.2,8.45,.014,.014,m.stone,false);
  for(let i=0;i<2;i++)box(p,2.6,.12+i*.065,3.6-i*.3,1.6,.12,.6,m.stone);
  solar(p,-.2,3.24,0,5,3);motif(p,3.1,2.72,1.86,2);
 }
 function chalet(x:number,z:number,angle=0){
  const p=group(x,z,angle);
  box(p,0,.3,0,7,.4,6.4,m.stone);
  box(p,0,1.9,0,6,2.8,5.3,m.wood);
  for(const side of [-1,1])for(let i=0;i<17;i++)box(p,side*3.03,1.9,-2.5+i*.31,.055,2.8,.045,m.gold,false);
  box(p,0,1.95,2.68,5.6,2.55,.09,m.glass);
  for(const xx of [-2.8,-1.4,0,1.4,2.8])box(p,xx,1.98,2.75,.09,2.72,.1,m.dark);
  const triangle=new THREE.Shape();triangle.moveTo(-3,3.3);triangle.lineTo(3,3.3);triangle.lineTo(0,5.3);triangle.closePath();
  for(const side of [-1,1])mesh(p,new THREE.ExtrudeGeometry(triangle,{depth:.12,bevelEnabled:false}),side===1?m.glass:m.wood,0,0,side*2.66);
  const slope=Math.atan2(2,3);
  for(const side of [-1,1]){
   const roof=new THREE.Group();roof.position.set(side*1.6,4.3,0);roof.rotation.z=-side*slope;p.add(roof);
   box(roof,0,0,0,3.9,.18,6,m.dark);
   if(side===1)solar(roof,0,.16,0,2,5);
   beam(p,new THREE.Vector3(0,5.4,2.85),new THREE.Vector3(side*3.3,3.2,2.85),.14,m.gold);
  }
  box(p,0,3.3,2.79,6.35,.13,.14,m.dark);box(p,0,4.15,2.79,.1,1.8,.14,m.dark);
  box(p,0,.55,3.2,7,.18,1.2,m.wood);
  for(const xx of [-2.9,2.9])box(p,xx,1.9,3.55,.13,2.7,.13,m.dark);
  box(p,0,3.23,3.3,7,.13,1.4,m.dark);
  for(let i=0;i<3;i++)box(p,0,.12+i*.11,4.25-i*.25,2.3,.16,.6,m.stone);
  motif(p,0,3.02,3.5,5);
 }
 function laboratory(x:number,z:number,w=10,d=5.5,floors=2,angle=0){
  const p=group(x,z,angle),h=floors*2.7;
  box(p,0,.3,0,w+.5,.4,d+.5,m.stone);box(p,0,h/2+.5,0,w,h,d,m.wall);
  for(let level=0;level<floors;level++){
   const y=1.95+level*2.7;
   for(const side of [-1,1]){
    box(p,0,y,side*(d/2+.035),w-.55,1.8,.08,m.glass);
    box(p,0,y-1.15,side*(d/2+.12),w+.1,.16,.2,m.wood);
    for(let k=0;k<=Math.floor(w/1.2);k++)box(p,-w/2+.3+k*(w-.6)/Math.floor(w/1.2),y,side*(d/2+.12),.08,2,.15,m.gold);
    box(p,side*(w/2+.03),y,0,.08,1.8,d-.9,m.glass);
    for(let k=0;k<4;k++)box(p,side*(w/2+.12),y,-d/2+.7+k*(d-1.4)/3,.12,2,.1,m.wood);
   }
  }
  box(p,0,h+.58,0,w+.5,.2,d+.5,m.dark);
  solar(p,0,h+.77,-.1,Math.max(2,Math.floor(w/1.45)),Math.max(2,Math.floor(d/1.15)));
  box(p,0,1.8,d/2+.18,2.2,2.5,.08,m.glass);
  box(p,0,3.1,d/2+.8,3.8,.18,1.6,m.wood);
  for(const xx of [-1.7,1.7])box(p,xx,1.75,d/2+1.45,.1,2.7,.1,m.gold);
  for(let i=0;i<3;i++)box(p,0,.15+i*.12,d/2+2-i*.3,4,.15,.65,m.stone);
  motif(p,0,3.4,d/2+.15,5);
 }
 function link(x:number,z:number,w:number,d:number){
  const p=group(x,z);box(p,0,1.4,0,w,2.4,d,m.glass);box(p,0,2.65,0,w+.18,.15,d+.18,m.dark);
  for(let i=0;i<=Math.floor(w);i++)for(const zz of [-d/2,d/2])box(p,-w/2+i*w/Math.floor(w),1.4,zz,.06,2.4,.06,m.gold);
 }
 function tank(x:number,z:number){
  const p=group(x,z);for(const xx of [-.65,.65])for(const zz of [-.65,.65])box(p,xx,2.1,zz,.12,4,.12,m.dark);
  mesh(p,new THREE.CylinderGeometry(1,1,1.5,16),m.stone,0,4.4,0);mesh(p,new THREE.ConeGeometry(1.07,.35,16),m.dark,0,5.3,0);
 }
 function courtyard(z:number){
  path(0,z,5,6);box(root,0,.23,z,2.8,.15,2.8,m.stone);box(root,0,.33,z,2.4,.06,2.4,m.water);
  bench(-3.8,z);bench(3.8,z);tree(-5.5,z,1.2);tree(5.5,z,1.2);
 }
 if(stage===0){base(13,10);module(0,-.6);path(0,4.1,11,1);tree(-5,-2,1.2);tree(5,-1,.95);bench(-4,3.2);}
 else if(stage===1){base(19,15);module(-4,-2);module(5,0,Math.PI/2);link(.2,0,3,2.3);path(-3,5.3,10,1.5);tree(-7,4,1.2);tree(7,-5,1.4);bench(-2,4.7);}
 else if(stage===2){base(14,13);chalet(0,-1);path(0,5.1,3,2);tree(-5,-3,1.4);tree(4.8,2,1.1);tree(-5,3,.9);bench(-3,4.7);}
 else if(stage===3){base(26,23);chalet(-7,-6);chalet(7,-6);chalet(-7,4);module(6,5);path(0,0,3,21);path(0,0,22,2);tank(9,-9);for(const [x,z] of [[-11,-8],[11,0],[-11,8],[3,-9],[10,9]])tree(x,z,1.2);bench(2,1);}
 else if(stage===4){base(20,16);laboratory(0,-2,13,7,2);path(0,5.7,17,2);tree(-8,3,1.5);tree(8,3,1.4);bench(-5,4.5);bench(5,4.5);}
 else if(stage===5){base(31,25);laboratory(-8,-5,10,6,2);laboratory(8,-5,10,6,2);laboratory(8,6,9,6,1);chalet(-9,6);link(0,-5,6,2.4);path(0,1,3,20);path(0,1,27,2.1);courtyard(5);for(const [x,z] of [[-13,-9],[13,-9],[-13,10],[13,10],[-4,-9]])tree(x,z,1.5);}
 else{
  base(34,29);laboratory(0,-7,17,6,3);laboratory(-10,0,5.5,13,2);laboratory(10,0,5.5,13,2);
  link(-6,-4,5,3);link(6,-4,5,3);
  const atrium=group(0,-3);box(atrium,0,4.55,0,6,8.5,3.4,m.glass);box(atrium,0,8.9,0,6.4,.2,3.8,m.gold);
  for(let i=-3;i<=3;i++)box(atrium,i,4.55,1.75,.08,8.5,.12,m.gold);
  for(let i=0;i<4;i++)box(atrium,0,.5+i*2.7,1.8,6,.12,.12,m.dark);
  motif(atrium,0,8.3,1.85,9);
  courtyard(4);path(0,9,26,2);path(0,5,4,15);
  for(let i=0;i<4;i++)box(root,0,.14+i*.09,-.4-i*.28,7,.15,.8,m.stone);
  for(const [x,z] of [[-14,-9],[14,-9],[-14,8],[14,8],[-8,11],[8,11]])tree(x,z,1.8);
  for(const x of [-7,7])bench(x,8);
 }
 root.updateMatrixWorld(true);
 const batches=new Map<string,{material:THREE.Material;outline:boolean;geometries:THREE.BufferGeometry[]}>();
 root.traverse(item=>{
  if(!(item instanceof THREE.Mesh))return;
  const mat=item.material as THREE.Material,key=`${mat.uuid}-${item.userData.outline}`;
  if(!batches.has(key))batches.set(key,{material:mat,outline:item.userData.outline,geometries:[]});
  const geometry=item.geometry.index?item.geometry.toNonIndexed():item.geometry.clone();
  batches.get(key)!.geometries.push(geometry.applyMatrix4(item.matrixWorld));item.geometry.dispose();
 });
 const model=new THREE.Group();
 const edgesMaterial=new THREE.LineBasicMaterial({color:'#42574b',transparent:true,opacity:.22});
 const sketchMaterial=new THREE.MeshStandardMaterial({color:'#eee9dd',roughness:.95});
 for(const batch of batches.values()){
  const geometry=mergeGeometries(batch.geometries);batch.geometries.forEach(g=>g.dispose());
  if(!geometry)continue;
  const item=new THREE.Mesh(geometry,batch.material);item.castShadow=true;item.receiveShadow=true;item.userData.originalMaterial=batch.material;model.add(item);
  if(batch.outline)model.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry,25),edgesMaterial));
 }
 const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
 const scale=18/Math.max(size.x,size.z);model.scale.setScalar(scale);model.position.set(-center.x*scale,0,-center.z*scale);
 return {model,setSketch(sketch:boolean){
  model.traverse(item=>{if(item instanceof THREE.Mesh)item.material=sketch?sketchMaterial:item.userData.originalMaterial;});
  edgesMaterial.opacity=sketch?.65:.22;
 },dispose(){
  model.traverse(item=>{if(item instanceof THREE.Mesh||item instanceof THREE.LineSegments)item.geometry.dispose();});
  Object.values(m).forEach(mat=>mat.dispose());edgesMaterial.dispose();sketchMaterial.dispose();
 }};
}
