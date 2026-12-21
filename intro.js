// Opening animation. Intro.play(stage, boardEl, done) ends with the board exactly on top of boardEl.
window.Intro=(()=>{
const T={drag:5600,shake:5620,bow:5800,bite:5830,chew:5950,up:6300,look:7360,turn:7600,gone:9000,pan:7650,zoom:8150,END:9500},N=7,SZ=.54,BD=.88;
const cl=x=>Math.min(1,Math.max(0,x)),lin=(t,a,b)=>cl((t-a)/(b-a)),io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,sm=x=>x*x*(3-2*x),mix=(a,b,k)=>a+(b-a)*k,rad=Math.PI/180,U=.232;
function build(stage,target,hands=true){
 const W=stage.clientWidth,H=stage.clientHeight,s0=stage.getBoundingClientRect(),r=target.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1),svg=c=>`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0" aria-hidden="true">${c}</svg>`,cv=i=>`<canvas id="${i}" width="${W*dpr|0}" height="${H*dpr|0}" style="position:absolute;inset:0;width:${W}px;height:${H}px"></canvas>`;
 stage.innerHTML=svg('<g id="cam"><ellipse id="shB" rx="150" ry="14" fill="#0a2444"/><ellipse id="shD" rx="92" ry="11" fill="#0a2444"/></g>')+cv('c1')+svg(`<g id="brd"><g id="ol"></g><g id="b0">${Art.parts(false,'cW')}</g><g id="b1">${Art.parts(true,'cB')}</g><g id="hn">${Art.hands()}</g></g>`)+cv('c2')+svg('<g id="cam2"><g id="chips"></g></g>');
 const $=i=>stage.querySelector('#'+i),set=(e,v)=>e.setAttribute('transform',v),K=Math.min(W/390,1.15),Z={x:r.left-s0.left+r.width/2,y:r.top-s0.top+r.height/2,s:r.width/300},x1=$('c1').getContext('2d'),x2=$('c2').getContext('2d');
 let q=5;const rnd=()=>(q=q*16807%2147483647)/2147483647,bits=Array.from({length:9},(_,i)=>({t:T.bite+i*22,a:-20-rnd()*140,v:60+rnd()*85,z:2.4+rnd()*3.4,r:rnd()*360,l:rnd()>.35}));
 $('chips').innerHTML=bits.map(b=>`<path d="M${-b.z} ${-b.z*.4}L${b.z*.2} ${-b.z}L${b.z} ${b.z*.1}L${b.z*.1} ${b.z*.8}Z" fill="${b.l?'#f5dfc4':'#dfb288'}" />`).join('');const chips=[...$('chips').children];
 function pose(t){
  const w=t/1000,f=lin(t,0,T.drag)*N,i=Math.min(N-1,Math.floor(f)),on=t<T.drag,u=on?f-i:1;
  // One heave: it digs in and the board slides while it strains; it only eases off for a moment between heaves.
  const k=(i+.12*u+.88*sm(cl((u-.1)/.84)))/N,strain=on?.3+.7*sm(cl((u-.08)/.2))*(1-sm(cl((u-.82)/.18))):.3*(1-lin(t,T.drag,T.bow)),tr=strain*Math.sin(w*75);
  const S=K*SZ,x=mix(4*K,W*.5+62*K,k),y=mix(H*.6,H*.55,k);
  // Shaking: the head twists around the neck, so the face swings side to side; ears and board follow late.
  const env=0,ph=(t-T.drag)/1000*Math.PI*2*2.9,tw=env*Math.sin(ph),lag=env*Math.sin(ph-.75),late=env*Math.sin(ph-1.15);
  const bow=on?.95+.05*strain:mix(.95,1,io(lin(t,T.drag,T.bow)))*(1-io(lin(t,T.chew,T.up))),chew=0,rest=sm(lin(t,T.chew+150,T.up))*(1-sm(lin(t,T.look-120,T.look+60))),bph=(t-T.up)/1000*Math.PI*2/.5,br=t<T.up?0:rest*Math.sin(bph),gn=chew*Math.sin(w*19),look=0;
  const gone=lin(t,T.turn+60,T.gone),flip=lin(t,T.look,T.turn+60),walk=gone>0&&gone<1,c=w*17,ft=(p,rear)=>{let X=0,Y=0;
   // small steps back, matched to the distance covered so the paws don't skate
   if(on){const a=(x+52*K)/(S*U)/200*Math.PI*2+(p?0:Math.PI);X+=Math.cos(a)*50+(rear?strain*26:-strain*12);Y-=Math.max(0,-Math.sin(a))*20}
   else if(walk){const a=c+(p?0:Math.PI);X-=Math.cos(a)*72;Y-=Math.max(0,Math.sin(a))*34}
   else{}if(!rear)X-=bow*(p?104:66);return[X,Y]};
  const o={bx:strain*62-tw*9,by:br*9+rest*8+strain*4+(walk?-Math.abs(Math.sin(c))*10:0),ang:-12*bow-strain*1+tr*.5+gn*1.4+lag*2,
   hx:-strain*52+tw*22-bow*46+tr*2,hy:br*15+rest*46+strain*5+bow*128-env*16+tr*2+chew*Math.sin(w*23)*7,roll:strain*6-2+tw*13+gn*8+chew*Math.sin(w*37)*3-bow*5+tr+look*13+(walk?Math.sin(c*2)*2:0),
   yaw:tw*1.25+look*.45+gn*.5-strain*.15,tail:Math.sin(w*(strain>.2?7:17))*(strain>.2?4:15)+strain*24-bow*12,
   earA:-lag*62-Math.abs(late)*env*38+strain*8+Math.sin(w*19-1)*chew*16+(walk?Math.sin(c*2)*9:0),earB:-lag*62+Math.abs(late)*env*38-strain*6+Math.sin(w*19-1)*chew*14+(walk?Math.sin(c*2)*8:0),
   shut:chew>.5||env>.4||(t>T.bow-60&&t<T.chew-20)||(t>T.up&&t<T.look-60)?1:0,strain,open:rest*(.55+.35*Math.sin(bph)),dry:1,grip:t<T.chew,feet:{rf:ft(0,1),ff:ft(1,0),rn:ft(1,1),fn:ft(0,0)}};
  const X=x+gone*W*.8,hop=Math.sin(flip*Math.PI)*8*S,fc=Math.cos(flip*Math.PI),fx=Math.abs(fc)<.5?.5*(fc<0?-1:1):fc,D=new DOMMatrix().translate(X,y-hop).scale(S*U).scale(fx,1);
  return{w,u,i,on,rest,bph,strain,env,tw,lag,late,bow,chew,gn,look,gone,flip,walk,S,x:X,y,o,D}}
 const mouth=p=>Puppy.solve(p.o).mouth.matrixTransform(p.D);
 // The board while it is held: its right end is in the mouth. When the head twists, the far end swings towards you.
 function held(t){const p=pose(t),m=mouth(p),s=BD*p.S,up=p.env,fi=(18+p.lag*52)*rad*up,sy=.9,ro=-.17-.6*Math.asin(cl((p.y+1-m.y-40*s*sy)/(262*s))),ca=Math.cos(fi),de=Math.sin(fi)*.42,sx=s*(1+.2*Math.sin(Math.max(0,fi)));
  const a=sx*ca*Math.cos(ro),b=sx*(Math.sin(ro)*ca-de),c=-Math.sin(ro)*s*sy*(1-up),d=Math.cos(ro)*s*sy;return{a,b,c,d,x:m.x-(283-150)*a,y:m.y-(283-150)*b+4*p.S}}
 const R=held(T.chew),R0={x:R.x,y:R.y+7,rot:Math.atan2(R.b,R.a)/rad,sx:Math.hypot(R.a,R.b),sy:Math.hypot(R.c,R.d)},bm=b=>new DOMMatrix().translate(b.x,b.y).rotate(b.rot).scale(b.sx,b.sy),inv=bm(R0).inverse(),pb=pose(T.bite),M=mouth(pb);
 return t=>{
  Puppy.boil=Math.floor(t/110);const p=pose(t),S=p.S;let b,m,C=new DOMMatrix(),z=0;
  if(t<T.chew){const h=held(t);m=new DOMMatrix([h.a,h.b,h.c,h.d,h.x,h.y]);b=h}else{const d=lin(t,T.chew,T.chew+120),pan=sm(lin(t,T.pan,T.gone-300));z=io(lin(t,T.zoom,T.END));
   b={x:mix(mix(R0.x,W/2,pan),Z.x,z),y:mix(mix(R0.y-7*(1-d),H*.47,pan),Z.y,z),rot:mix(R0.rot,0,z),sx:mix(mix(R0.sx,R0.sx*1.12,pan),Z.s,z)};b.sy=b.sx*mix(R0.sy/R0.sx,1,z);m=bm(b);if(t>=T.pan)C=m.multiply(inv)}
  const cam=`matrix(${C.a} ${C.b} ${C.c} ${C.d} ${C.e} ${C.f})`,fade=1-lin(t,T.zoom+200,T.zoom+1000);['cam','cam2'].forEach(i=>{set($(i),cam);$(i).style.opacity=fade});
  set($('brd'),`matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f}) translate(-150 -45)`);$('ol').style.opacity=1-sm(cl(z*1.15));
  const bit=t>T.bite;$('b0').style.display=bit?'none':'';$('b1').style.display=bit?'':'none';$('hn').style.opacity=!hands?0:lin(t,T.END+100,T.END+450);
  const cw=x1.canvas.width,ch=x1.canvas.height;for(const x of[x1,x2]){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cw,ch)}
  if(p.gone<1){const DM=new DOMMatrix().scale(dpr).multiply(C).multiply(p.D),s=Puppy.draw(x1,DM,p.o,cw,ch);if(t<T.chew)Puppy.lip(x2,DM,p.o,s);
   // effort drops, scrabbling dust, and motion marks
   x2.setTransform(DM.a,DM.b,DM.c,DM.d,DM.e,DM.f);x2.lineCap='round';const hx=-215+s.hd[0],hy=-525+s.hd[1];
   if(p.on)for(let n=0;n<3;n++){const v=cl((p.u-.4-n*.08)/.42);if(v>0&&v<1){x2.save();x2.globalAlpha=1-v*v;x2.translate(hx+60+n*46+v*70,hy-215-Math.sin(v*2.4)*60+n*22);x2.rotate((30+n*20)*rad);x2.fillStyle='#8fe6f0';x2.strokeStyle=Puppy.LN;x2.lineWidth=5;x2.beginPath();x2.moveTo(0,-26);x2.quadraticCurveTo(20,6,0,16);x2.quadraticCurveTo(-20,6,0,-26);x2.fill();x2.stroke();x2.restore()}}
   if(p.strain>.05){x2.globalAlpha=p.strain;x2.strokeStyle=Puppy.CR;x2.lineWidth=7;for(let n=0;n<3;n++){const v=(p.w*3+n/3)%1,X=255+v*60+n*16;x2.globalAlpha=p.strain*(1-v);x2.beginPath();x2.arc(X,-14-v*26-n*8,10+v*16,2.6,5.6);x2.stroke()}x2.globalAlpha=1}
   if(p.rest>.2&&t>=T.up){const q=(p.bph/(Math.PI*2)+.4)%1,m=s.mouth;x2.fillStyle=x2.strokeStyle=Puppy.CR;x2.globalAlpha=p.rest*Math.sin(q*Math.PI)*.75;for(const[a,b,r]of[[0,0,24],[-38,-14,30],[-78,6,22]]){x2.beginPath();x2.arc(m.x-48-q*70+a,m.y+8-q*24+b,r*(.6+q*.6),0,7);x2.fill()}x2.globalAlpha=1;for(let n=0;n<2;n++){const v=((t/1000)*.8+n*.5)%1;x2.save();x2.globalAlpha=p.rest*(1-v);x2.translate(hx+115+n*40,hy-150+v*75);x2.fillStyle='#8fe6f0';x2.strokeStyle=Puppy.LN;x2.lineWidth=5;x2.beginPath();x2.moveTo(0,-24);x2.quadraticCurveTo(18,6,0,15);x2.quadraticCurveTo(-18,6,0,-24);x2.fill();x2.stroke();x2.restore()}}
   if(p.env>.3){x2.strokeStyle=Puppy.CR;x2.lineWidth=8;x2.globalAlpha=p.env*(.35+.65*Math.abs(Math.cos(Math.asin(cl(Math.abs(p.tw))))));const j=Math.floor(p.w*12)%2*8;for(const[r,a,c]of[[285,3.55,3.95],[318,3.62,3.88],[285,5.45,5.85],[318,5.52,5.78]]){x2.beginPath();x2.arc(hx,hy+10,r+j,a,c);x2.stroke()}x2.globalAlpha=1}}
  $('c1').style.opacity=$('c2').style.opacity=fade;
  const g=p.y+2,Bx=t<T.chew?b.x:R0.x,By=t<T.chew?mix(g,b.y+33*Math.hypot(b.c,b.d),cl(1-p.env*1.4)*(t>T.shake?1:.8)):R0.y+33*R0.sy,Bs=t<T.chew?Math.abs(b.a):R0.sx;
  set($('shB'),`translate(${Bx-6*S} ${By}) rotate(${t<T.chew?Math.atan2(b.b,b.a)/rad*.8:R0.rot*.8}) scale(${Bs} ${.7*S})`);set($('shD'),`translate(${p.x+4*S} ${g}) scale(${S*.85})`);
  bits.forEach((c,i)=>{const e=chips[i],u=(t-c.t)/1000;if(u<0){e.style.display='none';return}e.style.display='';const S=K*.7,g=S*430,vx=Math.cos(c.a*rad)*c.v*S,vy=Math.sin(c.a*rad)*c.v*S*1.5,gy=Math.max(4,pb.y+(i%5)*4*S-M.y),land=(-vy+Math.sqrt(vy*vy+2*g*gy))/g,q=Math.min(u,land);set(e,`translate(${M.x+vx*q} ${M.y+(u>land?gy:vy*u+g*u*u/2)}) rotate(${c.r+q*500}) scale(${S})`)});
 }}
return{END:T.END,build,play(stage,target,done,hands){const f=build(stage,target,hands);let t0=null,over=false;const end=()=>{if(over)return;over=true;f(T.END+500);done()};const fr=n=>{if(over)return;t0??=n;const t=n-t0;if(t>=T.END)done.text?.();if(t>=T.END+500)return end();f(t);requestAnimationFrame(fr)};f(0);requestAnimationFrame(fr);return end}}
})();
