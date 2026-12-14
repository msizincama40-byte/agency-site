(function(){
'use strict';
try{if(window.top!==window.self){window.top.location.href=window.self.location.href;}}catch(e){document.documentElement.textContent='';}
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var root=document.documentElement;
function clamp(v,a,b){return Math.min(b,Math.max(a,v));}
function ease(t){return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
var hero=document.getElementById('hero');
var canvas=document.getElementById('scene');
var meter=document.getElementById('meter');
var cap=document.getElementById('cap');
function heroProgress(){if(!hero)return 1;var span=hero.offsetHeight-window.innerHeight;if(span<=0)return 1;return clamp(-hero.getBoundingClientRect().top/span,0,1);}
var pT=reduce?1:heroProgress();
var pS=pT;
function updateUi(p){
  if(meter)meter.style.transform='scaleX('+p.toFixed(3)+')';
  if(cap){var txt=p>0.92?'Assembled. Every page we ship is built part by part.':'Scroll to assemble';if(cap.textContent!==txt)cap.textContent=txt;}
}
function initScene(){
  if(!canvas||!window.THREE){root.classList.add('no-webgl');return;}
  var renderer;
  try{renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true});}catch(e){root.classList.add('no-webgl');return;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
  renderer.setClearColor(0x000000,0);
  var scene=new THREE.Scene();
  var camera=new THREE.PerspectiveCamera(40,1,0.1,100);
  camera.position.set(0,0,16);
  scene.add(new THREE.AmbientLight(0xffffff,0.6));
  var key=new THREE.DirectionalLight(0xffffff,1.1);key.position.set(4,6,10);scene.add(key);
  var fill=new THREE.PointLight(0x7FD1B9,0.9);fill.position.set(-8,-4,6);scene.add(fill);
  var COLS=18,ROWS=10,N=COLS*ROWS;
  var palette=[0xE7E2D0,0x3B5BFF,0xF4B63F,0x7FD1B9,0x1B5A5C];
  var mat=new THREE.MeshStandardMaterial({roughness:0.38,metalness:0.08});var mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(0.92,0.92,0.14),mat,N);
  var group=new THREE.Group();group.add(mesh);scene.add(group);
  var D=[],c=new THREE.Color(),k=0,i,j;
  for(i=0;i<COLS;i++){for(j=0;j<ROWS;j++){
    var tx=i-(COLS-1)/2,ty=j-(ROWS-1)/2;
    var d=Math.abs(tx)+Math.abs(ty)*1.5;
    var idx=(Math.floor(d/2.1)+((i+j)%7===0?1:0))%palette.length;
    c.setHex(palette[idx]);mesh.setColorAt(k,c);
    D.push({tx:tx,ty:ty,sx:(Math.random()-0.5)*34,sy:(Math.random()-0.5)*20,sz:-6+Math.random()*12,rx:(Math.random()-0.5)*6,ry:(Math.random()-0.5)*6,rz:(Math.random()-0.5)*6,delay:Math.random()*0.5,ph:Math.random()*6.28});
    k++;
  }}
  mesh.instanceColor.needsUpdate=true;
  var dummy=new THREE.Object3D();
  var mx=0,my=0;
  if(!reduce){window.addEventListener('pointermove',function(e){mx=e.clientX/window.innerWidth-0.5;my=e.clientY/window.innerHeight-0.5;},{passive:true});}
  function resize(){
    var w=canvas.clientWidth||window.innerWidth,h=canvas.clientHeight||window.innerHeight;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
    var visH=2*16*Math.tan(THREE.MathUtils.degToRad(20)),visW=visH*camera.aspect,s,ox=0,oy=0;
    if(camera.aspect>=1.3){s=0.82;ox=Math.max(0,(visW-COLS*s)/2-0.6);}else{s=Math.min(0.8,0.62*camera.aspect);oy=visH*0.27;}
    group.scale.setScalar(s);group.position.set(ox,oy,0);
    draw(performance.now());
  }
  function draw(t){
    if(!reduce){pT=heroProgress();pS+=(pT-pS)*0.08;}else{pS=1;}
    updateUi(pS);
    for(var n=0;n<N;n++){
      var o=D[n],q=clamp(pS*1.5-o.delay,0,1),e=ease(q),f=(1-e);
      dummy.position.set(
        o.sx*f+o.tx*e+(reduce?0:Math.sin(t*0.0006+o.ph)*0.5*f),
        o.sy*f+o.ty*e+(reduce?0:Math.cos(t*0.0005+o.ph)*0.5*f),
        o.sz*f+Math.sin(Math.PI*e)*1.4
      );
      dummy.rotation.set(o.rx*f,o.ry*f,o.rz*f);
      dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;
    var ty2=-0.2*(1-pS)+mx*0.25,tx2=0.1*(1-pS)+my*0.18;
    group.rotation.y+=(ty2-group.rotation.y)*0.06;
    group.rotation.x+=(tx2-group.rotation.x)*0.06;
    mat.color.setScalar(0.45+0.55*pS);renderer.render(scene,camera);
  }
  var running=false,visible=true;
  function loop(t){if(!visible){running=false;return;}draw(t);window.requestAnimationFrame(loop);}
  function start(){if(!running&&!reduce){running=true;window.requestAnimationFrame(loop);}}
  window.addEventListener('resize',resize);
  resize();
  if('IntersectionObserver' in window&&hero){
    new IntersectionObserver(function(en){visible=en[0].isIntersecting;if(visible)start();},{threshold:0}).observe(hero);
  }
  start();
}
initScene();
var faqs=[].slice.call(document.querySelectorAll('.faq details'));
faqs.forEach(function(d){d.addEventListener('toggle',function(){if(d.open){faqs.forEach(function(o){if(o!==d)o.open=false;});}});});
if(window.gsap&&window.ScrollTrigger&&!reduce){
  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('anim');
  gsap.from('.ln',{yPercent:110,duration:1.1,ease:'power4.out',stagger:0.12,delay:0.1});
  gsap.from('.hero-sub,.hero .btns',{opacity:0,y:18,duration:0.8,delay:0.7,stagger:0.1});
  var steps=gsap.utils.toArray('.step'),tiles=gsap.utils.toArray('.tile');
  steps.forEach(function(s,idx){
    ScrollTrigger.create({trigger:s,start:'top 62%',end:'bottom 62%',onUpdate:function(self){
      s.classList.toggle('on',self.isActive);
      if(tiles[idx])tiles[idx].classList.toggle('on',self.progress>0);
    }});
  });
}else{
  [].slice.call(document.querySelectorAll('.tile')).forEach(function(t){t.classList.add('on');});
}
})();
