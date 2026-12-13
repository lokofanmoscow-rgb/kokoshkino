'use strict'
const $=id=>document.getElementById(id)
const places=[
  ['Станция Кокошкино',732,622,.74,.07],
  ['Ленина, 1',441,705,.84,.16],
  ['Площадь у «Пятёрочки»',351,679,-.18,.075],
  ['Школьная улица',400,746,-2.14,.08],
  ['Школа № 2057',437,1154,-.36,.1],
  ['Дачная · «Чижик»',717,804,1.81,.06],
  ['Зайцевское шоссе',167,585,2.1,.07],
  ['Дзержинского · Поликлиника',269,219,1.43,.09],
  ['Храмы на Труда',413,129,-1.62,.25],
  ['Улица Кирова',579,507,.16,.095]
]
const player={x:places[0][1],z:places[0][2],yaw:places[0][3],pitch:places[0][4]}
const move={x:0,y:0,run:false}
const keys=new Set(),visited=new Set()
let active=-1,selected=0,opened=false,ready=false,dirty=true,previous=0,elapsed=0,walked=0,lastHUD=0,lastSave=0
let nextRail=0,noticeId,joystick,look,ctx,ambient,nextChirp=0,nextStep=0
const meters=(x,z)=>Math.round(hypot(player.x-x,player.z-z)/1.038)
const distanceTo=i=>meters(places[i][1],places[i][2])
function notify(message){
  clearTimeout(noticeId)
  $('toast').textContent=message
  $('toast').hidden=false
  noticeId=setTimeout(()=>$('toast').hidden=true,2400)
}
function inside(x,z,p){
  let odd=false
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[u,v]=p[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)odd=!odd
  }
  return odd
}
function lineDistance(x,z,ax,az,bx,bz){
  const u=bx-ax,v=bz-az
  const t=clamp(((x-ax)*u+(z-az)*v)/(u*u+v*v||1),0,1)
  return hypot(x-ax-u*t,z-az-v*t)
}
// Index static collision shapes in 16 m cells. Substeps prevent crossing thin edges.
const cells=new Map(),roads=[]
function index(poly,r=.33,closed=true){
  const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1])
  const o={poly,r,closed}
  for(let i=Math.floor((Math.min(...xs)-r)/16);i<=Math.floor((Math.max(...xs)+r)/16);i++)
    for(let j=Math.floor((Math.min(...zs)-r)/16);j<=Math.floor((Math.max(...zs)+r)/16);j++){
      const id=i*256+j
      if(!cells.has(id))cells.set(id,[])
      cells.get(id).push(o)
    }
}
for(const b of district.buildings)index(b[6])
for(const [,p] of district.fences)for(let i=1;i<p.length;i++)index([p[i-1],p[i]],.26,false)
for(const [x,z,a] of district.cars)index([[-2,-.91],[2,-.91],[2,.91],[-2,.91]].map(([u,v])=>offset(x,z,a,u,v)))
for(const [x,z] of district.trees)index([[x,z],[x+.01,z]],.34,false)
for(const [k,x,z,a] of district.props){
  if(k==='bench')index([offset(x,z,a,-1,0),offset(x,z,a,1,0)],.49,false)
  if(k==='lamp'||k==='street_lamp')index([[x,z],[x+.01,z]],.29,false)
}
for(const [k,w,name,p] of district.roads)if(k>0&&name)for(let i=1;i<p.length;i++)roads.push([name,...p[i-1],...p[i]])
function free(x,z){
  if(!inside(x,z,district.border))return false
  for(let i=17;i<district.border.length-1;i++)
    if(lineDistance(x,z,...district.border[i],...district.border[i+1])<3)return false
  const nearby=cells.get(Math.floor(x/16)*256+Math.floor(z/16))
  if(nearby)for(const {poly,r,closed} of nearby){
    if(closed&&inside(x,z,poly))return false
    for(let j=closed?0:1;j<poly.length;j++)
      if(lineDistance(x,z,...poly[j],...poly[(j+poly.length-1)%poly.length])<r)return false
  }
  return true
}
function step(dx,dz){
  const n=Math.ceil(hypot(dx,dz)/.18)
  for(let i=0;i<n;i++){
    if(free(player.x+dx/n,player.z))player.x+=dx/n
    if(free(player.x,player.z+dz/n))player.z+=dz/n
  }
}
function save(){
  if(!ready)return
  try{localStorage.setItem('walk1',JSON.stringify({player,visited:[...visited],active}))}catch{}
}
function restore(){
  try{
    const s=JSON.parse(localStorage.getItem('walk1'))
    if(!s)return
    if(free(s.player.x,s.player.z))Object.assign(player,s.player)
    for(const i of s.visited)if(places[i])visited.add(i)
    if(places[s.active])active=s.active
  }catch{}
}
function nearbyStreet(){
  let best=Infinity,title='Кокошкино'
  if(meters(737,618)<35)return 'МЦД-4  ·  Кокошкино'
  for(const [name,...p] of roads){
    const d=lineDistance(player.x,player.z,...p)
    if(d<best){best=d;title=name}
  }
  return title
}
function updateHUD(){
  const title=nearbyStreet()
  if($('street').textContent!==title)$('street').textContent=title
  for(let i=0;i<places.length;i++)if(distanceTo(i)<15){
    if(active===i){active=-1;notify('Вы на месте  ·  '+places[i][0])}
    if(!visited.has(i)){
      visited.add(i)
      if(visited.size>1)notify(visited.size===places.length?'Все места открыты!':'Открыто  ·  '+places[i][0])
      save()
    }
  }
  $('score').textContent=visited.size+' / '+places.length
  $('goal').hidden=active<0
  if(active>=0){
    const [title,x,z]=places[active]
    $('goal').querySelector('span').textContent=title+'  ·  '+distanceTo(active)+' м'
    $('goal').querySelector('svg').style.transform='rotate('+(Math.atan2(x-player.x,player.z-z)-player.yaw)+'rad)'
  }
  mapDraw(false)
}
const cart=surface(1800,2800)
function cartography(){
  const c=cart
  c.scale(2,2);c.translate(50,50)
  c.lineCap=c.lineJoin='round'
  function line(p,fill,color,w){
    c.beginPath();for(const [x,z] of p)c.lineTo(x,z)
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(color){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
  }
  line(district.border,'#f1f0df','#b6cba8',3)
  for(const [k,p] of district.land)line(p,k==='square'||k==='parking'?'#dcdedb':k==='wood'?'#a1c595':'#c6dfad')
  for(const [rank,w,name,p] of district.roads)line(p,null,rank===2?'#9ca8a7':'#ffffff',rank===2?w+4:w+1)
  for(const [rank,w,name,p] of district.roads)if(rank===2)line(p,null,'#ffffff',w+1)
  line(district.border.slice(17),null,'#44605d',6)
  c.setLineDash([6,7]);line(district.border.slice(17),null,'#d4e4cc',2.4);c.setLineDash([])
  for(const [kind,,,,,,p] of district.buildings)line(p,kind==='apartments'?'#c1b6a4':kind==='retail'?'#ecb692':'#cbc5b7','#b2aa9c',.75)
}
let mapTransform
function mapDraw(full){
  const c=$(full?'full':'radar').getContext('2d')
  if(full){c.canvas.width=c.canvas.clientWidth*2;c.canvas.height=c.canvas.clientHeight*2}
  const W=c.canvas.width,H=c.canvas.height
  const s=full?Math.min((W-58)/812,(H-51)/1340):1.55
  const tx=W/2-(full?377:player.x)*s,ty=H/2-(full?642:player.z)*s
  if(full)mapTransform={s,tx,ty}
  c.fillStyle='#cedfc5';c.fillRect(0,0,W,H)
  c.drawImage(cart.canvas,tx-50*s,ty-50*s,900*s,1400*s)
  const px=player.x*s+tx,pz=player.z*s+ty
  if(full){
    for(const [name,x,z,a] of [['Зайцевское ш.',112,742,-1.48],['ул. Ленина',437,477,-1.48],['МЦД-4',799,475,1.56],['Дачная ул.',640,1060,-1.16],['Школьная ул.',285,830,-.81]]){
      c.save();c.translate(x*s+tx,z*s+ty);c.rotate(a)
      c.font='bold 19px sans-serif';c.textAlign='center'
      c.lineWidth=5;c.strokeStyle='#f6f7ed';c.strokeText(name,0,0)
      c.fillStyle='#415951';c.fillText(name,0,0);c.restore()
    }
  }
  places.forEach(([,x,z],i)=>{
    const goal=i===(full?selected:active),r=full?(goal?23:19):goal?11:7
    if(!full&&distanceTo(i)<10)return
    c.fillStyle=goal?'#ed7137':visited.has(i)?'#19765c':'#283c45'
    c.beginPath();c.arc(tx+x*s,ty+z*s,r,0,PI*2);c.fill()
    c.strokeStyle='white';c.lineWidth=3;c.stroke()
    if(full){
      c.fillStyle='#fff';c.font='bold 22px sans-serif';c.textAlign='center'
      c.fillText(i+1,tx+x*s,ty+z*s+7)
    }
  })
  c.save();c.translate(px,pz);c.rotate(player.yaw)
  c.fillStyle='#2166ff35';c.beginPath();c.moveTo(0,0)
  c.arc(0,0,full?42:80,-2.18,-.96);c.fill()
  c.fillStyle='#2369e9';c.lineWidth=4;c.lineJoin='round';c.strokeStyle='#fff'
  c.beginPath();c.moveTo(0,-22);c.lineTo(15,14);c.lineTo(0,8);c.lineTo(-15,14);c.closePath();c.fill();c.stroke();c.restore()
}
function choose(i){
  selected=i
  Array.from($('places').children).forEach((el,j)=>{
    el.className='place'+(visited.has(j)?' done':'')+(i===j?' sel':'')
    el.lastChild.textContent=distanceTo(j)+' м'
  })
  $('guide').lastChild.textContent=active===i?'Убрать цель':'Выбрать цель'
  mapDraw(true)
}
function toggleMap(show){
  opened=show
  clearInput()
  $('atlas').hidden=!show;$('hud').hidden=show
  $('hint').hidden=true
  if(show){
    $('count').textContent='Открыто мест  ·  '+visited.size+' из '+places.length
    const next=places.findIndex((p,i)=>!visited.has(i))
    choose(active>=0?active:Math.max(0,next))
    $('places').children[selected].scrollIntoView({block:'nearest'})
  }else{dirty=true;updateHUD();save()}
}
function travel(i){
  const [,x,z,yaw,pitch]=places[i]
  if(!free(x,z)){notify('Место занято');return}
  Object.assign(player,{x,z,yaw,pitch})
  active=-1;toggleMap(false)
}
function mapControls(){
  places.forEach(([title],i)=>{
    const el=document.createElement('button')
    el.innerHTML='<b>'+(i+1)+'</b>'+title+'<span></span>'
    el.onclick=()=>choose(i)
    $('places').append(el)
  })
  $('mini').onclick=$('map').onclick=()=>toggleMap(true)
  $('closeMap').onclick=()=>toggleMap(false)
  $('travel').onclick=()=>travel(selected)
  $('guide').onclick=()=>{active=active===selected?-1:selected;toggleMap(false)}
  $('full').onclick=e=>{
    const {s,tx,ty}=mapTransform
    let dist=50,index=-1
    places.forEach(([,x,z],i)=>{
      const d=hypot(tx+x*s-e.offsetX*2,ty+z*s-e.offsetY*2)
      if(d<dist){dist=d;index=i}
    })
    if(index>=0){choose(index);$('places').children[index].scrollIntoView({block:'nearest'})}
  }
}
function soundToggle(){
  if(!ctx){
    ctx=new AudioContext()
    const n=ctx.sampleRate*3,buffer=ctx.createBuffer(1,n,ctx.sampleRate),samples=buffer.getChannelData(0)
    for(let i=0;i<n;i++)samples[i]=Math.random()*2-1
    const noise=ctx.createBufferSource(),wind=ctx.createBiquadFilter(),vol=ctx.createGain()
    noise.buffer=buffer;noise.loop=true;wind.frequency.value=630;vol.gain.value=.056
    noise.connect(wind);wind.connect(vol);vol.connect(ctx.destination);noise.start()
    ambient=false
  }
  ambient=!ambient
  if(ambient)ctx.resume()
  else ctx.suspend()
  $('audio').setAttribute('aria-pressed',ambient)
  $('audio').querySelector('use').setAttribute('href',ambient?'#sound':'#silent')
}
function chirp(freq,to,duration,amp,delay){
  const at=ctx.currentTime+delay,osc=ctx.createOscillator(),v=ctx.createGain()
  osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(to,at+duration)
  v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(amp,at+.013)
  v.gain.exponentialRampToValueAtTime(.0001,at+duration)
  osc.connect(v);v.connect(ctx.destination);osc.start(at);osc.stop(at+duration)
}
function clearInput(){
  keys.clear();joystick=look=null
  move.x=move.y=0;$('nub').style.transform=''
}
function controls(){
  const stick=$('stick'),cam=$('look')
  const drag=e=>{
    const b=stick.getBoundingClientRect()
    const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
    const r=b.width*.33,l=Math.max(r,hypot(x,y))
    move.x=x/l;move.y=-y/l
    $('nub').style.transform='translate('+move.x*r+'px,'+(-move.y*r)+'px)'
  }
  stick.onpointerdown=e=>{
    if(joystick!=null)return
    joystick=e.pointerId;stick.setPointerCapture(joystick);drag(e);$('hint').hidden=true
  }
  stick.onpointermove=e=>{if(joystick===e.pointerId)drag(e)}
  stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=e=>{
    if(joystick===e.pointerId){joystick=null;move.x=move.y=0;$('nub').style.transform=''}
  }
  cam.onpointerdown=e=>{
    if(look)return
    look={id:e.pointerId,x:e.clientX,y:e.clientY};cam.setPointerCapture(look.id)
  }
  cam.onpointermove=e=>{
    if(!look||look.id!==e.pointerId)return
    player.yaw+=(e.clientX-look.x)*3.95/innerWidth
    player.pitch=clamp(player.pitch-(e.clientY-look.y)*1.87/innerHeight,-1.25,1.38)
    look.x=e.clientX;look.y=e.clientY;dirty=true
  }
  cam.onlostpointercapture=cam.onpointerup=cam.onpointercancel=e=>{if(look?.id===e.pointerId)look=null}
  $('sprint').onclick=()=>{
    move.run=!move.run;$('sprint').setAttribute('aria-pressed',move.run)
    notify(move.run?'Бег включён':'Прогулочный шаг')
  }
  $('audio').onclick=soundToggle
  window.onkeydown=e=>{
    if(e.code==='KeyM'&&!e.repeat)toggleMap(!opened)
    if(e.code==='Escape'&&opened)toggleMap(false)
    keys.add(e.code)
  }
  window.onkeyup=e=>keys.delete(e.code)
  window.onblur=()=>{clearInput();save()}
  document.onvisibilitychange=()=>{
    clearInput();save()
    if(ambient){if(document.hidden)ctx.suspend();else ctx.resume()}
    if(!document.hidden){dirty=true;previous=0}
  }
}
function resize(){
  const ratio=Math.min(devicePixelRatio,Math.sqrt(1050000/(innerWidth*innerHeight)))
  renderer.setPixelRatio(ratio)
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight
  camera.fov=clamp(124/camera.aspect,56,78)
  camera.updateProjectionMatrix();dirty=true
  if(opened)mapDraw(true)
}
function tick(t){
  requestAnimationFrame(tick)
  const dt=previous?Math.min(.08,(t-previous)/1000):0
  previous=t
  if(opened||document.hidden)return
  elapsed+=dt
  const turn=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
  if(turn){player.yaw+=turn*dt*1.95;dirty=true}
  const u=move.x+Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
  const v=move.y+Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))
  const run=move.run||keys.has('ShiftLeft')
  let bob=0
  if(hypot(u,v)>.09){
    const d=(run?6.55:2.32)*dt/Math.max(1,hypot(u,v))
    const {x,z,yaw}=player
    step((u*cos(yaw)+v*sin(yaw))*d,(u*sin(yaw)-v*cos(yaw))*d)
    walked+=hypot(player.x-x,player.z-z)
    bob=.026*sin(walked*4.3)
    if(ambient&&walked>=nextStep){chirp(162,55,.135,.091,0);nextStep=walked+(run?1.67:.96)}
    dirty=true
  }
  if(ambient&&elapsed>nextChirp){
    chirp(2140,3240,.19,.018,0);chirp(3140,2480,.17,.014,.2);nextChirp=elapsed+4+rand()*7
  }
  if(t>nextRail){
    const was=train.visible
    if(updateTrain(elapsed)||was)dirty=true
    nextRail=t+50
  }
  if(dirty){
    drawScene(player.x,player.z,player.yaw,player.pitch,bob)
    if(t-lastHUD>91){updateHUD();lastHUD=t}
    if(t-lastSave>1700){save();lastSave=t}
    dirty=false
  }else if(lastHUD< t-120&&lastHUD>0){updateHUD();lastHUD=0;save()}
}
window.handleBack=()=>{
  if(opened){toggleMap(false);return true}
  save();return false
}
async function boot(){
  try{
    await loadWorld()
    $('loading').textContent='Расставляем дома и деревья…'
    await new Promise(resolve=>setTimeout(resolve,35))
    buildTown();cartography();mapControls();restore();controls();resize()
    window.addEventListener('resize',resize)
    $('view').addEventListener('webglcontextrestored',()=>location.reload())
    ready=true
    $('load').hidden=true;$('hud').hidden=false
    updateHUD();requestAnimationFrame(tick)
    setTimeout(()=>$('hint').hidden=true,6800)
  }catch(e){
    $('loading').textContent='Не удалось загрузить 3D. Проверьте поддержку WebGL и обновите Android System WebView. '+e.message
    console.error(e)
  }
}
boot()
