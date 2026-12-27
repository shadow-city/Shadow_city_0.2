import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = id => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101b2b);
scene.fog = new THREE.Fog(0x101b2b, 35, 115);
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 180);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
$('scene').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x9cbce5,0x18202a,2.0));
const moon = new THREE.DirectionalLight(0x9abfff,2.1);
moon.position.set(-18,32,10);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);scene.add(moon);
const ambient = new THREE.PointLight(0x19bce8,18,48);ambient.position.set(0,7,10);scene.add(ambient);

const mat=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(180,180),mat(0x263239));
ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);

function box(w,h,d,material,x,y,z,shadow=true){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m;
}
// Main road and side streets
box(12,.035,170,mat(0x202a32),0,.025,25,false);
for(let z=-45;z<105;z+=10)box(.12,.045,4,mat(0xc2c6b5),0,.055,z,false);
box(100,.035,8,mat(0x303b42),-2,.03,20,false);
for(let x=-48;x<48;x+=10)box(4,.045,.12,mat(0xc2c6b5),x,.055,20,false);

// City blocks, windows and neon rooftop accents
const buildingColors=[0x26384a,0x354454,0x293542,0x3b414d,0x25394a];
for(let i=0;i<42;i++){
 const side=i%2===0?-1:1;
 const z=-38+Math.floor(i/2)*7.2;
 const x=side*(12+Math.random()*16);
 const w=5+Math.random()*5,d=4+Math.random()*4,h=7+Math.random()*17;
 const b=box(w,h,d,mat(buildingColors[i%buildingColors.length]),x,h/2,z);
 // window strips on front facade
 const winmat=mat(i%3===0?0x7ba9bd:0x9a835b,.35,.1);
 for(let yy=2;yy<h-1;yy+=2.5){
  for(let xx=-w/2+1;xx<w/2-0.5;xx+=1.8){
   const win=new THREE.Mesh(new THREE.PlaneGeometry(.75,.9),winmat);
   win.position.set(x+xx,yy,z+d/2+.012);scene.add(win);
  }
 }
 if(i%5===0){const neon=new THREE.PointLight(i%2?0x22c9ff:0xff4c9a,7,15);neon.position.set(x,h+1,z);scene.add(neon)}
}

// Street lights
for(let z=-30;z<100;z+=14){
 for(const x of [-7,7]){
  box(.14,4,.14,mat(0x4b5963),x,2,z,false);
  const lamp=new THREE.PointLight(0x9bcfff,5,13);lamp.position.set(x,4,z);scene.add(lamp);
 }
}
// Warehouse at the far end
const warehouse=box(17,10,13,mat(0x51424a),23,5,70);
box(4,5,.2,mat(0x17222b),23,2.5,63.35);
const warehouseLamp=new THREE.PointLight(0xff456a,18,24);warehouseLamp.position.set(23,8,61);scene.add(warehouseLamp);

// Player
const player=new THREE.Group();scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.9,4,8),mat(0x243d55));body.position.y=1;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.31,16,12),mat(0xd0a88c));head.position.y=1.85;head.castShadow=true;player.add(head);
const jacket=new THREE.Mesh(new THREE.BoxGeometry(.9,.52,.5),mat(0x172b3d));jacket.position.set(0,1.15,0);player.add(jacket);
player.position.set(0,0,2);

// Car
const car=new THREE.Group();scene.add(car);car.position.set(5,0,8);
const chassis=new THREE.Mesh(new THREE.BoxGeometry(2.2,.7,4),mat(0x9e2946,.35,.5));chassis.position.y=.75;chassis.castShadow=true;car.add(chassis);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.65,.75,1.8),mat(0x243e50,.25,.4));cabin.position.set(0,1.38,-.25);car.add(cabin);
for(const x of [-1,1])for(const z of [-1.25,1.25]){
 const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,16),mat(0x11151b));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.42,z);car.add(wheel);
}
const headlight=new THREE.PointLight(0xc5eaff,8,16);headlight.position.set(0,1,2.4);car.add(headlight);

// Evidence markers
const evidence=[
 {name:'Broken Camera',x:-10,z:13,desc:'A damaged camera memory card shows a police vehicle outside the hotel.'},
 {name:'Encrypted Phone',x:12,z:28,desc:'A message says: Transfer the witness to Warehouse 09. No police records.'},
 {name:'Bloodstained Badge',x:-14,z:39,desc:'A police badge. Its serial number traces back to internal affairs.'}
];
const markerObjects=[];
evidence.forEach((e,i)=>{
 const g=new THREE.Group();g.position.set(e.x,1,e.z);
 const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.48,1),new THREE.MeshStandardMaterial({color:0x38eaff,emissive:0x087eaa,emissiveIntensity:2}));
 g.add(orb);const ring=new THREE.Mesh(new THREE.TorusGeometry(.8,.045,8,28),mat(0x56eaff,.3,.5));ring.rotation.x=Math.PI/2;g.add(ring);
 scene.add(g);markerObjects.push(g);
});
const informant={x:9,z:48};
const npc=new THREE.Group();
const npcBody=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.8,4,8),mat(0xb88a45));npcBody.position.y=1;npc.add(npcBody);
npc.position.set(informant.x,0,informant.z);scene.add(npc);

let keys={},found=[],cash=2500,phase=0,wanted=0,health=100,driving=false,sprinting=false,dialogOpen=false,mapVisible=false,last=performance.now(),elapsed=0;
const message=t=>$('message').textContent=t;
function updateHUD(){
 $('health').textContent=health;$('cash').textContent='$'+cash.toLocaleString();$('evidence').textContent=found.length+'/3';$('wanted').textContent='★'.repeat(wanted)+'☆'.repeat(5-wanted);
 $('progress').style.width=(found.length/3*100)+'%';
 if(found.length<3){$('objective').textContent='COLLECT EVIDENCE · '+found.length+'/3';$('missionText').textContent='Search the district for three glowing evidence markers.'}
 else if(phase===0){$('objective').textContent='QUESTION THE INFORMANT';$('missionText').textContent='Find the informant near the industrial district.'}
 else if(phase===1){$('objective').textContent='ENTER WAREHOUSE 09';$('missionText').textContent='Reach the warehouse and uncover the truth.'}
 else{$('objective').textContent='CHAPTER 01 COMPLETE';$('missionText').textContent='The conspiracy has been uncovered. More chapters coming.'}
}
function openDialog(title,text,choices=[]){
 dialogOpen=true;$('dialogTitle').textContent=title;$('dialogText').textContent=text;$('dialogChoices').replaceChildren();$('dialog').classList.remove('hidden');
 choices.forEach(c=>{const b=document.createElement('button');b.textContent=c.label;b.onclick=()=>{c.run();closeDialog()};$('dialogChoices').appendChild(b)});
}
function closeDialog(){dialogOpen=false;$('dialog').classList.add('hidden')}
$('close').onclick=closeDialog;
function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
function nearby(){
 const options=evidence.filter(e=>!found.includes(e.name)).map(e=>({...e,type:'evidence'}));
 options.push({...informant,type:'npc'});options.push({x:23,z:63,type:'warehouse'});
 return options.map(o=>({...o,dist:distance(player.position,o)})).filter(o=>o.dist<4.2).sort((a,b)=>a.dist-b.dist)[0];
}
function interact(){
 if(dialogOpen)return;
 const o=nearby();if(!o){message('Move closer to an object, person or location.');return}
 if(o.type==='evidence'){
  const e=evidence.find(x=>x.name===o.name);found.push(e.name);cash+=500;
  markerObjects[evidence.indexOf(e)].visible=false;message('EVIDENCE FOUND: '+e.name);updateHUD();
  if(found.length===3)openDialog('ALL EVIDENCE RECOVERED','The clues point to Warehouse 09. Find the informant near the industrial district.');
 }else if(o.type==='npc'){
  if(found.length<3){openDialog('THE INFORMANT','"I cannot trust you yet. Find the evidence first."')}
  else if(phase===0){
   openDialog('THE INFORMANT','"The journalist was taken to Warehouse 09. The police chief is involved. I can give you the access code."',[
    {label:'ACCEPT ACCESS CODE',run:()=>{phase=1;message('Access code received. Head to Warehouse 09.');updateHUD()}},
    {label:'ASK ABOUT THE CHIEF',run:()=>{phase=1;message('"He has been hiding this for months." Access code received.');updateHUD()}}
   ]);
  }
 }else if(o.type==='warehouse'){
  if(phase===1){phase=2;cash+=3000;updateHUD();openDialog('CHAPTER 01 COMPLETE','The warehouse is empty. You find a photograph of yourself beside the police chief. On the back: NEXT TARGET — ALEX CROSS.\\n\\nA car engine starts outside. Someone is escaping.');}
  else openDialog('WAREHOUSE 09',found.length<3?'The entrance is locked. Find all three clues first.':'You need the informant’s access code before entering.');
 }
}
$('interact').onclick=interact;
$('vehicle').onclick=()=>{
 if(!driving){if(distance(player.position,car.position)>4){message('Get closer to your car first.');return}driving=true;message('Vehicle entered. Use the directional controls to drive.');$('vehicle').textContent='EXIT VEHICLE'}
 else{driving=false;player.position.x+=1.8;$('vehicle').textContent='ENTER VEHICLE';message('You exited the vehicle.')}
};
$('sprint').onclick=()=>{sprinting=!sprinting;$('sprint').textContent='SPRINT: '+(sprinting?'ON':'OFF')};
$('bag').onclick=()=>openDialog('EVIDENCE BAG',found.length?found.map((x,i)=>(i+1)+'. '+x).join('\\n'):'No evidence collected yet.');
$('case').onclick=()=>openDialog('CASE FILE · SC-001','SUBJECT: Missing journalist\\nLOCATION: Nightfall District\\nLEAD: Police involvement suspected\\nEVIDENCE: '+found.length+'/3\\nSTATUS: '+(phase===2?'CHAPTER COMPLETE':'INVESTIGATION ACTIVE'));
$('map').onclick=()=>{mapVisible=!mapVisible;message(mapVisible?'Map mode on.':'Map mode off.')};

// Touch controls and keyboard
document.querySelectorAll('[data-dir]').forEach(btn=>{
 const d=btn.dataset.dir;const down=e=>{e.preventDefault();keys[d]=true;btn.classList.add('active')};const up=()=>{keys[d]=false;btn.classList.remove('active')};
 btn.addEventListener('pointerdown',down);['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,up));
});
window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
 if(k==='w'||k==='arrowup')keys.up=true;if(k==='s'||k==='arrowdown')keys.down=true;if(k==='a'||k==='arrowleft')keys.left=true;if(k==='d'||k==='arrowright')keys.right=true;
 if(k==='e')interact();if(k==='shift')sprinting=true;if(k==='escape')closeDialog();
});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='w'||k==='arrowup')keys.up=false;if(k==='s'||k==='arrowdown')keys.down=false;if(k==='a'||k==='arrowleft')keys.left=false;if(k==='d'||k==='arrowright')keys.right=false;if(k==='shift')sprinting=false});

function resize(){
 const w=$('scene').clientWidth,h=$('scene').clientHeight;
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe($('scene'));resize();

function animate(now){
 requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;elapsed+=dt;
 if(!dialogOpen){
  let f=(keys.up?1:0)-(keys.down?1:0),s=(keys.right?1:0)-(keys.left?1:0);
  const len=Math.hypot(f,s);
  if(len){
   f/=len;s/=len;
   const speed=driving?10:sprinting?7:3.5;
   const angle=player.rotation.y;
   const dx=(s*Math.cos(angle)+f*Math.sin(angle))*speed*dt;
   const dz=(-s*Math.sin(angle)+f*Math.cos(angle))*speed*dt;
   player.position.x=THREE.MathUtils.clamp(player.position.x+dx,-42,42);
   player.position.z=THREE.MathUtils.clamp(player.position.z+dz,-25,100);
   if(driving){car.position.copy(player.position);car.rotation.y=player.rotation.y}
   else player.rotation.y=Math.atan2(dx,dz);
  }
 }
 const target=driving?car.position:player.position;
 camera.position.lerp(new THREE.Vector3(target.x,7.5,target.z-11).applyAxisAngle(new THREE.Vector3(0,1,0),player.rotation.y),.09);
 camera.lookAt(target.x,1.2,target.z+2);
 markerObjects.forEach((m,i)=>{m.rotation.y+=dt*1.2;m.position.y=1+Math.sin(elapsed*2+i)*.18});
 npc.rotation.y=Math.sin(elapsed*.5)*.15;
 const o=nearby();$('interact').textContent=o?(o.type==='evidence'?'COLLECT CLUE':o.type==='npc'?'TALK TO INFORMANT':'INVESTIGATE WAREHOUSE'):'INVESTIGATE';
 $('location').textContent=player.position.z>55?'INDUSTRIAL DISTRICT':player.position.z>30?'EASTERN STREETS':'DOWNTOWN';
 if(mapVisible){$('sceneHint').textContent='MAP MODE · Clues are glowing cyan';}else $('sceneHint').textContent='Explore · Find clues · Talk to suspects';
 renderer.render(scene,camera);
}
updateHUD();requestAnimationFrame(animate);

// Prevent accidental page zoom while using game controls.
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
