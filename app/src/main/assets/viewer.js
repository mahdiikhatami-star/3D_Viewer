import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const stage=document.querySelector('#stage'), status=document.querySelector('#status'), info=document.querySelector('#info');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x101318);
const camera=new THREE.PerspectiveCamera(45,1,.01,10000);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.NoToneMapping;
renderer.toneMappingExposure=1;
renderer.domElement.style.touchAction='none';
renderer.domElement.style.userSelect='none';
stage.appendChild(renderer.domElement);

const hemi=new THREE.HemisphereLight(0xffffff,0xb8b8c2,1.8); scene.add(hemi);
const ambient=new THREE.AmbientLight(0xffffff,1.35); scene.add(ambient);
const key=new THREE.DirectionalLight(0xffffff,2.0); key.position.set(4,7,5); scene.add(key);
const fill=new THREE.DirectionalLight(0xffffff,1.4); fill.position.set(-4,2,-5); scene.add(fill);
const frontFill=new THREE.DirectionalLight(0xffffff,0.9); frontFill.position.set(0,1,-7); scene.add(frontFill);
const undersideFill=new THREE.DirectionalLight(0xffffff,2.2); undersideFill.position.set(0,-7,0); scene.add(undersideFill);

const controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;
controls.dampingFactor=.06;
controls.enableRotate=true;
// Explicit touch mapping: one finger rotates; two fingers pan/zoom.
controls.touches.ONE=THREE.TOUCH.ROTATE;
controls.touches.TWO=THREE.TOUCH.DOLLY_PAN;
let current=null, spinning=false, bg=0, unlit=false;
const originalMaterials=new Map();
function makeUnlitMaterial(material){
  return new THREE.MeshBasicMaterial({
    name: material.name ? material.name+' (unlit diagnostic)' : 'Unlit diagnostic',
    color: material.color ? material.color.clone() : new THREE.Color(0xffffff),
    map: material.map || null,
    alphaMap: material.alphaMap || null,
    transparent: material.transparent,
    opacity: material.opacity,
    alphaTest: material.alphaTest,
    side: material.side,
    vertexColors: material.vertexColors,
    depthWrite: material.depthWrite
  });
}
function setUnlitMode(enabled){
  if(!current)return;
  unlit=enabled;
  current.traverse(obj=>{
    if(!obj.isMesh)return;
    if(enabled){
      if(!originalMaterials.has(obj)) originalMaterials.set(obj,obj.material);
      obj.material=Array.isArray(obj.material)?obj.material.map(makeUnlitMaterial):makeUnlitMaterial(obj.material);
    }else if(originalMaterials.has(obj)){
      const old=originalMaterials.get(obj); obj.material=old; originalMaterials.delete(obj);
    }
  });
  document.querySelector('#unlit').textContent='Unlit test: '+(unlit?'on':'off');
  status.textContent=unlit?'Unlit diagnostic view':'Lit material view';
}
function resize(){const w=stage.clientWidth,h=stage.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
new ResizeObserver(resize).observe(stage); resize();
function frame(){requestAnimationFrame(frame);if(spinning&&current)current.rotation.y+=.005;controls.update();renderer.render(scene,camera)}frame();

function loadFile(file){
  if(!file)return;
  if(file.size>200*1024*1024){status.textContent='File too large (max 200 MB)';return}
  status.textContent='Loading…';
  const url=URL.createObjectURL(file);
  new GLTFLoader().load(url,g=>{
    if(current)scene.remove(current);
    current=g.scene; scene.add(current); originalMaterials.clear(); unlit=false;
    const box=new THREE.Box3().setFromObject(current),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
    current.position.sub(center);
    const max=Math.max(size.x,size.y,size.z)||1;
    camera.position.set(max*1.6,max*1.2,max*1.8); camera.near=max/1000; camera.far=max*100; camera.updateProjectionMatrix();
    controls.target.set(0,0,0); controls.update();
    let meshes=0,materials=0,textures=0;
    current.traverse(obj=>{
      if(!obj.isMesh)return;
      meshes++;
      const list=Array.isArray(obj.material)?obj.material:[obj.material];
      materials+=list.length;
      list.forEach(m=>{if(m&&(m.map||m.normalMap||m.roughnessMap||m.metalnessMap))textures++});
    });
    document.querySelector('#empty').style.display='none';
    document.querySelector('#unlit').textContent='Unlit test: off';
    info.textContent=file.name+' · '+size.x.toFixed(3)+' × '+size.y.toFixed(3)+' × '+size.z.toFixed(3)+' units · '+(file.size/1048576).toFixed(1)+' MB · '+meshes+' meshes / '+materials+' materials';
    status.textContent='Loaded · '+textures+' textured materials';
    URL.revokeObjectURL(url);
  },undefined,e=>{status.textContent='Could not load GLB';URL.revokeObjectURL(url);console.error(e)});
}
document.querySelector('#open').onclick=()=>document.querySelector('#file').click();
document.querySelector('#file').onchange=e=>{loadFile(e.target.files[0]);e.target.value=''};
document.querySelector('#reset').onclick=()=>{
  if(!current)return;
  const b=new THREE.Box3().setFromObject(current),s=b.getSize(new THREE.Vector3()),m=Math.max(s.x,s.y,s.z)||1;
  camera.position.set(m*1.6,m*1.2,m*1.8); controls.target.set(0,0,0); controls.update();
};
document.querySelector('#spin').onclick=e=>{spinning=!spinning;e.target.textContent='Auto rotate: '+(spinning?'on':'off')};
document.querySelector('#shot').onclick=()=>{const a=document.createElement('a');a.download='3d-viewer.png';a.href=renderer.domElement.toDataURL('image/png');a.click()};
document.querySelector('#bg').onclick=()=>{bg=(bg+1)%3;scene.background=new THREE.Color([0x101318,0xeeeeee,0x526174][bg])};
document.querySelector('#unlit').onclick=()=>setUnlitMode(!unlit);
