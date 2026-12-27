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

const mat = (color, metalness=.12, roughness=.32) => new THREE.MeshStandardMaterial({color,metalness,roughness});
function ellipsoid(parent, material, pos, scale, rot=[0,0,0]) {
 const m=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),material);
 m.position.set(...pos);m.scale.set(...scale);m.rotation.set(...rot);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function link(parent, material, a, b, radius=.095) {
 const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),d=new THREE.Vector3().subVectors(vb,va);
 const m=new THREE.Mesh(new THREE.CylinderGeometry(radius*.78,radius,d.length(),12),material);
 m.position.copy(va).add(vb).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.castShadow=true;parent.add(m);return m;
}
function build(el, slug) {
 const colors=palette[slug]||palette["horse-gold"], coat=mat(colors[0],.28,.27), accent=mat(colors[1],.68,.22), dark=mat(colors[2],.22,.3), black=mat("#17151d",.1,.38), eye=mat("#fff3d4",.2,.18);
 const scene=new THREE.Scene();scene.background=null;
 const camera=new THREE.PerspectiveCamera(33,1,.1,100);camera.position.set(3.2,2.4,5.3);camera.lookAt(0,1.05,0);
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
 el.replaceChildren(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xdce9ff,0x38243f,2.1));
 const key=new THREE.DirectionalLight(0xffe6c1,3.2);key.position.set(3,5,4);scene.add(key);
 const rim=new THREE.PointLight(new THREE.Color(colors[1]),18,9);rim.position.set(-3,2,1);scene.add(rim);
 const root=new THREE.Group();scene.add(root);
 // Compact, toy-like full-body horse proportions.
 ellipsoid(root,coat,[0,1.08,0],[.57,.43,.98]);
 ellipsoid(root,coat,[0,1.48,-.58],[.34,.62,.34],[.32,0,0]);
 ellipsoid(root,coat,[0,1.91,-.76],[.29,.34,.31],[.22,0,0]);
 ellipsoid(root,coat,[0,1.78,-1.02],[.25,.18,.27]);
 ellipsoid(root,dark,[-.17,2.12,-.83],[.085,.22,.09],[0,0,-.18]);
 ellipsoid(root,dark,[.17,2.12,-.83],[.085,.22,.09],[0,0,.18]);
 ellipsoid(root,black,[-.265,1.98,-.88],[.045,.055,.035]);ellipsoid(root,eye,[-.278,1.99,-.9],[.018,.024,.014]);
 ellipsoid(root,black,[.265,1.98,-.88],[.045,.055,.035]);ellipsoid(root,eye,[.278,1.99,-.9],[.018,.024,.014]);
 // Four short, rounded legs with hoofs and pivot joints.
 const legs=[];
 for(const x of [-.34,.34]) for(const z of [-.66,.62]){
  const pivot=new THREE.Group();pivot.position.set(x,.88,z);root.add(pivot);
  link(pivot,coat,[0,0,0],[0,-.52,0],.105);
  ellipsoid(pivot,coat,[0,-.52,0],[.12,.15,.13]);
  link(pivot,dark,[0,-.53,0],[0,-.77,0],.075);
  ellipsoid(pivot,accent,[0,-.79,.015],[.14,.095,.16]);
  legs.push({pivot,phase:(x>0?Math.PI:0)+(z>0?Math.PI/2:0)});
 }
 // Sculpted mane, forelock and tail.
 for(let i=0;i<7;i++)ellipsoid(root,accent,[(i-3)*.075,1.85+(i%2)*.11,-.57-i*.075],[.09,.22,.13],[0,0,(i-3)*-.16]);
 for(let i=0;i<4;i++)ellipsoid(root,accent,[(i-1.5)*.09,2.17,-.76],[.075,.18,.08],[0,0,(i-1.5)*-.24]);
 const tail=new THREE.Group();tail.position.set(0,1.28,.82);root.add(tail);
 link(tail,accent,[0,0,0],[.04,-.12,.34],.105);ellipsoid(tail,accent,[.08,-.2,.42],[.16,.22,.25],[.5,0,.2]);
 // Toy tack and armor accents.
 ellipsoid(root,accent,[0,1.38,-.2],[.59,.13,.43]);
 ellipsoid(root,dark,[0,1.48,-.22],[.48,.06,.36]);
 for(const x of [-.42,.42])ellipsoid(root,accent,[x,1.1,-.04],[.09,.22,.18],[0,0,x>0?-.2:.2]);
 // Optional theme-specific ornament.
 if(slug.includes("bat")) {
  for(const side of [-1,1]) {
   const wing=new THREE.Group();wing.position.set(side*.38,1.48,.08);root.add(wing);
   const membrane=mat("#4b2d70",.18,.4);
   const shape=new THREE.Shape();shape.moveTo(0,0);shape.quadraticCurveTo(side*.55,.55,side*.9,.16);shape.lineTo(side*.72,-.05);shape.lineTo(side*.52,.08);shape.lineTo(side*.32,-.13);shape.lineTo(0,0);
   const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape),membrane);mesh.rotation.y=side*.16;wing.add(mesh);
   link(wing,accent,[0,0,0],[side*.82,.18,0],.025);wing.userData.batWing=true;root.userData.wings=(root.userData.wings||[]).concat(wing);
  }
  for(let i=0;i<5;i++){const bat=ellipsoid(root,dark,[Math.sin(i*2)*.8,1.8+(i%3)*.2,Math.cos(i*2)*.6],[.09,.035,.16]);bat.userData.bat=true;}
 }
 if(slug.includes("ramadan")) {
  const moon=ellipsoid(root,accent,[.02,2.42,-.75],[.12,.18,.045]);moon.rotation.z=.4;
  for(let i=0;i<3;i++)ellipsoid(root,accent,[(i-1)*.25,1.6,-1.12],[.045,.12,.045]);
 }
 if(slug.includes("gladiator")||slug.includes("samurai")) {
  for(const side of [-1,1]){ellipsoid(root,accent,[side*.42,1.22,-.48],[.2,.22,.24],[0,0,side*.2]);ellipsoid(root,dark,[side*.43,1.36,-.45],[.13,.08,.17]);}
  for(let i=0;i<5;i++)ellipsoid(root,accent,[(i-2)*.08,2.25,-.72],[.045,.18,.05],[0,0,(i-2)*-.2]);
 }
 if(slug.includes("unicorn"))link(root,accent,[0,2.12,-1.04],[0,2.48,-1.3],.06);
 if(slug.includes("gold")||slug.includes("royal"))ellipsoid(root,accent,[0,2.25,-.76],[.22,.08,.16]);
 // Floating display plinth.
 const plinth=new THREE.Mesh(new THREE.CylinderGeometry(.9,.98,.12,48),mat("#252535",.55,.25));plinth.position.y=-.04;root.add(plinth);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.78,.018,8,64),accent);ring.rotation.x=Math.PI/2;ring.position.y=.035;root.add(ring);
 const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
 const ro=new ResizeObserver(resize);ro.observe(el);resize();
 let raf=0,active=true,start=performance.now();
 const tick=now=>{if(!active)return;const t=(now-start)/1000;root.rotation.y=Math.sin(t*.38)*.13;root.position.y=.035+Math.sin(t*2.2)*.035;
  legs.forEach(({pivot,phase})=>pivot.rotation.x=Math.sin(t*3.1+phase)*.22);
  tail.rotation.x=Math.sin(t*2.4)*.22;tail.rotation.z=Math.sin(t*1.8)*.16;
  (root.userData.wings||[]).forEach((w,i)=>w.rotation.z=Math.sin(t*7+i)*.32);
  root.children.forEach(c=>{if(c.userData.bat){c.position.x+=Math.sin(t*4+c.position.z)*.001;c.position.y+=Math.cos(t*5+c.position.x)*.001}});
  renderer.render(scene,camera);raf=requestAnimationFrame(tick);
 };
 const io=new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active&&!raf){start=performance.now();raf=requestAnimationFrame(tick)}else if(!active&&raf){cancelAnimationFrame(raf);raf=0}});
 io.observe(el);raf=requestAnimationFrame(tick);
 return ()=>{active=false;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();renderer.dispose();el.replaceChildren()};
}
export function mountHorse(el,slug){if(!el||el.dataset.mounted)return;el.dataset.mounted="1";try{return build(el,slug)}catch(e){console.warn("Horse preview failed",e);el.dataset.mounted="";}}
