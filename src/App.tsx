import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

type Mode = 'walk' | 'sit-bed' | 'sleep' | 'sit-sofa' | 'work';
type Target = { id: string; label: string; position: THREE.Vector3; actions: string[] };
const clamp = (v:number,a:number,b:number) => Math.max(a,Math.min(b,v));
const ease = (t:number) => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;

export function App() {
  const host = useRef<HTMLDivElement>(null);
  const [hint,setHint] = useState<Target|null>(null);
  const [mode,setMode] = useState<Mode>('walk');
  const [day,setDay] = useState<'day'|'evening'|'sleep'>('day');
  const [lamps,setLamps] = useState(true);
  const [screen,setScreen] = useState(true);
  const [drawer,setDrawer] = useState(false);
  const [mobile,setMobile] = useState(false);
  const [help,setHelp] = useState(true);
  const [loading,setLoading] = useState(true);
  const [bootError,setBootError] = useState<string|null>(null);
  const lampsRef=useRef(lamps), dayRef=useRef(day);
  useEffect(()=>{lampsRef.current=lamps;},[lamps]);
  useEffect(()=>{dayRef.current=day;},[day]);

  useEffect(() => {
    const root=host.current; if(!root) return;
    let alive=true;
    let renderedFirstFrame=false;
    const onRuntimeError=(event:ErrorEvent)=>{setBootError(event.message||'A browser rendering error occurred.');setLoading(false);};
    const onUnhandled=(event:PromiseRejectionEvent)=>{setBootError(String(event.reason??'An unexpected loading error occurred.'));setLoading(false);};
    window.addEventListener('error',onRuntimeError);
    window.addEventListener('unhandledrejection',onUnhandled);
    if(!('WebGLRenderingContext' in window)){
      setBootError('This browser does not expose WebGL. Try an updated browser with hardware acceleration enabled.');
      setLoading(false);
      return ()=>{window.removeEventListener('error',onRuntimeError);window.removeEventListener('unhandledrejection',onUnhandled);};
    }
    const scene=new THREE.Scene(); scene.background=new THREE.Color('#c8d0d1'); scene.fog=new THREE.Fog('#c8d0d1',18,34);
    const camera=new THREE.PerspectiveCamera(72,root.clientWidth/root.clientHeight,.08,90);
    camera.position.set(0,1.65,3.65);
    let renderer:THREE.WebGLRenderer;
    try {
      renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
    } catch(error) {
      setBootError(error instanceof Error ? error.message : 'WebGL could not create a graphics context on this device.');
      setLoading(false);
      window.removeEventListener('error',onRuntimeError);
      window.removeEventListener('unhandledrejection',onUnhandled);
      return ()=>{};
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65)); renderer.setSize(root.clientWidth,root.clientHeight);
    renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.08;
    renderer.outputColorSpace=THREE.SRGBColorSpace; root.appendChild(renderer.domElement);
    const hemi=new THREE.HemisphereLight('#e6f0ff','#88715a',2.0); scene.add(hemi);
    const sun=new THREE.DirectionalLight('#fff0d8',3.2); sun.position.set(-5,9,5); sun.castShadow=true;
    sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-12; sun.shadow.camera.right=12; sun.shadow.camera.top=12; sun.shadow.camera.bottom=-12; sun.shadow.bias=-.00025; scene.add(sun);
    const warm=new THREE.PointLight('#ffb875',55,11,2); warm.position.set(2,2.65,-1); scene.add(warm);
    const fill=new THREE.PointLight('#ffd5a1',32,9,2); fill.position.set(-3,2.6,1); scene.add(fill);
    const mats:Record<string,THREE.Material>={
      concrete:new THREE.MeshStandardMaterial({color:'#aaa69e',roughness:.93}),
      plaster:new THREE.MeshStandardMaterial({color:'#e5dfd3',roughness:.91}),
      oak:new THREE.MeshStandardMaterial({color:'#a87543',roughness:.58}),
      oakLight:new THREE.MeshStandardMaterial({color:'#c2925d',roughness:.54}),
      black:new THREE.MeshStandardMaterial({color:'#202326',metalness:.72,roughness:.38}),
      fabric:new THREE.MeshStandardMaterial({color:'#a9a092',roughness:.98}),
      cream:new THREE.MeshStandardMaterial({color:'#ded3c1',roughness:.96}),
      glass:new THREE.MeshPhysicalMaterial({color:'#d6e8eb',metalness:.08,roughness:.08,transmission:.72,transparent:true,opacity:.42,ior:1.5,thickness:.08}),
      dark:new THREE.MeshStandardMaterial({color:'#34302c',roughness:.82}),
      green:new THREE.MeshStandardMaterial({color:'#385b3c',roughness:.9}),
      tile:new THREE.MeshStandardMaterial({color:'#777873',roughness:.76}),
      glow:new THREE.MeshStandardMaterial({color:'#ffd09a',emissive:'#ff9e4d',emissiveIntensity:2.2})
    };
    const solids:THREE.Box3[]=[];
    const targets:Target[]=[];
    const addBox=(name:string,pos:[number,number,number],size:[number,number,number],mat:THREE.Material,solid=false,shadow=true)=>{
      const m=new THREE.Mesh(new THREE.BoxGeometry(...size),mat); m.name=name; m.position.set(...pos); m.castShadow=shadow; m.receiveShadow=true; scene.add(m);
      if(solid) solids.push(new THREE.Box3().setFromObject(m));
      return m;
    };
    const addTarget=(id:string,label:string,p:[number,number,number],actions:string[])=>targets.push({id,label,position:new THREE.Vector3(...p),actions});
    // Concrete shell and oak slab
    addBox('oak floor',[0,-.13,0],[12,.26,9],mats.oak);
    addBox('rear concrete wall',[0,2.1,-4.58],[12,4.2,.18],mats.concrete,true);
    addBox('left concrete wall',[-6,2.1,0],[.18,4.2,9],mats.concrete,true);
    addBox('right concrete wall',[6,2.1,0],[.18,4.2,9],mats.concrete,true);
    addBox('front lintel',[0,4.12,4.48],[12,.16,.18],mats.concrete);
    // Rear glazing: three large panes and black mullions
    for(let i=0;i<4;i++) addBox('window mullion',[-4.5+i*3,2.55,-4.42],[.055,2.7,.07],mats.black);
    addBox('window sill',[0,1.2,-4.42],[11.7,.09,.12],mats.black);
    addBox('window header',[0,3.9,-4.42],[11.7,.08,.12],mats.black);
    for(let i=0;i<3;i++) addBox('daylight pane',[-3+i*3,2.55,-4.46],[2.92,2.58,.025],new THREE.MeshPhysicalMaterial({color:'#b9d5dd',roughness:.12,metalness:.04,transmission:.25,transparent:true,opacity:.38}));
    // Upper mezzanine at rear, leaving stair void on left-middle
    addBox('mezzanine oak deck',[.9,3.05,-2.55],[10.1,.22,3.85],mats.oakLight);
    addBox('mezzanine front fascia',[.9,2.88,-.62],[10.1,.34,.16],mats.oak);
    // Railings, glass panels and steel posts
    for(let i=0;i<9;i++){
      const x=-3.75+i*1.15;
      addBox('glass railing panel',[x,3.72,-.62],[1.1,1.38,.045],mats.glass);
      addBox('railing post',[x-.55,3.72,-.62],[.045,1.45,.06],mats.black);
    }
    addBox('railing top rail',[.85,4.43,-.62],[10.2,.07,.09],mats.black);
    // Stair run, open oak treads and side stringers
    for(let i=0;i<12;i++){
      const x=-3.55+i*.25, y=.14+i*.245, z=1.35-i*.25;
      addBox('stair tread',[x,y,z],[.29,.12,.82],mats.oakLight,true);
    }
    addBox('stair stringer left',[-3.72,1.52,-.05],[.12,3.05,.13],mats.black);
    addBox('stair stringer right',[-.58,1.52,-.05],[.12,3.05,.13],mats.black);
    // Under mezzanine kitchen at right
    addBox('kitchen plinth',[3.75,.46,-3.25],[4.0,.9,1.05],mats.dark,true);
    addBox('stone countertop',[3.75,.98,-3.25],[4.15,.13,1.15],mats.cream);
    for(let i=0;i<4;i++) addBox('upper kitchen cabinet',[2.45+i*.9,2.15,-4.05],[.82,1.05,.48],mats.dark,true);
    addBox('backsplash',[3.75,1.48,-4.05],[4.05,.65,.06],mats.tile);
    addBox('sink',[4.45,1.06,-3.2],[.72,.025,.52],mats.black);
    addTarget('faucet','Kitchen faucet',[4.45,1.3,-3.1],['Toggle faucet']);
    addTarget('cabinet','Kitchen cabinets',[3.75,1.6,-3.9],['Open / close']);
    addTarget('kitchen-light','Kitchen lighting',[5.1,2.1,-3.7],['Toggle lights']);
    // Bathroom enclosure under mezzanine left
    addBox('bathroom partition',[-4.65,1.4,-2.5],[.12,2.8,3.5],mats.plaster,true);
    addBox('bathroom return',[-3.2,1.4,-.85],[2.9,2.8,.12],mats.plaster,true);
    addBox('bathroom tile floor',[-4.55,.025,-2.55],[2.75,.05,3.35],mats.tile);
    addBox('shower glass',[-5.15,1.25,-3.4],[.04,2.4,1.35],mats.glass);
    addBox('bathroom vanity',[-4.25,.48,-1.65],[1.15,.9,.52],mats.oak,true);
    addTarget('bath-door','Bathroom door',[-3.35,1.3,-2.3],['Open / close']);
    // Living room sofa, rug and table
    addBox('living rug',[0,.015,2.0],[4.5,.035,2.7],mats.cream,false,false);
    addBox('sofa base',[0,.42,1.55],[3.25,.65,.95],mats.fabric,true);
    addBox('sofa back',[0,.95,1.05],[3.25,.85,.3],mats.fabric,true);
    for(const x of [-1.35,1.35]) addBox('sofa arm',[x,.78,1.55],[.35,.75,.95],mats.cream,true);
    addBox('coffee table',[0,.42,3.05],[1.55,.12,.82],mats.oakLight,true);
    for(const x of [-.62,.62]) for(const z of [2.76,3.34]) addBox('table leg',[x,.2,z],[.07,.42,.07],mats.black);
    addTarget('sofa','Living room sofa',[0,1,1.35],['Sit']);
    // Mezzanine bed and work desk
    addBox('bed frame',[2.55,3.38,-2.55],[3.0,.38,2.2],mats.oak,true);
    addBox('mattress',[2.55,3.67,-2.55],[2.9,.28,2.12],mats.cream);
    addBox('duvet',[2.55,3.84,-2.25],[2.85,.12,1.45],mats.fabric);
    for(const x of [1.65,2.55,3.45]) addBox('bed pillow',[x,3.88,-3.35],[.72,.2,.48],mats.cream);
    addBox('bedside table',[4.55,3.42,-3.35],[.62,.7,.62],mats.oak,true);
    const bedsideLamp=addBox('bedside lamp',[4.55,3.9,-3.35],[.22,.42,.22],mats.glow,false,false);
    addTarget('bed','Mezzanine bed',[2.55,4.1,-2.55],['Sleep','Sit']);
    addBox('desk top',[-1.9,3.82,-3.25],[2.2,.12,.8],mats.oakLight,true);
    addBox('desk legs',[-2.8,3.4,-3.25],[.08,.8,.08],mats.black);
    addBox('desk legs',[-1.0,3.4,-3.25],[.08,.8,.08],mats.black);
    addBox('desk monitor',[-1.9,4.35,-3.45],[.92,.58,.08],mats.black);
    const monitor=addBox('monitor display',[-1.9,4.35,-3.395],[.82,.46,.012],new THREE.MeshBasicMaterial({color:'#6f9b9d'}),false,false);
    addTarget('desk','Workspace desk',[-1.9,4.1,-2.7],['Sit & Focus']);
    addTarget('monitor','Monitor',[-1.9,4.4,-3.0],['Toggle screen']);
    // Architectural light strips
    const strip1=addBox('mezzanine LED strip',[.8,2.76,-.58],[9.5,.035,.035],mats.glow,false,false);
    const strip2=addBox('kitchen LED strip',[3.75,1.84,-3.78],[3.9,.025,.025],mats.glow,false,false);
    const plant=(x:number,z:number)=>{
      addBox('planter',[x,.24,z],[.42,.45,.42],mats.dark);
      const leaves=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,1),mats.green); leaves.position.set(x,.85,z); leaves.scale.set(.8,1.5,.8); leaves.castShadow=true; scene.add(leaves);
    };
    plant(-4.9,3.1); plant(4.9,2.2); plant(4.8,-.3);
    // Daylight opening glow
    const windowLight=new THREE.PointLight('#d7eaff',75,18,2); windowLight.position.set(0,3.2,-3.8); scene.add(windowLight);
    // Camera control and collision
    let yaw=0,pitch=0,locked=false,keys=new Set<string>(),last=performance.now();
    let modeLocal:Mode='walk',transition:{from:THREE.Vector3,to:THREE.Vector3,fromYaw:number,toYaw:number,fromPitch:number,toPitch:number,start:number,duration:number}|null=null;
    const eye=new THREE.Vector3(),dir=new THREE.Vector3();
    const move=(dx:number,dz:number)=>{
      const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
      const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
      const delta=forward.multiplyScalar(dz).add(right.multiplyScalar(dx));
      const next=camera.position.clone().add(delta);
      next.x=clamp(next.x,-5.65,5.65); next.z=clamp(next.z,-4.25,4.15);
      const floorY=next.z<-.75 && next.x>-.2 ? 3.05 : 0;
      const stairZone=next.x>-3.9&&next.x<-.35&&next.z>-.9&&next.z<1.55;
      let targetY= floorY+1.65;
      if(stairZone){const progress=clamp((1.55-next.z)/2.45,0,1); targetY=1.65+progress*3.05;}
      const candidate=new THREE.Vector3(next.x,targetY,next.z);
      const body=new THREE.Box3(new THREE.Vector3(candidate.x-.28,candidate.y-.82,candidate.z-.28),new THREE.Vector3(candidate.x+.28,candidate.y+.82,candidate.z+.28));
      const blocked=solids.some(b=>body.intersectsBox(b));
      if(!blocked) camera.position.lerp(candidate,.78);
    };
    const onKey=(e:KeyboardEvent)=>{keys.add(e.key.toLowerCase()); if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase())) e.preventDefault();};
    const offKey=(e:KeyboardEvent)=>keys.delete(e.key.toLowerCase());
    const onMouse=(e:MouseEvent)=>{if(locked&&modeLocal==='walk'){yaw-=e.movementX*.0022;pitch=clamp(pitch-e.movementY*.0022,-1.35,1.35);}};
    const onLock=()=>{locked=document.pointerLockElement===renderer.domElement;};
    const onClick=()=>{if(!('ontouchstart' in window)&&modeLocal==='walk'&&!locked) renderer.domElement.requestPointerLock?.();};
    renderer.domElement.addEventListener('click',onClick);
    document.addEventListener('pointerlockchange',onLock); document.addEventListener('mousemove',onMouse);
    window.addEventListener('keydown',onKey); window.addEventListener('keyup',offKey);
    let touchStart:{x:number,y:number}|null=null;
    const onTouchStart=(e:TouchEvent)=>{if(e.touches.length){touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY};}};
    const onTouchMove=(e:TouchEvent)=>{if(touchStart&&modeLocal==='walk'&&e.touches.length){const t=e.touches[0];yaw-=(t.clientX-touchStart.x)*.004;pitch=clamp(pitch-(t.clientY-touchStart.y)*.004,-1.3,1.3);touchStart={x:t.clientX,y:t.clientY};}};
    renderer.domElement.addEventListener('touchstart',onTouchStart,{passive:true}); renderer.domElement.addEventListener('touchmove',onTouchMove,{passive:true});
    const begin=(m:Mode)=>{
      const from=camera.position.clone(); let to=from.clone(),ty=yaw,tp=pitch;
      if(m==='sleep'){to.set(2.55,4.0,-3.0);ty=0;tp=.28;}
      if(m==='sit-bed'){to.set(2.55,4.65,-1.55);ty=0;tp=-.12;}
      if(m==='sit-sofa'){to.set(0,1.08,1.75);ty=0;tp=-.05;}
      if(m==='work'){to.set(-1.9,4.75,-1.85);ty=0;tp=-.08;}
      if(m==='walk') return;
      transition={from,to,fromYaw:yaw,toYaw:ty,fromPitch:pitch,toPitch:tp,start:performance.now(),duration:1050}; modeLocal=m;
    };
    const stand=()=>{const p=camera.position.clone(); const upper=p.y>2.8; const to=new THREE.Vector3(p.x,upper?4.7:1.65,p.z+(upper?-.55:-.35)); transition={from:p,to,fromYaw:yaw,toYaw:yaw,fromPitch:pitch,toPitch:0,start:performance.now(),duration:800};modeLocal='walk';};
    const doAction=(id:string,action:string)=>{
      if(id==='bed'&&action==='Sleep'){begin('sleep');}
      else if(id==='bed'&&action==='Sit'){begin('sit-bed');}
      else if(id==='sofa'){begin('sit-sofa');}
      else if(id==='desk'){begin('work');}
      else if(id==='kitchen-light'||id==='monitor'||id==='cabinet'||id==='bath-door'||id==='faucet'){
        const obj=scene.getObjectByName(id==='kitchen-light'?'kitchen LED strip':id==='monitor'?'monitor display':id==='cabinet'?'upper kitchen cabinet':id==='bath-door'?'bathroom door':'sink');
        if(obj){if(id==='kitchen-light'){obj.visible=!obj.visible;}else if(id==='monitor'){(obj as THREE.Mesh).material=new THREE.MeshBasicMaterial({color:obj.visible?'#111111':'#6f9b9d'});}else{obj.rotation.y+=Math.PI/2;}}
      }
    };
    const ray=new THREE.Raycaster();
    const actionListener=(e:Event)=>{const d=(e as CustomEvent).detail as {id:string;action:string};doAction(d.id,d.action);};
    const standListener=()=>stand();
    const presetListener=(e:Event)=>{const name=(e as CustomEvent).detail as string;let to=new THREE.Vector3(0,1.65,3.65),ty=0,tp=0;if(name.includes('Downstairs'))to.set(0,1.65,3.65);else if(name.includes('Mezzanine'))to.set(0,4.7,-.1);else{to.set(0,6.8,8.5);tp=-.42;}transition={from:camera.position.clone(),to,fromYaw:yaw,toYaw:ty,fromPitch:pitch,toPitch:tp,start:performance.now(),duration:1100};modeLocal='walk';};
    window.addEventListener('loft-action',actionListener);window.addEventListener('loft-stand',standListener);window.addEventListener('loft-preset',presetListener);
    const resize=()=>{if(!alive)return;camera.aspect=root.clientWidth/root.clientHeight;camera.updateProjectionMatrix();renderer.setSize(root.clientWidth,root.clientHeight);};
    const ro=new ResizeObserver(resize); ro.observe(root);
    const tick=(now:number)=>{
      if(!alive)return; const dt=Math.min((now-last)/1000,.04); last=now;
      if(transition){const t=clamp((now-transition.start)/transition.duration,0,1),e=ease(t);camera.position.lerpVectors(transition.from,transition.to,e);yaw=THREE.MathUtils.lerp(transition.fromYaw,transition.toYaw,e);pitch=THREE.MathUtils.lerp(transition.fromPitch,transition.toPitch,e);if(t>=1)transition=null;}
      if(modeLocal==='walk'&&!transition){
        const fast=keys.has('shift'),speed=(fast?3.8:2.15)*dt;
        let f=0,s=0;if(keys.has('w')||keys.has('arrowup'))f+=1;if(keys.has('s')||keys.has('arrowdown'))f-=1;if(keys.has('a')||keys.has('arrowleft'))s-=1;if(keys.has('d')||keys.has('arrowright'))s+=1;
        if(f||s)move(s*speed,f*speed);
        if(keys.has('1')){const t=targets.find(x=>x.id==='bed');if(t)doAction('bed','Sleep');keys.delete('1');}
        if(keys.has('2')){const t=targets.find(x=>x.id==='bed');if(t)doAction('bed','Sit');keys.delete('2');}
      }
      camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch;
      let found:Target|null=null;
      if(modeLocal==='walk'){
        camera.getWorldDirection(dir);ray.set(camera.position,dir);const hits=ray.intersectObjects(scene.children,true);
        const hit=hits[0]; if(hit){const t=targets.find(x=>x.position.distanceTo(camera.position)<2.15&&x.position.distanceTo(hit.point)<2.6);if(t)found=t;}
      }
      window.dispatchEvent(new CustomEvent('loft-hint',{detail:found?.id??null}));
      // dynamic light states
      const currentDay=dayRef.current, currentLamps=lampsRef.current; const sleeping=modeLocal==='sleep'; const evening=currentDay==='evening';
      renderer.toneMappingExposure=sleeping||currentDay==='sleep'?.72:evening?.88:1.08;
      hemi.intensity=sleeping||day==='sleep'?.65:evening?1.15:2.0;
      sun.intensity=sleeping||day==='sleep'?.08:evening?.55:3.2;
      warm.intensity=currentLamps||sleeping? (sleeping?38:55):0; fill.intensity=currentLamps?32:0;
      bedsideLamp.visible=lamps||sleeping;strip1.visible=currentLamps||sleeping;strip2.visible=currentLamps;
      windowLight.intensity=sleeping||day==='sleep'?0:day==='evening'?18:75;
      renderer.render(scene,camera); if(!renderedFirstFrame){renderedFirstFrame=true;setLoading(false);setBootError(null);} requestAnimationFrame(tick);
    };
    const frame=requestAnimationFrame(tick);
    const hintListener=(e:Event)=>{const id=(e as CustomEvent).detail as string|null;setHint(id?targets.find(t=>t.id===id)??null:null);};
    window.addEventListener('loft-hint',hintListener);
    setMobile('ontouchstart' in window);
    return()=>{alive=false;cancelAnimationFrame(frame);ro.disconnect();window.removeEventListener('error',onRuntimeError);window.removeEventListener('unhandledrejection',onUnhandled);window.removeEventListener('loft-hint',hintListener);window.removeEventListener('loft-action',actionListener);window.removeEventListener('loft-stand',standListener);window.removeEventListener('loft-preset',presetListener);renderer.domElement.removeEventListener('click',onClick);renderer.domElement.removeEventListener('touchstart',onTouchStart);renderer.domElement.removeEventListener('touchmove',onTouchMove);document.removeEventListener('pointerlockchange',onLock);document.removeEventListener('mousemove',onMouse);window.removeEventListener('keydown',onKey);window.removeEventListener('keyup',offKey);if(document.pointerLockElement===renderer.domElement)document.exitPointerLock();scene.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();const m=o.material;if(Array.isArray(m))m.forEach(x=>x.dispose());else m.dispose();}});renderer.dispose();root.removeChild(renderer.domElement);};
  },[]);

  const act=(action:string)=>{if(action==='Wake Up'||action==='Stand Up'){window.dispatchEvent(new CustomEvent('loft-stand'));setMode('walk');setDay('day');return;}if(!hint)return;window.dispatchEvent(new CustomEvent('loft-action',{detail:{id:hint.id,action}}));setMode(action==='Sleep'?'sleep':action==='Sit'?'sit-bed':action==='Sit & Focus'?'work':'walk');if(action==='Sleep')setDay('sleep');};
  const actions=hint?.actions??[];
  const preset=(which:string)=>{const msg=which==='Overview'?'Overview camera preset':which==='Downstairs'?'Downstairs camera preset':'Mezzanine camera preset';window.dispatchEvent(new CustomEvent('loft-preset',{detail:msg}));};
  return <main className="app-shell">
    <div className="viewport" ref={host}/>
    {loading&&<div className="boot-overlay"><div className="boot-spinner"/><strong>BUILDING THE LOFT</strong><span>Preparing the real-time 3D scene…</span></div>}
    {bootError&&<div className="boot-overlay boot-error" role="alert"><strong>3D VIEW COULD NOT START</strong><p>{bootError}</p><span>Check that WebGL is enabled and reload the page.</span><button onClick={()=>window.location.reload()}>RELOAD EXPERIENCE</button></div>}
    <header className="topbar"><div className="brandmark">V<span>3</span></div><div><strong>MEZZANINE / 01</strong><small>STUDIO LOFT EXPERIENCE</small></div><div className="top-spacer"/><span className="live-dot"/> <span className="status">INTERACTIVE WALKTHROUGH</span><button className="icon-btn" onClick={()=>setHelp(v=>!v)} aria-label="Toggle help">?</button></header>
    <div className="scene-title"><span>01 — THE STUDIO</span><h1>Quietly<br/><em>considered.</em></h1><p>Concrete shell · Oak warmth · Open volume</p></div>
    <div className="controls-note">{mobile?'TOUCH + DRAG TO LOOK':'CLICK SCENE TO EXPLORE'} <span>·</span> WASD / ARROWS <span>·</span> SHIFT RUN</div>
    {hint&&mode==='walk'&&<section className="interaction"><small>INTERACTION AVAILABLE</small><b>{hint.label}</b><div className="action-row">{actions.map((a,i)=><button key={a} onClick={()=>act(a)}>{a}<kbd>{i+1}</kbd></button>)}</div></section>}
    {mode!=='walk'&&<section className="interaction active"><small>CAMERA MODE</small><b>{mode==='sleep'?'Rest mode':mode==='work'?'Focus mode':'Seated view'}</b><button className="primary" onClick={()=>act(mode==='sleep'?'Wake Up':'Stand Up')}>{mode==='sleep'?'Wake Up':'Stand Up'} <kbd>ESC</kbd></button></section>}
    <aside className="side-controls"><button onClick={()=>setDrawer(v=>!v)} className="panel-toggle">⌘ <span>SCENE</span></button>{drawer&&<div className="panel"><small>CAMERA PRESETS</small>{['Overview','Downstairs','Mezzanine'].map(x=><button key={x} onClick={()=>preset(x)}>{x}</button>)}<hr/><small>LIGHTING</small><div className="segmented">{(['day','evening','sleep'] as const).map(x=><button className={day===x?'selected':''} key={x} onClick={()=>setDay(x)}>{x}</button>)}</div><button onClick={()=>setLamps(v=>!v)}>Interior lights {lamps?'ON':'OFF'}</button><button onClick={()=>setScreen(v=>!v)}>Display {screen?'ON':'OFF'}</button></div>}</aside>
    {help&&<div className="help-card"><button onClick={()=>setHelp(false)}>×</button><strong>EXPLORE THE LOFT</strong><p>Move with WASD. Look with your mouse. Approach furniture and look toward it to reveal interactions.</p><span>ESC releases the mouse · Mobile: drag to look</span></div>}
    <footer className="footer"><span>VISION / SPATIAL STUDIES</span><span>12.0 × 9.0 M CONCEPT SPACE</span><span>REAL-TIME 3D</span></footer>
  </main>;
}
