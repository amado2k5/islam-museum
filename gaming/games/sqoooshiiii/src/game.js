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
 Watermelon:{skin:'watermelon-whole.webp',cracked:'watermelon-cracked.webp',open:'watermelon-burst.webp',shell:'watermelon-empty.webp',flesh:'watermelon-chunks.webp',husks:'watermelon-chunks-crushed.webp',chips:'watermelon-rind.webp',splashes:'watermelon-splash.webp',beads:'watermelon-drops.webp',pips:'watermelon-seeds.webp'},
 Honeycomb:{skin:'honeycomb-whole.webp',cracked:'honeycomb-cracked.webp',open:'honeycomb-open.webp',shell:'honeycomb-empty.webp',comb:'honeycomb-chunks.webp',husks:'honeycomb-chunks-crushed.webp',splashes:'honeycomb-splash.webp'},
 Egg:{skin:'egg-whole.webp',cracked:'egg-cracked.webp',bowl:'egg-white.webp',yolk:'egg-yolks.webp',eshell:'egg-shells.webp',splashes:'egg-splash.webp'},
 Jelly:{skin:'jelly-whole.webp',cube:'jelly-cubes.webp',husks:'jelly-cubes-crushed.webp',splashes:'jelly-splash.webp'},
 Chocolate:{skin:'chocolate-whole.webp',cracked:'chocolate-cracked.webp',open:'chocolate-open.webp',shell:'chocolate-empty.webp',plate:'chocolate-shards.webp',caramel:'chocolate-caramels.webp',husks:'chocolate-caramels-crushed.webp',splashes:'chocolate-splash.webp'},
 Geode:{skin:'geode-whole.webp',cracked:'geode-cracked.webp',open:'geode-open.webp',shell:'geode-empty.webp',crystal:'geode-crystals.webp',stone:'geode-stones.webp',husks:'geode-dust.webp'},
 'Bubble wrap':{skin:'bubble-wrap-whole.webp',bubble:'bubble-wrap-bubbles.webp',husks:'bubble-wrap-popped.webp'},
 Butter:{skin:'butter-whole.webp',slice:'butter-slices.webp',husks:'butter-pats.webp'},
 Candy:{skin:'candy-whole.webp',cracked:'candy-cracked.webp',open:'candy-open.webp',shell:'candy-empty.webp',shard:'candy-shards.webp',husks:'candy-crushed.webp',splashes:'candy-splash.webp'},
 Soap:{skin:'soap-whole.webp',lump:'soap-pieces.webp',foam:'soap-foam.webp',soapy:'soap-bubbles.webp'},
 Balloons:{skin:'balloons-whole.webp',party:'balloons-small.webp',bits:'balloons-scraps.webp'}};
const PIC={},PT0={};
const img=u=>{const o={ok:0,end:0,im:new Image()},go=k=>{o.ok=k;o.end=1};o.im.onload=()=>{o.im.decode?o.im.decode().then(()=>go(1),()=>go(1)):go(1)};o.im.onerror=()=>go(0);o.im.src=(O.media??'art/')+u;return o};
function fetchSet(i){const f=SETS[i%SETS.length].name;if(PIC[f]||O.media===null)return;PT0[f]=performance.now();PIC[f]={};for(const k in ART[f])PIC[f][k]=img(ART[f][k])}
function fetchNext(){for(let i=0;i<SETS.length;i++){const p=PIC[SETS[i].name];if(!p){fetchSet(i);return}for(const k in p)if(!p[k].end)return}fetchNext=()=>{}}
function*pictures(f,a){const p=PIC[f.name];if(!p)return;for(const k in p){while(!p[k].end&&performance.now()-PT0[f.name]<12000)yield 1;if(!p[k].ok)continue;const im=p[k].im;
 const h=im.height,n=im.width/h|0,strip=()=>Array.from({length:n},(_,i)=>{const c=mk(h);c.getContext('2d').drawImage(im,-i*h,0);return c}); // a strip of square cells
 if(a.k[k]||k==='torn'){a.k[k]=strip().map(c=>[c]);const kid={yolk:'yolklet',cube:'cubelet'}[k];if(kid)a.k[kid]=a.k[k]}else if(k==='bits'){const t=strip();a.chips=[t[0]];a.scraps=[[t[1]],[t[2]],a.scraps[2],[t[3]]]}else a[k]=/husks|chips|splashes|beads|pips/.test(k)?strip():im}}
/* ---------- the fruits ---------- */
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
/* ---------- six things that are not fruit, drawn here from nothing ---------- */
// a hexagon grid: how far from the middle of its cell a point is (0 middle, 1 edge), the cell's own number, and its middle
const hexAt=(x,y,s)=>{let q=(x*.57735-y/3)/s,r=y*2/3/s,c=-q-r,a=round(q),b=round(r),e=round(c);const dq=abs(a-q),dr=abs(b-r),dc=abs(e-c);if(dq>dr&&dq>dc)a=-b-e;else if(dr>dc)b=-a-e;const X=s*1.73205*(a+b/2),Y=s*1.5*b,u=x-X,v=y-Y;
 return{e:max(abs(u),abs(u)*.5+abs(v)*.866)/(s*.866),n:hs(a+40,b+40,3),X,Y,u,v}};
const HS=.115,HN=Array.from({length:6},(_,i)=>[cos(i*PI/3),sin(i*PI/3)]),inComb=(X,Y)=>hypot(X,Y)<.86;
const combD=(x,y)=>{const h=hexAt(x,y,HS);if(!inComb(h.X,h.Y))return -1;let d=.4;for(const[a,b]of HN)if(!inComb(h.X+a*HS*1.732,h.Y+b*HS*1.732))d=min(d,HS*.866-(h.u*a+h.v*b));return d};
const setc=(o,c)=>{o[0]=c[0];o[1]=c[1];o[2]=c[2]};
const lumpy=(x,y)=>{const a=atan2(y,x);return .97-.05*fb(cos(a)*2+4,sin(a)*2+4)-.035*n3(cos(a)*5,sin(a)*5)-hypot(x,y)};
// crystals: each stands on its own jittered spot and is a six-sided point; the tallest one wins
const crystal=(x,y,s,o)=>{let H=-1,id=0;const i=floor(x/s),j=floor(y/s);for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const u=i+a,v=j+b,n=hs(u+50,v+50,7),m=hs(u+50,v+50,8),X=(u+.5+(n-.5)*.7)*s,Y=(v+.5+(m-.5)*.7)*s,dx=x-X,dy=y-Y,d=hypot(dx,dy);if(d>s*1.5)continue;const w=PI/3,t=atan2(dy,dx)+n*9,k=abs(((t%w)+w)%w-w/2),h=.35+.65*m-d*cos(w/2-k)/s*1.15;if(h>H){H=h;id=n}}if(o)o.id=id;return max(H,-.2)*s};
// freckles: round spots of mixed sizes, one to a cell, some cells empty
const freckle=(x,y,s,keep)=>{let m=0;const i=floor(x/s),j=floor(y/s);for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const u=i+a,v=j+b;if(hs(u+30,v+30,11)>keep)continue;const z=hs(u+30,v+30,12),d=hypot(x-(u+.2+.6*hs(u+30,v+30,13))*s,(y-(v+.2+.6*hs(u+30,v+30,14))*s)*(.8+z*.5))+(n3(x*4/s,y*4/s)-.5)*s*.16;m=max(m,ss(1,.72,d/(s*(.08+.34*z*z))))}return m};
const flatSprite=(px,draw)=>{const c=mk(px),x=c.getContext('2d');x.translate(px/2,px/2);draw(x,px/2/1.15);return[c]};
SETS.push(
{name:'Honeycomb',dot:'#e9a21a',bg:[186,206,238],ink:[74,40,4],lip:[255,236,170],gap:[196,104,4],
 thin:[255,182,32],deep:[206,106,4],al:[.78,.95],visc:1.5,open:'wax',touch:'rub',rays:6,flip:-.7,push:.27,stock:14,loose:'comb',few:7,hole:.26,
 hint:['Rub the wax off','Squeeze the honey out'],
 *build(A){const wax=[250,212,122],rim=[255,232,160];
  A.skin=yield*body(N0,combD,(x,y)=>{const h=hexAt(x,y,HS),e=h.e;return h.n>.8?.10+.05*ss(.8,.95,e)+.02*(1-e*e):.13+.035*sqrt(max(0,1-e*e))+.012*fb(x*14,y*14)},(x,y,o)=>{const h=hexAt(x,y,HS),e=h.e,f=fb(x*9+h.n*9,y*9);
   setc(o,h.n>.8?mc(mc([214,118,8],[255,186,44],ss(.1,.8,e)),rim,ss(.84,.93,e)):mc(mc(wax,[226,168,74],cl(f*1.3-.35)+h.n*.25),[206,146,54],ss(.86,.98,e)*.6))},{amb:.5,spec:.32,pow:26,box:.42,rim:.12,sss:[40,20,0]});
  A.open=yield*body(N0,combD,(x,y)=>{const e=hexAt(x,y,HS).e;return .09+.075*ss(.78,.9,e)+.03*sqrt(max(0,1-e*e))},(x,y,o)=>{const h=hexAt(x,y,HS),e=h.e;setc(o,mc(mc(mc([190,92,2],[255,176,30],ss(.05,.85,e)),[255,206,84],h.n*.3),rim,ss(.82,.9,e)))},{amb:.5,spec:.75,pow:52,box:.8,rim:.1,glow:.6});
  A.shell=yield*body(N0,combD,(x,y)=>.02+.16*ss(.62,.9,hexAt(x,y,HS).e),(x,y,o)=>{const h=hexAt(x,y,HS),e=h.e;setc(o,mc(mc([122,66,10],[204,136,42],ss(.2,.85,e)),rim,ss(.84,.93,e)))},{amb:.46,spec:.2,pow:20,box:.16,rim:.1});
  A.inner=A.open;A.bowl=null;
  A.k={comb:yield*pieces(170,4,8,{seed:()=>({n:R(99)}),D:(s,x,y)=>{const h=hexAt(x+.1,y,.31);let d=.4;const inn=(X,Y)=>hypot(X-.1,Y)<.62+.12*sin(X*3+Y*5+s.n);if(!inn(h.X,h.Y))return -1;for(const[a,b]of HN)if(!inn(h.X+a*.537,h.Y+b*.537))d=min(d,.268-(h.u*a+h.v*b));return d},w:.3,k:.26,bump:(s,x,y)=>{const e=hexAt(x+.1,y,.31).e;return .1*ss(.74,.9,e)+.07*sqrt(max(0,1-e*e))},m:{amb:.5,spec:.7,pow:46,box:.75,rim:.2,glow:.7},
   col:(s,x,y,d,o)=>{const e=hexAt(x+.1,y,.31).e;setc(o,mc(mc([204,104,4],[255,182,36],ss(.05,.8,e)),rim,ss(.8,.9,e)))}})}},
 spill(G){for(let i=0;i<9;i++){const a=i/9*TAU+R(-.2,.2);G.toss('comb',R(.2,.6),a,i&1?R(1.25,1.5):R(1.55,1.9),R(.4,.6),i*.03)}}},

{name:'Egg',dot:'#e8c3a0',bg:[132,196,226],ink:[10,52,78],lip:[255,250,240],gap:[120,84,60],
 thin:[255,198,24],deep:[246,146,0],al:[.86,.97],visc:.9,open:'shell',creak:'tap',touch:'knock',oval:1,rays:7,flip:-.6,vanish:1,push:.36,
 hint:['Tap it until it cracks','Pop the yolk'],
 *build(A){
  const sd=(x,y)=>{const w=.78*(1+.13*y);return(1-hypot(x/w,(y+.02)/.97))*.8};A.D=sd;
  A.skin=yield*body(N0,sd,(x,y)=>{const t=cl(sd(x,y)/.8);return sqrt(1-(1-t)*(1-t))*.8+.004*n3(x*60,y*60)},(x,y,o)=>{const f=fb(x*3+2,y*3);let c=mc([240,204,172],[222,172,134],f);c=mc(c,[150,92,58],max(freckle(x,y,.075,.5)*.6,freckle(x+3,y,.17,.4)*.45));setc(o,c)},{amb:.5,spec:.14,pow:12,box:.16,rim:.3,sss:[46,20,10]});
  const pool=(x,y)=>{const a=atan2(y,x);return .99+.07*sin(a*3+1)+.05*sin(a*5+2)-hypot(x,y)*1.05};
  A.bowl=yield*body(N0,pool,(x,y)=>{const t=cl(pool(x,y)/.2);return .1*sqrt(1-(1-t)*(1-t))+.05*exp(-pow(hypot(x,y)/.5,2))+.012*fb(x*4,y*4)},(x,y,o)=>{setc(o,mc([255,252,240],[236,232,206],cl(fb(x*3,y*3)*1.2-.2)))},{amb:.72,spec:.7,pow:60,box:.55,rim:.1});
  {const x=A.bowl.getContext('2d'),g=x.createRadialGradient(N0/2,N0/2,N0*.1,N0/2,N0/2,N0*.5);g.addColorStop(0,'rgba(0,0,0,.92)');g.addColorStop(.7,'rgba(0,0,0,.66)');g.addColorStop(1,'rgba(0,0,0,.8)');x.globalCompositeOperation='destination-in';x.fillStyle=g;x.fillRect(0,0,N0,N0)}
  A.inner=null;
  const yolk={seed:()=>({n:R(99)}),D:(s,x,y)=>.95+.03*sin(3*atan2(y,x)+s.n)-hypot(x,y),w:.95,k:.72,m:{amb:.6,spec:.8,pow:70,box:.85,rim:.45,glow:.55,sss:[60,20,0]},col:(s,x,y,d,o)=>setc(o,mc([250,138,0],[255,200,30],ss(0,.8,d)))};
  A.k={yolk:yield*pieces(250,1,6,yolk),yolklet:yield*pieces(84,2,6,yolk),
   eshell:yield*pieces(120,5,8,{seed:planes(5,.5,.86),D:(s,x,y)=>poly(s,x,y,.03),w:.12,k:.12,bump:(s,x,y)=>.22*(1-x*x-y*y)+.02*n3(x*9,y*9+s.n),m:{amb:.56,spec:.2,pow:20,box:.25,rim:.2},col:(s,x,y,d,o)=>setc(o,mc([255,250,240],mc([240,204,172],[214,164,128],n3(x*5+s.n,y*5)),ss(.05,.09,d)))})}},
 spill(G){G.toss('yolk',.02,R(TAU),.03,.3,0);for(let i=0;i<9;i++){const a=i/9*TAU+R(-.15,.15);G.toss('eshell',.55,a,i&1?R(1.2,1.4):R(1.55,1.85),R(.35,.5),i*.012)}}},

{name:'Jelly',dot:'#2f8dee',bg:[255,226,196],ink:[92,44,10],lip:[190,236,255],gap:[10,70,170],
 thin:[70,176,255],deep:[8,82,206],al:[.62,.86],visc:.6,open:'boing',creak:'boing',touch:'pull',rays:6,flip:-.6,vanish:1,plain:1,wobble:1,push:.21,
 hint:['Pull it until it tears','Squish every cube'],
 *build(A){const D=(x,y)=>.97-.045*(1-cos(12*atan2(y,x)))-hypot(x,y);
  A.skin=yield*body(N0,D,(x,y)=>{const r=hypot(x,y),a=atan2(y,x),t=cl(D(x,y)/.5);return .5*sqrt(1-(1-t)*(1-t))+.03*cos(12*a)*ss(.35,.6,r)+.1*ss(.56,.46,r)-.09*ss(.26,.16,r)},(x,y,o)=>{const r=hypot(x,y),f=fb(x*2.4,y*2.4);setc(o,mc(mc([18,104,228],[92,196,255],ss(.35,1,r)*.75+f*.25),[4,56,170],ss(.3,.05,r)*.5))},{amb:.5,spec:.7,pow:60,box:.85,rim:.25,glow:1.1});
  A.inner=null;A.bowl=null;
  const cube={seed:()=>({n:R(99)}),D:(s,x,y)=>{const u=abs(x)-.56,v=abs(y)-.56;return .22-hypot(max(u,0),max(v,0))-min(max(u,v),0)},w:.42,k:.46,bump:(s,x,y)=>.05*n3(x*2+s.n,y*2),m:{amb:.5,spec:.7,pow:50,box:.9,rim:.3,glow:1.1},col:(s,x,y,d,o)=>{setc(o,mc(mc([130,216,255],[30,124,240],ss(.02,.4,d)),[150,224,255],ss(.25,1.1,(x+y)*.7)*.55*ss(.02,.3,d)+.12*n3(x*3+s.n,y*3)));return .92}};
  A.k={cube:yield*pieces(150,2,8,cube),cubelet:yield*pieces(84,2,8,cube)}},
 spill(G){for(let i=0;i<13;i++){const a=i*2.4,r=sqrt(i/13);G.toss('cube',r*.6,a,.25+r*1.6,R(.34,.55),i*.012)}}},

{name:'Chocolate',dot:'#6b3a1e',bg:[246,190,204],ink:[84,28,36],lip:[196,132,84],gap:[232,150,40],
 thin:[240,166,58],deep:[178,92,14],al:[.86,.97],visc:1.7,open:'snap',rays:7,flip:-.7,push:.3,stock:9,loose:'caramel',few:5,hole:.36,
 hint:['Press until the shell snaps','Squeeze the soft caramel'],
 *build(A){const lines=(x,y)=>{const t=(x*.8+y*.6)*5.2+.5*sin((x*.6-y*.8)*4);return abs(((t%1)+1)%1-.5)};
  A.skin=yield*body(N0,ball,(x,y)=>dome(x,y)*.9+.05*ss(.2,.05,lines(x,y))*ss(1,.85,hypot(x,y)),(x,y,o)=>{const l=ss(.2,.13,lines(x,y))*ss(.99,.93,hypot(x,y));setc(o,mc(mc([92,46,22],[122,66,34],fb(x*2,y*2)),[214,150,96],l))},{amb:.42,spec:.55,pow:44,box:.6,rim:.35,sss:[24,8,2]});
  const cup=(x,y)=>.985-hypot(x,y);
  A.open=yield*body(N0,cup,(x,y)=>{const r=hypot(x,y),a=atan2(y,x);return r>.84?.2*ss(1,.95,r)*ss(.8,.88,r)+.05:.07+.025*sin(r*16-a*2)*ss(.02,.2,r)*ss(.84,.7,r)+.02*fb(x*3,y*3)},(x,y,o)=>{const r=hypot(x,y),a=atan2(y,x);setc(o,mc(mc([206,116,24],[250,186,84],.5+.5*sin(r*16-a*2)),mc([88,44,20],[128,72,38],n3(x*30,y*30)*.6),ss(.83,.855,r)))},{amb:.52,spec:.7,pow:48,box:.7,rim:.15,glow:.35});
  A.shell=yield*body(N0,cup,(x,y)=>{const r=hypot(x,y);return .24*ss(1,.95,r)*ss(.72,.9,r)+.02*fb(x*5,y*5)},(x,y,o)=>{const r=hypot(x,y),f=fb(x*5,y*5);setc(o,mc(mc([74,36,16],[104,56,28],ss(.2,.9,r)),[206,122,34],max(freckle(x,y,.42,.75),freckle(x+7,y,.2,.5)*.8)*.75*ss(.85,.75,r)))},{amb:.5,spec:.35,pow:30,box:.3,rim:.2});
  A.inner=null;A.bowl=null;
  A.k={plate:yield*pieces(150,5,8,{seed:planes(5,.5,.86),D:(s,x,y)=>poly(s,x,y,.025),w:.13,k:.16,bump:(s,x,y)=>.1*(1-x*x-y*y)+.05*ss(.16,.05,abs((((x*.8+y*.6)*1.6+s.n)%1+1)%1-.5)),m:{amb:.46,spec:.55,pow:40,box:.6,rim:.25},col:(s,x,y,d,o)=>setc(o,mc([150,92,54],mc([96,48,24],[214,150,96],ss(.13,.08,abs((((x*.8+y*.6)*1.6+s.n)%1+1)%1-.5))),ss(.05,.1,d)))}),
   caramel:yield*pieces(170,4,8,{seed:()=>({n:R(99)}),D:blob,w:.85,k:.58,bump:(s,x,y)=>.06*n3(x*2+s.n,y*2),m:{amb:.56,spec:.8,pow:60,box:.85,rim:.35,glow:.6},col:(s,x,y,d,o)=>setc(o,mc([204,112,20],[252,186,80],n3(x*1.6+s.n,y*1.6)*.7+.15))})}},
 spill(G){for(let i=0;i<8;i++){const a=i/8*TAU+R(-.15,.15);G.toss('plate',.6,a,i&1?R(1.2,1.4):R(1.55,1.85),R(.36,.52),i*.012)}for(let i=0;i<4;i++)G.toss('caramel',R(.38,.6),i/4*TAU+R(.6),R(1.15,1.4),R(.4,.6),.05+i*.04)}},

{name:'Geode',dot:'#8a5cc8',bg:[176,222,196],ink:[34,26,66],lip:[214,206,196],gap:[104,60,168],heavy:1.5,
 thin:[214,188,255],deep:[126,76,206],al:[.7,.9],visc:.2,open:'thud',rays:6,flip:-.6,dry:1,creak:'knock',touch:'knock',push:.19,stock:14,loose:'crystal',few:9,hole:.3,crumbs:['#8d857c','#cbb4f4'],
 hint:['Knock on it','Break the crystals and listen'],
 *build(A){
  A.skin=yield*body(N0,lumpy,(x,y)=>{const t=cl(lumpy(x,y)/.9);return sqrt(1-(1-t)*(1-t))*.74+.16*fb(x*3.2,y*3.2)+.03*n3(x*16,y*16)},(x,y,o)=>{const f=fb(x*4+3,y*4);let c=mc([140,130,120],[186,176,164],f);c=mc(c,[92,82,76],max(freckle(x,y,.05,.6)*.5,freckle(x+5,y,.13,.45)*.4));c=mc(c,[178,144,104],ss(.62,.8,fb(x*2+8,y*2))*.5);setc(o,c)},{amb:.46,spec:.1,pow:10,box:.05,rim:.12});
  const O={id:0},ring=(x,y)=>hypot(x,y)*(1+.1*(fb(x*2.5+1,y*2.5)-.5)),band=(r,o)=>{const t=(r-.68)*26;setc(o,mc(mc([236,226,246],[150,116,206],.5+.5*sin(t*1.7)),[250,246,240],.5+.5*sin(t*.9+1)))};
  A.open=yield*body(N0,lumpy,(x,y)=>{const r=ring(x,y);return r<.68?.02+crystal(x,y,.17)*.9*ss(.7,.6,r)+.1*r:.16+.05*ss(.98,.86,r)+(r>.86?.06*fb(x*6,y*6):0)},(x,y,o)=>{const r=ring(x,y);if(r<.68){crystal(x,y,.17,O);setc(o,mc(mc([92,40,176],[186,130,250],O.id),[232,212,255],ss(.5,.68,r)*.5))}else if(r<.86)band(r,o);else{const f=fb(x*5,y*5);setc(o,mc([128,118,110],[180,170,158],f))}},{amb:.5,spec:.9,pow:60,box:.7,rim:.1,glow:.7});
  A.shell=yield*body(N0,lumpy,(x,y)=>{const r=ring(x,y);return r<.68?.16*ss(.25,.68,r)+.02*fb(x*8,y*8):.16+.05*ss(.98,.86,r)+(r>.86?.06*fb(x*6,y*6):0)},(x,y,o)=>{const r=ring(x,y);if(r<.68)setc(o,mc([150,120,196],[226,214,240],ss(.2,.66,r)*.8+n3(x*20,y*20)*.2));else if(r<.86)band(r,o);else setc(o,mc([128,118,110],[180,170,158],fb(x*5,y*5)))},{amb:.55,spec:.25,pow:26,box:.15,rim:.1});
  A.inner=null;A.bowl=null;
  A.k={crystal:yield*pieces(130,5,8,{seed:()=>{const w=R(.36,.48),l=R(.72,.95),t=R(.5,.8);return{n:R(99),p:[[1,0,w],[-1,0,w],[0,1,l*.72],[sin(t+.4),-cos(t+.4),l*.8],[-sin(t+.4),-cos(t+.4),l*.8]]}},D:(s,x,y)=>poly(s,x,y,.015),w:.5,k:.75,bump:(s,x,y)=>-.16*abs(x+.04),m:{amb:.46,spec:.95,pow:60,box:1,rim:.4,glow:1.2},col:(s,x,y,d,o)=>{setc(o,mc(mc([116,58,208],[206,160,255],cl(.5-y*.6)),[240,226,255],n3(x*3+s.n,y*3)*.35));return .95}}),
   stone:yield*pieces(130,4,8,{seed:planes(6,.6,.86),D:(s,x,y)=>poly(s,x,y,.06),w:.45,k:.45,bump:(s,x,y)=>.12*fb(x*3+s.n,y*3),m:{amb:.5,spec:.1,pow:10,box:.05,rim:.1},col:(s,x,y,d,o)=>setc(o,mc([134,124,116],[188,178,166],fb(x*3+s.n,y*3)))})}},
 spill(G){for(let i=0;i<6;i++){const a=i/6*TAU+R(-.2,.2);G.toss('stone',.7,a,i&1?R(1.25,1.4):R(1.6,1.85),R(.34,.46),i*.012)}for(let i=0;i<7;i++)G.toss('crystal',.3,i/7*TAU+R(-.2,.2),R(1.2,1.75),R(.4,.6),.04+i*.03)}},

{name:'Bubble wrap',dot:'#a9d4ea',bg:[255,166,138],ink:[104,28,18],lip:[255,255,255],gap:[190,216,230],
 thin:[236,248,255],deep:[160,206,230],al:[.3,.5],visc:.1,open:'crinkle',creak:'crinkle',rays:6,flip:-.5,vanish:1,plain:1,dry:1,still:1,push:.5,crumbs:0,
 hint:['Press it flat','Swipe to pop them all'],
 *build(A){
  A.skin=yield*body(N0,(x,y)=>.98-.02*sin(9*atan2(y,x))-hypot(x,y),(x,y)=>{const r=min(.98,hypot(x,y)),k=r>.01?Math.asin(r)/r*.72:.72,h=hexAt(x*k+.05,y*k,.13),e=hypot(h.u,h.v)/.113;return dome(x*.98,y*.98)*.6+.085*sqrt(max(0,1-e*e*1.1))*(1-.45*r)},(x,y,o)=>{const r=min(.98,hypot(x,y)),k=r>.01?Math.asin(r)/r*.72:.72,h=hexAt(x*k+.05,y*k,.13),e=hypot(h.u,h.v)/.113;setc(o,mc([232,244,252],[150,186,210],ss(.7,1,e)*.75+fb(x*3,y*3)*.2));o[3]=1},{amb:.6,spec:.9,pow:70,box:1,rim:.3,glow:.35});
  A.inner=null;A.bowl=null;
  const bubble=k=>flatSprite(120,(x,r)=>{r*=.98;let g=x.createRadialGradient(0,0,r*.2,0,0,r);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(.72,'rgba(226,244,255,.26)');g.addColorStop(.9,'rgba(120,150,176,.34)');g.addColorStop(1,'rgba(255,255,255,.75)');x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();
   g=x.createRadialGradient(r*.34,r*.4,0,r*.34,r*.4,r*.6);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,r*.92,0,TAU);x.fill();
   x.save();x.rotate(-.75+k*.06);x.fillStyle='rgba(255,255,255,.92)';x.beginPath();x.ellipse(0,-r*.6,r*.3,r*.11,0,0,TAU);x.fill();x.restore();x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.arc(-r*.14,-r*.32,r*.05,0,TAU);x.fill()});
  A.k={bubble:[bubble(0),bubble(1),bubble(2)]};
  A.husks=Array.from({length:5},()=>flatSprite(120,(x,r)=>{x.fillStyle='rgba(120,60,50,.13)';x.beginPath();x.arc(0,0,r*.94,0,TAU);x.fill();x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=2.4;x.beginPath();x.arc(0,0,r*.92,0,TAU);x.stroke();x.lineCap='round';const a0=R(TAU);for(let i=0;i<5;i++){const a=a0+i*1.25+R(-.3,.3),l=r*R(.5,.8),b=a+R(1.1,1.9),d=r*R(.35,.75),X=cos(a)*l,Y=sin(a)*l,Z=cos(b)*d,V=sin(b)*d,k=r*R(.05,.3),m=(a+b)/2;for(const[o,q,w]of[[1.6,'rgba(110,50,50,.22)',3.4],[0,'rgba(255,255,255,.62)',R(1.4,2.6)]]){x.strokeStyle=q;x.lineWidth=w;x.beginPath();x.moveTo(X+o,Y+o);x.quadraticCurveTo(cos(m)*k+o,sin(m)*k+o,Z+o,V+o);x.stroke()}}})[0]);yield},
 // a sheet that fits the screen, with a bubble in every place
 grid(){const s=max(46*V,sqrt((W-20)*(Hh-150)/70)),w=min(W-LX-RX-26,s*13),h=Hh-TOP-158,n=max(3,floor(w/s)),m=max(3,floor((h-s)/(s*.87))+1);return{s,n,m,x:X0-(n-1)*s/2,y:TOP+72+(h-(m-1)*s*.87)/2}},
 back(c,e){const g=this.grid(),p=g.s*.62,w=((g.n-1)*g.s+p*2)*e,h=((g.m-1)*g.s*.87+p*2)*e,x=X0-w/2,y=g.y-p+((g.m-1)*g.s*.87+p*2)/2-h/2;c.save();c.shadowColor='rgba(90,20,10,.28)';c.shadowBlur=22*U;c.shadowOffsetY=9*U;c.fillStyle='rgba(236,246,252,.42)';c.beginPath();c.roundRect?c.roundRect(x,y,w,h,14*U):c.rect(x,y,w,h);c.fill();c.shadowColor='transparent';c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.5;c.stroke();c.restore()},
 cells(){const g=this.grid(),o=[];for(let j=0;j<g.m;j++)for(let i=0;i<g.n-(j&1);i++)o.push([g.x+(i+(j&1?.5:0))*g.s,g.y+j*g.s*.87,g.s*.47]);return o},
 spill(){for(const at of this.cells())queue.push({k:'bubble',at,delay:hypot(at[0]-X0,at[1]-Y0)/FR*.12-.08})},
 // the window changed: lay the sheet out again, with as many bubbles still full as before
 relay(){const c=this.cells(),k=c.length/max(1,total);let n=min(c.length,Math.ceil(P.length*k));total=c.length;const q=P.slice(0,n);while(q.length<n&&P.length)q.push({...P[0],s:pick(A.k.bubble),on:false,p:0});P=q;for(let i=c.length-1;i>0;i--){const j=floor(R(i+1));[c[i],c[j]]=[c[j],c[i]]}
  dcx.clearRect(0,0,W,Hh);c.forEach((at,i)=>{if(i<P.length)Object.assign(P[i],{x:at[0],y:at[1],r:at[2],z:0,vz:0,vx:0,vy:0,on:false,p:0});else husk({x:at[0],y:at[1],r:at[2]})})}});
const box=(x,y,w,h,r)=>{const u=abs(x)-w+r,v=abs(y)-h+r;return r-hypot(max(u,0),max(v,0))-min(max(u,v),0)};
const PARTY=['#ff4d6d','#ffd23f','#3bceac','#4d96ff','#b567ff','#ff9f1c','#ffffff'];
// a balloon seen straight on: light coming through the rim, a bright window, a tied knot
function balloon(x,r,h,k){const w=[.93,.8,.9,.86,.92,.82][k%6],t=[.93,.95,.92,.95,.9,.94][k%6],y0=-r*.06,col=(l,a=1)=>`hsla(${h},${h===46?98:92}%,${l+(h===46?6:0)}%,${a})`,shape=()=>{x.beginPath();x.moveTo(0,y0+r*t);x.bezierCurveTo(-r*w*.62,y0+r*t*.86,-r*w,y0+r*.42,-r*w,y0-r*.06);x.bezierCurveTo(-r*w,y0-r*t*.62,-r*w*.56,y0-r*t,0,y0-r*t);x.bezierCurveTo(r*w*.56,y0-r*t,r*w,y0-r*t*.62,r*w,y0-r*.06);x.bezierCurveTo(r*w,y0+r*.42,r*w*.62,y0+r*t*.86,0,y0+r*t);x.closePath()};
 x.fillStyle=col(36);x.beginPath();x.moveTo(-r*.045,y0+r*(t-.03));x.quadraticCurveTo(-r*.03,y0+r*(t+.05),-r*.1,y0+r*(t+.1));x.quadraticCurveTo(0,y0+r*(t+.14),r*.1,y0+r*(t+.1));x.quadraticCurveTo(r*.03,y0+r*(t+.05),r*.045,y0+r*(t-.03));x.fill();
 shape();x.save();x.clip();let g=x.createRadialGradient(-r*.28,y0-r*.34,r*.05,r*.02,y0+r*.04,r*1.04);g.addColorStop(0,col(70));g.addColorStop(.3,col(58));g.addColorStop(.72,col(47));g.addColorStop(.93,col(38));g.addColorStop(1,col(50));x.fillStyle=g;x.fillRect(-r,-r,r*2,r*2.1);
 g=x.createRadialGradient(r*.4,y0+r*.5,r*.03,r*.34,y0+r*.42,r*.62);g.addColorStop(0,col(74,.55));g.addColorStop(1,col(70,0));x.fillStyle=g;x.fillRect(-r,-r,r*2,r*2);
 g=x.createRadialGradient(-r*.36,y0-r*.42,0,-r*.36,y0-r*.42,r*.4);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.35,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-r,-r,r*2,r*2);
 x.lineCap='round';x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=r*.055;x.beginPath();x.arc(-r*.02,y0,r*w*.76,PI*1.13,PI*1.36);x.stroke();x.strokeStyle='rgba(255,255,255,.32)';x.lineWidth=r*.03;x.beginPath();x.arc(0,y0,r*w*.86,PI*.1,PI*.32);x.stroke();x.restore();
 shape();x.strokeStyle=col(30,.55);x.lineWidth=r*.012;x.stroke()}
const heart=(x,y)=>{x=abs(x)*.6;y=.52-y*.6;let d;if(x+y>1)d=hypot(x-.25,y-.75)-.35355;else{const m=max(x+y,0)*.5;d=min(hypot(x,y-1),hypot(x-m,y-m))*(x>y?1:-1)}return -d/.6-.02};
const oval=(x,y)=>{const u=abs(x)/.97,v=abs(y)/.64,q=pow(pow(u,2.5)+pow(v,2.5),.4);return(1-q)*.62};
const creamy=(s,x,y)=>.05*n3(x*2+s.n,y*2);
SETS.push(
{name:'Butter',dot:'#f4d35e',bg:[168,206,190],ink:[30,66,58],lip:[255,248,214],gap:[214,170,70],
 thin:[255,238,160],deep:[238,200,92],al:[.9,.98],visc:2,open:'dab',touch:'cut',rays:4,flip:-.6,vanish:1,plain:1,push:.2,hint:['Slide across to cut','Squish the slices'],
 *build(A){const D=(x,y)=>box(x,y,.96,.44,.06);A.D=D;
  A.skin=yield*body(N0,D,(x,y)=>{const t=cl(D(x,y)/.12);return .2*sqrt(1-(1-t)*(1-t))+.012*fb(x*3,y*9)+.004*n3(x*50,y*50)},(x,y,o)=>{setc(o,mc(mc([255,232,140],[250,214,110],fb(x*2,y*4)),[255,246,196],ss(.05,.0,D(x,y))*.6))},{amb:.62,spec:.22,pow:18,box:.18,rim:.2,sss:[30,22,6],glow:.25});
  A.inner=null;A.bowl=null;const soft={amb:.62,spec:.26,pow:20,box:.2,rim:.25,glow:.35};
  A.k={slice:yield*pieces(170,4,8,{seed:()=>({n:R(99),b:R(-.12,.12)}),D:(s,x,y)=>box(x+s.b*y*y*2,y,.42,.9,.1),w:.22,k:.26,bump:creamy,m:soft,col:(s,x,y,d,o)=>setc(o,mc([255,240,166],[250,218,118],ss(0,.3,d)*.7+.3*n3(x*2+s.n,y*3)))})}},
 spill(){}},
{name:'Candy',dot:'#ff4f8b',bg:[190,232,236],ink:[96,14,52],lip:[255,220,232],gap:[84,34,24],
 thin:[246,176,182],deep:[214,104,120],al:[.88,.97],visc:.8,open:'smash',touch:'smash',rays:9,flip:-.7,push:1,stock:8,loose:'cream',few:5,hole:.34,hint:['One hard tap','Squeeze the strawberry cream'],
 *build(A){A.D=heart;const H=(x,y,w)=>{const t=cl(heart(x,y)/w);return sqrt(1-(1-t)*(1-t))};
  A.skin=yield*body(N0,heart,(x,y)=>.42*H(x,y,.5),(x,y,o)=>{setc(o,mc([255,64,128],[255,132,172],fb(x*2,y*2)*.5+.3*H(x,y,.6)))},{amb:.5,spec:.95,pow:80,box:.95,rim:.35,sss:[50,0,20]});
  A.open=yield*body(N0,heart,(x,y)=>{const d=heart(x,y);return d<.15?.2*ss(0,.05,d)*ss(.17,.12,d)+.05:.09+.05*fb(x*3,y*3)+.05*ss(.15,.4,d)},(x,y,o)=>{const d=heart(x,y)+(n3(x*16,y*16)-.5)*.02;setc(o,d<.075?[255,86,142]:d<.15?mc([72,32,18],[112,58,34],n3(x*24,y*24)):mc([255,150,184],[255,206,222],fb(x*3+2,y*3)))},{amb:.55,spec:.7,pow:44,box:.6,rim:.2,glow:.3});
  A.shell=yield*body(N0,heart,(x,y)=>{const d=heart(x,y);return .22*ss(0,.05,d)*ss(.3,.12,d)+.02*fb(x*6,y*6)},(x,y,o)=>{const d=heart(x,y)+(n3(x*16,y*16)-.5)*.02;setc(o,d<.075?[255,86,142]:mc(mc([58,26,14],[98,50,28],ss(.5,.1,d)),[255,170,198],freckle(x,y,.3,.4)*.6))},{amb:.5,spec:.4,pow:30,box:.3,rim:.2});
  A.inner=null;A.bowl=null;
  A.k={shard:yield*pieces(150,5,8,{seed:planes(4,.5,.84),D:(s,x,y)=>poly(s,x,y,.03),w:.14,k:.18,bump:(s,x,y)=>.14*(1-x*x-y*y),m:{amb:.5,spec:.9,pow:60,box:.9,rim:.25},col:(s,x,y,d,o)=>setc(o,d<.07?[96,46,28]:mc([255,70,132],[255,140,178],n3(x*2+s.n,y*2)))}),
   cream:yield*pieces(160,4,8,{seed:()=>({n:R(99)}),D:blob,w:.85,k:.5,bump:(s,x,y)=>.05*fb(x*4+s.n,y*4),m:{amb:.6,spec:.55,pow:36,box:.5,rim:.3,glow:.4},col:(s,x,y,d,o)=>setc(o,mc(mc([222,122,134],[248,182,186],n3(x*2+s.n,y*2)),[196,40,70],freckle(x+s.n,y,.3,.35)*.6))})}},
 spill(G){for(let i=0;i<11;i++){const a=i/11*TAU+R(-.15,.15);G.toss('shard',.55,a,i&1?R(1.2,1.45):R(1.6,1.95),R(.3,.46),0)}for(let i=0;i<3;i++)G.toss('cream',R(.2,.4),i/3*TAU+R(.8),R(1.1,1.4),R(.4,.55),.03)}},
{name:'Soap',dot:'#b79ae6',bg:[255,214,170],ink:[78,44,92],lip:[246,240,255],gap:[150,120,196],
 thin:[255,255,255],deep:[226,216,246],al:[.82,.94],visc:.5,open:'suds',creak:'suds',touch:'squeeze',rays:6,flip:-.6,vanish:1,plain:1,push:.05,hint:['Hold and squeeze','Pop the bubbles'],
 *build(A){A.D=oval;
  A.skin=yield*body(N0,oval,(x,y)=>{const d=oval(x,y),t=cl(d/.42);return .34*sqrt(1-(1-t)*(1-t))-.03*ss(.03,.0,abs(d-.2))+.004*n3(x*30,y*30)},(x,y,o)=>{setc(o,mc([190,160,238],[222,204,252],fb(x*2.2,y*3)*.8))},{amb:.58,spec:.6,pow:40,box:.6,rim:.3,glow:.45,sss:[26,10,30]});
  A.inner=null;A.bowl=null;
  A.k={lump:yield*pieces(150,4,8,{seed:()=>({n:R(99)}),D:blob,w:.8,k:.55,bump:creamy,m:{amb:.58,spec:.55,pow:36,box:.55,rim:.3,glow:.5},col:(s,x,y,d,o)=>setc(o,mc([186,156,236],[224,206,252],n3(x*2+s.n,y*2)))}),
   foam:yield*pieces(140,4,4,{seed:()=>({n:R(99)}),D:(s,x,y)=>.8+.12*fb(x*3+s.n,y*3)+.08*n3(x*8+s.n,y*8)-hypot(x,y),w:.7,k:.4,bump:(s,x,y)=>{let b=0;for(const[g,h]of[[4.2,.09],[7,.055],[12,.03]]){const X=x*g+s.n+g,Y=y*g+s.n*2;let m=9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const cx=floor(X)+i,cy=floor(Y)+j;const h1=sin(cx*127.1+cy*311.7)*43758.5,h2=sin(cx*269.5+cy*183.3)*43758.5;m=min(m,hypot(cx+.1+.8*(h1-floor(h1))-X,cy+.1+.8*(h2-floor(h2))-Y))}b+=h*sqrt(max(0,1-m*m*1.9))}return b},m:{amb:.8,spec:.4,pow:40,box:.3,rim:.1},col:(s,x,y,d,o)=>setc(o,mc([226,222,242],[255,255,255],ss(.05,.5,d)))}),
   soapy:Array.from({length:4},(_,k)=>flatSprite(140,(x,r)=>{r*=.96;let g=x.createRadialGradient(0,0,r*.55,0,0,r);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(.75,'rgba(214,240,255,.34)');g.addColorStop(.88,`hsla(${190+k*40},90%,76%,.5)`);g.addColorStop(.96,`hsla(${310+k*30},90%,80%,.6)`);g.addColorStop(1,'rgba(255,255,255,.85)');x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,TAU);x.fill();x.lineCap='round';x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=r*.09;x.beginPath();x.arc(0,0,r*.76,PI*1.12,PI*1.4);x.stroke();x.lineWidth=r*.05;x.beginPath();x.arc(0,0,r*.78,PI*.16,PI*.3);x.stroke()}))}},
 spill(G){for(let i=0;i<5;i++)G.toss('lump',.4,i/5*TAU+R(.5),R(1.2,1.7),R(.36,.5),i*.02);for(let i=0;i<6;i++)G.toss('foam',.3,i/6*TAU+R(.6),R(.8,1.6),R(.42,.68),.04);for(let i=0;i<9;i++)G.toss('soapy',R(.2,.9),i/9*TAU+R(.4),R(.7,1.9),R(.5,.8),.06+i*.05)}},
{name:'Balloons',dot:'#ff3b4e',bg:[172,206,246],ink:[40,40,110],lip:[255,220,220],gap:[150,10,30],dry:1,crumbs:PARTY,
 thin:[255,255,255],deep:[230,235,250],al:[.6,.8],visc:.5,open:'bang',creak:'squeak',touch:'blow',rays:4,flip:-.6,vanish:1,plain:1,push:.1,hint:['Hold to blow it up','Pop the little ones'],
 *build(A){A.D=(x,y)=>max(1-hypot(x/.93,(y+.06)/.93),y>.8?.1-abs(x):-1);
  const c=mk(N0),x=c.getContext('2d');x.translate(N0/2,N0/2);balloon(x,N0/2/1.06*.99,354,0);A.skin=c;yield;A.inner=null;A.bowl=null;
  const H=[205,46,150,276,20,330];A.k={party:H.map((h,k)=>flatSprite(190,(x,r)=>balloon(x,r*.98,h,k)))};yield;
  const scrap=h=>flatSprite(96,(x,r)=>{x.rotate(R(TAU));const g=x.createLinearGradient(-r,-r,r,r);g.addColorStop(0,`hsl(${h},96%,76%)`);g.addColorStop(.45,`hsl(${h},90%,54%)`);g.addColorStop(1,`hsl(${h},86%,38%)`);x.fillStyle=g;x.beginPath();const n=9;for(let i=0;i<=n;i++){const a=i/n*TAU,q=r*(i%n%2?R(.3,.5):R(.62,.95));x[i?'quadraticCurveTo':'moveTo'](...(i?[cos(a-.35)*q*.7,sin(a-.35)*q*.7,cos(a)*q*(i===n?0:1)||r*.7,sin(a)*q]:[r*.7,0]))}x.closePath();x.fill();x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=r*.05;x.beginPath();x.moveTo(-r*.4,-r*.2);x.quadraticCurveTo(0,-r*.42,r*.4,-r*.05);x.stroke()})[0];
  A.scraps=H.map(h=>[scrap(h),scrap(h)]);A.chips=[354,354,354,354].map(scrap)},
 spill(G){for(let i=0;i<11;i++)G.toss('party',R(.05,.5),i*2.4,.3+1.5*sqrt(i/11),R(.4,.7),i*.02)}});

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
 gob:{r:29,rp:31,t:.34,s:38,n:10,snd:'squelch',sp:120,ooze:1},
 comb:{r:33,t:.26,s:38,n:9,snd:'squelch',sp:110,ooze:1},
 yolk:{r:58,t:.42,s:78,n:26,snd:'glug',sp:190,ooze:1,kids:['yolklet',5,70]},
 yolklet:{r:19,t:.16,s:26,n:7,snd:'pop',sp:130,ooze:1,clear:1},
 eshell:{dust:['#fff8ec','#efcfae','#dcae86'],r:27,t:.05,s:9,n:0,snd:'shard',sp:60,crumb:16,firm:1},
 cube:{r:29,t:.2,s:24,n:7,snd:'boing',sp:170,kids:['cubelet',3,34],soft:1},
 cubelet:{r:18,t:.11,s:22,n:8,snd:'pop',sp:170,soft:1},
 plate:{dust:['#5c2e16','#7a4222','#c8894f'],r:32,t:.06,s:9,n:0,snd:'snick',sp:60,crumb:18,firm:1},
 caramel:{r:31,t:.36,s:40,n:9,snd:'squelch',sp:100,ooze:1},
 crystal:{r:27,t:.07,s:20,n:0,snd:'chime',sp:240,mist:26,crumb:12,firm:1},
 stone:{r:32,t:.15,s:20,n:0,snd:'crunch',sp:180,mist:10,crumb:20,firm:1},
 slice:{r:42,t:.24,s:40,n:4,snd:'smush',sp:70,ooze:1,butter:1},
 shard:{husk:1,dust:['#ff5c96','#ff9cc0','#5c2a18'],r:27,t:.05,s:9,n:0,snd:'shard',sp:60,crumb:18,firm:1},
 cream:{r:30,t:.26,s:42,n:12,snd:'squelch',sp:140,ooze:1},
 lump:{r:30,t:.34,s:34,n:8,snd:'suds',sp:110,ooze:1,clear:1},
 foam:{r:32,t:.12,s:30,n:10,snd:'fizz',sp:90,clear:1},
 soapy:{r:25,t:.03,s:9,n:5,snd:'plip',sp:120,air:1,firm:1},
 party:{r:33,t:.46,s:14,n:0,snd:'bang',sp:0,air:1,firm:1,swell:1,crumb:16,dust:PARTY},
 bubble:{r:22,t:.055,s:16,n:0,snd:'bpop',sp:90,husk:1,firm:1}};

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
 // wax gives slowly, an egg shell is thin and dry, jelly wobbles, crystal rings, bubble wrap snaps
 wax:[2,.9,o=>{const F=svf();let t=0;const im=new Float32Array(o.length);while(t<.5){im[t*SR|0]=R(.4,1);t+=R(.004,.016)}for(let i=0;i<o.length;i++)o[i]=F(im[i]*8,700+i/SR*500,.2);wet(o,.1,1300,380,.18,1.5,.8);bub(o,.05,110,190,.07,1);for(let i=0;i<12;i++)bub(o,R(.2,.7),R(200,600),R(400,900),R(.012,.03),R(.1,.25))},.85],
 tap:[5,.16,o=>{const f=R(1500,2100);bub(o,0,f,f*.92,.006,1);bub(o,0,f*.42,f*.38,.012,.7);tick(o,0,4600,.0016,1.4);for(let i=0;i<5;i++)tick(o,R(.008,.07),R(3000,6500),R(.0006,.0018),R(.3,.9))},.6],
 shell:[2,.9,o=>{for(let i=0;i<64;i++){const t=pow(Math.random(),1.8)*.3;tick(o,t,R(2400,7000),R(.0006,.0028),R(.4,1.4)*(1-t*2))}bub(o,0,900,520,.014,.8);wet(o,.1,1300,340,.14,1.6,.8);bub(o,.16,130,280,.05,1);for(let i=0;i<9;i++)bub(o,R(.2,.6),R(260,800),R(500,1200),R(.01,.02),R(.1,.25))},.85],
 shard:[6,.2,o=>{for(let i=0;i<20;i++){const t=pow(Math.random(),1.8)*.11;tick(o,t,R(2600,7200),R(.0006,.0024),R(.4,1.3))}bub(o,0,1300,900,.005,.6)},.6],
 glug:[3,1,o=>{bub(o,0,95,210,.09,1.4);wet(o,.02,900,240,.2,1.7,.8);bub(o,.16,140,330,.06,1);bub(o,.3,180,420,.045,.7);for(let i=0;i<14;i++)bub(o,R(.1,.75),R(220,800),R(450,1300),R(.01,.026),R(.1,.3))},.92],
 boing:[6,.6,o=>{const f=R(120,175),v=R(11,15);let p=0;for(let i=0;i<o.length;i++){const u=i/SR,e=exp(-u/.13)*min(1,i/90);p+=TAU*f*(1+.28*exp(-u/.16)*sin(u*v*TAU)+.25*exp(-u/.03))/SR;o[i]+=(sin(p)+.32*sin(p*2.01)+.12*sin(p*3.02))*e}wet(o,0,1100,420,.04,.8,.6);for(let i=0;i<3;i++)bub(o,R(.02,.2),R(400,900),R(700,1500),R(.008,.016),R(.06,.16))},.8],
 snick:[5,.24,o=>{tick(o,0,2300,.006,2.4);bub(o,0,420,260,.012,1);for(let i=0;i<16;i++)tick(o,R(.004,.09),R(1500,5200),R(.0008,.003),R(.3,1))},.75],
 chime:[7,1.1,o=>{const f=R(1500,2900);for(const[k,g,d]of[[1,1,.2],[1.51,.5,.15],[2.32,.6,.11],[3.17,.34,.08],[4.4,.22,.05]])bub(o,0,f*k,f*k,d,g*.6);for(let i=0;i<5;i++){const q=f*R(1.1,3.4);bub(o,R(.02,.24),q,q,R(.03,.1),R(.08,.24))}for(let i=0;i<20;i++)tick(o,pow(Math.random(),1.7)*.12,R(3000,7600),R(.0008,.003),R(.3,1))},.62],
 knock:[5,.3,o=>{const f=R(300,380);bub(o,0,f,f*.8,.03,1.2);bub(o,0,f*2.7,f*2.5,.014,.6);bub(o,0,110,70,.04,1);tick(o,0,2600,.003,1.6);for(let i=0;i<9;i++)tick(o,R(.01,.16),R(1500,4500),R(.0008,.003),R(.1,.6))},.85],
 smash:[2,.9,o=>{tick(o,0,2400,.012,3.4);bub(o,0,210,60,.06,1.6);for(let i=0;i<70;i++){const t=pow(Math.random(),1.7)*.38;tick(o,t,R(2200,7400),R(.0006,.003),R(.4,1.6)*(1-t*1.6))}wet(o,.05,1500,420,.13,1.4,.8);for(let i=0;i<8;i++){const q=R(2200,4200);bub(o,R(.03,.4),q,q,R(.01,.03),R(.05,.16))}},.95],
 scrape:[5,.22,o=>{const F=svf();for(let i=0;i<o.length;i++){const u=i/o.length;o[i]=F(nz()*(.5+.5*sin(i/SR*R(190,192)*TAU)),mix(1500,2300,u),.6)*sin(u*PI)*.8}for(let i=0;i<14;i++)tick(o,R(.2),R(1800,4200),R(.001,.003),R(.2,.6))},.45],
 squeak:[6,.42,o=>{const F=svf(),f=R(620,860),up=R(1.25,1.7),d=R(.16,.26);let ph=0,q=0;for(let i=0;i<o.length;i++){const u=i/SR;if(u>d+.06)break;const k=u/d,h=f*pow(up,min(1,k))*(1+.03*sin(u*TAU*31));ph+=h/SR;q+=(34+20*k)/SR;const saw=2*(ph-floor(ph))-1,e=min(1,u/.02)*(k>1?exp(-(u-d)/.012):1)*(.55+.45*abs(sin(q*PI)));o[i]=F(saw*.7+nz()*.25,h*2.1,.22)*e*.5}},.4],
 pfft:[4,.4,o=>{const F=svf();let q=0;for(let i=0;i<o.length;i++){const u=i/SR,e=min(1,u/.01)*exp(-max(0,u-.12)/.07);q+=mix(62,30,min(1,u/.3))/SR;o[i]=F(nz()*(.35+.65*pow(abs(sin(q*PI)),2)),mix(1500,700,min(1,u/.3)),.45)*e}},.4],
 bang:[5,.5,o=>{const F=svf(),f=R(1300,2100);for(let i=0;i<o.length;i++){const u=i/SR;o[i]+=nz()*exp(-u/.0035)*.9+F(nz(),f*exp(-u*7)+240,.6)*exp(-u/.045)*.8}bub(o,0,190,58,.05,1.1);for(let i=0;i<16;i++)tick(o,R(.05,.4),R(2500,6800),R(.0006,.002),R(.05,.2))},.7],
 slice:[4,.42,o=>{const F=svf();for(let i=0;i<o.length;i++){const u=i/SR,e=min(1,u/.02)*exp(-max(0,u-.09)/.06);o[i]+=F(nz(),mix(2600,700,min(1,u/.18)),.5)*e*1.1}bub(o,.13,170,95,.035,1.1);wet(o,.12,800,300,.05,1,.5);tick(o,.14,1800,.003,.7)},.75],
 smush:[5,.6,o=>{const F=svf(),w=R(5,8);for(let i=0;i<o.length;i++){const u=i/SR,e=min(1,u/.06)*exp(-max(0,u-.14)/.1);o[i]+=F(nz(),280+190*sin(u*w*TAU),.3)*e*1.2}bub(o,.05,150,90,.07,1);for(let i=0;i<4;i++)bub(o,R(.1,.35),R(160,360),R(260,520),R(.014,.03),R(.15,.35))},.75],
 stretch:[4,.3,o=>{const F=svf(),f=R(260,360);let t=0;const im=new Float32Array(o.length);while(t<.24){im[t*SR|0]=R(.5,1);t+=R(.005,.011)*(1-t*1.6)}for(let i=0;i<o.length;i++)o[i]=F(im[i]*8,f*(1+i/SR*2.6),.12);wet(o,0,900,600,.07,.3,.6)},.42],
 suds:[5,.5,o=>{const F=svf(),w=R(7,11);for(let i=0;i<o.length;i++){const u=i/SR,e=min(1,u/.04)*exp(-max(0,u-.12)/.09);o[i]+=F(nz(),620+300*sin(u*w*TAU),.16)*e}for(let i=0;i<34;i++)bub(o,R(.4),R(1200,3600),R(2200,4600),R(.002,.006),R(.04,.16));bub(o,.04,240,420,.04,.5)},.62],
 fizz:[4,.5,o=>{for(let i=0;i<80;i++){const t=pow(Math.random(),1.4)*.4;bub(o,t,R(1600,4600),R(2600,5600),R(.001,.004),R(.1,.4)*(1-t*2))}wet(o,0,5200,3600,.12,.3,.3)},.5],
 plip:[7,.2,o=>{const f=R(700,1300);bub(o,0,f,f*2.4,.012,1);tick(o,0,5200,.0008,.7);for(let i=0;i<3;i++)bub(o,R(.02,.1),R(2400,4200),4800,.003,.12)},.6],
 crinkle:[4,.4,o=>{for(let i=0;i<70;i++)tick(o,R(.3),R(2400,7000),R(.0005,.0022),R(.15,.8));wet(o,0,5200,3200,.09,.3,.9)},.42],
 bpop:[8,.16,o=>{const f=R(300,460);bub(o,0,f,f*.5,.012,1.2);tick(o,0,R(2200,3400),.003,2.6);wet(o,.001,3600,1500,.012,1,.2);for(let i=0;i<4;i++)tick(o,R(.01,.06),R(3000,6500),.001,R(.1,.4))},.85],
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
let fi=0,F=SETS[0],A=null,phase='load',pt=0,dmg=0,rays=[],shards=[],P=[],queue=[],drops=[],fx=[],shake=0,reveal=0,clock=0,idle=0,popped=0,total=0,sway=0,swing=0,sq=0,sqv=0,squ=0,cutX=1,smash=0,tug=null,rubbed=0,knife=[];
const ptr=new Map();

/* juice: a small height field. Splashes stamp into it, surface tension rounds and joins them, then it is lit like liquid */
const J={T:24,init(){this.q=max(1.6,sqrt(W*Hh/150000));this.w=Math.ceil(W/this.q);this.h=Math.ceil(Hh/this.q);const n=this.w*this.h;this.f=new Float32Array(n);this.g=new Float32Array(n);this.d=new Float32Array(n);this.tw=Math.ceil(this.w/this.T);this.th=Math.ceil(this.h/this.T);this.ttl=new Float32Array(this.tw*this.th);this.live=new Uint8Array(this.tw*this.th);this.wet=new Uint8Array(this.tw*this.th);this.odd=false;this.c=mk(this.w,this.h);this.x=this.c.getContext('2d');this.im=this.x.createImageData(this.T,this.T);this.grow=[]},
 stamp(x,y,r,amt){const q=this.q,w=this.w;x/=q;y/=q;r/=q;const a=max(1,x-r-2|0),b=min(w-2,x+r+2|0),c=max(1,y-r-2|0),e=min(this.h-2,y+r+2|0);if(a>b||c>e)return;
  for(let j=c;j<=e;j++)for(let i=a;i<=b;i++){const d=hypot(i-x,j-y),k=j*w+i,v=cl((r-d)*.6+.5);if(v>this.f[k])this.f[k]=v;if(d<r)this.d[k]=min(1.6,this.d[k]+amt*(1-d*d/(r*r)))}
  const T=this.T;for(let j=c/T|0;j<=(e/T|0);j++)for(let i=a/T|0;i<=(b/T|0);i++)this.ttl[j*this.tw+i]=F.visc+.3},
 splat(x,y,r,arms,reach,slow=.13){if(F.dry)return;const A=[];for(let i=0;i<arms;i++)A.push([(i+R(.8))/arms*TAU,R(.85,reach),R(.09,.26)]);this.grow.push({x,y,r,A,t:0,slow})},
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
function*build(i){const a={},f=SETS[i];yield*f.build(a);yield*pictures(f,a);if(a.cracked){a.mask=mk(480);if(!f.oval)a.D=null};if(a.shell)a.full=mk(720)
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
 if(F.still&&total)F.relay();else for(const p of P){const z=p.k==='quarter'?k:kv;p.x=cl(mx(p.x),LX+p.r*z,W-RX-p.r*z);p.y=cl(my(p.y),TOP+64+p.r*z,Hh-p.r*z-8);p.r*=z;p.vx*=k;p.vy*=k;p.z*=k;p.vz*=k}
 for(const d of[...drops,...fx]){d.x=mx(d.x);d.y=my(d.y);d.r*=k;if(d.vx!==undefined){d.vx*=k;d.vy*=k;d.vz*=k;d.z*=k}}holes=holes.map(h=>[mx(h[0]),my(h[1])])}
function drawGround(){ground=mk(W,Hh);const g=ground.getContext('2d'),b=F.bg;g.fillStyle=rgb(b);g.fillRect(0,0,W,Hh);
 let q=g.createRadialGradient(W*.25,Hh*.2,0,W*.4,Hh*.4,hypot(W,Hh)*.8);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(.5,'rgba(255,255,255,0)');q.addColorStop(1,rgb(mc(b,F.ink,.6),.5));g.fillStyle=q;g.fillRect(0,0,W,Hh);
 g.save();g.translate(W*.5,Hh*.42);g.rotate(-.5);g.transform(1,.12,-.1,1,0,0);const s=max(W,Hh)*.34;for(let e=0;e<7;e++){g.fillStyle='rgba(255,255,255,.028)';const k=e*3.5;for(const[a,c]of[[-1.05,-1.05],[.05,-1.05],[-1.05,.05],[.05,.05]])g.fillRect(a*s+k,c*s*1.25+k,s-k*2,s*1.25-k*2)}g.restore();
 const n=say(F).name;g.textAlign='center';g.textBaseline='alphabetic';let z=120;g.font=`${z}px Shrikhand,Georgia,serif`;z=min(120*min(1.6,U),W>Hh?Hh*.2:999,z*(W*.88)/g.measureText(n).width);g.font=`${z}px Shrikhand,Georgia,serif`;g.fillStyle=rgb(mc(b,F.ink,.20));g.fillText(n,W/2,max(TOP+64+z*.86,Y0-FR*1.62));
 const t=mk(128),tx=t.getContext('2d'),im=tx.createImageData(128,128);for(let i=0;i<im.data.length;i+=4){im.data[i]=im.data[i+1]=im.data[i+2]=Math.random()<.5?0:255;im.data[i+3]=R(13)}tx.putImageData(im,0,0);g.fillStyle=g.createPattern(t,'repeat');g.fillRect(0,0,W,Hh)}

const wideX=()=>W>Hh?cl(W/Hh,1,1.7):1;
function setup(i){fi=i;F=SETS[i];A=built[i];P=[];queue=[];drops=[];fx=[];dmg=0;mk0=-1;stock=0;wide=0;left=1;holes=[];if(A.full){const x=A.full.getContext('2d');x.clearRect(0,0,720,720);x.drawImage(A.burst||A.open,0,0,720,720)}popped=0;idle=0;sway=swing=sq=sqv=smash=rubbed=0;cutX=.97;tug=null;knife=[];if(F.touch==='rub'){A.cover??=mk(N0);const x=A.cover.getContext('2d');x.globalCompositeOperation='source-over';x.clearRect(0,0,N0,N0);x.drawImage(A.skin,0,0,N0,N0);A.wax=new Uint8Array(900);A.waxed=0;for(let i=0;i<900;i++){const u=(i%30-14.5)/15,v=((i/30|0)-14.5)/15;if(hypot(u,v)<.8)A.waxed++}}J.init();decal=mk(W*DPR,Hh*DPR);dcx=decal.getContext('2d');dcx.scale(DPR,DPR);drawGround();
 rays=[];const off=F.rays===2?PI/2:R(TAU);if(A.cracked&&F.cuts)rays=F.cuts.map(pts=>({pts,a:atan2(pts.at(-1)[1],pts.at(-1)[0])}));else for(let k=0;k<F.rays;k++){const a=A.cracked&&F.angles?F.angles[k]*PI/180:off+k/F.rays*TAU+(F.rays===2?0:R(-.1,.1)),pts=[];const jag=F.vanish?.02:F.rays===2?.05:.055;for(let s=0;s<=9;s++){const d=s/9*1.12;pts.push([cos(a)*d+cos(a+PI/2)*(s?R(-jag,jag):0),sin(a)*d+sin(a+PI/2)*(s?R(-jag,jag):0)])}rays.push({a,pts})}
 shards=[];document.body.style.color=rgb(F.ink);document.body.style.background=rgb(F.bg);document.querySelector?.('meta[name=theme-color]')?.setAttribute('content','#'+F.bg.map(v=>v.toString(16).padStart(2,'0')).join(''));[...nav.children].forEach((b,k)=>{b.setAttribute('aria-current',k===i);if(k===i&&nav.scrollWidth>nav.clientWidth+4)nav.scrollTo?.({left:b.offsetLeft-nav.clientWidth/2+b.offsetWidth/2,behavior:calm?'auto':'smooth'})})}
function cutShards(){shards=rays.map((r,k)=>{const n=rays[(k+1)%rays.length];let a1=n.a;while(a1<=r.a)a1+=TAU;const m=(r.a+a1)/2,path=(c,s)=>{const q=N0/2/1.06*s;c.beginPath();r.pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0]*q,p[1]*q));for(let a=r.a+.1;a<a1;a+=.1)c.lineTo(cos(a)*q*1.2,sin(a)*q*1.2);for(let i=n.pts.length-1;i>=0;i--)c.lineTo(n.pts[i][0]*q,n.pts[i][1]*q);c.closePath()};
  const face=(img,inset)=>{const c=mk(N0),x=c.getContext('2d');x.translate(N0/2,N0/2);path(x,1);x.clip();x.drawImage(A.cracked||A.skin,-N0/2,-N0/2,N0,N0);if(inset){x.globalCompositeOperation='source-atop';x.save();x.translate(cos(m)*N0*.018,sin(m)*N0*.018);x.scale(.94,.94);path(x,1);x.clip();x.drawImage(img,-N0/2,-N0/2);x.restore();const g=x.createLinearGradient(0,0,cos(m)*N0/2,sin(m)*N0/2);g.addColorStop(0,'rgba(120,30,30,.0)');g.addColorStop(1,'rgba(120,40,30,.26)');x.fillStyle=g;x.fillRect(-N0/2,-N0/2,N0,N0)}return c};
  const out=face(A.skin),inn=A.inner?face(A.inner,1):null,sh=mk(N0/4),s=sh.getContext('2d');s.drawImage(out,0,0,N0/4,N0/4);s.globalCompositeOperation='source-in';s.fillStyle='rgba(50,10,30,.30)';s.fillRect(0,0,N0,N0);return{m,out,inn,sh}})}

const G={toss(k,d0,a,d,T,delay=0,ang){queue.push({k,d0,a,d:d*FR,T,delay,ang})}};
function add(k,x,y,tx,ty,T,ang){const K=KIND[k],s=A.k[k],lit=s[0].length===1,r=(lit&&K.rp||K.r)*V*R(.92,1.08),m=r+4;tx=cl(tx,LX+m,W-RX-m);ty=cl(ty,TOP+64+r,Hh-m-10);const g=1500*U;const p={k,K,x,y,z:2,vx:(tx-x)/T,vy:(ty-y)/T,vz:g*T/2,r,a:lit?R(-.6,.6):ang??R(TAU),va:lit?R(-.9,.9):ang===undefined?R(-7,7):R(-1,1),s:pick(s),p:0,on:false,wob:R(TAU),born:clock};P.push(p);return p}
function openUp(){phase='open';pt=0;idle=0;if(!A.open&&!F.plain)cutShards();F.spill(G,A.open,A);total=queue.length;stock=A.open&&F.stock||0;stock0=stock;if(A.open&&!A.burst)wide=1;play(F.open,X0,1);chips(6,330);buzz([34,28,20],1);shake=calm?0:7;setHint(1);
 const n=F.vanish?14:26;for(let i=0;i<n;i++){const a=R(TAU);spray(X0+cos(a)*FR*R(.1,.7),Y0+sin(a)*FR*R(.1,.7),a,R(80,330),R(2,5.5))}
 if(A.open)for(let i=0;i<7;i++){const a=(i+R())/7*TAU;J.splat(X0+cos(a)*FR*1.02,Y0+sin(a)*FR*1.02,FR*R(.1,.2),6,1.8,.25)}else if(F.touch!=='blow')J.splat(X0,Y0,FR*(F.vanish?.4:.6),13,1.45,.3);fx.push({x:X0,y:Y0,r:FR*.9,t:0,d:A.splashes?.5:.26,n:11,s:R(9)})}
function chips(n,v){if(A.chips)for(let i=0;i<n;i++){const a=(i+R())/n*TAU;drops.push({x:X0+cos(a)*FR*.8,y:Y0+sin(a)*FR*.8,z:10,vx:cos(a)*R(.5,1)*v*U,vy:sin(a)*R(.6,1.15)*v*U,vz:R(260,430)*U,r:R(17,30)*U,k:3,a:R(TAU),va:R(-6,6),im:pick(A.chips)})}}
function chip(d,c){const h=c===dcx?0:d.z,r=d.r*(1+h*.003);c.save();c.globalAlpha=c===dcx?.55:cl(.45-h*.003,.12,1);c.drawImage(A.shadow,d.x-r*1.25+h*.4+3*U,d.y-r*1.25+h*.5+5*U,r*2.5,r*2.5);c.globalAlpha=1;c.translate(d.x,d.y-h*.5);c.rotate(d.a);c.drawImage(d.im,-r,-r,r*2,r*2);c.restore()}
// a cracked picture is cut along its cracks and the parts become pieces to push
function quarters(){const u=N0/2/1.06,h=.92,d=.5;for(const s of shards){const c=mk(h*2*u),ca=cos(s.m),sa=sin(s.m);c.getContext('2d').drawImage(s.out,-(N0/2+ca*d*u-h*u),-(N0/2+sa*d*u-h*u));A.k.quarter=[[c]];const p=add('quarter',X0+ca*d*FR,Y0+sa*d*FR,X0+ca*.86*FR*min(1.3,wideX()),Y0+sa*(Hh>W?1.05:.8)*FR,.34);p.r=.66*FR/1.15;p.m=h/.66;p.a=0;p.va=R(-.5,.5)}shards=[]}
function spray(x,y,a,v,r,z=6){if(F.dry){if(F.crumbs&&drops.length<320&&R()<.6)drops.push({x,y,z,vx:cos(a)*v*U,vy:sin(a)*v*U,vz:R(90,330)*U,r:R(1.4,4.6)*U,k:2,a:R(TAU),c:pick(F.crumbs)});return}if(drops.length<320)drops.push({x,y,z,vx:cos(a)*v*U,vy:sin(a)*v*U,vz:R(90,330)*U,r:r*U,k:0})}
const husk=p=>{const q=p.r*1.12;dcx.save();dcx.translate(p.x,p.y);dcx.rotate(R(TAU));dcx.drawImage(pick(A.husks),-q,-q,q*2,q*2);dcx.restore()};
function burst(p){const K=p.K,s=K.s*V;p.dead=1;popped++;
 if(!K.firm)J.splat(p.x,p.y,s,K.ooze?5:floor(R(6,10)),K.ooze?1.5:2.1,K.ooze?.5:.12);
 for(let i=0;i<K.n;i++)spray(p.x,p.y,R(TAU),R(.25,1)*K.sp,R(1.5,4.4)*(K.ooze?1.35:1));
 for(let i=0;i<(K.mist||0);i++)drops.push({x:p.x,y:p.y,z:8,vx:R(-330,330)*U,vy:R(-330,330)*U,vz:R(50,260)*U,r:R(.5,1.3)*U,k:1,l:R(.25,.6)});
 for(let i=0;i<(K.crumb||0);i++)drops.push({x:p.x,y:p.y,z:6,vx:R(-150,150)*U,vy:R(-150,150)*U,vz:R(80,240)*U,r:R(1.6,4.2)*U,k:2,a:R(TAU),red:R()<.18,c:K.dust?pick(K.dust):F.crumbs?pick(F.crumbs):0});
 if(A.pips&&(p.k==='quarter'||K.pips))for(let i=0;i<(K.pips||3);i++)drops.push({x:p.x,y:p.y,z:10,vx:R(-190,190)*U,vy:R(-190,190)*U,vz:R(200,380)*U,r:R(6,7.5)*U,k:3,a:R(TAU),va:R(-9,9),im:pick(A.pips)});
 if(K.swell&&A.scraps){const im=A.scraps[max(0,A.k.party.indexOf(p.s))];for(let i=0;i<4;i++)drops.push({x:p.x,y:p.y,z:12,vx:R(-260,260)*U,vy:R(-260,260)*U,vz:R(160,380)*U,r:R(9,16)*V,k:3,a:R(TAU),va:R(-10,10),im:pick(im)})}
 if(!K.firm||F.dry)fx.push({x:p.x,y:p.y,r:s*(K.ooze?1.35:1.9),t:0,d:K.ooze?.32:A.splashes?.34:.2,n:K.ooze?7:10,s:R(9)});
 if(F.still)husk(p);else if((K.husk||p.k==='chunk'||p.k==='gob'||p.k==='flesh'&&!K.inside)&&A.husks){const q=p.r*1.12,twin=p.k==='flesh'&&A.k.flesh.length===A.husks.length?A.husks[A.k.flesh.indexOf(p.s)]:null;dcx.save();dcx.translate(p.x,p.y);if(twin)dcx.rotate(p.a);else{dcx.rotate(R(-.7,.7));if(R()<.5)dcx.scale(-1,1)}dcx.globalAlpha=.94;dcx.drawImage(twin||pick(A.husks),-q,-q,q*2,q*2);dcx.restore()}else if(K.husk){dcx.save();dcx.translate(p.x,p.y);dcx.rotate(p.a);dcx.fillStyle='rgba(120,0,40,.35)';dcx.beginPath();dcx.ellipse(1*U,2*U,5.4*U,3.4*U,0,0,TAU);dcx.fill();const g=dcx.createLinearGradient(-5*U,-4*U,4*U,4*U);g.addColorStop(0,'#ffe9d6');g.addColorStop(1,'#d88f86');dcx.fillStyle=g;dcx.beginPath();dcx.ellipse(0,0,5*U,2.9*U,0,0,TAU);dcx.fill();dcx.restore()}
 if(K.ooze&&!A.husks&&!K.clear||p.k==='torn'||p.k==='seg'&&!A.k.torn){const im=pick(p.s),q=p.r*(K.ooze?.95:.7);dcx.globalAlpha=.3;dcx.drawImage(im,p.x-q,p.y-q,q*2,q*2);dcx.globalAlpha=1}
 if(p.k==='seg'&&A.k.torn){const q=add('torn',p.x,p.y,p.x+R(-4,4),p.y+R(-4,4),.12);q.a=p.a;q.va=0}else if(K.kids){const[k,n,d]=p.k==='quarter'&&F.name==='Pear'?['gob',5,62]:K.kids,a0=R(TAU);for(let i=0;i<n;i++){const a=a0+i/n*TAU+R(-.3,.3),l=d*V*R(.9,1.5);add(k,p.x+cos(a)*8*U,p.y+sin(a)*8*U,p.x+cos(a)*l,p.y+sin(a)*l,R(.24,.4))}}
 if(!F.still)for(const o of P)if(o!==p&&!o.dead){const dx=o.x-p.x,dy=o.y-p.y,d=hypot(dx,dy)||1,m=p.r*3.2;if(d<m){const v=(1-d/m)*200*U;o.vx+=dx/d*v;o.vy+=dy/d*v;if(o.z<=0&&d<p.r*2)o.vz=60*U}}
 play(p.k==='quarter'&&F.name==='Pear'?'squelch':K.snd,p.x,1);buzz(K.ooze?[10,22,18]:K.r>25?22:14);shake=max(shake,calm||F.still?0:K.r>25?2.6:1.1);idle=0;if(popped===2)setHint(-1)}

function touchAt(x,y,down){if(phase==='whole'&&!P.length)return;if(phase!=='whole'&&phase!=='open'&&phase!=='play'&&phase!=='done')return;
 let b=null,bd=1e9;for(const p of P){if(p.dead||p.on||clock-p.born<.12)continue;const d=hypot(p.x-x,p.y-p.z*.4-y)-p.r;if(d<11&&d<bd){bd=d;b=p}}
 if(b){b.on=true;if(down)buzz(8);b.fx=x-b.x;b.fy=y-b.y;return}
 if(stock>0&&phase!=='done'&&pt>.3||stock>0&&phase==='play'){const d=hypot(x-X0,y-Y0)/FR;if(d<(wide?.95:.82)&&(wide||d>.24)&&!taken(x,y)&&(down||hypot(x-inX,y-inY)>26*U)){inX=x;inY=y;stock--;hollow(x,y,F.hole?.36:.2);if(!wide||!A.shell){const r=11*U,g=dcx.createRadialGradient(x,y,0,x,y,r*1.5);g.addColorStop(0,`rgba(60,0,16,${A.shell?.3:.75})`);g.addColorStop(1,'rgba(60,0,16,0)');dcx.fillStyle=g;dcx.fillRect(x-r*1.5,y-r*1.5,r*3,r*3)}const lk=F.loose||'aril';burst({k:lk,K:{...KIND[lk],s:KIND[lk].s*.62,husk:0,inside:1},x,y,r:KIND[lk].r*V,a:R(TAU),s:pick(A.k[lk])});return}}
 if(phase!=='whole'&&(down||R()<.12)&&!P.some(p=>p.on&&hypot(p.x-x,p.y-y)<p.r+14)&&J.at(cl(x,2,W-2),cl(y,2,Hh-2))){for(let i=0;i<(down?6:2);i++)spray(x,y,R(TAU),R(40,150),R(1.2,3));J.splat(x,y,7*U,5,2);if(down)fx.push({x,y,r:17*U,t:0,d:.16,n:8,s:R(9)});play('dab',x,down?1:.5)}}
function inFruit(x,y){x=(x-X0)/FR;y=(y-Y0)/FR;return A?.D?A.D(x,y)>-.08:hypot(x,y)<1.08}
const TOUCH={ // what a finger does to each new object while it is whole: down, move (from a to b), hold, up
 blow:{down(q){dmg+=.1},hold(q,dt){dmg+=dt*.46;q.dep=min(q.dep,.35)},up(q){play('pfft',q.x,.8);dmg=max(0,dmg-.05)},snd:()=>'squeak'},
 knock:{down(q){dmg+=F.push;swing+=7;shake=calm?0:3+2*dmg;fx.push({x:q.x,y:q.y,r:30*U,t:0,d:.16,n:7,s:R(9)});if(dmg>.4)for(let i=0;i<7;i++)spray(q.x,q.y,R(TAU),R(60,220),R(1.2,3))},hold(){},snd:()=>F.creak},
 smash:{down(q){if(smash)return;dmg=.99;smash=.15;shake=calm?0:9;fx.push({x:q.x,y:q.y,r:80*U,t:0,d:.24,n:13,s:R(9)});buzz([40,20,30],1)},hold(){},snd:()=>'snap'},
 rub:{down(q){rubAt(q.x,q.y)},move(q,x,y,d){const n=max(1,Math.ceil(d/(9*U)));for(let i=1;i<=n;i++)rubAt(mix(q.x,x,i/n),mix(q.y,y,i/n));if((q.w=(q.w||0)+d)>46*U){q.w=0;play('scrape',x,.8);buzz(7)}},hold(){},snd:()=>'scrape'},
 pull:{down(q){tug={x:q.x,y:q.y,q,l:0};dmg+=.07},move(q){if(!tug||tug.q!==q)return;const l=hypot(q.x-tug.x,q.y-tug.y);if(abs(l-tug.l)>26*U){tug.l=l;play('stretch',q.x,.8,.8+l/FR*.5);buzz(8)}if(l>FR*1.02)dmg=1},hold(){},up(q){if(!tug||tug.q!==q)return;const l=hypot(q.x-tug.x,q.y-tug.y)/FR;swing+=16*min(1,l)*(tug.x<X0?1:-1)+4;dmg+=l*.3;if(l>.12)play('boing',q.x,1);tug=null},snd:()=>'boing'},
 squeeze:{down(q){squ=cl((q.x-X0)/FR,-.7,.7)},move(q){squ=cl((q.x-X0)/FR,-.7,.7)},hold(q,dt){sqv+=(1-sq)*26*dt;dmg+=dt*.42;if((q.f=(q.f||0)+dt)>.05){q.f=0;const u=R()<.5?-1:1;spray(X0+u*FR*R(.5,.95),Y0+R(-.3,.3)*FR,u>0?R(-.7,.7):PI+R(-.7,.7),R(60,240),R(1.6,4.4))}},snd:()=>'suds'},
 cut:{down(q){q.a=[q.x,q.y]},move(q,x,y){const u=(x-X0)/FR;knife.push([x,y,clock]);if(abs(y-q.a[1])>FR*.62&&abs((y+q.a[1])/2-Y0)<FR*.5){slice((q.a[0]+x)/2);q.a=[x,y];q.did=1}},hold(){},up(q){if(!q.did&&abs(q.y-Y0)<FR*.5&&q.x<X0+cutX*FR)slice(q.x)},snd:()=>0}};
function rubAt(x,y){const k=N0/2/1.06/FR,c=A.cover.getContext('2d'),X=N0/2+(x-X0)*k,Y=N0/2+(y-Y0)*k,r=FR*.2*k*R(.9,1.1);c.globalCompositeOperation='destination-out';for(let i=0;i<3;i++){const a=R(TAU),e=r*(i?R(.4,.6):1),X1=X+(i?cos(a)*r*.7:0),Y1=Y+(i?sin(a)*r*.7:0),g=c.createRadialGradient(X1,Y1,e*.72,X1,Y1,e);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(X1-e,Y1-e,e*2,e*2)}
 for(let j=0;j<900;j++){if(A.wax[j])continue;const u=(j%30-14.5)/15,v=((j/30|0)-14.5)/15;if(hypot(u,v)<.8&&hypot(X0+u*FR-x,Y0+v*FR-y)<FR*.2){A.wax[j]=1;rubbed++;if(R()<.35&&drops.length<260)drops.push({x:x+R(-9,9)*U,y:y+R(-9,9)*U,z:6,vx:R(-150,150)*U,vy:R(-150,150)*U,vz:R(120,300)*U,r:R(2.4,6)*U,k:2,a:R(TAU),c:pick(['#f6d487','#ffe6a8','#e0ac50'])})}}
 dmg=max(dmg,rubbed/A.waxed/.8)}
function slice(x){let u=cl((x-X0)/FR,-.9,cutX-.1);if(cutX-u<.1)return;if(u<-.74)u=-.96;const w=cutX-u,n=max(1,round(w/.24)),y=Y0;play('slice',x,1);buzz([16,14,10],1);shake=calm?0:1.6;
 for(let i=0;i<n;i++){const X=X0+(cutX-w*(i+.5)/n)*FR,p=add('slice',X,y,cl(X+(i+1)*FR*.16+R(.1,.4)*FR,LX+40,W-RX-40),Y0+(R()<.5?-1:1)*R(.75,1.35)*FR*(Hh>W?1:.72),R(.36,.5),R(-.3,.3));p.a=0;p.va=R(-3,3)}
 cutX=u;dmg=cl((.97-cutX)/1.9,0,.98);setHint(-1);if(cutX<=-.9)dmg=1;else idle=0}
function gesture(c){ // a ghost fingertip shows the touch, for those who do not read
 if(!F.touch||calm||idle<1.6||phase!=='whole'||ptr.size)return;const t=(idle-1.6)%2.6;if(t>1.9)return;const u=t/1.9,m=ss(.12,.8,u),al=ss(0,.12,u)*ss(1,.86,u),B={knock:[.3,.1,0,0],smash:[0,0,0,0],rub:[-.5+m,.28*sin(m*14),0,0],pull:[.25+m*.75,.1-m*.35,0,0],squeeze:[0,0,0,0],cut:[min(.5,cutX-.24),-.75+m*1.5,0,0],blow:[0,.1,0,0]}[F.touch];
 let k=1;if(F.touch==='knock')k=1-.3*abs(sin(u*PI*3));if(F.touch==='smash')k=1.7-.9*ss(.35,.5,u);if(F.touch==='squeeze'||F.touch==='blow')k=1.25-.45*ss(.15,.35,u);const x=X0+B[0]*FR,y=Y0+B[1]*FR,r=19*V*k;c.save();c.globalAlpha=.8*al;c.fillStyle='rgba(255,255,255,.5)';c.strokeStyle=rgb(F.ink,.55);c.lineWidth=2.4*U;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.stroke();if(F.touch==='squeeze'||F.touch==='blow'){c.lineWidth=4*U;c.strokeStyle=rgb(F.ink,.8);c.beginPath();c.arc(x,y,r+7*U,-PI/2,-PI/2+TAU*ss(.2,.85,u));c.stroke()}c.restore()}
function pushFruit(q){if(F.touch){const t=TOUCH[F.touch];q.push=1;q.dep=0;setHint(-1);idle=0;const n=t.snd(q);if(n)play(n,q.x,1,1+min(1,dmg)*.25);buzz(12+10*min(1,dmg),1);t.down(q);if(dmg>=1)openUp();return}swing+=(q.x<X0?-1:1)*5;q.push=1;q.dep=0;dmg+=F.push;play(F.creak||'creak',q.x,1,1+dmg*.3);buzz(12+12*min(1,dmg),1);setHint(-1);if(dmg>.45)for(let i=0;i<5;i++)spray(q.x,q.y,R(TAU),R(60,200),R(1.2,2.8));if(dmg>=1)openUp()}
function setHint(i){const t=i<0?'':say(F).hint[i];hintEl.style.opacity=t?1:0;if(t)hintEl.textContent=t}

/* ---------- input ---------- */
const xy=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/(r.width||W),(e.clientY-r.top)*Hh/(r.height||Hh)]};
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(e.button>0)return;try{cv.focus({preventScroll:true})}catch(_){}unlock();try{cv.setPointerCapture(e.pointerId)}catch(_){}const[x,y]=xy(e),q={x,y,dep:0};ptr.set(e.pointerId,q);if(phase==='whole'&&F.touch==='cut'){const p=P.find(p=>!p.on&&hypot(p.x-x,p.y-y)<p.r);if(p)touchAt(x,y,true);else pushFruit(q)}else if(phase==='whole'&&inFruit(x,y))pushFruit(q);else touchAt(x,y,true)});
cv.addEventListener('pointermove',e=>{const q=ptr.get(e.pointerId);if(!q)return;const[x,y]=xy(e),d=hypot(x-q.x,y-q.y),n=max(1,Math.ceil(d/10));if(phase!=='whole')for(let i=1;i<=n;i++)touchAt(mix(q.x,x,i/n),mix(q.y,y,i/n),false);else if(q.push&&F.touch){idle=0;const t=TOUCH[F.touch];if(F.touch==='pull'){q.x=x;q.y=y}t.move?.(q,x,y,d);if(dmg>=1&&phase==='whole')openUp()}else if(q.push)dmg+=d*.0006;else if(F.touch==='cut'&&P.length)for(let i=1;i<=n;i++)touchAt(mix(q.x,x,i/n),mix(q.y,y,i/n),false);q.x=x;q.y=y});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>{unlock();const q=ptr.get(e.pointerId);if(q&&q.push&&phase==='whole'&&F.touch){TOUCH[F.touch].up?.(q);if(dmg>=1)openUp()}ptr.delete(e.pointerId);if(t==='pointerup')firstFull()});
for(const t of['touchstart','touchmove','touchend','gesturestart','contextmenu'])cv.addEventListener(t,e=>{e.preventDefault();if(t==='touchend')unlock()},{passive:false});
addEventListener('blur',()=>ptr.clear());
cv.addEventListener('keydown',e=>{if(e.key!==' '&&e.key!=='Enter'||e.repeat)return;e.preventDefault();unlock();if(phase==='whole'){const q={x:X0+R(-30,30),y:Y0+R(-30,30),dep:0};ptr.set('k',q);pushFruit(q);firstFull();if(phase==='whole'){if(F.touch==='rub'){for(let i=0;i<9;i++)rubAt(X0+R(-.75,.75)*FR,Y0+R(-.75,.75)*FR);if(dmg>=1)openUp()}if(F.touch==='cut'){slice(X0+(cutX-.24)*FR);if(dmg>=1)openUp()}if(F.touch==='squeeze'){sqv+=9;dmg+=.18}if(F.touch==='blow')dmg+=.12;if(F.touch==='pull'){swing+=12;dmg+=.16;tug=null}}setTimeout(()=>ptr.delete('k'),140)}else{const p=P.find(p=>!p.on&&!p.dead);if(p)touchAt(p.x,p.y,true)}});
let mode=0;const MODES=canBuzz?['all','buzz','none']:['all','none'],showMode=()=>{const m=MODES[mode];muted=m!=='all';buzzOn=canBuzz&&m!=='none';if(bus)bus.gain.value=muted?0:.9;snd.setAttribute('data-mode',m);snd.setAttribute('aria-label',canBuzz?UI[m]:muted?UI.on:UI.off)};
snd.onclick=()=>{mode=(mode+1)%MODES.length;showMode();unlock();if(MODES[mode]==='buzz')buzz(20,1)};showMode();
const dots=[];SETS.forEach((f,i)=>{const b=document.createElement('button');b.setAttribute('aria-label',say(f).name);b.title=say(f).name;const d=document.createElement('i');d.style.background=f.dot;b.appendChild(d);b.onclick=()=>{unlock();if(phase!=='load'&&phase!=='drop'&&phase!=='wait'&&i!==fi)go(i)};nav.appendChild(b)});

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
 if(phase==='whole'){for(const q of ptr.values())if(q.push){q.dep=min(1,q.dep+dt*7);if(F.touch){TOUCH[F.touch].hold(q,dt);if(F.touch!=='squeeze'&&F.touch!=='blow')continue}else dmg+=dt*.42;q.c=(q.c||0)+dt;if(q.c>.3){q.c=0;play(F.creak||'creak',q.x,.8,1+dmg*.3);buzz(9+10*min(1,dmg))}}if(smash&&(smash-=dt)<=0)dmg=1;if(F.touch==='blow'&&![...ptr.values()].some(q=>q.push))dmg=max(0,dmg-dt*.035);if(dmg>=1)openUp()}
 if(phase==='open'){for(const q of queue)if((q.delay-=dt)<=-.1){q.go=1;if(q.at){const p=add(q.k,...q.at,...q.at,.2,0);Object.assign(p,{x:q.at[0],y:q.at[1],r:q.at[2],z:0,vx:0,vy:0,vz:70*U,a:0,va:0,born:clock-.1});if(R()<.12)play('crinkle',p.x,.3,1.2);continue}const c=cos(q.a),s=sin(q.a);if(wide&&q.k===F.loose)hollow(X0+c*q.d0*FR,Y0+s*q.d0*FR,F.hole*.5);add(q.k,X0+c*q.d0*FR,Y0+s*q.d0*FR,X0+c*q.d*wideX(),Y0+s*q.d*(Hh>W?1.12:.95),q.T,q.ang)}queue=queue.filter(q=>!q.go);if(pt>.75&&!queue.length)phase='play'}
 if(phase==='play'&&A.burst&&!wide&&P.length<12){wide=.001;holes=[];play(F.open,X0,.95,1.15);chips(3,420);buzz([26,24,16],1);shake=calm?0:6;feed=.12;fx.push({x:X0,y:Y0,r:FR*1.2,t:0,d:A.splashes?.5:.28,n:13,s:R(9)});
  for(let i=0;i<7;i++){const a=(i+R())/7*TAU;J.splat(X0+cos(a)*FR*1.12,Y0+sin(a)*FR*1.12,FR*R(.12,.24),7,1.9,.25)}for(let i=0;i<30;i++){const a=R(TAU);spray(X0+cos(a)*FR*.6,Y0+sin(a)*FR*.6,a,R(120,400),R(2,5.5))}}
 if(wide>=1&&!stock&&left>0&&pt>.3)left=max(0,left-dt/(A.burst?.9:.45));
 if(wide&&wide<1)wide=min(1,wide+dt/.28);
 if(phase==='play'&&stock>0&&P.length<(F.few||16)&&wide>0&&(feed-=dt)<0){feed=.09;stock--;let a=R(TAU),d=sqrt(R(.01,.72));for(let i=0;i<14&&taken(X0+cos(a)*d*FR,Y0+sin(a)*d*FR);i++){a=R(TAU);d=sqrt(R(.01,.72))}hollow(X0+cos(a)*d*FR,Y0+sin(a)*d*FR,F.hole||.3);const e=R(1.15,1.95);add(F.loose||'aril',X0+cos(a)*d*FR,Y0+sin(a)*d*FR,X0+cos(a)*e*FR*wideX(),Y0+sin(a)*e*FR*(Hh>W?1.1:.95),R(.4,.6));if(R()<.4)play('dab',X0,.35,1.3)}
 if(phase==='play'&&!P.length&&!stock){phase='done';pt=0}
 if(phase==='done'&&pt>1.5&&!ptr.size)go((fi+1)%SETS.length);if(phase==='done'&&pt>4)go((fi+1)%SETS.length);
 const g=1500*U;
 if(F.touch==='squeeze'){sqv+=(-sq*60-sqv*9)*dt;sq+=sqv*dt}
 while(knife.length&&clock-knife[0][2]>.16)knife.shift();
 if(F.wobble||F.touch==='knock'){swing+=(-sway*190-swing*3.4)*dt;sway+=swing*dt}
 for(const p of P){if(p.on){p.p+=dt/p.K.t;if(p.K.ooze&&!p.sq){p.sq=1;play('dab',p.x,.9,.7)}if(p.K.swell&&!p.sq){p.sq=1;play('squeak',p.x,.9,1.25)}if(p.p>=1)burst(p)}
  if(p.z>0||p.vz>0){p.vz-=g*dt;p.z+=p.vz*dt;p.a+=p.va*dt;if(p.z<=0){p.z=0;if(p.vz<-160*U){p.vz*=-.28;p.vx*=.45;p.vy*=.45;p.va*=.4;if(R()<.3)play('dab',p.x,.22,1.2)}else p.vz=0}}else{const k=exp(-dt*(p.K.air?.7:9));p.vx*=k;p.vy*=k;p.va*=k}
  if(p.K.air){p.z=0;p.vz=0;p.vx+=sin(clock*1.3+p.wob*3)*26*U*dt;p.vy+=(-15*U-p.vy)*dt*.9;p.a=0;if(p.y<TOP+64+p.r)p.vy=abs(p.vy)*.4+9*U}
  if(F.still)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;const m=p.r*.8;if(p.x<LX+m){p.x=LX+m;p.vx=abs(p.vx)*.3}if(p.x>W-RX-m){p.x=W-RX-m;p.vx=-abs(p.vx)*.3}if(p.y<TOP+58+m){p.y=TOP+58+m;p.vy=abs(p.vy)*.3}if(p.y>Hh-m-8){p.y=Hh-m-8;p.vy=-abs(p.vy)*.3}}
 P=P.filter(p=>!p.dead);
 if(!F.still)for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];if(a.z>12||b.z>12||a.K.air||b.K.air)continue;const dx=b.x-a.x,dy=b.y-a.y,m=(a.r+b.r)*.86,d2=dx*dx+dy*dy;if(d2<m*m){const d=sqrt(d2)||1,o=(m-d)*.16,ux=dx/d,uy=dy/d;a.x-=ux*o;a.y-=uy*o;b.x+=ux*o;b.y+=uy*o}}
 for(const d of drops){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vz-=(d.k===1?g*.4:g)*dt;d.z+=d.vz*dt;if(d.k===3){d.a+=d.va*dt;d.x=cl(d.x,d.r*.6,W-d.r*.6);d.y=cl(d.y,64+d.r*.6,Hh-d.r)}if(d.k===1){d.l-=dt;d.vx*=.95;d.vy*=.95;if(d.l<0)d.x=-1e4;d.z=max(1,d.z)}
  if(d.z<=0){if(d.k===3){chip(d,dcx);play('dab',d.x,.4,.8)}else if(d.k===2)crumb(d);else if(A.beads&&d.r>2.1*U&&!J.at(cl(d.x,2,W-2),cl(d.y,2,Hh-2))){const q=d.r*R(2.2,3.4);dcx.save();dcx.translate(d.x,d.y);dcx.rotate(R(-.7,.7));dcx.drawImage(pick(A.beads),-q,-q,q*2,q*2);dcx.restore()}else{const v=hypot(d.vx,d.vy)||1;J.stamp(d.x,d.y,d.r*1.15,.12);J.stamp(d.x+d.vx/v*d.r*1.1,d.y+d.vy/v*d.r*1.1,d.r*.7,.05);if(R()<.1)play('drip',d.x,R(.4,1))}d.x=-1e4}}
 drops=drops.filter(d=>d.x>-60&&d.x<W+60&&d.y>-60&&d.y<Hh+60);
 for(const f of fx)f.t+=dt/f.d;fx=fx.filter(f=>f.t<1)}
function crumb(d,c=dcx){c.save();c.translate(d.x,d.y-(c===dcx?0:d.z*.5));c.rotate(d.a);const r=d.r;if(c===dcx){c.fillStyle='rgba(90,60,10,.28)';c.fillRect(-r*.8+1.5,-r*.6+2,r*1.7,r*1.3)}c.fillStyle=d.c||(d.red?'#c9202a':'#fff3c8');c.beginPath();c.moveTo(-r,-.4*r);c.lineTo(.2*r,-.8*r);c.lineTo(r,.1*r);c.lineTo(.1*r,.8*r);c.closePath();c.fill();c.restore()}

/* ---------- draw ---------- */
// the soap gives where it is squeezed: drawn as upright strips, thin at the finger and fat at both ends
function drawSoft(c,n){const N=44,w=A.skin.width/N,sx=1+.1*sq;for(let i=0;i<N;i++){const u=((i+.5)/N*2-1)*1.06,g=exp(-pow((u-squ)/.34,2)),k=1-.5*sq*g+.2*sq*(1-g),h=n*k,x=X0+((i/N)*2-1)*n*sx;c.drawImage(A.skin,i*w,0,w,A.skin.height,x,Y0-h,n*2*sx/N+.7,h*2)}
 if(sq>.05){c.save();c.globalAlpha=.3*min(1,sq);const r=FR*.34;c.beginPath();c.ellipse(X0+squ*FR,Y0,r*.9,FR*.3*(1-.4*sq),0,0,TAU);c.clip();c.drawImage(A.dent,X0+squ*FR-r,Y0-r,r*2,r*2);c.restore()}}
function drawCut(c,n){const N=A.skin.width,x1=X0+cutX*FR,w=cl((x1-(X0-n))/(n*2));if(w<=0)return;c.drawImage(A.skin,0,0,N*w,A.skin.height,X0-n,Y0-n,n*2*w,n*2);if(cutX<.95){const h=FR*.435,g=c.createLinearGradient(x1-FR*.07,0,x1,0);g.addColorStop(0,'rgba(255,250,214,0)');g.addColorStop(.55,'rgba(255,250,214,.85)');g.addColorStop(1,'rgba(214,166,60,.75)');c.fillStyle=g;c.fillRect(x1-FR*.07,Y0-h,FR*.07,h*2)}}
function drawKnife(c){if(knife.length<2)return;c.save();c.lineCap='round';for(let i=1;i<knife.length;i++){const a=knife[i-1],b=knife[i];c.strokeStyle=`rgba(255,255,255,${.75*i/knife.length})`;c.lineWidth=5*U*i/knife.length;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}c.restore()}
function drawBody(c,scale,lift){if(F.touch==='blow'&&!lift)scale*=.84+.24*dmg+(calm?0:.006*dmg*dmg*sin(clock*70));const n=FR*1.06*scale,s=FR*2.5*scale;
 if(A.D&&(F.name==='Butter'||F.name==='Soap')){const w=F.name==='Butter'?cl((cutX+.97)/1.94):1+.1*sq;c.globalAlpha=.8*(1-lift*.5);if(w>.03)c.drawImage(A.shadow,X0-FR*1.2*scale+(10+lift*70)*U,Y0-FR*.72*scale+(16+lift*95)*U,FR*2.4*scale*w,FR*1.44*scale);c.globalAlpha=1;
  if(phase==='whole'){if(F.name==='Butter')drawCut(c,n);else drawSoft(c,n)}else{const b=reveal?exp(-reveal*5)*cos(reveal*16)*.07:0;c.drawImage(A.skin,X0-n*(1+b),Y0-n*(1-b),n*2*(1+b),n*2*(1-b))}return}
 if(tug){const dx=tug.q.x-tug.x,dy=tug.q.y-tug.y,l=min(1.1,hypot(dx,dy)/FR),a=atan2(dy,dx);c.save();c.translate(X0,Y0);c.rotate(a);c.translate(l*FR*.3,0);c.scale(1+l*.5,1-l*.26);c.rotate(-a);c.translate(-X0,-Y0);tugged=1;const t=tug;tug=null;drawBody(c,scale,lift);tug=t;tugged=0;c.restore();return}
 c.globalAlpha=.85*(1-lift*.5);c.drawImage(A.shadow,X0-s/2+(14+lift*70)*U,Y0-s/2+(20+lift*95)*U+(A.D?FR*.1:0),s*(A.D?.84:1),s);c.globalAlpha=1;
 let sx=1,sy=1,ox=0,oy=0;const ps=[...ptr.values()].filter(q=>q.push&&q.dep);for(const q of ps){if(tugged||F.touch==='rub')continue;const e=q.dep*(F.wobble?.075:.03);sx+=e;sy+=e*.6;ox-=(q.x-X0)*.03*q.dep;oy-=(q.y-Y0)*.03*q.dep}
 if(phase==='drop'&&reveal){const b=exp(-reveal*5)*cos(reveal*16)*.07;sx+=b;sy-=b}
 if(phase==='whole'&&idle>3.5&&!calm){const b=sin(clock*3.2)*.008;sx+=b;sy+=b}
 if((F.wobble||F.touch==='knock')&&!calm){const b=sway*(F.wobble?.55:.16);sx+=b;sy-=b}
 const sk=A.cracked&&phase==='whole'&&dmg>.1?splitting():null;
 const im=(k=1,px=X0,py=Y0)=>{const w=n*sx*k,h=n*sy*k,x=px+(X0+ox-px)*k-w,y=py+(Y0+oy-py)*k-h;if(F.touch==='rub'&&phase==='whole'){c.drawImage(A.open,x,y,w*2,h*2);c.drawImage(A.cover,x,y,w*2,h*2);return}c.drawImage(A.skin,x,y,w*2,h*2);if(sk)c.drawImage(sk,x,y,w*2,h*2)};
 im();if(tugged||F.touch==='rub')return;for(const q of ps){const r=46*U*(1+.25*dmg),d=q.dep*(.75+.25*dmg);for(let i=1;i<=9;i++){c.save();c.beginPath();c.arc(q.x,q.y,r*(1-i/10),0,TAU);c.clip();im(1-.2*d*pow(i/9,1.3),q.x,q.y);c.restore()}}
 if(dmg>.2&&!A.cracked&&!F.plain)cracks(c,cl((dmg-.2)/.8),ox,oy);
 for(const q of ps){const r=58*U*(1+.25*dmg);c.globalAlpha=q.dep*(F.still?.38:.95);c.save();c.beginPath();if(!A.D){c.arc(X0+ox,Y0+oy,FR*1.0*sx,0,TAU);c.clip()}c.drawImage(A.dent,q.x-r,q.y-r,r*2,r*2);c.restore();c.globalAlpha=1}}
let tugged=0;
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
  if(F.touch==='rub'){put(A.shell,1);put(A.full,1);if(T<.4)put(A.cover,1-T/.4);return}if(T<.5&&A.cracked)put(A.cracked,1);if(!A.burst){if(T<.5){put(A.cracked||A.skin,1);if(!A.cracked){c.globalAlpha=1-ss(.1,.4,T);cracks(c,1,0,0);c.globalAlpha=1}}else if(A.shell)put(A.shell,1);put(A.shell?A.full:A.open,ss(0,.45,T)*(A.shell?left:1));return}
  if(wide<1)put(A.open,ss(0,F.quick||.45,T));if(wide>0&&A.burst){const f=ss(0,.6,wide);if(A.shell){if(wide>=.6)put(A.shell,1);if(left>0)put(A.full,f*left)}else put(A.burst,f)}return}
 
 if(F.touch==='cut'||F.touch==='blow')return;if(F.plain){const k=1+e*(F.back?.9:.32),n=FR*1.06*k;if(F.back)F.back(c,cl(e*1.02));if(T<1){c.globalAlpha=pow(1-T,F.back?1.6:.8);c.drawImage(A.skin,X0-n,Y0-n,n*2,n*2);c.globalAlpha=1}return}
 if(A.bowl){const n=FR*1.06*(F.vanish?mix(.55,1.12,e):1);if(!F.vanish)c.drawImage(A.shadow,X0-FR*1.25+14*U,Y0-FR*1.25+20*U,FR*2.5,FR*2.5);c.drawImage(A.bowl,X0-n,Y0-n,n*2,n*2)}
 if(F.vanish&&T>=1)return;const n=FR*1.06;
 for(const s of shards){const k=mix(1,F.flip,e),im=k>0?s.out:s.inn;if(!im)continue;const ca=cos(s.m),sa=sin(s.m),pv=FR*(F.rays===2?.62:.9),mv=FR*(F.vanish?.9:.06)*e,lift=sin(e*PI)*.12;
  const put=(img,dx,dy)=>{c.save();c.translate(X0+ca*(pv+mv)+dx,Y0+sa*(pv+mv)+dy);c.rotate(s.m);c.scale(k*(1+lift),1+lift);c.rotate(-s.m);c.translate(-ca*pv,-sa*pv);c.drawImage(img,-n,-n,n*2,n*2);c.restore()};
  if(F.vanish)c.globalAlpha=1-e;put(s.sh,(6+lift*160)*U,(9+lift*200)*U);put(im,0,0);c.globalAlpha=1}}
function scene(c){c.drawImage(ground,0,0,W,Hh);if(phase==='drop'||phase==='whole'){if(phase==='whole')drawJuice(c);return}
 drawShells(c);drawJuice(c);drawPieces(c)}
function drawPieces(c){
 if(!F.still)for(const p of P){if(p.K.air)continue;const s=p.r*(2.3+p.z*.003)*(1+p.p*.15),o=p.r*.16+p.z*.32;c.globalAlpha=cl(.8-p.z*.006,.16,1);c.drawImage(A.shadow,p.x-s/2+o*.8,p.y-s/2+o+p.r*.1,s,s)}c.globalAlpha=1;
 const o=P.slice().sort((a,b)=>a.z-b.z);for(const p of o){const n=p.s.length;let a=((p.a%TAU)+TAU)%TAU/TAU*n;const i=floor(a+.5)%n,rest=(a-floor(a+.5))*TAU/n,q=min(1,p.p),e=1-(1-q)*(1-q);let z=1+p.z*.0022,sx=z*(1+.2*e),sy=z*(1+.2*e);if(p.K.swell&&p.on){const j=calm?0:.05*sin(clock*60)*q;sx=1+.62*q+j;sy=1+.62*q-j}
   if(p.K.soft&&!calm){const v=min(.16,hypot(p.vx,p.vy)*.0008+abs(p.vz)*.0004)+.1*exp(-(clock-p.born)*2.2),w=sin(clock*24+p.wob)*v;sx*=1+w;sy*=1-w}
   if(p.K.ooze){const w=sin(clock*9+p.wob)*min(.05,hypot(p.vx,p.vy)*.0006+.006);sx*=1+w+.2*e;sy*=1-w+.12*e}
   if(idle>4&&P.length<9&&!calm&&!F.still){const w=sin(clock*7+p.wob)*.05;sx*=1+w;sy*=1+w}
   const w=p.r*1.15*(p.m||1),dw=p.r*.72;c.save();c.translate(p.x,p.y-p.z*.45);c.rotate(rest);c.scale(sx,sy);c.drawImage(p.s[i],-w,-w,w*2,w*2);if(q>0&&!F.still){c.rotate(-rest);c.globalAlpha=.8*e;c.drawImage(A.press,-dw+cl(p.fx*.3,-dw*.3,dw*.3),-dw+cl(p.fy*.3,-dw*.3,dw*.3),dw*2,dw*2)}c.restore()}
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
 scene(c);if(phase==='whole'){drawBody(c,1,0);if(P.length)drawPieces(c);drawKnife(c);gesture(c)}drawFx(c)}

let last=0,acc=0;
function frame(t){requestAnimationFrame(frame);fetchNext();const dt=min(.05,(t-last)/1000||.016);last=t;size();
 if(phase==='load'){clock+=dt;work(26);if(built[0]){let s=window.claude?.hot?.data?.i|0;if(s)need(s);if(built[s]){setup(s);phase='drop';pt=0;reveal=0}}draw();return}
 work(P.length>30?3:5);acc+=dt;let n=0;while(acc>=1/60&&n<3){update(1/60);if(phase!=='wait'&&phase!=='load')J.step(1/60);acc-=1/60;n++}if(n===3)acc=0;if(!J.odd||n>1)J.paint();draw()}
size();need(0);
document.fonts?.load('80px Shrikhand').then(()=>{if(phase!=='load')drawGround()}).catch(()=>{});
window.claude?.hot?.snapshot?.(()=>({i:fi}));
window.__g={SETS,TOUCH,get s(){return{phase,fi,P,dmg,stock,X0,Y0,FR,drops:drops.length,W,Hh}},SND,built,REC};
requestAnimationFrame(frame);
}
