import * as T from './three.module.js'
export function exhibit(works,detail){
 const $=s=>document.querySelector(s),stage=$('#stage'),label=$('#label'),n=works.length
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.025,60)
 let renderer,index=-1,start,raf,from,to,time
 try{renderer=new T.WebGLRenderer({antialias:true})}catch{}
 const current=()=>works[index]

 let goal=0,walk=0,focus=0,yaw=0,look=0,pitch=0,tilt=0,auto=false,held=0,last=0
 const clamp=T.MathUtils.clamp
 const limit=16.48
 const controls=document.createElement('button')
 controls.style.cssText='position:absolute;bottom:18px;right:18px;background:#fffefaed;padding:10px 17px;border-radius:32px;font:13px Arial;color:#222;box-shadow:0 2px 14px #211b1017'
 stage.style.position='relative'
 const captions=()=>{
  controls.textContent=auto?'Ⅱ  Pause':'▷  Walk'
  label.innerHTML=index<0?'<small>ZINA GALLERY · 14 WORKS</small>'+(auto?'Pause walk':goal>.1?'Continue walk →':'Enter gallery →'):'<small>'+String(index+1).padStart(2,'0')+' / '+n+'</small>'+current().title+' ↗'
 }
 function select(i){
  auto=false;index=clamp(i,-1,n-1)
  if(!renderer){
   index=(i+n)%n;captions()
  if(!renderer){stage.innerHTML='<button style="width:min(60vw,40vh);container-type:inline-size"><div class="frame"><div class="opening"><img src="'+current().src+'"></div></div></button>';stage.onclick=open;return}

   return
  }
  goal=index<0?0:-depth(index);look=tilt=0;captions();draw()
 }
 function toggle(){
  auto=!auto;index=-1;goal=walk
  if(auto&&walk>limit-.05){auto=false;goal=0}
  look=tilt=0;captions();draw()
 }
 function open(){if(index<0)toggle();else detail(current())}
 function step(dir){
  if(index>=0)return select(index+dir)
  if(dir<0&&walk<3.86)return select(-1)
  select(dir>0?Math.max(0,Math.floor((walk-3.85)/.94)+1):Math.ceil((walk-3.85)/.94)-1)
 }
 $('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);label.onclick=open
 controls.onclick=toggle
 if(!renderer){select(0);return}
 stage.append(controls)
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));stage.append(renderer.domElement)
 scene.background=new T.Color(0xe4eff7)
 scene.fog=new T.FogExp2(0xfffaf2,.026)
 const basic=color=>new T.MeshBasicMaterial({color})
 function add(parent,geo,mat,x,y,z,ry=0){
  const m=new T.Mesh(geo,typeof mat==='number'?basic(mat):mat)
  m.position.set(x,y,z);m.rotation.y=ry;parent.add(m);return m
 }
 const box=(p,w,h,d,m,...a)=>add(p,new T.BoxGeometry(w,h,d),m,...a)
 const plane=(p,w,h,m,...a)=>add(p,new T.PlaneGeometry(w,h),m,...a)
 function paint(w,h,fn,alpha=false){
  const c=document.createElement('canvas');c.width=w;c.height=h
  fn(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return new T.MeshBasicMaterial({map,transparent:alpha,depthWrite:!alpha})
 }
 function grad(c,w,h,colors){
  const g=c.createLinearGradient(0,0,0,h)
  colors.forEach(([v,col])=>g.addColorStop(v,col));c.fillStyle=g;c.fillRect(0,0,w,h)
 }
 function grain(c,w,h){
  const im=c.getImageData(0,0,w,h),a=im.data
  for(let i=0;i<a.length;i+=4){const v=Math.random()*5-2.5;for(let j=0;j<3;j++)a[i+j]+=v}
  c.putImageData(im,0,0)
 }

 const light=new T.DirectionalLight(0xfff8ec,2.1);light.position.set(-3,6,4);scene.add(light,new T.HemisphereLight(0xf4f8ff,0xd3c2ab,1.65))
 const skyLoader=new T.TextureLoader()
 skyLoader.load('sky.jpg',t=>{
  const c=document.createElement('canvas');c.width=4096;c.height=2048
  c.getContext('2d').drawImage(t.image,0,0,4096,2048)
  const env=new T.CanvasTexture(c);env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping
  scene.backgroundIntensity=1.48;scene.background=env;t.dispose();draw()
 })
 const studio=paint(1024,512,(c,w,h)=>{
  c.fillStyle='#16171b';c.fillRect(0,0,w,h)
  for(const x of [65,350,490,728,955]){
   c.fillStyle='#fbfcff';c.fillRect(x,50,24,250);c.fillStyle='#777d85';c.fillRect(x+26,50,14,250)
  }
  c.fillStyle='#e3edff';c.fillRect(0,60,w,90)
 }).map
 studio.mapping=T.EquirectangularReflectionMapping;scene.environment=studio
 const metal=new T.MeshStandardMaterial({color:0xbfc2c3,metalness:.48,roughness:.36})
 const glass=new T.MeshPhysicalMaterial({color:0xd9f4ff,transparent:true,opacity:.115,roughness:.06,metalness:.16,clearcoat:1,depthWrite:false,side:T.DoubleSide})
 const wall=paint(768,1024,(c,w,h)=>{
  grad(c,w,h,[[0,'#bdbab1'],[.055,'#edeae3'],[.24,'#fffef9'],[.8,'#e6e2da'],[.98,'#cecac0'],[1,'#aaa498']])
  const g=c.createRadialGradient(w/2,360,0,w/2,360,410);g.addColorStop(0,'#ffffff60');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,h);grain(c,w,h)
 })
 const floor=paint(1024,1024,(c,w,h)=>{
  c.fillStyle='#cec8bc';c.fillRect(0,0,w,h)
  c.filter='blur(12px)';c.fillStyle='#fff9e6aa'
  for(let i=-1;i<3;i++){c.beginPath();c.moveTo(160,i*512);c.lineTo(920,i*512+270);c.lineTo(920,i*512+742);c.lineTo(160,i*512+472);c.fill()}
  c.filter='none'
  const g=c.createLinearGradient(0,0,w,0)
  for(const [x,a] of [[0,.32],[.04,.09],[.3,0],[.7,0],[.96,.09],[1,.32]])g.addColorStop(x,'rgba(63,49,32,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,w,h);grain(c,w,h)
  c.fillStyle='#574d3826';for(let i=0;i<4;i++){c.fillRect(i*256,0,1,w);c.fillRect(0,i*256,w,1)}
 })
 for(let j=0;j<6;j++)plane(scene,3.8,3.8,floor,0,0,1.9-j*3.8).rotation.x=-Math.PI/2
 for(const s of [-1,1]){
  for(let j=0;j<10;j++)plane(scene,2.1,3.15,wall,s*1.9,1.575,2.1-j*2.1,-s*Math.PI/2)
  box(scene,.03,.072,21,0xe3dfd6,s*1.879,.037,-7.35)
  box(scene,.53,.17,21,0xfaf9f4,s*1.65,3.09,-7.35)

  box(scene,.51,.015,21,0xcac9c4,s*1.65,3.002,-7.35)
  box(scene,.028,.018,21,0xfffcf0,s*1.73,2.99,-7.35)
  box(scene,.055,.12,21,metal,s*1.39,3.13,-7.35)
  box(scene,.033,.066,21,metal,s*.46,3.2,-7.35)
  box(scene,.012,.014,21,0x64666a,s*.46,3.164,-7.35)
 }
 for(let j=0;j<12;j++){
  const z=2-j*1.9
  box(scene,2.8,.095,.055,metal,0,3.15,z)
  box(scene,2.8,.012,.079,0xe5e5e2,0,3.10,z)
  for(let k=-1;k<=1;k++)box(scene,.908,.014,1.86,glass,k*.926,3.238,z-.95)
 }
 plane(scene,3.8,3.15,wall,0,1.575,-17.8)
 const front=paint(512,1024,(c,w,h)=>{grad(c,w,h,[[0,'#fffef9'],[.65,'#efede6'],[1,'#d3cfc5']]);grain(c,w,h)})
 box(scene,1.85,3.02,.22,[basic(0xc9c5bb),basic(0xddd9d2),basic(0xffffff),basic(0xcccccc),front,front],-.975,1.51,-3.04)

 function layer(url,materials,amount){
  skyLoader.load(url,t=>{
   for(const m of materials){
    const c=m.map.image,ctx=c.getContext('2d');ctx.save();ctx.globalAlpha=amount
    ctx.drawImage(t.image,0,0,c.width,c.height);ctx.restore();m.map.needsUpdate=true
   }
   t.dispose();draw()
  })
 }
 layer('white_plaster_02.jpg',[front,wall],.22);layer('floor.jpg',[floor],.19)
 const enamel=new T.MeshPhysicalMaterial({color:0x101114,roughness:.19,metalness:.74,clearcoat:1,clearcoatRoughness:.09,envMapIntensity:.68})
 enamel.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eyeDir=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
   float band=eyeDir.x+eyeDir.y*.54;
   float strip=exp(-pow(abs(band-.406)*27.,2.))*.102+exp(-pow(abs(band-.235)*14.,2.))*.032;
   outgoingLight+=vec3(.86,.94,1.)*strip*max(normal.z,0.);
   #include <opaque_fragment>`)
 }
 const paths=['M0 0H258V49L77 208H258V260H0V211L181 52H0Z','M287 0H346V260H287Z','M379 0H438L595 161V0H655V260H597L439 99V260H379Z','M800 0H869L1000 260H931L906 207H763L738 260H671Z','M788 153H881L834 56Z']
 function sign(x,z){
  const pts=paths.map(d=>{
   const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d)
   let a=0,b=0
   return d.match(/[MHVL][0-9 ]+/g).map(cmd=>{
    const v=cmd.slice(1).trim().split(' ').map(Number)
    if(cmd[0]!=='V')a=v[0];if(cmd[0]!=='H')b=v.at(-1)
    return new T.Vector2((a-500)*.00113,(130-b)*.00113)
   })
  })
  for(let j=0;j<4;j++){
   const shape=new T.Shape(pts[j]);if(j===3)shape.holes.push(new T.Path(pts[4]))
   add(scene,new T.ExtrudeGeometry(shape,{depth:.025,bevelSegments:5,bevelSize:.0028,bevelThickness:.003}),enamel,x,1.72,z+.005)
  }
  const shade=paint(1536,768,c=>{
   c.translate(768,384);c.scale(1130,1130);c.translate(-.5,-.13)
   c.shadowColor='#271c14aa';c.shadowBlur=15;c.shadowOffsetX=8;c.shadowOffsetY=16
   const path=new Path2D(paths.join(''));c.scale(.001,.001);c.fill(path,'evenodd')
  },true)
  plane(scene,1.536,.768,shade,x,1.72,z)
  const sub=paint(1024,128,c=>{c.font='500 95px Arial';c.fillStyle='#151619';c.textAlign='center';c.shadowColor='#21180877';c.shadowBlur=6;c.shadowOffsetY=6;c.fillText('G  A  L  L  E  R  Y',512,95)},true)
  plane(scene,1.12,.14,sub,x,1.415,z+.008)
 }
 sign(-.975,-2.928);sign(0,-17.79)
 const shadow=paint(512,660,c=>{
  c.shadowBlur=22;c.shadowOffsetY=13;c.shadowOffsetX=6;c.shadowColor='#23191088'
  c.fillRect(54,60,404,540);c.clearRect(55,61,402,538)
 },true)
 const glazing=paint(700,980,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,h)
  for(const [x,a] of [[0,.09],[.24,.018],[.25,.04],[.7,0],[1,.02]])g.addColorStop(x,'rgba(255,255,255,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.shadowColor='#251f18aa';c.shadowBlur=5;c.shadowOffsetY=3;c.strokeStyle='#0006';c.lineWidth=5;c.strokeRect(-2,-2,w+4,h+4)
 },true)
 const loader=new T.TextureLoader(),hits=[]
 const depth=i=>-3.85-i*.94,side=i=>i%2? -1:1
 works.forEach((w,i)=>{
  const s=side(i),g=new T.Group();scene.add(g);g.position.set(s*1.899,1.51,depth(i));g.rotation.y=-s*Math.PI/2
  plane(g,.734,.95,shadow,0,-.008,.001)
  box(g,.58,.78,.038,0x1b1b19,0,0,.022)
  plane(g,.56,.76,0xfffefa,0,0,.042)
  plane(g,.505,.705,0xcac6bd,0,.0007,.043)
  const map=loader.load(w.src,()=>draw());map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const art=plane(g,.5,.7,new T.MeshBasicMaterial({map}),0,0,.044)
  plane(g,.5,.7,glazing,0,0,.045);hits.push(art)
  plane(g,.105,.065,0xfcfaf4,.398,-.29,.004)
  for(let j=0;j<3;j++)plane(g,.07-j*.012,.003,0x958f86,.393-j*.006,-.278-j*.01,.005)
 })
 const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
 function draw(){if(!raf)raf=requestAnimationFrame(render)}
 function render(now){
  raf=0;if(!stage.clientWidth||$('dialog').open){last=0;return}
  const dt=Math.min(.05,(now-last)/1000);last=now
  if(auto||held){
   goal=clamp(goal+dt*(held?held*1.65:.83),0,limit)
   if(auto&&goal===limit){auto=false;captions()}
  }
  const ease=1-Math.exp(-dt*4.4)
  walk+=(goal-walk)*ease
  const aligned=index<0?0:1-smooth(Math.abs(goal-walk),.04,1.28)
  focus+=(aligned-focus)*ease
  const entry=1-smooth(walk,0,2.4)
  const angle=index<0?look:side(index)*1.46*aligned
  yaw+=(angle-yaw)*(1-Math.exp(-dt*3.1))
  pitch+=((index<0?tilt+.046*entry:0)-pitch)*ease
  const x=.36*entry+.8*smooth(walk,0,2.45)*(1-smooth(walk,3.18,5))
  const stop=index<0?x:side(index)*(1.85-Math.min(2.35,Math.max(1.38,.85/camera.aspect)))
  camera.position.set(T.MathUtils.lerp(x,stop,focus),1.51+.005*Math.sin(walk*5)*(1-focus),-walk+.16*focus)
  camera.rotation.set(pitch,-yaw+.15*entry,0,'YXZ')
  camera.fov=T.MathUtils.lerp(clamp(72/camera.aspect,65,95),55,focus);camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  if(auto||held||Math.abs(goal-walk)+Math.abs(yaw-angle)+Math.abs(focus-aligned)+Math.abs(pitch-(index<0?tilt+.046*entry:0))>.0002)draw()
 }
 function resize(){
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return
  renderer.setSize(w,h,false);camera.aspect=w/h;draw()
 }
 function move(delta){
  auto=false;index=-1;goal=clamp(goal+delta,0,limit);look=tilt=0;captions();draw()
 }
 window.addEventListener('resize',resize);$('dialog').addEventListener('close',draw)
 window.addEventListener('keydown',e=>{
  if(!stage.clientWidth||$('dialog').open)return
  const k=e.key.toLowerCase()
  if(['arrowup','arrowdown','w','s'].includes(k)){
   e.preventDefault();if(!e.repeat){held=['w','arrowup'].includes(k)?1:-1;move(held*.18)}
  }else if(k==='home')select(-1)
  else if(k==='arrowright'||k==='arrowleft'){if(!e.repeat)step(k==='arrowright'?1:-1)}
 })
 window.addEventListener('keyup',e=>{if(['arrowup','arrowdown','w','s'].includes(e.key.toLowerCase()))held=0})
 window.addEventListener('blur',()=>held=0)
 stage.onwheel=e=>{e.preventDefault();move(clamp((e.deltaY||e.deltaX)*.004,-.85,.85))}
 const canvas=renderer.domElement
 canvas.onpointerdown=e=>{start=[e.clientX,e.clientY,walk,yaw,pitch];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(!start)return
  const dx=e.clientX-start[0],dy=e.clientY-start[1]
  if(Math.hypot(dx,dy)<5)return
  start[5]=true;auto=false;index=-1
  goal=clamp(start[2]-dy*.008,0,limit);look=clamp(start[3]-dx*.005,-1.55,1.55)
  tilt=clamp(start[4]+dy*.00065,-.3,.55);captions();draw()
 }
 canvas.onpointercancel=()=>start=null
 canvas.onpointerup=e=>{
  const old=start;start=null;if(!old||old[5])return
  const b=canvas.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
  const hit=ray.intersectObjects(hits)[0]
  if(hit){const i=hits.indexOf(hit.object);if(i===index)open();else select(i)}
  else toggle()
 }
 resize();captions()
}
