// Stardust (SD-100) — drawn in code from the Sep 2024 dimension sheet (approximate). Units: mm.
import {ConvexGeometry} from 'three/addons/geometries/ConvexGeometry.js';
export default function build({THREE,V3,V2,seg,loop,rect,circ,fill,cyl,box,dim,callout}){
const cl=THREE.MathUtils.clamp;
// ---- body: rounded outline (true arcs), uniform rim, plateau + 4 bevel planes
function arcOutline(pts,radii,step=.4){ // clockwise polygon -> dense [{p,n}]
 const n=pts.length,C=[];
 for(let i=0;i<n;i++){const P=pts[(i+n-1)%n],Vv=pts[i],Q=pts[(i+1)%n],r=radii[i];
  const d1=Vv.clone().sub(P).normalize(),d2=Q.clone().sub(Vv).normalize();
  const th=Math.acos(Math.min(1,Math.max(-1,d1.dot(d2)))),t=r*Math.tan(th/2);
  const a=Vv.clone().addScaledVector(d1,-t),b=Vv.clone().addScaledVector(d2,t);
  const c=a.clone().add(V2(d1.y,-d1.x).multiplyScalar(r));
  C.push({a,b,c,r,th})}
 const pts2=[];
 for(let i=0;i<n;i++){const k=C[i],a0=Math.atan2(k.a.y-k.c.y,k.a.x-k.c.x),m=Math.max(2,Math.ceil(k.r*k.th/step));
  for(let j=0;j<m;j++){const an=a0-k.th*j/m;pts2.push(V2(k.c.x+Math.cos(an)*k.r,k.c.y+Math.sin(an)*k.r))}
  const nx=C[(i+1)%n].a,L=k.b.distanceTo(nx),ms=Math.max(1,Math.ceil(L/step));
  for(let j=0;j<ms;j++)pts2.push(k.b.clone().lerp(nx,j/ms))}
 return pts2.map((p,i)=>{const t=pts2[(i+1)%pts2.length].clone().sub(pts2[(i+pts2.length-1)%pts2.length]).normalize();return{p,n:V2(-t.y,t.x)}})
}
const OUT=arcOutline([V2(-28.5,47.5),V2(28.5,47.5),V2(28.5,-8),V2(20,-47.5),V2(-20,-47.5),V2(-28.5,-8)],[6,6,12,5,5,12]);
const ZP=7.5, RIM=1, ZB=-6.3, ZBK=-7.5;
const ML=V2(-26.2,14),MR=V2(26.2,14);
const bev=(p1,p2,s)=>{const d=p2.clone().sub(p1).normalize();let m=V2(d.y,-d.x);if(m.dot(p1.clone().add(p2))<0)m.negate();return{p1,m,s}};
const BEV=[bev(V2(-23.5,60),ML,1.4),bev(ML,V2(-13,-60),1.0),bev(V2(23.5,60),MR,1.4),bev(MR,V2(13,-60),1.0)];
const zf=q=>{let z=ZP,k=-1;BEV.forEach((b,i)=>{const v=ZP-b.s*q.clone().sub(b.p1).dot(b.m);if(v<z){z=v;k=i}});return[z,k]};
const in1=OUT.map(o=>o.p.clone().addScaledVector(o.n,-RIM));
const top=OUT.map(o=>V3(o.p.x,o.p.y,zf(o.p)[0]-.6));
const rim=in1.map(q=>V3(q.x,q.y,zf(q)[0]));
const back=OUT.map(o=>V3(o.p.x,o.p.y,ZB));
const backIn=OUT.map(o=>{const q=o.p.clone().addScaledVector(o.n,-1.2);return V3(q.x,q.y,ZBK)});
const body=new ConvexGeometry([...top,...rim,...back,...backIn,V3(ML.x,ML.y,ZP),V3(MR.x,MR.y,ZP)]);
fill(body);
// explicit, clean drawing lines for the shell
[top,rim,back,backIn].forEach(loop);
// creases: every plane switch along the rim connects to that side's apex M
for(let i=0;i<in1.length;i++){
 let a=in1[i],b=in1[(i+1)%in1.length];const ka=zf(a)[1],kb=zf(b)[1];if(ka===kb)continue;
 for(let it=0;it<20;it++){const m=a.clone().lerp(b,.5);if(zf(m)[1]===ka)a=m;else b=m}
 const s=a.clone().lerp(b,.5),M=s.x<0?ML:MR;seg(V3(s.x,s.y,zf(s)[0]),V3(M.x,M.y,ZP));
}
// parting line
loop(OUT.map(o=>V3(o.p.x,o.p.y,-1.2)));

// side pads
const X=V3(1,0,0),Y=V3(0,1,0),Z=V3(0,0,1);
box(1.6,26,8,-29.3,10,-1.5); box(1.6,26,8,29.3,10,-1.5);
const L=-30.12,R=30.12;
rect(V3(L,17,-1.5),Z,Y,5,5); circ(V3(L,17,-1.5),Z,Y,1.5,24); seg(V3(L,17,-1.5),V3(L,18.8,-1.5));
rect(V3(L,9,-1.5),Z,Y,5,1.4); rect(V3(L,5,-1.5),Z,Y,5,1.4);
[17,10.5,4].forEach(y=>rect(V3(R,y,-1.5),Z,Y,5,2.4));

// top: vents + connectors
const T=47.52;
[-4.2,-1.5,1.2].forEach(z=>{rect(V3(-19.8,T,z),X,Z,4.4,1.1);rect(V3(19.8,T,z),X,Z,4.4,1.1)});
// RF (TNC-style)
cyl(5,3,47.5,11,-1.5,6); cyl(4.3,7,50.5,11,-1.5);
for(let i=0;i<5;i++)cyl(4.6,.5,51.2+i*1.3,11,-1.5);
cyl(4.8,4.52,57.5,11,-1.5);
circ(V3(11,62.04,-1.5),X,Z,3.2); circ(V3(11,62.04,-1.5),X,Z,1);
// data connector
cyl(4,1.5,47.5,-11,-1.5); cyl(4.6,4,49,-11,-1.5,12); cyl(3.6,2,53,-11,-1.5);
circ(V3(-11,55.02,-1.5),X,Z,2.6);
[[0,1.4],[1.3,.4],[.8,-1.1],[-.8,-1.1],[-1.3,.4],[0,0]].forEach(([a,b])=>circ(V3(-11+a,55.02,-1.5+b),X,Z,.35,12));
// bottom
const B=-47.52;
rect(V3(-12.5,B,-1.5),X,Z,7,5); rect(V3(12.5,B,-1.5),X,Z,7,5); circ(V3(0,B,-1.5),X,Z,1,20);

dim('front',V3(-28.5,-8,8),V3(28.5,-8,8),V3(0,-1,0),56,'57.00');
dim('front',V3(-28.5,47.5,8),V3(-20,-47.5,8),V3(-1,0,0),38,'95.00');
dim('side',V3(30.5,-47.5,-6.3),V3(30.5,62.02,-1.5),V3(0,0,-1),17,'109.52');
dim('side',V3(30.5,-47.5,7.5),V3(30.5,-47.5,-7.5),V3(0,-1,0),55,'15.00');
dim('top',V3(-28.5,63,-7.5),V3(28.5,63,-7.5),V3(0,0,-1),16,'57.00');
dim('top',V3(28.5,63,7.5),V3(28.5,63,-7.5),V3(1,0,0),38,'15.00');
callout('top',V3(11,63,-1.5),V3(11,63,18),'RF connector');
callout('top',V3(-11,63,-1.5),V3(-11,63,18),'Data / power');
callout('top',V3(-19.8,63,1.2),V3(-30,63,26),'Vents');

}
