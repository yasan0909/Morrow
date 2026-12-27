import * as THREE from "https://esm.sh/three@0.170.0";
const palette = {
 "horse-gold":["#e8ad35","#ffdc75","#75451b"],"horse-bat":["#29233f","#9a5cff","#120e20"],
 "horse-ramadan":["#142d5c","#e9c56c","#2768a5"],"horse-gladiator":["#7e302b","#c88a45","#341b1b"],
 "horse-monochrome":["#eeeeef","#3c414b","#17191f"],"horse-emerald":["#087b5c","#66e0a6","#064232"],
 "horse-rose":["#ef91bb","#ffd0e3","#9b416c"],"horse-ice":["#78c9ee","#e2fbff","#327cae"],
 "horse-neon":["#3bdfce","#fb4bc5","#152a43"],"horse-shadow":["#302b47","#9a69ff","#100e1a"],
 "horse-celestial":["#4d6dbb","#f6e8a4","#1b254d"],"horse-sakura":["#e9a1c2","#ffe2ef","#9a5276"],
 "horse-samurai":["#9c3436","#e3b15b","#431b25"],"horse-pirate":["#6b4b36","#e4c18b","#252c3b"],
 "horse-candy":["#fa8bc4","#8de8e0","#b34e9a"],"horse-lava":["#302a2b","#ff783d","#161313"],
 "horse-ocean":["#159ca9","#9cf3e7","#14516a"],"horse-royal":["#673d9d","#e9c66e","#2a174b"],
 "horse-cloud":["#dce8f4","#ffffff","#92a9c5"],"horse-toxic":["#9fcb37","#d8ff68","#365219"],
 "horse-crystal":["#6e9be8","#e9f4ff","#384b9b"],"horse-copper":["#a95f36","#e6a16c","#53301f"],
 "horse-silver":["#aeb9ca","#f5f8ff","#5a6579"],"horse-forest":["#356e42","#9ed36a","#203e2a"],
 "horse-moon":["#293d7c","#d7ddff","#111b43"],"horse-sun":["#e89b27","#ffe58a","#87401b"],
 "horse-arcade":["#1e9be8","#e85bd7","#17274d"],"horse-phantom":["#b6b8d5","#ecebff","#55516f"],
 "horse-dragon":["#a84737","#f3bd65","#45212a"],"horse-unicorn":["#c28de8","#f4d5ff","#7b61c9"],
 "horse-honey":["#bd7928","#f9d56d","#653a19"],"horse-mint":["#6cc7a5","#d8fff0","#2b7c70"],
 "horse-ruby":["#a51e46","#ff91a9","#4e142c"],"horse-sapphire":["#2558b9","#a8d9ff","#14285d"],
 "horse-violet":["#7444bb","#d3a6ff","#33205e"],"horse-snow":["#d8e6f4","#ffffff","#7f9ab6"],
 "horse-halloween":["#d66b22","#ffc15b","#542b1b"],"horse-valentine":["#ec6f9c","#ffc8df","#9b315e"],
 "horse-steampunk":["#98602f","#e8bd73","#49301e"],"horse-prism":["#7d6be2","#e9c8ff","#236c83"],
 "horse-desert":["#c49a58","#f2d59a","#74502c"],"horse-royal-black":["#25232b","#e9bd53","#09090d"],
 "horse-pearl":["#e9dfd0","#fff7e8","#9f8c9b"],"horse-jade":["#22876d","#b4e5a1","#164b43"],
 "horse-comet":["#3c4c9d","#f3c7ff","#17204d"],"horse-bubblegum":["#ed83bd","#ffd7ee","#9a4f8e"],
 "horse-magma":["#4b2929","#ff9c36","#251111"],"horse-aurora":["#287b83","#b77be8","#183c58"],
 "horse-chess":["#eee9df","#282a31","#77736d"],"horse-starlight":["#26345b","#f3d9a1","#11162b"]
}; 
const mat=(c,m=.12,r=.32)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r});
function ball(parent,m,p,s,rot=[0,0,0]){const o=new THREE.Mesh(new THREE.SphereGeometry(1,28,20),m);o.position.set(...p);o.scale.set(...s);o.rotation.set(...rot);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function bar(parent,m,a,b,r1=.08,r2=r1){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const o=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,d.length(),16),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());o.castShadow=true;parent.add(o);return o}
function build(el,slug){
 const c=palette[slug]||palette["horse-gold"],coat=mat(c[0],.22,.3),mane=mat(c[1],.48,.24),armor=mat(c[2],.55,.28),hoof=mat("#29232b",.25,.3),eye=mat("#fff3d4",.1,.16),pupil=mat("#17131c",.1,.2);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.1,80);camera.position.set(-3.1,2.25,4.7);camera.lookAt(0,1.15,0);
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;el.replaceChildren(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xe5edff,0x443044,2.1));const key=new THREE.DirectionalLight(0xffe6c6,3.4);key.position.set(-3,6,5);scene.add(key);const rim=new THREE.PointLight(new THREE.Color(c[1]),22,10);rim.position.set(3,3,-2);scene.add(rim);
 const root=new THREE.Group();scene.add(root);
 // Readable, rounded toy-horse silhouette: long barrel, raised neck, muzzle, ears and four legs.
 ball(root,coat,[.05,1.18,0],[.88,.47,.43]);
 ball(root,coat,[-.57,1.42,0],[.43,.58,.36],[0,0,-.48]);
 ball(root,coat,[-.89,1.87,0],[.34,.43,.29],[0,0,-.18]);
 ball(root,coat,[-1.12,1.69,0],[.31,.2,.26],[0,0,.1]);
 ball(root,armor,[-1.29,1.69,0],[.14,.12,.205]);
 // nostrils, eyes and expressive ears on both visible sides
 for(const side of [-1,1]){
  ball(root,hoof,[-1.17,1.76,side*.205],[.035,.025,.018]);
  ball(root,eye,[-.99,1.94,side*.266],[.075,.083,.025]);
  ball(root,pupil,[-1.015,1.94,side*.287],[.035,.05,.016]);
  bar(root,coat,[-.82,2.13,side*.12],[-.91,2.39,side*.16],.09,.025);
  ball(root,armor,[-.88,2.34,side*.16],[.035,.045,.03]);
 }
 // four separate articulated legs with visible joints and broad toy hooves
 const legs=[];
 for(const x of [-.52,.62])for(const z of [-.25,.25]){
  const pivot=new THREE.Group();pivot.position.set(x,.94,z);root.add(pivot);
  const upper=ball(pivot,coat,[0,-.19,0],[.145,.29,.145]);
  bar(pivot,coat,[0,-.26,0],[.015,-.58,0],.095,.068);
  ball(pivot,armor,[.015,-.59,0],[.105,.12,.105]);
  bar(pivot,coat,[.015,-.62,0],[.025,-.79,0],.064,.052);
  ball(pivot,hoof,[.025,-.83,0],[.14,.105,.15]);
  legs.push({pivot,phase:(x<0?0:Math.PI)+(z>0?Math.PI/2:0),front:x<0});
 }
 // sculpted mane follows the neck and crest; forelock and flowing tail
 for(let i=0;i<8;i++){const t=i/7;ball(root,mane,[-.85+t*.48,2.16-t*.5,.02],[.13,.19,.16],[0,0,-.48]);}
 for(let i=0;i<4;i++)ball(root,mane,[-1.02+i*.1,2.26,.015],[.09,.16,.12],[0,0,-.45+i*.22]);
 const tail=new THREE.Group();tail.position.set(.82,1.42,0);root.add(tail);bar(tail,coat,[0,0,0],[.22,-.12,0],.09,.065);ball(tail,mane,[.3,-.23,0],[.16,.31,.16],[0,0,-.42]);ball(tail,mane,[.42,-.39,0],[.13,.19,.13],[0,0,-.65]);
 // saddle, breastplate and decorative side armor, all fitted to the body
 ball(root,armor,[.05,1.56,0],[.43,.17,.39]);ball(root,mane,[-.5,1.37,0],[.13,.34,.38],[0,0,-.35]);
 for(const side of [-1,1]){ball(root,mane,[.18,1.23,side*.39],[.28,.22,.055]);ball(root,armor,[.18,1.02,side*.39],[.16,.12,.045]);}
 // Collection-specific ornaments and distinctive idle/action loops.
 const wings=[],bats=[],lanterns=[];
 if(slug.includes("bat")){
  for(const side of [-1,1]){const w=new THREE.Group();w.position.set(.05,1.52,side*.32);root.add(w);
   const shape=new THREE.Shape();shape.moveTo(0,0);shape.quadraticCurveTo(-.12,.62,-.52,.67);shape.lineTo(-.43,.31);shape.lineTo(-.72,.38);shape.lineTo(-.58,.05);shape.lineTo(-.82,-.12);shape.lineTo(-.38,-.16);shape.lineTo(0,0);
   const membrane=new THREE.Mesh(new THREE.ShapeGeometry(shape),mat("#392452",.25,.36));membrane.material.side=THREE.DoubleSide;membrane.rotation.y=side*.15;w.add(membrane);bar(w,mane,[0,0,0],[-.5,.48,0],.025,.018);wings.push({w,side});
  }
  for(let i=0;i<4;i++){const bat= new THREE.Group();const bm=mat("#1b1429",.2,.3);ball(bat,bm,[0,0,0],[.08,.045,.11]);bar(bat,bm,[0,0,0],[-.13,.05,0],.025,.012);bar(bat,bm,[0,0,0],[.13,.05,0],.025,.012);scene.add(bat);bats.push({bat,phase:i*Math.PI/2});}
 }
 if(slug.includes("ramadan")){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.24,.045,12,48),mane);ring.position.set(-.86,2.55,0);root.add(ring);
  ball(root,mane,[.38,1.8,.0],[.07,.15,.07]);ball(root,armor,[.38,1.62,0],[.09,.12,.09]);
  for(let i=0;i<2;i++){const l=ball(root,mane,[.05+i*.38,1.87,.35],[.055,.11,.055]);lanterns.push(l)}
 }
 if(slug.includes("gladiator")||slug.includes("samurai")){
  for(const side of [-1,1]){ball(root,mane,[-.46,1.56,side*.32],[.25,.2,.12]);ball(root,armor,[.12,1.62,side*.37],[.28,.12,.07]);}
  for(let i=0;i<5;i++)ball(root,mane,[-.92+i*.1,2.38,.02],[.055,.18,.07],[0,0,-.4]);
 }
 if(slug.includes("unicorn"))bar(root,mane,[-1.02,2.16,0],[-1.2,2.52,0],.075,.012);
 if(slug.includes("gold")||slug.includes("royal")){for(let i=0;i<3;i++)ball(root,mane,[-.9+i*.12,2.4,.02],[.08,.07,.08]);}
 if(slug.includes("sakura")||slug.includes("rose")||slug.includes("valentine"))for(let i=0;i<5;i++)ball(root,mane,[-.6+i*.24,1.9,.34],[.075,.075,.035]);
 // Round premium display base
 const base=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.12,.13,56),mat("#282638",.52,.24));base.position.y=-.02;root.add(base);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.88,.018,10,72),mane);ring.rotation.x=Math.PI/2;ring.position.y=.05;root.add(ring);
 const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};const ro=new ResizeObserver(resize);ro.observe(el);resize();
 let raf=0,active=true,start=performance.now();
 const tick=now=>{if(!active)return;const t=(now-start)/1000;root.rotation.y=Math.sin(t*.42)*.12;root.position.y=.025+Math.sin(t*2.1)*.025;
  legs.forEach(({pivot,phase,front})=>pivot.rotation.z=Math.sin(t*(front?2.8:2.8)+phase)*.18);
  tail.rotation.z=Math.sin(t*2.4)*.24;tail.rotation.x=Math.sin(t*1.7)*.12;
  wings.forEach(({w,side})=>w.rotation.x=side*Math.sin(t*7.5)*.58);
  bats.forEach(({bat,phase})=>{bat.position.set(-.35+Math.sin(t*2.2+phase)*.95,1.75+Math.sin(t*3+phase)*.5,Math.cos(t*2.2+phase)*.8);bat.rotation.y=t*2+phase;});
  lanterns.forEach((l,i)=>{l.position.y=1.86+Math.sin(t*2+i)*.07});
  renderer.render(scene,camera);raf=requestAnimationFrame(tick);
 };
 const io=new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active&&!raf){start=performance.now();raf=requestAnimationFrame(tick)}else if(!active&&raf){cancelAnimationFrame(raf);raf=0}});io.observe(el);raf=requestAnimationFrame(tick);
 return ()=>{active=false;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();renderer.dispose();el.replaceChildren()};
}
export function mountHorse(el,slug){if(!el||el.dataset.mounted)return;el.dataset.mounted="1";try{return build(el,slug)}catch(e){console.error("Horse 3D preview error",e);el.dataset.mounted="";}}
