// Rest screen: the puppy strolls along the top edge of the band.
window.Walk = (() => {
// A figure-eight Mobius band standing on its edge, seen from the front. The half twist is at the crossing.
const MB={W:390,H:198,A:159,K:.92,CX:195,CY:126,HW:16,
 mid(q){const c=Math.cos(q),n=Math.sin(q),d=1+n*n;return[this.CX+this.A*c/d,this.CY-this.K*this.A*n*c/d]},
 turn(q){q=(q%(2*Math.PI)+2*Math.PI)%(2*Math.PI);let x=(q-(1.5*Math.PI-.8))/1.6;x=Math.min(1,Math.max(0,x));return Math.PI*x*x*(3-2*x)},
 rim(q){const p=this.mid(q);return[p[0],p[1]-this.HW*Math.max(.12,Math.abs(Math.cos(this.turn(q))))]}};
const mobius=()=>{const M=MB,N=420,PI=Math.PI,mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*Math.min(1,Math.max(0,k)))),f=v=>v.toFixed(1);
 const strand=(q0,q1,col)=>{const r=[];for(let i=0;i<=N;i++){const q=q0+(q1-q0)*i/N,p=M.mid(q),t=M.turn(q),c=Math.cos(t)*M.HW,s=Math.sin(t)*4;r.push([p[0]-s,p[1]-c,p[0]+s,p[1]+c,q,Math.abs(Math.cos(t))])}
  let h='';for(let i=0;i<N;i++){const a=r[i],b=r[i+1],k=`rgb(${col(a[4],a[5],a[0])})`;h+=`<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(b[2])} ${f(b[3])}L${f(a[2])} ${f(a[3])}Z" fill="${k}" stroke="${k}" stroke-width="${f(.8+2*(1-a[5])**3)}"/>`}
  return[h,'M'+r.map(a=>f(a[2])+' '+f(a[3])).join('L')]};
 const W=[255,255,255],S=[176,193,219],L=[222,231,245],end=q=>Math.abs(Math.cos(q)),mid=x=>Math.exp(-(((x-M.CX)/30)**2));
 const [back]=strand(0,PI,(q,t,x)=>mix(mix(L,S,(end(q)-.9)/.1),S,mid(x)*.6));
 const [front,edge]=strand(PI,2*PI,(q,t)=>mix([204,216,235],W,t*1.05-Math.max(0,(end(q)-.95)/.05)*.3));
 return back+front+`<path d="${edge}" fill="none" stroke="#fff" stroke-width="1.6"/>`};
  const W = MB.W, H = MB.H, SIZE = .068, SPEED = 38; // px, px per second
  const at = q => MB.rim(q);
  // Even steps along the line, so the pace never changes.
  const N = 720, pts = [], len = [0];
  for (let i = 0; i <= N; i++) { pts.push(at(Math.PI / 4 - i / N * Math.PI * 2)); if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); }
  const total = len[N];
  const find = d => { d = (d % total + total) % total; let a = 0, b = N; while (b - a > 1) { const m = a + b >> 1; len[m] <= d ? a = m : b = m; } const k = (d - len[a]) / (len[b] - len[a]); return [0, 1].map(j => pts[a][j] + (pts[b][j] - pts[a][j]) * k); };
  let raf = 0, dist = 0;
  function mount(el, moving) {
    stop();
    el.innerHTML = `<div style="position:relative;margin:0 -22px;aspect-ratio:${W}/${H}"><svg viewBox="0 0 ${W} ${H}" style="position:absolute;inset:0;width:100%;height:100%" role="img" aria-label="Puppy walking along an infinity sign">${mobius()}</svg><canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>`;
    const c = el.querySelector('canvas'), dpr = Math.min(3, devicePixelRatio || 1), k = (c.clientWidth || W) / W * dpr, x = c.getContext('2d');
    c.width = W * k; c.height = H * k;
    let last = 0, face = 0;
    const draw = now => {
      const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
      if (moving) dist += SPEED * dt;
      const p = find(dist), q = find(dist + 5), dx = q[0] - p[0], dy = q[1] - p[1], want = Math.max(-1, Math.min(1, dx / 2.2));
      face = face ? face + (want - face) * Math.min(1, dt * 9) : want;
      const f = Math.abs(face) < .45 ? .45 * (face < 0 ? -1 : 1) : Math.sign(face), tilt = Math.max(-24, Math.min(24, Math.atan2(dy, Math.abs(dx) + 1.5) * 57.3)) * Math.sign(f) * .8;
      const ph = dist / (260 * SIZE) * Math.PI * 2, ft = (a, on) => on ? [-Math.cos(a) * 65, -Math.max(0, Math.sin(a)) * 34] : [0, 0];
      const o = { bx: 0, by: moving ? -Math.abs(Math.sin(ph)) * 8 : 0, ang: 0, hx: 0, hy: 0, roll: -2 + Math.sin(ph) * 2, yaw: -.15, tail: Math.sin(now / 90) * 13, earA: Math.sin(ph) * 6, earB: Math.sin(ph) * 5, shut: now % 3600 < 130 ? 1 : 0, strain: 0, open: 0, dry: 1, bold: 1.75,
        feet: { rf: ft(ph + Math.PI, moving), ff: ft(ph, moving), rn: ft(ph, moving), fn: ft(ph + Math.PI, moving) } };
      Puppy.boil = 0;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
      Puppy.draw(x, new DOMMatrix().scale(k).translate(p[0], p[1] - 3).rotate(tilt).scale(-SIZE * f, SIZE).translate(20, 0), o, c.width, c.height);
    };
    draw(performance.now());
    if (moving && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const go = now => { if (!c.isConnected) return; if (now - last > 30) draw(now); raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); }
  }
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  return { mount, stop, reset: () => { dist = 0; } };
})();
