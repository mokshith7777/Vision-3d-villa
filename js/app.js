import * as THREE_NS from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
(() => {
'use strict';
const THREE = THREE_NS;
if (!THREE) { document.getElementById('loading').innerHTML='<strong>3D ENGINE UNAVAILABLE</strong><span>Please reload with an internet connection.</span>'; return; }
const $=id=>document.getElementById(id), scene=new THREE.Scene();
scene.background=new THREE.Color(0x9eaa9a); scene.fog=new THREE.Fog(0x9eaa9a,48,125);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,300);
camera.position.set(24,17,27);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05; $('stage').appendChild(renderer.domElement);
const hemi=new THREE.HemisphereLight(0xdce7df,0x59614d,1.6);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe1b4,3.2);sun.position.set(-24,35,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-35;sun.shadow.camera.right=35;sun.shadow.camera.top=35;sun.shadow.camera.bottom=-35;scene.add(sun);
const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const materials={wall:mat(0xe2ded2),white:mat(0xf0eee5),stone:mat(0x827f72),wood:mat(0x76543a),dark:mat(0x252d28),glass:new THREE.MeshPhysicalMaterial({color:0x9db8b4,roughness:.12,metalness:.15,transparent:true,opacity:.34}),grass:mat(0x465c42),concrete:mat(0xb2afa2),water:new THREE.MeshPhysicalMaterial({color:0x4c9e9c,roughness:.13,metalness:.18,transparent:true,opacity:.84}),leaf:mat(0x344d36),gold:mat(0xb89b6e,.3,.65)};
function proceduralTexture(base,speckle,repeatX=3,repeatY=3){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,256,256);
 for(let i=0;i<5200;i++){ctx.globalAlpha=.05+Math.random()*.13;ctx.fillStyle=speckle;const x=Math.random()*256,y=Math.random()*256,size=.4+Math.random()*2.4;ctx.fillRect(x,y,size,size);}ctx.globalAlpha=1;
 const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(repeatX,repeatY);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}
materials.wall.map=proceduralTexture('#ded9cb','#fff9eb',2,2);materials.wall.roughness=.92;
materials.stone.map=proceduralTexture('#817d72','#c9c2b3',3,3);materials.stone.roughness=.9;
materials.wood.map=proceduralTexture('#76543a','#d0a06c',2,3);materials.wood.roughness=.72;
materials.concrete.map=proceduralTexture('#aaa79b','#e4e0d3',4,4);materials.concrete.roughness=.95;
materials.grass.map=proceduralTexture('#465c42','#8da36b',10,10);materials.grass.roughness=1;
const world=new THREE.Group();scene.add(world);const measurementGroup=new THREE.Group();scene.add(measurementGroup);let measureMode=false,measurePoints=[];const floors=[new THREE.Group(),new THREE.Group(),new THREE.Group()];floors.forEach(g=>world.add(g));const exterior=new THREE.Group();world.add(exterior);
function box(parent,x,y,z,w,h,d,m,opts={}){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y+h/2,z);mesh.castShadow=opts.shadow!==false;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function cylinder(parent,x,y,z,r1,r2,h,m,segments=10){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),m);o.position.set(x,y+h/2,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function sphere(parent,x,y,z,r,m){const o=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
function floorSlab(parent,y,w=22,d=18){box(parent,0,y,0,w,.35,d,materials.concrete)}
const wallSegments=[];
function wallRun(parent,axis,fixed,start,end,openings,y){
 const H=3.05,th=.2;let cursor=start;
 const sorted=[...openings].sort((a,b)=>a[0]-b[0]);
 const add=(a,b)=>{if(b-a<.05)return;if(axis==='x')box(parent,fixed,y,(a+b)/2,th,H,b-a,materials.wall);else box(parent,(a+b)/2,y,fixed,b-a,H,th,materials.wall);wallSegments.push({axis,fixed,a,b});};
 for(const [center,width] of sorted){const a=center-width/2,b=center+width/2;add(cursor,a);cursor=b;}add(cursor,end);
}
function roomWalls(parent,y,layout){
 // Shared corridor and door openings are modelled as real gaps, not solid room boxes.
 wallRun(parent,'x',-11,-9,9,[],y);wallRun(parent,'x',11,-9,9,[],y);
 wallRun(parent,'z',-9,-11,11,[],y);wallRun(parent,'z',9,-11,11,[[0,2.0]],y);
 wallRun(parent,'x',0,-9,9,[[-4,1.35],[5,1.35]],y);
 wallRun(parent,'z',0,-11,11,[[-5,1.35],[5,1.35]],y);
 // Doorway threshold strips and glazed outer openings make the circulation legible.
 for(const z of [-4,5]){box(parent,0,y+.01,z,1.3,.035,.16,materials.gold,{shadow:false});}
 for(const x of [-5,5]){box(parent,x,y+.01,0,.16,.035,1.3,materials.gold,{shadow:false});}
}
function window(parent,x,y,z,w,h,depth=.1){const g=new THREE.Group();parent.add(g);g.position.set(x,y,z);const pane=new THREE.Mesh(new THREE.BoxGeometry(w,h,depth),materials.glass);g.add(pane);box(g,-w/2,y*0,0,.07,h,.12,materials.dark);box(g,w/2-.07,0,0,.07,h,.12,materials.dark);box(g,0,h/2-.04,0,w,.07,.12,materials.dark);box(g,0,-h/2+.04,0,w,.07,.12,materials.dark);}
function sofa(parent,x,y,z,rot=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;parent.add(g);box(g,0,0,0,3,.42,1.05,materials.dark);box(g,0,.43,-.43,3,.75,.2,materials.dark);for(let i=-1;i<=1;i++)box(g,i*.93,.48,.02,.86,.2,.78,materials.white);box(g,-1.48,.35,0,.16,.55,1.05,materials.wood);box(g,1.48,.35,0,.16,.55,1.05,materials.wood);}
function bed(parent,x,y,z){box(parent,x,y,z,2.4,.35,2.7,materials.wood);box(parent,x,y+.35,z,2.28,.18,2.55,materials.white);box(parent,x,y+.53,z-1.05,2.25,.25,.55,materials.white);box(parent,x,y+.5,z+1.1,2.4,.8,.12,materials.wood);}
function dining(parent,x,y,z){box(parent,x,y+.75,z,2.5,.12,1.2,materials.wood);for(let dx of [-1,1])for(let dz of [-.4,.4])box(parent,x+dx,y,z+dz,.12,.75,.12,materials.dark);for(let i=-1;i<=1;i++){box(parent,x+i*.8,y,z-1,.08,.85,.08,materials.wood);box(parent,x+i*.8,y+.75,z-1,.7,.1,.7,materials.wood);}}
function tree(parent,x,z,s=1){cylinder(parent,x,0,z,.18*s,.28*s,2.8*s,materials.wood,8);const crown=new THREE.Group();parent.add(crown);crown.position.set(x,2.6*s,z);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const leaf=sphere(crown,Math.cos(a)*.65*s,(i%2)*.25*s,Math.sin(a)*.65*s,.85*s,materials.leaf);leaf.scale.set(.75,1.25,.75);}sphere(crown,0,.5*s,0,.9*s,materials.leaf);}
function buildGround(){const g=floors[0];floorSlab(g,0);roomWalls(g,.35,[[-5,-4,10,7],[5,-4,10,7],[-5,5,10,7],[5,5,10,7]]);box(g,0,.35,-.45,1.2,3,.18,materials.wall);box(g,-.2,.35,0,.18,3,1,materials.wall);box(g,5,.35,0,.18,3,2.1,materials.wall);box(g,-5,.35,0,.18,3,2.1,materials.wall);
sofa(g,-5,.5,-4);box(g,-5,.48,-1.7,2,.12,1,materials.wood);dining(g,5,.5,-4);box(g,5,.5,5,2,.12,1.2,materials.wood);bed(g,-5,.5,5);box(g,5,.5,5,2,.2,1,materials.dark);
for(let x of [-9,-6,0,6,9]){box(g,x,.6,-7,.08,1.8,.08,materials.wood);box(g,x,.6,7,.08,1.8,.08,materials.wood);}
box(g,0,.2,-9,5,.2,.2,materials.gold);box(g,0,.2,9,5,.2,.2,materials.gold);
}
function buildFirst(){const g=floors[1];g.position.y=3.5;floorSlab(g,0);roomWalls(g,.35,[[-5,-4,10,7],[5,-4,10,7],[-5,5,10,7],[5,5,10,7]]);box(g,0,.35,-.45,1.2,3,.18,materials.wall);sofa(g,-5,.5,-4);bed(g,5,.5,-4);bed(g,-5,.5,5);box(g,5,.5,5,2,.18,1.2,materials.wood);for(let x of [-8,-2,2,8])box(g,x,.35,0,.08,2.8,.08,materials.wood);}
function buildTerrace(){const g=floors[2];g.position.y=7;floorSlab(g,0);for(let x of [-10,0,10]){box(g,x,.35,-8, .2,1.1,.2,materials.stone);box(g,x,.35,8,.2,1.1,.2,materials.stone);}for(let z of [-8,8])box(g,0,1.15,z,20,.12,.18,materials.stone);for(let x of [-10,10])box(g,x,1.15,0,.18,.12,16,materials.stone);sofa(g,-5,.5,-3);box(g,3,.5,0,3,.15,1.5,materials.wood);}
function buildExterior(){box(exterior,0,-.15,0,100,.25,100,materials.grass,{shadow:false});box(exterior,0,.02,17,18,.15,7,materials.concrete);box(exterior,0,.08,25,8,.18,5,materials.stone);const pool=new THREE.Mesh(new THREE.PlaneGeometry(7.55,4.55),materials.water);pool.rotation.x=-Math.PI/2;pool.position.set(0,.19,25);pool.receiveShadow=true;exterior.add(pool);for(let x of [-3.5,3.5])for(let z of [23,27])cylinder(exterior,x,.15,z,.08,.08,.2,materials.gold);for(let x of [-22,-17,17,22])for(let z of [-20,-8,9,20])tree(exterior,x,z,.85+Math.random()*.35);
box(exterior,0,.15,-16,9,.3,3,materials.concrete);for(let x of [-12,12]){box(exterior,x,.2,0,2,.4,30,materials.concrete);tree(exterior,x*1.35,-10,1.2);}
box(exterior,0,.05,0,22,.12,18,materials.grass,{shadow:false});}
buildExterior();buildGround();buildFirst();buildTerrace();
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let target=new THREE.Vector3(0,3,0),orbit=true,activeFloor='all',drag=false,lastX=0,lastY=0,theta=.7,phi=1.12,radius=34,walkPos=new THREE.Vector3(0,1.7,20),yaw=0,keys={},cutaway=false;const activePointers=new Map();let pinchStartDistance=0,pinchStartFov=78;
const rooms=[{name:'Grand living',level:'GROUND',area:'10 × 7 m · concept',desc:'Open-plan living room with a direct relationship to the garden.',pos:[-5,1.5,-4],floor:0},{name:'Dining & kitchen',level:'GROUND',area:'10 × 7 m · concept',desc:'A connected family dining space with an open kitchen zone.',pos:[5,1.5,-4],floor:0},{name:'Primary suite',level:'GROUND',area:'10 × 7 m · concept',desc:'Private bedroom suite with a calm garden-facing outlook.',pos:[-5,1.5,5],floor:0},{name:'Family lounge',level:'GROUND',area:'10 × 7 m · concept',desc:'Flexible family room with generous daylight.',pos:[5,1.5,5],floor:0},{name:'Upper lounge',level:'FIRST',area:'10 × 7 m · concept',desc:'Private upstairs lounge overlooking the landscape.',pos:[-5,5,-4],floor:1},{name:'Bedroom suite',level:'FIRST',area:'10 × 7 m · concept',desc:'A quiet bedroom with built-in storage and daylight.',pos:[5,5,-4],floor:1},{name:'Bedroom 02',level:'FIRST',area:'10 × 7 m · concept',desc:'Secondary bedroom with garden views.',pos:[-5,5,5],floor:1},{name:'Terrace lounge',level:'TERRACE',area:'10 × 7 m · concept zone',desc:'An open-air rooftop retreat for evening gatherings.',pos:[-5,9,-3],floor:2}];
let selectedRoomIndex=0,panoramaSavedState=null,panoramaRoomIndex=-1,aerialMode=false,panoramaYaw=0,panoramaPitch=0,movedPointer=false;const floorplanSVGs=new Map();
const floorNames=['GROUND FLOOR','FIRST FLOOR','ROOFTOP TERRACE'];
$('plan-file').onchange=async e=>{
 const file=e.target.files&&e.target.files[0];if(!file)return;
 try{
  const raw=await file.text(),doc=new DOMParser().parseFromString(raw,'image/svg+xml');
  if(doc.querySelector('parsererror')||doc.documentElement.nodeName.toLowerCase()!=='svg')throw new Error('Invalid SVG document');
  const root=doc.documentElement;
  root.querySelectorAll('script,style,foreignObject,iframe,object,embed,link').forEach(n=>n.remove());
  [root,...root.querySelectorAll('*')].forEach(node=>Array.from(node.attributes).forEach(attr=>{
   const name=attr.name.toLowerCase(),value=attr.value.trim();
   if(name.startsWith('on')||name==='style'||((name==='href'||name==='xlink:href')&&!value.startsWith('#')))node.removeAttribute(attr.name);
  }));
  root.setAttribute('class','floorplan-svg uploaded-floorplan');
  root.removeAttribute('width');root.removeAttribute('height');
  if(!root.getAttribute('viewBox'))root.setAttribute('viewBox','0 0 1000 700');
  root.setAttribute('preserveAspectRatio','xMidYMid meet');
  root.querySelectorAll('[id]').forEach(node=>{
   const id=node.id.toLowerCase().replace(/[^a-z0-9]/g,'');
   const idx=rooms.findIndex(r=>id.includes(r.name.toLowerCase().replace(/[^a-z0-9]/g,'')));
   if(idx>=0){node.setAttribute('data-room',String(idx));node.setAttribute('tabindex','0');}
  });
  const floor=activeFloor==='all'?0:activeFloor;
  floorplanSVGs.set(floor,new XMLSerializer().serializeToString(root));renderPlan(floor);
  toast('Architectural SVG loaded · room IDs are clickable when matched');
 }catch(err){toast('SVG import failed: '+err.message);}
};
function renderPlan(f){
 const selected=rooms.filter(r=>r.floor===f),el=$('plan-content');
 if(floorplanSVGs.has(f)){el.innerHTML=floorplanSVGs.get(f);el.querySelectorAll('[data-room]').forEach(node=>node.addEventListener('click',()=>focusRoom(rooms[Number(node.dataset.room)])));return;}
 const layouts={0:[[-5,-4],[5,-4],[-5,5],[5,5]],1:[[-5,-4],[5,-4],[-5,5],[5,5]],2:[[-5,-3]]};
 const coords=layouts[f]||layouts[0],rects=selected.map((r,i)=>{const [x,z]=coords[i],px=220+x*8,pz=170+z*8;return '<g class="svg-room '+(rooms[selectedRoomIndex]===r?'is-active':'')+'" data-room="'+rooms.indexOf(r)+'"><rect x="'+(px-38)+'" y="'+(pz-27)+'" width="76" height="54" rx="2"/><text x="'+px+'" y="'+(pz-4)+'">'+r.name.replace(' & ',' / ')+'</text><text class="svg-dim" x="'+px+'" y="'+(pz+12)+'">10 × 7 m*</text></g>';}).join('');
 el.innerHTML='<svg class="floorplan-svg" viewBox="0 0 440 340" role="img" aria-label="Interactive conceptual floor plan"><rect class="plan-boundary" x="128" y="35" width="184" height="270"/><path class="plan-corridor" d="M220 35V305 M128 170H312"/>'+rects+'<text class="plan-scale" x="220" y="326" text-anchor="middle">SCHEMATIC MODEL · *CONCEPT UNITS, NOT SURVEY DIMENSIONS</text></svg>';
 el.querySelectorAll('[data-room]').forEach(node=>node.addEventListener('click',()=>focusRoom(rooms[Number(node.dataset.room)])));
}
function focusRoom(r){
 selectedRoomIndex=rooms.indexOf(r);activeFloor=r.floor;floors.forEach((g,i)=>g.visible=i===r.floor);document.querySelectorAll('.floor').forEach(b=>b.classList.toggle('active',b.dataset.floor===String(r.floor)));document.querySelectorAll('[data-plan]').forEach(b=>b.classList.toggle('selected',Number(b.dataset.plan)===r.floor));
 const modelCenter=modelRoomCenters.get(selectedRoomIndex);if(modelCenter)target.copy(modelCenter);else if(!modelCenter)target.set(...r.pos);if(importedModel&&modelFloorNodes.some(a=>a.length))modelFloorNodes.forEach((nodes,i)=>nodes.forEach(n=>n.visible=i===r.floor));$('view-title').textContent=r.name;$('view-subtitle').textContent=r.level+' · '+r.area;$('location-label').textContent=r.level+' / '+r.name.toUpperCase();
 $('room-name').textContent=r.name;$('room-description').textContent=r.desc;$('room-size').textContent=r.area;$('room-level').textContent=r.level;$('room-card').classList.remove('hidden');$('plan-panel').classList.remove('open');
 if(!orbit){const c=modelCenter||new THREE.Vector3(r.pos[0],1.7+r.floor*3.5,r.pos[2]);walkPos.set(c.x,c.y,c.z+1.8);}
 if(designRoom)designRoom.value=String(selectedRoomIndex);
 renderPlan(r.floor);
}
function setFloor(v){activeFloor=v==='all'?'all':Number(v);floors.forEach((g,i)=>g.visible=activeFloor==='all'||i<=activeFloor);if(!orbit&&v!=='all'){const destination=rooms.findIndex(r=>r.floor===Number(v));if(destination>=0){selectedRoomIndex=destination;walkPos.set(0,1.7+Number(v)*3.5,0);if(designRoom)designRoom.value=String(destination);}}if(importedModel){const hasNamedFloors=modelFloorNodes.some(a=>a.length);importedModel.visible=true;if(hasNamedFloors)modelFloorNodes.forEach((nodes,i)=>nodes.forEach(n=>n.visible=activeFloor==='all'||i<=activeFloor));}$('view-title').textContent=v==='all'?'The Residence':floorNames[Number(v)];$('view-subtitle').textContent=v==='all'?'Exterior · Garden approach':'Architectural level selected';document.querySelectorAll('.floor').forEach(b=>b.classList.toggle('active',b.dataset.floor===String(v)));if(v!=='all'){target.set(0,Number(v)*3.5+1,0);radius=26;}else{target.set(0,3,0);radius=34;}document.querySelectorAll('[data-plan]').forEach(b=>b.classList.toggle('selected',Number(b.dataset.plan)===(v==='all'?0:Number(v))));renderPlan(v==='all'?0:Number(v));}
function updateCamera(){if(orbit){const p=phi;camera.position.set(target.x+radius*Math.sin(p)*Math.sin(theta),target.y+radius*Math.cos(p),target.z+radius*Math.sin(p)*Math.cos(theta));camera.lookAt(target);}else{camera.position.copy(walkPos);camera.rotation.order='YXZ';camera.rotation.y=yaw;}}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),1900);}
renderer.domElement.addEventListener('pointerdown',e=>{activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(activePointers.size===2){const pts=[...activePointers.values()];pinchStartDistance=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);pinchStartFov=camera.fov;}drag=true;movedPointer=false;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener('pointermove',e=>{if(!activePointers.has(e.pointerId))return;activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(panoramaActive&&activePointers.size>=2){const pts=[...activePointers.values()],distance=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);if(pinchStartDistance>0){camera.fov=THREE.MathUtils.clamp(pinchStartFov*pinchStartDistance/Math.max(1,distance),45,105);camera.updateProjectionMatrix();}movedPointer=true;return;}if(!drag)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>3)movedPointer=true;lastX=e.clientX;lastY=e.clientY;if(panoramaActive){panoramaYaw-=dx*.004;panoramaPitch=THREE.MathUtils.clamp(panoramaPitch-dy*.004,-1.35,1.35);camera.rotation.order='YXZ';camera.rotation.y=panoramaYaw;camera.rotation.x=panoramaPitch;}else if(orbit){theta-=dx*.005;phi=Math.max(.18,Math.min(1.48,phi+dy*.004));}else{yaw-=dx*.004;camera.rotation.x=Math.max(-1.2,Math.min(1.2,camera.rotation.x-dy*.004));}});
function endPointer(e){activePointers.delete(e.pointerId);drag=activePointers.size>0;if(activePointers.size===1){const p=[...activePointers.values()][0];lastX=p.x;lastY=p.y;}else if(activePointers.size===0)pinchStartDistance=0;}
renderer.domElement.addEventListener('pointerup',endPointer);renderer.domElement.addEventListener('pointercancel',endPointer);renderer.domElement.addEventListener('wheel',e=>{if(panoramaActive){camera.fov=THREE.MathUtils.clamp(camera.fov+e.deltaY*.035,48,100);camera.updateProjectionMatrix();}else radius=Math.max(9,Math.min(65,radius+e.deltaY*.025));},{passive:true});
function addMeasureLabel(position,distance){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=72;const ctx=canvas.getContext('2d');
 ctx.fillStyle='rgba(15,22,17,.88)';ctx.fillRect(0,0,256,72);ctx.strokeStyle='#d9bd91';ctx.lineWidth=2;ctx.strokeRect(2,2,252,68);
 ctx.fillStyle='#f2e5cd';ctx.font='bold 30px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(distance.toFixed(2)+' m',128,36);
 const texture=new THREE.CanvasTexture(canvas),sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));
 sprite.position.copy(position);sprite.scale.set(2.5,.7,1);measurementGroup.add(sprite);
}
function handleMeasurePoint(point){
 const marker=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),new THREE.MeshBasicMaterial({color:0xf2c98e}));marker.position.copy(point);measurementGroup.add(marker);measurePoints.push(point.clone());
 if(measurePoints.length===2){const [a,b]=measurePoints,d=a.distanceTo(b),line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),new THREE.LineBasicMaterial({color:0xf2c98e,depthTest:false}));measurementGroup.add(line);addMeasureLabel(a.clone().add(b).multiplyScalar(.5).add(new THREE.Vector3(0,.22,0)),d);toast('Measured distance: '+d.toFixed(2)+' m');measurePoints=[];}
 else toast('First point set · select the second point');
}
renderer.domElement.addEventListener('click',e=>{if(movedPointer){movedPointer=false;return;}const rect=renderer.domElement.getBoundingClientRect();pointer.x=(e.clientX-rect.left)/rect.width*2-1;pointer.y=-(e.clientY-rect.top)/rect.height*2+1;raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(world.children,true)[0];if(measureMode){if(hit)handleMeasurePoint(hit.point);else toast('Select a visible surface in the 3D model');return;}if(hit){let node=hit.object;while(node&&!Number.isInteger(node.userData.roomIndex))node=node.parent;if(node&&Number.isInteger(node.userData.roomIndex)){focusRoom(rooms[node.userData.roomIndex]);return;}let p=hit.point;const r=rooms.reduce((a,b)=>new THREE.Vector3(...a.pos).distanceTo(p)<new THREE.Vector3(...b.pos).distanceTo(p)?a:b);if(new THREE.Vector3(...r.pos).distanceTo(p)<10)focusRoom(r);}});
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key==='Escape'){document.querySelectorAll('.side-panel').forEach(p=>p.classList.remove('open'));}});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function setWalk(v){orbit=!v;aerialMode=false;document.querySelectorAll('[data-camera]').forEach(b=>b.classList.toggle('active',b.dataset.camera===(v?'walk':(aerialMode?'aerial':'orbit'))));$('location-label').textContent=v?'FIRST-PERSON EXPLORATION':'PROPERTY OVERVIEW';toast(v?'Walk mode · WASD to move':'Orbit mode · Drag to rotate');}
function setAerial(){orbit=true;aerialMode=true;target.set(0,2,0);theta=0;phi=.08;radius=52;camera.position.set(0,58,0.01);camera.lookAt(0,0,0);document.querySelectorAll('[data-camera]').forEach(b=>b.classList.toggle('active',b.dataset.camera==='aerial'));$('location-label').textContent='AERIAL PROPERTY OVERVIEW';$('view-title').textContent='The Residence';$('view-subtitle').textContent='Aerial site overview · Select a floor or room';}
document.querySelectorAll('[data-camera]').forEach(b=>b.onclick=()=>b.dataset.camera==='aerial'?setAerial():setWalk(b.dataset.camera==='walk'));
document.querySelectorAll('.floor').forEach(b=>b.onclick=()=>setFloor(b.dataset.floor));
$('home-camera').onclick=()=>{setWalk(false);setFloor('all');theta=.7;phi=1.12;radius=34;};
$('enter-world').onclick=()=>{setWalk(true);walkPos.set(0,1.7,20);$('view-title').textContent='Garden approach';$('view-subtitle').textContent='First-person · Exterior';};
$('map-toggle').onclick=()=>$('plan-panel').classList.toggle('open');$('settings-toggle').onclick=()=>$('settings-panel').classList.toggle('open');
$('measure-toggle').onclick=()=>{measureMode=!measureMode;measurePoints=[];renderer.domElement.style.cursor=measureMode?'crosshair':'default';$('measure-toggle').classList.toggle('active',measureMode);toast(measureMode?'Measure mode · tap two points':'Measure mode off');};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=() =>$(b.dataset.close).classList.remove('open'));
document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>setFloor(b.dataset.plan));
$('room-close').onclick=()=>$('room-card').classList.add('hidden');
function stepRoom(direction){const floorRooms=rooms.filter(r=>r.floor===rooms[selectedRoomIndex].floor),idx=floorRooms.indexOf(rooms[selectedRoomIndex]),next=floorRooms[(idx+direction+floorRooms.length)%floorRooms.length];focusRoom(next);if(!orbit)toast('Door navigation · '+next.name);}
$('previous-room').onclick=()=>stepRoom(-1);$('next-room').onclick=()=>stepRoom(1);
function createDemoPanorama(index){
 const room=rooms[index],canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;
 const ctx=canvas.getContext('2d');
 const ceiling=ctx.createLinearGradient(0,0,0,360);ceiling.addColorStop(0,'#b9b4a8');ceiling.addColorStop(1,'#e0d8c8');ctx.fillStyle=ceiling;ctx.fillRect(0,0,2048,360);
 const wall=ctx.createLinearGradient(0,350,0,730);wall.addColorStop(0,'#d9d1c1');wall.addColorStop(.55,'#c8bdab');wall.addColorStop(1,'#a99d89');ctx.fillStyle=wall;ctx.fillRect(0,350,2048,380);
 const floor=ctx.createLinearGradient(0,720,0,1024);floor.addColorStop(0,'#80654b');floor.addColorStop(1,'#382f28');ctx.fillStyle=floor;ctx.fillRect(0,720,2048,304);
 for(let x=0;x<2048;x+=256){ctx.fillStyle='rgba(75,60,45,.13)';ctx.fillRect(x,360,3,360);ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(x+8,0,2,1024);}
 for(let x of [230,790,1258,1818]){ctx.fillStyle='#574c3e';ctx.fillRect(x-9,420,300,255);ctx.fillStyle='#9ab2b0';ctx.fillRect(x,432,282,225);ctx.fillStyle='rgba(240,226,194,.45)';ctx.fillRect(x+132,432,5,225);ctx.fillRect(x,540,282,5);}
 ctx.fillStyle='#6d5946';ctx.fillRect(610,640,830,105);ctx.fillStyle='#4b4037';ctx.fillRect(650,565,750,110);ctx.fillStyle='#8b7862';ctx.fillRect(680,580,690,52);
 ctx.fillStyle='#c8b99e';ctx.fillRect(830,590,150,54);ctx.fillRect(1060,590,150,54);
 ctx.fillStyle='rgba(30,27,23,.35)';ctx.fillRect(770,745,520,18);
 ctx.fillStyle='rgba(255,255,255,.88)';ctx.font='28px sans-serif';ctx.textAlign='center';ctx.fillText(room.name.toUpperCase()+' · 360° PREVIEW',1024,970);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=renderer.capabilities.getMaxAnisotropy();texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(45,96,64),new THREE.MeshBasicMaterial({map:texture,side:THREE.BackSide}));
 return {mesh,url:null,source:'Built-in illustrative 360° preview',width:canvas.width,height:canvas.height,isDemo:true};
}
function openSelectedPanorama(){
 let entry=panoramaLibrary.get(selectedRoomIndex);
 if(!entry){entry=createDemoPanorama(selectedRoomIndex);panoramaLibrary.set(selectedRoomIndex,entry);toast('Illustrative 360° preview · upload a real room panorama in Design Studio');}
 if(panoramaActive)setPanoramaMode(false);
 panoramaMesh=entry.mesh;panoramaUrl=entry.url;panoramaRoomIndex=selectedRoomIndex;
 if(!panoramaMesh.parent)scene.add(panoramaMesh);
 setPanoramaMode(true);
}
$('open-room-panorama').onclick=openSelectedPanorama;
$('fullscreen').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
function setTime(t){const daylight=Math.max(0,Math.sin((t-6)/15*Math.PI));sun.intensity=.18+daylight*3.1;hemi.intensity=.35+daylight*1.3;sun.position.set(-25+((t-12)*2),12+daylight*26,18);scene.background=new THREE.Color().setHSL(.58,.22,.12+daylight*.43);scene.fog.color.copy(scene.background);$('time-output').textContent=String(Math.floor(t)).padStart(2,'0')+':'+(t%1?'30':'00');}
$('time-slider').oninput=e=>setTime(Number(e.target.value));document.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>{$('time-slider').value=b.dataset.time;setTime(Number(b.dataset.time));});
$('quality').onchange=e=>{const q=e.target.value;renderer.setPixelRatio(Math.min(devicePixelRatio,q==='high'?2:q==='low'?1:1.5));sun.shadow.mapSize.setScalar(q==='high'?2048:q==='low'?512:1024);sun.shadow.map?.dispose();sun.shadow.map=null;toast('Display quality: '+q.toUpperCase());};
$('cutaway-toggle').onchange=e=>{cutaway=e.target.checked;floors[1].visible=!cutaway&&(activeFloor==='all'||activeFloor>=1);floors[2].visible=!cutaway&&(activeFloor==='all'||activeFloor>=2);toast(cutaway?'Architectural cutaway enabled':'Full building restored');};
$('labels-toggle').onchange=e=>toast(e.target.checked?'Room labels enabled':'Room labels hidden');

let panoramaMesh=null,panoramaActive=false,panoramaUrl=null,worldVisibility=true;const panoramaLibrary=new Map();
const designRoom=$('design-room'),placedObjects=[];
let importedModel=null;const modelRoomCenters=new Map(),modelFloorNodes=[[],[],[]];
$('model-file').onchange=async e=>{
 const file=e.target.files&&e.target.files[0];if(!file)return;
 if(!/\.(glb|gltf)$/i.test(file.name)){toast('Choose a .glb or .gltf model');return;}
 $('model-status').textContent='Loading '+file.name+'…';
 try{
  const loader=new GLTFLoader(),buffer=await file.arrayBuffer();
  loader.parse(buffer,'',gltf=>{
   if(importedModel){world.remove(importedModel);importedModel.traverse(o=>{if(o.isMesh)o.geometry.dispose();});}
   importedModel=gltf.scene;modelRoomCenters.clear();modelFloorNodes.forEach(a=>a.length=0);
   importedModel.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if('envMapIntensity' in m)m.envMapIntensity=1.1;});}}});
   const bounds=new THREE.Box3().setFromObject(importedModel),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
   importedModel.position.x-=center.x;importedModel.position.z-=center.z;importedModel.position.y-=bounds.min.y;
   world.add(importedModel);importedModel.updateMatrixWorld(true);importedModel.traverse(node=>{const n=(node.name||'').toLowerCase().replace(/[^a-z0-9]/g,'');if(!n)return;const fi=n.includes('ground')?0:(n.includes('first')||n.includes('upper'))?1:(n.includes('terrace')||n.includes('roof'))?2:-1;if(fi>=0&&(node.isGroup||node.isMesh))modelFloorNodes[fi].push(node);rooms.forEach((r,i)=>{const token=r.name.toLowerCase().replace(/[^a-z0-9]/g,'');if(n.includes(token)){node.userData.roomIndex=i;const bb=new THREE.Box3().setFromObject(node);modelRoomCenters.set(i,bb.getCenter(new THREE.Vector3()));}});});floors.forEach(g=>g.visible=false);exterior.visible=false;
   const maxDim=Math.max(size.x,size.y,size.z);target.set(0,size.y*.48,0);radius=Math.max(18,maxDim*1.45);theta=.7;phi=1.08;setWalk(false);
   $('model-status').textContent='Loaded: '+file.name+' · '+size.x.toFixed(2)+' × '+size.y.toFixed(2)+' × '+size.z.toFixed(2)+' m (source units assumed metres)';
   $('view-title').textContent='Imported Blender model';$('view-subtitle').textContent='GLB / glTF · source dimensions preserved';toast('Blender model imported');
  },err=>{console.error(err);$('model-status').textContent='Model could not be parsed. Export a self-contained GLB from Blender.';toast('GLB import failed');});
 }catch(err){console.error(err);$('model-status').textContent='Import failed: '+err.message;toast('Model import failed');}
};
rooms.forEach((r,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=r.name+' · '+r.level;designRoom.appendChild(o);});
function addFurniture(type){
 const index=Number(designRoom.value||0),r=rooms[index],parent=floors[r.floor],g=new THREE.Group();
 const c=modelRoomCenters.get(index),x=c?c.x+1.25:r.pos[0]+1.25,z=c?c.z+.7:r.pos[2]+.7,y=.38;
 const wood=materials.wood,dark=materials.dark,white=materials.white;
 if(type==='sofa'){box(g,0,0,0,2.2,.42,1, dark);box(g,0,.42,-.38,2.2,.72,.2,dark);box(g,-1.08,.35,0,.16,.6,1,wood);box(g,1.08,.35,0,.16,.6,1,wood);}
 if(type==='bed'){box(g,0,0,0,2.1,.32,2.4,wood);box(g,0,.32,0,2,.18,2.3,white);box(g,0,.5,-.88,1.9,.24,.42,white);}
 if(type==='table'){box(g,0,.72,0,1.5,.12,1,wood);for(const a of [-.62,.62])for(const b of [-.38,.38])box(g,a,0,b,.1,.72,.1,dark);}
 if(type==='plant'){cylinder(g,0,0,0,.28,.34,.48,wood,12);cylinder(g,0,.48,0,.06,.08,.8,materials.leaf,8);sphere(g,0,1.05,0,.42,materials.leaf);}
 if(type==='lamp'){cylinder(g,0,0,0,.045,.06,1.35,goldSafe(),8);sphere(g,0,1.42,0,.24,materials.gold);}
 if(type==='cabinet'){box(g,0,0,0,1.5,1.1,.5,wood);box(g,0,.55,.27,1.38,.9,.04,materials.white);}
 if(importedModel){const modelParent=world;g.position.set(x,c?c.y-1:r.floor*3.5+y,z);modelParent.add(g);placedObjects.push({parent:modelParent,group:g});}else{g.position.set(x,y,z);parent.add(g);placedObjects.push({parent,group:g});}
 toast(type.toUpperCase()+' added to '+r.name);
}
function goldSafe(){return materials.gold;}
document.querySelectorAll('[data-furniture]').forEach(b=>b.onclick=()=>addFurniture(b.dataset.furniture));
const finishColors={plaster:0xe2ded2,limestone:0xb7aa90,concrete:0x85877f,oak:0x89603d,charcoal:0x343a36};
$('apply-finish').onclick=()=>{
 const r=rooms[selectedRoomIndex],center=modelRoomCenters.get(selectedRoomIndex)||new THREE.Vector3(r.pos[0],r.floor*3.5,r.pos[2]),color=finishColors[$('finish-select').value],finish=materials.wall.clone();finish.color.setHex(color);
 let changed=0;const root=importedModel||floors[r.floor];
 root.traverse(mesh=>{if(!mesh.isMesh)return;const p=mesh.getWorldPosition(new THREE.Vector3()),near=Math.abs(p.x-center.x)<6&&Math.abs(p.z-center.z)<4;
 const eligible=importedModel?/wall|plaster|finish/i.test(mesh.name||''):mesh.material===materials.wall;
 if(near&&eligible){mesh.material=finish;changed++;}});
 toast(changed?'Finish applied to '+changed+' room surfaces':'No named wall surfaces found · name Blender wall meshes with “Wall”');
};
$('undo-furniture').onclick=()=>{const last=placedObjects.pop();if(last){last.parent.remove(last.group);toast('Last placement removed');}else toast('Nothing to undo');};
$('design-toggle').onclick=()=>{ $('design-panel').classList.toggle('open'); $('plan-panel').classList.remove('open'); };
designRoom.onchange=()=>focusRoom(rooms[Number(designRoom.value)]);
$('panorama-file').onchange=e=>{
 const file=e.target.files&&e.target.files[0];if(!file)return;
 if(!file.type.startsWith('image/')){toast('Choose a JPG, PNG or WebP panorama');e.target.value='';return;}
 if(file.size>60*1024*1024){toast('Panorama is too large for reliable mobile viewing (max 60 MB)');e.target.value='';return;}
 if(panoramaActive)setPanoramaMode(false);
 const index=selectedRoomIndex,url=URL.createObjectURL(file),loader=new THREE.TextureLoader();
 loader.load(url,texture=>{
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=renderer.capabilities.getMaxAnisotropy();texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;
  const previous=panoramaLibrary.get(index);
  if(previous){scene.remove(previous.mesh);previous.mesh.geometry.dispose();previous.mesh.material.map?.dispose();previous.mesh.material.dispose();if(previous.url)URL.revokeObjectURL(previous.url);}
  const width=texture.image?.width||0,height=texture.image?.height||0,ratio=height?width/height:0;
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(45,128,80),new THREE.MeshBasicMaterial({map:texture,side:THREE.BackSide}));
  panoramaLibrary.set(index,{mesh,url,source:file.name,width,height,isDemo:false});
  panoramaMesh=mesh;panoramaUrl=url;panoramaRoomIndex=index;scene.add(mesh);setPanoramaMode(true);
  toast(ratio>1.7&&ratio<2.3?'360° panorama loaded · drag to look around':'Image opened · for correct 360° proportions use an equirectangular 2:1 panorama');
 },undefined,()=>{URL.revokeObjectURL(url);toast('Image could not be decoded. Try a JPG or WebP file.');});
};
function setPanoramaMode(on){
 if(on&&!panoramaActive){panoramaSavedState={position:camera.position.clone(),rotation:camera.rotation.clone(),fov:camera.fov,target:target.clone(),radius,theta,phi,orbit,walkPos:walkPos.clone(),yaw,activeFloor,selectedRoomIndex};}
 panoramaActive=on;if(panoramaMesh)panoramaMesh.visible=on;world.visible=!on;measurementGroup.visible=!on;document.body.classList.toggle('panorama-mode',on);$('panorama-hud').hidden=!on;
 if(on){orbit=true;panoramaYaw=0;panoramaPitch=0;const r=rooms[selectedRoomIndex],c=modelRoomCenters.get(selectedRoomIndex)||new THREE.Vector3(r.pos[0],r.floor*3.5+1.7,r.pos[2]);panoramaMesh.position.copy(c);camera.position.copy(c);camera.rotation.order='YXZ';camera.rotation.set(0,0,0);camera.fov=78;camera.updateProjectionMatrix();camera.lookAt(c.x,c.y,c.z-1);$('view-title').textContent=r.name+' · 360°';$('view-subtitle').textContent=panoramaLibrary.get(selectedRoomIndex)?.isDemo?'Illustrative 360° preview · upload a real room panorama for photographic detail':'Photographic room view · Return to saved 3D position';$('location-label').textContent='PANORAMA / '+r.name.toUpperCase();toast('360° view opened · drag to look around');}
 else if(panoramaSavedState){const s=panoramaSavedState;camera.position.copy(s.position);camera.rotation.copy(s.rotation);camera.fov=s.fov??48;camera.updateProjectionMatrix();target.copy(s.target);radius=s.radius;theta=s.theta;phi=s.phi;orbit=s.orbit;walkPos.copy(s.walkPos);yaw=s.yaw;activeFloor=s.activeFloor;selectedRoomIndex=s.selectedRoomIndex;floors.forEach((g,i)=>g.visible=activeFloor==='all'||i===activeFloor);panoramaSavedState=null;$('location-label').textContent='3D EXPLORATION';$('view-title').textContent=rooms[selectedRoomIndex].name;$('view-subtitle').textContent='Returned to saved camera position';}
}
$('panorama-toggle').onclick=()=>panoramaActive?setPanoramaMode(false):openSelectedPanorama();$('panorama-exit').onclick=()=>{if(panoramaActive)setPanoramaMode(false);};
$('clear-panorama').onclick=()=>{if(panoramaActive)setPanoramaMode(false);const entry=panoramaLibrary.get(selectedRoomIndex);if(entry){scene.remove(entry.mesh);entry.mesh.geometry.dispose();entry.mesh.material.map?.dispose();entry.mesh.material.dispose();if(entry.url)URL.revokeObjectURL(entry.url);panoramaLibrary.delete(selectedRoomIndex);}panoramaMesh=null;panoramaUrl=null;panoramaRoomIndex=-1;$('panorama-file').value='';toast('Current room panorama cleared');};

let previous=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-previous)/1000,.04);previous=now;if(!orbit&&!panoramaActive){const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),next=walkPos.clone();if(keys.w||keys.arrowup)next.addScaledVector(forward,dt*4.2);if(keys.s||keys.arrowdown)next.addScaledVector(forward,-dt*4.2);if(keys.a||keys.arrowleft)next.addScaledVector(right,-dt*3.6);if(keys.d||keys.arrowright)next.addScaledVector(right,dt*3.6);const level=rooms[selectedRoomIndex].floor,localY=1.7+level*3.5;let blocked=false;for(const w of wallSegments){const near=w.axis==='x'?Math.abs(next.x-w.fixed)<.48&&next.z>w.a-.35&&next.z<w.b+.35:Math.abs(next.z-w.fixed)<.48&&next.x>w.a-.35&&next.x<w.b+.35;if(near){blocked=true;break;}}if(!blocked){next.x=THREE.MathUtils.clamp(next.x,-28,28);next.z=THREE.MathUtils.clamp(next.z,-28,28);walkPos.copy(next);}walkPos.y=localY;camera.position.copy(walkPos);camera.rotation.order='YXZ';camera.rotation.y=yaw;}else if(!panoramaActive)updateCamera();renderer.render(scene,camera);}
// Clickable doorway markers: each marker is a direct room-entry hotspot.
rooms.forEach((r,i)=>{const p=floors[r.floor],localY=.39;const x=r.pos[0]<0?-.72:.72,z=r.pos[2]<0?-4:5;const marker=new THREE.Mesh(new THREE.TorusGeometry(.42,.045,8,28),new THREE.MeshBasicMaterial({color:0xd9bd91,transparent:true,opacity:.9}));marker.rotation.x=Math.PI/2;marker.position.set(x,localY,z);marker.userData.roomIndex=i;p.add(marker);});
renderPlan(0);setTime(16.5);requestAnimationFrame(animate);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});setTimeout(()=>$('loading').classList.add('done'),1500);
})();