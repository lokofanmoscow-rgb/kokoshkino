// Bake static terrain layers and original cutout trees for slower phones.
let seed=17
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const PI=Math.PI, sin=Math.sin, cos=Math.cos
function canvas(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c.getContext('2d')
}
function path(c,p,closed=false){
  c.beginPath()
  for(const [x,y] of p)c.lineTo(x,y)
  if(closed)c.closePath()
}
function tree(id){
  const c=canvas(768,1024)
  const birch=id===1, spruce=id===2
  function branch(x,y,a,l,w,n){
    const dx=cos(a)*l,dy=sin(a)*l
    c.lineWidth=w
    c.strokeStyle=birch&&w>3?'#acaba0':'#3e3831'
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.32,y+dy*.56,x+dx,y+dy);c.stroke()
    if(w>2){
      c.strokeStyle=birch?'#5c584c':'#716559';c.lineWidth=w*.33
      c.beginPath(); c.moveTo(x-w*.25,y); c.lineTo(x+dx-w*.2,y+dy); c.stroke()
      if(birch)for(let i=0;i<l/15;i++){
        const s=rand()
        c.fillStyle='#48433a';c.fillRect(x+dx*s-w*.43,y+dy*s,w*rand(),1+rand()*2)
      }
    }
    const tx=x+dx,ty=y+dy
    if(n===0){ tuft(tx,ty,24+rand()*30); return }
    branch(tx,ty,a+(rand()-.5)*.8,l*.73,w*.68,n-1)
    branch(tx,ty,a+(rand()<.5?1:-1)*(.35+rand()*.65),l*.69,w*.58,n-1)
  }
  function tuft(x,y,r){
    const light=rand()*.6+.22-(x-384)/880+(500-y)/1300
    const base=spruce?[36,65,41]:birch?[68,95,34]:[43,77,32]
    const tint=spruce?[47,54,30]:[88,83,32]
    const shade=(k)=>'rgb('+base.map((v,i)=>Math.round(v+k*tint[i])).join(',')+')'
    for(let i=0;i<125;i++){
      const a=rand()*6.28, d=Math.sqrt(rand())*r
      const u=cos(a)*d,v=sin(a)*d*(birch?1.26:.88)
      const sz=1.2+rand()*3.4
      c.fillStyle=shade(light-(u+v)/r*.26+rand()*.43-.28)
      c.beginPath();c.ellipse(x+u,y+v,sz*1.35,sz*.72,a,0,2*PI);c.fill()
    }
  }
  c.lineCap='round'
  let x=384,y=1018
  const pts=[]
  for(let i=0;i<23;i++){
    const dx=(rand()-.5)*(spruce?4:11), w=(spruce?17:birch?16:24)*(1-i/25)
    c.strokeStyle=birch?'#d1cfbc':'#554639';c.lineWidth=w
    c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y-38);c.stroke()
    for(let k=0;k<8;k++){
      c.fillStyle=birch?'#454133':'#302c25'
      c.fillRect(x-w*.5+rand()*w*.45,y-rand()*38,rand()*w*.61,1+rand()*2)
    }
    x+=dx;y-=38;pts.push([x,y])
  }
  for(let i=spruce?2:6;i<23;i++){
    let [x,y]=pts[i]
    if(spruce){
      for(let j=0;j<11;j++){
        const l=(24-i)*10*(.45+rand()*.6),a=(j%2?1:-1)
        for(let k=1;k<=10;k++)tuft(x+a*l*k*.1,y+l*k*.034+rand()*25,10+l*.095)
      }
    } else for(let j=0;j<3;j++){
      const a=(i+j)%2===0?-PI*.85+rand()*.26:-PI*.15-rand()*.26
      const l=Math.min(110,25+(24-i)*8)*(birch?.72:1)*(.6+rand()*.46)
      branch(x,y+rand()*35,a,l,7,4)
    }
  }
  for(let i=0;i<20;i++)tuft(x+rand()*48-24,y-36+rand()*40,40)
  return c.canvas.toDataURL('image/webp',.94)
}
function terrain(){
  // R = asphalt, G = pavers, B = lighting. UV origin (-50,-50).
  const c=canvas(2250,3500)
  c.scale(2.5,2.5);c.translate(50,50)
  c.lineCap='round';c.lineJoin='round'
  c.fillStyle='#0000ff';c.fillRect(-50,-50,900,1400)
  for(const [kind,p] of district.land){
    if(['square','parking','playground','pitch'].includes(kind)){
      c.fillStyle=kind==='parking'?'#ff00ff':kind==='pitch'?'#2244ff':'#00ffff'
      path(c,p,true);c.fill()
    }
  }
  for(const [rank,w,name,p] of district.roads)if(rank===2){
    path(c,p);c.strokeStyle='#00ffff';c.lineWidth=w+4.4;c.stroke()
  }
  for(let k=0;k<3;k++)for(let pass=0;pass<2;pass++)for(const [rank,w,name,p] of district.roads)if(rank===k){
    path(c,p);c.strokeStyle=pass?(rank?'#ff00ff':'#00ffff'):'#588ac9'
    c.lineWidth=w+(pass?0:.45);c.stroke()
  }
  function shadow(x,z,w,d,a,alpha){
    c.save();c.translate(x,z);c.rotate(a);c.scale(w,d)
    const g=c.createRadialGradient(0,0,.1,0,0,1)
    g.addColorStop(0,'rgba(0,0,0,'+alpha+')');g.addColorStop(1,'rgba(0,0,0,0)')
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  const layers=c.getImageData(0,0,2250,3500)
  c.globalCompositeOperation='multiply'
  for(const [x,z,a] of district.cars){
    shadow(x+.25,z-.3,4.05,2.4,a,.82)
    c.save();c.translate(x+.4,z-.28);c.rotate(a)
    c.fillStyle='#777777';c.fillRect(-2.14,-.96,4.28,1.92);c.restore()
  }
  for(const [x,z,h] of district.trees){
    shadow(x,z,2,2,0,.52);shadow(x+h*.32,z-h*.26,h*.47,h*.33,-.65,.34)
    for(let i=0;i<26;i++){
      const a=rand()*6.28,r=rand()**.5*.24
      c.fillStyle='rgba(12,21,36,.12)';c.beginPath()
      c.arc(x+h*(.38+cos(a)*r),z+h*(-.32+sin(a)*r),h*(.04+rand()*.08),0,PI*2);c.fill()
    }
  }
  c.beginPath()
  for(const [kind,l,h,st,n,mat,p] of district.buildings){
    const dx=h*.54,dz=-h*.46
    p.forEach(([x,z],i)=>{
      const [u,v]=p[(i+1)%p.length]
      if((u-x)*dz-(v-z)*dx>=0)return
      c.moveTo(x,z);c.lineTo(x+dx,z+dz);c.lineTo(u+dx,v+dz);c.lineTo(u,v);c.closePath()
    })
  }
  c.fillStyle='#a1ada2';c.fill()
  for(const [kind,l,h,st,n,mat,p] of district.buildings){
    path(c,p,true)
    for(const w of [8,4,2,1]){c.strokeStyle='#dddeea';c.lineWidth=w;c.stroke()}
  }
  for(const [kind,x,z,a,w] of district.props)if(['lamp','street_lamp','crossing'].includes(kind)){
    path(c,[[x,z],[x+4.3,z-3.68]]);c.strokeStyle='#bbc3d2';c.lineWidth=.25;c.stroke()
  }
  // Preserve the material fractions under cool shadows.
  const shaded=c.getImageData(0,0,2250,3500)
  for(let i=2;i<layers.data.length;i+=4) layers.data[i]=shaded.data[i]
  c.putImageData(layers,0,0)
  return c.canvas.toDataURL()
}
