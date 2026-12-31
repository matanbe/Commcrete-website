// Realistic device models built from the STEP exports: materials, printed decals, screws.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

export function lightScene(R,scene,{shadows=false}={}){
 R.toneMapping=THREE.ACESFilmicToneMapping;
 scene.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.03).texture;scene.environmentIntensity=.8;
 const key=new THREE.DirectionalLight(0xffffff,1.6);key.position.set(-150,200,250);scene.add(key);
 const rim=new THREE.DirectionalLight(0xffe2c8,1.2);rim.position.set(200,80,-200);scene.add(rim);
 if(shadows){key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-120,right:120,top:120,bottom:-120,near:10,far:900});key.shadow.radius=6}
 return {key,rim};
}

const phys=(color,o={})=>new THREE.MeshPhysicalMaterial({color,roughness:.55,metalness:0,clearcoat:.15,clearcoatRoughness:.6,...o});
export const M={
 body:phys(0x2a2a2c),
 black:phys(0x1c1c1e,{roughness:.6}),
 orange:phys(0xc94e17,{roughness:.5,clearcoat:.2}),
 silverCover:phys(0xa9b2b6,{roughness:.5}),
 tan:phys(0x9f9682,{roughness:.85,clearcoat:0}),
 gunGray:phys(0x4a4d50,{roughness:.6}),
 bittelBody:phys(0x2a2a2c,{roughness:.55}), // same black as the Stardust body
 bittelSide:phys(0x313134,{roughness:.55}),
 slot:new THREE.MeshStandardMaterial({color:0x6b6b6e,roughness:.35,metalness:.2}),
 dark:new THREE.MeshStandardMaterial({color:0x111112,roughness:.7}),
 rubber:new THREE.MeshStandardMaterial({color:0x0c0c0c,roughness:.9}),
 metal:new THREE.MeshStandardMaterial({color:0xb8b8b8,roughness:.28,metalness:1}),
 gunmetal:new THREE.MeshStandardMaterial({color:0x7c8086,roughness:.35,metalness:1}),
 gold:new THREE.MeshStandardMaterial({color:0xd4a64a,roughness:.25,metalness:1}),
 pipe:new THREE.MeshPhysicalMaterial({color:0xe8f0f2,roughness:.2,transmission:.6,thickness:1}),
};

// Decal helpers: text/logo drawn on a canvas, laid on the front face
const font=(w,s)=>`${w} ${s}px 'Space Grotesk', Arial, sans-serif`;
// The real wordmark (public/media/logo-black.svg) recoloured per print colour; preloaded before any decal is drawn
const LOGO_SRC=fetch(new URL('/media/logo-black.svg',import.meta.url)).then(r=>r.text()),LOGO={};
async function logoFor(color){if(LOGO[color])return;const svg=(await LOGO_SRC).replaceAll('#181A20',color);
 const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('width="200" height="27"','width="2000" height="270"'));await im.decode();LOGO[color]=im}
const LOGO_COLORS=['#f2f2f2','#e9e9e9','#f2f4f5','#262626'];
// size = the old text size; the logo is drawn at the width that text had, sitting on the baseline y
function drawLogo(x,l,y,size,color){const w=size*4.75,h=w*27/200;x.drawImage(LOGO[color],l,y-h*.98,w,h)}
function wordmarkL(x,l,y,size,color='#f2f2f2'){drawLogo(x,l,y,size,color);x.textAlign='left'}
function wordmark(x,cx,y,size,color='#e9e9e9'){drawLogo(x,cx-size*4.75/2,y,size,color);x.textAlign='center'}
const bittelLogo=(x,W)=>{
 wordmark(x,W/2,440,170,'#f2f4f5');x.fillStyle='#f2f4f5';x.font=font(600,130);x.textAlign='center';x.fillText('Bittel',W/2,630);
 x.font=font(600,82);x.fillText('BT-100',W/2,1341);
};
// Rear label sticker
const bittelLabel=(x,W,H)=>{
 const r=40;x.fillStyle='#0d0d0d';x.beginPath();x.roundRect(0,0,W,H,r);x.fill();
 const L=70;x.textAlign='left';wordmarkL(x,L,200,150);
 x.fillStyle='#f2f2f2';x.font=font(600,82);x.fillText('Bittel Satellite',L,340);x.fillText('Communicator',L,440);
 x.font=font(400,70);[['Model',560],['BT-100',650],['Frequency',800],['Rx: 1,525-1,559 MHz',885],['Tx: 1,626.5-1,660.5 MHz',970],['RF Power',1055],['2W (max)',1140],['Internal Battery',1225],['Li-ion 7.4V, 1,200mAh',1310]].forEach(([t,y])=>x.fillText(t,L,y));
 x.font=font(700,150);x.fillText('FC',L,1530);x.font=font(500,150);x.fillText('CE',L+220,1530);
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const q=W-L-220,qy=1350,c=220/21;
 x.fillStyle='#f2f2f2';for(let i=0;i<21;i++)for(let j=0;j<21;j++){const f=(i<7&&j<7)||(i>13&&j<7)||(i<7&&j>13);const on=f?((i%6==0||j%6==0||(i%14>1&&i%14<5&&j%14>1&&j%14<5))&&!(i%14==1||j%14==1||i%14==5||j%14==5)||(i%14>1&&i%14<5&&j%14>1&&j%14<5)):rnd()>.5;if(on)x.fillRect(q+i*c,qy+j*c,c,c)}
};
// Generic rear label sticker: black rounded card, wordmark, product line, spec lines, FC/CE + QR at the bottom
function qr(x,q,qy,size){let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,c=size/21;x.fillStyle='#f2f2f2';
 for(let i=0;i<21;i++)for(let j=0;j<21;j++){const f=(i<7&&j<7)||(i>13&&j<7)||(i<7&&j>13);const on=f?((i%14===0||i%14===6||j%14===0||j%14===6)||(i%14>1&&i%14<5&&j%14>1&&j%14<5)):rnd()>.5;if(on)x.fillRect(q+i*c,qy+j*c,c,c)}}
const sticker=(title,lines,{gap=95,fs=66,sub}={})=>(x,W,H)=>{
 x.fillStyle='#0d0d0d';x.beginPath();x.roundRect(0,0,W,H,40);x.fill();
 const L=80;x.textAlign='left';wordmarkL(x,L,210,150);x.fillStyle='#f2f2f2';x.font=font(700,92);x.fillText(title,L,360);
 if(sub){x.font=font(700,58);x.fillText(sub,L,445);}
 x.font=font(500,fs);lines.forEach((t,i)=>x.fillText(t,L,(sub?600:500)+i*gap));
 x.font=font(700,150);x.fillText('FC',L,H-110);x.font=font(500,150);x.fillText('CE',L+230,H-110);qr(x,W-L-240,H-330,240)};
const flipperLabel=sticker('Flipper TS Series',['Model: HTS-100','Type: Handheld','DC Power In: 6-14V','Max RF Power In: 5W','FCC ID: 2BBUK-FLIPPERHTS100'],{gap:92,fs:60});
const bittelBack=sticker('Bittel Communicator',['Model','  BT-100','Frequency','  Rx: 1,525-1,559 MHz','  Tx: 1,626.5-1,660.5 MHz','RF Power','  2W (max)','Internal Battery','  Li-ion 7.4V, 1,200mAh'],{gap:100});
const stardustBack=sticker('Stardust SD Series',['Model','  SD-100','Frequency','  Rx: 1,525-1,559 MHz','  Tx: 1,626.5-1,660.5 MHz','RF Power','  2W (max)','DC Power','  6-20V, 15W (max)'],{gap:100,sub:'Bittel Core Technology'});
// Rear screws measured from a depth render of each back cover (tools/bittel/_holes.html), mm in model space
const FL_SCREWS=[[12.56,-44.56],[-12.44,-44.56],[25.81,-34.94],[-25.68,-34.94],[12.11,-29.06],[-11.99,-29.06],[25.86,-16.05],[-25.73,-16.05],[25.86,0.97],[-25.73,0.97],[25.85,17.98],[-25.73,17.98],[25.81,34.86],[-25.68,34.86],[0.06,44.51]];
const SD_SCREWS=[[15.28,-43.72],[-15.1,-43.72],[26.23,-36.39],[-26.05,-36.39],[26.34,-16.05],[-26.16,-16.05],[26.33,4.47],[-26.15,4.47],[26.33,33.48],[-26.15,33.48],[17.57,44.73],[0.09,44.74],[-17.39,44.73]];
const bittelParts=(cover)=>({0:'dark',1:'dark',2:'dark',3:'dark',4:'bittelBody',5:'bittelSide',6:'bittelBody',7:'bittelSide',8:'dark',9:'bittelSide',10:cover,11:'bittelSide',12:'bittelBody',13:cover,14:'dark',15:'dark',16:'dark',17:'dark',18:'dark',19:'dark'});

// Rear-cover screw positions (mm, model space) measured from the hole geometry of the STEP back cover
const BT_SCREWS=[[-10,49],[10,49],[0,-44],[25.77,-20.11],[-25.87,-20.1],[25.68,-35.69],[-25.88,-35.96],[26.56,2],[26.56,21],[-26.56,21],[-26.56,2],[-26.24,44.84],[26.12,44.89]];
const screwMat=new THREE.MeshStandardMaterial({color:0x3b3e42,roughness:.35,metalness:.9});
const slotMat=new THREE.MeshStandardMaterial({color:0x151617,roughness:.6,metalness:.5});
function screw(){const g=new THREE.Group();
 const head=new THREE.Mesh(new THREE.SphereGeometry(2,32,12,0,Math.PI*2,0,Math.PI*.32),screwMat);head.rotation.x=-Math.PI/2;head.position.z=1.07;g.add(head);
 const sh=new THREE.Mesh(new THREE.CylinderGeometry(1.75,1.75,1.2,32),screwMat);sh.rotation.x=Math.PI/2;sh.position.z=.6;g.add(sh);
 for(const r of [0,Math.PI/2]){const b=new THREE.Mesh(new THREE.BoxGeometry(2.1,.4,.3),slotMat);b.rotation.z=r+Math.PI/4;b.position.z=-.78;g.add(b)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return g}
export const DEVICES={
 'bittel-civ':{label:'Bittel civilian',glb:'bt-100.glb',ref:'/media/bittel-civilian-alpha.png',
  mat:(i)=>bittelParts('orange')[i],panel:12,decal:{w:.78,dy:0,H:1600,draw:bittelLogo},screws:BT_SCREWS,back:{w:.44,dy:0,H:2050,draw:bittelBack}},
 'bittel-mil':{label:'Bittel military',glb:'bt-100.glb',ref:'/media/stardust-bittel-military.webp',
  mat:(i)=>bittelParts('silverCover')[i],panel:12,decal:{w:.78,dy:0,H:1600,draw:bittelLogo},screws:BT_SCREWS,back:{w:.44,dy:0,H:2050,draw:bittelBack}},
 ...['civ','mil'].reduce((o,v)=>{const mil=v==='mil',ink=mil?'#262626':'#e9e9e9',sfx=mil?' military':'';
  o['flipper'+(mil?'-mil':'')]={label:'Flipper'+sfx,glb:'hts-100.glb',ref:mil?'/media/flipper-military.webp':'/media/flipper-civilian.png',
   mat:(i,n)=>{const k=((i,n)=>/army|Feed|Rear|USB_cover/i.test(n)?'black':/SMA|tnc_for|^tnc|pin/i.test(n)?'gold':/light_pipe/i.test(n)?'pipe':/o_ring/i.test(n)?'rubber':/FISCHER/i.test(n)?'dark':!n?'gunmetal':'black')(i,n);return mil&&k==='black'?'tan':k},
   panel:/army_color/,decal:{w:.8,dy:0,fit:true,draw:(x,W,H)=>{wordmark(x,W/2,H*.337,169,ink);x.fillStyle=ink;x.font=font(600,129);x.fillText('Flipper',W/2,H*.414);x.font=font(600,81);x.fillText('HTS-100',W/2,H*.936)}},
   screws:FL_SCREWS,backZ:-12.5,sideScrews:[[29.5,-20.8,-4.78],[29.5,6.2,-4.78]],/* USB cover plate */back:{w:.5,dy:-.06,H:1500,draw:flipperLabel}};
  o['stardust'+(mil?'-mil':'')]={label:'Stardust'+sfx,glb:'sd-100.glb',ref:mil?'/media/stardust-bittel-military.webp':'/media/stardust-sd100-civilian.png',
   mat:(i,n)=>{const k=((i,n)=>/Body|Cover/i.test(n)?'body':/Button/i.test(n)&&!/Insert/i.test(n)?'orange':/tnc-mcx|tnc_mcx/i.test(n)?'gunmetal':/o_ring/i.test(n)?'rubber':/FISCHER/i.test(n)?'metal':/Radome/i.test(n)?'dark':/Light_Guide/i.test(n)?'slot':/Separ|Insert/i.test(n)?'dark':!n?'metal':'body')(i,n);return mil&&k==='body'?'tan':mil&&k==='orange'?'gunGray':k},
   panel:/Body/,decal:{w:.8,dy:0,fit:true,draw:(x,W,H)=>{wordmark(x,W/2,H*.318,169,ink);x.fillStyle=ink;x.font=font(600,129);x.textAlign='center';x.fillText('Stardust',W/2,H*.395);x.font=font(600,81);x.fillText('SD-100',W/2,H*.935)}},
   screws:SD_SCREWS,backZ:-16,back:{w:.48,dy:.02,H:2050,draw:stardustBack}};
  return o},{}),
};


const loader=new GLTFLoader(),cache={};
// Returns {group, box}: the device centred at the origin, front facing +Z
export async function buildDevice(id,{debug=false,labels=[]}={}){
 const D=DEVICES[id];
 const url=new URL(D.glb,import.meta.url).href;
 cache[url]??=loader.loadAsync(url);const g=await cache[url];
 const m=g.scene.clone(true),piv=new THREE.Group();
 let panel=null;
 m.traverse(o=>{if(!o.isMesh)return;const full=o.name||o.parent.name,[,i,n='']=full.match(/^p(\d+)\|?(.*)$/)||[0,0,''];
  o.material=debug?new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(i/24,.8,.5)}):M[D.mat(+i,n)]||M.body;
  o.castShadow=o.receiveShadow=true;
  if(D.panel instanceof RegExp?D.panel.test(n):+i===D.panel)panel??=o;
  if(debug){const d=document.createElement('div');d.textContent=i+' '+n;d.style.cssText='position:fixed;font-size:10px;color:#fff;text-shadow:0 0 3px #000;pointer-events:none';document.body.append(d);d._o=o;labels.push(d)}});
 if(!debug&&D.screws)for(const [sx,sy] of D.screws){const sc=screw();sc.position.set(sx,sy,-1.75+1.9);sc.position.z=(D.backZ??-2)+1.3;m.add(sc)}
 if(!debug&&D.sideScrews)for(const [sx,sy,sz] of D.sideScrews){const sc=screw();sc.rotation.y=-Math.PI/2;sc.scale.setScalar(.85);sc.position.set(sx-1.1,sy,sz);m.add(sc)}
 const box=new THREE.Box3().setFromObject(m),c=box.getCenter(new THREE.Vector3());m.position.sub(c);piv.add(m);
 if(!debug&&panel&&D.decal){
  piv.updateMatrixWorld(true);const pb=new THREE.Box3().setFromObject(panel);
  // fit: the canvas spans the panel's full height, so draw() places text at fractions of the face (y = H*f)
  const W=1024,H=D.decal.fit?Math.round(W*(pb.max.y-pb.min.y)/((pb.max.x-pb.min.x)*D.decal.w)):D.decal.H,cv2=document.createElement('canvas');cv2.width=W;cv2.height=H;const x=cv2.getContext('2d');
  await Promise.all([document.fonts.load(font(600,100)),...LOGO_COLORS.map(logoFor)]);D.decal.draw(x,W,H);
  const tex=new THREE.CanvasTexture(cv2);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const w=(pb.max.x-pb.min.x)*D.decal.w,h=w*H/W;
  const dec=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshPhysicalMaterial({map:tex,transparent:true,roughness:.4,metalness:.2,polygonOffset:true,polygonOffsetFactor:-2}));
  dec.position.set((pb.min.x+pb.max.x)/2,(pb.min.y+pb.max.y)/2+(pb.max.y-pb.min.y)*D.decal.dy,pb.max.z+.05);piv.add(dec);
 }
 if(!debug&&D.back){
  let bp=m;if(D.back.part!=null)m.traverse(o=>{if(o.isMesh&&new RegExp('^p'+D.back.part+'(\\||$)').test(o.name||o.parent.name))bp=o});
  piv.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(bp);
  await Promise.all([document.fonts.load(font(700,100)),document.fonts.load(font(500,100)),...LOGO_COLORS.map(logoFor)]);const W=1024,H=D.back.H,c3=document.createElement('canvas');c3.width=W;c3.height=H;D.back.draw(c3.getContext('2d'),W,H);
  const t3=new THREE.CanvasTexture(c3);t3.colorSpace=THREE.SRGBColorSpace;t3.anisotropy=8;
  const w=(bb.max.x-bb.min.x)*D.back.w,h=w*H/W;
  const lab=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshPhysicalMaterial({map:t3,transparent:true,roughness:.3,clearcoat:.5,polygonOffset:true,polygonOffsetFactor:-2}));
  lab.rotation.y=Math.PI;lab.position.set((bb.min.x+bb.max.x)/2,(bb.min.y+bb.max.y)/2+(bb.max.y-bb.min.y)*(D.back.dy||0),bb.min.z-.05);piv.add(lab);
 }
 return {group:piv,box:box.translate(c.clone().negate())};
}
