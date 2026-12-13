'use strict'
// Four bays by three storeys per repeating material. Balconies project in 3D.
function facade(id,base,panel=false){
  const c=surface(768,576)
  function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
  rect(0,0,768,576,base)
  const storefront=['shop','railGlass','balcony'].includes(id)
  if(!storefront){
    const W=panel?192:16,H=panel?192:6
    for(let j=0;j<576/H;j++)for(let i=-1;i<768/W;i++){
      const x=i*W+(panel?0:j%2*W/2),y=j*H
      rect(x,y,W,H,rand()<.5?'#20171018':'#ffffff21')
      rect(x,y,W,panel?2:1,'#fffaef42')
      rect(x,y,panel?2:1,H,'#30241d21')
      if(panel)rect(x,y+H-3,W,3,'#22242c33')
    }
    for(let n=0;n<20000;n++)rect(rand()*768,rand()*576,rand()*2,rand()*2,'#24130016')
  }
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    const x=i*192,y=j*192
    const width=storefront?185:id==='school'?156:id==='modern'?144:rand()<.45?115:88
    const height=storefront?183:id==='school'?96:92
    const left=x+96-width/2,top=y+(storefront?4:48)
    if(id==='garage'){
      rect(x+8,y+30,176,160,pick(['#605954','#61564b','#4b5553','#727677']))
      rect(x+95,y+30,2,160,'#292425');rect(x+84,y+102,20,5,'#272120')
      continue
    }
    if(id==='blank')continue
    if(id==='modern'){rect(x,y+157,192,9,'#ebdfce');rect(x,y+166,192,6,'#9b664c')}
    if(id==='yellow')rect(left-9,top-10,width+18,height+18,'#fff5da')
    rect(left-4,top-5,width+9,height+12,'#47393499')
    rect(left-3,top-4,width+6,height+8,'#2d3237')
    const frame=id==='railGlass'?'#252f39':id==='shop'?'#464d52':pick(['#fbfcf4','#eaeee6','#d6d5cd','#fffcf5'])
    rect(left,top,width,height,frame)
    const n=storefront?3:width>105?3:2
    for(let k=0;k<n;k++){
      const xx=left+k*(width-5)/n+5,w=(width-5)/n-5
      const g=c.createLinearGradient(0,top,0,top+height)
      g.addColorStop(0,pick(['#527391','#586778','#36495c','#7794ad','#415971']))
      g.addColorStop(.52,pick(['#445c73','#7f9aaf','#94acb9','#475565']))
      g.addColorStop(.54,pick(['#485560','#364652','#485f64']))
      g.addColorStop(1,pick(['#243544','#253036','#526670']))
      rect(xx,top+5,w,height-10,g)
      if(!storefront && rand()<.65){
        const curtain=pick(['#f8e9d964','#c9dee872','#f5eee984','#b9936255'])
        rect(xx,top+6,w*rand()*.65,height-12,curtain)
        rect(xx,top+5,w,rand()*38,curtain)
      }
      if(id==='shop')for(let m=0;m<8;m++)rect(xx+3,top+110+m*7,rand()*w*.94,4,'#ddd7be52')
      if(id==='railGlass'||id==='shop')rect(xx,top+45,w,5,frame)
      else if(k===0&&rand()<.27)rect(xx,top+31,w,4,frame)
    }
    rect(left,top,width,9,'#191e263e')
    if(!storefront){
      rect(left-6,top+height+6,width+14,6,'#5d514673')
      rect(left-5,top+height+1,width+12,5,'#fff7e2')
      if(rand()<.15&&width<135){
        rect(x+2,top+55,35,29,'#3b333375');rect(x+3,top+50,32,24,'#e1e1dc')
        c.beginPath();c.arc(x+14,top+62,9,0,2*PI);c.fillStyle='#748089';c.fill()
        for(let l=0;l<9;l++)rect(x+6+l*2,top+52,1,20,'#c7c7c797')
      }
    }
  }
  material(id,texture(c.canvas))
}
const labels=surface(2048,2048),labelMap=new Map()
function lettering(text,bg,ink){
  const key=text+bg+ink
  if(labelMap.has(key))return labelMap.get(key)
  const id=labelMap.size,x=id%4*512,y=Math.floor(id/4)*80
  if(y+80>2048)throw Error('Атлас надписей заполнен')
  const c=labels
  c.save();c.translate(x,y)
  c.fillStyle=bg;c.fillRect(0,0,512,80)
  c.fillStyle=ink;c.textBaseline='middle';c.textAlign='center'
  c.font='bold 54px Arial, sans-serif'
  if(text==='Пятёрочка'){
    c.fillStyle='#fff';c.beginPath();c.arc(71,40,32,0,2*PI);c.fill()
    c.font='italic 900 61px Arial';c.fillStyle=bg;c.fillText('5',69,43)
    c.fillStyle=ink;c.font='italic bold 60px Arial';c.fillText(text,286,43,345)
    c.fillStyle='#8fd540';c.beginPath();c.ellipse(84,11,13,6,-.4,0,PI*2);c.fill()
  } else {
    if(text==='Кокошкино')c.font='900 72px Arial'
    if(text.includes('ул.')||text.includes('ш.')){
      c.lineWidth=3;c.strokeStyle='#fff';c.strokeRect(7,6,498,68)
    }
    c.fillText(text,256,43,474)
  }
  c.restore()
  const uv=[(x+2)/2048,1-(y+78)/2048,(x+510)/2048,1-(y+2)/2048]
  labelMap.set(key,uv);return uv
}
function sign(x,z,a,w,y,h,text,bg='#184c88',ink='#ffffff'){
  face(x,z,a,w,y,h,0xffffff,'text',lettering(text,bg,ink),1)
}
function makeMaterials(){
  facade('redBrick','#ba572c');facade('brick','#cdb799');facade('wheat','#dbbd8c')
  facade('grey','#c0bdb0');facade('panel','#c1beb5',true)
  facade('green','#b6c8b3',true);facade('yellow','#e6b638')
  facade('modern','#d09876');facade('tile','#c8bcaa',true)
  facade('school','#ccbba0');facade('shop','#444e53')
  facade('railGlass','#293744');facade('balcony','#dbd9cd')
  facade('garage','#998675');facade('blank','#c4b498')
  material('text',texture(labels.canvas,false))
  const c=surface(256,256)
  c.fillStyle='#d3ec26';c.fillRect(0,0,256,256)
  c.fillStyle='#f6faf8';c.fillRect(23,23,210,210)
  c.fillStyle='#1663b5';c.fillRect(28,28,200,200)
  c.fillStyle='white';c.beginPath();c.moveTo(128,39);c.lineTo(224,211);c.lineTo(32,211);c.fill()
  c.strokeStyle='#19242c';c.lineWidth=10;c.lineCap='round'
  c.beginPath();c.arc(138,100,9,0,2*PI);c.stroke()
  for(const path of [[[132,115],[119,147],[98,185]],[[121,148],[152,182]],[[101,122],[131,115],[148,140],[163,145]]]){
    c.beginPath();for(const [x,y] of path)c.lineTo(x,y);c.stroke()
  }
  c.fillStyle='#19242c'
  for(let j=0;j<5;j++)c.fillRect(48+j*34,195,22,10)
  material('cross',texture(c.canvas,false))
}
function doorway(x,z,a,style){
  const at=(u,v)=>offset(x,z,a,u,v)
  box(...at(0,.1),a,2.1,.24,0,2.65,style==='shop'?0xe1e5e9:0xe6dbca)
  face(...at(0,.232),a,1.58,.2,2.24,0x35434a)
  face(...at(0,.25),a,1.38,.29,2.04,style==='shop'?0x668299:0x50575b)
  face(...at(.12,.26),a,.04,.3,2,0xced0c8)
  box(...at(0,.72),a,2.68,1.75,2.65,.17,0x646665)
  box(...at(0,.58),a,2.25,1.08,.02,.2,0xa59989)
}
function balcony(x,z,a,w,y,l,green){
  const at=(u,v)=>offset(x,z,a,u,v)
  box(...at(0,.53),a,w,1.1,y,.16,0xd7d3c9)
  const tint=pick(green?[0x619283,0x98b382,0xe3debd,0x40776c]:[0xe0ded4,0xcac0ad,0x9caab2,0xd6e0e1,0x9b8272])
  face(...at(0,1.07),a,w,y+.15,1.01,tint)
  for(const s of [-1,1])face(...at(s*w/2,.53),a-s*PI/2,1.08,y+.15,1.01,tint)
  if(l>0){
    face(...at(0,1.068),a,w,y+1.16,l-1.16,0xfafafa,'balcony',[0,0,.25,.3333])
    for(const s of [-1,1])face(...at(s*w/2,.53),a-s*PI/2,1.08,y+1.16,l-1.16,0xdee6e8,'balcony',[0,0,.084,.3333])
  }
}
function makeBuilding([kind,levels,height,street,no,mat,p]){
  if(kind==='station')return
  const apt=kind==='apartments',shop=kind==='retail'||kind==='commercial'
  const center=p.reduce(([a,b],[x,z])=>[a+x/p.length,b+z/p.length],[0,0])
  const [cx,cz]=center,old=street==='Школьная улица'&&no==='1'
  const clinic=kind==='clinic'||kind==='hospital'
  const school=kind==='school'||kind==='kindergarten'||clinic
  const lenin=street==='улица Ленина',green=lenin&&no==='1'
  const red=street==='улица Дзержинского'&&no==='2А'
  const tower=street==='улица Дзержинского'&&['6','8'].includes(no)
  const yellow=street==='улица Труда'&&no==='7А'
  const pavilion=street==='Железнодорожная улица'&&['16','14/2'].includes(no)
  const h=kind==='church'&&cz>100?8.7:pavilion?(no==='16'?4.83:4.29):Math.max(2.85,height)
  let style='blank'
  if(apt){
    style=mat==='concrete'?'panel':pick(['brick','grey','brick','wheat'])
    if(mat==='tiles')style='green'
    if(lenin&&no==='12')style='tile'
    if(tower)style='modern'
    if(green||old)style='wheat'
    if(lenin&&['3','6','8'].includes(no))style='grey'
  }else if(pavilion)style='redBrick'
  else if(shop)style='shop'
  else if(yellow)style='yellow'
  else if(school)style='school'
  else if(kind==='house')style=pick(['wheat','grey','brick'])
  else if(kind.includes('garage'))style='garage'
  const c=kind==='church'?0xfff6e8:0xffffff
  const story=(h-.68)/levels
  let longest=0
  edges(p,(x,z,a,w)=>{longest=Math.max(longest,w)})
  let marked=false
  range=335
  cap(p,h,0x6a6b69)
  edges(p,(x,z,a,w)=>{
    const at=(u,v)=>offset(x,z,a,u,v)
    const bays=Math.max(1,Math.round(w/(school?4:3.25)))
    const blind=w<1.9||(apt&&longest>32&&w<16.6&&!green&&!tower)
    const type=blind?'blank':style
    range=340
    if(kind!=='church')face(x,z,a,w,0,.69,old?0x9c9b9d:0x7d7772)
    if(red){
      face(x,z,a,w,.69,h-.69,0xbdbfbe)
      face(...at(0,.012),a,w,3.8,1,0x384556)
      face(...at(0,.018),a,w,4.8,2.2,0xe31327)
    }else if(kind==='church'){
      face(x,z,a,w,0,h,cz<100?0xb67e45:0xfff3e7)
      face(...at(-w/2+.24,.03),a,.49,0,h,0xb4674e)
      for(const s of [-1,1])face(...at(s*(w/2-.23),.045),a,.47,0,h,cz<100?0x804d34:0xb4674e)
      for(const y of [.25,h-.65])face(...at(0,.055),a,w,y,.22,0xa65c42)
      if(w>3){
        const top=h*.72
        for(const [r,tone,v] of [[1.13,0xb76954,.055],[.92,0xffe6c6,.068],[.76,0x47617b,.079]]){
          face(...at(0,v),a,r*2,h*.43,top-h*.43,tone)
          for(let k=0;k<12;k++){
            const l=k*PI/12,q=(k+1)*PI/12
            const pt=(u,y)=>{const [X,Z]=at(u,v);return [X,y,Z]}
            quad('solid',pt(0,top),pt(r*cos(l),top+r*sin(l)),pt(r*cos(q),top+r*sin(q)),pt(0,top),tone,lit(a))
          }
        }
        face(...at(0,.09),a,.091,h*.43,h*.29+.7,0xefe9d6)
        face(...at(0,.09),a,1.52,top-.24,.09,0xefe9d6)
        if(w>6)doorway(...at(0,.1),a,style)
      }
    }else{
      const u=Math.floor(rand()*4)/4
      face(x,z,a,w,.68,h-.68,c,type,[u,0,u+bays/4,levels/3],lit(a),.84)
    }
    face(...at(0,.045),a,w,h-.25,.29,shop?0x484d54:0x706e68)
    if(w<2.6)return
    range=149
    if(old)face(...at(0,.04),a,w,.55,2.75,0xd6d2d7,'panel',[0,0,bays/4,1/3])
    if(apt&&w>=5&&!blind&&levels>=3){
      const step=w/bays
      for(let j=0;j<bays;j++){
        if(green ? j%3!==1 : j%4===1){
          const width=Math.min(step*.97,3.6),start=at((j+.5)*step-w/2,.018)
          for(let k=1;k<levels;k++){
            balcony(...start,a,width,.7+story*k,(green||rand()<.75)?story-.03:0,green)
          }
          box(...at((j+.5)*step-w/2,.57),a,width+.09,1.24,h-.21,.14,0x858782)
        }
      }
    }
    if((apt||school||shop||yellow)&&w>=longest*.8&&!red&&w>=6){
      const count=Math.max(1,Math.floor(w/18))
      for(let i=0;i<count;i++)doorway(...at(w*((i+.5)/count-.5),.03),a,style)
    }
    if(no&&street&&w>6&&(apt||school||yellow)&&!marked){
      const name=street.replace('улица ','ул. ').replace(' улица',' ул.')
      sign(...at(-w/2+2.35,.17),a,4.05,3.13,.77,name+'  '+no)
      marked=true
    }
  })
  if(kind==='house'||kind==='church'||pavilion){
    range=292
    const roof=pavilion?0x5c433d:kind==='church'?0x536174:pick([0x795948,0x516858,0x645956,0x924e43])
    edges(p,(x,z,a,w,i)=>{
      const [x0,z0]=p[i],[x1,z1]=p[(i+1)%p.length]
      quad('solid',[x0,h,z0],[x1,h,z1],[cx,h+2.4,cz],[cx,h+2.4,cz],roof,lit(a))
    })
    if(kind==='church'){
      const wood=cz<100,r=wood?1.1:1.55,y=h+(wood?2:4.9)
      if(!wood)pole(cx,cz,5.3,h-.24,5.4,0x4c6073,1.1,8)
      pole(cx,cz,r*.7,y,1.9,0xd5be81)
      pole(cx,cz,r*.7,y+1.9,.85,0xba8732,r,12)
      pole(cx,cz,r,y+2.75,.65,0xe6b244,r*.9,12)
      pole(cx,cz,r*.9,y+3.4,1.7,0xddab48,.035,12)
      box(cx,cz,0,.1,.1,y+5,1.65,0xd8ad52)
      box(cx,cz,.7,1.12,.1,y+6.05,.1,0xe2bb5a)
    }
  }
  if(apt&&levels>3){
    range=265
    box(cx,cz,0,3.3,2.4,h,1.3,0x958a77)
    pole(cx,cz,.045,h+1.3,3.3,0x646361)
  }
}
