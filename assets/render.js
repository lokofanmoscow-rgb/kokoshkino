'use strict'
const PI=Math.PI, sin=Math.sin, cos=Math.cos, hypot=Math.hypot
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))
let randomSeed=721
function rand(){randomSeed=(Math.imul(1664525,randomSeed)+1013904223)>>>0;return randomSeed/4294967296}
const pick=items=>items[Math.floor(rand()*items.length)]
const scene=new THREE.Scene()
const camera=new THREE.PerspectiveCamera(66,1,.065,490)
const materials={}, groups=[], batches=new Map()
let renderer,sky,ground,train
function surface(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
}
function texture(src,repeat=true){
  const t=src instanceof HTMLCanvasElement?new THREE.CanvasTexture(src):new THREE.Texture(src)
  if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping
  t.anisotropy=2;t.needsUpdate=true
  return t
}
const vertex=`
  attribute vec3 color;
  varying vec2 vUV;
  varying vec3 tint;
  varying vec3 world;
  void main(){
    vUV=uv; tint=color;
    world=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`
const fog=`
  varying vec2 vUV;
  varying vec3 tint;
  varying vec3 world;
  vec3 air(vec3 rgb){
    float d=distance(world,cameraPosition);
    float haze=1.-exp(-d*d*.000019);
    return mix(rgb,vec3(.785,.858,.914),haze);
  }`
function material(name,map,cutoff=0){
  materials[name]=new THREE.ShaderMaterial({
    uniforms:{tex:{value:map}},vertexShader:vertex,side:THREE.DoubleSide,
    fragmentShader:fog+`
      uniform sampler2D tex;
      void main(){
        vec4 paint=texture2D(tex,vUV);
        if(paint.a<${cutoff.toFixed(2)}) discard;
        gl_FragColor=vec4(air(paint.rgb*tint),1.);
      }`
  })
}
// Mesh batches are culled by distance and cell. No per-window draw calls.
let range=300
function batch(mat,x,z){
  const size=range>=260?142:72
  const key=[mat,range,Math.floor(x/size),Math.floor(z/size)].join('/')
  if(!batches.has(key))batches.set(key,{mat,range,pos:[],uv:[],col:[],idx:[]})
  return batches.get(key)
}
function flush(parent=scene){
  for(const b of batches.values()){
    const g=new THREE.BufferGeometry()
    for(const [key,arr,n] of [['position',b.pos,3],['uv',b.uv,2],['color',b.col,3]])
      g.setAttribute(key,new THREE.Float32BufferAttribute(arr,n))
    g.setIndex(b.idx);g.computeBoundingSphere()
    const m=new THREE.Mesh(g,materials[b.mat])
    parent.add(m)
    if(parent===scene)groups.push({m,limit:b.range+g.boundingSphere.radius*.67,c:g.boundingSphere.center})
  }
  batches.clear()
}
function vertexAt(b,p,c,shade,u,v){
  b.pos.push(...p);b.uv.push(u,v)
  b.col.push(((c>>16)&255)*shade/255,((c>>8)&255)*shade/255,(c&255)*shade/255)
}
function quad(mat,A,B,C,D,color,light=1,uv=[0,0,1,1],base=1){
  const b=batch(mat,(A[0]+C[0])/2,(A[2]+C[2])/2),i=b.pos.length/3
  vertexAt(b,A,color,light*base,uv[0],uv[1]);vertexAt(b,B,color,light*base,uv[2],uv[1])
  vertexAt(b,C,color,light,uv[2],uv[3]);vertexAt(b,D,color,light,uv[0],uv[3])
  b.idx.push(i,i+1,i+2,i,i+2,i+3)
}
function lit(a){return .78+.25*Math.max(0,.76*sin(a)+.65*cos(a))}
function offset(x,z,a,u,v){return [x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v]}
function face(x,z,a,w,y,h,color,mat='solid',uv,light=lit(a),base=1){
  const u=w*cos(a)/2,v=w*sin(a)/2
  quad(mat,[x-u,y,z-v],[x+u,y,z+v],[x+u,y+h,z+v],[x-u,y+h,z-v],color,light,uv,base)
}
function flat(x,z,a,w,d,y,c){
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
    const [X,Z]=offset(x,z,a,u*w/2,v*d/2)
    return [X,y,Z]
  })
  quad('solid',...pts,c,1.05)
}
function box(x,z,a,w,d,y,h,c){
  for(const s of [-1,1]){
    face(...offset(x,z,a,0,s*d/2),a+(s<0?PI:0),w,y,h,c)
    face(...offset(x,z,a,s*w/2,0),a-s*PI/2,d,y,h,c)
  }
  flat(x,z,a,w,d,y+h,c)
  if(y>.2)flat(x,z,a,w,d,y,c&0xeeeeee)
}
function pole(x,z,r,y,h,c,r2=r,sides=6){
  for(let i=0;i<sides;i++){
    const a=2*PI*i/sides,b=2*PI*(i+1)/sides
    const at=(t,l,H)=>[x+l*cos(t),H,z+l*sin(t)]
    quad('solid',at(a,r,y),at(b,r,y),at(b,r2,y+h),at(a,r2,y+h),c,lit((a+b)/2-PI/2))
  }
}
function cap(p,y,color){
  const ids=THREE.ShapeUtils.triangulateShape(p.map(([x,z])=>new THREE.Vector2(x,z)),[])
  const b=batch('solid',...p[0]),i=b.pos.length/3
  for(const [x,z] of p)vertexAt(b,[x,y,z],color,1,0,0)
  for(const [u,v,w] of ids)b.idx.push(i+u,i+v,i+w)
}
function edges(p,fn,closed=true){
  for(let i=0;i<p.length-(closed?0:1);i++){
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
    fn((x+u)/2,(z+v)/2,Math.atan2(z-v,x-u),hypot(x-u,z-v),i)
  }
}
async function loadWorld(){
  renderer=new THREE.WebGLRenderer({canvas:document.querySelector('#view'),antialias:true,alpha:false,powerPreference:'high-performance'})
  const files=['terrain.png','asphalt_02.jpg','grass_ground.jpg','brick_pavement_02.jpg','sky.jpg','tree0.webp','tree1.webp','tree2.webp']
  const imgs=await Promise.all(files.map(src=>new Promise((resolve,reject)=>{
    const im=new Image()
    im.onload=()=>resolve(im);im.onerror=()=>reject(Error(src));im.src='img/'+src
  })))
  const white=surface(2,2);white.fillStyle='white';white.fillRect(0,0,2,2)
  material('solid',texture(white.canvas))
  for(let i=0;i<3;i++)material('tree'+i,texture(imgs[5+i],false),.36)
  const skyMat=new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,uniforms:{skyMap:{value:texture(imgs[4])}},
    vertexShader:`varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;uniform sampler2D skyMap;
    void main(){
      vec3 d=normalize(dir);
      vec2 uv=vec2(atan(d.z,d.x)/6.283185+.294,asin(d.y)/3.141593+.499);
      vec3 rgb=texture2D(skyMap,uv).rgb*vec3(.91,1.06,1.19)+vec3(.012,.025,.02);
      gl_FragColor=vec4(mix(vec3(.785,.858,.914),rgb,smoothstep(-.04,.26,d.y)),1.);
    }`
  })
  sky=new THREE.Mesh(new THREE.SphereGeometry(440,44,24),skyMat)
  sky.renderOrder=-2;scene.add(sky)
  const floorMat=new THREE.ShaderMaterial({
    uniforms:{mask:{value:texture(imgs[0],false)},road:{value:texture(imgs[1])},grass:{value:texture(imgs[2])},brick:{value:texture(imgs[3])}},
    vertexShader:vertex,fragmentShader:fog+`
      uniform sampler2D mask,road,grass,brick;
      void main(){
        vec2 p=world.xz;
        vec2 uv=(p+50.)/vec2(900.,1400.);
        vec3 t=texture2D(mask,vec2(uv.x,1.-uv.y)).rgb;
        if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)t=vec3(0.,0.,1.);
        vec3 g=texture2D(grass,p/6.).rgb*vec3(.98,1.36,.96);
        g*=.74+texture2D(grass,p/31.).rgb*.72;
        vec3 r=texture2D(road,p/5.6).rgb*vec3(1.04,1.05,1.12);
        r*=.82+texture2D(road,p/17.).rgb*.52;
        vec3 b=texture2D(brick,p/4.4).rgb*vec3(1.80,1.92,2.01);
        vec3 rgb=(g*(1.-t.r-t.g)+r*t.r+b*t.g);
        gl_FragColor=vec4(air(rgb*vec3(t.b,mix(t.b,1.,.09),mix(t.b,1.,.28))),1.);
      }`
  })
  ground=new THREE.Mesh(new THREE.PlaneGeometry(1900,2300),floorMat)
  ground.rotation.x=-PI/2;ground.position.set(390,0,640);scene.add(ground)
}
function drawScene(x,z,yaw,pitch,bob){
  camera.position.set(x,1.75+bob,z)
  camera.rotation.set(pitch,-yaw,0,'YXZ')
  sky.position.copy(camera.position)
  for(const {m,limit,c} of groups)m.visible=(c.x-x)**2+(c.z-z)**2<limit*limit
  renderer.render(scene,camera)
}
