// Software section: graphic 3D devices (monitor, rugged ATAK device, laptop, Android phone) with live animated screens. Used by src/components/product/ProductSoftware.astro

import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const OR='#ef7946', TAN='226,220,212', BG='#121419';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- screen drawing (Canvas2D) ---------------- */
const cub=(p,t)=>{const u=1-t;return [u*u*u*p[0]+3*u*u*t*p[2]+3*u*t*t*p[4]+t*t*t*p[6],u*u*u*p[1]+3*u*u*t*p[3]+3*u*t*t*p[5]+t*t*t*p[7]]};
function mapBase(c,x,y,w,h,t,cell){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 c.fillStyle=BG;c.fillRect(x,y,w,h);
 c.strokeStyle=`rgba(${TAN},.06)`;c.lineWidth=1;c.beginPath();
 for(let gx=x;gx<x+w;gx+=cell){c.moveTo(gx,y);c.lineTo(gx,y+h)}
 for(let gy=y;gy<y+h;gy+=cell){c.moveTo(x,gy);c.lineTo(x+w,gy)}c.stroke();
 c.strokeStyle=`rgba(${TAN},.16)`;c.lineWidth=1.4;
 for(let i=0;i<7;i++){c.beginPath();const oy=y+h*(.12+i*.14);
  for(let s=0;s<=40;s++){const px=x+w*s/40;const py=oy+Math.sin(s*.33+i*1.3)*h*.05+Math.sin(s*.11+i)*h*.04;s?c.lineTo(px,py):c.moveTo(px,py)}c.stroke()}
 c.restore();
}
function road(c,p,s){c.save();c.setLineDash([8*s,8*s]);c.strokeStyle=`rgba(${TAN},.35)`;c.lineWidth=2*s;c.beginPath();c.moveTo(p[0],p[1]);c.bezierCurveTo(p[2],p[3],p[4],p[5],p[6],p[7]);c.stroke();c.restore()}
function diamond(c,x,y,r,fill,stroke){c.save();c.translate(x,y);c.rotate(Math.PI/4);if(fill){c.fillStyle=fill;c.fillRect(-r,-r,2*r,2*r)}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.strokeRect(-r,-r,2*r,2*r)}c.restore()}
function tri(c,x,y,r,col){c.strokeStyle=col;c.lineWidth=2.2;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.9,y+r*.7);c.lineTo(x-r*.9,y+r*.7);c.closePath();c.stroke()}
function ping(c,x,y,r,t,ph=0){const k=((t+ph)%2.6)/2.6;c.strokeStyle=`rgba(239,121,70,${(1-k)*.9})`;c.lineWidth=2;c.beginPath();c.arc(x,y,r*(.4+k*2.4),0,7);c.stroke()}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
const fade=(t,per,a,b)=>{const k=(t%per)/per;if(k<a||k>b)return 0;const e=.06;return Math.min(1,(k-a)/e,(b-k)/e)};

function drawLaptop(c,W,H,t){
 const pw=W*.27, mx=W-pw;
 mapBase(c,0,0,mx,H,t,64);
 const r1=[40,H-60,240,H-200,300,H-170,520,160], r2=[60,120,260,210,330,180,mx-60,H-110];
 road(c,r1,1);road(c,r2,1);
 const a=cub(r1,(t/14)%1), b=cub(r2,((t+6)/18)%1);
 diamond(c,a[0],a[1],9,null,`rgba(${TAN},.95)`);diamond(c,b[0],b[1],9,null,`rgba(${TAN},.95)`);
 diamond(c,mx*.28,H*.42,9,null,`rgba(${TAN},.95)`);
 const sx=mx*.55, sy=H*.62; ping(c,sx,sy,14,t); diamond(c,sx,sy,9,OR);
 const o=fade(t,7,.5,.92); if(o){c.globalAlpha=o;c.fillStyle='#181a20';c.strokeStyle=OR;c.lineWidth=2;rr(c,sx+22,sy-70,170,56,6);c.fill();c.stroke();
  c.fillStyle=OR;c.font='500 20px Space Grotesk';c.fillText('SOS · Echo2',sx+36,sy-44);c.fillStyle=`rgba(${TAN},.6)`;c.font='15px Space Grotesk';c.fillText('LAT 34.79  LON 32.04',sx+36,sy-24);c.globalAlpha=1}
 // top chips
 c.fillStyle='rgba(24,26,32,.85)';rr(c,16,14,92,30,6);c.fill();c.fillStyle=`rgba(${TAN},.7)`;c.font='15px Space Grotesk';c.fillText('Chats',40,34);
 // side panel
 c.fillStyle='#1b1d23';c.fillRect(mx,0,pw,H);c.fillStyle=`rgba(${TAN},.08)`;c.fillRect(mx,0,1.5,H);
 c.fillStyle=`rgba(${TAN},.9)`;c.font='500 19px Space Grotesk';c.fillText('Blue Force Tracking',mx+20,40);
 const names=['Delta1','Echo1','Delta2','Bravo1','Charlie1'], sel=Math.floor(t/2)%names.length;
 names.forEach((n,i)=>{const y=80+i*50;if(i===sel){c.fillStyle=`rgba(${TAN},.09)`;c.fillRect(mx+10,y-8,pw-20,42)}
  c.strokeStyle=`rgba(${TAN},.45)`;c.lineWidth=1.5;c.beginPath();c.arc(mx+34,y+13,11,0,7);c.stroke();
  c.fillStyle=`rgba(${TAN},.85)`;c.font='16px Space Grotesk';c.fillText(n,mx+54,y+19);
  if(i===1){c.fillStyle=OR;c.globalAlpha=.4+.6*Math.abs(Math.sin(t*2));c.beginPath();c.arc(mx+pw-26,y+13,4,0,7);c.fill();c.globalAlpha=1}});
 c.fillStyle=OR;rr(c,mx+20,H-60,86,36,18);c.fill();c.fillStyle='#181a20';c.font='500 16px Space Grotesk';c.fillText('Start',mx+44,H-36);
 c.strokeStyle=`rgba(${TAN},.35)`;rr(c,mx+116,H-60,90,36,18);c.stroke();c.fillStyle=`rgba(${TAN},.6)`;c.fillText('Run once',mx+128,H-36);
}
function drawTablet(c,W,H,t){
 mapBase(c,0,0,W,H,t,72);
 road(c,[40,H-40,260,H-180,380,H-120,W-40,140],1.1);
 c.fillStyle='rgba(27,29,35,.92)';c.fillRect(0,0,W,46);c.fillStyle=`rgba(${TAN},.75)`;c.font='500 18px Space Grotesk';c.fillText('TAK',22,30);
 c.fillStyle=`rgba(${TAN},.4)`;c.fillRect(W-170,20,60,6);c.fillRect(W-96,20,70,6);
 tri(c,W*.22,H*.3,14,`rgba(${TAN},.95)`);tri(c,W*.72,H*.74,14,`rgba(${TAN},.95)`);tri(c,W*.84,H*.36,14,`rgba(${TAN},.95)`);
 [[.45,.5,0],[.6,.34,1.3],[.33,.7,.6]].forEach(([px,py,ph])=>{const x=W*px,y=H*py;ping(c,x,y,14,t,ph);c.fillStyle=OR;c.beginPath();c.arc(x,y,8,0,7);c.fill()});
 // satellite link
 const sx=W*.86,sy=H*.14;c.strokeStyle=`rgba(${TAN},.7)`;c.lineWidth=2;c.strokeRect(sx-8,sy-8,16,16);c.beginPath();c.moveTo(sx-22,sy);c.lineTo(sx-10,sy);c.moveTo(sx+10,sy);c.lineTo(sx+22,sy);c.stroke();
 c.save();c.setLineDash([5,7]);c.strokeStyle='rgba(239,121,70,.6)';c.beginPath();c.moveTo(sx,sy+10);c.lineTo(W*.6,H*.34);c.stroke();c.restore();
 const o=fade(t,8,.12,.85);if(o){c.globalAlpha=o;c.fillStyle='rgba(24,26,32,.95)';c.strokeStyle=`rgba(${TAN},.3)`;rr(c,24,H-84,330,56,8);c.fill();c.stroke();
  c.fillStyle=OR;c.beginPath();c.arc(50,H-56,7,0,7);c.fill();c.fillStyle=`rgba(${TAN},.9)`;c.font='17px Space Grotesk';c.fillText('Team 2: position received',68,H-50);c.globalAlpha=1}
}
function drawPhone(c,W,H,t){
 const mh=H*.5;mapBase(c,0,0,W,mh,t,56);
 tri(c,W*.25,mh*.3,12,`rgba(${TAN},.95)`);tri(c,W*.78,mh*.8,12,`rgba(${TAN},.95)`);
 const x=W*.52,y=mh*.55;ping(c,x,y,12,t);c.fillStyle=OR;c.beginPath();c.arc(x,y,7,0,7);c.fill();
 c.fillStyle='#16181d';c.fillRect(0,mh,W,H-mh);c.fillStyle=`rgba(${TAN},.1)`;c.fillRect(0,mh,W,2);
 c.fillStyle=`rgba(${TAN},.85)`;c.font='500 22px Space Grotesk';c.fillText('Team 2',28,mh+44);
 const k=t%8;
 if(k>.8){c.globalAlpha=Math.min(1,(k-.8)*4);c.fillStyle=`rgba(${TAN},.12)`;rr(c,28,mh+70,230,44,22);c.fill();c.fillStyle=`rgba(${TAN},.8)`;c.font='17px Space Grotesk';c.fillText('Holding at ridge',48,mh+98);c.globalAlpha=1}
 if(k>2){c.globalAlpha=Math.min(1,(k-2)*4);c.fillStyle=OR;rr(c,W-28-210,mh+128,210,44,22);c.fill();c.fillStyle='#181a20';c.fillText('Copy, moving up',W-28-190,mh+156);c.globalAlpha=1}
 const talking=(t%4)>1.8&&(t%4)<3.4, cx=W/2, cy=H-90;
 if(talking){c.fillStyle=OR;for(let i=0;i<11;i++){const hh=10+Math.abs(Math.sin(t*9+i*1.7))*34;c.fillRect(cx-110+i*20,cy-150-hh/2,7,hh)}}
 c.strokeStyle=OR;c.lineWidth=4;c.globalAlpha=talking?1:.45;c.beginPath();c.arc(cx,cy,44,0,7);c.stroke();c.fillStyle=OR;c.beginPath();c.arc(cx,cy,26,0,7);c.fill();c.globalAlpha=1;
 c.fillStyle='#181a20';c.font='500 16px Space Grotesk';c.textAlign='center';c.fillText('PTT',cx,cy+6);c.textAlign='left';
}

/* ---------------- 3D ---------------- */
const flat=c=>new THREE.MeshLambertMaterial({color:c});
const MAT={
 alu:flat(0x2c2e35), body:flat(0x272930), rubber:flat(0x1c1e23),
 glass:new THREE.MeshBasicMaterial({color:0x0d0e11}),
 deck:flat(0x1f2127), key:flat(0x191a1f), pad:flat(0x2c2e35), orange:flat(0xef7946),
};
const EDGE=new THREE.LineBasicMaterial({color:0xe2dcd4,transparent:true,opacity:.5});
function edges(root){root.traverse(o=>{if(o.isMesh&&!o.userData.noEdge&&!o.material.map){o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,25),EDGE))}})}
function screen(w,h,cw,ch,draw){
 const cv=document.createElement('canvas');cv.width=cw;cv.height=ch;const ctx=cv.getContext('2d');
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
 m.userData.tick=t=>{draw(ctx,cw,ch,t);tex.needsUpdate=true};return m;
}
const rb=(w,h,d,r,mat)=>new THREE.Mesh(new RoundedBoxGeometry(w,h,d,1,r),mat);

function makeLaptop(){ // desktop monitor
 const g=new THREE.Group();
 const body=rb(36,23,1.4,.6,MAT.alu);body.position.y=6;g.add(body);
 const back=rb(14,10,2.4,.8,MAT.alu);back.position.set(0,5,-1.4);g.add(back);
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(35,22),MAT.glass);gl.position.set(0,6,.71);g.add(gl);
 const sc=screen(33.6,21,1280,800,drawLaptop);sc.position.set(0,6.2,.72);g.add(sc);
 g.position.y=-6;
 g.userData.screens=[sc];return g;
}
function makeNotebook(){ // open laptop (WinTAK / TAKX): screen lid over a keyboard deck
 const g=new THREE.Group(), W=30, D=19, LH=19;
 const base=rb(W,1.2,D,.5,MAT.alu);g.add(base);
 const deck=new THREE.Mesh(new THREE.PlaneGeometry(W-1.6,D-1.6),MAT.deck);deck.rotation.x=-Math.PI/2;deck.position.y=.61;deck.userData.noEdge=true;g.add(deck);
 for(let r=0;r<5;r++)for(let k=0;k<12;k++){const key=rb(1.7,.3,1.5,.15,MAT.key);key.userData.noEdge=true;key.position.set(-10.45+k*1.9,.72,-6.9+r*1.85);g.add(key)}
 const space=rb(9,.3,1.5,.15,MAT.key);space.userData.noEdge=true;space.position.set(0,.72,2.35);g.add(space);
 const pad=rb(9,.12,5,.3,MAT.pad);pad.position.set(0,.66,5.9);g.add(pad);
 const lid=new THREE.Group();lid.position.set(0,.6,-D/2+.4);lid.rotation.x=-.28;g.add(lid);
 const shell=rb(W,LH,.8,.5,MAT.alu);shell.position.y=LH/2;lid.add(shell);
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(W-1.2,LH-1.2),MAT.glass);gl.position.set(0,LH/2,.41);gl.userData.noEdge=true;lid.add(gl);
 const sc=screen(W-2,(W-2)*10/16,1280,800,drawTablet);sc.position.set(0,LH/2+.1,.42);lid.add(sc);
 g.position.y=-8;g.rotation.x=.12;
 g.userData.screens=[sc];return g;
}
function rrShape(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
const ext=(shape,depth,mat,bevel=.35)=>{const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1,curveSegments:16});geo.translate(0,0,-depth/2);return new THREE.Mesh(geo,mat)};
function makeTablet(){ // rugged ATAK end-user device
 const g=new THREE.Group(), W=30,H=15.6;
 g.add(ext(rrShape(W,H,3.2),1.8,new THREE.MeshLambertMaterial({color:0x2f3138})));
 // raised two-tone rim
 const ring=rrShape(W-.2,H-.2,3.1);ring.holes.push(rrShape(W-3.6,H-3.4,1.6));
 const rim=ext(ring,.5,new THREE.MeshLambertMaterial({color:0x3a3d44}),.18);rim.position.z=1.15;g.add(rim);
 const olive=new THREE.MeshLambertMaterial({color:0x6a6c62});
 [[1,H/2-.35],[1,-H/2+.35]].forEach(([_,y])=>{const band=rb(W*.46,.9,.9,.3,olive);band.position.set(W*.2,y,1.7);g.add(band)});
 const bandR=rb(.9,H*.62,.9,.3,olive);bandR.position.set(W/2-.4,0,1.7);g.add(bandR);
 // top buttons
 [[-8.2,4.2],[-3.6,2.2],[6,1.6]].forEach(([x,w])=>{const k=rb(w,.6,.9,.2,MAT.rubber);k.position.set(x,H/2+.25,0);g.add(k)});
 // side grips
 [-1,1].forEach(sy=>{const gr=rb(.7,2.6,1.2,.3,MAT.rubber);gr.position.set(W/2+.25,sy*3.6,0);g.add(gr)});
 const lg=rb(.6,6,1.1,.25,MAT.rubber);lg.position.set(-W/2-.2,0,0);g.add(lg);
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(W-3.8,H-3.6),MAT.glass);gl.position.z=1.41;g.add(gl);
 const sc=screen(W-4.6,H-4.4,1280,560,drawTablet);sc.position.z=1.42;g.add(sc);
 g.rotation.x=-.1;g.userData.screens=[sc];return g;
}
function makePhone(){ // modern Android phone
 const g=new THREE.Group(), W=8.2,H=17.4;
 g.add(ext(rrShape(W,H,1.3),.6,new THREE.MeshLambertMaterial({color:0x2f3138}),.25));
 const gl=new THREE.Mesh(new THREE.ShapeGeometry(rrShape(W-.3,H-.3,1.15),16),MAT.glass);gl.position.z=.56;gl.userData.noEdge=true;g.add(gl);
 const sc=screen(W-.8,H-.8,520,1124,drawPhone);sc.position.z=.57;g.add(sc);
 const cam=new THREE.Mesh(new THREE.CircleGeometry(.22,24),new THREE.MeshBasicMaterial({color:0x050506}));cam.position.set(0,H/2-.75,.58);g.add(cam);
 const pw=rb(.2,1.3,.4,.08,MAT.orange);pw.position.set(W/2+.08,2.6,0);g.add(pw);
 const vol=rb(.2,2.4,.4,.08,MAT.rubber);vol.position.set(W/2+.08,5.1,0);g.add(vol);
 g.userData.screens=[sc];return g;
}
const MOUSE={x:null}, MAX=20*Math.PI/180;
if(!reduce){addEventListener('pointermove',e=>{MOUSE.x=e.clientX});addEventListener('mouseout',e=>{if(!e.relatedTarget)MOUSE.x=null})}
function stage(el,obj,{rotY,camZ,camY=0,sway=.18}){
 const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.NoToneMapping;
 el.appendChild(R.domElement);
 const scene=new THREE.Scene();scene.add(new THREE.AmbientLight(0xffffff,1.6));
 const key=new THREE.DirectionalLight(0xffffff,1.4);key.position.set(-15,25,20);scene.add(key);
 
 const cam=new THREE.PerspectiveCamera(28,4/3,.1,500);cam.position.set(0,camY,camZ);cam.lookAt(0,0,0);
 edges(obj);const pivot=new THREE.Group();pivot.add(obj);scene.add(pivot);
 const size=()=>{const w=el.clientWidth,h=el.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
 let vis=true;new IntersectionObserver(([e])=>vis=e.isIntersecting).observe(el);
 return t=>{if(!vis)return;const rc=el.getBoundingClientRect(),k=MOUSE.x==null?0:Math.max(-1,Math.min(1,(MOUSE.x-(rc.left+rc.width/2))/(rc.width*.75)));pivot.rotation.y+=(rotY+k*MAX-pivot.rotation.y)*.08;obj.userData.screens.forEach(s=>s.userData.tick(reduce?3:t));R.render(scene,cam)};
}
await document.fonts.ready;
const MAKE={laptop:[makeLaptop,{rotY:0,camZ:66,camY:6}],tablet:[makeTablet,{rotY:0,camZ:58,camY:10}],phone:[makePhone,{rotY:0,camZ:40,camY:4}],notebook:[makeNotebook,{rotY:0,camZ:66,camY:14}]};
const loops=[...document.querySelectorAll('[data-sw3d]')].map(el=>{const m=MAKE[el.dataset.sw3d];if(!m)return null;const l=stage(el,m[0](),m[1]);el.classList.add('ready');return l}).filter(Boolean);
const clock=new THREE.Clock();
if(loops.length)(function f(){loops.forEach(l=>l(clock.getElapsedTime()));requestAnimationFrame(f)})();
