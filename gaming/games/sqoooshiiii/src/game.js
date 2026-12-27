// sQoooshiiii: the whole game, plain JavaScript on one canvas, with nothing imported. app.ts gives it the page's words and
// the folder its pictures are served from. Every picture in ART replaces a part that this file can also draw by itself, so
// the game plays without the media. Its chance (Math.random) only scatters juice and seeds: there is no score and no
// outcome to decide. Its first home and its picture tools: github.com/amado2k5/islam-museum-asmr-game
export function sqoooshiiii(O={}){
/* ---------- helpers ---------- */
const {sin,cos,abs,min,max,sqrt,hypot,atan2,exp,floor,round,PI,pow}=Math,TAU=PI*2;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[floor(R(a.length))];
const mk=(w,h=w)=>{const c=document.createElement('canvas');c.width=max(1,w|0);c.height=max(1,h|0);return c};
const rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const mc=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const PM=new Uint8Array(768),PT=new Float32Array(512).map(()=>Math.random());{const a=Array.from({length:256},(_,i)=>i);for(let i=255;i>0;i--){const j=floor(R(i+1));[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<768;i++)PM[i]=a[i&255]}
const hs=(x,y,z)=>PT[PM[PM[x&255]+(y&255)]+(z&255)];
const n3=(x,y,z=0)=>{const X=floor(x),Y=floor(y),Z=floor(z);x-=X;y-=Y;z-=Z;x*=x*(3-2*x);y*=y*(3-2*y);z*=z*(3-2*z);
  return mix(mix(mix(hs(X,Y,Z),hs(X+1,Y,Z),x),mix(hs(X,Y+1,Z),hs(X+1,Y+1,Z),x),y),mix(mix(hs(X,Y,Z+1),hs(X+1,Y,Z+1),x),mix(hs(X,Y+1,Z+1),hs(X+1,Y+1,Z+1),x),y),z)};
const fb=(x,y,z=0)=>n3(x,y,z)*.55+n3(x*2.1+9,y*2.1,z*2.1)*.3+n3(x*4.3,y*4.3+5,z*4.3)*.15;

/* ---------- per-pixel shading: one light from the top left, one window reflection ---------- */
const L=[-.44,-.56,.70];
function light(o,nx,ny,nz,m){ // o = base colour in, shaded colour out
  const d=nx*L[0]+ny*L[1]+nz*L[2],w=cl(d*.62+.38),k=m.amb+(1.12-m.amb)*w;
  const rx=2*nz*nx,ry=2*nz*ny,rz=2*nz*nz-1; // mirror direction
  const u=(rx+.5)*.8-(ry+.6)*.6,v=(rx+.5)*.6+(ry+.6)*.8;
  const box=ss(.27,.17,abs(u))*ss(.36,.24,abs(v))*(rz>-.3?1:0)*(1-.8*ss(.03,.015,abs(u)));
  const sp=pow(cl(rx*L[0]+ry*L[1]+rz*L[2]),m.pow)*m.spec+box*m.box,fr=pow(1-cl(nz),3)*m.rim;
  const g=m.glow?m.glow*cl(-(nx*L[0]+ny*L[1])*1.5-.1):0; // light carried through to the far side
  for(let i=0;i<3;i++)o[i]=o[i]*k*(1-fr*.6)+o[i]*g+(m.sss?m.sss[i]*(1-w)*w*2:0)+255*sp;
}
function*paint(w,h,fn){const c=mk(w,h),x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data,o=[0,0,0,0];
  for(let j=0,i=0;j<h;j++){for(let q=0;q<w;q++,i+=4){o[3]=0;fn(q+.5,j+.5,o,q,j);if(o[3]>0){d[i]=cl(o[0],0,255);d[i+1]=cl(o[1],0,255);d[i+2]=cl(o[2],0,255);d[i+3]=cl(o[3])*255}}if(!(j&3))yield}
  x.putImageData(im,0,0);return c}
// large body: H(x,y)=height, D(x,y)=distance inside the outline, unit radius 1
function*body(N,D,H,col,m,stamps){const r=N/2/1.06,ht=new Float32Array(N*N);
  for(let j=0;j<N;j++){for(let i=0;i<N;i++){const x=(i+.5-N/2)/r,y=(j+.5-N/2)/r;ht[j*N+i]=D(x,y)>-.03?H(x,y)*r:0}if(!(j&7))yield}
  if(stamps)for(const s of stamps){const f=max(.25,sqrt(max(0,1-s.x*s.x-s.y*s.y))),R0=s.r*r,a=atan2(s.y,s.x),ca=cos(a),sa=sin(a),cx=s.x*r+N/2,cy=s.y*r+N/2;
    for(let j=max(0,cy-R0|0);j<min(N,cy+R0+1);j++)for(let i=max(0,cx-R0|0);i<min(N,cx+R0+1);i++){const dx=i-cx,dy=j-cy,u=(dx*ca+dy*sa)/f,v=-dx*sa+dy*ca,q=(u*u+v*v)/(R0*R0);if(q<1)ht[j*N+i]-=s.d*r*(1-q)*(1-q)}}
  yield;
  return yield*paint(N,N,(px,py,o,i,j)=>{const x=(px-N/2)/r,y=(py-N/2)/r,d=D(x,y)*r;if(d<-1)return;
    const a=ht[j*N+max(0,i-1)],b=ht[j*N+min(N-1,i+1)],c=ht[max(0,j-1)*N+i],e=ht[min(N-1,j+1)*N+i];
    let nx=(a-b)/2,ny=(c-e)/2,q=1/hypot(nx,ny,1);col(x,y,o);light(o,nx*q,ny*q,q,m);o[3]=ss(-1,1,d)})}
// small pieces: several shapes, each pre-lit at several angles so highlights stay put when they turn
function*pieces(px,shapes,angles,def){const set=[];
  for(let s=0;s<shapes;s++){const sd=def.seed(s),row=[];
    for(let k=0;k<angles;k++){const an=k/angles*TAU,ca=cos(an),sa=sin(an),e=.03,r=px/2/1.15,HH=(x,y)=>{const t=cl(def.D(sd,x,y)/def.w);return sqrt(1-(1-t)*(1-t))*def.k+(def.bump?def.bump(sd,x,y):0)};
      row.push(yield*paint(px,px,(qx,qy,o)=>{const X=(qx-px/2)/r,Y=(qy-px/2)/r,x=X*ca+Y*sa,y=-X*sa+Y*ca,d=def.D(sd,x,y);if(d<-.04)return;
        const h=HH(x,y),gx=(h-HH(x+e,y))/e,gy=(h-HH(x,y+e))/e;let nx=gx*ca-gy*sa,ny=gx*sa+gy*ca,q=1/hypot(nx,ny,1);
        const al=def.col(sd,x,y,d,o);light(o,nx*q,ny*q,q,def.m);o[3]=ss(-.03,.04,d)*(al||1)}))}
    set.push(row)}
  return set}
const planes=(n,lo,hi)=>()=>{const a=R(TAU);return{n:R(99),p:Array.from({length:n},(_,i)=>{const t=a+(i+R(-.25,.25))/n*TAU;return[cos(t),sin(t),R(lo,hi)]})}};
const poly=(s,x,y,k=.09)=>{let d=9;for(const p of s.p){const v=p[2]-x*p[0]-y*p[1],h=cl(.5+.5*(d-v)/k);d=mix(d,v,h)-k*h*(1-h)}return d};
const blob=(s,x,y,b=.86)=>{const a=atan2(y,x);return b+.07*cos(2*a+s.n)+.05*cos(3*a+s.n*2)+.03*cos(5*a+s.n*3)-hypot(x,y)};
const moon=(x,y)=>{const a=1-hypot(x*.98,y+.42),b=y+.34-.12*x*x,k=.16,h=cl(.5+.5*(a-b)/k);return mix(a,b,h)-k*h*(1-h)}; // half-moon, flat side up

/* ---------- pictures: any part listed here replaces the code-drawn one; if it fails to load, the drawn one stays ----------
   Each is a square with the fruit centred, its radius = size/2/1.06. */
const ART={Pomegranate:{skin:'pomegranate-whole.webp',cracked:'pomegranate-cracked.webp',open:'pomegranate-open.webp',burst:'pomegranate-burst.webp',shell:'pomegranate-empty.webp',aril:'pomegranate-seeds.webp',husks:'pomegranate-seeds-crushed.webp',chips:'pomegranate-skin.webp',splashes:'pomegranate-splash.webp',beads:'pomegranate-drops.webp'},
 Orange:{skin:'orange-whole.webp',open:'orange-open.webp',shell:'orange-empty.webp',seg:'orange-segments.webp',torn:'orange-segments-crushed.webp',chips:'orange-peel.webp',splashes:'orange-splash.webp'},
 Apple:{skin:'apple-whole.webp',cracked:'apple-open.webp',chunk:'apple-chunks.webp',husks:'apple-chunks-crushed.webp',splashes:'apple-splash.webp',pips:'apple-seeds.webp'},
 Pear:{skin:'pear-whole.webp',cracked:'pear-open.webp',gob:'pear-chunks.webp',husks:'pear-chunks-crushed.webp',splashes:'pear-splash.webp',pips:'apple-seeds.webp'},
 Watermelon:{skin:'watermelon-whole.webp',cracked:'watermelon-cracked.webp',open:'watermelon-burst.webp',shell:'watermelon-empty.webp',flesh:'watermelon-chunks.webp',husks:'watermelon-chunks-crushed.webp',chips:'watermelon-rind.webp',splashes:'watermelon-splash.webp',beads:'watermelon-drops.webp',pips:'watermelon-seeds.webp'}};
const PIC={},PT0={};
const img=u=>{const o={ok:0,end:0,im:new Image()},go=k=>{o.ok=k;o.end=1};o.im.onload=()=>{o.im.decode?o.im.decode().then(()=>go(1),()=>go(1)):go(1)};o.im.onerror=()=>go(0);o.im.src=(O.media??'art/')+u;return o};
function fetchSet(i){const f=SETS[i%SETS.length].name;if(PIC[f]||O.media===null)return;PT0[f]=performance.now();PIC[f]={};for(const k in ART[f])PIC[f][k]=img(ART[f][k])}
function fetchNext(){for(let i=0;i<SETS.length;i++){const p=PIC[SETS[i].name];if(!p){fetchSet(i);return}for(const k in p)if(!p[k].end)return}fetchNext=()=>{}}
function*pictures(f,a){const p=PIC[f.name];if(!p)return;for(const k in p){while(!p[k].end&&performance.now()-PT0[f.name]<12000)yield 1;if(!p[k].ok)continue;const im=p[k].im;
 const h=im.height,n=im.width/h|0,strip=()=>Array.from({length:n},(_,i)=>{const c=mk(h);c.getContext('2d').drawImage(im,-i*h,0);return c}); // a strip of square cells
 if(a.k[k]||k==='torn')a.k[k]=strip().map(c=>[c]);else a[k]=/husks|chips|splashes|beads|pips/.test(k)?strip():im}}
/* ---------- the four fruits ---------- */
const ball=(x,y)=>1-hypot(x,y),dome=(x,y)=>sqrt(max(0,1-x*x-y*y));
const N0=540;
function*pith(N,tint,deep){return yield*paint(N,N,(px,py,o)=>{const x=(px/N-.5)*2.12,y=(py/N-.5)*2.12,f=fb(x*6,y*6,3),c=mc(tint,deep,cl((f-.42)*2.4)*.55+n3(x*22,y*22)*.12);o[0]=c[0];o[1]=c[1];o[2]=c[2];
  const g=(n3(x*13+.25,y*13+.25)-n3(x*13-.25,y*13-.25))*34;o[0]+=g;o[1]+=g;o[2]+=g;o[3]=1})}
const SETS=[
{name:'Pomegranate',stock:30,dot:'#c2183c',bg:[243,169,173],ink:[74,16,36],lip:[250,222,196],gap:[96,2,30],
 thin:[212,12,48],deep:[112,0,24],al:[.80,.95],visc:.5,open:'crackWet',rays:6,angles:[-70.9,-21.3,46.7,94.5,144.4,214.9],flip:-.74,push:.27,
 hint:['Push it open with your finger','Now press the seeds'],
 *build(A){
  const lob=(x,y)=>1-.03*(1-cos(6*atan2(y,x)+.5))*ss(.2,.9,hypot(x,y));
  A.skin=yield*body(N0,(x,y)=>lob(x,y)-hypot(x,y),(x,y)=>{const l=lob(x,y),d=hypot(x,y)/l;return dome(x/l,y/l)+.09*exp(-pow((d-.2)/.09,2))+.012*fb(x*7,y*7)+.004*n3(x*40,y*40)},
   (x,y,o)=>{const z=dome(x,y),f=fb(x*2.4+3,y*2.4,z*2.4),g=n3(x*34,y*34,z*30),d=hypot(x,y);let c=mc([176,14,42],[226,62,66],cl((f-.35)*2.2));
    c=mc(c,[240,150,96],cl(ss(.60,.78,f)*.55+ss(.34,.12,d)*.35));c=mc(c,[110,6,30],cl(ss(.64,.85,g)*.4+ss(.7,1,d)*.45));o[0]=c[0];o[1]=c[1];o[2]=c[2]},
   {amb:.34,spec:.2,pow:12,box:.26,rim:.5,sss:[70,6,14]});
  const c=A.skin.getContext('2d'),r=N0/2/1.06;c.translate(N0/2,N0/2);
  let g=c.createRadialGradient(0,0,0,0,0,r*.2);g.addColorStop(0,'#2a0a08');g.addColorStop(.6,'#5d1a14');g.addColorStop(1,'#8f2a2200');c.fillStyle=g;c.beginPath();c.arc(0,0,r*.2,0,TAU);c.fill();
  for(let i=0;i<34;i++){const a=R(TAU),q=r*R(.02,.105);c.strokeStyle='#c98a3f';c.lineWidth=2;c.beginPath();c.moveTo(cos(a)*q*.4,sin(a)*q*.4);c.lineTo(cos(a)*q,sin(a)*q);c.stroke();c.fillStyle=pick(['#f0c667','#d99b3a']);c.beginPath();c.arc(cos(a)*q,sin(a)*q,3.2,0,TAU);c.fill()}
  for(let i=0;i<6;i++){const a=i/6*TAU+.3,w=.40,p=(q,t)=>[cos(a+t)*r*q,sin(a+t)*r*q],P=()=>{c.beginPath();c.moveTo(...p(.115,-w));c.quadraticCurveTo(...p(.25,-w*.8),...p(.335,R(-.03,.03)));c.quadraticCurveTo(...p(.25,w*.8),...p(.115,w));c.quadraticCurveTo(...p(.13,0),...p(.115,-w));c.closePath()};
   c.save();c.shadowColor='#3a0410aa';c.shadowBlur=9;c.shadowOffsetX=5;c.shadowOffsetY=7;const lit=cl(.5+.5*(cos(a)*.62+sin(a)*.78));g=c.createLinearGradient(...p(.1,0),...p(.33,0));g.addColorStop(0,rgb(mc([214,96,62],[150,30,34],lit)));g.addColorStop(.65,rgb(mc([236,120,84],[186,44,46],lit)));g.addColorStop(1,rgb(mc([250,186,130],[206,92,66],lit)));P();c.fillStyle=g;c.fill();c.restore();
   c.strokeStyle='#ffe0c055';c.lineWidth=2.5;c.beginPath();c.moveTo(...p(.13,-w*.5));c.quadraticCurveTo(...p(.23,-w*.35),...p(.31,0));c.stroke()}
  A.inner=yield*pith(N0,[252,232,204],[246,196,168]);
  A.bowl=yield*body(N0,(x,y)=>lob(x,y)*.985-hypot(x,y),(x,y)=>{const d=hypot(x,y),a=atan2(y,x),w=abs(sin(a*3+.4+.25*sin(d*7)))*d;return .16*ss(.99,.9,d)-.42*ss(.90,.70,d)*ss(.05,.2,w)+.05*n3(x*9,y*9)},
   (x,y,o)=>{const d=hypot(x,y),a=atan2(y,x),w=abs(sin(a*3+.4+.25*sin(d*7)))*d,wet=ss(.86,.72,d)*ss(.04,.24,w);let c=mc([253,234,206],[196,16,60],wet*.88);c=mc(c,[118,0,40],wet*cl(fb(x*5,y*5)*1.5-.45));c=mc(c,[188,24,46],ss(.95,.985,d));o[0]=c[0];o[1]=c[1];o[2]=c[2]},
   {amb:.74,spec:.3,pow:24,box:.12,rim:.1,sss:[40,8,14]});
  A.k={aril:yield*pieces(84,5,10,{seed:planes(6,.70,.88),D:(s,x,y)=>poly(s,x*1.12,y*.92,.42)+.09,w:.72,k:.62,m:{amb:.42,spec:.55,pow:46,box:.75,rim:.75,glow:1.05},
   col:(s,x,y,d,o)=>{const q=hypot(x*1.15-.08,y*.8+.05),c=mc(mc([150,2,24],[222,20,48],ss(.05,.7,d)),[255,150,140],ss(.40,.04,q)*.6);o[0]=c[0];o[1]=c[1];o[2]=c[2];return .96}})}},
 spill(G,o){for(let i=0;i<(o?36:58);i++){const a=R(TAU),out=i<36;G.toss('aril',sqrt(R())*.6,a,out?R(.95,1.95):sqrt(R())*.68,out?R(.42,.75):R(.16,.3),R(.35))}}},

{name:'Orange',dot:'#f58a07',bg:[142,211,207],ink:[8,62,66],lip:[255,240,208],gap:[214,112,8],
 thin:[255,166,16],deep:[238,98,0],al:[.72,.92],visc:.35,open:'rip',rays:6,flip:-.86,push:.27,
 hint:['Dig your thumb in','Burst the segments, then the little drops'],
 *build(A){
  const st=[];for(let i=0;i<1500;i++){const z=R(.02,1),a=R(TAU),q=sqrt(1-z*z);st.push({x:cos(a)*q,y:sin(a)*q,r:R(.017,.034),d:R(.004,.0085)})}
  A.skin=yield*body(N0,ball,(x,y)=>dome(x,y)-.05*exp(-pow(hypot(x,y)/.1,2))+.012*fb(x*4,y*4),
   (x,y,o)=>{const f=fb(x*3,y*3,dome(x,y)*3),c=mc([250,128,4],[255,166,28],cl((f-.3)*2));o[0]=c[0];o[1]=c[1];o[2]=c[2]},{amb:.42,spec:.26,pow:16,box:.32,rim:.35,sss:[80,24,0]},st);
  const c=A.skin.getContext('2d');c.translate(N0/2,N0/2);c.fillStyle='#7a8f3a';c.strokeStyle='#4f6a24';c.lineWidth=2;c.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU,q=i&1?9:21;c.lineTo(cos(a)*q,sin(a)*q)}c.closePath();c.fill();c.stroke();c.fillStyle='#b9a06a';c.beginPath();c.arc(-1,-1,6,0,TAU);c.fill();
  A.inner=yield*pith(N0,[255,246,222],[255,216,150]);
  A.bowl=yield*body(N0,(x,y)=>.985-hypot(x,y),(x,y)=>.14*ss(.99,.9,hypot(x,y))-.12*ss(.9,.6,hypot(x,y))+.03*n3(x*9,y*9),(x,y,o)=>{const d=hypot(x,y),c=mc(mc([255,243,214],[255,206,128],cl(fb(x*7,y*7)*1.4-.4)),[250,140,16],ss(.93,.97,d));o[0]=c[0];o[1]=c[1];o[2]=c[2]},{amb:.6,spec:.1,pow:12,box:.05,rim:.1});
  A.k={seg:yield*pieces(210,2,10,{seed:()=>({n:R(99)}),D:(s,x,y)=>moon(x,y),w:.34,k:.42,bump:(s,x,y)=>{const a=atan2(y+.9,x);return .035*n3(a*13+s.n,hypot(x,y+.9)*3.2)},m:{amb:.55,spec:.4,pow:36,box:.5,rim:.3,glow:.5},
    col:(s,x,y,d,o)=>{const a=atan2(y+.9,x),q=hypot(x,y+.9),v=n3(a*15+s.n,q*3.4+s.n),c=mc(mc([255,142,8],[255,186,52],v),[255,240,206],cl(ss(.075,.02,d)*.8+ss(.72,.95,n3(a*5+s.n,q*1.1))*.3));o[0]=c[0];o[1]=c[1];o[2]=c[2];return .98}}),
   sac:yield*pieces(66,3,10,{seed:()=>({n:R(99)}),D:(s,x,y)=>{const t=cl((x+.9)/1.8);return mix(.2,.62,ss(0,.75,t))*sqrt(cl(1-pow(abs(x)/.95,3)))-abs(y)},w:.5,k:.6,m:{amb:.5,spec:.6,pow:40,box:.8,rim:.6,glow:.8},col:(s,x,y,d,o)=>{const c=mc([255,132,0],[255,190,50],ss(0,.5,d));o[0]=c[0];o[1]=c[1];o[2]=c[2];return .95}})}},
 spill(G){for(let i=0;i<10;i++){const a=i/10*TAU+R(-.1,.1);G.toss('seg',.45,a,i&1?R(.72,.86):R(1.3,1.6),R(.4,.6),i*.035,a+PI*1.5)}}},

{name:'Apple',dot:'#d3202a',bg:[176,214,132],ink:[28,62,16],lip:[255,246,214],gap:[236,214,150],
 thin:[252,240,176],deep:[226,190,84],al:[.42,.74],visc:.25,open:'snap',rays:8,cuts:[[[-0.018,-0.036],[0.009,-0.288],[0.062,-0.540],[0.151,-0.718],[0.261,-0.926],[0.294,-1.089]],[[-0.018,-0.036],[0.092,0.142],[0.270,0.246],[0.507,0.350],[0.789,0.513],[0.938,0.596]],[[-0.018,-0.036],[0.018,0.217],[-0.027,0.395],[-0.175,0.602],[-0.323,0.929],[-0.377,1.062]],[[-0.018,-0.036],[-0.175,-0.080],[-0.398,-0.036],[-0.650,0.113],[-0.902,0.276],[-1.036,0.341]]],flip:.1,push:.36,vanish:1,
 hint:['Press hard, it snaps','Crunch every piece'],
 *build(A){
  const lob=(x,y)=>1-.02*(1-cos(5*atan2(y,x)));
  const st=[];for(let i=0;i<10;i++)st.push({x:0,y:0,r:.01,d:0});
  A.skin=yield*body(N0,(x,y)=>lob(x,y)-hypot(x,y),(x,y)=>{const l=lob(x,y),d=hypot(x,y);return dome(x/l,y/l)-.42*exp(-pow(d/.19,2))+.02*cos(5*atan2(y,x))*ss(.1,.4,d)*ss(1,.5,d)},
   (x,y,o)=>{const d=hypot(x,y),a=atan2(y,x),s=n3(cos(a)*16,sin(a)*16,d*1.6),t=n3(cos(a)*46,sin(a)*46,d*2),f=fb(x*2+7,y*2);let c=mc([188,10,26],[232,44,38],s*.7+t*.3);c=mc(c,[246,190,70],cl(ss(.55,.12,d+(s-.5)*.35)*.9+ss(.6,.8,f)*ss(.4,.8,s)*.7));c=mc(c,[150,140,40],ss(.16,.03,d)*.7);
    const X=x*17,Y=y*17,h=hs(floor(X),floor(Y),5);if(h>.72){const q=hypot(X-floor(X)-.5,Y-floor(Y)-.5);c=mc(c,[255,224,170],ss(.13,.05,q)*.8)}o[0]=c[0];o[1]=c[1];o[2]=c[2]},{amb:.34,spec:.3,pow:26,box:.7,rim:.45,sss:[60,6,0]});
  const c=A.skin.getContext('2d');c.translate(N0/2,N0/2);c.lineCap='round';c.save();c.shadowColor='#2008';c.shadowBlur=10;c.shadowOffsetX=10;c.shadowOffsetY=16;c.strokeStyle='#5b3a1c';c.lineWidth=15;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(10,-34,38,-58);c.stroke();
  c.fillStyle='#4f8f2c';c.beginPath();c.moveTo(14,-26);c.quadraticCurveTo(52,8,124,-22);c.quadraticCurveTo(74,-66,14,-26);c.fill();c.restore();c.strokeStyle='#a9d46c';c.lineWidth=3;c.beginPath();c.moveTo(20,-26);c.quadraticCurveTo(66,-34,114,-23);c.stroke();c.strokeStyle='#a27443';c.lineWidth=4;c.beginPath();c.moveTo(-3,-5);c.quadraticCurveTo(7,-36,34,-59);c.stroke();
  A.inner=null;A.bowl=null;
  const fl=(o,x,y,n)=>{const f=fb(x*5+n,y*5);const c=mc([255,248,218],[246,226,160],cl((f-.3)*1.6));o[0]=c[0];o[1]=c[1];o[2]=c[2]},put=(o,c,t)=>{for(let i=0;i<3;i++)o[i]=mix(o[i],c[i],t)};
  A.k={wedge:yield*pieces(230,2,10,{seed:()=>({n:R(99)}),D:(s,x,y)=>moon(x,y),w:.2,k:.3,bump:(s,x,y)=>.03*fb(x*8+s.n,y*8)-.12*ss(.24,.1,hypot(x*.8,y+.22)),m:{amb:.62,spec:.18,pow:24,box:.2,rim:.15,glow:.15},
    col:(s,x,y,d,o)=>{fl(o,x,y,s.n);const e=1-hypot(x*.98,y+.42);put(o,[222,196,110],ss(.24,.12,hypot(x*.8,y+.22))*.6);put(o,[204,26,34],ss(.11,.075,e));for(const q of[-1,1])put(o,[74,34,16],ss(.055,.035,hypot((x-q*.1)*.75,(y+.2)*1.5)))}}),
   chunk:yield*pieces(120,5,8,{seed:planes(5,.6,.86),D:(s,x,y)=>poly(s,x,y,.05),w:.22,k:.34,bump:(s,x,y)=>.06*fb(x*6+s.n,y*6),m:{amb:.6,spec:.2,pow:24,box:.24,rim:.15,glow:.15},col:(s,x,y,d,o)=>{fl(o,x,y,s.n);const p=s.p[0];put(o,[208,26,34],ss(.17,.13,p[2]-x*p[0]-y*p[1]))}})}},
 spill(G,o,A){if(A.cracked&&A.k.chunk[0].length===1)return quarters();for(let i=0;i<8;i++){const a=i/8*TAU+R(-.08,.08);G.toss('wedge',.4,a,i&1?R(.55,.7):R(1.2,1.5),R(.34,.5),0,a-PI/2)}}},

{name:'Pear',dot:'#c8cf3c',bg:[205,184,232],ink:[54,28,92],lip:[250,244,200],gap:[196,176,70],
 thin:[244,236,150],deep:[204,190,56],al:[.58,.86],visc:1.3,open:'squelch',rays:2,cuts:[[[-0.021,-0.073],[0.070,-0.330],[0.115,-0.542],[0.236,-0.739],[0.373,-0.876],[0.464,-1.027]],[[-0.021,-0.073],[0.161,0.124],[0.312,0.306],[0.479,0.488],[0.645,0.700],[0.736,0.806]],[[-0.021,-0.073],[-0.173,0.064],[-0.339,0.230],[-0.536,0.427],[-0.673,0.670],[-0.748,0.791]],[[-0.021,-0.073],[-0.233,-0.164],[-0.430,-0.285],[-0.612,-0.436],[-0.779,-0.558],[-0.900,-0.648]]],flip:-.7,push:.2,
 hint:['It is ripe. Sink your finger in','Squeeze them slowly'],
 *build(A){
  const sd=(x,y)=>{const a=.70-hypot(x,y-.27),b=.34-hypot(x+.03,y+.56),k=.55,h=cl(.5+.5*(a-b)/k);return mix(b,a,h)+k*h*(1-h)};A.D=sd;
  A.skin=yield*body(N0,sd,(x,y)=>{const t=cl(sd(x,y)/.72);return sqrt(1-(1-t)*(1-t))*.74+.012*fb(x*6,y*6)},
   (x,y,o)=>{const f=fb(x*2.6+1,y*2.6),g=n3(x*42,y*42);let c=mc([176,190,40],[228,214,72],cl((f-.3)*2));c=mc(c,[232,140,62],ss(.1,.7,x*.8+y*.4)*.42);c=mc(c,[126,100,36],cl(ss(.72,.9,g)*.5+ss(-.68,-.88,y)*.55));o[0]=c[0];o[1]=c[1];o[2]=c[2]},{amb:.42,spec:.22,pow:14,box:.34,rim:.35,sss:[40,34,0]});
  const c=A.skin.getContext('2d'),r=N0/2/1.06;c.translate(N0/2,N0/2);c.lineCap='round';c.strokeStyle='#5a4020';c.lineWidth=14;c.beginPath();c.moveTo(-8,-.84*r);c.quadraticCurveTo(-6,-.95*r,18,-1.0*r);c.stroke();c.strokeStyle='#a0804c';c.lineWidth=4;c.beginPath();c.moveTo(-11,-.85*r);c.quadraticCurveTo(-9,-.95*r,14,-1.01*r);c.stroke();
  A.inner=yield*pith(N0,[252,246,206],[236,222,140]);A.bowl=null;
  A.k={gob:yield*pieces(170,4,8,{seed:()=>({n:R(99)}),D:blob,w:.85,k:.6,bump:(s,x,y)=>.10*n3(x*1.5+s.n,y*1.5),m:{amb:.6,spec:.4,pow:30,box:.5,rim:.35,glow:.35,sss:[40,34,0]},
   col:(s,x,y,d,o)=>{const f=n3(x*2+s.n,y*2)*.6+n3(x*15,y*15+s.n)*.25,c=mc([249,243,196],[230,212,112],cl(f*.55+ss(.42,0,d)*.6));o[0]=c[0];o[1]=c[1];o[2]=c[2];return .97}})}},
 spill(G,o,A){if(A.cracked)return quarters();for(let i=0;i<20;i++){const a=R(TAU);G.toss('gob',R(.4),a,sqrt(R(.03,1))*1.6,R(.25,.42),i*.03)}}}];

SETS.push({name:'Watermelon',heavy:1.6,quick:.2,dot:'#2f8f45',bg:[255,209,102],ink:[104,48,0],lip:[250,244,214],gap:[214,30,48],
 thin:[255,74,84],deep:[196,14,42],al:[.72,.9],visc:.45,open:'thud',rays:6,flip:-.7,push:.24,
 stock:16,loose:'flesh',few:7,hole:.4,
 hint:['Thump it until it cracks','Pop the red chunks'],
 *build(A){
  A.skin=yield*body(N0,ball,(x,y)=>dome(x,y)+.01*fb(x*5,y*5),(x,y,o)=>{const a=atan2(y,x),d=hypot(x,y),w=sin(a*9+2*fb(x*5,y*5,1))*.5+.5+(fb(x*14,y*14)-.5)*.5,c=mc([22,84,38],[128,186,88],ss(.35,.65,w)*ss(0,.2,d));o[0]=c[0];o[1]=c[1];o[2]=c[2]},{amb:.4,spec:.25,pow:20,box:.4,rim:.4});
  A.inner=yield*pith(N0,[246,250,220],[206,232,160]);
  A.bowl=yield*body(N0,(x,y)=>.985-hypot(x,y),(x,y)=>.1*ss(.99,.88,hypot(x,y))+.05*n3(x*9,y*9),(x,y,o)=>{const d=hypot(x,y),c=mc(mc([236,44,58],[250,240,214],ss(.8,.88,d)),[52,122,56],ss(.94,.97,d));o[0]=c[0];o[1]=c[1];o[2]=c[2]},{amb:.6,spec:.3,pow:24,box:.12,rim:.1});
  A.k={flesh:yield*pieces(150,4,8,{seed:planes(6,.66,.88),D:(s,x,y)=>poly(s,x,y,.14),w:.5,k:.5,bump:(s,x,y)=>.09*fb(x*6+s.n,y*6),m:{amb:.55,spec:.4,pow:30,box:.4,rim:.3,glow:.4},col:(s,x,y,d,o)=>{const c=mc([224,28,46],[255,96,96],fb(x*5+s.n,y*5));o[0]=c[0];o[1]=c[1];o[2]=c[2]}})};
  A.pips=[mk(64)];const c=A.pips[0].getContext('2d');c.translate(32,32);c.rotate(.6);c.fillStyle='#1d1210';c.beginPath();c.moveTo(0,-28);c.bezierCurveTo(24,-6,20,26,0,27);c.bezierCurveTo(-20,26,-24,-6,0,-28);c.fill();c.fillStyle='#ffffff66';c.beginPath();c.ellipse(-7,2,3.4,9,.2,0,TAU);c.fill()},
 spill(G){for(let i=0;i<11;i++){const a=i/11*TAU+R(-.2,.2);G.toss('flesh',R(.2,.62),a,i&1?R(1.3,1.55):R(1.6,1.95),R(.4,.62),i*.03)}}});
SETS.splice(1,0,SETS.splice(2,1)[0]); // play order: pomegranate, apple, orange, pear, watermelon, so the two that look alike are apart

const say=f=>O.fruits?.[f.name]||f,UI={on:'Turn sound on',off:'Mute sound',all:'Sound and vibration are on',buzz:'Only vibration is on',none:'Sound and vibration are off',...O.ui};
const KIND={ // radius, seconds to give, splash size, droplets, sound
 aril:{r:15.5,t:.075,s:20,n:11,snd:'pop',sp:210,husk:1},
 seg:{r:40,t:.12,s:44,n:20,snd:'burst',sp:260,kids:['sac',5,38]},
 torn:{r:43,t:.1,s:42,n:20,snd:'burst',sp:270,kids:['sac',5,38]}, // a segment after its first push
 sac:{r:12.5,t:.05,s:15,n:8,snd:'tinypop',sp:200},
 wedge:{r:44,t:.08,s:22,n:12,snd:'crunch',sp:300,kids:['chunk',4,34],mist:22,crumb:8},
 quarter:{r:70,t:.1,s:34,n:20,snd:'crunch',sp:340,kids:['chunk',6,58],mist:34,crumb:14},
 chunk:{r:20,rp:27,t:.07,s:23,n:9,snd:'crunch',sp:260,mist:14,crumb:12},
 flesh:{r:25,rp:30,t:.1,s:33,n:17,snd:'melon',sp:260,pips:2},
 gob:{r:29,rp:31,t:.34,s:38,n:10,snd:'squelch',sp:120,ooze:1}};

/* ---------- sound: every effect is synthesised once into a buffer, then played with small variations ---------- */
const SR=44100,SND={};
const svf=()=>{let l=0,b=0;return(x,f,q)=>{f=2*sin(PI*min(f,8000)/SR);b+=f*(x-l-q*b);l+=f*b;return b}};
const nz=()=>Math.random()*2-1;
const bub=(o,t,f0,f1,d,g)=>{let p=0,s=t*SR|0,n=min(o.length-s,d*5*SR|0);for(let i=0;i<n;i++){const u=i/SR,e=exp(-u/d)*min(1,i/30);p+=TAU*(f0+(f1-f0)*(1-exp(-u/d*1.4)))/SR;o[s+i]+=sin(p)*e*g}};
const tick=(o,t,f,d,g)=>{const s=t*SR|0,n=min(o.length-s,d*6*SR|0),F=svf();for(let i=0;i<n;i++)o[s+i]+=F(nz()*(i<d*SR?1:0),f,.35)*exp(-i/SR/d)*g};
const wet=(o,t,f0,f1,d,g,cr=.7)=>{const F=svf(),s=t*SR|0,n=min(o.length-s,d*5*SR|0);let c=0;for(let i=0;i<n;i++){const u=i/SR;if(Math.random()<.004)c=1;c*=.994;o[s+i]+=F(nz(),mix(f1,f0,exp(-u/d*1.5)),.5)*exp(-u/d)*min(1,i/90)*(1-cr+cr*c*1.6)*g}};
const norm=(o,p)=>{let m=1e-6;for(const v of o)m=max(m,abs(v));for(let i=0;i<o.length;i++)o[i]*=p/m*min(1,(o.length-i)/400);return o};
const REC={
 pop:[7,.42,o=>{const f=R(230,400);bub(o,0,f,f*2.6,.022,1);tick(o,0,3200,.0025,.8);wet(o,.004,1900,520,.05,1.5);for(let i=0;i<8;i++)bub(o,R(.04,.26),R(800,2300),R(1500,3000),R(.004,.012),R(.05,.17))},.8],
 tinypop:[6,.24,o=>{const f=R(520,900);bub(o,0,f,f*2.2,.011,1);tick(o,0,4200,.0015,.5);wet(o,.002,3000,1200,.022,.8);for(let i=0;i<3;i++)bub(o,R(.02,.13),R(1500,3200),3400,.005,.12)},.55],
 burst:[4,.6,o=>{bub(o,0,150,420,.04,1);wet(o,0,2600,480,.1,2.2);for(let i=0;i<22;i++)bub(o,R(.02,.38),R(600,2400),R(1300,3000),R(.004,.014),R(.06,.2));for(let i=0;i<14;i++)tick(o,R(.12),R(2000,5000),.002,.4)},.9],
 crunch:[6,.42,o=>{bub(o,0,170,70,.03,.9);for(let i=0;i<34;i++){const t=pow(Math.random(),1.9)*.24;tick(o,t,R(900,5200),R(.0015,.006),R(.5,1.5)*(1-t*2.6))}wet(o,.01,3200,1400,.05,.7,.9)},.85],
 squelch:[5,.75,o=>{const F=svf(),G=svf(),w=R(6,10),p=R(6);for(let i=0;i<o.length;i++){const u=i/SR,e=min(1,u/.05)*exp(-max(0,u-.16)/.11),f=420+330*sin(u*w*TAU/2+p);o[i]+=(F(nz(),f,.22)*1.2+G(nz(),f*3.1,.4)*.35)*e*(.6+.4*sin(u*TAU*w*3.7))}bub(o,.18,110,300,.05,1.3);for(let i=0;i<7;i++)bub(o,R(.1,.45),R(180,700),R(400,1200),R(.01,.025),R(.15,.4))},.85],
 dab:[4,.25,o=>{wet(o,0,900,350,.04,1.4,.5);bub(o,.01,260,560,.018,.7);for(let i=0;i<3;i++)bub(o,R(.03,.13),R(900,2000),2200,.006,.12)},.4],
 drip:[5,.09,o=>{bub(o,0,R(900,1700),R(2000,2900),.009,1)},.12],
 creak:[4,.34,o=>{const F=svf(),f=R(500,900);let t=0;const im=new Float32Array(o.length);while(t<.27){im[t*SR|0]=R(.4,1);t+=R(.007,.02)*(1+t*2)}for(let i=0;i<o.length;i++)o[i]=F(im[i]*9+nz()*.02,f+i/SR*500,.16);wet(o,0,700,400,.09,.4,.3)},.42],
 crackWet:[2,1,o=>{bub(o,0,140,60,.05,1.2);for(let i=0;i<46;i++)tick(o,pow(Math.random(),1.5)*.42,R(500,3400),R(.002,.008),R(.4,1.4));wet(o,.05,1500,420,.16,2,.8);for(let i=0;i<26;i++)bub(o,R(.12,.8),R(400,1700),R(900,2600),R(.005,.02),R(.06,.24))},.9],
 rip:[2,.95,o=>{for(let i=0;i<110;i++){const t=pow(Math.random(),.8)*.6;tick(o,t,R(1200,5200),R(.001,.005),R(.2,.9)*(.4+t))}wet(o,.08,5200,3000,.18,.6,.4);wet(o,.5,1800,500,.09,1.8);bub(o,.52,120,260,.05,1)},.8],
 snap:[2,.7,o=>{tick(o,0,2600,.01,3);bub(o,0,240,70,.045,1.6);for(let i=0;i<48;i++)tick(o,.012+pow(Math.random(),1.7)*.3,R(900,5600),R(.001,.006),R(.4,1.4));wet(o,.02,3000,900,.07,1,.8)},.95],
 melon:[5,.5,o=>{bub(o,0,190,330,.03,.9);for(let i=0;i<16;i++)tick(o,pow(Math.random(),1.6)*.13,R(900,3600),R(.001,.005),R(.3,.9));wet(o,.004,2300,520,.075,1.9,.8);for(let i=0;i<12;i++)bub(o,R(.03,.32),R(500,1900),R(1000,2600),R(.004,.014),R(.06,.18))},.88],
 thud:[2,1,o=>{bub(o,0,120,48,.09,2);for(let i=0;i<40;i++)tick(o,.01+pow(Math.random(),1.5)*.4,R(400,3000),R(.002,.009),R(.4,1.5));wet(o,.06,1400,380,.15,2,.8);for(let i=0;i<18;i++)bub(o,R(.15,.8),R(350,1400),R(800,2200),R(.006,.02),R(.06,.22))},.95],
 thump:[1,.4,o=>{bub(o,0,130,52,.07,1);wet(o,0,500,160,.03,.8,.1)},.7],
 whoosh:[1,.8,o=>{const F=svf();for(let i=0;i<o.length;i++){const u=i/o.length;o[i]=F(nz(),mix(300,1500,sin(u*PI)),.7)*pow(sin(u*PI),2)}},.16]};
function*sounds(){for(const k in REC){const[n,d,f,p]=REC[k];SND[k]=[];for(let i=0;i<n;i++){const o=new Float32Array(d*SR|0);f(o);SND[k].push(norm(o,p));yield}}}
let trouble='',AC,bus,muted=false,voices=0,askedAt=-1e9,stuck=0,hush=null;
// an iPhone in Silent mode mutes a page's sound effects unless the page says that it is playing media
function session(){try{const a=navigator.audioSession,t=muted?'ambient':'playback';if(a){if(a.type!==t)a.type=t}else if(!hush&&!muted&&/iP(hone|ad|od)/.test(navigator.userAgent||'')){hush=new Audio('data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==');hush.loop=true;hush.play().catch(()=>{hush=null})}}catch(e){}}
function unlock(){session();try{if(AC&&AC.state!=='running'&&stuck>3){AC.close().catch(()=>{});AC=null;voices=0;stuck=0}if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C();const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.attack.value=.003;comp.release.value=.16;
   bus=AC.createGain();bus.gain.value=muted?0:.9;bus.connect(comp);comp.connect(AC.destination); // the plain path first: nothing below may ever silence it
   try{const sr=AC.sampleRate,ir=AC.createBuffer(2,sr*.32|0,sr); // an echo must have the phone's own rate (often 48000), or the browser refuses it
   for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<d.length;i++){l+=(nz()-l)*.35;d[i]=l*exp(-i/sr/.065)}}
   const cv=AC.createConvolver(),wg=AC.createGain();cv.buffer=ir;wg.gain.value=.35;bus.connect(cv);cv.connect(wg);wg.connect(comp)}catch(e){trouble='echo '+e.name}}
  if(AC.state!=='running'){stuck++;askedAt=performance.now();AC.resume().then(()=>{stuck=0}).catch(()=>{})}else stuck=0}catch(e){trouble=String(e)}}
for(const t of['pointerup','touchend','click','keydown'])addEventListener(t,unlock,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(AC)try{(document.hidden?AC.suspend():AC.resume()).catch(()=>{})}catch(e){}});
function play(k,x,g=1,rate=1){if(!AC||muted||voices>30||!SND[k]?.length||AC.state!=='running'&&(voices>5||performance.now()-askedAt>900))return;let b=pick(SND[k]);if(b instanceof Float32Array){const i=SND[k].indexOf(b),q=AC.createBuffer(1,b.length,SR);q.getChannelData(0).set(b);b=SND[k][i]=q}
 const s=AC.createBufferSource(),v=AC.createGain();s.buffer=b;s.playbackRate.value=rate*R(.9,1.13);v.gain.value=g;s.connect(v);if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=cl(x/W*1.4-.7,-.7,.7);v.connect(p);p.connect(bus)}else v.connect(bus);voices++;const own=AC;s.onended=()=>{if(own===AC)voices--};s.start()}
const canBuzz=!!navigator.vibrate&&matchMedia('(pointer:coarse)').matches;let buzzOn=canBuzz,buzzAt=-1e9;
const buzz=(n,big)=>{const t=performance.now();if(!buzzOn||!big&&t-buzzAt<70||navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;buzzAt=t;const h=F.heavy||1;try{navigator.vibrate(Array.isArray(n)?n.map((v,i)=>i&1?v:round(v*h)):round(n*h))}catch(e){}};

/* ---------- stage ---------- */
const cv=document.getElementById('c'),cx=cv.getContext('2d',{alpha:false}),hintEl=document.getElementById('hint'),nav=document.getElementById('nav'),snd=document.getElementById('snd');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let TOP=0,LX=0,RX=0,W=1,Hh=1,DPR=1,U=1,V=1,FR=1,X0=0,Y0=0,ground,decal,dcx,snap;
let fi=0,F=SETS[0],A=null,phase='load',pt=0,dmg=0,rays=[],shards=[],P=[],queue=[],drops=[],fx=[],shake=0,reveal=0,clock=0,idle=0,popped=0;
const ptr=new Map();

/* juice: a small height field. Splashes stamp into it, surface tension rounds and joins them, then it is lit like liquid */
const J={T:24,init(){this.q=max(1.6,sqrt(W*Hh/150000));this.w=Math.ceil(W/this.q);this.h=Math.ceil(Hh/this.q);const n=this.w*this.h;this.f=new Float32Array(n);this.g=new Float32Array(n);this.d=new Float32Array(n);this.tw=Math.ceil(this.w/this.T);this.th=Math.ceil(this.h/this.T);this.ttl=new Float32Array(this.tw*this.th);this.live=new Uint8Array(this.tw*this.th);this.wet=new Uint8Array(this.tw*this.th);this.odd=false;this.c=mk(this.w,this.h);this.x=this.c.getContext('2d');this.im=this.x.createImageData(this.T,this.T);this.grow=[]},
 stamp(x,y,r,amt){const q=this.q,w=this.w;x/=q;y/=q;r/=q;const a=max(1,x-r-2|0),b=min(w-2,x+r+2|0),c=max(1,y-r-2|0),e=min(this.h-2,y+r+2|0);if(a>b||c>e)return;
  for(let j=c;j<=e;j++)for(let i=a;i<=b;i++){const d=hypot(i-x,j-y),k=j*w+i,v=cl((r-d)*.6+.5);if(v>this.f[k])this.f[k]=v;if(d<r)this.d[k]=min(1.6,this.d[k]+amt*(1-d*d/(r*r)))}
  const T=this.T;for(let j=c/T|0;j<=(e/T|0);j++)for(let i=a/T|0;i<=(b/T|0);i++)this.ttl[j*this.tw+i]=F.visc+.3},
 splat(x,y,r,arms,reach,slow=.13){const A=[];for(let i=0;i<arms;i++)A.push([(i+R(.8))/arms*TAU,R(.85,reach),R(.09,.26)]);this.grow.push({x,y,r,A,t:0,slow})},
 step(dt){for(const s of this.grow){s.t+=dt/s.slow;const e=1-pow(1-min(1,s.t),2.2);this.stamp(s.x,s.y,s.r*(.45+.55*e),.05);for(const[a,l,w]of s.A){const d=s.r*l*e;this.stamp(s.x+cos(a)*d,s.y+sin(a)*d,s.r*w*(1.9-1.45*e)+(e>.97?s.r*w*.6:0),.03)}}this.grow=this.grow.filter(s=>s.t<1);
  this.odd=!this.odd;if(this.odd)this.flow()},
 // the liquid moves on one frame and is drawn on the next, so neither frame carries both. A tile rests as soon as it is still
 flow(){const{T,w,h,f,g,tw,th,ttl,live}=this;live.fill(0);
  for(let ty=0,z=0;ty<th;ty++)for(let tx=0;tx<tw;tx++,z++){if(ttl[z]<=0)continue;const i0=max(1,tx*T),i1=min(w-1,tx*T+T);let mv=0;
   for(let j=max(1,ty*T),J1=min(h-1,ty*T+T);j<J1;j++){let k=j*w+i0,a=f[k-1],m=f[k],da=f[k-w-1]+f[k+w-1],dm=f[k-w]+f[k+w];
    for(const e=j*w+i1;k<e;k++){const b=f[k+1],db=f[k-w+1]+f[k+w+1];let v=m*.36+(a+b+dm)*.11+(da+db)*.05;
     if(v>0){v+=.95*v*(1-v)*(v-.44);if(v<.003)v=0;const c=v>m?v-m:m-v;if(c>mv)mv=c}g[k]=v;a=m;m=b;da=dm;dm=db}}
   live[z]=mv>.0035?2:1}
  for(let ty=0,z=0;ty<th;ty++)for(let tx=0;tx<tw;tx++,z++){if(!live[z])continue;for(let j=max(1,ty*T),J1=min(h-1,ty*T+T);j<J1;j++){const k=j*w+max(1,tx*T);f.set(g.subarray(k,j*w+min(w-1,tx*T+T)),k)}
   if(live[z]===1&&ttl[z]<F.visc+.2)ttl[z]=0;else ttl[z]-=1/30;this.wet[z]=1}},
 paint(){const{T,w,h,f,d,tw,th,wet}=this,o=this.im.data,[t0,t1,t2]=F.thin,p=F.deep,p0=p[0]-t0,p1=p[1]-t1,p2=p[2]-t2,l0=L[0],l1=L[1],A0=F.al[0]*255,A1=(F.al[1]-F.al[0])*255;
  for(let ty=0,z=0;ty<th;ty++)for(let tx=0;tx<tw;tx++,z++){if(!wet[z])continue;wet[z]=0;
   for(let b=0,i=0;b<T;b++){const Y=ty*T+b;let k=Y*w+tx*T;for(let a=0;a<T;a++,i+=4,k++){const X=tx*T+a;if(X<1||Y<1||X>=w-1||Y>=h-1){o[i+3]=0;continue}const v=f[k];if(v<.3){o[i+3]=0;continue}
    const gx=(f[k-1]-f[k+1])*1.25+(d[k-1]-d[k+1])*.55,gy=(f[k-w]-f[k+w])*1.25+(d[k-w]-d[k+w])*.55,q=1/sqrt(gx*gx+gy*gy+1),s=(gx*l0+gy*l1)*q;let e=d[k]*.5;if(e>1)e=1;
    let H=(.86-gx*.33-gy*.42)*q;H=H<0?0:H>1?1:H;const e1=((gx<0?-gx:gx)+(gy<0?-gy:gy))*3.4,H2=H*H,H4=H2*H2,H8=H4*H4,sp=H8*H8*H8*H4*H2*(e1<1?e1:1)*250,gl=s<0?-s*120:-s*60;let u=(v-.34)/.28;u=u<0?0:u>1?1:u;
    o[i]=t0+p0*e+gl+sp;o[i+1]=t1+p1*e+gl*.8+sp;o[i+2]=t2+p2*e+gl*.8+sp;o[i+3]=u*u*(3-2*u)*(A0+A1*e)+sp*.3}}
   this.x.putImageData(this.im,tx*T,ty*T)}},
 at(x,y){return this.f[(y/this.q|0)*this.w+(x/this.q|0)]>.5}};

const built=[];let job=null,jobFor=-1;
function*build(i){const a={},f=SETS[i];yield*f.build(a);yield*pictures(f,a);if(a.cracked){a.mask=mk(480);a.D=null};if(a.shell)a.full=mk(720)
 const m=f.thin;a.drop=yield*paint(44,44,(x,y,o)=>{x=(x-22)/19;y=(y-22)/19;const d=hypot(x,y);if(d>1.05)return;const z=sqrt(max(0,1-d*d));o[0]=m[0];o[1]=m[1];o[2]=m[2];light(o,x,y,z,{amb:.6,spec:.5,pow:26,box:.8,rim:.4,glow:.6});o[3]=ss(1.05,.92,d)*.94});
 const sh=mk(64),s=sh.getContext('2d'),g=s.createRadialGradient(32,32,2,32,32,32),D=mc(f.deep,[40,10,30],.55);g.addColorStop(0,rgb(D,.62));g.addColorStop(.55,rgb(D,.34));g.addColorStop(1,rgb(D,0));s.fillStyle=g;s.fillRect(0,0,64,64);a.shadow=sh;
 a.dent=built[0]?.dent||(yield*paint(120,120,(x,y,o)=>{x=(x-60)/60;y=(y-60)/60;const d=hypot(x,y);if(d>1)return;const b=sin(PI*pow(d,.8)),t=-(x*L[0]+y*L[1])/(d+.01)/.72,v=t*b;o[0]=o[1]=o[2]=v>0?255:0;if(v<0)o[0]=40;o[3]=v>0?v*.30:-v*.62+.22*(1-ss(0,.5,d));}));
 a.press=mk(120);const pr=a.press.getContext('2d');pr.drawImage(a.dent,0,0);pr.globalCompositeOperation='source-atop';pr.globalAlpha=.75;pr.fillStyle=rgb(mc(m,f.deep,.7));pr.fillRect(0,0,120,120);
 built[i]=a}
const need=i=>{fetchSet(i);if(built[i]||jobFor===i)return;jobFor=i;job=build(i)};
let sj=sounds();
function work(ms){const t=performance.now();while(performance.now()-t<ms){if(job){const q=job.next();if(q.done){job=null;jobFor=-1}else if(q.value)break}else if(sj){if(sj.next().done)sj=null}else break}}

/* fit: the fruit takes its size from the screen (U), loose pieces never get smaller than a fingertip (V) */
function size(){TOP=max(0,(nav.offsetTop||8)-8);LX=max(0,(nav.offsetLeft||6)-6);RX=max(0,(cv.clientWidth||0)-(snd.offsetLeft||1e9)-52);const w=cv.clientWidth||innerWidth||360,h=cv.clientHeight||innerHeight||640,dp=min(devicePixelRatio||1,2.5,sqrt(8.5e6/(w*h)));if(w===W&&h===Hh&&dp===DPR)return;
 const first=W===1,o={U,V,X0,Y0,W,Hh,f:J.f,d:J.d,w:J.w,h:J.h,q:J.q,decal};W=w;Hh=h;DPR=dp;cv.width=round(W*DPR);cv.height=round(Hh*DPR);
 U=cl(min(W,Hh*(W>Hh?.70:.58))/390,.6,2.8);V=max(U,.82);FR=132*U;X0=W/2;Y0=W>Hh?Hh*.53:Hh*.51;J.init();decal=mk(W*DPR,Hh*DPR);dcx=decal.getContext('2d');drawGround();
 if(first){dcx.scale(DPR,DPR);return}
 // the window changed or the phone turned: carry everything over, scaled about the fruit
 const k=U/o.U,kv=V/o.V,mx=x=>X0+(x-o.X0)*k,my=y=>Y0+(y-o.Y0)*k;for(const q of ptr.values()){q.x=mx(q.x);q.y=my(q.y)}
 dcx.scale(DPR,DPR);dcx.drawImage(o.decal,mx(0),my(0),o.W*k,o.Hh*k);
 for(let y=0;y<J.h;y++)for(let x=0;x<J.w;x++){const a=(o.X0+(x*J.q-X0)/k)/o.q|0,b=(o.Y0+(y*J.q-Y0)/k)/o.q|0;if(a>0&&b>0&&a<o.w-1&&b<o.h-1){J.f[y*J.w+x]=o.f[b*o.w+a];J.d[y*J.w+x]=o.d[b*o.w+a]}}J.ttl.fill(.25);
 for(const p of P){const z=p.k==='quarter'?k:kv;p.x=cl(mx(p.x),LX+p.r*z,W-RX-p.r*z);p.y=cl(my(p.y),TOP+64+p.r*z,Hh-p.r*z-8);p.r*=z;p.vx*=k;p.vy*=k;p.z*=k;p.vz*=k}
 for(const d of[...drops,...fx]){d.x=mx(d.x);d.y=my(d.y);d.r*=k;if(d.vx!==undefined){d.vx*=k;d.vy*=k;d.vz*=k;d.z*=k}}holes=holes.map(h=>[mx(h[0]),my(h[1])])}
function drawGround(){ground=mk(W,Hh);const g=ground.getContext('2d'),b=F.bg;g.fillStyle=rgb(b);g.fillRect(0,0,W,Hh);
 let q=g.createRadialGradient(W*.25,Hh*.2,0,W*.4,Hh*.4,hypot(W,Hh)*.8);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(.5,'rgba(255,255,255,0)');q.addColorStop(1,rgb(mc(b,F.ink,.6),.5));g.fillStyle=q;g.fillRect(0,0,W,Hh);
 g.save();g.translate(W*.5,Hh*.42);g.rotate(-.5);g.transform(1,.12,-.1,1,0,0);const s=max(W,Hh)*.34;for(let e=0;e<7;e++){g.fillStyle='rgba(255,255,255,.028)';const k=e*3.5;for(const[a,c]of[[-1.05,-1.05],[.05,-1.05],[-1.05,.05],[.05,.05]])g.fillRect(a*s+k,c*s*1.25+k,s-k*2,s*1.25-k*2)}g.restore();
 const n=say(F).name;g.textAlign='center';g.textBaseline='alphabetic';let z=120;g.font=`${z}px Shrikhand,Georgia,serif`;z=min(120*min(1.6,U),W>Hh?Hh*.2:999,z*(W*.88)/g.measureText(n).width);g.font=`${z}px Shrikhand,Georgia,serif`;g.fillStyle=rgb(mc(b,F.ink,.20));g.fillText(n,W/2,max(TOP+64+z*.86,Y0-FR*1.62));
 const t=mk(128),tx=t.getContext('2d'),im=tx.createImageData(128,128);for(let i=0;i<im.data.length;i+=4){im.data[i]=im.data[i+1]=im.data[i+2]=Math.random()<.5?0:255;im.data[i+3]=R(13)}tx.putImageData(im,0,0);g.fillStyle=g.createPattern(t,'repeat');g.fillRect(0,0,W,Hh)}

const wideX=()=>W>Hh?cl(W/Hh,1,1.7):1;
function setup(i){fi=i;F=SETS[i];A=built[i];P=[];queue=[];drops=[];fx=[];dmg=0;mk0=-1;stock=0;wide=0;left=1;holes=[];if(A.full){const x=A.full.getContext('2d');x.clearRect(0,0,720,720);x.drawImage(A.burst||A.open,0,0,720,720)}popped=0;idle=0;J.init();decal=mk(W*DPR,Hh*DPR);dcx=decal.getContext('2d');dcx.scale(DPR,DPR);drawGround();
 rays=[];const off=F.rays===2?PI/2:R(TAU);if(A.cracked&&F.cuts)rays=F.cuts.map(pts=>({pts,a:atan2(pts.at(-1)[1],pts.at(-1)[0])}));else for(let k=0;k<F.rays;k++){const a=A.cracked&&F.angles?F.angles[k]*PI/180:off+k/F.rays*TAU+(F.rays===2?0:R(-.1,.1)),pts=[];const jag=F.vanish?.02:F.rays===2?.05:.055;for(let s=0;s<=9;s++){const d=s/9*1.12;pts.push([cos(a)*d+cos(a+PI/2)*(s?R(-jag,jag):0),sin(a)*d+sin(a+PI/2)*(s?R(-jag,jag):0)])}rays.push({a,pts})}
 shards=[];document.body.style.color=rgb(F.ink);document.body.style.background=rgb(F.bg);document.querySelector?.('meta[name=theme-color]')?.setAttribute('content','#'+F.bg.map(v=>v.toString(16).padStart(2,'0')).join(''));[...nav.children].forEach((b,k)=>b.setAttribute('aria-current',k===i))}
function cutShards(){shards=rays.map((r,k)=>{const n=rays[(k+1)%rays.length];let a1=n.a;while(a1<=r.a)a1+=TAU;const m=(r.a+a1)/2,path=(c,s)=>{const q=N0/2/1.06*s;c.beginPath();r.pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0]*q,p[1]*q));for(let a=r.a+.1;a<a1;a+=.1)c.lineTo(cos(a)*q*1.2,sin(a)*q*1.2);for(let i=n.pts.length-1;i>=0;i--)c.lineTo(n.pts[i][0]*q,n.pts[i][1]*q);c.closePath()};
  const face=(img,inset)=>{const c=mk(N0),x=c.getContext('2d');x.translate(N0/2,N0/2);path(x,1);x.clip();x.drawImage(A.cracked||A.skin,-N0/2,-N0/2,N0,N0);if(inset){x.globalCompositeOperation='source-atop';x.save();x.translate(cos(m)*N0*.018,sin(m)*N0*.018);x.scale(.94,.94);path(x,1);x.clip();x.drawImage(img,-N0/2,-N0/2);x.restore();const g=x.createLinearGradient(0,0,cos(m)*N0/2,sin(m)*N0/2);g.addColorStop(0,'rgba(120,30,30,.0)');g.addColorStop(1,'rgba(120,40,30,.26)');x.fillStyle=g;x.fillRect(-N0/2,-N0/2,N0,N0)}return c};
  const out=face(A.skin),inn=A.inner?face(A.inner,1):null,sh=mk(N0/4),s=sh.getContext('2d');s.drawImage(out,0,0,N0/4,N0/4);s.globalCompositeOperation='source-in';s.fillStyle='rgba(50,10,30,.30)';s.fillRect(0,0,N0,N0);return{m,out,inn,sh}})}

const G={toss(k,d0,a,d,T,delay=0,ang){queue.push({k,d0,a,d:d*FR,T,delay,ang})}};
function add(k,x,y,tx,ty,T,ang){const K=KIND[k],s=A.k[k],lit=s[0].length===1,r=(lit&&K.rp||K.r)*V*R(.92,1.08),m=r+4;tx=cl(tx,LX+m,W-RX-m);ty=cl(ty,TOP+64+r,Hh-m-10);const g=1500*U;const p={k,K,x,y,z:2,vx:(tx-x)/T,vy:(ty-y)/T,vz:g*T/2,r,a:lit?R(-.6,.6):ang??R(TAU),va:lit?R(-.9,.9):ang===undefined?R(-7,7):R(-1,1),s:pick(s),p:0,on:false,wob:R(TAU),born:clock};P.push(p);return p}
function openUp(){phase='open';pt=0;idle=0;if(!A.open)cutShards();F.spill(G,A.open,A);stock=A.open&&F.stock||0;stock0=stock;if(A.open&&!A.burst)wide=1;play(F.open,X0,1);chips(6,330);buzz([34,28,20],1);shake=calm?0:7;setHint(1);
 const n=F.vanish?14:26;for(let i=0;i<n;i++){const a=R(TAU);spray(X0+cos(a)*FR*R(.1,.7),Y0+sin(a)*FR*R(.1,.7),a,R(80,330),R(2,5.5))}
 if(A.open)for(let i=0;i<7;i++){const a=(i+R())/7*TAU;J.splat(X0+cos(a)*FR*1.02,Y0+sin(a)*FR*1.02,FR*R(.1,.2),6,1.8,.25)}else J.splat(X0,Y0,FR*(F.vanish?.4:.6),13,1.45,.3);fx.push({x:X0,y:Y0,r:FR*.9,t:0,d:A.splashes?.5:.26,n:11,s:R(9)})}
function chips(n,v){if(A.chips)for(let i=0;i<n;i++){const a=(i+R())/n*TAU;drops.push({x:X0+cos(a)*FR*.8,y:Y0+sin(a)*FR*.8,z:10,vx:cos(a)*R(.5,1)*v*U,vy:sin(a)*R(.6,1.15)*v*U,vz:R(260,430)*U,r:R(17,30)*U,k:3,a:R(TAU),va:R(-6,6),im:pick(A.chips)})}}
function chip(d,c){const h=c===dcx?0:d.z,r=d.r*(1+h*.003);c.save();c.globalAlpha=c===dcx?.55:cl(.45-h*.003,.12,1);c.drawImage(A.shadow,d.x-r*1.25+h*.4+3*U,d.y-r*1.25+h*.5+5*U,r*2.5,r*2.5);c.globalAlpha=1;c.translate(d.x,d.y-h*.5);c.rotate(d.a);c.drawImage(d.im,-r,-r,r*2,r*2);c.restore()}
// a cracked picture is cut along its cracks and the parts become pieces to push
function quarters(){const u=N0/2/1.06,h=.92,d=.5;for(const s of shards){const c=mk(h*2*u),ca=cos(s.m),sa=sin(s.m);c.getContext('2d').drawImage(s.out,-(N0/2+ca*d*u-h*u),-(N0/2+sa*d*u-h*u));A.k.quarter=[[c]];const p=add('quarter',X0+ca*d*FR,Y0+sa*d*FR,X0+ca*.86*FR*min(1.3,wideX()),Y0+sa*(Hh>W?1.05:.8)*FR,.34);p.r=.66*FR/1.15;p.m=h/.66;p.a=0;p.va=R(-.5,.5)}shards=[]}
function spray(x,y,a,v,r,z=6){if(drops.length<320)drops.push({x,y,z,vx:cos(a)*v*U,vy:sin(a)*v*U,vz:R(90,330)*U,r:r*U,k:0})}
function burst(p){const K=p.K,s=K.s*V;p.dead=1;popped++;
 J.splat(p.x,p.y,s,K.ooze?5:floor(R(6,10)),K.ooze?1.5:2.1,K.ooze?.5:.12);
 for(let i=0;i<K.n;i++)spray(p.x,p.y,R(TAU),R(.25,1)*K.sp,R(1.5,4.4)*(K.ooze?1.35:1));
 for(let i=0;i<(K.mist||0);i++)drops.push({x:p.x,y:p.y,z:8,vx:R(-330,330)*U,vy:R(-330,330)*U,vz:R(50,260)*U,r:R(.5,1.3)*U,k:1,l:R(.25,.6)});
 for(let i=0;i<(K.crumb||0);i++)drops.push({x:p.x,y:p.y,z:6,vx:R(-150,150)*U,vy:R(-150,150)*U,vz:R(80,240)*U,r:R(1.6,4.2)*U,k:2,a:R(TAU),red:R()<.18});
 if(A.pips&&(p.k==='quarter'||K.pips))for(let i=0;i<(K.pips||3);i++)drops.push({x:p.x,y:p.y,z:10,vx:R(-190,190)*U,vy:R(-190,190)*U,vz:R(200,380)*U,r:R(6,7.5)*U,k:3,a:R(TAU),va:R(-9,9),im:pick(A.pips)});
 fx.push({x:p.x,y:p.y,r:s*(K.ooze?1.35:1.9),t:0,d:K.ooze?.32:A.splashes?.34:.2,n:K.ooze?7:10,s:R(9)});
 if((K.husk||p.k==='chunk'||p.k==='gob'||p.k==='flesh'&&!K.inside)&&A.husks){const q=p.r*1.12,twin=p.k==='flesh'&&A.k.flesh.length===A.husks.length?A.husks[A.k.flesh.indexOf(p.s)]:null;dcx.save();dcx.translate(p.x,p.y);if(twin)dcx.rotate(p.a);else{dcx.rotate(R(-.7,.7));if(R()<.5)dcx.scale(-1,1)}dcx.globalAlpha=.94;dcx.drawImage(twin||pick(A.husks),-q,-q,q*2,q*2);dcx.restore()}else if(K.husk){dcx.save();dcx.translate(p.x,p.y);dcx.rotate(p.a);dcx.fillStyle='rgba(120,0,40,.35)';dcx.beginPath();dcx.ellipse(1*U,2*U,5.4*U,3.4*U,0,0,TAU);dcx.fill();const g=dcx.createLinearGradient(-5*U,-4*U,4*U,4*U);g.addColorStop(0,'#ffe9d6');g.addColorStop(1,'#d88f86');dcx.fillStyle=g;dcx.beginPath();dcx.ellipse(0,0,5*U,2.9*U,0,0,TAU);dcx.fill();dcx.restore()}
 if(K.ooze&&!A.husks||p.k==='torn'||p.k==='seg'&&!A.k.torn){const im=pick(p.s),q=p.r*(K.ooze?.95:.7);dcx.globalAlpha=.3;dcx.drawImage(im,p.x-q,p.y-q,q*2,q*2);dcx.globalAlpha=1}
 if(p.k==='seg'&&A.k.torn){const q=add('torn',p.x,p.y,p.x+R(-4,4),p.y+R(-4,4),.12);q.a=p.a;q.va=0}else if(K.kids){const[k,n,d]=p.k==='quarter'&&F.name==='Pear'?['gob',5,62]:K.kids,a0=R(TAU);for(let i=0;i<n;i++){const a=a0+i/n*TAU+R(-.3,.3),l=d*V*R(.9,1.5);add(k,p.x+cos(a)*8*U,p.y+sin(a)*8*U,p.x+cos(a)*l,p.y+sin(a)*l,R(.24,.4))}}
 for(const o of P)if(o!==p&&!o.dead){const dx=o.x-p.x,dy=o.y-p.y,d=hypot(dx,dy)||1,m=p.r*3.2;if(d<m){const v=(1-d/m)*200*U;o.vx+=dx/d*v;o.vy+=dy/d*v;if(o.z<=0&&d<p.r*2)o.vz=60*U}}
 play(p.k==='quarter'&&F.name==='Pear'?'squelch':K.snd,p.x,1);buzz(K.ooze?[10,22,18]:K.r>25?22:14);shake=max(shake,calm?0:K.r>25?2.6:1.1);idle=0;if(popped===2)setHint(-1)}

function touchAt(x,y,down){if(phase==='whole'){return}if(phase!=='open'&&phase!=='play'&&phase!=='done')return;
 let b=null,bd=1e9;for(const p of P){if(p.dead||p.on||clock-p.born<.12)continue;const d=hypot(p.x-x,p.y-p.z*.4-y)-p.r;if(d<11&&d<bd){bd=d;b=p}}
 if(b){b.on=true;if(down)buzz(8);b.fx=x-b.x;b.fy=y-b.y;return}
 if(stock>0&&phase!=='done'&&pt>.3||stock>0&&phase==='play'){const d=hypot(x-X0,y-Y0)/FR;if(d<(wide?.95:.82)&&(wide||d>.24)&&!taken(x,y)&&(down||hypot(x-inX,y-inY)>26*U)){inX=x;inY=y;stock--;hollow(x,y,F.hole?.36:.2);if(!wide||!A.shell){const r=11*U,g=dcx.createRadialGradient(x,y,0,x,y,r*1.5);g.addColorStop(0,`rgba(60,0,16,${A.shell?.3:.75})`);g.addColorStop(1,'rgba(60,0,16,0)');dcx.fillStyle=g;dcx.fillRect(x-r*1.5,y-r*1.5,r*3,r*3)}const lk=F.loose||'aril';burst({k:lk,K:{...KIND[lk],s:KIND[lk].s*.62,husk:0,inside:1},x,y,r:KIND[lk].r*V,a:R(TAU),s:pick(A.k[lk])});return}}
 if((down||R()<.12)&&!P.some(p=>p.on&&hypot(p.x-x,p.y-y)<p.r+14)&&J.at(cl(x,2,W-2),cl(y,2,Hh-2))){for(let i=0;i<(down?6:2);i++)spray(x,y,R(TAU),R(40,150),R(1.2,3));J.splat(x,y,7*U,5,2);if(down)fx.push({x,y,r:17*U,t:0,d:.16,n:8,s:R(9)});play('dab',x,down?1:.5)}}
function inFruit(x,y){x=(x-X0)/FR;y=(y-Y0)/FR;return A?.D?A.D(x,y)>-.08:hypot(x,y)<1.08}
function pushFruit(q){q.push=1;q.dep=0;dmg+=F.push;play('creak',q.x,1,1+dmg*.3);buzz(12+12*min(1,dmg),1);setHint(-1);if(dmg>.45)for(let i=0;i<5;i++)spray(q.x,q.y,R(TAU),R(60,200),R(1.2,2.8));if(dmg>=1)openUp()}
function setHint(i){const t=i<0?'':say(F).hint[i];hintEl.style.opacity=t?1:0;if(t)hintEl.textContent=t}

/* ---------- input ---------- */
const xy=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/(r.width||W),(e.clientY-r.top)*Hh/(r.height||Hh)]};
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(e.button>0)return;try{cv.focus({preventScroll:true})}catch(_){}unlock();try{cv.setPointerCapture(e.pointerId)}catch(_){}const[x,y]=xy(e),q={x,y,dep:0};ptr.set(e.pointerId,q);if(phase==='whole'&&inFruit(x,y))pushFruit(q);else touchAt(x,y,true)});
cv.addEventListener('pointermove',e=>{const q=ptr.get(e.pointerId);if(!q)return;const[x,y]=xy(e),d=hypot(x-q.x,y-q.y),n=max(1,Math.ceil(d/10));if(phase!=='whole')for(let i=1;i<=n;i++)touchAt(mix(q.x,x,i/n),mix(q.y,y,i/n),false);else if(q.push)dmg+=d*.0006;q.x=x;q.y=y});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>{unlock();ptr.delete(e.pointerId);if(t==='pointerup')firstFull()});
for(const t of['touchstart','touchmove','touchend','gesturestart','contextmenu'])cv.addEventListener(t,e=>{e.preventDefault();if(t==='touchend')unlock()},{passive:false});
addEventListener('blur',()=>ptr.clear());
cv.addEventListener('keydown',e=>{if(e.key!==' '&&e.key!=='Enter'||e.repeat)return;e.preventDefault();unlock();if(phase==='whole'){const q={x:X0+R(-30,30),y:Y0+R(-30,30),dep:0};ptr.set('k',q);pushFruit(q);firstFull();setTimeout(()=>ptr.delete('k'),140)}else{const p=P.find(p=>!p.on&&!p.dead);if(p)touchAt(p.x,p.y,true)}});
let mode=0;const MODES=canBuzz?['all','buzz','none']:['all','none'],showMode=()=>{const m=MODES[mode];muted=m!=='all';buzzOn=canBuzz&&m!=='none';if(bus)bus.gain.value=muted?0:.9;snd.setAttribute('data-mode',m);snd.setAttribute('aria-label',canBuzz?UI[m]:muted?UI.on:UI.off)};
snd.onclick=()=>{mode=(mode+1)%MODES.length;showMode();unlock();if(MODES[mode]==='buzz')buzz(20,1)};showMode();
SETS.forEach((f,i)=>{const b=document.createElement('button');b.setAttribute('aria-label',say(f).name);b.title=say(f).name;const d=document.createElement('i');d.style.background=f.dot;b.appendChild(d);b.onclick=()=>{unlock();if(phase!=='load'&&phase!=='drop'&&phase!=='wait'&&i!==fi)go(i)};nav.appendChild(b)});

/* full screen: asked for when the first push is let go (browsers allow it only after a touch), dropped quietly where a page may not have it (iPhone) */
const D=document,E=D.documentElement,askFull=E.requestFullscreen||E.webkitRequestFullscreen,canFull=!!askFull&&!!(D.fullscreenEnabled||D.webkitFullscreenEnabled)&&!matchMedia('(display-mode:standalone)').matches&&!matchMedia('(display-mode:fullscreen)').matches;
const isFull=()=>!!(D.fullscreenElement||D.webkitFullscreenElement),fulb=D.getElementById('full');let fullTries=0,wasFull=false;
function full(){try{const q=askFull.call(E,{navigationUI:'hide'});q?.catch?.(()=>{})}catch(e){}}
function firstFull(){if(canFull&&!wasFull&&!isFull()&&fullTries<4){fullTries++;full()}}
function fullChange(){if(isFull())wasFull=true;if(fulb&&canFull){fulb.hidden=isFull()||!wasFull;D.body.classList?.toggle('left',!fulb.hidden)}}
if(canFull){D.addEventListener('fullscreenchange',fullChange);D.addEventListener('webkitfullscreenchange',fullChange);if(fulb)fulb.onclick=full}

function go(i){next=i;phase='wait';pt=0;setHint(-1)}
let next=0;
/* ---------- update ---------- */
function update(dt){clock+=dt;pt+=dt;idle+=dt;shake*=exp(-dt*14);
 if(phase==='wait'){need(next);if(built[next]){snap=mk(cv.width,cv.height);snap.getContext('2d').drawImage(cv,0,0);setup(next);phase='drop';pt=0;reveal=0}return}
 if(phase==='drop'){if(pt>.42&&!reveal){reveal=.001;play('thump',X0,1);play('whoosh',X0,1);buzz(12);shake=calm?0:4;ptr.clear()}if(reveal)reveal+=dt/.55;if(reveal>=1){phase='whole';pt=0;snap=null;setHint(0);need((fi+1)%SETS.length)}}
 if(phase==='whole'){for(const q of ptr.values())if(q.push){q.dep=min(1,q.dep+dt*7);dmg+=dt*.42;q.c=(q.c||0)+dt;if(q.c>.3){q.c=0;play('creak',q.x,.8,1+dmg*.3);buzz(9+10*min(1,dmg))}}if(dmg>=1)openUp()}
 if(phase==='open'){for(const q of queue)if((q.delay-=dt)<=-.1){q.go=1;const c=cos(q.a),s=sin(q.a);if(wide&&q.k===F.loose)hollow(X0+c*q.d0*FR,Y0+s*q.d0*FR,F.hole*.5);add(q.k,X0+c*q.d0*FR,Y0+s*q.d0*FR,X0+c*q.d*wideX(),Y0+s*q.d*(Hh>W?1.12:.95),q.T,q.ang)}queue=queue.filter(q=>!q.go);if(pt>.75&&!queue.length)phase='play'}
 if(phase==='play'&&A.burst&&!wide&&P.length<12){wide=.001;holes=[];play(F.open,X0,.95,1.15);chips(3,420);buzz([26,24,16],1);shake=calm?0:6;feed=.12;fx.push({x:X0,y:Y0,r:FR*1.2,t:0,d:A.splashes?.5:.28,n:13,s:R(9)});
  for(let i=0;i<7;i++){const a=(i+R())/7*TAU;J.splat(X0+cos(a)*FR*1.12,Y0+sin(a)*FR*1.12,FR*R(.12,.24),7,1.9,.25)}for(let i=0;i<30;i++){const a=R(TAU);spray(X0+cos(a)*FR*.6,Y0+sin(a)*FR*.6,a,R(120,400),R(2,5.5))}}
 if(wide>=1&&!stock&&left>0&&pt>.3)left=max(0,left-dt/(A.burst?.9:.45));
 if(wide&&wide<1)wide=min(1,wide+dt/.28);
 if(phase==='play'&&stock>0&&P.length<(F.few||16)&&wide>0&&(feed-=dt)<0){feed=.09;stock--;let a=R(TAU),d=sqrt(R(.01,.72));for(let i=0;i<14&&taken(X0+cos(a)*d*FR,Y0+sin(a)*d*FR);i++){a=R(TAU);d=sqrt(R(.01,.72))}hollow(X0+cos(a)*d*FR,Y0+sin(a)*d*FR,F.hole||.3);const e=R(1.15,1.95);add(F.loose||'aril',X0+cos(a)*d*FR,Y0+sin(a)*d*FR,X0+cos(a)*e*FR*wideX(),Y0+sin(a)*e*FR*(Hh>W?1.1:.95),R(.4,.6));if(R()<.4)play('dab',X0,.35,1.3)}
 if(phase==='play'&&!P.length&&!stock){phase='done';pt=0}
 if(phase==='done'&&pt>1.5&&!ptr.size)go((fi+1)%SETS.length);if(phase==='done'&&pt>4)go((fi+1)%SETS.length);
 const g=1500*U;
 for(const p of P){if(p.on){p.p+=dt/p.K.t;if(p.K.ooze&&!p.sq){p.sq=1;play('dab',p.x,.9,.7)}if(p.p>=1)burst(p)}
  if(p.z>0||p.vz>0){p.vz-=g*dt;p.z+=p.vz*dt;p.a+=p.va*dt;if(p.z<=0){p.z=0;if(p.vz<-160*U){p.vz*=-.28;p.vx*=.45;p.vy*=.45;p.va*=.4;if(R()<.3)play('dab',p.x,.22,1.2)}else p.vz=0}}else{const k=exp(-dt*9);p.vx*=k;p.vy*=k;p.va*=k}
  p.x+=p.vx*dt;p.y+=p.vy*dt;const m=p.r*.8;if(p.x<LX+m){p.x=LX+m;p.vx=abs(p.vx)*.3}if(p.x>W-RX-m){p.x=W-RX-m;p.vx=-abs(p.vx)*.3}if(p.y<TOP+58+m){p.y=TOP+58+m;p.vy=abs(p.vy)*.3}if(p.y>Hh-m-8){p.y=Hh-m-8;p.vy=-abs(p.vy)*.3}}
 P=P.filter(p=>!p.dead);
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];if(a.z>12||b.z>12)continue;const dx=b.x-a.x,dy=b.y-a.y,m=(a.r+b.r)*.86,d2=dx*dx+dy*dy;if(d2<m*m){const d=sqrt(d2)||1,o=(m-d)*.16,ux=dx/d,uy=dy/d;a.x-=ux*o;a.y-=uy*o;b.x+=ux*o;b.y+=uy*o}}
 for(const d of drops){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vz-=(d.k===1?g*.4:g)*dt;d.z+=d.vz*dt;if(d.k===3){d.a+=d.va*dt;d.x=cl(d.x,d.r*.6,W-d.r*.6);d.y=cl(d.y,64+d.r*.6,Hh-d.r)}if(d.k===1){d.l-=dt;d.vx*=.95;d.vy*=.95;if(d.l<0)d.x=-1e4;d.z=max(1,d.z)}
  if(d.z<=0){if(d.k===3){chip(d,dcx);play('dab',d.x,.4,.8)}else if(d.k===2)crumb(d);else if(A.beads&&d.r>2.1*U&&!J.at(cl(d.x,2,W-2),cl(d.y,2,Hh-2))){const q=d.r*R(2.2,3.4);dcx.save();dcx.translate(d.x,d.y);dcx.rotate(R(-.7,.7));dcx.drawImage(pick(A.beads),-q,-q,q*2,q*2);dcx.restore()}else{const v=hypot(d.vx,d.vy)||1;J.stamp(d.x,d.y,d.r*1.15,.12);J.stamp(d.x+d.vx/v*d.r*1.1,d.y+d.vy/v*d.r*1.1,d.r*.7,.05);if(R()<.1)play('drip',d.x,R(.4,1))}d.x=-1e4}}
 drops=drops.filter(d=>d.x>-60&&d.x<W+60&&d.y>-60&&d.y<Hh+60);
 for(const f of fx)f.t+=dt/f.d;fx=fx.filter(f=>f.t<1)}
function crumb(d,c=dcx){c.save();c.translate(d.x,d.y-(c===dcx?0:d.z*.5));c.rotate(d.a);const r=d.r;if(c===dcx){c.fillStyle='rgba(90,60,10,.28)';c.fillRect(-r*.8+1.5,-r*.6+2,r*1.7,r*1.3)}c.fillStyle=d.red?'#c9202a':'#fff3c8';c.beginPath();c.moveTo(-r,-.4*r);c.lineTo(.2*r,-.8*r);c.lineTo(r,.1*r);c.lineTo(.1*r,.8*r);c.closePath();c.fill();c.restore()}

/* ---------- draw ---------- */
function drawBody(c,scale,lift){const n=FR*1.06*scale,s=FR*2.5*scale;
 c.globalAlpha=.85*(1-lift*.5);c.drawImage(A.shadow,X0-s/2+(14+lift*70)*U,Y0-s/2+(20+lift*95)*U+(A.D?FR*.1:0),s*(A.D?.84:1),s);c.globalAlpha=1;
 let sx=1,sy=1,ox=0,oy=0;const ps=[...ptr.values()].filter(q=>q.push&&q.dep);for(const q of ps){const e=q.dep*.03;sx+=e;sy+=e*.6;ox-=(q.x-X0)*.03*q.dep;oy-=(q.y-Y0)*.03*q.dep}
 if(phase==='drop'&&reveal){const b=exp(-reveal*5)*cos(reveal*16)*.07;sx+=b;sy-=b}
 if(phase==='whole'&&idle>3.5&&!calm){const b=sin(clock*3.2)*.008;sx+=b;sy+=b}
 const sk=A.cracked&&phase==='whole'&&dmg>.1?splitting():null;
 const im=(k=1,px=X0,py=Y0)=>{const w=n*sx*k,h=n*sy*k,x=px+(X0+ox-px)*k-w,y=py+(Y0+oy-py)*k-h;c.drawImage(A.skin,x,y,w*2,h*2);if(sk)c.drawImage(sk,x,y,w*2,h*2)};
 im();for(const q of ps){const r=46*U*(1+.25*dmg),d=q.dep*(.75+.25*dmg);for(let i=1;i<=9;i++){c.save();c.beginPath();c.arc(q.x,q.y,r*(1-i/10),0,TAU);c.clip();im(1-.2*d*pow(i/9,1.3),q.x,q.y);c.restore()}}
 if(dmg>.2&&!A.cracked)cracks(c,cl((dmg-.2)/.8),ox,oy);
 for(const q of ps){const r=58*U*(1+.25*dmg);c.globalAlpha=q.dep*.95;c.save();c.beginPath();if(!A.D){c.arc(X0+ox,Y0+oy,FR*1.0*sx,0,TAU);c.clip()}c.drawImage(A.dent,q.x-r,q.y-r,r*2,r*2);c.restore();c.globalAlpha=1}}
let mk0=-1,stock=0,stock0=0,feed=0,wide=0,left=1,holes=[],inX=0,inY=0;
function splitting(){const g=floor(cl((dmg-.1)/.8)*24)/24;if(g===mk0)return A.mask;mk0=g;const m=A.mask,x=m.getContext('2d'),N=m.width;x.globalCompositeOperation='source-over';x.clearRect(0,0,N,N);x.drawImage(A.cracked,0,0,N,N); // the cracks run outward from the crown
 const q=x.createRadialGradient(N/2,N/2,N*.62*g*.6,N/2,N/2,N*(.1+.62*g));q.addColorStop(0,'#000');q.addColorStop(1,g>=1?'#000':'#0000');x.globalCompositeOperation='destination-in';x.fillStyle=q;x.fillRect(0,0,N,N);return m}
function cracks(c,g,ox,oy){c.save();c.translate(X0+ox,Y0+oy);for(const[k,r]of rays.entries()){const len=cl(g*1.5-k*.09)*.93;if(len<.12)continue;const pic=PIC[F.name]?.skin?.ok,w=FR*(.012+.075*g*g)*(F.vanish?.6:pic?.3:1),st=F.rays===2?0:F.name==='Pomegranate'?.27:.07;const L1=[],L2=[],M=[];for(let i=0;i<r.pts.length;i++){const d=i/9*1.12;if(d<st)continue;if(d>len+.124)break;const u=cl((d-st)/(len-st+.001)),e=(L1.length||F.rays===2?1:0)*w*(F.rays===2?pow(1-u,.7):pow(sin(PI*pow(u,.7)),.8)),nx=-sin(r.a)*e,ny=cos(r.a)*e,k2=min(1,len/(d||1)),x=r.pts[i][0]*FR*k2,y=r.pts[i][1]*FR*k2;L1.push([x+nx,y+ny]);L2.unshift([x-nx,y-ny])}
  const pth=o=>{c.beginPath();[...L1,...L2].forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0]+o,p[1]+o));c.closePath()};c.lineJoin='round';c.strokeStyle=pic?'rgba(120,40,0,.6)':rgb(F.lip,.95);c.lineWidth=max(.8,w*.3);pth(0);c.stroke();c.fillStyle=pic?'#ffe6bd':rgb(F.gap);pth(0);c.fill()}c.restore()}
// a seed leaves the open fruit: wipe that spot of the full picture away so the empty shell shows through
const hollow=(x,y,rr)=>{holes.push([x,y]);if(!A.full||!wide)return;const n=FR*1.06*1.23,k=360/n,q=A.full.getContext('2d'),X=360+(x-X0)*k,Y=360+(y-Y0)*k,r=rr*FR*k,a0=R(TAU);q.globalCompositeOperation='destination-out';for(let i=0;i<6;i++){const a=a0+i/5*TAU,l=i<5?r*R(.3,.62):0,e=r*(i<5?R(.3,.52):.6),x1=X+cos(a)*l,y1=Y+sin(a)*l,g=q.createRadialGradient(x1,y1,e*.72,x1,y1,e);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');q.fillStyle=g;q.fillRect(x1-e,y1-e,e*2,e*2)}q.globalCompositeOperation='source-over'};
const taken=(x,y)=>holes.some(h=>hypot(h[0]-x,h[1]-y)<FR*.13);
function drawShells(c){const t=cl(pt/.5);const T=phase==='open'?t:1,e=T<1?1-pow(1-T,2.4):1;
 if(A.open){const n=FR*1.06*(mix(.98,1.13,e)+sin(T*PI)*.05+wide*.1+sin(wide*PI)*.09),sw=n*2.4,put=(im,a)=>{if(a>0){c.globalAlpha=a;c.drawImage(im,X0-n,Y0-n,n*2,n*2);c.globalAlpha=1}};c.drawImage(A.shadow,X0-sw/2+16*U,Y0-sw/2+22*U,sw,sw);
  if(T<.5&&A.cracked)put(A.cracked,1);if(!A.burst){if(T<.5){put(A.cracked||A.skin,1);if(!A.cracked){c.globalAlpha=1-ss(.1,.4,T);cracks(c,1,0,0);c.globalAlpha=1}}else if(A.shell)put(A.shell,1);put(A.shell?A.full:A.open,ss(0,.45,T)*(A.shell?left:1));return}
  if(wide<1)put(A.open,ss(0,F.quick||.45,T));if(wide>0&&A.burst){const f=ss(0,.6,wide);if(A.shell){if(wide>=.6)put(A.shell,1);if(left>0)put(A.full,f*left)}else put(A.burst,f)}return}
 
 if(A.bowl){const n=FR*1.06;c.drawImage(A.shadow,X0-FR*1.25+14*U,Y0-FR*1.25+20*U,FR*2.5,FR*2.5);c.drawImage(A.bowl,X0-n,Y0-n,n*2,n*2)}
 if(F.vanish&&T>=1)return;const n=FR*1.06;
 for(const s of shards){const k=mix(1,F.flip,e),im=k>0?s.out:s.inn;if(!im)continue;const ca=cos(s.m),sa=sin(s.m),pv=FR*(F.rays===2?.62:.9),mv=FR*(F.vanish?.9:.06)*e,lift=sin(e*PI)*.12;
  const put=(img,dx,dy)=>{c.save();c.translate(X0+ca*(pv+mv)+dx,Y0+sa*(pv+mv)+dy);c.rotate(s.m);c.scale(k*(1+lift),1+lift);c.rotate(-s.m);c.translate(-ca*pv,-sa*pv);c.drawImage(img,-n,-n,n*2,n*2);c.restore()};
  if(F.vanish)c.globalAlpha=1-e;put(s.sh,(6+lift*160)*U,(9+lift*200)*U);put(im,0,0);c.globalAlpha=1}}
function scene(c){c.drawImage(ground,0,0,W,Hh);if(phase==='drop'||phase==='whole'){if(phase==='whole')drawJuice(c);return}
 drawShells(c);drawJuice(c);
 for(const p of P){const s=p.r*(2.3+p.z*.003)*(1+p.p*.15),o=p.r*.16+p.z*.32;c.globalAlpha=cl(.8-p.z*.006,.16,1);c.drawImage(A.shadow,p.x-s/2+o*.8,p.y-s/2+o+p.r*.1,s,s)}c.globalAlpha=1;
 const o=P.slice().sort((a,b)=>a.z-b.z);for(const p of o){const n=p.s.length;let a=((p.a%TAU)+TAU)%TAU/TAU*n;const i=floor(a+.5)%n,rest=(a-floor(a+.5))*TAU/n,q=min(1,p.p),e=1-(1-q)*(1-q);let z=1+p.z*.0022,sx=z*(1+.2*e),sy=z*(1+.2*e);
   if(p.K.ooze){const w=sin(clock*9+p.wob)*min(.05,hypot(p.vx,p.vy)*.0006+.006);sx*=1+w+.2*e;sy*=1-w+.12*e}
   if(idle>4&&P.length<9&&!calm){const w=sin(clock*7+p.wob)*.05;sx*=1+w;sy*=1+w}
   const w=p.r*1.15*(p.m||1),dw=p.r*.72;c.save();c.translate(p.x,p.y-p.z*.45);c.rotate(rest);c.scale(sx,sy);c.drawImage(p.s[i],-w,-w,w*2,w*2);if(q>0){c.rotate(-rest);c.globalAlpha=.8*e;c.drawImage(A.press,-dw+cl(p.fx*.3,-dw*.3,dw*.3),-dw+cl(p.fy*.3,-dw*.3,dw*.3),dw*2,dw*2)}c.restore()}
 }
function drawJuice(c){c.imageSmoothingQuality='high';c.drawImage(J.c,0,0,J.w*J.q,J.h*J.q);c.drawImage(decal,0,0,W,Hh)}
function drawFx(c){for(const f of fx){const e=1-pow(1-f.t,2),r=f.r*(.35+.65*e);
  if(A.splashes){const im=A.splashes[f.i??=floor(R(A.splashes.length))],q=r*1.3;c.save();c.translate(f.x,f.y);c.rotate(f.q??=R(-.8,.8));c.globalAlpha=1-ss(.45,1,f.t);c.drawImage(im,-q,-q,q*2,q*2);c.restore();continue}
  c.beginPath();const n=f.n*2;const pt=i=>{const a=i/n*TAU+f.s,q=i&1?r*(.52+.06*sin(i*5+f.s)):r*(.95+.22*sin(i*7.3+f.s*3));return[f.x+cos(a)*q,f.y+sin(a)*q]};let a=pt(0),z=pt(n-1);c.moveTo((a[0]+z[0])/2,(a[1]+z[1])/2);for(let i=0;i<n;i++){a=pt(i);z=pt((i+1)%n);c.quadraticCurveTo(a[0],a[1],(a[0]+z[0])/2,(a[1]+z[1])/2)}
   c.fillStyle=rgb(F.thin,.62*(1-f.t));c.fill();c.strokeStyle=rgb(mc(F.thin,[255,255,255],.6),.75*(1-f.t));c.lineWidth=2*U;c.stroke()}
 for(const d of drops){if(d.k===3){chip(d,c);continue}if(d.k===2){crumb(d,c);continue}if(d.k===1){c.globalAlpha=cl(d.l*2.6);c.fillStyle=rgb(mc(F.thin,[255,255,255],.55));c.fillRect(d.x-d.r,d.y-d.z*.4-d.r,d.r*2,d.r*2);c.globalAlpha=1;continue}
  const v=hypot(d.vx,d.vy),st=1+min(1.1,v*.0028/U),r=d.r*(1+d.z*.006);c.globalAlpha=.11;c.fillStyle='#300818';c.beginPath();c.arc(d.x+d.z*.25,d.y+d.z*.35,d.r,0,TAU);c.fill();c.globalAlpha=1;c.save();c.translate(d.x,d.y-d.z*.45);c.rotate(atan2(d.vy,d.vx));if(A.beads){const[b,k]=d.b??=pick([[0,2.3],[5,2.1],[8,2.4],[1,1.42]]);c.drawImage(A.beads[b],-r*st*k,-r*k/sqrt(st),r*2*k*st,r*2*k/sqrt(st))}else c.drawImage(A.drop,-r*st*1.16,-r*1.16/sqrt(st),r*2.32*st,r*2.32/sqrt(st));c.restore()}}
function draw(){const c=cx;c.setTransform(DPR,0,0,DPR,0,0);
 if(phase==='load'){c.fillStyle=rgb(F.bg);c.fillRect(0,0,W,Hh);c.fillStyle=rgb(F.deep);c.textAlign='center';c.font=`${min(64,W*.14)}px Shrikhand,Georgia,serif`;c.fillText('sQoooshiiii',W/2,Hh/2-60);c.strokeStyle=rgb(F.deep);c.lineWidth=6;c.lineCap='round';c.beginPath();c.arc(W/2,Hh/2,24,clock*5,clock*5+4);c.stroke();return}
 if(phase==='wait')return;
 if(shake>.2)c.translate(R(-shake,shake),R(-shake,shake));
 if(phase==='drop'){if(snap)c.drawImage(snap,0,0,W,Hh);else{c.fillStyle=rgb(F.bg);c.fillRect(0,0,W,Hh)}if(reveal){c.save();c.beginPath();c.arc(X0,Y0,FR*.6+hypot(W,Hh)*.62*pow(reveal,1.4),0,TAU);c.clip();scene(c);c.restore()}const t=cl(pt/.42);drawBody(c,1+(1-t*t)*1.1,1-t*t);return}
 scene(c);if(phase==='whole')drawBody(c,1,0);drawFx(c)}

let last=0,acc=0;
function frame(t){requestAnimationFrame(frame);fetchNext();const dt=min(.05,(t-last)/1000||.016);last=t;size();
 if(phase==='load'){clock+=dt;work(26);if(built[0]){let s=window.claude?.hot?.data?.i|0;if(s)need(s);if(built[s]){setup(s);phase='drop';pt=0;reveal=0}}draw();return}
 work(P.length>30?3:5);acc+=dt;let n=0;while(acc>=1/60&&n<3){update(1/60);if(phase!=='wait'&&phase!=='load')J.step(1/60);acc-=1/60;n++}if(n===3)acc=0;if(!J.odd||n>1)J.paint();draw()}
size();need(0);
document.fonts?.load('80px Shrikhand').then(()=>{if(phase!=='load')drawGround()}).catch(()=>{});
window.claude?.hot?.snapshot?.(()=>({i:fi}));
window.__g={get s(){return{phase,fi,P,dmg,stock,X0,Y0,FR,drops:drops.length,W,Hh}},SND,built,REC};
requestAnimationFrame(frame);
}
