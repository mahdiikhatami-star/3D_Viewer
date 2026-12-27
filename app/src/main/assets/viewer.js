import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const stage=document.querySelector('#stage'), status=document.querySelector('#status'), info=document.querySelector('#info');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x101318);
const camera=new THREE.PerspectiveCamera(45,1,.01,10000); camera.position.set(3,2.5,4);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1;
stage.appendChild(renderer.domElement);
// Balanced multi-direction lighting: keep model details visible while orbiting.
scene.add(new THREE.HemisphereLight(0xffffff,0x85818a,2.4));
scene.add(new THREE.AmbientLight(0xffffff,0.75));
const key=new THREE.DirectionalLight(0xffffff,2.5); key.position.set(4,7,5); scene.add(key);
const fill=new THREE.DirectionalLight(0xffffff,1.8); fill.position.set(-4,2,-5); scene.add(fill);
const frontFill=new THREE.DirectionalLight(0xffffff,1.1); frontFill.position.set(0,1,-7); scene.add(frontFill);
const controls=new OrbitControls(camera,renderer.domElement); controls.enableDamping=true; controls.dampingFactor=.06;
let current=null, spinning=false, bg=0;
function resize(){const w=stage.clientWidth,h=stage.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}
new ResizeObserver(resize).observe(stage); resize();
function frame(){requestAnimationFrame(frame);if(spinning&&current)current.rotation.y+=.005;controls.update();renderer.render(scene,camera)}frame();
function loadFile(file){if(!file)return;if(file.size>200*1024*1024){status.textContent='File too large (max 200 MB)';return}
status.textContent='Loading…';const url=URL.createObjectURL(file);new GLTFLoader().load(url,g=>{
 if(current)scene.remove(current);current=g.scene;scene.add(current);const box=new THREE.Box3().setFromObject(current),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());current.position.sub(center);
 const max=Math.max(size.x,size.y,size.z)||1;camera.position.set(max*1.6,max*1.2,max*1.8);camera.near=max/1000;camera.far=max*100;camera.updateProjectionMatrix();controls.target.set(0,0,0);controls.update();
 document.querySelector('#empty').style.display='none';info.textContent=file.name+' · '+size.x.toFixed(3)+' × '+size.y.toFixed(3)+' × '+size.z.toFixed(3)+' units · '+(file.size/1048576).toFixed(1)+' MB';status.textContent='Loaded';URL.revokeObjectURL(url);
},undefined,e=>{status.textContent='Could not load GLB';URL.revokeObjectURL(url);console.error(e)})}
document.querySelector('#open').onclick=()=>document.querySelector('#file').click();
document.querySelector('#file').onchange=e=>loadFile(e.target.files[0]);
document.querySelector('#reset').onclick=()=>{if(!current)return;const b=new THREE.Box3().setFromObject(current),s=b.getSize(new THREE.Vector3()),m=Math.max(s.x,s.y,s.z)||1;camera.position.set(m*1.6,m*1.2,m*1.8);controls.target.set(0,0,0);controls.update()};
document.querySelector('#spin').onclick=e=>{spinning=!spinning;e.target.textContent='Auto rotate: '+(spinning?'on':'off')};
document.querySelector('#shot').onclick=()=>{const a=document.createElement('a');a.download='3d-viewer.png';a.href=renderer.domElement.toDataURL('image/png');a.click()};
document.querySelector('#bg').onclick=()=>{bg=(bg+1)%3;scene.background=new THREE.Color([0x101318,0xeeeeee,0x526174][bg])};
