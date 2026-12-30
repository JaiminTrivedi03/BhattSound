/* Bhatt Sound — bhattsound.com
   Shared by the home page and /australia/. Every feature checks that its elements exist, so each page only runs what it has.
   Loader, scroll reveal, cymatic hero (three.js), Kathakar slider, pandal scene, gallery + lightbox, testimonial videos,
   world / Australia maps, Instagram slot, copy buttons, enquiry form (email + WhatsApp, no backend). */
(function(){
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>[...(r||document).querySelectorAll(s)];
const root=document.documentElement, app=$('#app');
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
root.classList.add('js');

/* ---------- contact details (one place to change them) ---------- */
/* India by default; the Australia page sets its own on <body data-wa data-mail> */
const WA=document.body.dataset.wa||'919825079373', MAIL=document.body.dataset.mail||'bhattsound@gmail.com';

/* ---------- Instagram ----------
   A live feed needs either post links or a feed widget. Paste public post links here, e.g.
   'https://www.instagram.com/p/XXXXXXXX/', and they appear under the Instagram card. */

/* ---------- logo clones ---------- */
const logo=$('#loader .logo');
if(logo)$$('[data-logo]').forEach(el=>el.appendChild(logo.cloneNode(true)));

/* ---------- loader ---------- */
(function(){
  const ld=$('#loader'),ldeq=$('#ldeq'),ldhz=$('#ldhz');
  const ready=()=>{app&&app.classList.add('ready');};
  if(!ld){ready();return;}
  if(ldeq)for(let i=0;i<34;i++){const b=document.createElement('i');b.style.setProperty('--k',i);b.style.setProperty('--h',(30+Math.abs(Math.sin(i*1.7))*70)+'%');ldeq.appendChild(b);}
  const t0=performance.now(), DUR=reduce?200:(+ld.dataset.dur||2500);
  (function tick(){const p=Math.min(1,(performance.now()-t0)/DUR);if(ldhz)ldhz.textContent=Math.round(20*Math.pow(1000,p)).toLocaleString('en-IN');
    if(p<1)requestAnimationFrame(tick);else{ld.classList.add('done');ready();setTimeout(()=>ld.hidden=true,1400);}})();
  setTimeout(()=>{ld.classList.add('done');ready();},DUR+800);
})();

/* Speed: everything below runs just after the first paint, so the page shows before the heavier set-up work. */
async function afterPaint(){
const pause=()=>new Promise(r=>setTimeout(r,0));
/* ---------- marquee ---------- */
(function(){const mq=$('#mq');if(!mq)return;
  const items=mq.dataset.items?mq.dataset.items.split('|'):['Katha & Spiritual Discourses','Bhajans','Lok Sangeet','Dayro','Concerts & Live Music','Corporate Events','Public Meetings','Weddings','Fairs & Sports'];
  const span=t=>{const s=document.createElement('span');s.textContent=t;return s;};
  [...items,...items].forEach(t=>mq.appendChild(span(t)));})();

await pause();
/* ---------- reveal on scroll ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px'});
$$('.rv').forEach(el=>io.observe(el));

await pause();
/* ---------- scroll state ---------- */
const nav=$('#nav'), bar=$('#bar'), hero=$('#top'), story=$('#story'), steps=$$('.step'), hzEl=$('#hz');
let heroP=0, storyP=0, heroVisible=true, storyVisible=false;
function onScroll(){
  const y=scrollY, vh=innerHeight, max=document.documentElement.scrollHeight-vh;
  if(nav)nav.classList.toggle('solid',y>40);
  if(bar)bar.style.width=(max>0?y/max*100:0)+'%';
  if(hero)heroP=Math.min(1,Math.max(0,y/(hero.offsetHeight||1)));
  if(story){const r=story.getBoundingClientRect();
    storyP=Math.min(1,Math.max(0,(vh*0.55-r.top)/(r.height-vh*0.4)));
    let cur=0;steps.forEach((s,i)=>{const b=s.getBoundingClientRect();if(b.top<vh*0.62)cur=i;});
    steps.forEach((s,i)=>s.classList.toggle('on',i===cur&&r.top<vh*0.7));}
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
if(hero)new IntersectionObserver(e=>heroVisible=e[0].isIntersecting).observe(hero);
if(story)new IntersectionObserver(e=>storyVisible=e[0].isIntersecting).observe(story);

await pause();
/* ---------- drone (starts only from the button) ---------- */
let ac=null, master=null, sndOn=false;
(function(){const sb=$('#sndbtn');if(!sb)return;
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
});})();

await pause();
/* ---------- cymatic plate (three.js) ----------
   For speed, three.js is not loaded with the page. On wide screens a still frame of the plate (img/hero-plate-d.webp) shows
   at once; the live plate loads on the visitor's first scroll, touch, mouse move or key press and fades in over it. */
function plateInit(){
  const cv=$('#plate');if(!cv||!window.THREE)return;
  let renderer;try{renderer=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});}catch(e){return;}
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(38,1,.1,30), G=new THREE.Group();scene.add(G);
  const small=innerWidth<700, N=small?26000:60000;
  const pos=new Float32Array(N*3), rnd=new Float32Array(N), jit=new Float32Array(N*2);
  for(let i=0;i<N;i++){const r=Math.sqrt(Math.random()),a=Math.random()*6.2832;pos[i*3]=Math.cos(a)*r;pos[i*3+1]=Math.sin(a)*r;rnd[i]=Math.random();
    const ja=Math.random()*6.2832,jr=Math.random();jit[i*2]=Math.cos(ja)*jr;jit[i*2+1]=Math.sin(ja)*jr;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aR',new THREE.BufferAttribute(rnd,1));g.setAttribute('aJ',new THREE.BufferAttribute(jit,2));
  const U={uT:{value:0},uNa:{value:2},uNb:{value:3},uMa:{value:.8},uMb:{value:.15},uBlend:{value:0},uShake:{value:0},uPx:{value:1},uGain:{value:1}};
  /* sand travels to the nodal lines of the standing wave, then re-forms when the "frequency" changes */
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
    const wide=w>860;G.position.set(wide?Math.min(2.4,.75+cam.aspect*.85):0,wide?.05:.85,0);G.scale.setScalar(wide?.95:Math.min(1,.5+cam.aspect*.7));
    U.uPx.value=h*.0118*dpr;}
  size();addEventListener('resize',size);

  /* mode sequence: [n, mix]  (mix 0 = square Chladni figure, 1 = eight-petal mandala) */
  const MODES=[[2,.85],[3,.12],[4,.9],[5,.3],[3.5,.95],[6,.2],[5,.85],[7,.5]];
  let mi=0, tChange=0, HOLD=3.4, MORPH=1.5, hzShown=108;
  const c0=performance.now();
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
    const hz=(A[0]+(Bm[0]-A[0])*bl+sc)*54;hzShown+=(hz-hzShown)*.12;if(hzEl)hzEl.textContent=Math.round(hzShown);
    rings.forEach(l=>{const a=t-l.userData.t;if(l.userData.t<0||a<0||a>1.8){l.material.opacity=0;return;}const k=a/1.8;l.scale.setScalar(1+k*1.5);l.position.z=k*.25;l.material.opacity=.9*(1-k)*(1-k);});
    const orb=reduce?0:t*.09;
    cam.position.set(Math.sin(orb)*.4+mx*.6,-2.2+my*.35,1.8-heroP*.55+Math.sin(orb*1.7)*.08);cam.lookAt(G.position.x*.22,.14,0);
    G.rotation.z=(reduce?0:t*.035)+heroP*.9;
    renderer.render(scene,cam);
    if(!loop.shown){loop.shown=1;if(hero)hero.classList.add('plate-live');}})();
}
(function(){const cv=$('#plate');if(!cv||reduce)return;
  const EV=['pointermove','pointerdown','touchstart','wheel','scroll','keydown'], opt={passive:true};let go=false;
  function start(){if(go)return;go=true;EV.forEach(e=>removeEventListener(e,start,opt));
    if(window.THREE){plateInit();return;}
    const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';sc.async=true;
    sc.onload=plateInit;document.head.appendChild(sc);}
  EV.forEach(e=>addEventListener(e,start,opt));})();

await pause();
/* ---------- mobile menu: the hamburger opens a list of every section on the page ---------- */
(function(){
  const btn=$('.burger'), menu=$('#mnav'); if(!btn||!menu)return;
  const root=document.documentElement, isOpen=()=>root.classList.contains('menu-open');
  const set=open=>{root.classList.toggle('menu-open',open);btn.setAttribute('aria-expanded',open);btn.setAttribute('aria-label',open?'Close menu':'Open menu');menu.setAttribute('aria-hidden',!open);
    if(open){menu.removeAttribute('inert');const f=menu.querySelector('a');if(f)f.focus({preventScroll:true});}else menu.setAttribute('inert','');};
  btn.addEventListener('click',()=>set(!isOpen()));
  menu.addEventListener('click',e=>{if(e.target.closest('a'))set(false);});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen()){set(false);btn.focus();}});
  matchMedia('(min-width:941px)').addEventListener('change',e=>{if(e.matches&&isOpen())set(false);});
})();

await pause();
/* ---------- Kathakar and artist rows: move on their own, and by drag, swipe, arrows or arrow keys ----------
   Every .ktrack is one row. data-flow="-1" makes a row travel the other way. Each row has its own arrows
   (.kbtn[data-dir] inside its .krow); the pause button ([data-kpp]) pauses every row in its section.
   Rows keep moving with the "reduce motion" setting, slow down under the mouse and pause for a few
   seconds after a drag, swipe, wheel or arrow press. */
(function(){
  const tracks=$$('.ktrack');if(!tracks.length)return;
  const SPEED=.05; /* px per ms, about 50px a second */
  const stops=new Map(); /* section -> {stopped} */
  const stateOf=sec=>{if(!stops.has(sec))stops.set(sec,{stopped:false});return stops.get(sec);};
  $$('[data-kpp]').forEach(pp=>{const st=stateOf(pp.closest('section')||document.body);
    pp.addEventListener('click',()=>{st.stopped=!st.stopped;
      $$('[data-kpp]',pp.closest('section')||document.body).forEach(b=>{b.classList.toggle('paused',st.stopped);b.setAttribute('aria-pressed',st.stopped);b.setAttribute('aria-label',st.stopped?'Play auto-scroll':'Pause auto-scroll');});
      if(!st.stopped)st.resumeAt=performance.now();});});
  tracks.forEach((tr,ti)=>setTimeout(()=>{ /* one row per task, so set-up never blocks the page for long */
    const row=tr.closest('.krow')||tr.parentNode, st=stateOf(tr.closest('section')||document.body);
    const flow=+(tr.dataset.flow||1)<0?-1:1;
    const originals=$$('.kcard',tr);
    /* a missing photo shows a clean monogram card instead of a broken image */
    originals.forEach(c=>{const img=$('img',c);if(!img)return;const fail=()=>c.classList.add('nophoto');img.addEventListener('error',fail);if(img.complete&&!img.naturalWidth)fail();});
    /* one copy of the set after the originals makes the loop seamless */
    originals.forEach(c=>{const k=c.cloneNode(true);k.setAttribute('aria-hidden','true');$$('img',k).forEach(i=>{i.alt='';i.loading='lazy';});tr.appendChild(k);});
    let paused=0, hover=false, dragging=false, sx=0, sl=0, moved=0, vis=false, last=0, pos=-1, spd=0, on=false, seen=0;
    const half=()=>tr.scrollWidth/2;
    const step=()=>{const c=originals[0];return c?c.getBoundingClientRect().width+parseFloat(getComputedStyle(tr).columnGap||20):300;};
    const hold=ms=>{paused=performance.now()+(ms||3500);};
    const wrap=()=>{const h=half();if(h<=0)return;if(tr.scrollLeft>=h)tr.scrollLeft-=h;else if(tr.scrollLeft<=0&&!dragging)tr.scrollLeft+=h;};
    tr.addEventListener('mouseenter',()=>hover=true);tr.addEventListener('mouseleave',()=>{hover=false;});
    tr.addEventListener('focusin',()=>hold(6000));
    tr.addEventListener('wheel',()=>hold(),{passive:true});
    tr.addEventListener('touchstart',()=>hold(5000),{passive:true});
    tr.addEventListener('scroll',()=>{if(!on)wrap();if(Math.abs(tr.scrollLeft-pos)>3)pos=tr.scrollLeft;},{passive:true});
    /* mouse drag */
    tr.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;dragging=true;moved=0;sx=e.clientX;sl=tr.scrollLeft;tr.classList.add('drag');tr.setPointerCapture(e.pointerId);hold(5000);});
    tr.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-sx;moved=Math.max(moved,Math.abs(dx));tr.scrollLeft=sl-dx;wrap();});
    const end=()=>{if(!dragging)return;dragging=false;tr.classList.remove('drag');hold(4000);};
    tr.addEventListener('pointerup',end);tr.addEventListener('pointercancel',end);
    tr.addEventListener('click',e=>{if(moved>6){e.preventDefault();e.stopPropagation();}},true);
    /* arrows and keys */
    const go=d=>{hold(5000);if(tr.scrollLeft<=4&&d<0)tr.scrollLeft+=half();tr.scrollBy({left:d*step(),behavior:reduce?'auto':'smooth'});};
    $$('.kbtn[data-dir]',row).forEach(b=>b.addEventListener('click',()=>go(+b.dataset.dir)));
    tr.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(1);}if(e.key==='ArrowLeft'){e.preventDefault();go(-1);}});
    /* a row that travels right-to-left starts from the copy, so it has room to move */
    if(flow<0){const start=()=>{if(half()>0){tr.scrollLeft=half();pos=tr.scrollLeft;}};start();addEventListener('load',start,{once:true});}
    new IntersectionObserver(e=>vis=e[0].isIntersecting,{rootMargin:'120px 0px'}).observe(tr);
    (function loop(t){requestAnimationFrame(loop);const dt=Math.min(50,t-(last||t));last=t;
      if(st.resumeAt&&st.resumeAt!==seen){seen=st.resumeAt;paused=0;}
      const want=(vis&&!dragging&&!st.stopped&&t>paused&&!document.hidden)?(hover?SPEED*.3:SPEED):0;
      spd+=(want-spd)*Math.min(1,dt/300);if(want===0&&spd<.002)spd=0;
      on=spd>0;if(!on)return;
      const h=half();if(pos<0)pos=tr.scrollLeft;
      pos+=flow*spd*dt;if(h>0){if(pos>=h)pos-=h;else if(pos<=0)pos+=h;}
      tr.scrollLeft=pos;})(0);
  },ti*20));
})();

await pause();
/* ---------- pandal canvas ---------- */
(function(){
  const cv=$('#pandal');if(!cv)return;const ctx=cv.getContext('2d');let W=0,H=0,dots=[],notes=[],petals=[];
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
    if(wk>0){const night=.5+.5*Math.sin(wk*7*6.2832-1.57);const gr=ctx.createRadialGradient(sx,sy,10,sx,H*.5,H*.75);
      gr.addColorStop(0,'rgba(247,165,49,'+(.05+.1*night)+')');gr.addColorStop(1,'rgba(247,165,49,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);}
    ctx.save();ctx.translate(sx,sy);ctx.rotate(t*.12);
    for(let i=0;i<24;i++){ctx.rotate(6.2832/24);const L=W*(.17+.03*Math.sin(t*2+i*1.3));
      const g2=ctx.createLinearGradient(0,0,L,0);g2.addColorStop(0,'rgba(240,130,10,.5)');g2.addColorStop(1,'rgba(247,165,49,0)');
      ctx.strokeStyle=g2;ctx.lineWidth=i%2?1:2.2;ctx.beginPath();ctx.moveTo(W*.05,0);ctx.lineTo(L,0);ctx.stroke();}
    ctx.restore();
    const yb=top-14+(H*.93-top+14)*cl(p,0,.55);
    ctx.strokeStyle=C.cream;ctx.globalAlpha=.3;ctx.lineWidth=1;ctx.setLineDash([3,6]);ctx.lineDashOffset=-t*8;
    ctx.beginPath();ctx.moveTo(sx-halfAt(top-14),top-14);ctx.lineTo(sx-halfAt(yb),yb);ctx.moveTo(sx+halfAt(top-14),top-14);ctx.lineTo(sx+halfAt(yb),yb);ctx.stroke();ctx.setLineDash([]);
    ctx.globalAlpha=.5;for(let y=top-14;y<=yb;y+=(H*.93-top+14)/6){[-1,1].forEach(sg=>{ctx.fillStyle=C.cream;ctx.beginPath();ctx.arc(sx+sg*halfAt(y),y,2.4,0,6.2832);ctx.fill();});}
    ctx.globalAlpha=.9;const tw=W*.62,tn=14;for(let i=0;i<tn;i++){const x=sx-tw/2+(i+.5)*tw/tn,sway=Math.sin(t*2+i*.8)*2;
      ctx.fillStyle=i%2?C.saf:C.red;ctx.beginPath();ctx.moveTo(x-tw/tn/2+1,sy+H*.075);ctx.lineTo(x+tw/tn/2-1,sy+H*.075);ctx.lineTo(x+sway,sy+H*.075+11);ctx.closePath();ctx.fill();}
    ctx.globalAlpha=1;
    srcs.forEach(s=>{for(let k=0;k<9;k++){const rr=((t*42+k*maxR/9)%maxR);if(rr>reach)continue;const a=1-rr/maxR;
      ctx.strokeStyle=C.saf;ctx.globalAlpha=.2*a;ctx.lineWidth=7;ctx.beginPath();ctx.arc(s.x,s.y,rr,.14*Math.PI,.86*Math.PI);ctx.stroke();
      ctx.strokeStyle=C.acc;ctx.globalAlpha=.6*a;ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(s.x,s.y,rr,.14*Math.PI,.86*Math.PI);ctx.stroke();}});
    if(dOn>0)delays.forEach(s=>{for(let k=0;k<4;k++){const rr=((t*42+k*H*.11)%(H*.44)),a=1-rr/(H*.44);
      ctx.strokeStyle=C.teal;ctx.globalAlpha=.12*dOn*a;ctx.lineWidth=6;ctx.beginPath();ctx.arc(s.x,s.y,rr,.18*Math.PI,.82*Math.PI);ctx.stroke();
      ctx.globalAlpha=.55*dOn*a;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(s.x,s.y,rr,.18*Math.PI,.82*Math.PI);ctx.stroke();}});
    ctx.globalAlpha=.85;ctx.strokeStyle=C.cream;ctx.lineWidth=1.4;ctx.beginPath();
    const y0=sy+H*.09,y1=Math.min(H*.9,sy+reach);
    for(let y=y0;y<=y1;y+=2){const k=(y-y0)/(H*.8),env=Math.sin(Math.min(1,(y-y0)/40)*1.57)*(1-k*.6);
      const x=sx+env*5.5*(Math.sin(y*.16-t*9)+.6*Math.sin(y*.37-t*14+1)+.4*mus*Math.sin(y*.09-t*5));y===y0?ctx.moveTo(x,y):ctx.lineTo(x,y);}
    ctx.stroke();
    dots.forEach(d=>{const dist=Math.hypot(d.x-sx,d.y-sy),on=dist<reach;
      d.lit+=((on?1:0)-d.lit)*(on?.12:.2);const fl=on?Math.max(0,1-(reach-dist)/26):0;
      const ph=.5+.5*Math.sin(dist*.075-t*3.4+d.s);
      const bob=d.lit*(1.4*Math.sin(dist*.075-t*3.4));
      ctx.globalAlpha=.22+d.lit*(.5+.28*ph)+fl*.2;
      ctx.fillStyle=d.lit>.5?((mus>.5&&d.s>.72)?C.red:C.saf):C.muted;
      ctx.beginPath();ctx.arc(d.x,d.y+bob,1.5+d.lit*(.7+ph*.9)+fl*2.4,0,6.2832);ctx.fill();
      if(fl>.05){ctx.globalAlpha=fl*.5;ctx.strokeStyle=C.acc;ctx.lineWidth=1;ctx.beginPath();ctx.arc(d.x,d.y,3+(1-fl)*9,0,6.2832);ctx.stroke();}});
    ctx.globalAlpha=1;
    petals.forEach(q=>{const yy=((q.y+t*(.02+.03*q.s))%1),xx=q.x+.03*Math.sin(t*.8+q.s*20);const X=sx+(xx-.5)*W*.9,Y=top+yy*(H*.66);
      if(Math.hypot(X-sx,Y-sy)>reach)return;ctx.globalAlpha=.55*Math.sin(yy*3.1416);ctx.fillStyle=q.s>.5?C.red:C.saf;
      ctx.save();ctx.translate(X,Y);ctx.rotate(t*(.6+q.s)+q.s*9);ctx.beginPath();ctx.ellipse(0,0,3.2,1.5,0,0,6.2832);ctx.fill();ctx.restore();});
    ctx.globalAlpha=1;
    const sw=W*.26,sh=H*.085,br=1+.04*Math.sin(t*2.2);
    ctx.fillStyle='rgba(247,165,49,.16)';ctx.beginPath();ctx.ellipse(sx,sy,sw*.72*br,sh*1.05*br,0,0,6.2832);ctx.fill();
    ctx.fillStyle='#fff3dc';ctx.strokeStyle=C.acc;ctx.lineWidth=1.6;
    ctx.beginPath();ctx.roundRect?ctx.roundRect(sx-sw/2,sy-sh/2,sw,sh,8):ctx.rect(sx-sw/2,sy-sh/2,sw,sh);ctx.fill();ctx.stroke();
    ctx.fillStyle=C.cream;ctx.font='500 '+Math.max(11,W*.032)+'px Mukta, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('व्यासपीठ',sx,sy+1);
    [-1,1].forEach(sg=>{const x=sx+sg*(sw/2+13),y=sy+sh*.2,f=1+.22*Math.sin(t*11+sg)+.12*Math.sin(t*23);
      ctx.fillStyle=C.red;ctx.beginPath();ctx.ellipse(x,y+5,6,3,0,0,6.2832);ctx.fill();
      ctx.fillStyle='rgba(247,165,49,.25)';ctx.beginPath();ctx.arc(x,y-3,9*f,0,6.2832);ctx.fill();
      ctx.fillStyle=C.saf;ctx.beginPath();ctx.moveTo(x-3,y+2);ctx.quadraticCurveTo(x+sg*1.5*Math.sin(t*9),y-11*f,x+3,y+2);ctx.closePath();ctx.fill();});
    const th=1+.12*Math.max(0,Math.sin(t*7.5));
    srcs.forEach(s=>{for(let k=0;k<4;k++){ctx.fillStyle=C.red;ctx.fillRect(s.x-6*th,s.y-20+k*8,12*th,6);}
      for(let k=0;k<2;k++){const rr=((t*.9+k*.5)%1);ctx.strokeStyle=C.red;ctx.globalAlpha=.6*(1-rr);ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(s.x,s.y-6,10+rr*22,0,6.2832);ctx.stroke();}ctx.globalAlpha=1;});
    if(mus>0){ctx.globalAlpha=mus;const mp=[{x:sx-sw*.34,y:sy+sh*.95,c:C.acc},{x:sx,y:sy+sh*1.05,c:C.cream},{x:sx+sw*.34,y:sy+sh*.95,c:C.acc}];
      mp.forEach((m,i)=>{const b=1+.3*Math.max(0,Math.sin(t*(5+i*1.5)+i));ctx.fillStyle=m.c;ctx.beginPath();ctx.arc(m.x,m.y,3.4*b,0,6.2832);ctx.fill();
        ctx.strokeStyle=m.c;ctx.lineWidth=1;ctx.globalAlpha=mus*.5;ctx.beginPath();ctx.arc(m.x,m.y,7*b,0,6.2832);ctx.stroke();ctx.globalAlpha=mus;});
      if(!reduce&&Math.random()<dt*5&&notes.length<26){const m=mp[Math.floor(Math.random()*3)];notes.push({x:m.x,y:m.y,vx:(Math.random()-.5)*26,vy:14+Math.random()*24,a:0,g:Math.random()<.5?'♪':'♫',c:Math.random()<.5?C.acc:C.red});}}
    notes=notes.filter(n=>n.a<3.2);
    notes.forEach(n=>{n.a+=dt;n.x+=(n.vx+Math.sin(n.a*3+n.vy)*14)*dt;n.y+=n.vy*dt;ctx.globalAlpha=Math.min(1,mus)*Math.sin(Math.min(1,n.a/3.2)*3.1416)*.95;ctx.fillStyle=n.c;ctx.font=(13+n.a*2)+'px serif';ctx.textAlign='center';ctx.fillText(n.g,n.x,n.y);});
    ctx.globalAlpha=1;
    if(dOn>0){delays.forEach((s,i)=>{const hgt=20*dOn;ctx.fillStyle=C.teal;ctx.globalAlpha=dOn;for(let k=0;k<3;k++)ctx.fillRect(s.x-5,s.y+10-hgt+k*(hgt/3),10,hgt/3-2);
      ctx.strokeStyle=C.teal;ctx.setLineDash([2,4]);ctx.lineDashOffset=-t*14;ctx.globalAlpha=.45*dOn;ctx.beginPath();ctx.moveTo(srcs[i].x,srcs[i].y+14);ctx.lineTo(s.x,s.y-12);ctx.stroke();ctx.setLineDash([]);});
      ctx.globalAlpha=dOn;ctx.fillStyle=C.teal;ctx.font='500 10px "DM Mono", monospace';ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillText('DELAY',delays[1].x+11,delays[1].y);ctx.textAlign='right';ctx.fillText('DELAY',delays[0].x-11,delays[0].y);ctx.globalAlpha=1;}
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

await pause();
/* ---------- footer wordmark always fits its column ---------- */
(function(){const b=$('#big');if(!b)return;
  function fitBig(){const sp=b.firstElementChild;b.style.fontSize='100px';const w=sp.getBoundingClientRect().width;if(w>0)b.style.fontSize=Math.min(240,(b.clientWidth-4)/w*100)+'px';}
  fitBig();addEventListener('resize',fitBig);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitBig);setTimeout(fitBig,1500);})();

await pause();
/* ---------- parallax audience band ---------- */
(function(){const band=$('#band'),bi=$('#bandimg');if(!band||!bi||reduce)return;
  const upd=()=>{const b=band.getBoundingClientRect();if(b.bottom>0&&b.top<innerHeight){const k=(b.top+b.height/2-innerHeight/2)/innerHeight;bi.style.transform='translate3d(0,'+(-k*11)+'%,0) scale(1.04)';}};
  addEventListener('scroll',upd,{passive:true});upd();})();

await pause();
/* ---------- service cards: optional real photo behind the text (data-photo) ---------- */
const near=(els,fn,m)=>{if(!('IntersectionObserver' in window)){els.forEach(fn);return;}const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){o.unobserve(e.target);fn(e.target);}}),{rootMargin:m||'600px 0px'});els.forEach(el=>o.observe(el));};
near($$('.card[data-photo]'),c=>{const u=new URL(c.dataset.photo,location.href).href,i=new Image();i.onload=()=>{c.style.setProperty('--photo','url("'+u+'")');c.classList.add('has-photo');};i.src=u;});
near($$('#band'),b=>b.classList.add('near'));
near($$('video[data-poster]'),v=>{v.poster=v.dataset.poster;});

await pause();
/* ---------- gallery: grid, "See more", lightbox ---------- */
(function(){
  const grid=$('#ggrid');if(!grid)return;
  const items=$$('.gitem',grid), more=$('#gmore'), count=$('#galcount');
  const PAGE=innerWidth<700?8:12;let shown=0;
  function show(n){shown=Math.min(items.length,n);items.forEach((it,i)=>it.hidden=i>=shown);
    if(count)count.textContent='Showing '+shown+' of '+items.length+' photos';
    if(more){more.hidden=shown>=items.length;more.textContent='See more photos ('+(items.length-shown)+' more)';}}
  show(PAGE);
  if(more)more.addEventListener('click',()=>{const from=shown;show(shown+PAGE);const nx=items[from];if(nx){const a=$('a',nx);a&&a.focus({preventScroll:true});}});
  const lb=$('#lb'),lbi=$('#lbimg'),lbc=$('#lbcap');if(!lb)return;
  let cur=-1;
  const open=i=>{cur=(i+items.length)%items.length;const a=$('a',items[cur]);lbi.src=a.getAttribute('href');lbi.alt=$('img',a).alt;lbc.textContent=a.dataset.cap||'';
    if(lb.hidden){lb.hidden=false;document.body.style.overflow='hidden';$('.lb-x',lb).focus();}};
  const close=()=>{lb.hidden=true;document.body.style.overflow='';const a=items[cur]&&$('a',items[cur]);a&&a.focus({preventScroll:true});};
  items.forEach((it,i)=>$('a',it).addEventListener('click',e=>{e.preventDefault();open(i);}));
  $('.lb-x',lb).addEventListener('click',close);
  $('.lb-prev',lb).addEventListener('click',()=>open(cur-1));
  $('.lb-next',lb).addEventListener('click',()=>open(cur+1));
  lb.addEventListener('click',e=>{if(e.target===lb)close();});
  addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')open(cur+1);if(e.key==='ArrowLeft')open(cur-1);});
  let tx0=null;lb.addEventListener('touchstart',e=>tx0=e.touches[0].clientX,{passive:true});
  lb.addEventListener('touchend',e=>{if(tx0==null)return;const dx=e.changedTouches[0].clientX-tx0;if(Math.abs(dx)>50)open(cur+(dx<0?1:-1));tx0=null;});
})();

await pause();
/* ---------- testimonial videos: one plays at a time ---------- */
(function(){const vids=$$('.vcard video');if(!vids.length)return;
  vids.forEach(v=>{const card=v.closest('.vcard'),btn=$('.vplay',card);
    if(btn)btn.addEventListener('click',()=>{v.play().catch(()=>{});});
    v.addEventListener('play',()=>{card.classList.add('playing');vids.forEach(o=>{if(o!==v&&!o.paused)o.pause();});});
    v.addEventListener('pause',()=>card.classList.remove('playing'));
    v.addEventListener('ended',()=>card.classList.remove('playing'));});})();

await pause();
/* ---------- dotted world map (static) ---------- */
/* the dot data (world-dots.js) loads only when the map is close to the screen */
(function(){const svg=$('#mapsvg');if(!svg)return;
near([svg],()=>{if(window.BS_WORLD_DOTS){draw();return;}const sc=document.createElement('script');sc.src=new URL('assets/js/world-dots.js',document.baseURI).href;sc.onload=draw;document.head.appendChild(sc);},'900px 0px');
function draw(){const D=window.BS_WORLD_DOTS||'';
  const P=(la,lo)=>[(lo+168)/2*10,(78-la)/2*10];
  let h='';D.split(';').forEach(t=>{if(!t)return;const a=t.split(','),x=(+a[0])*5,y=(+a[1])*10,k=a[2]||'';h+='<circle class="d'+(k?(k==='in'?' k hqk':' k'):'')+'" cx="'+x+'" cy="'+y+'" r="3.4"/>';});
  const hq=P(22.3,70.8);[[51.5,-0.1],[-33.9,151.2],[40.7,-74.0],[-1.3,36.8]].forEach(([la,lo])=>{const p=P(la,lo),mx=(hq[0]+p[0])/2,my=Math.min(hq[1],p[1])-Math.abs(hq[0]-p[0])*.22;h+='<path class="arc" d="M'+hq[0]+' '+hq[1]+' Q'+mx+' '+my+' '+p[0]+' '+p[1]+'"/>';});
  svg.innerHTML=h;
  $$('.pin').forEach(p=>{p.style.setProperty('--px',p.style.getPropertyValue('--x'));p.style.setProperty('--py',p.style.getPropertyValue('--y'));});}})();

await pause();
/* ---------- dotted Australia map with city pins ---------- */
(function(){const svg=$('#ausvg');if(!svg)return;const D=window.BS_AU_DOTS||'';
  const X=lo=>(lo-112)*14, Y=la=>(-9.5-la)*16;   /* same projection the dots were generated with */
  let h='';D.split(';').forEach(t=>{if(!t)return;const a=t.split(',');h+='<circle class="d" cx="'+((+a[0])*0.375*14).toFixed(1)+'" cy="'+((+a[1])*0.75*16).toFixed(1)+'" r="3.3"/>';});
  /* sound rings around each city */
  const pins=$$('.apin');
  pins.forEach((p,i)=>{const x=X(+p.dataset.lon),y=Y(+p.dataset.lat);
    for(let k=0;k<3;k++)h+='<circle class="ripple" cx="'+x+'" cy="'+y+'" r="10" style="animation-delay:'+(i*.5+k*1.1)+'s"/>';
    p.style.left=(x+10)/622*100+'%';p.style.top=(y+10)/580*100+'%';});
  /* a dashed arc arriving from India (off the map, top left) to each city */
  pins.forEach(p=>{const x=X(+p.dataset.lon),y=Y(+p.dataset.lat);h+='<path class="arc" d="M-10 -10 Q'+(x*.45)+' '+(y*.15-60)+' '+x+' '+y+'"/>';});
  svg.innerHTML=h;})();

await pause();
/* ---------- Instagram: the latest posts load by themselves ----------
   Reads the JSON feed named in data-feed on #instagram: instagram/feed.json (written by the GitHub Action),
   a Behold JSON feed URL, or raw Instagram API output. Each tile opens the post on Instagram.
   If the feed is empty or cannot be loaded, only the profile card shows. */
(function(){
  const sec=$('#instagram'),grid=$('#instafeed'),more=$('#instamore');if(!sec||!grid)return;
  const url=(sec.dataset.feed||'').trim();if(!url)return;
  const MAX=12,KEY='bs-insta:'+url,TTL=2*3600e3;
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const isMp4=u=>/\.mp4(\?|$)/i.test(u||'');
  const norm=d=>{const list=Array.isArray(d)?d:(d&&(d.posts||d.data))||[];
    return list.map(p=>{if(!p)return null;
      const type=String(p.mediaType||p.media_type||'IMAGE').toUpperCase(),sz=p.sizes||{},pick=k=>sz[k]&&sz[k].mediaUrl;
      let img=p.image||pick('medium')||pick('small')||pick('large')||pick('full')||p.thumbnailUrl||p.thumbnail_url||'';
      const media=p.mediaUrl||p.media_url||'';
      if(!img&&media&&!isMp4(media)&&type!=='VIDEO')img=media;
      const kids=(p.children&&(p.children.data||p.children))||[];
      if(!img&&kids.length){const k=kids[0]||{};img=k.thumbnailUrl||k.thumbnail_url||(!isMp4(k.mediaUrl||k.media_url)?(k.mediaUrl||k.media_url):'')||'';}
      return {href:p.permalink||'',img,type,reel:!!(p.isReel||p.media_product_type==='REELS'),cap:String(p.prunedCaption||p.caption||'')};
    }).filter(p=>p&&p.img&&/^https:\/\/(www\.)?instagram\.com\//.test(p.href)).slice(0,MAX);};
  const short=t=>{t=t.split('\n')[0].replace(/#[^\s#]+/g,'').replace(/\s+/g,' ').trim();return t.length>110?t.slice(0,107).replace(/\s+\S*$/,'')+'…':t;};
  const ICON={play:'<svg class="ig-badge" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z"/></svg>',
    album:'<svg class="ig-badge" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="7" y="7" width="13" height="13" rx="2.5"/><path d="M4 16V6.5A2.5 2.5 0 0 1 6.5 4H16"/></svg>'};
  const clear=()=>{grid.hidden=true;grid.innerHTML='';if(more)more.hidden=true;sec.classList.remove('has-feed');};
  const render=posts=>{if(!posts.length){clear();return false;}
    grid.innerHTML=posts.map((p,i)=>{const c=short(p.cap),badge=(p.type==='VIDEO'||p.reel)?ICON.play:p.type==='CAROUSEL_ALBUM'?ICON.album:'';
      return '<a class="ig" href="'+esc(p.href)+'" target="_blank" rel="noopener" style="--i:'+i+'"><img src="'+esc(p.img)+'" alt="'+esc(c?'Instagram post: '+c:'Instagram post by @bhattsound')+'" width="480" height="480" loading="lazy" decoding="async">'+badge+(c?'<span class="ig-cap">'+esc(c)+'</span>':'')+'</a>';}).join('');
    $$('img',grid).forEach(im=>im.addEventListener('error',()=>{const a=im.closest('.ig');if(a)a.remove();if(!grid.querySelector('.ig'))clear();}));
    grid.hidden=false;if(more)more.hidden=false;sec.classList.add('has-feed');return true;};
  let cached=null;try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c&&Date.now()-c.t<TTL)cached=c.p;}catch(e){}
  if(cached&&render(cached))return;
  /* a few placeholder tiles, only if the feed takes a moment */
  const sk=setTimeout(()=>{grid.innerHTML=Array.from({length:6},()=>'<span class="ig sk"></span>').join('');grid.hidden=false;},350);
  fetch(url,{credentials:'omit'}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{clearTimeout(sk);const posts=norm(d);
    if(render(posts)){try{localStorage.setItem(KEY,JSON.stringify({t:Date.now(),p:posts.map(p=>({permalink:p.href,image:p.img,mediaType:p.type,isReel:p.reel,caption:p.cap}))}));}catch(e){}}})
    .catch(()=>{clearTimeout(sk);clear();});
})();

await pause();
/* ---------- copy buttons ---------- */
$$('.cp').forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.copy;
  const ok=()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1500);};
  const fb=()=>{const r=document.createRange();r.selectNodeContents(b.previousElementSibling);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Selected';};
  try{navigator.clipboard.writeText(v).then(ok,fb);}catch(e){fb();}}));

await pause();
/* ---------- Australia WhatsApp buttons carry an Australia greeting ---------- */
/* WhatsApp greeting: the page can set its own on <body data-wa-msg> */
const WA_MSG=document.body.dataset.waMsg||'';
$$('[data-wa-au]').forEach(a=>a.href='https://wa.me/'+WA+'?text='+encodeURIComponent(WA_MSG||'Namaste Bhatt Sound, I would like to discuss sound for an event in Australia.'));

await pause();
/* ---------- enquiry -> email (primary) or WhatsApp (direct), no backend ---------- */
(function(){const form=$('#enq');if(!form)return;
  const F=id=>{const el=$('#f-'+id);return el?el.value.trim():'';}, goWa=$('#go-wa'), goMail=$('#go-mail'), err=$('#err');
  const intro=form.dataset.intro||'I would like to enquire about sound for an event.', subj=form.dataset.subject||'Event enquiry';
  const lbl=id=>{const l=$('label[for="f-'+id+'"]');return l?l.textContent:id;};
  const FIELDS=['name','phone','email','type','date','place','crowd','dur','msg'];
  function text(){const L=['Namaste Bhatt Sound,',intro,''];FIELDS.forEach(k=>{if(F(k))L.push(lbl(k)+': '+F(k));});return L.join('\n');}
  function waText(){if(!WA_MSG)return text();const L=[WA_MSG,''];FIELDS.forEach(k=>{if(F(k))L.push(lbl(k)+': '+F(k));});return L.join('\n');}
  const CC=document.body.dataset.mailCc||'';
  function sync(){const any=FIELDS.some(k=>F(k));const t=encodeURIComponent(text());
    if(goWa)goWa.href='https://wa.me/'+WA+'?text='+(any?encodeURIComponent(waText()):encodeURIComponent(WA_MSG||('Namaste Bhatt Sound, '+intro.charAt(0).toLowerCase()+intro.slice(1))));
    if(goMail)goMail.href='mailto:'+MAIL+'?'+(CC?'cc='+encodeURIComponent(CC)+'&':'')+'subject='+encodeURIComponent(subj+(F('type')?': '+F('type'):'')+(F('name')?' ('+F('name')+')':''))+'&body='+t;}
  form.addEventListener('input',()=>{if(err)err.textContent='';sync();});
  form.addEventListener('submit',e=>e.preventDefault());
  if(goMail)goMail.addEventListener('click',e=>{sync();
    if(!F('name')||!F('phone')){e.preventDefault();if(err)err.textContent='Please add your name and phone number so we can get back to you.';$(F('name')?'#f-phone':'#f-name').focus();}});
  if(goWa)goWa.addEventListener('click',sync);
  sync();})();
}
if(document.hidden)setTimeout(afterPaint,0);else requestAnimationFrame(()=>setTimeout(afterPaint,0));
})();

/* ---------- enquiry tracking for Google Analytics 4 ----------
   The Google tag (Tag Manager container GTM-TCQB4444 -> GA4 G-GMW1ZFCG3D) is installed in each page's <head>;
   page views, scrolls and outbound clicks come from it. This adds the enquiry events:
   contact_click (whatsapp / phone / email), generate_lead (enquiry form sent by WhatsApp or email),
   social_click, testimonial_play, australia_click. Mark generate_lead as a key event in GA4. */
(function(){
  if(typeof window.gtag!=='function')return;
  const site=location.pathname.indexOf('/australia')>-1?'australia':'india';
  const ev=(n,p)=>{gtag('event',n,Object.assign({site:site},p||{}));};
  const where=el=>{const sec=el.closest('section[id],header,footer,#mnav');return sec?(sec.id||sec.tagName.toLowerCase()):'page';};
  const val=id=>{const el=document.getElementById('f-'+id);return el?el.value.trim():'';};
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const h=a.getAttribute('href')||'';
    if(a.id==='go-wa'){ev('generate_lead',{method:'whatsapp',event_type:val('type')});return;}
    if(a.id==='go-mail'){if(val('name')&&val('phone'))ev('generate_lead',{method:'email',event_type:val('type')});return;}
    if(/^https:\/\/wa\.me\//.test(h))ev('contact_click',{method:'whatsapp',location:where(a)});
    else if(/^tel:/.test(h))ev('contact_click',{method:'phone',location:where(a)});
    else if(/^mailto:/.test(h))ev('contact_click',{method:'email',location:where(a)});
    else if(/instagram\.com|facebook\.com/.test(h))ev('social_click',{network:/instagram/.test(h)?'instagram':'facebook',location:where(a)});
    else if(site==='india'&&/(^|\/)australia\/?(#.*)?$/.test(h))ev('australia_click',{location:where(a)});},{capture:true});
  document.querySelectorAll('.vcard video').forEach((v,i)=>v.addEventListener('play',()=>{if(!v.dataset.tracked){v.dataset.tracked=1;ev('testimonial_play',{video:i+1});}}));
})();
