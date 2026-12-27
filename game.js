import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8ba2b2);
scene.fog = new THREE.FogExp2(0x8ba2b2, 0.0024);
const camera = new THREE.PerspectiveCamera(68, innerWidth/innerHeight, 0.1, 900);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc9e4ff,0x39404a,2.0));
const sun = new THREE.DirectionalLight(0xffe3c1,3.0);
sun.position.set(-90,140,70); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-130; sun.shadow.camera.right=130; sun.shadow.camera.top=130; sun.shadow.camera.bottom=-130;
scene.add(sun);

const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const asphalt=mat(0x252b32), sidewalk=mat(0x737a7d), concrete=mat(0x59636a), glass=new THREE.MeshStandardMaterial({color:0x263f50,metalness:.65,roughness:.22}), darkGlass=new THREE.MeshStandardMaterial({color:0x101e2b,metalness:.4,roughness:.28}), paint=mat(0xe6dfc8), neon= new THREE.MeshStandardMaterial({color:0x37e8d0,emissive:0x0b897b,emissiveIntensity:2});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(700,700),mat(0x3d4948)); ground.rotation.x=-Math.PI/2; ground.position.y=-.12; ground.receiveShadow=true; scene.add(ground);

const city=new THREE.Group(); scene.add(city);
function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function makeBuilding(x,z,w,d,h,index){
 const g=new THREE.Group(); g.position.set(x,0,z); city.add(g);
 const palette=[0x535c65,0x77736c,0x394b58,0x5a6269,0x817b70,0x35414b];
 const body=mat(palette[index%palette.length],.74,.12);
 box(g,w,h,d,body,0,h/2,0);
 // glass curtain-wall bands and lit windows
 const floors=Math.max(3,Math.floor(h/3.2));
 for(let f=1;f<floors;f++){
   const yy=f*3.05;
   const strip=box(g,w*.92,.055,d+.025,glass,0,yy,0);
   for(let side of [-1,1]){
     for(let col=-2;col<=2;col++){
       if(Math.abs(col*w*.14)<w*.42) box(g,w*.105,1.15,.035,(Math.random()>.78?neon:darkGlass),col*w*.16,yy+.8,side*(d/2+.025));
     }
   }
 }
 box(g,w*1.03,.25,d*1.03,mat(0x242c33),0,h+.12,0);
 if(index%4===0){box(g,w*.42,1.0,.18,neon,0,h*.72,d/2+.1); }
 return g;
}
// road grid
for(let i=-3;i<=3;i++){
 const road1=new THREE.Mesh(new THREE.PlaneGeometry(18,620),asphalt); road1.rotation.x=-Math.PI/2; road1.position.set(i*76,.005,0); scene.add(road1);
 const road2=new THREE.Mesh(new THREE.PlaneGeometry(620,18),asphalt); road2.rotation.x=-Math.PI/2; road2.position.set(0,.008,i*76); scene.add(road2);
 for(let j=-280;j<300;j+=12){
   box(scene,.16,.018,5,paint,i*76,.025,j);
   box(scene,5,.018,.16,paint,j,.027,i*76);
 }
}
let seed=11; const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
let bi=0;
for(let gx=-3;gx<3;gx++)for(let gz=-3;gz<3;gz++){
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){
  const x=gx*76+(a-1)*19+(rand()-.5)*5, z=gz*76+(b-1)*19+(rand()-.5)*5;
  const w=10+rand()*6,d=10+rand()*6,h=13+Math.pow(rand(),.55)*70;
  makeBuilding(x,z,w,d,h,bi++);
 }
}
// trees, street lights, benches and parked cars
const trunk=mat(0x49382a), leaves=mat(0x315b49);
for(let i=0;i<80;i++){let x=(rand()-.5)*540,z=(rand()-.5)*540;if(Math.abs(x%76)<13||Math.abs(z%76)<13)continue;box(city,.45,3,.45,trunk,x,1.5,z);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.2,1),leaves);crown.position.set(x,4,z);crown.castShadow=true;city.add(crown)}
const lampMat=mat(0x30383d,.5,.7);
for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){if(Math.abs(i*48)>260||Math.abs(j*48)>260)continue;let x=i*48+12,z=j*48+12;box(city,.18,5,.18,lampMat,x,2.5,z);box(city,1.4,.12,.35,mat(0xffe4b0,.3),x+.55,5,z);const l=new THREE.PointLight(0xffd8a0,2,18);l.position.set(x+.5,4.8,z);scene.add(l)}
// player rig
const player=new THREE.Group(); scene.add(player);
const bodyMat=mat(0x1b2834,.65), jacket=mat(0x283b4a,.75), skin=mat(0xb78362), pants=mat(0x151c24);
const torso=box(player,.78,1.05,.42,jacket,0,1.55,0); const head=new THREE.Mesh(new THREE.SphereGeometry(.27,18,14),skin);head.position.y=2.28;player.add(head);
box(player,.25,.8,.28,pants,-.22,.55,0);box(player,.25,.8,.28,pants,.22,.55,0);
box(player,.22,.82,.25,bodyMat,-.53,1.55,0);box(player,.22,.82,.25,bodyMat,.53,1.55,0);
player.position.set(0,0,0);
// evidence
const clues=[]; const cluePositions=[new THREE.Vector3(9,0,-24),new THREE.Vector3(94,0,12),new THREE.Vector3(-70,0,82)];
cluePositions.forEach((p,i)=>{const group=new THREE.Group();group.position.copy(p);scene.add(group);const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.65,1),neon);orb.position.y=1.25;group.add(orb);const ring=new THREE.Mesh(new THREE.TorusGeometry(1.1,.045,8,32),neon);ring.rotation.x=Math.PI/2;ring.position.y=.15;group.add(ring);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,2.2,8),new THREE.MeshBasicMaterial({color:0x39f4d6,transparent:true,opacity:.45}));beam.position.y=1.1;group.add(beam);clues.push({group,found:false,index:i})});
// cars
const cars=[];
function makeCar(x,z,color,rot=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);box(g,2.1,.65,4,mat(color,.35,.45),0,.72,0);box(g,1.65,.65,1.9,darkGlass,0,1.28,-.15);for(const sx of [-1,1])for(const sz of [-1,1]){const wh=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,16),mat(0x101215,.9));wh.rotation.z=Math.PI/2;wh.position.set(sx*1.05,.42,sz*1.28);g.add(wh)}cars.push({group:g,speed:0});return g}
makeCar(5,7,0x9c3030,.7);makeCar(-22,-42,0x263f6b,-.4);makeCar(115,20,0xc3c5c3,1.5);
const keys={};let sprint=false,third=true,found=0,elapsed=0;
addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==="v")toggleCamera();if(e.key.toLowerCase()==="e")interact()});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
function bindHold(el,fn){el.addEventListener("pointerdown",e=>{e.preventDefault();fn(true)});["pointerup","pointercancel","pointerleave"].forEach(ev=>el.addEventListener(ev,()=>fn(false)))}
document.querySelectorAll("[data-move]").forEach(b=>bindHold(b,v=>keys[b.dataset.move]=v));
bindHold(document.getElementById("sprint"),v=>sprint=v);
document.getElementById("camera").onclick=toggleCamera;document.getElementById("interact").onclick=interact;
function toggleCamera(){third=!third;document.getElementById("mode-label").textContent=third?"THIRD PERSON":"FIRST PERSON";document.getElementById("crosshair").style.display=third?"none":"block";toast(third?"Third-person view":"First-person view")}
function toast(s){const t=document.getElementById("toast");t.textContent=s;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),1900)}
function interact(){let nearest=null,dist=999;for(const c of clues){if(c.found)continue;const d=player.position.distanceTo(c.group.position);if(d<dist){dist=d;nearest=c}}if(nearest&&dist<5){nearest.found=true;nearest.group.visible=false;found++;document.getElementById("progress").textContent=`EVIDENCE ${found} / 3`;document.getElementById("progressbar").style.width=(found/3*100)+"%";document.getElementById("objective").textContent=found===3?"Return to the warehouse lead":"Find the next evidence marker";toast(["Recovered a torn photograph","Found a damaged access card","Collected a witness recording"][found-1]);if(found===3)toast("All evidence recovered — Chapter 01 updated")}else toast("Move closer to a glowing evidence marker")}
function moveValue(a,b){return (keys[a]||keys[b]?1:0)}
function update(dt){elapsed+=dt;const f=moveValue("w","arrowup")+ (keys.forward?1:0),b=moveValue("s","arrowdown")+(keys.back?1:0),l=moveValue("a","arrowleft")+(keys.left?1:0),r=moveValue("d","arrowright")+(keys.right?1:0);let dx=r-l,dz=b-f;const len=Math.hypot(dx,dz);if(len>0){dx/=len;dz/=len;const speed=sprint||keys.shift?12:6.5;player.position.x+=dx*speed*dt;player.position.z+=dz*speed*dt;player.rotation.y=Math.atan2(dx,dz)}player.position.x=THREE.MathUtils.clamp(player.position.x,-290,290);player.position.z=THREE.MathUtils.clamp(player.position.z,-290,290);
 clues.forEach((c,i)=>{if(!c.found){c.group.rotation.y+=dt*.7;c.group.children[0].position.y=1.25+Math.sin(elapsed*2+i)*.16}});
 const target=new THREE.Vector3(player.position.x,player.position.y+(third?4.3:2.15),player.position.z);
 if(third){const behind=new THREE.Vector3(0,3.2,8.5).applyAxisAngle(new THREE.Vector3(0,1,0),player.rotation.y);camera.position.lerp(target.clone().add(behind),1-Math.pow(.001,dt));camera.lookAt(player.position.x,1.4,player.position.z)}else{camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(player.position.x+Math.sin(player.rotation.y)*10,2.15,player.position.z+Math.cos(player.rotation.y)*10)}
 player.visible=third;
 document.getElementById("speed").innerHTML=`${Math.round(len*(sprint?12:6.5)*3.6)} <small>KM/H</small>`;
 document.getElementById("reticle-note").textContent=found===3?"Evidence secured. Continue exploring the city.":"Explore the streets and approach glowing evidence to investigate.";
}
let last=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;update(dt);renderer.render(scene,camera)}animate(last);
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
document.getElementById("loading").style.opacity="0";setTimeout(()=>document.getElementById("loading").remove(),700);
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
