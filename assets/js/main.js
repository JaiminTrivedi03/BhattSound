/* Bhatt Sound — bhattsound.com
   Loader, scroll animations, cymatic hero (three.js), pandal scene, gallery, map, enquiry form. */
(function(){
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const root=document.documentElement, app=$('#app');
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
root.classList.add('js');
const WA='919825079373', MAIL='bhattsound@gmail.com';

/* logo clones */
const logo=$('#loader .logo');
$$('[data-logo]').forEach(el=>el.appendChild(logo.cloneNode(true)));


/* loader */
const ldeq=$('#ldeq');
for(let i=0;i<34;i++){const b=document.createElement('i');b.style.setProperty('--k',i);b.style.setProperty('--h',(30+Math.abs(Math.sin(i*1.7))*70)+'%');ldeq.appendChild(b);}
const ld=$('#loader'), ldhz=$('#ldhz'), t0=performance.now(), DUR=reduce?200:2500;
(function tick(){const p=Math.min(1,(performance.now()-t0)/DUR);ldhz.textContent=Math.round(20*Math.pow(1000,p)).toLocaleString('en-IN');
  if(p<1)requestAnimationFrame(tick);else{ld.classList.add('done');app.classList.add('ready');setTimeout(()=>ld.hidden=true,1400);}})();
setTimeout(()=>{ld.classList.add('done');app.classList.add('ready');},DUR+800);

/* marquee */
const items=['Katha & Spiritual Discourses','Bhajans','Lok Sangeet','Dayro','Concerts & Live Music','Corporate Events','Public Meetings','Weddings','Fairs & Sports'];
$('#mq').innerHTML=[...items,...items].map(t=>'<span>'+t+'</span>').join('');

/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px'});
$$('.rv').forEach(el=>io.observe(el));

/* scroll state */
const nav=$('#nav'), bar=$('#bar'), hero=$('#top'), story=$('#story'), steps=$$('.step'), hzEl=$('#hz');
let heroP=0, storyP=0, heroVisible=true, storyVisible=false;
function onScroll(){
  const y=scrollY, vh=innerHeight, max=document.documentElement.scrollHeight-vh;
  nav.classList.toggle('solid',y>40);
  bar.style.width=(max>0?y/max*100:0)+'%';
  heroP=Math.min(1,Math.max(0,y/(hero.offsetHeight||1)));
  const r=story.getBoundingClientRect();
  storyP=Math.min(1,Math.max(0,(vh*0.55-r.top)/(r.height-vh*0.4)));
  let cur=0;steps.forEach((s,i)=>{const b=s.getBoundingClientRect();if(b.top<vh*0.62)cur=i;});
  steps.forEach((s,i)=>s.classList.toggle('on',i===cur&&r.top<vh*0.7));
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
new IntersectionObserver(e=>heroVisible=e[0].isIntersecting).observe(hero);
new IntersectionObserver(e=>storyVisible=e[0].isIntersecting).observe(story);

/* ---------- drone (starts only from the button) ---------- */
let ac=null, master=null, sndOn=false;
const sb=$('#sndbtn');
sb.addEventListener('click',()=>{
  try{
    if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=0;
      const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;master.connect(lp);lp.connect(ac.destination);
      [[69.3,.5],[138.59,.42],[207.65,.26],[277.18,.2],[138.9,.2],[415.3,.05]].forEach(([f,g],i)=>{
        const o=ac.createOscillator(),gn=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();
        o.type=i%2?'triangle':'sawtooth';o.frequency.value=f;gn.gain.value=g*.5;
        l.frequency.value=.11+i*.07;lg.gain.value=g*.3;l.connect(lg);lg.connect(gn.gain);
        o.connect(gn);gn.connect(master);o.start();l.start();});}
    sndOn=!sndOn;ac.resume();
    master.gain.cancelScheduledValues(ac.currentTime);master.gain.linearRampToValueAtTime(sndOn?.14:0,ac.currentTime+(sndOn?1.6:.5));
    sb.setAttribute('aria-pressed',sndOn);$('#sndlbl').textContent=sndOn?'Drone playing':'Play the drone';
  }catch(e){$('#sndlbl').textContent='Sound unavailable';}
});

/* ---------- cymatic plate (three.js) ---------- */
(function(){
  const cv=$('#plate');if(!window.THREE)return;
  let renderer;try{renderer=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});}catch(e){return;}
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(38,1,.1,30), G=new THREE.Group();scene.add(G);
  const small=innerWidth<700, N=small?26000:60000;
  const pos=new Float32Array(N*3), rnd=new Float32Array(N), jit=new Float32Array(N*2);
  for(let i=0;i<N;i++){const r=Math.sqrt(Math.random()),a=Math.random()*6.2832;pos[i*3]=Math.cos(a)*r;pos[i*3+1]=Math.sin(a)*r;rnd[i]=Math.random();
    const ja=Math.random()*6.2832,jr=Math.random();jit[i*2]=Math.cos(ja)*jr;jit[i*2+1]=Math.sin(ja)*jr;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aR',new THREE.BufferAttribute(rnd,1));g.setAttribute('aJ',new THREE.BufferAttribute(jit,2));
  const U={uT:{value:0},uNa:{value:2},uNb:{value:3},uMa:{value:.8},uMb:{value:.15},uBlend:{value:0},uShake:{value:0},uPx:{value:1},uGain:{value:1}};
  /* sand really travels to the nodal lines of the standing wave, then re-forms when the "frequency" changes */
  const sand=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.NormalBlending,
    vertexShader:`uniform float uT,uNa,uNb,uMa,uMb,uBlend,uShake,uPx;attribute float aR;attribute vec2 aJ;varying float vA;varying float vR;
      const float PI=3.14159265;
      float fld(vec2 p,float n,float mx){float m=n+2.;
        float f=cos(n*PI*p.x)*cos(m*PI*p.y)-cos(m*PI*p.x)*cos(n*PI*p.y);
        float r=length(p),th=atan(p.y,p.x+1e-5);
        float gg=cos(n*1.6*PI*r)*cos(8.*th);
        return mix(f*.5,gg,mx);}
      vec2 settle(vec2 p,float n,float mx,float k){
        for(int i=0;i<2;i++){float e=.004;float v=fld(p,n,mx);
          vec2 gr=vec2(fld(p+vec2(e,0.),n,mx)-fld(p-vec2(e,0.),n,mx),fld(p+vec2(0.,e),n,mx)-fld(p-vec2(0.,e),n,mx))/(2.*e);
          p-=k*v*gr/(dot(gr,gr)+6.);}
        return p;}
      void main(){vec2 b=position.xy;float k=.45+.55*aR;
        vec2 pa=settle(b,uNa,uMa,k),pb=settle(b,uNb,uMb,k);
        float bl=smoothstep(0.,1.,clamp(uBlend*1.5-aR*.5,0.,1.));
        vec2 p=mix(pa,pb,bl)+aJ*(.005+uShake*.05);
        float r=length(p);
        float hop=uShake*.2*abs(sin(aR*61.+uT*17.))+.012*sin(uT*3.+r*18.);
        float tw=.7+.3*sin(uT*2.6+aR*40.);
        vA=tw*smoothstep(1.05,.94,r)*(.5+.5*aR);vR=r;
        vec4 mv=modelViewMatrix*vec4(p,hop,1.);gl_Position=projectionMatrix*mv;
        gl_PointSize=(1.0+1.6*aR)*uPx/-mv.z;}`,
    fragmentShader:`uniform float uGain;varying float vA;varying float vR;
      void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.2,d)*min(1.,vA*1.25*uGain);
        vec3 saf=vec3(.96,.56,.05),red=vec3(.93,.06,.1),teal=vec3(.02,.62,.67),ink=vec3(.16,.05,.07);
        vec3 c=mix(ink,red,smoothstep(.02,.26,vR));c=mix(c,saf,smoothstep(.36,.72,vR));c=mix(c,teal,smoothstep(.84,.98,vR));
        gl_FragColor=vec4(c,a);}`}));
  G.add(sand);

  /* circular spectrum around the rim */
  const B=small?120:220, bp=new Float32Array(B*2*3), ba=new Float32Array(B*2), be=new Float32Array(B*2);
  for(let i=0;i<B;i++){const a=i/B*6.2832;ba[i*2]=ba[i*2+1]=a;be[i*2]=0;be[i*2+1]=1;}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(bp,3));bg.setAttribute('aA',new THREE.BufferAttribute(ba,1));bg.setAttribute('aE',new THREE.BufferAttribute(be,1));
  const rim=new THREE.LineSegments(bg,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.NormalBlending,
    vertexShader:`uniform float uT,uShake,uGain;attribute float aA,aE;varying float vE;
      void main(){float h=.02+.17*pow(abs(sin(aA*3.+uT*1.7)*sin(aA*7.-uT*2.3)+.45*sin(aA*13.+uT*4.1)),1.4)*(.55+uShake*1.3+.5*(uGain-1.));
        float r=1.07+aE*h;vE=aE;gl_Position=projectionMatrix*modelViewMatrix*vec4(cos(aA)*r,sin(aA)*r,aE*h*.9,1.);}`,
    fragmentShader:`varying float vE;void main(){vec3 c=mix(vec3(.02,.62,.67),vec3(.95,.5,.05),vE);gl_FragColor=vec4(c,.85-.35*vE);}`}));
  rim.frustumCulled=false;G.add(rim);

  /* sound bursts: rings thrown outward whenever the pattern changes */
  const cg=new THREE.BufferGeometry(), cpts=[];for(let i=0;i<=160;i++){const a=i/160*6.2832;cpts.push(new THREE.Vector3(Math.cos(a),Math.sin(a),0));}cg.setFromPoints(cpts);
  const cols=[0xf7a531,0xf1121b,0x07b6bf], rings=[];
  for(let i=0;i<6;i++){const l=new THREE.Line(cg,new THREE.LineBasicMaterial({color:cols[i%3],transparent:true,opacity:0,blending:THREE.NormalBlending,depthWrite:false}));l.userData.t=-1;rings.push(l);G.add(l);}
  let ri=0;function burst(t){for(let k=0;k<3;k++){const l=rings[ri++%rings.length];l.userData.t=t+k*.22;}}

  /* embers rising, like sparks off a diya */
  const E=small?140:320, ep=new Float32Array(E*3), er=new Float32Array(E);
  for(let i=0;i<E;i++){ep[i*3]=(Math.random()-.5)*7;ep[i*3+1]=(Math.random()-.3)*4;ep[i*3+2]=0;er[i]=Math.random();}
  const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.BufferAttribute(ep,3));eg.setAttribute('aR',new THREE.BufferAttribute(er,1));
  const emb=new THREE.Points(eg,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.NormalBlending,
    vertexShader:`uniform float uT,uPx;attribute float aR;varying float vA;
      void main(){float l=fract(aR*7.+uT*(.03+.05*aR));vec3 p=position;p.z=-.2+l*2.6;p.x+=.12*sin(uT*.7+aR*30.+l*6.);
        vA=sin(l*3.14159)*(.35+.65*aR);vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(1.5+2.5*aR)*uPx/-mv.z;}`,
    fragmentShader:`varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.15,d)*vA*.7;gl_FragColor=vec4(vec3(.97,.55,.08),a);}`}));
  emb.frustumCulled=false;scene.add(emb);

  let mx=0,my=0,tx=0,ty=0;
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;},{passive:true});
  function size(){const w=cv.clientWidth,h=cv.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
    renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
    const wide=w>860;G.position.set(wide?1.45:0,wide?.15:.8,0);G.scale.setScalar(wide?1.15:Math.min(1,.5+cam.aspect*.7));
    U.uPx.value=h*.0098*dpr;}
  size();addEventListener('resize',size);

  /* mode sequence: [n, mix]  (mix 0 = square Chladni figure, 1 = eight-petal mandala) */
  const MODES=[[2,.85],[3,.12],[4,.9],[5,.3],[3.5,.95],[6,.2],[5,.85],[7,.5]];
  let mi=0, tChange=0, HOLD=3.4, MORPH=1.5, hzShown=108;
  const c0=performance.now();
  if(reduce){U.uBlend.value=0;}
  (function loop(){requestAnimationFrame(loop);if(!heroVisible)return;
    const t=(performance.now()-c0)/1000;mx+=(tx-mx)*.04;my+=(ty-my)*.04;
    let bl=0;
    if(!reduce){const dt=t-tChange;
      if(dt>HOLD+MORPH){mi=(mi+1)%MODES.length;tChange=t;}
      else if(dt>HOLD){bl=(dt-HOLD)/MORPH;if(!loop.b){loop.b=1;burst(t);}}
      if(dt<=HOLD)loop.b=0;}
    const A=MODES[mi],Bm=MODES[(mi+1)%MODES.length],sc=heroP*2.2;
    U.uT.value=reduce?4:t;U.uNa.value=A[0]+sc;U.uNb.value=Bm[0]+sc;U.uMa.value=A[1];U.uMb.value=Bm[1];
    U.uBlend.value=bl;U.uShake.value=Math.sin(Math.PI*bl)*(sndOn?1.3:1);U.uGain.value=sndOn?1.35:1;
    const hz=(A[0]+(Bm[0]-A[0])*bl+sc)*54;hzShown+=(hz-hzShown)*.12;hzEl.textContent=Math.round(hzShown);
    rings.forEach(l=>{const a=t-l.userData.t;if(l.userData.t<0||a<0||a>1.8){l.material.opacity=0;return;}const k=a/1.8;l.scale.setScalar(1+k*1.5);l.position.z=k*.25;l.material.opacity=.9*(1-k)*(1-k);});
    const orb=reduce?0:t*.09;
    cam.position.set(Math.sin(orb)*.4+mx*.6,-2.2+my*.35,1.8-heroP*.55+Math.sin(orb*1.7)*.08);cam.lookAt(G.position.x*.55,.14,0);
    G.rotation.z=(reduce?0:t*.035)+heroP*.9;
    renderer.render(scene,cam);})();
})();

/* ---------- pandal canvas ---------- */
(function(){
  const cv=$('#pandal'),ctx=cv.getContext('2d');let W=0,H=0,dots=[],notes=[],petals=[];
  const css=n=>getComputedStyle(root).getPropertyValue(n).trim();
  const C={cream:css('--fg'),saf:css('--saffron'),red:css('--red'),teal:css('--teal-ink'),muted:css('--muted'),acc:css('--accent')};
  let top=0,rows=0;
  const halfAt=y=>W*(.2+.27*Math.max(0,(y-top)/(H*.93-top)));
  function build(){const dpr=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;if(!W)return;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    dots=[];rows=Math.round(H/27);top=H*.27;
    for(let r=0;r<rows;r++){const y=top+r*((H*.9-top)/rows),half=halfAt(y)-10,n=Math.round(half*2/15);
      for(let c=0;c<n;c++){const x=W/2-half+c*(half*2/(n-1||1));if(Math.abs(x-W/2)<8)continue;dots.push({x:x+(Math.random()-.5)*3,y:y+(Math.random()-.5)*3,s:Math.random(),lit:0});}}
    petals=[];for(let i=0;i<26;i++)petals.push({x:Math.random(),y:Math.random(),s:Math.random()});}
  build();addEventListener('resize',build);
  const cl=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)));
  let sm=0,last=0;const c0=performance.now();
  (function loop(){requestAnimationFrame(loop);if(!storyVisible||!W)return;
    const t=reduce?0:(performance.now()-c0)/1000,dt=Math.min(.05,t-last);last=t;sm+=(storyP-sm)*.08;const p=sm;
    ctx.clearRect(0,0,W,H);
    const sx=W/2,sy=H*.115,maxR=H*.98,reach=maxR*Math.min(1,.16+p*1.05);
    const mus=cl(p,.2,.36), dOn=cl(p,.48,.62), wk=cl(p,.74,1), day=Math.min(7,1+Math.floor(wk*7));
    const srcs=[{x:sx-W*.2,y:sy+6},{x:sx+W*.2,y:sy+6}], delays=[{x:sx-W*.31,y:H*.57},{x:sx+W*.31,y:H*.57}];

    /* evening / morning tint across the seven days */
    if(wk>0){const night=.5+.5*Math.sin(wk*7*6.2832-1.57);const gr=ctx.createRadialGradient(sx,sy,10,sx,H*.5,H*.75);
      gr.addColorStop(0,'rgba(247,165,49,'+(.05+.1*night)+')');gr.addColorStop(1,'rgba(247,165,49,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);}

    /* halo of rays behind the vyaspeeth */
    ctx.save();ctx.translate(sx,sy);ctx.rotate(t*.12);
    for(let i=0;i<24;i++){ctx.rotate(6.2832/24);const L=W*(.17+.03*Math.sin(t*2+i*1.3));
      const g2=ctx.createLinearGradient(0,0,L,0);g2.addColorStop(0,'rgba(240,130,10,.5)');g2.addColorStop(1,'rgba(247,165,49,0)');
      ctx.strokeStyle=g2;ctx.lineWidth=i%2?1:2.2;ctx.beginPath();ctx.moveTo(W*.05,0);ctx.lineTo(L,0);ctx.stroke();}
    ctx.restore();

    /* pandal outline, drawn as the sound reaches it, with pillars */
    const yb=top-14+(H*.93-top+14)*cl(p,0,.55);
    ctx.strokeStyle=C.cream;ctx.globalAlpha=.3;ctx.lineWidth=1;ctx.setLineDash([3,6]);ctx.lineDashOffset=-t*8;
    ctx.beginPath();ctx.moveTo(sx-halfAt(top-14),top-14);ctx.lineTo(sx-halfAt(yb),yb);ctx.moveTo(sx+halfAt(top-14),top-14);ctx.lineTo(sx+halfAt(yb),yb);ctx.stroke();ctx.setLineDash([]);
    ctx.globalAlpha=.5;for(let y=top-14;y<=yb;y+=(H*.93-top+14)/6){[-1,1].forEach(sg=>{ctx.fillStyle=C.cream;ctx.beginPath();ctx.arc(sx+sg*halfAt(y),y,2.4,0,6.2832);ctx.fill();});}
    /* toran along the stage edge */
    ctx.globalAlpha=.9;const tw=W*.62,tn=14;for(let i=0;i<tn;i++){const x=sx-tw/2+(i+.5)*tw/tn,sway=Math.sin(t*2+i*.8)*2;
      ctx.fillStyle=i%2?C.saf:C.red;ctx.beginPath();ctx.moveTo(x-tw/tn/2+1,sy+H*.075);ctx.lineTo(x+tw/tn/2-1,sy+H*.075);ctx.lineTo(x+sway,sy+H*.075+11);ctx.closePath();ctx.fill();}
    ctx.globalAlpha=1;

    /* wavefronts from the main speakers */
    srcs.forEach(s=>{for(let k=0;k<9;k++){const rr=((t*42+k*maxR/9)%maxR);if(rr>reach)continue;const a=1-rr/maxR;
      ctx.strokeStyle=C.saf;ctx.globalAlpha=.2*a;ctx.lineWidth=7;ctx.beginPath();ctx.arc(s.x,s.y,rr,.14*Math.PI,.86*Math.PI);ctx.stroke();
      ctx.strokeStyle=C.acc;ctx.globalAlpha=.6*a;ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(s.x,s.y,rr,.14*Math.PI,.86*Math.PI);ctx.stroke();}});
    if(dOn>0)delays.forEach(s=>{for(let k=0;k<4;k++){const rr=((t*42+k*H*.11)%(H*.44)),a=1-rr/(H*.44);
      ctx.strokeStyle=C.teal;ctx.globalAlpha=.12*dOn*a;ctx.lineWidth=6;ctx.beginPath();ctx.arc(s.x,s.y,rr,.18*Math.PI,.82*Math.PI);ctx.stroke();
      ctx.globalAlpha=.55*dOn*a;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(s.x,s.y,rr,.18*Math.PI,.82*Math.PI);ctx.stroke();}});

    /* the voice itself: a live waveform running down the centre aisle */
    ctx.globalAlpha=.85;ctx.strokeStyle=C.cream;ctx.lineWidth=1.4;ctx.beginPath();
    const y0=sy+H*.09,y1=Math.min(H*.9,sy+reach);
    for(let y=y0;y<=y1;y+=2){const k=(y-y0)/(H*.8),env=Math.sin(Math.min(1,(y-y0)/40)*1.57)*(1-k*.6);
      const x=sx+env*5.5*(Math.sin(y*.16-t*9)+.6*Math.sin(y*.37-t*14+1)+.4*mus*Math.sin(y*.09-t*5));y===y0?ctx.moveTo(x,y):ctx.lineTo(x,y);}
    ctx.stroke();

    /* listeners: flash when the sound first arrives, then sway with it */
    dots.forEach(d=>{const dist=Math.hypot(d.x-sx,d.y-sy),on=dist<reach;
      d.lit+=((on?1:0)-d.lit)*(on?.12:.2);const fl=on?Math.max(0,1-(reach-dist)/26):0;
      const ph=.5+.5*Math.sin(dist*.075-t*3.4+d.s);
      const bob=d.lit*(1.4*Math.sin(dist*.075-t*3.4));
      ctx.globalAlpha=.22+d.lit*(.5+.28*ph)+fl*.2;
      ctx.fillStyle=d.lit>.5?((mus>.5&&d.s>.72)?C.red:C.saf):C.muted;
      ctx.beginPath();ctx.arc(d.x,d.y+bob,1.5+d.lit*(.7+ph*.9)+fl*2.4,0,6.2832);ctx.fill();
      if(fl>.05){ctx.globalAlpha=fl*.5;ctx.strokeStyle=C.acc;ctx.lineWidth=1;ctx.beginPath();ctx.arc(d.x,d.y,3+(1-fl)*9,0,6.2832);ctx.stroke();}});
    ctx.globalAlpha=1;

    /* petals drifting over the gathering */
    petals.forEach(q=>{const yy=((q.y+t*(.02+.03*q.s))%1),xx=q.x+.03*Math.sin(t*.8+q.s*20);const X=sx+(xx-.5)*W*.9,Y=top+yy*(H*.66);
      if(Math.hypot(X-sx,Y-sy)>reach)return;ctx.globalAlpha=.55*Math.sin(yy*3.1416);ctx.fillStyle=q.s>.5?C.red:C.saf;
      ctx.save();ctx.translate(X,Y);ctx.rotate(t*(.6+q.s)+q.s*9);ctx.beginPath();ctx.ellipse(0,0,3.2,1.5,0,0,6.2832);ctx.fill();ctx.restore();});
    ctx.globalAlpha=1;

    /* vyaspeeth */
    const sw=W*.26,sh=H*.085,br=1+.04*Math.sin(t*2.2);
    ctx.fillStyle='rgba(247,165,49,.16)';ctx.beginPath();ctx.ellipse(sx,sy,sw*.72*br,sh*1.05*br,0,0,6.2832);ctx.fill();
    ctx.fillStyle='#fff3dc';ctx.strokeStyle=C.acc;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.roundRect?ctx.roundRect(sx-sw/2,sy-sh/2,sw,sh,8):ctx.rect(sx-sw/2,sy-sh/2,sw,sh);ctx.fill();ctx.stroke();
    ctx.fillStyle=C.cream;ctx.font='500 '+Math.max(11,W*.032)+'px Mukta, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('व्यासपीठ',sx,sy+1);
    /* diyas either side of the vyaspeeth */
    [-1,1].forEach(sg=>{const x=sx+sg*(sw/2+13),y=sy+sh*.2,f=1+.22*Math.sin(t*11+sg)+.12*Math.sin(t*23);
      ctx.fillStyle=C.red;ctx.beginPath();ctx.ellipse(x,y+5,6,3,0,0,6.2832);ctx.fill();
      ctx.fillStyle='rgba(247,165,49,.25)';ctx.beginPath();ctx.arc(x,y-3,9*f,0,6.2832);ctx.fill();
      ctx.fillStyle=C.saf;ctx.beginPath();ctx.moveTo(x-3,y+2);ctx.quadraticCurveTo(x+sg*1.5*Math.sin(t*9),y-11*f,x+3,y+2);ctx.closePath();ctx.fill();});

    /* main speaker stacks, thumping */
    const th=1+.12*Math.max(0,Math.sin(t*7.5));
    srcs.forEach((s,i)=>{for(let k=0;k<4;k++){ctx.fillStyle=C.red;ctx.fillRect(s.x-6*th,s.y-20+k*8,12*th,6);}
      for(let k=0;k<2;k++){const rr=((t*.9+k*.5)%1);ctx.strokeStyle=C.red;ctx.globalAlpha=.6*(1-rr);ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(s.x,s.y-6,10+rr*22,0,6.2832);ctx.stroke();}ctx.globalAlpha=1;});

    /* musicians and their notes */
    if(mus>0){ctx.globalAlpha=mus;const mp=[{x:sx-sw*.34,y:sy+sh*.95,c:C.acc},{x:sx,y:sy+sh*1.05,c:C.cream},{x:sx+sw*.34,y:sy+sh*.95,c:C.acc}];
      mp.forEach((m,i)=>{const b=1+.3*Math.max(0,Math.sin(t*(5+i*1.5)+i));ctx.fillStyle=m.c;ctx.beginPath();ctx.arc(m.x,m.y,3.4*b,0,6.2832);ctx.fill();
        ctx.strokeStyle=m.c;ctx.lineWidth=1;ctx.globalAlpha=mus*.5;ctx.beginPath();ctx.arc(m.x,m.y,7*b,0,6.2832);ctx.stroke();ctx.globalAlpha=mus;});
      if(!reduce&&Math.random()<dt*5&&notes.length<26){const m=mp[Math.floor(Math.random()*3)];notes.push({x:m.x,y:m.y,vx:(Math.random()-.5)*26,vy:14+Math.random()*24,a:0,g:Math.random()<.5?'♪':'♫',c:Math.random()<.5?C.acc:C.red});}}
    notes=notes.filter(n=>n.a<3.2);
    notes.forEach(n=>{n.a+=dt;n.x+=(n.vx+Math.sin(n.a*3+n.vy)*14)*dt;n.y+=n.vy*dt;ctx.globalAlpha=Math.min(1,mus)*Math.sin(Math.min(1,n.a/3.2)*3.1416)*.95;ctx.fillStyle=n.c;ctx.font=(13+n.a*2)+'px serif';ctx.textAlign='center';ctx.fillText(n.g,n.x,n.y);});
    ctx.globalAlpha=1;

    /* delay towers rise into place */
    if(dOn>0){delays.forEach((s,i)=>{const hgt=20*dOn;ctx.fillStyle=C.teal;ctx.globalAlpha=dOn;for(let k=0;k<3;k++)ctx.fillRect(s.x-5,s.y+10-hgt+k*(hgt/3),10,hgt/3-2);
      ctx.strokeStyle=C.teal;ctx.setLineDash([2,4]);ctx.lineDashOffset=-t*14;ctx.globalAlpha=.45*dOn;ctx.beginPath();ctx.moveTo(srcs[i].x,srcs[i].y+14);ctx.lineTo(s.x,s.y-12);ctx.stroke();ctx.setLineDash([]);});
      ctx.globalAlpha=dOn;ctx.fillStyle=C.teal;ctx.font='500 10px "DM Mono", monospace';ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillText('DELAY',delays[1].x+11,delays[1].y);ctx.textAlign='right';ctx.fillText('DELAY',delays[0].x-11,delays[0].y);ctx.globalAlpha=1;}

    /* seven diyas, one lit for each day of the saptah */
    const by=H-16;ctx.textBaseline='middle';
    if(wk>0){const gap=Math.min(30,W*.07),x0=W-8-gap*6.5;
      for(let i=0;i<7;i++){const x=x0+i*gap,on=i<day,f=1+.2*Math.sin(t*10+i*2);
        ctx.globalAlpha=cl(wk,0,.08);ctx.fillStyle=on?C.red:C.muted;ctx.beginPath();ctx.ellipse(x,by+3,6,3,0,0,6.2832);ctx.fill();
        if(on){ctx.fillStyle='rgba(247,165,49,.28)';ctx.beginPath();ctx.arc(x,by-5,8*f,0,6.2832);ctx.fill();ctx.fillStyle=C.saf;ctx.beginPath();ctx.moveTo(x-2.6,by);ctx.quadraticCurveTo(x+Math.sin(t*8+i),by-11*f,x+2.6,by);ctx.closePath();ctx.fill();}}
      ctx.globalAlpha=1;}
    ctx.textAlign='left';ctx.font='500 10px "DM Mono", monospace';ctx.fillStyle=C.muted;
    ctx.fillText(wk>0?'DAY '+day+' OF 7':Math.round(Math.min(1,reach/maxR)*100)+'% OF THE PANDAL REACHED',2,by);
  })();
})();

/* footer wordmark always fits its column */
function fitBig(){const b=$('#big'),sp=b.firstElementChild;b.style.fontSize='100px';const w=sp.getBoundingClientRect().width;if(w>0)b.style.fontSize=Math.min(240,(b.clientWidth-4)/w*100)+'px';}
fitBig();addEventListener('resize',fitBig);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitBig);setTimeout(fitBig,1500);

/* pinned horizontal gallery + parallax band */
(function(){const sec=$('#gallery'),tr=$('#galtrack'),bar=$('#galbar'),bi=$('#bandimg'),band=$('#band');
  if(reduce){sec.classList.add('static');return;}
  let dist=0;function size(){dist=Math.max(0,tr.scrollWidth-innerWidth);sec.style.height=(innerHeight+dist)+'px';upd();}
  function upd(){const r=sec.getBoundingClientRect(),p=dist?Math.min(1,Math.max(0,-r.top/dist)):0;tr.style.transform='translate3d('+(-p*dist)+'px,0,0)';bar.style.width=(p*100)+'%';
    const b=band.getBoundingClientRect();if(b.bottom>0&&b.top<innerHeight){const k=(b.top+b.height/2-innerHeight/2)/innerHeight;bi.style.transform='translate3d(0,'+(-k*11)+'%,0) scale(1.04)';}}
  addEventListener('scroll',upd,{passive:true});addEventListener('resize',size);addEventListener('load',size);
  $$('img',tr).forEach(i=>i.addEventListener('load',size));size();setTimeout(size,1200);})();



/* dotted world map (static) */
(function(){const svg=$('#mapsvg');if(!svg)return;const D="56,0;58,0;68,0;84,0;86,0;88,0;90,0;96,0;98,0;100,0;102,0;104,0;106,0;108,0;110,0;112,0;114,0;116,0;118,0;120,0;122,0;124,0;126,0;128,0;130,0;132,0;134,0;136,0;138,0;140,0;142,0;144,0;146,0;148,0;182,0;184,0;186,0;190,0;268,0;47,1;53,1;55,1;59,1;61,1;67,1;69,1;75,1;77,1;109,1;111,1;113,1;115,1;117,1;119,1;121,1;123,1;125,1;127,1;129,1;131,1;133,1;135,1;137,1;139,1;141,1;143,1;145,1;147,1;229,1;231,1;233,1;263,1;267,1;269,1;271,1;273,1;275,1;277,1;279,1;281,1;307,1;309,1;44,2;46,2;48,2;50,2;74,2;76,2;112,2;114,2;116,2;118,2;120,2;122,2;124,2;126,2;128,2;130,2;132,2;134,2;136,2;138,2;140,2;142,2;144,2;146,2;224,2;256,2;258,2;260,2;262,2;264,2;266,2;268,2;270,2;272,2;274,2;276,2;278,2;43,3;45,3;47,3;51,3;53,3;55,3;57,3;59,3;61,3;63,3;69,3;71,3;79,3;81,3;83,3;85,3;87,3;89,3;91,3;93,3;113,3;115,3;117,3;119,3;121,3;123,3;125,3;127,3;129,3;131,3;133,3;135,3;137,3;139,3;141,3;143,3;221,3;223,3;237,3;239,3;243,3;245,3;247,3;251,3;253,3;255,3;257,3;259,3;261,3;263,3;265,3;267,3;269,3;271,3;273,3;275,3;277,3;279,3;281,3;283,3;285,3;287,3;289,3;291,3;293,3;295,3;309,3;311,3;313,3;315,3;317,3;6,4,us;8,4,us;10,4,us;12,4,us;14,4,us;16,4,us;18,4,us;20,4,us;22,4,us;24,4,us;38,4;40,4;52,4;54,4;56,4;58,4;60,4;62,4;64,4;66,4;70,4;72,4;74,4;76,4;84,4;86,4;88,4;90,4;92,4;94,4;96,4;98,4;100,4;114,4;116,4;118,4;120,4;122,4;124,4;126,4;128,4;130,4;132,4;134,4;136,4;138,4;140,4;142,4;144,4;190,4;192,4;194,4;196,4;198,4;236,4;238,4;240,4;242,4;244,4;246,4;248,4;250,4;252,4;254,4;256,4;258,4;260,4;262,4;264,4;266,4;268,4;270,4;272,4;274,4;276,4;278,4;280,4;282,4;284,4;286,4;288,4;290,4;292,4;294,4;296,4;298,4;300,4;302,4;304,4;306,4;308,4;310,4;312,4;314,4;316,4;318,4;320,4;322,4;324,4;326,4;3,5,us;5,5,us;7,5,us;9,5,us;11,5,us;13,5,us;15,5,us;17,5,us;19,5,us;21,5,us;23,5,us;25,5,us;27,5,us;29,5;31,5;33,5;35,5;37,5;39,5;41,5;43,5;45,5;47,5;49,5;51,5;61,5;63,5;65,5;71,5;73,5;75,5;77,5;79,5;83,5;85,5;95,5;97,5;99,5;101,5;115,5;117,5;119,5;121,5;123,5;125,5;127,5;129,5;131,5;133,5;135,5;185,5;187,5;189,5;191,5;193,5;195,5;197,5;199,5;201,5;203,5;205,5;207,5;213,5;219,5;221,5;223,5;225,5;227,5;229,5;231,5;233,5;235,5;237,5;239,5;241,5;243,5;245,5;247,5;249,5;251,5;253,5;255,5;257,5;259,5;261,5;263,5;265,5;267,5;269,5;271,5;273,5;275,5;277,5;279,5;281,5;283,5;285,5;287,5;289,5;291,5;293,5;295,5;297,5;299,5;301,5;303,5;305,5;307,5;309,5;311,5;313,5;315,5;317,5;319,5;321,5;323,5;325,5;327,5;329,5;331,5;333,5;335,5;337,5;339,5;341,5;343,5;345,5;347,5;349,5;351,5;2,6,us;4,6,us;6,6,us;8,6,us;10,6,us;12,6,us;14,6,us;16,6,us;18,6,us;20,6,us;22,6,us;24,6,us;26,6,us;28,6;30,6;32,6;34,6;36,6;38,6;40,6;42,6;44,6;46,6;48,6;50,6;52,6;54,6;56,6;58,6;60,6;62,6;64,6;66,6;68,6;70,6;72,6;74,6;76,6;78,6;80,6;94,6;96,6;98,6;102,6;104,6;116,6;118,6;120,6;122,6;124,6;126,6;128,6;130,6;146,6;150,6;152,6;182,6;184,6;186,6;188,6;190,6;192,6;194,6;196,6;198,6;200,6;202,6;210,6;212,6;214,6;216,6;218,6;220,6;222,6;224,6;226,6;228,6;230,6;232,6;234,6;236,6;238,6;240,6;242,6;244,6;246,6;248,6;250,6;252,6;254,6;256,6;258,6;260,6;262,6;264,6;266,6;268,6;270,6;272,6;274,6;276,6;278,6;280,6;282,6;284,6;286,6;288,6;290,6;292,6;294,6;296,6;298,6;300,6;302,6;304,6;306,6;308,6;310,6;312,6;314,6;316,6;318,6;320,6;322,6;324,6;326,6;328,6;330,6;332,6;334,6;336,6;338,6;340,6;342,6;344,6;346,6;348,6;350,6;352,6;354,6;356,6;9,7,us;11,7,us;13,7,us;15,7,us;17,7,us;19,7,us;21,7,us;23,7,us;25,7,us;27,7,us;29,7;31,7;33,7;35,7;37,7;39,7;41,7;43,7;45,7;47,7;49,7;51,7;53,7;55,7;57,7;59,7;61,7;63,7;65,7;67,7;69,7;71,7;73,7;75,7;77,7;83,7;87,7;97,7;99,7;101,7;117,7;119,7;121,7;123,7;125,7;127,7;147,7;149,7;151,7;179,7;181,7;183,7;185,7;187,7;191,7;193,7;195,7;197,7;199,7;201,7;203,7;207,7;209,7;211,7;213,7;215,7;217,7;219,7;221,7;223,7;225,7;227,7;229,7;231,7;233,7;235,7;237,7;239,7;241,7;243,7;245,7;247,7;249,7;251,7;253,7;255,7;257,7;259,7;261,7;263,7;265,7;267,7;269,7;271,7;273,7;275,7;277,7;279,7;281,7;283,7;285,7;287,7;289,7;291,7;293,7;295,7;297,7;299,7;301,7;303,7;305,7;307,7;309,7;311,7;313,7;315,7;317,7;319,7;321,7;323,7;325,7;327,7;329,7;331,7;333,7;335,7;337,7;339,7;341,7;343,7;345,7;4,8,us;6,8,us;8,8,us;10,8,us;12,8,us;14,8,us;16,8,us;18,8,us;20,8,us;22,8,us;24,8,us;26,8,us;28,8;30,8;32,8;34,8;36,8;38,8;40,8;42,8;44,8;46,8;48,8;50,8;52,8;54,8;56,8;58,8;60,8;62,8;64,8;66,8;68,8;70,8;72,8;74,8;88,8;90,8;92,8;94,8;120,8;122,8;124,8;174,8;176,8;178,8;180,8;182,8;184,8;190,8;192,8;194,8;196,8;198,8;200,8;202,8;204,8;206,8;208,8;210,8;212,8;214,8;216,8;218,8;220,8;222,8;224,8;226,8;228,8;230,8;232,8;234,8;236,8;238,8;240,8;242,8;244,8;246,8;248,8;250,8;252,8;254,8;256,8;258,8;260,8;262,8;264,8;266,8;268,8;270,8;272,8;274,8;276,8;278,8;280,8;282,8;284,8;286,8;288,8;290,8;292,8;294,8;296,8;298,8;300,8;302,8;304,8;306,8;308,8;310,8;312,8;314,8;316,8;318,8;320,8;322,8;324,8;326,8;328,8;330,8;334,8;336,8;338,8;340,8;342,8;5,9,us;7,9,us;9,9,us;11,9,us;13,9,us;15,9,us;17,9,us;19,9,us;27,9,us;29,9;31,9;33,9;35,9;37,9;39,9;41,9;43,9;45,9;47,9;49,9;51,9;53,9;55,9;57,9;59,9;61,9;63,9;65,9;67,9;69,9;71,9;73,9;91,9;93,9;95,9;97,9;103,9;175,9;177,9;179,9;181,9;183,9;185,9;191,9;199,9;201,9;203,9;205,9;207,9;209,9;211,9;213,9;215,9;217,9;219,9;221,9;223,9;225,9;227,9;229,9;231,9;233,9;235,9;237,9;239,9;241,9;243,9;245,9;247,9;249,9;251,9;253,9;255,9;257,9;259,9;261,9;263,9;265,9;267,9;269,9;271,9;273,9;275,9;277,9;279,9;281,9;283,9;285,9;287,9;289,9;291,9;293,9;295,9;297,9;299,9;301,9;303,9;305,9;307,9;309,9;311,9;313,9;315,9;317,9;319,9;321,9;331,9;333,9;12,10,us;34,10,us;36,10;38,10;40,10;42,10;44,10;46,10;48,10;50,10;52,10;54,10;56,10;58,10;60,10;62,10;64,10;66,10;68,10;70,10;72,10;74,10;92,10;94,10;96,10;98,10;100,10;102,10;104,10;164,10,uk;180,10;182,10;184,10;194,10;196,10;198,10;200,10;202,10;204,10;206,10;208,10;210,10;212,10;214,10;216,10;218,10;220,10;222,10;224,10;226,10;228,10;230,10;232,10;234,10;236,10;238,10;240,10;242,10;244,10;246,10;248,10;250,10;252,10;254,10;256,10;258,10;260,10;262,10;264,10;266,10;268,10;270,10;272,10;274,10;276,10;278,10;280,10;282,10;284,10;286,10;288,10;290,10;292,10;294,10;296,10;298,10;300,10;302,10;304,10;306,10;308,10;326,10;328,10;330,10;9,11,us;37,11,us;39,11;41,11;43,11;45,11;47,11;49,11;51,11;53,11;55,11;57,11;59,11;61,11;63,11;65,11;67,11;69,11;71,11;73,11;75,11;77,11;79,11;93,11;95,11;97,11;99,11;101,11;103,11;105,11;107,11;163,11,uk;177,11;181,11;191,11;193,11;195,11;197,11;199,11;201,11;203,11;205,11;207,11;209,11;211,11;213,11;215,11;217,11;219,11;221,11;223,11;225,11;227,11;229,11;231,11;233,11;235,11;237,11;239,11;241,11;243,11;245,11;247,11;249,11;251,11;253,11;255,11;257,11;259,11;261,11;263,11;265,11;267,11;269,11;271,11;273,11;275,11;277,11;279,11;281,11;283,11;285,11;287,11;289,11;291,11;293,11;295,11;297,11;299,11;301,11;303,11;305,11;325,11;327,11;329,11;36,12;38,12;40,12;42,12;44,12;46,12;48,12;50,12;52,12;54,12;56,12;58,12;60,12;62,12;64,12;66,12;68,12;70,12;72,12;74,12;76,12;78,12;80,12;82,12;84,12;90,12;92,12;94,12;96,12;98,12;100,12;102,12;104,12;106,12;108,12;110,12;160,12;166,12,uk;178,12;180,12;184,12;186,12;188,12;190,12;192,12;194,12;196,12;198,12;200,12;202,12;204,12;206,12;208,12;210,12;212,12;214,12;216,12;218,12;220,12;222,12;224,12;226,12;228,12;230,12;232,12;234,12;236,12;238,12;240,12;242,12;244,12;246,12;248,12;250,12;252,12;254,12;256,12;258,12;260,12;262,12;264,12;266,12;268,12;270,12;272,12;274,12;276,12;278,12;280,12;282,12;284,12;286,12;288,12;290,12;292,12;294,12;296,12;298,12;300,12;302,12;304,12;308,12;324,12;326,12;328,12;41,13;43,13;45,13;47,13;49,13;51,13;53,13;55,13;57,13;59,13;61,13;63,13;65,13;67,13;69,13;71,13;73,13;75,13;77,13;79,13;81,13;83,13;85,13;91,13;93,13;95,13;97,13;99,13;101,13;103,13;105,13;107,13;109,13;111,13;159,13;163,13,uk;165,13,uk;167,13,uk;169,13,uk;173,13;175,13;177,13;179,13;181,13;183,13;185,13;187,13;189,13;191,13;193,13;195,13;197,13;199,13;201,13;203,13;205,13;207,13;209,13;211,13;213,13;215,13;217,13;219,13;221,13;223,13;225,13;227,13;229,13;231,13;233,13;235,13;237,13;239,13;241,13;243,13;245,13;247,13;249,13;251,13;253,13;255,13;257,13;259,13;261,13;263,13;265,13;267,13;269,13;271,13;273,13;275,13;277,13;279,13;281,13;283,13;285,13;287,13;289,13;291,13;293,13;295,13;297,13;299,13;301,13;303,13;305,13;307,13;309,13;311,13;325,13;40,14;42,14;44,14;46,14;48,14;50,14;52,14;54,14;56,14;58,14;60,14;62,14;64,14;66,14;68,14;70,14;72,14;74,14;76,14;78,14;80,14;82,14;84,14;86,14;88,14;90,14;92,14;94,14;96,14;98,14;100,14;112,14;170,14;172,14;174,14;176,14;178,14;180,14;182,14;184,14;186,14;188,14;190,14;192,14;194,14;196,14;198,14;200,14;202,14;204,14;206,14;208,14;210,14;212,14;214,14;216,14;218,14;220,14;222,14;224,14;226,14;228,14;230,14;232,14;234,14;236,14;238,14;240,14;242,14;244,14;246,14;248,14;250,14;252,14;254,14;256,14;258,14;260,14;262,14;264,14;266,14;268,14;270,14;272,14;274,14;276,14;278,14;280,14;282,14;284,14;286,14;288,14;290,14;292,14;294,14;296,14;298,14;300,14;302,14;304,14;306,14;308,14;312,14;47,15,us;49,15,us;51,15,us;53,15,us;55,15,us;57,15,us;59,15,us;61,15,us;63,15,us;65,15,us;67,15,us;69,15,us;71,15,us;73,15,us;75,15,us;77,15,us;79,15,us;81,15;83,15;85,15;87,15;89,15;91,15;93,15;95,15;97,15;99,15;101,15;109,15;111,15;113,15;115,15;165,15;167,15;169,15;171,15;173,15;175,15;177,15;179,15;181,15;183,15;185,15;187,15;189,15;191,15;193,15;195,15;197,15;199,15;201,15;203,15;205,15;207,15;209,15;211,15;213,15;215,15;217,15;219,15;221,15;223,15;225,15;227,15;229,15;231,15;233,15;235,15;237,15;239,15;241,15;243,15;245,15;247,15;249,15;251,15;253,15;255,15;257,15;259,15;261,15;263,15;265,15;267,15;269,15;271,15;273,15;275,15;277,15;279,15;281,15;283,15;285,15;287,15;289,15;291,15;293,15;295,15;297,15;299,15;301,15;303,15;305,15;307,15;46,16,us;48,16,us;50,16,us;52,16,us;54,16,us;56,16,us;58,16,us;60,16,us;62,16,us;64,16,us;66,16,us;68,16,us;70,16,us;72,16,us;74,16,us;76,16,us;78,16,us;80,16,us;82,16,us;84,16,us;86,16;88,16;90,16;92,16;94,16;96,16;98,16,us;100,16,us;102,16;104,16;108,16;168,16;170,16;172,16;174,16;176,16;178,16;180,16;182,16;184,16;186,16;188,16;190,16;192,16;194,16;196,16;198,16;202,16;206,16;208,16;210,16;212,16;214,16;216,16;222,16;224,16;226,16;228,16;230,16;232,16;234,16;236,16;238,16;240,16;242,16;244,16;246,16;248,16;250,16;252,16;254,16;256,16;258,16;260,16;262,16;264,16;266,16;268,16;270,16;272,16;274,16;276,16;278,16;280,16;282,16;284,16;286,16;288,16;290,16;292,16;294,16;296,16;298,16;300,16;302,16;304,16;45,17,us;47,17,us;49,17,us;51,17,us;53,17,us;55,17,us;57,17,us;59,17,us;61,17,us;63,17,us;65,17,us;67,17,us;69,17,us;71,17,us;73,17,us;75,17,us;77,17,us;79,17,us;81,17,us;83,17,us;85,17,us;87,17;89,17;91,17;93,17,us;95,17,us;97,17,us;103,17;167,17;169,17;171,17;173,17;175,17;179,17;185,17;187,17;189,17;191,17;193,17;195,17;209,17;211,17;213,17;215,17;219,17;221,17;223,17;225,17;227,17;229,17;231,17;233,17;235,17;237,17;239,17;241,17;243,17;245,17;247,17;249,17;251,17;253,17;255,17;257,17;259,17;261,17;263,17;265,17;267,17;269,17;271,17;273,17;275,17;277,17;279,17;281,17;283,17;285,17;287,17;289,17;291,17;293,17;295,17;297,17;299,17;301,17;303,17;311,17;313,17;44,18,us;46,18,us;48,18,us;50,18,us;52,18,us;54,18,us;56,18,us;58,18,us;60,18,us;62,18,us;64,18,us;66,18,us;68,18,us;70,18,us;72,18,us;74,18,us;76,18,us;78,18,us;80,18,us;82,18,us;84,18,us;86,18;88,18,us;90,18,us;92,18,us;94,18,us;96,18,us;98,18,us;160,18;162,18;164,18;166,18;168,18;170,18;180,18;182,18;188,18;190,18;192,18;194,18;202,18;210,18;212,18;214,18;216,18;222,18;224,18;226,18;228,18;230,18;232,18;234,18;236,18;238,18;240,18;242,18;244,18;246,18;248,18;250,18;252,18;254,18;256,18;258,18;260,18;262,18;264,18;266,18;268,18;270,18;272,18;274,18;276,18;278,18;280,18;282,18;284,18;286,18;288,18;290,18;292,18;294,18;296,18;298,18;308,18;45,19,us;47,19,us;49,19,us;51,19,us;53,19,us;55,19,us;57,19,us;59,19,us;61,19,us;63,19,us;65,19,us;67,19,us;69,19,us;71,19,us;73,19,us;75,19,us;77,19,us;79,19,us;81,19,us;83,19,us;85,19,us;87,19,us;89,19,us;91,19,us;93,19,us;159,19;161,19;163,19;165,19;167,19;177,19;189,19;195,19;197,19;199,19;201,19;203,19;205,19;207,19;209,19;211,19;213,19;215,19;217,19;223,19;225,19;227,19;229,19;231,19;233,19;235,19;237,19;239,19;241,19;243,19;245,19;247,19;249,19;251,19;253,19;255,19;257,19;259,19;261,19;263,19;265,19;267,19;269,19;271,19;273,19;275,19;277,19;279,19;281,19;283,19;285,19;287,19;291,19;293,19;295,19;309,19;46,20,us;48,20,us;50,20,us;52,20,us;54,20,us;56,20,us;58,20,us;60,20,us;62,20,us;64,20,us;66,20,us;68,20,us;70,20,us;72,20,us;74,20,us;76,20,us;78,20,us;80,20,us;82,20,us;84,20,us;86,20,us;88,20,us;90,20,us;160,20;162,20;164,20;166,20;182,20;184,20;190,20;192,20;196,20;198,20;200,20;202,20;204,20;206,20;208,20;210,20;212,20;214,20;216,20;222,20;224,20;226,20;228,20;230,20;232,20;234,20;236,20;238,20;240,20;242,20;244,20;246,20;248,20;250,20;252,20;254,20;256,20;258,20;260,20;262,20;264,20;266,20;268,20;270,20;272,20;274,20;276,20;278,20;280,20;282,20;284,20;286,20;294,20;296,20;308,20;47,21,us;49,21,us;51,21,us;53,21,us;55,21,us;57,21,us;59,21,us;61,21,us;63,21,us;65,21,us;67,21,us;69,21,us;71,21,us;73,21,us;75,21,us;77,21,us;79,21,us;81,21,us;83,21,us;85,21,us;87,21,us;89,21,us;91,21,us;169,21;171,21;173,21;175,21;177,21;205,21;207,21;209,21;211,21;213,21;215,21;217,21;219,21;221,21;223,21;225,21;227,21;229,21;231,21;233,21;235,21;237,21;239,21;241,21;243,21;245,21;247,21;249,21;251,21;253,21;255,21;257,21;259,21;261,21;263,21;265,21;267,21;269,21;271,21;273,21;275,21;277,21;279,21;281,21;283,21;285,21;287,21;295,21;297,21;305,21;307,21;50,22,us;52,22,us;54,22,us;56,22,us;58,22,us;60,22,us;62,22,us;64,22,us;66,22,us;68,22,us;70,22,us;72,22,us;74,22,us;76,22,us;78,22,us;80,22,us;82,22,us;84,22,us;86,22,us;88,22,us;90,22,us;162,22;164,22;166,22;168,22;170,22;172,22;174,22;176,22;178,22;204,22;206,22;208,22;210,22;212,22;214,22;216,22;218,22;220,22;222,22;224,22;226,22;228,22;230,22;232,22;234,22;236,22;238,22;240,22;242,22,in;244,22,in;246,22,in;248,22;250,22;252,22;254,22;256,22;258,22;260,22;262,22;264,22;266,22;268,22;270,22;272,22;274,22;276,22;278,22;280,22;282,22;284,22;286,22;288,22;300,22;302,22;304,22;53,23;55,23,us;57,23,us;59,23,us;61,23,us;63,23,us;65,23,us;67,23,us;69,23,us;71,23,us;73,23,us;75,23,us;77,23,us;79,23,us;81,23,us;83,23,us;85,23,us;87,23,us;159,23;161,23;163,23;165,23;167,23;169,23;171,23;173,23;175,23;177,23;179,23;181,23;183,23;189,23;191,23;203,23;205,23;207,23;209,23;211,23;213,23;215,23;217,23;219,23;221,23;223,23;225,23;227,23;229,23;231,23;233,23;235,23;237,23;239,23;241,23;243,23,in;245,23,in;247,23;249,23;251,23;253,23;255,23;257,23;259,23;261,23;263,23;265,23;267,23;269,23;271,23;273,23;275,23;277,23;279,23;281,23;283,23;285,23;287,23;289,23;299,23;56,24;58,24;60,24;62,24;64,24,us;66,24,us;68,24,us;70,24,us;72,24,us;74,24,us;76,24,us;78,24,us;86,24,us;160,24;162,24;164,24;166,24;168,24;170,24;172,24;174,24;176,24;178,24;180,24;182,24;184,24;186,24;188,24;190,24;192,24;194,24;196,24;198,24;200,24;202,24;204,24;206,24;208,24;210,24;212,24;214,24;216,24;220,24;222,24;224,24;226,24;228,24;230,24;232,24;234,24;236,24;238,24;240,24;242,24,in;244,24,in;246,24,in;248,24,in;250,24;252,24;254,24;256,24;258,24;260,24;262,24;264,24;266,24;268,24;270,24;272,24;274,24;276,24;278,24;280,24;282,24;284,24;286,24;288,24;55,25;57,25;59,25;61,25;63,25;65,25;67,25;69,25,us;71,25,us;87,25,us;157,25;159,25;161,25;163,25;165,25;167,25;169,25;171,25;173,25;175,25;177,25;179,25;181,25;183,25;185,25;187,25;189,25;191,25;193,25;195,25;197,25;199,25;201,25;205,25;207,25;209,25;211,25;213,25;215,25;221,25;223,25;225,25;227,25;229,25;231,25;233,25;235,25;237,25;239,25;241,25,in;243,25,in;245,25,in;247,25,in;249,25,in;251,25;253,25;255,25;257,25;259,25;261,25,in;263,25,in;265,25,in;267,25;269,25;271,25;273,25;275,25;277,25;279,25;281,25;283,25;285,25;287,25;289,25;56,26;60,26;62,26;64,26;66,26;68,26;70,26,us;154,26;156,26;158,26;160,26;162,26;164,26;166,26;168,26;170,26;172,26;174,26;176,26;178,26;180,26;182,26;184,26;186,26;188,26;190,26;192,26;194,26;196,26;198,26;200,26;202,26;206,26;208,26;210,26;212,26;214,26;216,26;218,26;226,26;228,26;230,26;232,26;234,26;236,26;238,26;240,26,in;242,26,in;244,26,in;246,26,in;248,26,in;250,26,in;252,26,in;254,26,in;256,26,in;258,26,in;260,26,in;262,26,in;264,26;266,26;268,26;270,26;272,26;274,26;276,26;278,26;280,26;282,26;284,26;286,26;61,27;63,27;65,27;67,27;69,27;153,27;155,27;157,27;159,27;161,27;163,27;165,27;167,27;169,27;171,27;173,27;175,27;177,27;179,27;181,27;183,27;185,27;187,27;189,27;191,27;193,27;195,27;197,27;199,27;201,27;203,27;207,27;209,27;211,27;213,27;215,27;217,27;219,27;221,27;223,27;225,27;237,27,in;239,27,in;241,27,in;243,27,in;245,27,in;247,27,in;249,27,in;251,27,in;253,27,in;255,27,in;257,27;259,27;261,27,in;263,27;265,27;267,27;269,27;271,27;273,27;275,27;277,27;279,27;281,27;283,27;285,27;289,27;64,28;66,28;68,28;70,28;84,28;88,28;90,28;152,28;154,28;156,28;158,28;160,28;162,28;164,28;166,28;168,28;170,28;172,28;174,28;176,28;178,28;180,28;182,28;184,28;186,28;188,28;190,28;192,28;194,28;196,28;198,28;200,28;202,28;204,28;208,28;210,28;212,28;214,28;216,28;218,28;220,28;222,28;224,28;226,28;238,28,in;240,28,in;242,28,in;244,28,in;246,28,in;248,28,in;250,28,in;252,28,in;254,28,in;256,28,in;258,28;260,28;262,28;264,28;266,28;268,28;270,28;272,28;274,28;276,28;278,28;280,28;63,29;65,29;67,29;69,29;71,29;79,29;91,29;93,29;153,29;155,29;157,29;159,29;161,29;163,29;165,29;167,29;169,29;171,29;173,29;175,29;177,29;179,29;181,29;183,29;185,29;187,29;189,29;191,29;193,29;195,29;197,29;199,29;201,29;203,29;205,29;209,29;211,29;213,29;215,29;217,29;219,29;221,29;223,29;225,29;241,29,in;243,29,in;245,29,in;247,29,in;249,29,in;251,29,in;253,29,in;261,29;263,29;265,29;267,29;269,29;271,29;273,29;66,30;68,30;70,30;72,30;74,30;76,30;78,30;102,30;152,30;154,30;156,30;158,30;160,30;162,30;164,30;166,30;168,30;170,30;172,30;174,30;176,30;178,30;180,30;182,30;184,30;186,30;188,30;190,30;192,30;194,30;196,30;198,30;200,30;202,30;204,30;206,30;210,30;212,30;214,30;216,30;218,30;220,30;222,30;224,30;242,30,in;244,30,in;246,30,in;248,30,in;250,30,in;264,30;266,30;268,30;270,30;272,30;274,30;290,30;71,31;75,31;77,31;79,31;153,31;155,31;157,31;159,31;161,31;163,31;165,31;167,31;169,31;171,31;173,31;175,31;177,31;179,31;181,31;183,31;185,31;187,31;189,31;191,31;193,31;195,31;197,31;199,31;201,31;203,31;205,31;207,31;211,31;213,31;215,31;217,31;219,31;243,31,in;245,31,in;247,31,in;263,31;267,31;269,31;271,31;273,31;275,31;289,31;78,32;80,32;82,32;84,32;152,32;154,32;156,32;158,32;160,32;162,32;164,32;166,32;168,32;170,32;172,32;174,32;176,32;178,32;180,32;182,32;184,32;186,32;188,32;190,32;192,32;194,32;196,32;198,32;200,32;202,32;204,32;206,32;208,32;212,32;214,32;216,32;244,32,in;246,32,in;248,32,in;268,32;270,32;272,32;274,32;276,32;290,32;83,33;153,33;155,33;157,33;159,33;161,33;163,33;165,33;167,33;169,33;171,33;173,33;175,33;177,33;179,33;181,33;183,33;185,33;187,33;189,33;191,33;193,33;195,33;197,33;199,33;201,33;203,33;205,33;207,33;209,33;211,33;219,33;245,33,in;247,33,in;267,33;271,33;273,33;275,33;277,33;293,33;84,34;94,34;96,34;98,34;100,34;102,34;104,34;154,34;156,34;158,34;160,34;162,34;164,34;166,34;168,34;170,34;172,34;174,34;176,34;178,34;180,34;182,34;184,34;186,34;188,34;190,34;192,34;194,34;196,34;198,34;200,34;202,34;204,34;206,34;208,34;210,34;212,34;214,34;216,34;218,34;246,34,in;274,34;87,35;91,35;93,35;95,35;97,35;99,35;101,35;103,35;105,35;107,35;155,35;157,35;159,35;161,35;163,35;165,35;167,35;169,35;171,35;173,35;175,35;177,35;179,35;181,35;183,35;185,35;187,35;189,35;191,35;193,35;195,35;197,35;199,35;201,35;203,35;205,35;207,35;209,35;211,35;213,35;215,35;217,35;249,35;267,35;291,35;293,35;92,36;94,36;96,36;98,36;100,36;102,36;104,36;106,36;108,36;110,36;158,36;160,36;162,36;164,36;166,36;168,36;174,36;176,36;178,36;180,36;182,36;184,36;186,36;188,36;190,36;192,36;194,36;196,36;198,36;200,36;202,36;204,36;206,36;208,36;210,36;212,36;214,36;216,36;270,36;91,37;93,37;95,37;97,37;99,37;101,37;103,37;105,37;107,37;109,37;111,37;113,37;115,37;177,37;179,37;181,37;183,37;185,37;187,37;189,37;191,37;193,37;195,37;197,37;199,37;201,37;203,37,af;205,37,af;207,37;209,37,af;211,37;213,37;215,37;265,37;269,37;271,37;283,37;285,37;90,38;92,38;94,38;96,38;98,38;100,38;102,38;104,38;106,38;108,38;110,38;112,38;114,38;116,38;178,38;180,38;182,38;184,38;186,38;188,38;190,38;192,38;194,38;196,38;198,38;200,38;202,38;204,38,af;206,38,af;208,38,af;210,38;212,38;268,38;272,38;280,38;282,38;284,38;89,39;91,39;93,39;95,39;97,39;99,39;101,39;103,39;105,39;107,39;109,39;111,39;113,39;115,39;117,39;179,39;181,39;183,39;185,39;187,39;189,39;191,39;193,39;195,39;197,39;199,39;201,39;203,39,af;205,39,af;207,39,af;209,39;269,39;271,39;279,39;281,39;283,39;285,39;88,40;90,40;92,40;94,40;96,40;98,40;100,40;102,40;104,40;106,40;108,40;110,40;112,40;114,40;116,40;118,40;120,40;122,40;178,40;180,40;182,40;184,40;186,40;188,40;190,40;192,40;194,40;196,40;198,40;200,40,af;202,40,af;204,40,af;206,40,af;208,40,af;270,40;272,40;280,40;282,40;284,40;288,40;302,40;306,40;87,41;89,41;91,41;93,41;95,41;97,41;99,41;101,41;103,41;105,41;107,41;109,41;111,41;113,41;115,41;117,41;119,41;121,41;123,41;125,41;127,41;129,41;181,41;183,41;185,41;187,41;189,41;191,41;193,41;195,41;197,41;199,41,af;201,41,af;203,41,af;205,41,af;207,41,af;271,41;273,41;283,41;301,41;303,41;305,41;307,41;309,41;311,41;321,41;88,42;90,42;92,42;94,42;96,42;98,42;100,42;102,42;104,42;106,42;108,42;110,42;112,42;114,42;116,42;118,42;120,42;122,42;124,42;126,42;128,42;130,42;132,42;182,42;184,42;186,42;188,42;190,42;192,42;194,42;196,42;198,42,af;200,42,af;202,42,af;204,42,af;206,42,af;274,42;308,42;310,42;312,42;314,42;318,42;89,43;91,43;93,43;95,43;97,43;99,43;101,43;103,43;105,43;107,43;109,43;111,43;113,43;115,43;117,43;119,43;121,43;123,43;125,43;127,43;129,43;131,43;133,43;183,43;185,43;187,43;189,43;191,43;193,43;195,43;197,43;199,43,af;201,43,af;203,43,af;205,43,af;207,43,af;279,43;281,43;307,43;309,43;311,43;315,43;327,43;90,44;92,44;94,44;96,44;98,44;100,44;102,44;104,44;106,44;108,44;110,44;112,44;114,44;116,44;118,44;120,44;122,44;124,44;126,44;128,44;130,44;132,44;182,44;184,44;186,44;188,44;190,44;192,44;194,44;196,44;198,44;200,44;202,44;204,44,af;206,44,af;288,44;292,44;316,44;318,44;91,45;93,45;95,45;97,45;99,45;101,45;103,45;105,45;107,45;109,45;111,45;113,45;115,45;117,45;119,45;121,45;123,45;125,45;127,45;129,45;183,45;185,45;187,45;189,45;191,45;193,45;195,45;197,45;199,45;201,45;203,45;205,45;207,45;301,45,au;311,45,au;92,46;94,46;96,46;98,46;100,46;102,46;104,46;106,46;108,46;110,46;112,46;114,46;116,46;118,46;120,46;122,46;124,46;126,46;128,46;182,46;184,46;186,46;188,46;190,46;192,46;194,46;196,46;198,46;200,46;202,46;204,46;206,46;208,46;216,46;218,46;298,46,au;300,46,au;302,46,au;310,46,au;95,47;97,47;99,47;101,47;103,47;105,47;107,47;109,47;111,47;113,47;115,47;117,47;119,47;121,47;123,47;125,47;127,47;129,47;181,47;183,47;185,47;187,47;189,47;191,47;193,47;195,47;197,47;199,47;201,47;203,47;205,47;207,47;215,47;217,47;293,47,au;295,47,au;297,47,au;299,47,au;301,47,au;303,47,au;305,47,au;311,47,au;313,47,au;98,48;100,48;102,48;104,48;106,48;108,48;110,48;112,48;114,48;116,48;118,48;120,48;122,48;124,48;126,48;128,48;180,48;182,48;184,48;186,48;188,48;190,48;192,48;194,48;196,48;198,48;200,48;202,48;204,48;214,48;216,48;292,48,au;294,48,au;296,48,au;298,48,au;300,48,au;302,48,au;304,48,au;306,48,au;308,48,au;310,48,au;312,48,au;314,48,au;346,48;99,49;101,49;103,49;105,49;107,49;109,49;111,49;113,49;115,49;117,49;119,49;121,49;123,49;125,49;127,49;181,49;183,49;185,49;187,49;189,49;191,49;193,49;195,49;197,49;199,49;201,49;213,49;215,49;289,49,au;291,49,au;293,49,au;295,49,au;297,49,au;299,49,au;301,49,au;303,49,au;305,49,au;307,49,au;309,49,au;311,49,au;313,49,au;315,49,au;98,50;100,50;102,50;104,50;106,50;108,50;110,50;112,50;114,50;116,50;118,50;120,50;122,50;124,50;126,50;184,50;186,50;188,50;190,50;192,50;194,50;196,50;198,50;200,50;202,50;212,50;214,50;216,50;284,50,au;286,50,au;288,50,au;290,50,au;292,50,au;294,50,au;296,50,au;298,50,au;300,50,au;302,50,au;304,50,au;306,50,au;308,50,au;310,50,au;312,50,au;314,50,au;316,50,au;334,50;99,51;101,51;103,51;105,51;107,51;109,51;111,51;113,51;115,51;117,51;119,51;121,51;183,51;185,51;187,51;189,51;191,51;193,51;195,51,af;197,51,af;199,51,af;201,51;203,51;213,51;215,51;283,51,au;285,51,au;287,51,au;289,51,au;291,51,au;293,51,au;295,51,au;297,51,au;299,51,au;301,51,au;303,51,au;305,51,au;307,51,au;309,51,au;311,51,au;313,51,au;315,51,au;317,51,au;319,51,au;98,52;100,52;102,52;104,52;106,52;108,52;110,52;112,52;114,52;116,52;118,52;184,52;186,52;188,52,af;190,52;192,52,af;194,52,af;196,52,af;198,52,af;200,52;282,52,au;284,52,au;286,52,au;288,52,au;290,52,au;292,52,au;294,52,au;296,52,au;298,52,au;300,52,au;302,52,au;304,52,au;306,52,au;308,52,au;310,52,au;312,52,au;314,52,au;316,52,au;318,52,au;320,52,au;97,53;99,53;101,53;103,53;105,53;107,53;109,53;111,53;113,53;115,53;117,53;119,53;185,53;187,53;189,53,af;191,53,af;193,53,af;195,53,af;197,53,af;199,53,af;283,53,au;285,53,au;287,53,au;289,53,au;291,53,au;293,53,au;295,53,au;297,53,au;299,53,au;301,53,au;303,53,au;305,53,au;307,53,au;309,53,au;311,53,au;313,53,au;315,53,au;317,53,au;319,53,au;321,53,au;98,54;100,54;102,54;104,54;106,54;108,54;110,54;112,54;114,54;116,54;186,54,af;188,54,af;190,54,af;192,54,af;194,54,af;196,54;198,54,af;284,54,au;286,54,au;288,54,au;290,54,au;292,54,au;294,54,au;296,54,au;298,54,au;300,54,au;302,54,au;304,54,au;306,54,au;308,54,au;310,54,au;312,54,au;314,54,au;316,54,au;318,54,au;320,54,au;97,55;99,55;101,55;103,55;105,55;107,55;109,55;111,55;113,55;115,55;187,55,af;189,55,af;191,55,af;193,55,af;195,55,af;197,55,af;285,55,au;287,55,au;289,55,au;291,55,au;293,55,au;295,55,au;301,55,au;303,55,au;305,55,au;307,55,au;309,55,au;311,55,au;313,55,au;315,55,au;317,55,au;319,55,au;98,56;100,56;102,56;104,56;106,56;108,56;110,56;112,56;114,56;188,56,af;190,56,af;284,56,au;286,56,au;304,56,au;306,56,au;308,56,au;310,56,au;312,56,au;314,56,au;316,56,au;318,56,au;97,57;99,57;101,57;103,57;105,57;107,57;109,57;309,57,au;311,57,au;313,57,au;315,57,au;317,57,au;96,58;98,58;100,58;102,58;104,58;106,58;108,58;110,58;310,58,au;312,58,au;314,58,au;344,58;346,58;95,59;97,59;99,59;101,59;103,59;105,59;343,59;94,60;96,60;98,60;100,60;102,60;314,60,au;316,60,au;340,60;342,60;95,61;97,61;99,61;101,61;337,61;339,61;94,62;96,62;98,62;100,62;336,62;338,62;93,63;95,63;97,63;99,63;101,63;94,64;96,64;98,64;93,65;95,65;97,65;99,65;107,65;109,65;96,66;98,66;100,66";
  const P=(la,lo)=>[(lo+168)/2*10,(78-la)/2*10];
  let h='';D.split(';').forEach(t=>{const a=t.split(','),x=(+a[0])*5,y=(+a[1])*10,k=a[2]||'';h+='<circle class="d'+(k?(k==='in'?' k hqk':' k'):'')+'" cx="'+x+'" cy="'+y+'" r="3.4"/>';});
  const hq=P(22.3,70.8);[[51.5,-0.1],[-33.9,151.2],[40.7,-74.0],[-1.3,36.8]].forEach(([la,lo])=>{const p=P(la,lo),mx=(hq[0]+p[0])/2,my=Math.min(hq[1],p[1])-Math.abs(hq[0]-p[0])*.22;h+='<path class="arc" d="M'+hq[0]+' '+hq[1]+' Q'+mx+' '+my+' '+p[0]+' '+p[1]+'"/>';});
  svg.innerHTML=h;
  $$('.pin').forEach(p=>{p.style.setProperty('--px',p.style.getPropertyValue('--x'));p.style.setProperty('--py',p.style.getPropertyValue('--y'));});})();

/* clocks */
function clocks(){$$('.clk').forEach(el=>{try{el.textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:el.dataset.tz}).format(new Date());}catch(e){}});}
clocks();setInterval(clocks,1000);

/* copy buttons */
$$('.cp').forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.copy;
  const ok=()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1500);};
  const fb=()=>{const r=document.createRange();r.selectNodeContents(b.previousElementSibling);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Selected';};
  try{navigator.clipboard.writeText(v).then(ok,fb);}catch(e){fb();}}));

/* enquiry -> email (primary) or WhatsApp (direct), no backend */
const F=id=>{const el=$('#f-'+id);return el?el.value.trim():'';}, goWa=$('#go-wa'), goMail=$('#go-mail'), err=$('#err');
const FIELDS=[['name','Name'],['phone','Phone / WhatsApp'],['email','Email'],['type','Event type'],['date','Event date'],['place','City and country'],['crowd','Expected audience'],['dur','Event duration'],['msg','Additional details']];
function text(){const L=['Namaste Bhatt Sound,','I would like to enquire about sound for an event.',''];FIELDS.forEach(([k,l])=>{if(F(k))L.push(l+': '+F(k));});return L.join('\n');}
function sync(){const any=FIELDS.some(([k])=>F(k));const t=encodeURIComponent(text());
  goWa.href='https://wa.me/'+WA+(any?'?text='+t:'?text='+encodeURIComponent('Namaste Bhatt Sound, I would like to discuss sound for an event.'));
  goMail.href='mailto:'+MAIL+'?subject='+encodeURIComponent('Event enquiry'+(F('type')?': '+F('type'):'')+(F('name')?' ('+F('name')+')':''))+'&body='+t;}
$('#enq').addEventListener('input',()=>{err.textContent='';sync();});
$('#enq').addEventListener('submit',e=>e.preventDefault());
goMail.addEventListener('click',e=>{sync();
  if(!F('name')||!F('phone')){e.preventDefault();err.textContent='Please add your name and phone number so we can get back to you.';$(F('name')?'#f-phone':'#f-name').focus();}});
goWa.addEventListener('click',sync);
sync();
})();
