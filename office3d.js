
import * as T from 'https://esm.sh/three@0.160.0';
import {OrbitControls} from 'https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import {FBXLoader} from 'https://esm.sh/three@0.160.0/examples/jsm/loaders/FBXLoader.js';
import {GLTFLoader} from 'https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import {clone} from 'https://esm.sh/three@0.160.0/examples/jsm/utils/SkeletonUtils.js';

// ALICIDAN AI OFFICE V9 FINAL

const host = document.getElementById('view');
const scene = new T.Scene();
scene.background = new T.Color(0x182738);

const camera = new T.PerspectiveCamera(42,1,.1,150);
camera.position.set(18,25,28);

const renderer = new T.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;

host.replaceChildren(renderer.domElement);

const controls = new OrbitControls(camera,renderer.domElement);
controls.target.set(0,0,0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI/2.15;
controls.minDistance = 9;
controls.maxDistance = 65;

scene.add(new T.HemisphereLight(0xffffff,0x697080,1.45));

const sun = new T.DirectionalLight(0xffefd9,2.4);
sun.position.set(-8,18,9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);

Object.assign(sun.shadow.camera,{
 left:-17,right:17,top:17,bottom:-17
});

scene.add(sun);

const mat = (c,o=1) => new T.MeshStandardMaterial({
 color:c,
 transparent:o<1,
 opacity:o,
 depthWrite:o===1,
 roughness:.65
});

const wood=mat(0xb68c60);
const dark=mat(0x293442);
const white=mat(0xe5e9e9);
const glass=mat(0x8bd3e9,.19);
const blue=mat(0x34718b);
const oak=mat(0x9b7654);
const brass=mat(0xbda477);
const black=mat(0x202a32);
const paper=mat(0xf4f1e8);

const warm=new T.MeshStandardMaterial({
 color:0xfff1d5,
 emissive:0xffe3b0,
 emissiveIntensity:.5
});

function mesh(geo,m,x,y,z,parent=scene){
 const a=new T.Mesh(geo,m);
 a.position.set(x,y,z);
 a.castShadow=!m.transparent;
 a.receiveShadow=true;
 parent.add(a);
 return a;
}

function box(x,y,z,w,h,d,m,p){
 return mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
}

// OFIS ZEMINI VE DUVARLAR

box(0,-.2,0,24,.4,19,mat(0xc4b49d));

for(let i=0;i<24;i++){
 box(i-11.5,.015,0,.97,.025,18.9,
 mat(i%2?0xd5c5ad:0xcdbca3));
}

box(0,1.6,-9.5,24,3.2,.15,white);
box(-12,1.6,0,.15,3.2,19,white);

for(let x=-10;x<12;x+=4){
 box(x,1.9,-9.39,3.2,1.7,.08,blue);
}

function wall(x,z,w,d){
 box(x,1.35,z,w,2.7,d,glass);
 box(x,.08,z,w,.16,d,dark);
 box(x,2.7,z,w,.09,d,dark);
}

function room(x,w){
 wall(x,-3.7,w-1.3,.07);
 wall(x+w/2,-6.6,.07,5.8);

 for(const xx of [x-w/2,x+w/2]){
  box(xx,1.35,-3.7,.08,2.7,.08,dark);
 }
}

room(-8,7);
room(0,8);
room(8,7);

const labels=[];
const targets=[];
const furniture=[];
const people=[];
const rigs=[];
const failures=[];

const SEAT_DISTANCE=.90;
const HIP_HEIGHT=.56;

// PERSONEL ETIKETLERI

function label(id,title,x,y,z){
 const b=document.createElement('button');
 b.className='label';

 const person=window.officeStaff?.find(s=>s[0]===id);

 if(person){
  b.textContent=person[1];

  const role=document.createElement('small');
  role.textContent=person[2];
  b.append(role);

  const status=document.createElement('small');
  status.className='status';
  b.append(status);
 }else{
  b.textContent=title;
 }

 b.onclick=()=>window.inspect?.(id);
 host.append(b);

 labels.push({
  id,b,
  v:new T.Vector3(x,y,z)
 });
}

// MASALAR VE SANDALYELER

function chair(x,z,angle=0){
 furniture.push({
  kind:'chair',
  x,z,
  angle:angle+Math.PI,
  w:.76,
  h:1.05,
  d:.76
 });
}

function desk(x,z,w=2.6,angle=0){
 furniture.push({
  kind:'desk',
  x,z,
  angle:angle+Math.PI,
  w,
  h:.83,
  d:1.2
 });

 const g=new T.Group();

 g.position.set(x,0,z);
 g.rotation.y=angle;
 scene.add(g);

 box(0,1.11,-.25,.75,.45,.08,dark,g);
 box(0,1.11,-.20,.68,.36,.03,blue,g);
 box(0,.94,-.25,.07,.18,.10,dark,g);

 box(0,.86,.24,.65,.035,.22,dark,g);

 box(w/2-.25,.94,.1,.15,.2,.15,white,g);
 box(-w/2+.35,.87,.1,.3,.035,.35,paper,g);

 chair(
  x+Math.sin(angle)*SEAT_DISTANCE,
  z+Math.cos(angle)*SEAT_DISTANCE,
  angle
 );
}

// GERCEK INSAN MODELLERI

function human(x,z,f,id,angle=Math.PI){
 const g=new T.Group();

 g.position.set(x,0,z);
 g.rotation.y=angle;
 g.userData.id=id;

 scene.add(g);
 targets.push(g);

 people.push({
  g,id,
  key:f?(id==='design'?'carla':'claudia'):'eric'
 });

 return g;
}

const employees=[
 ['software','Yazılım',-8,0,false],
 ['design','Tasarım',0,0,true],
 ['research','Araştırma',8,0,false],
 ['security','Güvenlik',-8,4,false],
 ['testing','Test',0,4,false],
 ['marketing','Pazarlama',8,4,false],
 ['finance','Finans',4,7,false]
];

for(const [id,n,x,z,f] of employees){

 desk(x,z);

 human(x,z+SEAT_DISTANCE,f,id);

 label(id,n,x,1.85,z+SEAT_DISTANCE);

 box(x-1.5,.9,z,.07,1.8,2.4,mat(0x8196a4));
 box(x,.99,z-.67,2.8,.55,.07,mat(0x8196a4));

 box(x+1.5,.55,z,.055,1.1,1.8,glass);
 box(x-1.5,1.82,z,.08,.04,2.4,dark);

 box(x+1.05,.34,z-.1,.46,.65,.56,white);

 for(let k=0;k<3;k++){
  box(x+1.05,.18+k*.19,z+.19,.22,.025,.035,black);
 }

 box(x,2.55,z,2.1,.055,.12,warm);
}

// PATRON ODASI

desk(-8,-6.1,3.6,Math.PI);

human(
 -8,
 -6.1-SEAT_DISTANCE,
 false,
 'boss',
 0
);

label(
 'boss',
 'Patron',
 -8,
 1.85,
 -6.1-SEAT_DISTANCE
);

// GENEL MUDUR ODASI

desk(0,-6.1,3.6,Math.PI);

human(
 0,
 -6.1-SEAT_DISTANCE,
 false,
 'ceo',
 0
);

label(
 'ceo',
 'Genel Müdür',
 0,
 1.85,
 -6.1-SEAT_DISTANCE
);

// YONETIM KURULU

box(8,.83,-6.6,4.4,.15,2,wood);
box(8,.4,-6.6,.5,.8,.5,dark);

for(let x=6.5;x<=9.5;x+=1){
 chair(x,-5.2,0);
 chair(x,-8,Math.PI);
}

label(
 'meeting',
 'Kolpa Holding - Yönetim Kurulu',
 8,2.9,-6.5
);

const meetingScreen=box(
 8,1.65,-9.32,3.8,1.7,.09,dark
);

meetingScreen.userData.id='meeting';
targets.push(meetingScreen);

box(8,1.65,-9.25,3.55,1.45,.025,blue);

const meetingTable=box(
 8,.92,-6.6,4.35,.025,1.95,wood
);

meetingTable.userData.id='meeting';
targets.push(meetingTable);

// MIMARI DETAYLAR

const carpet=mat(0x52636b);

for(const x of [-8,0,8]){

 box(x,.035,-6.5,6.4,.035,5.2,carpet);

 for(const z of [-9.25,-3.75]){
  for(let dx=-3;dx<=3;dx+=1.5){
   box(x+dx,1.35,z,.045,2.7,.065,dark);
  }
 }

 box(x,2.65,-3.7,6.5,.07,.09,dark);
 box(x,2.65,-6.5,3.8,.06,.15,warm);
 box(x,2.65,-7.7,3.8,.06,.15,warm);
}

for(const x of [-8,0]){

 box(x-2.5,.55,-8.7,1.4,1.1,.55,wood);

 for(let j=0;j<3;j++){
  box(x-2.5,.25+j*.32,-8.4,1.15,.035,.04,brass);
 }

 chair(x-.8,-4.7,0);
 chair(x+.8,-4.7,0);
}

for(let i=0;i<22;i++){
 box(-11.87,1.5,-8.8+i*.19,.09,2.9,.09,oak);
}

for(let i=0;i<18;i++){
 box(-10.5+i*1.2,.025,6.25,1.15,.015,.08,brass);
}

// MODEL YUKLEYICILERI

const fbx=new FBXLoader();
const gltf=new GLTFLoader();
const tex=new T.TextureLoader();

function fit(obj,w,h,d){

 obj.updateMatrixWorld(true);

 const b=new T.Box3().setFromObject(obj);
 const s=b.getSize(new T.Vector3());

 obj.scale.multiplyScalar(
  h/Math.max(s.y,.001)
 );

 obj.updateMatrixWorld(true);

 const bb=new T.Box3().setFromObject(obj);
 const cc=bb.getCenter(new T.Vector3());

 obj.position.add(
  new T.Vector3(-cc.x,-bb.min.y,-cc.z)
 );

 return obj;
}

function shadows(obj){
 obj.traverse(o=>{
  if(o.isMesh){
   o.castShadow=true;
   o.receiveShadow=true;
  }
 });
}

async function loadFurniture(kind){

 try{

  const a=(await gltf.loadAsync(
   './assets/'+kind+'.glb'
  )).scene;

  for(const f of furniture.filter(v=>v.kind===kind)){

   const g=new T.Group();

   g.position.set(f.x,0,f.z);
   g.rotation.y=f.angle;

   scene.add(g);

   const o=fit(
    a.clone(true),
    f.w,f.h,f.d
   );

   if(kind==='desk'){

    const b=new T.Box3().setFromObject(o);
    const s=b.getSize(new T.Vector3());

    const wrap=new T.Group();
    wrap.add(o);

    wrap.scale.set(
     f.w/Math.max(s.x,.001),
     1,
     f.d/Math.max(s.z,.001)
    );

    g.add(wrap);

   }else{

    g.add(o);

   }

   shadows(g);
  }

 }catch(e){

  failures.push(kind);
  console.error(kind,e);

 }
}

// DEKORASYON

async function loadDecor(kind,placements){

 try{

  const base=(await gltf.loadAsync(
   './assets/'+kind+'.glb'
  )).scene;

  for(const [x,z,w,h,d,angle] of placements){

   const o=base.clone(true);

   o.updateMatrixWorld(true);

   const b=new T.Box3().setFromObject(o);
   const size=b.getSize(new T.Vector3());

   const rotated=Math.abs(Math.sin(angle))>.9;

   const localW=rotated?d:w;
   const localD=rotated?w:d;

   let factor;

   if(kind==='rug'){

    factor=Math.min(
     localW/Math.max(size.x,.001),
     localD/Math.max(size.z,.001)
    );

   }else{

    factor=Math.min(
     localW/Math.max(size.x,.001),
     h/Math.max(size.y,.001),
     localD/Math.max(size.z,.001)
    );

   }

   o.scale.multiplyScalar(factor);
   o.updateMatrixWorld(true);

   const bb=new T.Box3().setFromObject(o);
   const c=bb.getCenter(new T.Vector3());

   o.position.add(
    new T.Vector3(-c.x,-bb.min.y,-c.z)
   );

   const g=new T.Group();

   g.position.set(x,.045,z);
   g.rotation.y=angle;

   g.add(o);
   scene.add(g);

   shadows(g);

  }

 }catch(e){

  failures.push(kind);
  console.error('Dekor:',kind,e);

 }
}

// KARAKTER ISKELETLERI

const mapping={
 hip:'Hips',
 spine_01:'Spine',
 spine_02:'Spine1',
 spine_03:'Spine2',
 neck:'Neck',
 head:'Head'
};

for(const [s,side] of [['l','Left'],['r','Right']]){

 for(const [a,b] of Object.entries({
  shoulder:'Shoulder',
  upperarm:'Arm',
  lowerarm:'ForeArm',
  hand:'Hand',
  upperleg:'UpLeg',
  lowerleg:'Leg',
  foot:'Foot',
  ball:'ToeBase'
 })){

  mapping[a+'_'+s]=side+b;

 }
}

function bones(obj){

 const m={};

 obj.traverse(o=>{

  if(o.isBone){

   m[o.name.replace(/^.*[:|]/,'')
    .replace(/^mixamorig/,'')]=o;

  }

 });

 return m;
}

function worldQ(o){
 return o.getWorldQuaternion(new T.Quaternion());
}

function restMap(m){

 return Object.fromEntries(
  Object.entries(m).map(([k,o])=>[k,worldQ(o)])
 );

}

let motion=null;
let typingMotion=null;

// ANIMASYONLAR

async function loadMotion(kind='idle'){

 try{

  const src=await fbx.loadAsync(
   './assets/'+kind+'.fbx'
  );

  const sb=bones(src);

  src.updateMatrixWorld(true);

  const rest=restMap(sb);
  const mixer=new T.AnimationMixer(src);

  if(!src.animations.length){
   throw Error('Animasyon yok');
  }

  mixer.clipAction(src.animations[0]).play();

  const m={src,sb,rest,mixer};

  if(kind==='typing'){
   typingMotion=m;
  }else{
   motion=m;
  }

 }catch(e){

  failures.push(kind+' animasyonu');
  console.error(e);

 }
}

// INSAN MODELLERI VE DOKULAR

async function loadPerson(key){

 try{

  const a=await fbx.loadAsync(
   './assets/'+key+'/model.fbx'
  );

  const color=await tex.loadAsync(
   './assets/'+key+'/color.jpg'
  );

  color.colorSpace=T.SRGBColorSpace;

  let normal=null;

  try{

   normal=await tex.loadAsync(
    './assets/'+key+'/normal.jpg'
   );

  }catch(e){

   console.warn('Normal doku yok:',key);

  }

  a.traverse(o=>{

   if(o.isMesh){

    o.material=new T.MeshStandardMaterial({
     map:color,
     normalMap:normal,
     roughness:.82,
     side:T.DoubleSide
    });

   }

  });

  for(const p of people.filter(v=>v.key===key)){

   const o=clone(a);

   fit(o,1,1.75,1);

   p.g.add(o);
   shadows(o);

   p.g.updateMatrixWorld(true);

   const tb=bones(o);
   const rest=restMap(tb);

   rigs.push({p,o,tb,rest});

  }

 }catch(e){

  failures.push(key);
  console.error(key,e);

 }
}

// OTURMA VE CALISMA ANIMASYONU

function pose(){

 if(!motion)return;

 for(const r of rigs){

  const {p,tb,rest}=r;

  const active=
   window.officeStatus?.[p.id]==='Görev atandı'
   &&typingMotion
   ?typingMotion:motion;

  active.src.updateMatrixWorld(true);

  for(const [target,source] of Object.entries(mapping)){

   const t=tb[target];
   const s=active.sb[source];

   if(!t||!s||!active.rest[source])continue;

   const delta=worldQ(s).multiply(
    active.rest[source].clone().invert()
   );

   const yaw=p.g.getWorldQuaternion(
    new T.Quaternion()
   );

   delta.premultiply(yaw)
    .multiply(yaw.clone().invert());

   const desired=delta.multiply(rest[target]);

   const parentQ=worldQ(t.parent);

   t.quaternion.copy(
    parentQ.invert().multiply(desired)
   );

   t.updateMatrixWorld(true);

  }

  if(tb.hip){

   const hip=tb.hip.getWorldPosition(
    new T.Vector3()
   );

   p.g.position.y+=HIP_HEIGHT-hip.y;

   p.g.updateMatrixWorld(true);

  }

 }
}

// TIKLANABILIR PERSONEL VE ODALAR

const ray=new T.Raycaster();
const pointer=new T.Vector2();

let down;

renderer.domElement.addEventListener(
 'pointerdown',e=>{
  down=[e.clientX,e.clientY];
 }
);

renderer.domElement.addEventListener(
 'pointerup',e=>{

  if(!down||
   Math.hypot(
    e.clientX-down[0],
    e.clientY-down[1]
   )>7)return;

  const r=renderer.domElement.getBoundingClientRect();

  pointer.set(
   (e.clientX-r.left)/r.width*2-1,
   -(e.clientY-r.top)/r.height*2+1
  );

  ray.setFromCamera(pointer,camera);

  const hits=ray.intersectObjects(targets,true);

  if(hits.length){

   let o=hits[0].object;

   while(o&&!o.userData.id)o=o.parent;

   if(o)window.inspect?.(o.userData.id);

  }

 }
);

// KAMERA VE EKRAN

function resize(){

 if(!host.clientWidth||!host.clientHeight)return;

 renderer.setSize(
  host.clientWidth,
  host.clientHeight
 );

 camera.aspect=host.clientWidth/host.clientHeight;

 camera.updateProjectionMatrix();

}

new ResizeObserver(resize).observe(host);

resize();

const zin=document.getElementById('zin');
const zout=document.getElementById('zout');
const reset=document.getElementById('reset');

if(zin)zin.onclick=()=>{

 camera.position.lerp(controls.target,.15);

};

if(zout)zout.onclick=()=>{

 camera.position.sub(controls.target)
  .multiplyScalar(1.18)
  .add(controls.target);

};

if(reset)reset.onclick=()=>{

 camera.position.set(18,25,28);

 controls.target.set(0,0,0);

 controls.update();

};

const clock=new T.Clock();

function tick(){

 requestAnimationFrame(tick);

 const dt=Math.min(clock.getDelta(),.05);

 if(motion){

  motion.mixer.update(dt);

  if(typingMotion)typingMotion.mixer.update(dt);

  pose();

 }

 controls.update();

 renderer.render(scene,camera);

 for(const l of labels){

  const st=l.b.querySelector('.status');

  if(st){

   const t=window.officeStatus?.[l.id]
    ||'Görev bekliyor';

   st.textContent='● '+t;

   st.style.color=t==='Görev atandı'
    ?'#62db9a':'#f3c75b';

  }

  const v=l.v.clone().project(camera);

  l.b.style.left=
   (v.x*.5+.5)*host.clientWidth+'px';

  l.b.style.top=
   (-v.y*.5+.5)*host.clientHeight+'px';

  l.b.style.display=v.z<1?'block':'none';

 }

}

requestAnimationFrame(tick);

// V9 FINAL DEKORASYON YERLESIMI

const assetStatus=document.getElementById('assetStatus');

if(assetStatus){

 assetStatus.textContent='3D Ofis V9 yükleniyor...';

}

Promise.all([

 // Gercek agac modelleri

 loadDecor('tree',[
  [-11,-2.7,1.8,2.8,1.8,0],
  [11,-2.7,1.8,2.8,1.8,0],
  [-11,8,1.8,2.8,1.8,0],
  [11,7.8,1.8,2.8,1.8,0],
  [-10.5,-8,1.4,2.4,1.4,0]
 ]),

 // Sehpa

 loadDecor('table',[
  [-4.5,6.5,1.8,.75,1.2,0]
 ]),

 // Koltuk ofise bakiyor

 loadDecor('couch',[
  [-4.5,8.2,4.4,1.8,2.4,Math.PI]
 ]),

 // Mutfak ofise bakiyor

 loadDecor('kitchen',[
  [-10.4,6.1,2.7,2.8,4.2,-Math.PI/2]
 ]),

 // Halilar

 loadDecor('rug',[
  [-4.5,7.3,5.3,.12,4,0],
  [-8,-6.5,5.5,.12,4.5,0]
 ]),

 loadFurniture('desk'),
 loadFurniture('chair'),

 loadMotion(),
 loadMotion('typing'),

 ...['eric','carla','claudia'].map(loadPerson)

]).then(()=>{

 if(assetStatus){

  assetStatus.textContent=failures.length

   ?'Bazı varlıklar yüklenemedi: '+failures.join(', ')

   :'3D Ofis V9 - Final';

 }

});

// V11 - CLEAN OFFICE

function cleanOfficeV11() {

  if (assetStatus.textContent.includes('yükleniyor')) {
    requestAnimationFrame(cleanOfficeV11);
    return;
  }

  const stations = [
    ...employees.map(e => ({
      id: e[0],
      x: e[2],
      z: e[3],
      dir: 1
    })),
    {id:'boss', x:-8, z:-6.1, dir:-1},
    {id:'ceo', x:0, z:-6.1, dir:-1}
  ];

  for (const s of stations) {

    const person = people.find(p => p.id === s.id);

    // Yapay masa aksesuarlarini tamamen kaldir

    for (const obj of [...scene.children]) {

      if (
        obj.isGroup &&
        !obj.userData.id &&
        Math.abs(obj.position.x-s.x)<0.02 &&
        Math.abs(obj.position.z-s.z)<0.02 &&
        obj.children.length>0 &&
        obj.children.every(c =>
          c.isMesh &&
          c.geometry?.type==='BoxGeometry'
        )
      ) {
        scene.remove(obj);
      }

      // Yapay dolaplar ve aydinlatmalar

      if (
        obj.isMesh &&
        obj.geometry?.type==='BoxGeometry'
      ) {

        const dx=Math.abs(obj.position.x-s.x);
        const dz=Math.abs(obj.position.z-s.z);

        if (obj.material===warm) {
          scene.remove(obj);
          continue;
        }

        if (
          dx<1.5 &&
          dz<0.5 &&
          dx>0.8 &&
          obj.position.y<0.8 &&
          (obj.material===white ||
           obj.material===black)
        ) {
          scene.remove(obj);
        }
      }
    }

    // Sandalye ve karakter hizalamasi

    const seatZ=s.z+s.dir*0.85;

    for (const obj of scene.children) {

      if (
        obj.isGroup &&
        !obj.userData.id &&
        Math.abs(obj.position.x-s.x)<0.03
      ) {

        const distance=
          (obj.position.z-s.z)*s.dir;

        if (distance>0.65 && distance<1.4) {
          obj.position.z=seatZ;
        }
      }
    }

    if (person) {
      person.g.position.z=seatZ;
    }

    const l=labels.find(v=>v.id===s.id);

    if(l) {
      l.v.z=seatZ;
    }
  }

  // Koltuk ve mutfak yonleri

  for (const obj of scene.children) {

    if (!obj.isGroup || obj.userData.id) continue;

    const x=obj.position.x;
    const z=obj.position.z;

    if (
      Math.abs(x+4.5)<0.02 &&
      Math.abs(z-8.2)<0.02
    ) {
      obj.rotation.y=Math.PI;
    }

    if (
      Math.abs(x+10.4)<0.02 &&
      Math.abs(z-6.1)<0.02
    ) {
      obj.rotation.y=-Math.PI/2;
    }
  }

  camera.position.set(23,29,33);
  controls.target.set(0,0,0);
  controls.update();

  if (!assetStatus.textContent.includes('yüklenemedi')) {
    assetStatus.textContent='3D Ofis V11 - Clean Office';
  }
}

requestAnimationFrame(cleanOfficeV11);
function rotateCouchFinal() {
  if (assetStatus.textContent.includes('yükleniyor')) {
    requestAnimationFrame(rotateCouchFinal);
    return;
  }

  for (const obj of scene.children) {
    if (
      obj.isGroup &&
      Math.abs(obj.position.x + 4.5) < 0.02 &&
      Math.abs(obj.position.z - 8.2) < 0.02
    ) {
      obj.rotation.y = Math.PI * 1.5;;
    }
  }
}

requestAnimationFrame(rotateCouchFinal);
