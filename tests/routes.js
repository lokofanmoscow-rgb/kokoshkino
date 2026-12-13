// Prove each destination is reachable with the same collision code as the APK.
// The search uses integer cells and checks the space between neighbouring cells.
const fs=require('node:fs'),vm=require('node:vm')
const assets=__dirname+'/../assets/'
for(const file of ['map','render','game']){
  let source=fs.readFileSync(assets+file+'.js','utf8')
  if(file==='game')source=source.split('const cart=')[0]
  if(file==='render')source=source.replace('new THREE.Scene()','{}').replace('new THREE.PerspectiveCamera(66,1,.065,490)','{}')
  vm.runInThisContext(source,{filename:file})
}
const encode=(x,z)=>((z+30)<<10)+x+24
const parent=new Int32Array(1400*1024),queue=new Int32Array(parent.length)
const start=encode(player.x,player.z)
let head=0,end=1
queue[0]=start
parent[start]=-1
const targets=new Set(places.slice(1).map(([,x,z])=>encode(x,z)))
while(head<end && targets.size){
  const pt=queue[head++],x=(pt&1023)-24,z=(pt>>10)-30
  for(const delta of [1,-1,1024,-1024]){
    const next=pt+delta
    if(parent[next])continue
    const u=(next&1023)-24,v=(next>>10)-30
    if(!free(u,v)){parent[next]=-2;continue}
    let pass=true
    for(let i=1;i<6;i++)if(!free(x+(u-x)*i/6,z+(v-z)*i/6)){pass=false;break}
    if(!pass)continue
    parent[next]=pt
    queue[end++]=next
    targets.delete(next)
  }
}
for(const [title,x,z] of places.slice(1)){
  let pos=encode(x,z),path=[]
  if(parent[pos]<1)throw Error('No route to '+title)
  while(pos!==start){path.push(pos);pos=parent[pos]}
  player.x=places[0][1];player.z=places[0][2]
  for(const pt of path.reverse()){
    const X=(pt&1023)-24,Z=(pt>>10)-30
    step(X-player.x,Z-player.z)
    if(hypot(player.x-X,player.z-Z)>.01)throw Error('Collision on route to '+title+' at '+[X,Z])
  }
  console.log('PASS',title,path.length)
}
