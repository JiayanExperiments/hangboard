// Hand-drawn Labrador that can be posed. Units: ground is y=0, about 700 wide, facing left.
window.Puppy=(()=>{
const LN='#40302a',CR='#fffaf0',C={b:'#f8e2ad',s:'#eccf90',f:'#dfc080',e:'#e6c47f',es:'#e6c47f'};
const bp=p=>p.map(([x,y])=>[(x-385)*.86-215,(y-900)*.88]),hp=p=>p.map(([a,b])=>[a-430,b-15]);
const P={tail:bp([[846,470],[905,455],[960,408],[990,340],[1002,290],[1022,280],[1034,310],[1026,380],[990,456],[930,512],[868,540]]),
 rf:bp([[738,600],[800,590],[826,680],[812,760],[818,850],[814,884],[762,893],[720,884],[722,858],[748,838],[744,760],[724,680]]),
 ff:bp([[466,600],[546,600],[552,720],[544,850],[542,884],[494,894],[446,886],[446,858],[470,840],[468,720]]),
 torso:bp([[330,560],[352,470],[430,410],[540,408],[660,424],[770,420],[850,440],[896,500],[900,580],[862,650],[770,672],[660,690],[540,706],[420,712],[350,660]]),
 thigh:bp([[742,500],[820,468],[888,500],[908,580],[896,660],[886,720],[898,790],[894,850],[890,884],[832,895],[776,886],[776,856],[816,832],[814,770],[784,710],[746,640],[728,570]]),
 leg:bp([[336,560],[434,560],[452,660],[440,760],[438,850],[434,884],[376,895],[316,886],[316,856],[346,836],[346,750],[328,650]]),
 neck:bp([[300,430],[420,380],[520,420],[500,520],[452,610],[384,640],[332,600],[304,520]]),
 earL:hp([[604,74],[562,84],[522,106],[482,134],[460,166],[461,200],[478,234],[500,264],[520,297],[540,280],[556,246],[570,200],[590,140],[612,100]]),
 earR:hp([[758,62],[800,64],[846,90],[874,126],[882,166],[874,206],[856,240],[846,276],[832,256],[818,222],[806,176],[784,120]]),
 face:hp([[578,84],[622,60],[688,48],[748,50],[788,74],[803,120],[806,170],[803,215],[797,258],[797,300],[794,334],[772,362],[732,373],[686,368],[646,354],[614,322],[588,280],[568,232],[560,184],[562,128]])};
const TF={face:[[1.6,2.8]]},DR={tail:-1,neck:-1,torso:-1};
const ST=9,rot=(x,y,a,cx,cy)=>{const c=Math.cos(a),s=Math.sin(a);return[cx+(x-cx)*c-(y-cy)*s,cy+(x-cx)*s+(y-cy)*c]},cl=x=>Math.min(1,Math.max(0,x)),sm=x=>(x=cl(x),x*x*(3-2*x)),rad=Math.PI/180;
let boil=0;
function path(p,rs,o={}){const n=p.length,g=i=>p[(i+n)%n],s=[],K=o.h||22;let ar=0;const [f,t]=o.part||[0,n];
 for(let i=0;i<n;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let j=0;j<ST;j++){const t=j/ST,u=1-t,q=[0,1].map(k=>u*u*u*b[k]+3*u*u*t*(b[k]+(c[k]-a[k])/6)+3*u*t*t*(c[k]-(d[k]-b[k])/6)+t*t*t*c[k]),w=(o.w??2.6),z=i+t;q[0]+=w*Math.sin(z*2.1+boil*2.4+p[0][0]);q[1]+=w*Math.sin(z*2.7+boil*3.1+p[0][1]);q.push(z);s.push(q)}}
 s.forEach((a,i)=>{const b=s[(i+1)%s.length];ar+=a[0]*b[1]-b[0]*a[1]});const sg=ar>0?1:-1,ln=o.dir||1,q=new Path2D(),pts=s.filter(a=>a[2]>=f&&a[2]<=t);let L=pts[0],ac=0,k=0,goal=26,r=1;q.moveTo(L[0],L[1]);
 for(let i=1;i<pts.length;i++){const a=pts[i],b=pts[i-1],inr=rs&&rs.some(r=>a[2]>=r[0]&&a[2]<=r[1]);if(!inr){q.lineTo(a[0],a[1]);L=a;ac=0;continue}ac+=Math.hypot(a[0]-b[0],a[1]-b[1]);if(ac<goal&&i<pts.length-1)continue;k++;const v=Math.sin(k*12.9+n*7)*.5+.5;goal=20+v*18;if(k%3===2){q.lineTo(a[0],a[1]);L=a;ac=0;continue}
  const D=ac||1,tx=(a[0]-L[0])/D,ty=(a[1]-L[1])/D,nx=ty*sg,ny=-tx*sg,h=K*(.7+v*.6),B=ln>0?a:L,X=B[0]+nx*h+tx*ln*h*.55,Y=B[1]+ny*h+ty*ln*h*.55,mx=(a[0]+L[0])/2+nx*h*.55,my=(a[1]+L[1])/2+ny*h*.55;
  if(ln>0){q.quadraticCurveTo(mx,my,X,Y);q.quadraticCurveTo(a[0]+nx*h*.35,a[1]+ny*h*.35,a[0],a[1])}else{q.quadraticCurveTo(L[0]+nx*h*.35,L[1]+ny*h*.35,X,Y);q.quadraticCurveTo(mx,my,a[0],a[1])}L=a;ac=0}
 if(!o.part)q.closePath();return q}
const HIP=[159,-299],NK=[-190,-372];
// Turns a pose into points. o: bx by ang (body), hx hy roll yaw (head), tail, earA earB, feet {rf,ff,rn,fn:[dx,dy]}
function solve(o){
 const B=(x,y)=>{const q=rot(x,y,o.ang*rad,...HIP);return[q[0]+o.bx,q[1]+o.by]},D=B(...NK),hd=[D[0]-NK[0]+o.hx,D[1]-NK[1]+o.hy],low=cl(-o.ang/12),limb=(p,t,b,ft)=>p.map(([x,y])=>{const v=sm((y-t)/(b-t)),a=B(x,y),c=[x+ft[0],y+ft[1]];return[a[0]+(c[0]-a[0])*v,a[1]+(c[1]-a[1])*v]});
 const M=new DOMMatrix().translate(NK[0]+hd[0],NK[1]+hd[1]).rotate(o.roll).translate(-NK[0],-NK[1]).translate(-215,-525).rotate(-2.9).scale(-1.122,1.122).translate(-250,-205);
 const y=o.yaw,fx=(X,d)=>262+(X-262)*(1-.1*Math.abs(y))-y*44*d,ear=(p,r,a,len,dx)=>p.map(([X,Y])=>{const w=sm(Math.hypot(X-r[0],Y-r[1])/len)*1.15,q=rot(X,Y,a*rad*w,...r);return[q[0]+dx,q[1]]});
 return{B,M,fx,y,hd,
  tail:P.tail.map(([X,Y])=>{const w=cl(Math.hypot(X-190,Y+350)/230),q=rot(X,Y,o.tail*rad*(.45+w*.8),190,-350);return B(...q)}),
  rf:limb(P.rf,-280,-70,o.feet.rf),ff:limb(P.ff,-270,-70,o.feet.ff),thigh:limb(P.thigh,-290,-90,o.feet.rn),leg:limb(P.leg,-290,-70,o.feet.fn),torso:P.torso.map(([X,Y],i)=>B(X,Y-low*({11:10,12:34,13:74,14:46}[i]||0))),
  neck:P.neck.map(([X,Y])=>{const a=B(X,Y),w=.85*sm((-250-Y)/160);return[a[0]+o.hx*w,a[1]+o.hy*w]}),
  earL:ear(P.earL,[178,70],o.earA,190,y*12),earR:ear(P.earR,[340,60],o.earB,190,y*-6),face:P.face.map(([X,Y])=>[fx(X,Y>210?.5:.12),Y]),
  mouth:new DOMPoint(fx(292,1.1),334).matrixTransform(M)}}
let F,Lc,tex;
function draw(ctx,T,o,w,h){ // T: matrix from dog units to canvas pixels
 if(!F||F.width!==w||F.height!==h){F=document.createElement('canvas');Lc=document.createElement('canvas');F.width=Lc.width=w;F.height=Lc.height=h}
 const s=solve(o),set=(x,m)=>x.setTransform(m.a,m.b,m.c,m.d,m.e,m.f),TH=T.multiply(s.M),lw=13*(o.bold||1),p={};
 for(const k of['tail','rf','ff','torso','thigh','leg','neck','earL','earR','face'])p[k]=path(s[k],TF[k],{dir:DR[k],h:k==='face'?18:22});
 const f=F.getContext('2d'),l=Lc.getContext('2d');for(const x of[f,l]){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.lineJoin=x.lineCap='round'}
 const body=['tail','rf','ff','torso','thigh','leg','neck'],head=['earR','earL','face'];
 // cream edge
 set(ctx,T);ctx.fillStyle=CR;body.forEach(k=>ctx.fill(p[k]));set(ctx,TH);head.forEach(k=>ctx.fill(p[k]));
 // colour, a little off the lines
 const off=new DOMMatrix().translate(0,0),cel=(k,m,b,sh,dx,dy)=>{f.save();set(f,m);f.clip(p[k]);f.fillStyle=sh;f.fill(p[k]);f.translate(dx,dy);f.fillStyle=b;f.fill(p[k]);f.restore()},Tb=T.multiply(off),Th=Tb.multiply(s.M);
 cel('tail',Tb,C.b,C.b,0,0);cel('rf',Tb,C.f,C.f,0,0);cel('ff',Tb,C.f,C.f,0,0);cel('torso',Tb,C.b,C.b,0,0);cel('neck',Tb,C.b,C.b,0,0);
 f.save();set(f,Tb);const u=new Path2D();u.addPath(p.neck);u.addPath(p.torso);f.clip(u);set(f,Tb.translate(16,46).multiply(s.M));f.fillStyle=C.s;f.fill(p.face);f.restore();
 cel('thigh',Tb,C.b,C.b,0,0);cel('leg',Tb,C.b,C.b,0,0);cel('earR',Th,C.e,C.es,14,-8);cel('earL',Th,C.e,C.es,14,-10);cel('face',Th,C.b,C.b,0,0);
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(F,0,0);
 // lines
 const out=(ks,m,k)=>{set(l,m);l.strokeStyle=LN;l.lineWidth=lw*2*k;ks.forEach(q=>l.stroke(p[q]));l.globalCompositeOperation='destination-out';ks.forEach(q=>l.fill(p[q]));l.globalCompositeOperation='source-over'};
 const part=(k,a,w=11*(o.bold||1))=>{l.strokeStyle=LN;l.lineWidth=w;l.stroke(path(s[k],TF[k],{dir:DR[k],part:a}))},tick=(X,Y,a,L,q=4)=>{l.save();l.translate(X,Y);l.rotate(a);l.fillStyle=LN;l.beginPath();l.moveTo(0,0);l.quadraticCurveTo(L*.5,-L*.2-q,L,0);l.quadraticCurveTo(L*.5,-L*.2+q*.4,0,0);l.fill();l.restore()};
 const toes=(X,Y)=>{if(o.bold)return;l.lineWidth=8;l.strokeStyle=LN;for(const d of[-11,11]){l.beginPath();l.moveTo(X+d,Y-20);l.quadraticCurveTo(X+d-5,Y-9,X+d-3,Y);l.stroke()}},ft=o.feet;
 out(['tail','rf','ff'],T,1);toes(104+ft.rf[0],-14+ft.rf[1]);toes(-130+ft.ff[0],-14+ft.ff[1]);out(['torso','thigh','leg','neck'],T,1);
 part('thigh',[14.1,16.6]);part('leg',o.ang<-6?[1.75,3]:[1.05,2.6]);toes(-226+ft.fn[0],-13+ft.fn[1]);toes(166+ft.rn[0],-13+ft.rn[1]);
 out(['earR','earL'],TH,.89);out(['face'],TH,.89);
 s.fp=p.face;l.save();l.clip(p.face);
 for(const[X,Y,k]of[[199,176,1],[340,161,.88]]){const E=s.fx(X,.85),r=17*(o.bold?1.35:1),K=k*(1-.25*Math.max(0,X>262?-s.y:s.y));l.strokeStyle=l.fillStyle=LN;l.lineWidth=9;
  if(o.shut>.5){l.beginPath();l.moveTo(E-20*K,Y+4);l.quadraticCurveTo(E,Y-19,E+20*K,Y+4);l.stroke()}else{const e=1-.45*o.strain;l.beginPath();l.ellipse(E,Y,r*K,r*1.06*e,0,0,7);l.fill();}
  if(o.strain<.15)continue;l.strokeStyle=LN;l.lineWidth=8;const in_=X>262?-1:1,b=o.strain*13;l.beginPath();l.moveTo(E-17*K,Y-38+(in_<0?b:-b*.4));l.quadraticCurveTo(E+1,Y-45+b*.3,E+17*K,Y-37+(in_<0?-b*.4:b));l.stroke()}
 l.restore();muzzle(l,s,o,TH,set);
 ctx.drawImage(Lc,0,0);return s}
function muzzle(l,s,o,TH,set){set(l,TH);const nx=s.fx(296,1.15),mx=s.fx(294,1.1),ny=275;l.strokeStyle=LN;
 if(o.open>.05&&!o.grip){const a=o.open;l.lineWidth=6;l.fillStyle='#4a1f1f';const q=path([[mx-50,ny+54],[mx-2,ny+46],[mx+40,ny+52],[mx+26,ny+54+26*a],[mx-4,ny+54+36*a],[mx-36,ny+54+26*a]],0,{w:1});l.fill(q);l.stroke(q);if(!o.dry){l.fillStyle='#f29aa2';const t=path([[mx-26,ny+64],[mx-2,ny+60],[mx+20,ny+64],[mx+24,ny+60+42*a],[mx-2,ny+60+60*a],[mx-28,ny+60+44*a]],0,{w:1});l.fill(t);l.stroke(t);l.lineWidth=4;l.beginPath();l.moveTo(mx-2,ny+70);l.lineTo(mx-2,ny+62+36*a);l.stroke()}}
 l.fillStyle=LN;l.fill(path([[nx-40,ny-9],[nx-27,ny-27],[nx+2,ny-31],[nx+29,ny-26],[nx+39,ny-8],[nx+28,ny+13],[nx+6,ny+27],[nx-9,ny+27],[nx-31,ny+13]],0,{w:1}));
 l.lineWidth=9*(o.bold||1);l.beginPath();l.moveTo(nx-1,ny+27);l.lineTo(mx,ny+45);l.moveTo(mx,ny+45);l.bezierCurveTo(mx-12,ny+61,mx-38,ny+64,mx-62,ny+51);l.moveTo(mx,ny+45);l.bezierCurveTo(mx+12,ny+59,mx+32,ny+60,mx+49,ny+48);l.stroke();}
// The upper lip and nose, drawn again over the board so it sits in the mouth.
function lip(ctx,T,o,s){const TH=T.multiply(s.M),set=(x,m)=>x.setTransform(m.a,m.b,m.c,m.d,m.e,m.f),mx=s.fx(294,1.1),ny=275;ctx.save();ctx.lineJoin=ctx.lineCap='round';set(ctx,TH);ctx.beginPath();ctx.moveTo(mx-66,ny-30);ctx.lineTo(mx-64,ny+50);ctx.bezierCurveTo(mx-38,ny+66,mx-12,ny+62,mx,ny+47);ctx.bezierCurveTo(mx+12,ny+61,mx+32,ny+62,mx+52,ny+47);ctx.lineTo(mx+92,ny+40);ctx.lineTo(mx+92,ny-30);ctx.closePath();ctx.clip();ctx.strokeStyle=LN;ctx.lineWidth=23;ctx.stroke(s.fp);ctx.fillStyle=C.b;ctx.fill(s.fp);ctx.restore();ctx.save();ctx.lineJoin=ctx.lineCap='round';muzzle(ctx,s,o,TH,set);ctx.restore()}
return{draw,lip,solve,set boil(v){boil=v},LN,CR}})();
