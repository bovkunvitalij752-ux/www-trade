import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Presentation-scale architecture and illustrative interiors, not technical plans.
// Repeated architectural parts are merged to keep mobile draw calls low.
export function createArchitectureModel(stage:number) {
 const root=new THREE.Group();
 const material=(color:string,roughness=.75,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const m={stone:material('#d4c9b5'),wall:material('#eee7d7'),wood:material('#a87543'),dark:material('#29423d'),glass:material('#86b6b7',.2,.45),gold:material('#ba8e46',.35,.45),solar:material('#233d53',.32,.3),line:material('#7494a6'),ground:material('#899c73'),path:material('#e4dac6'),trunk:material('#7c6146'),leaf:material('#476f52'),leafLight:material('#829b68'),water:material('#78a7a2',.25,.25),soil:material('#665143'),flower:material('#8b4961'),cream:material('#e8c97b'),white:material('#f2efe6',.5),steel:material('#91a3a0',.35,.45),screen:material('#233f51',.3,.15),floor:material('#d7cbb3'),seat:material('#5b7d70'),book:material('#804452')};
 const terrariumGlass=new THREE.MeshStandardMaterial({color:'#b6dfdc',transparent:true,opacity:.12,depthWrite:false,roughness:.15,metalness:.1});
 const snakeMaterial=material('#704822'),patternMaterial=material('#241a13'),sandMaterial=material('#d5b67c');
 let terrariumCount=0;
 type Layer='site'|'shell'|'interior';
 const mesh=(parent:THREE.Group,geometry:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0,edge=true)=>{
  const item=new THREE.Mesh(geometry,mat);item.position.set(x,y,z);item.userData.outline=edge;parent.add(item);return item;
 };
 const box=(p:THREE.Group,x:number,y:number,z:number,w:number,h:number,d:number,mat:THREE.Material,edge=true)=>mesh(p,new THREE.BoxGeometry(w,h,d),mat,x,y,z,edge);
 const group=(x=0,z=0,angle=0,layer:Layer='site')=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=angle;g.userData.layer=layer;root.add(g);return g;};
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
  mesh(p,new THREE.CylinderGeometry(.055,.12,1.9,8),m.trunk,0,1.05,0,false);
  for(let i=0;i<5;i++){
   const a=i*2.4,xx=Math.cos(a)*.42,zz=Math.sin(a)*.42,yy=1.85+(i%3)*.25;
   beam(p,new THREE.Vector3(0,1.1,0),new THREE.Vector3(xx,yy,zz),.055,m.trunk);
   const crown=mesh(p,new THREE.IcosahedronGeometry(.52+i%2*.13,1),i%2?m.leaf:m.leafLight,xx,yy,zz,false);crown.scale.y=1.18;
  }
  mesh(p,new THREE.CylinderGeometry(.45,.55,.13,14),m.soil,0,.14,0,false);
 }
 function planting(x:number,z:number,w:number,d:number){
  const p=group(x,z);box(p,0,.18,0,w,.13,d,m.stone);box(p,0,.26,0,w-.12,.06,d-.12,m.soil,false);
  const count=Math.max(3,Math.floor(w*3));
  for(let i=0;i<count;i++){
   const xx=-w/2+.2+(w-.4)*i/(count-1),zz=Math.sin(i*2.3)*(d*.22);
   const shrub=mesh(p,new THREE.IcosahedronGeometry(.19,1),i%2?m.leafLight:m.leaf,xx,.43,zz,false);shrub.scale.set(1.15,.85,1);
   for(let j=0;j<3;j++)mesh(p,new THREE.IcosahedronGeometry(.055,0),i%3?m.flower:m.cream,xx+Math.cos(j*2.1)*.12,.61+(j%2)*.06,zz+Math.sin(j*2.1)*.1,false);
  }
 }
 function lamp(x:number,z:number){
  const p=group(x,z);box(p,0,.16,0,.35,.15,.35,m.stone);mesh(p,new THREE.CylinderGeometry(.035,.055,1.65,8),m.dark,0,.98,0);
  box(p,0,1.86,0,.21,.28,.21,m.cream);box(p,0,2.02,0,.3,.045,.3,m.gold);
 }
 function base(w:number,d:number){
  box(root,0,-.19,0,w,.5,d,m.stone);
  box(root,0,.075,0,w-.16,.05,d-.16,m.ground,false);
  box(root,0,-.34,0,w+.08,.07,d+.08,m.wood);
  for(const side of [-1,1]){
   box(root,0,.16,side*(d/2-.3),w-.35,.12,.18,m.stone);
   box(root,side*(w/2-.3),.16,0,.18,.12,d-.35,m.stone);
   planting(side*w*.31,d/2-.95,w*.28,.7);
   planting(side*w*.31,-d/2+.85,w*.28,.6);
   lamp(side*(w/2-1.4),d/2-1.6);
  }
 }
 function path(x:number,z:number,w:number,d:number){
  box(root,x,.12,z,w,.05,d,m.path,false);
  if(w>d)for(let xx=-w/2+.7;xx<w/2;xx+=.7)box(root,x+xx,.15,z,.012,.006,d-.05,m.stone,false);
  else for(let zz=-d/2+.7;zz<d/2;zz+=.7)box(root,x,.15,z+zz,w-.05,.006,.012,m.stone,false);
 }
 function bench(x:number,z:number){
  for(let i=0;i<4;i++)box(root,x,.47,z-.22+i*.145,1.6,.09,.11,m.wood);
  for(const dx of [-.55,.55])box(root,x+dx,.28,z,.08,.4,.4,m.dark);
  for(const dx of [-.7,.7])box(root,x+dx,.65,z-.22,.06,.7,.06,m.dark);
  for(let i=0;i<3;i++)box(root,x,.7+i*.13,z-.22,1.6,.1,.06,m.wood);
 }
 function stool(p:THREE.Group,x:number,y:number,z:number){
  mesh(p,new THREE.CylinderGeometry(.2,.2,.09,12),m.seat,x,y+.56,z);
  mesh(p,new THREE.CylinderGeometry(.035,.045,.48,8),m.steel,x,y+.27,z);
  box(p,x,y+.045,z,.48,.05,.055,m.steel);box(p,x,y+.045,z,.055,.05,.48,m.steel);
 }
 function desk(p:THREE.Group,x:number,y:number,z:number,width=1.8,lab=false){
  box(p,x,y+.8,z,width,.1,.8,m.white);box(p,x-width*.32,y+.4,z,.44,.7,.68,m.wood);
  for(const xx of [-width*.41,width*.41])box(p,x+xx,y+.4,z+.28,.055,.75,.055,m.steel);
  for(let i=0;i<3;i++)box(p,x-width*.32,y+.2+i*.2,z+.35,.28,.022,.025,m.gold);
  if(lab){
   box(p,x+.35,y+1.03,z-.1,.48,.38,.35,m.steel);box(p,x+.35,y+1.06,z+.083,.3,.16,.018,m.screen);
   box(p,x-.2,y+.9,z-.1,.22,.06,.25,m.dark);beam(p,new THREE.Vector3(x-.2,y+.91,z-.1),new THREE.Vector3(x-.28,y+1.25,z-.2),.06,m.steel);
   box(p,x-.29,y+1.26,z-.18,.18,.07,.1,m.dark);
  }else{
   box(p,x,y+1.12,z-.13,.62,.4,.045,m.screen);box(p,x,y+.89,z-.13,.06,.15,.06,m.steel);box(p,x,y+.865,z+.14,.47,.016,.18,m.dark);
  }
  stool(p,x+.1,y,z+.85);
 }
 function pot(p:THREE.Group,x:number,y:number,z:number){
  mesh(p,new THREE.CylinderGeometry(.17,.11,.3,10),m.wall,x,y+.15,z);
  for(let i=0;i<3;i++){const leaf=mesh(p,new THREE.IcosahedronGeometry(.18,1),m.leaf,x+Math.sin(i*2)*.12,y+.43,z+Math.cos(i*2)*.1,false);leaf.scale.y=1.6;}
 }
 // Small sculptural display objects for the presentation model, with no operating specifications.
 function terrarium(p:THREE.Group,x:number,y:number,z:number,width=1.42){
  terrariumCount++;
  const display=new THREE.Group();display.position.set(x,y,z);display.scale.x=width/1.42;p.add(display);
  box(display,0,.045,0,1.42,.09,.94,m.dark);
  box(display,0,.105,0,1.33,.045,.85,sandMaterial,false);
  box(display,0,.57,0,1.42,.94,.94,terrariumGlass,false);
  for(const xx of [-.71,.71])for(const zz of [-.47,.47])box(display,xx,.55,zz,.035,1.01,.035,m.gold,false);
  for(const yy of [.08,1.02]){
   for(const zz of [-.47,.47])box(display,0,yy,zz,1.45,.035,.035,m.dark,false);
   for(const xx of [-.71,.71])box(display,xx,yy,0,.035,.035,.95,m.dark,false);
  }
  const stone=mesh(display,new THREE.IcosahedronGeometry(.19,1),m.stone,-.47,.23,-.23,false);stone.scale.set(1,.65,.8);
  for(let i=0;i<3;i++){
   const leaf=mesh(display,new THREE.ConeGeometry(.055,.27,5),m.leafLight,.49+i*.04,.27,-.23+i*.04,false);leaf.rotation.z=(i-1)*.25;
  }
  const points=[[-.54,.17,-.1],[-.4,.18,.18],[-.12,.2,.28],[.09,.23,.1],[-.11,.25,-.13],[-.3,.27,.02],[-.12,.29,.14],[.17,.31,.08],[.36,.4,.24]].map(([xx,yy,zz])=>new THREE.Vector3(xx,yy,zz));
  const curve=new THREE.CatmullRomCurve3(points);
  mesh(display,new THREE.TubeGeometry(curve,48,.065,7,false),snakeMaterial,0,0,0,false);
  for(let i=2;i<24;i++){
   const point=curve.getPoint(i/26),spot=mesh(display,new THREE.IcosahedronGeometry(.049,0),patternMaterial,point.x,point.y+.065,point.z,false);spot.scale.set(1,.4,.8);
  }
  const head=mesh(display,new THREE.SphereGeometry(.12,10,7),snakeMaterial,.36,.4,.24,false);head.scale.set(1.1,.65,1.35);head.rotation.y=-.5;
  for(const dx of [-.068,.068])mesh(display,new THREE.SphereGeometry(.021,6,4),patternMaterial,.36+dx,.44,.29,false);
 }
 function displayRow(p:THREE.Group,y:number,z:number,count:number,span:number,tiers=1){
  box(p,0,y+.25,z,span+.12,.5,1,m.wood);
  for(let tier=0;tier<tiers;tier++){
   if(tier)box(p,0,y+.51+tier*1.07,z,span+.1,.055,1,m.wood);
   for(let i=0;i<count;i++)terrarium(p,(i-(count-1)/2)*span/count,y+.52+tier*1.07,z,Math.min(1.42,span/count-.1));
  }
 }
 function interior(x:number,z:number,w:number,d:number,floors:number,angle=0,chalet=false){
  const p=group(x,z,angle,'interior');box(p,0,.28,0,w+.4,.34,d+.4,m.stone);
  const h=floors*2.7;
  box(p,0,h/2+.5,-d/2,w,h,.16,m.wall);box(p,-w/2,h/2+.5,0,.16,h,d,m.wall);
  // The front and right façades are omitted so every storey reads as a dollhouse section.
  box(p,0,h+.52,-d/2,w,.08,.18,m.gold);box(p,-w/2,h+.52,0,.18,.08,d,m.gold);
  for(let level=0;level<floors;level++){
   const y=.48+level*2.7;
   box(p,0,y,0,w,.16,d,m.floor);box(p,0,y-.02,d/2,w,.18,.08,m.gold);box(p,w/2,y-.02,0,.08,.18,d,m.gold);
   for(let zz=-d/2+.45;zz<d/2;zz+=.45)box(p,0,y+.086,zz,w-.08,.006,.012,m.stone,false);
   box(p,0,y+1.4,-d/2+.09,w-.6,1.2,.05,m.glass);
   for(let xx=-w/2+.5;xx<w/2;xx+=1.2)box(p,xx,y+1.4,-d/2+.13,.05,1.25,.04,m.dark);
   const displaySpan=chalet?5:w-(floors>1?3:1.6);
   const displayColumns=chalet?4:stage<4?3:Math.max(2,Math.floor(displaySpan/1.5));
   displayRow(p,y+.1,-d/2+.7,displayColumns,displaySpan,stage>=4?2:1);
   if(stage>=4){
    displayRow(p,y+.1,d*.17,displayColumns,displaySpan);
    desk(p,w>8?-w*.24:0,y+.1,d/2-1.05,1.6,level===0);
   }else{
    desk(p,-w*.2,y+.1,d*.22,1.6,level===0);
    if(chalet)box(p,w*.27,y+.55,d*.27,w*.24,.8,.62,m.seat);
   }
   pot(p,w/2-.45,y+.1,-d/2+.5);
   if(floors>1&&level<floors-1){
    for(let step=0;step<10;step++)box(p,w/2-.65,y+.15+step*.28,-d/2+.65+step*.22,.85,.16,.28,m.white);
    beam(p,new THREE.Vector3(w/2-.17,y+.9,-d/2+.4),new THREE.Vector3(w/2-.17,y+3.4,-d/2+2.55),.04,m.gold);
   }
  }
  if(chalet){
   const triangle=new THREE.Shape();triangle.moveTo(-w/2,3.2);triangle.lineTo(w/2,3.2);triangle.lineTo(0,5.2);triangle.closePath();
   mesh(p,new THREE.ExtrudeGeometry(triangle,{depth:.13,bevelEnabled:false}),m.wood,0,0,-d/2);
   beam(p,new THREE.Vector3(-w/2,3.2,-d/2),new THREE.Vector3(0,5.2,-d/2),.14,m.gold);beam(p,new THREE.Vector3(w/2,3.2,-d/2),new THREE.Vector3(0,5.2,-d/2),.14,m.gold);
   box(p,0,3.22,-d*.31,w-.2,.14,d*.35,m.wood);displayRow(p,3.32,-d/2+.65,4,5);
   box(p,0,.55,3.2,7,.18,1.2,m.wood);
   for(let i=0;i<3;i++)box(p,0,.12+i*.11,4.25-i*.25,2.3,.16,.6,m.stone);
  }else if(w===8&&d===3.5){
   box(p,0,.29,2.6,8.5,.17,1.5,m.wood);
   for(let i=0;i<7;i++)box(p,0,.39,2.01+i*.2,8.45,.014,.014,m.stone,false);
   for(let i=0;i<2;i++)box(p,2.6,.12+i*.065,3.6-i*.3,1.6,.12,.6,m.stone);
  }else{
   for(let i=0;i<3;i++)box(p,0,.15+i*.12,d/2+2-i*.3,4,.15,.65,m.stone);
  }
 }
 function facadeDetails(p:THREE.Group,w:number,d:number,h:number){
  for(const side of [-1,1]){
   mesh(p,new THREE.CylinderGeometry(.045,.045,h-.2,8),m.gold,side*(w/2+.08),h/2+.45,-d/2+.18);
   box(p,side*(w/2-.22),1.9,d/2+.13,.1,.3,.09,m.cream);
   box(p,side*(w/2-.22),2.08,d/2+.13,.2,.045,.15,m.dark);
  }
  for(let xx=-w/2+.3;xx<w/2;xx+=.55)box(p,xx,.37,d/2+.05,.015,.23,.04,m.wood,false);
  box(p,.22,1.58,d/2+.2,.035,.3,.05,m.gold);
  box(p,0,2.3,d/2+.16,w-.5,.035,.04,m.dark);
 }
 function module(x:number,z:number,angle=0){
  const p=group(x,z,angle,'shell');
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
  solar(p,-.2,3.24,0,5,3);motif(p,3.1,2.72,1.86,2);facadeDetails(p,8,3.5,2.6);
  interior(x,z,8,3.5,1,angle);
 }
 function chalet(x:number,z:number,angle=0){
  const p=group(x,z,angle,'shell');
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
  motif(p,0,3.02,3.5,5);facadeDetails(p,6,5.3,2.8);
  for(const side of [-1,1])box(p,side*3.28,3.2,0,.1,.1,6.1,m.gold);
  interior(x,z,6,5.3,1,angle,true);
 }
 function laboratory(x:number,z:number,w=10,d=5.5,floors=2,angle=0){
  const p=group(x,z,angle,'shell'),h=floors*2.7;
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
  motif(p,0,3.4,d/2+.15,5);facadeDetails(p,w,d,h);
  for(const side of [-1,1]){
   box(p,0,h+.88,side*(d/2+.16),w+.25,.05,.055,m.gold);
   for(let xx=-w/2;xx<=w/2;xx+=1.3)box(p,xx,h+.73,side*(d/2+.16),.045,.35,.045,m.gold);
  }
  interior(x,z,w,d,floors,angle);
 }
 function link(x:number,z:number,w:number,d:number){
  const p=group(x,z,0,'shell');box(p,0,1.4,0,w,2.4,d,m.glass);box(p,0,2.65,0,w+.18,.15,d+.18,m.dark);
  for(let i=0;i<=Math.floor(w);i++)for(const zz of [-d/2,d/2])box(p,-w/2+i*w/Math.floor(w),1.4,zz,.06,2.4,.06,m.gold);
  const inside=group(x,z,0,'interior');box(inside,0,.42,0,w,.16,d,m.floor);box(inside,0,1.4,-d/2,w,2.4,.08,m.glass);
  for(let i=0;i<=Math.floor(w);i++)box(inside,-w/2+i*w/Math.floor(w),1.4,-d/2,.06,2.4,.06,m.gold);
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
  const atrium=group(0,-3,0,'shell');box(atrium,0,4.55,0,6,8.5,3.4,m.glass);box(atrium,0,8.9,0,6.4,.2,3.8,m.gold);
  for(let i=-3;i<=3;i++)box(atrium,i,4.55,1.75,.08,8.5,.12,m.gold);
  for(let i=0;i<4;i++)box(atrium,0,.5+i*2.7,1.8,6,.12,.12,m.dark);
  motif(atrium,0,8.3,1.85,9);
  const lobby=group(0,-3,0,'interior');box(lobby,0,.45,0,6,.18,3.4,m.floor);box(lobby,0,4.55,-1.7,6,8.5,.1,m.glass);
  for(let i=-3;i<=3;i++)box(lobby,i,4.55,-1.64,.08,8.5,.12,m.gold);
  box(lobby,-1.2,1.05,-.5,2.2,1,.65,m.wood);box(lobby,-1.2,1.58,-.5,2.3,.08,.72,m.white);
  for(const xx of [-2.4,2.4])pot(lobby,xx,.55,.7);
  for(let level=1;level<3;level++){box(lobby,0,.5+level*2.7,-1.05,6,.16,1.25,m.floor);box(lobby,0,1.3+level*2.7,-.43,6,.06,.055,m.gold);}
  courtyard(4);path(0,9,26,2);path(0,5,4,15);
  for(let i=0;i<4;i++)box(root,0,.14+i*.09,-.4-i*.28,7,.15,.8,m.stone);
  for(const [x,z] of [[-14,-9],[14,-9],[-14,8],[14,8],[-8,11],[8,11]])tree(x,z,1.8);
  for(const x of [-7,7])bench(x,8);
 }
 root.updateMatrixWorld(true);
 const batches=new Map<string,{material:THREE.Material;outline:boolean;layer:Layer;geometries:THREE.BufferGeometry[]}>();
 root.traverse(item=>{
  if(!(item instanceof THREE.Mesh))return;
  let ancestor:THREE.Object3D|null=item,layer:Layer='site';
  while(ancestor){if(ancestor.userData.layer){layer=ancestor.userData.layer;break;}ancestor=ancestor.parent;}
  const mat=item.material as THREE.Material,key=`${mat.uuid}-${item.userData.outline}-${layer}`;
  if(!batches.has(key))batches.set(key,{material:mat,outline:item.userData.outline,layer,geometries:[]});
  const geometry=item.geometry.index?item.geometry.toNonIndexed():item.geometry.clone();
  batches.get(key)!.geometries.push(geometry.applyMatrix4(item.matrixWorld));item.geometry.dispose();
 });
 const model=new THREE.Group();
 const edgesMaterial=new THREE.LineBasicMaterial({color:'#42574b',transparent:true,opacity:.22});
 const sketchMaterial=new THREE.MeshStandardMaterial({color:'#eee9dd',roughness:.95});
 for(const batch of batches.values()){
  const geometry=mergeGeometries(batch.geometries);batch.geometries.forEach(g=>g.dispose());
  if(!geometry)continue;
  const item=new THREE.Mesh(geometry,batch.material);item.castShadow=batch.material!==terrariumGlass;item.receiveShadow=batch.material!==terrariumGlass;item.renderOrder=batch.material===terrariumGlass?2:0;item.userData.originalMaterial=batch.material;item.userData.layer=batch.layer;item.visible=batch.layer!=='interior';model.add(item);
  if(batch.outline){const lines=new THREE.LineSegments(new THREE.EdgesGeometry(geometry,25),edgesMaterial);lines.userData.layer=batch.layer;lines.visible=batch.layer!=='interior';model.add(lines);}
 }
 const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
 const scale=18/Math.max(size.x,size.z);model.scale.setScalar(scale);model.position.set(-center.x*scale,0,-center.z*scale);
 return {model,terrariumCount,setCutaway(cutaway:boolean){
  for(const item of model.children)item.visible=item.userData.layer==='site'||item.userData.layer===(cutaway?'interior':'shell');
 },setSketch(sketch:boolean){
  model.traverse(item=>{if(item instanceof THREE.Mesh){const original=item.userData.originalMaterial;item.material=sketch&&original!==terrariumGlass&&original!==snakeMaterial&&original!==patternMaterial?sketchMaterial:original;}});
  edgesMaterial.opacity=sketch?.65:.22;
 },dispose(){
  model.traverse(item=>{if(item instanceof THREE.Mesh||item instanceof THREE.LineSegments)item.geometry.dispose();});
  Object.values(m).forEach(mat=>mat.dispose());terrariumGlass.dispose();snakeMaterial.dispose();patternMaterial.dispose();sandMaterial.dispose();edgesMaterial.dispose();sketchMaterial.dispose();
 }};
}
