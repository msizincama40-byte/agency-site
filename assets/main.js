(function(){
'use strict';
var d=document,w=window,root=d.documentElement;
try{if(w.top!==w.self){w.top.location.href=w.self.location.href;}}catch(e){root.textContent='';}
root.classList.add('js');
var reduce=w.matchMedia('(prefers-reduced-motion: reduce)').matches;
var coarse=w.matchMedia('(pointer: coarse)').matches;
function clamp(v,a,b){return Math.min(b,Math.max(a,v));}
function ease(t){return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
function addr(a){return a.getAttribute('data-u')+'@'+a.getAttribute('data-d');}
function mail(a,s,b){var q=[];if(s)q.push('subject='+encodeURIComponent(s));if(b)q.push('body='+encodeURIComponent(b));return 'mailto:'+addr(a)+(q.length?'?'+q.join('&'):'');}
[].forEach.call(d.querySelectorAll('a[data-u]'),function(a){a.href=mail(a,a.getAttribute('data-s'),a.getAttribute('data-b'));if(a.hasAttribute('data-show'))a.textContent=addr(a);});
var bar=d.getElementById('bar'),nav=d.querySelector('.nav');
function pageP(){var h=root.scrollHeight-w.innerHeight;return h>0?clamp(w.scrollY/h,0,1):0;}
var rv=[].slice.call(d.querySelectorAll('[data-r]'));
if('IntersectionObserver' in w&&!reduce){
  var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:0.12,rootMargin:'0px 0px -6% 0px'});
  rv.forEach(function(el){io.observe(el);});
}else{rv.forEach(function(el){el.classList.add('in');});}
var steps=[].slice.call(d.querySelectorAll('.step')),tiles=[].slice.call(d.querySelectorAll('.tile'));
function ui(){
  var p=pageP();
  if(bar)bar.style.transform='scaleX('+p.toFixed(4)+')';
  if(nav)nav.classList.toggle('solid',w.scrollY>24);
  var line=w.innerHeight*0.62;
  steps.forEach(function(s,i){var r=s.getBoundingClientRect();s.classList.toggle('on',r.top<line&&r.bottom>line);if(tiles[i])tiles[i].classList.toggle('on',r.top<line);});
}
var tick=false;
function onScroll(){if(!tick){tick=true;w.requestAnimationFrame(function(){tick=false;ui();});}}
w.addEventListener('scroll',onScroll,{passive:true});w.addEventListener('resize',onScroll);ui();
var faqs=[].slice.call(d.querySelectorAll('.faq details'));
faqs.forEach(function(x){x.addEventListener('toggle',function(){if(x.open){faqs.forEach(function(o){if(o!==x)o.open=false;});}});});
var chk=[].slice.call(d.querySelectorAll('.chk input')),ring=d.getElementById('ring'),sco=d.getElementById('score'),msg=d.getElementById('msg'),cta=d.getElementById('ckcta');
var CIRC=326.7;
var MS=['Your homepage is working against you. The good news: this is the most fixable kind of problem.','Solid bones with clear gaps. A focused rebuild would move the needle.','Strong. A few refinements would make it exceptional.','Excellent. If you still want a second opinion, we are happy to look.'];
function check(){
  var n=chk.filter(function(c){return c.checked;}).length,t=chk.length;
  if(ring)ring.style.strokeDashoffset=(CIRC*(1-n/t)).toFixed(1);
  if(sco)sco.textContent=n+'/'+t;
  if(msg)msg.textContent=MS[n<=2?0:(n<=5?1:(n<=7?2:3))];
  if(cta)cta.href=mail(cta,'Homepage checkup: '+n+'/'+t,'My homepage scored '+n+'/'+t+' on the Omnir Labs checkup.\nMy site: \nWhat I want to improve: ');
}
chk.forEach(function(c){c.addEventListener('change',check);});
if(chk.length)check();
var cp=d.getElementById('copy');
if(cp){
  if(w.navigator.clipboard){var src=d.querySelector('a[data-show]');cp.addEventListener('click',function(){w.navigator.clipboard.writeText(addr(src)).then(function(){var o=cp.textContent;cp.textContent='Copied';setTimeout(function(){cp.textContent=o;},1600);});});}
  else{cp.hidden=true;}
}
if(!coarse&&!reduce){
  [].forEach.call(d.querySelectorAll('.btn.mag'),function(b){
    b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.setProperty('--mx',((e.clientX-r.left-r.width/2)*0.18).toFixed(1)+'px');b.style.setProperty('--my',((e.clientY-r.top-r.height/2)*0.25).toFixed(1)+'px');});
    b.addEventListener('pointerleave',function(){b.style.setProperty('--mx','0px');b.style.setProperty('--my','0px');});
  });
}
function scene(){
  var cv=d.getElementById('bg');
  if(!cv||!w.THREE){root.classList.add('no-webgl');return;}
  var T=w.THREE,r;
  try{r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});}catch(e){root.classList.add('no-webgl');return;}
  r.setPixelRatio(Math.min(w.devicePixelRatio||1,coarse?1.5:2));
  r.setClearColor(0x000000,0);
  var sc=new T.Scene(),cam=new T.PerspectiveCamera(45,1,0.1,100);
  cam.position.set(0,0,14);
  sc.add(new T.AmbientLight(0xffffff,0.6));
  var kl=new T.DirectionalLight(0xffffff,1.1);kl.position.set(5,6,9);sc.add(kl);
  var rl=new T.PointLight(0x7FA6FF,1.1,60);rl.position.set(-8,-3,7);sc.add(rl);
  var small=coarse||w.innerWidth<700,side=small?9:11,n=side*side*side;
  var A=new Float32Array(n*3),B=new Float32Array(n*3),C=new Float32Array(n*3),D=new Float32Array(n*3),X=new Float32Array(n*3),dl=new Float32Array(n),ph=new Float32Array(n);
  var ga=Math.PI*(3-Math.sqrt(5)),cols=Math.ceil(Math.sqrt(n*1.7)),rows=Math.ceil(n/cols),k;
  for(k=0;k<n;k++){
    var a=k*3,yy=1-2*(k+0.5)/n,rr=Math.sqrt(1-yy*yy),th=ga*k;
    A[a]=Math.cos(th)*rr*4;A[a+1]=yy*4;A[a+2]=Math.sin(th)*rr*4;
    var rg=k%3,an=(k/3)*(Math.PI*2/(n/3)),R=3.2+rg*1.5,bx=Math.cos(an)*R,by=0,bz=Math.sin(an)*R,tl=rg===1?1.05:-1.05,t1;
    if(rg===1){t1=by*Math.cos(tl)-bz*Math.sin(tl);bz=by*Math.sin(tl)+bz*Math.cos(tl);by=t1;}
    else if(rg===2){t1=bx*Math.cos(tl)-by*Math.sin(tl);by=bx*Math.sin(tl)+by*Math.cos(tl);bx=t1;}
    B[a]=bx;B[a+1]=by;B[a+2]=bz;
    var px=(k%cols-cols/2)*0.38,py=(Math.floor(k/cols)-rows/2)*0.38,pz=Math.sin(px*0.9)*Math.cos(py*0.9)*0.9,ta=-1;
    C[a]=px;C[a+1]=py*Math.cos(ta)-pz*Math.sin(ta);C[a+2]=py*Math.sin(ta)+pz*Math.cos(ta);
    var ix=k%side,iy=Math.floor(k/side)%side,iz=Math.floor(k/(side*side)),sp=6.4/(side-1);
    D[a]=(ix-(side-1)/2)*sp;D[a+1]=(iy-(side-1)/2)*sp;D[a+2]=(iz-(side-1)/2)*sp;
    var u=Math.random()*Math.PI*2,v=Math.acos(2*Math.random()-1),sr=9+Math.random()*10;
    X[a]=Math.sin(v)*Math.cos(u)*sr;X[a+1]=Math.sin(v)*Math.sin(u)*sr;X[a+2]=Math.cos(v)*sr;
    dl[k]=Math.random()*0.35;ph[k]=Math.random()*6.283;
  }
  var mesh=new T.InstancedMesh(new T.IcosahedronGeometry(0.085,0),new T.MeshStandardMaterial({roughness:0.4,metalness:0.1}),n);
  var col=new T.Color();
  for(k=0;k<n;k++){if(k%27===0){col.setHex(0xFF5B2E);}else{var tt=Math.random();col.setRGB(0.5+0.4*tt,0.62+0.33*tt,1);}mesh.setColorAt(k,col);}
  mesh.instanceColor.needsUpdate=true;
  var group=new T.Group();group.add(mesh);sc.add(group);
  var balls=[{r:0.8,c:0xFF5B2E,orbit:true},{r:0.5,c:0x7FA6FF,fx:-0.44,fy:0.3,z:-3,p:0},{r:0.7,c:0xBFD0FF,fx:0.46,fy:-0.34,z:-5,p:2},{r:0.4,c:0xEDEFF7,fx:-0.3,fy:-0.42,z:1,p:4}];
  balls.forEach(function(b){b.m=new T.Mesh(new T.SphereGeometry(b.r,32,32),new T.MeshPhysicalMaterial({color:b.c,roughness:0.22,metalness:0.15,clearcoat:1,clearcoatRoughness:0.15}));sc.add(b.m);});
  var vw=1,vh=1,gs=1,ox=0,oy=0,t0=performance.now(),Ps=0,mx=0,my=0,pulse=0,dummy=new T.Object3D();
  var S0s=[A,B,C,D],S1s=[B,C,D,A];
  function frame(t){
    var tt=t-t0,intro=reduce?1:clamp(tt/2600,0,1);
    Ps+=((reduce?0:pageP())-Ps)*0.07;
    var seg=Ps*4,i=Math.min(3,Math.floor(seg)),f=seg-i,P0=S0s[i],P1=S1s[i],sc0=1+pulse*0.55,q,e,e0,x,y,z,aa;
    for(q=0;q<n;q++){
      aa=q*3;e=ease(clamp(f*1.35-dl[q],0,1));e0=ease(clamp(intro*1.4-dl[q],0,1));
      x=P0[aa]*(1-e)+P1[aa]*e;y=P0[aa+1]*(1-e)+P1[aa+1]*e;z=P0[aa+2]*(1-e)+P1[aa+2]*e;
      var br=reduce?0:Math.sin(t*0.0008+ph[q])*0.04;
      dummy.position.set((X[aa]*(1-e0)+x*e0)*sc0+br,(X[aa+1]*(1-e0)+y*e0)*sc0+br,(X[aa+2]*(1-e0)+z*e0)*sc0);
      dummy.updateMatrix();mesh.setMatrixAt(q,dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;
    pulse*=0.93;
    var ry=reduce?0.4:tt*0.00014+mx*0.35,rx=reduce?0.15:0.15+my*0.2+Ps*0.6;
    group.rotation.y+=(ry-group.rotation.y)*0.08;group.rotation.x+=(rx-group.rotation.x)*0.05;
    balls.forEach(function(b){
      if(b.orbit){var o=reduce?0.8:tt*0.00035+Ps*9;b.m.position.set(ox+Math.cos(o)*5.6*gs,oy+Math.sin(o*0.7)*1.6*gs,Math.sin(o)*5.6*gs);}
      else{b.m.position.set(vw*b.fx+Math.sin(Ps*6+b.p)*1.2,vh*b.fy+Math.sin(Ps*7+b.p)*vh*0.18,b.z);}
      b.m.rotation.y=reduce?0:tt*0.0004;
    });
    cv.style.opacity=(1-0.4*clamp(w.scrollY/w.innerHeight,0,1)).toFixed(2);
    r.render(sc,cam);
  }
  function resize(){
    var W=w.innerWidth,H=w.innerHeight;
    r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();
    vh=2*14*Math.tan(T.MathUtils.degToRad(22.5));vw=vh*cam.aspect;
    if(cam.aspect>=1.2){gs=Math.min(1.05,vh/9.5);ox=vw*0.2;oy=0;}else{gs=Math.min(0.62,vw/8.6);ox=0;oy=vh*0.24;}
    group.scale.setScalar(gs);group.position.set(ox,oy,0);
    var bs=cam.aspect<1.2?0.7:1;balls.forEach(function(b){b.m.scale.setScalar(bs);});
    frame(performance.now());
  }
  var skip=0;
  function loop(t){w.requestAnimationFrame(loop);if(coarse){skip^=1;if(skip)return;}frame(t);}
  w.addEventListener('resize',resize);
  if(!coarse){w.addEventListener('pointermove',function(e){mx=e.clientX/w.innerWidth-0.5;my=e.clientY/w.innerHeight-0.5;},{passive:true});}
  var hero=d.getElementById('hero');
  if(hero){hero.addEventListener('pointerdown',function(e){if(!e.target.closest('a,button'))pulse=1;});}
  resize();
  if(!reduce){w.requestAnimationFrame(loop);}
}
if(d.readyState==='complete'){scene();}else{w.addEventListener('load',scene);}
})();
