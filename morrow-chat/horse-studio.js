import * as THREE from "https://esm.sh/three@0.170.0";
import { GLTFLoader } from "https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";

const MODEL_URL = "https://mint.gg/free-3d-models/download/cartoon-horse.glb";
const FALLBACK_URL = "https://mint.gg/free-3d-models/png/cartoon-horse.png?v=2026-12-18";
const themes = {
 "horse-bat":{coat:"#30213e",glow:"#a64dff",effect:"bats"},
 "horse-gold":{coat:"#e8ad35",glow:"#ffca50",effect:"gold"},
 "horse-ramadan":{coat:"#24416d",glow:"#e7c56e",effect:"moon"},
 "horse-gladiator":{coat:"#8b3434",glow:"#e5a65b",effect:"embers"},
 "horse-monochrome":{coat:"#aeb4c2",glow:"#f2f3f8",effect:"mist"},
 "horse-emerald":{coat:"#176b56",glow:"#45efb2",effect:"spirits"},
 "horse-rose":{coat:"#d77ba7",glow:"#ffadd5",effect:"petals"},
 "horse-ice":{coat:"#72bfe9",glow:"#c5f3ff",effect:"snow"},
 "horse-neon":{coat:"#289caa",glow:"#fb57d4",effect:"neon"},
 "horse-shadow":{coat:"#393047",glow:"#a477ff",effect:"shadow"},
 "horse-celestial":{coat:"#718bd0",glow:"#fff0b0",effect:"stars"},
 "horse-sakura":{coat:"#e5a3c4",glow:"#ffd7e8",effect:"petals"},
 "horse-samurai":{coat:"#9c3436",glow:"#efbd68",effect:"embers"},
 "horse-pirate":{coat:"#79533b",glow:"#d7b77d",effect:"gold"},
 "horse-candy":{coat:"#ef8fc5",glow:"#7ce5e0",effect:"stars"},
 "horse-lava":{coat:"#4b2929",glow:"#ff713d",effect:"embers"},
 "horse-ocean":{coat:"#258b9c",glow:"#8ff5ee",effect:"bubbles"},
 "horse-royal":{coat:"#7049a4",glow:"#edcf75",effect:"gold"},
 "horse-cloud":{coat:"#dce6f3",glow:"#ffffff",effect:"clouds"},
 "horse-toxic":{coat:"#739a38",glow:"#c8ff55",effect:"spirits"},
 "horse-crystal":{coat:"#587dc8",glow:"#c6e8ff",effect:"crystals"},
 "horse-copper":{coat:"#a95f36",glow:"#e6a16c",effect:"embers"},
 "horse-silver":{coat:"#aeb9ca",glow:"#f5f8ff",effect:"stars"},
 "horse-forest":{coat:"#356e42",glow:"#9ed36a",effect:"leaves"},
 "horse-moon":{coat:"#293d7c",glow:"#d7ddff",effect:"moon"},
 "horse-sun":{coat:"#e89b27",glow:"#ffe58a",effect:"gold"},
 "horse-arcade":{coat:"#2878b5",glow:"#f05bd7",effect:"neon"},
 "horse-phantom":{coat:"#8d8ca9",glow:"#e8e4ff",effect:"mist"},
 "horse-dragon":{coat:"#a84737",glow:"#f3bd65",effect:"embers"},
 "horse-unicorn":{coat:"#c28de8",glow:"#f4d5ff",effect:"stars"},
 "horse-honey":{coat:"#bd7928",glow:"#f9d56d",effect:"gold"},
 "horse-mint":{coat:"#6cc7a5",glow:"#d8fff0",effect:"bubbles"},
 "horse-ruby":{coat:"#a51e46",glow:"#ff91a9",effect:"petals"},
 "horse-sapphire":{coat:"#2558b9",glow:"#a8d9ff",effect:"crystals"},
 "horse-violet":{coat:"#7444bb",glow:"#d3a6ff",effect:"stars"},
 "horse-snow":{coat:"#d8e6f4",glow:"#ffffff",effect:"snow"},
 "horse-halloween":{coat:"#d66b22",glow:"#ffc15b",effect:"embers"},
 "horse-valentine":{coat:"#ec6f9c",glow:"#ffc8df",effect:"petals"},
 "horse-steampunk":{coat:"#98602f",glow:"#e8bd73",effect:"gold"},
 "horse-prism":{coat:"#7d6be2",glow:"#e9c8ff",effect:"neon"},
 "horse-desert":{coat:"#c49a58",glow:"#f2d59a",effect:"sand"},
 "horse-royal-black":{coat:"#25232b",glow:"#e9bd53",effect:"shadow"},
 "horse-pearl":{coat:"#e9dfd0",glow:"#fff7e8",effect:"stars"},
 "horse-jade":{coat:"#22876d",glow:"#b4e5a1",effect:"spirits"},
 "horse-comet":{coat:"#3c4c9d",glow:"#f3c7ff",effect:"stars"},
 "horse-bubblegum":{coat:"#ed83bd",glow:"#ffd7ee",effect:"bubbles"},
 "horse-magma":{coat:"#4b2929",glow:"#ff9c36",effect:"embers"},
 "horse-aurora":{coat:"#287b83",glow:"#b77be8",effect:"neon"},
 "horse-chess":{coat:"#77736d",glow:"#f0eee7",effect:"mist"},
 "horse-starlight":{coat:"#26345b",glow:"#f3d9a1",effect:"stars"}
};
let modelPromise;
function loadBase(){
 if(!modelPromise){
  modelPromise=new GLTFLoader().loadAsync(MODEL_URL).then(g=>g.scene).catch(err=>{modelPromise=null;throw err});
 }
 return modelPromise;
}
const material=(color,metalness=.45,roughness=.28)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive:color,emissiveIntensity:.08});
function addBatWings(root,glow){
 const wingMat=new THREE.MeshStandardMaterial({color:"#29172f",emissive:glow,emissiveIntensity:.22,side:THREE.DoubleSide,roughness:.35});
 const wings=[];
 for(const side of [-1,1]){
  const shape=new THREE.Shape();shape.moveTo(0,0);shape.quadraticCurveTo(-.12,.62,-.52,.68);shape.lineTo(-.42,.34);shape.lineTo(-.72,.4);shape.lineTo(-.58,.05);shape.lineTo(-.8,-.12);shape.lineTo(-.35,-.18);shape.lineTo(0,0);
  const pivot=new THREE.Group();pivot.position.set(.03,1.18,side*.35);root.add(pivot);
  const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape),wingMat.clone());mesh.material.side=THREE.DoubleSide;mesh.scale.set(1.05,1.05,1);mesh.rotation.y=side*.15;pivot.add(mesh);wings.push({pivot,side});
 }
 return wings;
}
function addParticles(scene,color,count=34){
 const group=new THREE.Group(),geo=new THREE.BufferGeometry(),positions=[];
 for(let i=0;i<count;i++)positions.push((Math.random()-.5)*2.5,Math.random()*2.5,(Math.random()-.5)*1.8);
 geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
 const points=new THREE.Points(geo,new THREE.PointsMaterial({color,size:.045,transparent:true,opacity:.88,depthWrite:false,blending:THREE.AdditiveBlending}));
 group.add(points);scene.add(group);return group;
}
function addBats(scene,color){
 const group=new THREE.Group(),mat=material("#17101f",.2,.5);
 for(let i=0;i<5;i++){
  const g=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),mat);g.add(body);
  const shape=new THREE.Shape();shape.moveTo(0,0);shape.lineTo(-.17,.08);shape.lineTo(-.12,-.04);shape.lineTo(-.22,-.09);shape.lineTo(0,-.04);shape.lineTo(.22,-.09);shape.lineTo(.12,-.04);shape.lineTo(.17,.08);shape.closePath();
  const wings=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));g.add(wings);group.add(g);
 }
 scene.add(group);return group;
}
function build(el,slug){
 const theme=themes[slug]||themes["horse-gold"];
 const fallback=document.createElement("img");fallback.className="horse-real-fallback";fallback.src=FALLBACK_URL;fallback.alt="Stylized full-body collectible horse";fallback.loading="eager";el.replaceChildren(fallback);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(2.7,2.05,3.6);camera.lookAt(0,.92,0);
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 renderer.domElement.className="horse-real-canvas";el.append(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xeaf0ff,0x38253e,2.1));
 const key=new THREE.DirectionalLight(0xffe6c6,3.2);key.position.set(-3,6,5);scene.add(key);
 const rim=new THREE.PointLight(new THREE.Color(theme.glow),28,10);rim.position.set(2,2.7,-2);scene.add(rim);
 const stage=new THREE.Group();scene.add(stage);
 const pedestal=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.12,.12,64),material("#211f2d",.72,.23));pedestal.position.y=-.02;stage.add(pedestal);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.92,.025,12,80),new THREE.MeshStandardMaterial({color:theme.glow,emissive:theme.glow,emissiveIntensity:1.2,metalness:.7,roughness:.2}));ring.rotation.x=Math.PI/2;ring.position.y=.055;stage.add(ring);
 const aura=new THREE.Mesh(new THREE.TorusGeometry(1.18,.012,8,80),new THREE.MeshBasicMaterial({color:theme.glow,transparent:true,opacity:.55}));aura.rotation.x=Math.PI/2;aura.position.y=.08;stage.add(aura);
 const particles=addParticles(scene,theme.glow,slug==="horse-bat"?42:28);
 const bats=slug==="horse-bat"?addBats(scene,theme.glow):null;
 let wings=[];
 let active=true,raf=0,start=performance.now(),resizeObserver;
 const resize=()=>{if(!el.isConnected)return;const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};
 resizeObserver=new ResizeObserver(resize);resizeObserver.observe(el);resize();
 loadBase().then(source=>{
  if(!active)return;
  const horse=source.clone(true);
  horse.traverse(obj=>{
   if(obj.isMesh){obj.castShadow=true;obj.receiveShadow=true;
    const mats=Array.isArray(obj.material)?obj.material:[obj.material];
    obj.material=mats.map(m=>{const clone=m.clone();if(clone.color)clone.color.multiply(new THREE.Color(theme.coat));clone.metalness=Math.max(clone.metalness||0,.18);clone.roughness=Math.min(clone.roughness||.5,.42);return clone});
   }
  });
  const box=new THREE.Box3().setFromObject(horse),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
  const scale=1.75/Math.max(size.x,size.y,size.z);horse.scale.setScalar(scale);horse.position.set(-center.x*scale,-box.min.y*scale+.07,-center.z*scale);
  stage.add(horse);
  if(slug==="horse-bat")wings=addBatWings(stage,theme.glow);
  fallback.remove();
 }).catch(err=>{console.warn("Morrow horse GLB unavailable; keeping rendered fallback",err);renderer.domElement.style.display="none"});
 const tick=now=>{
  if(!active)return;const t=(now-start)/1000;
  stage.rotation.y=Math.sin(t*.42)*.12;stage.position.y=.035+Math.sin(t*1.9)*.035;
  ring.rotation.z=t*(slug==="horse-bat"?1.5:.35);aura.rotation.z=-t*.22;
  particles.rotation.y=t*.08;particles.position.y=Math.sin(t*1.3)*.06;
  if(bats){bats.children.forEach((b,i)=>{const a=t*1.7+i*Math.PI*2/5;b.position.set(Math.cos(a)*1.35,1.05+Math.sin(t*2.4+i)*.5,Math.sin(a)*.8);b.rotation.y=-a;b.rotation.z=Math.sin(t*8+i)*.22})}
  wings.forEach(({pivot,side})=>pivot.rotation.z=side*Math.sin(t*7.5)*.5);
  renderer.render(scene,camera);raf=requestAnimationFrame(tick);
 };
 const io=new IntersectionObserver(entries=>{const visible=entries[0].isIntersecting;if(visible&&!raf){start=performance.now();raf=requestAnimationFrame(tick)}else if(!visible&&raf){cancelAnimationFrame(raf);raf=0}});
 io.observe(el);raf=requestAnimationFrame(tick);
 return ()=>{active=false;cancelAnimationFrame(raf);io.disconnect();resizeObserver.disconnect();renderer.dispose();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m.dispose())}});el.replaceChildren()};
}
export function mountHorse(el,slug){
 if(!el||el.dataset.mounted)return;
 el.dataset.mounted="1";
 try{return build(el,slug)}catch(e){console.error("Horse preview error",e);el.dataset.mounted="";el.innerHTML='<img class="horse-real-fallback" src="'+FALLBACK_URL+'" alt="Stylized collectible horse">';}
}
