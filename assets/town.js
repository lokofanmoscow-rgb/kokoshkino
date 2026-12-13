'use strict'
function shops(){
  range=215
  const fascia=(x,z,a,w,y,h,bg,text,ink='#fff')=>{
    box(x,z,a,w,.27,y,h,parseInt(bg.slice(1),16))
    sign(...offset(x,z,a,0,.155),a,Math.min(w-.2,7.4*h),y,h,text,bg,ink)
  }
  // Дзержинского, 2А. Long red fascia and recessed green entrance.
  const a=.1
  sign(347.55,656.05,a,14.4,4.78,2.1,'Пятёрочка','#e30f29')
  sign(334.5,654.8,a,9.3,5.25,.78,'АПТЕКА     OZON','#e30f29')
  box(347.6,656.13,a,7,.95,.03,3.8,0x55bb27)
  for(const s of [-1,1]){
    face(...offset(347.6,656.13,a,s*.82,.51),a,1.56,0,3.05,0x32473f)
    face(...offset(347.6,656.13,a,s*.82,.52),a,1.41,.2,2.6,0x647e81)
  }
  for(const dx of [-5,5,11,-11]){
    const [x,z]=offset(347.6,656.13,a,dx,1.95)
    pole(x,z,.1,0,.84,0x4a4b47)
  }
  fascia(214.9,615.5,-2.386,19,4.53,1.42,'#157849','ВкусВилл')
  fascia(234,633.42,-2.386,18,4.53,1.42,'#343842','АПТЕКА     ХОЗТОВАРЫ')
  fascia(417.82,95.46,.72,11,3.0,1.28,'#ce2433','Пятёрочка')
  fascia(456.32,724.44,2.294,11.3,3.28,1.62,'#ee6323','ДИКСИ')
  fascia(534.86,734.88,-2.411,10.5,3.2,1.18,'#16824a','Пятёрочка')
  fascia(724.84,807.12,1.674,16,4.1,1.58,'#ffde31','ЧИЖИК','#272421')
  fascia(329.18,216.59,1.66,11,2.79,1.18,'#1a4153','ВИНЛАБ')
  fascia(616.06,702.24,.104,14,3.54,1.26,'#664433','МЯСНИЦКИЙ РЯД')
  fascia(632.56,702.58,0,12.7,2.75,.9,'#b52e28','СУШИ WOK')
  fascia(710.56,602.73,.394,9.1,3.31,.91,'#12674c','АПТЕКА')
  box(732.8,596.68,.14,8.4,2,3.25,.95,0x923533)
  fascia(732.74,597.73,.14,8.4,3.26,.94,'#b52e28','PIZZA EXPRESS')
  doorway(732.42,597.12,.14,'shop')
  for(let i=0;i<2;i++){
    const x=709.24+2.8*i,z=613.55+i*1.2
    box(x,z,.394,2.33,.68,.052,.09,0x795b43)
    for(const u of [-.9,.9])box(...offset(x,z,.394,u,0),.394,.13,.69,0,.46,0x514b44)
    box(x,z,.394,2.35,.67,.43,.12,0xab7b50)
  }
  fascia(696.99,833.19,-2.414,8,2.75,1,'#2067ee','OZON')
  fascia(435.94,1142.74,.749,12.6,4.02,1.42,'#1e5187','ШКОЛА № 2057')
  fascia(283.88,216.64,1.666,9.8,3.54,1.24,'#1e82a2','ПОЛИКЛИНИКА')
  for(const [x,z,rot] of [[336.5,691.8,PI+.28],[683,783.7,-.55]]){
    box(x,z,rot,9.3,.85,.05,.38,0x777e81)
    sign(...offset(x,z,rot,0,.04),rot,8.9,.45,1.32,'Я  ♥  КОКОШКИНО','#fff9ec','#c01e34')
  }
}
function station(){
  range=330
  // Local u follows the platform and v points towards the settlement.
  const a=1.547, at=(u,v)=>offset(756.33,598.5,a,u,v)
  // Two glass pavilions separated by a recessed exit to the square.
  box(...at(-8.5,-5),a,30,10,0,6.14,0xb7bdc1)
  box(...at(20.3,-4),a,8.4,8,0,5.27,0xa7aeb3)
  box(...at(11.3,-7.3),a,9.7,5.2,0,4.5,0x69717a)
  face(...at(11.3,-4.65),a,9.7,0,4.42,0xffffff,'railGlass',[0,0,.82,.34])
  for(const [u,w,y] of [[-8.5,30,6.14],[20.3,8.4,5.27]]){
    box(...at(u,-5),a,w+.1,10.16,y-.15,.18,0x394550)
    face(...at(u,.085),a,w,.93,y-1.11,0xf6fafb,'railGlass',[0,0,w/10,.33],1)
    for(let i=-w/2;i<w/2;i+=1.46)face(...at(u+i,.107),a,.071,.86,y-.86,0x263343)
    for(const t of [.86,3.8])face(...at(u,.12),a,w,t,.09,0x273342)
  }
  face(...at(6.535,-5),a-PI/2,9.8,1,4.97,0xffffff,'railGlass',[0,0,1.1,.33])
  face(...at(16.06,-4),a+PI/2,7.8,0,5,0xffffff,'railGlass',[0,0,.9,.33])
  sign(...at(-7.8,.14),a,23.8,4.05,1.75,'Кокошкино','#a5b0b9','#1a2636')
  sign(...at(1.05,.17),a,3.3,2.94,1.08,'МЦД  4','#159f8e')
  sign(...at(4.3,.17),a,2.76,2.94,1.08,'РЖД','#d8dfe1','#c81d2f')
  for(let i=0;i<4;i++){
    const u=8.67+i*1.72
    face(...at(u,-4.52),a,1.6,.02,2.84,0x243b45)
    face(...at(u,-4.49),a,1.4,.15,2.5,0x587787)
    face(...at(u,-4.47),a,1.4,1.19,.13,0xe5cc39)
  }
  box(...at(11.28,-2.61),a,9.78,4.41,3.22,.16,0x52636c)
  for(let i=-22;i<25;i+=4)if(i<6||i>16)pole(...at(i,1.7),.12,0,.81,0x393e47)
  box(...at(61,-7.8),a,73,4,0,3.38,0xc0c6c8)
  face(...at(61,-5.75),a,73,1.41,.4,0xcb2930)
  for(let i=25;i<98;i+=2.35)face(...at(i,-5.74),a,.045,.02,3.36,0x5c6468)
  for(let s=-22;s<=92;s+=37){
    pole(...at(s,2.7),.12,0,8.8,0x515d64)
    box(...at(s,-7.3),a,.1,20,8.17,.085,0x45535e)
    box(...at(s,-7.3),a,.1,20,8.79,.085,0x45535e)
    for(let i=0;i<20;i++){
      const pt=(d,y)=>{const [X,Z]=at(s,2.7-i-d);return [X,y,Z]}
      quad('solid',pt(0,8.19),pt(.05,8.19),pt(1,8.8),pt(.95,8.8),0x445159)
    }
  }
  for(const i of [1,2.2,-6.8,-8.5])face(...at(31,i),a,215,8.2,.03,0x434d54)
  for(let i=-295;i<-22;i+=15){
    const pt=at(i,-4.7)
    box(...pt,a,15.1,7.3,0,1.2,0x939594)
    pole(...pt,.16,1.2,3.5,0x6a737a)
    box(...pt,a,15.1,6.8,4.64,.28,0x858f97)
    box(...at(i,-1.3),a,15,.16,4.64,.16,0xbe1c2a)
  }
  const rail=district.border.slice(17).reverse()
  edges(rail,(x,z,a,w)=>{
    flat(x,z,a,w,5,.018,0x757675)
    for(const s of [-1,1])box(...offset(x,z,a,0,.78*s),a,w,.14,.12,.17,0x55595a)
    for(let i=0;i<w;i+=1.2)flat(...offset(x,z,a,i-w/2,0),a,.29,2.8,.07,0x514b44)
    for(let i=0;i<w;i+=32){
      pole(...offset(x,z,a,i-w/2,2.4),.15,0,9,0x66696b)
      box(...offset(x,z,a,i-w/2,1),a,.11,3.4,7.3,.11,0x4f5659)
    }
    face(x,z,a,w,7.26,.048,0x40464e)
  },false)
}
function streetFurniture(){
  range=150
  const streets=[]
  for(const [rank,w,name,p] of district.roads)if(rank>0)
    edges(p,(x,z,a,l)=>streets.push({x,z,a,l,w}),false)
  for(const [rank,w,name,p] of district.roads)if(rank===2&&w>5.5){
    edges(p,(x,z,a,length)=>{
      for(let d=0;d<length-1;d+=6){
        const n=Math.min(length-d,2.7)
        flat(...offset(x,z,a,d-length/2+n/2,0),a,n,.13,.025,0xdedbc8)
      }
      // Split kerbs at entrances and at surface junctions.
      for(const s of [-1,1]){
        for(let u=0;u<length;u+=3.8){
          const n=Math.min(3.8,length-u)
          const [X,Z]=offset(x,z,a,u-length/2+n/2,s*(w/2+.065))
          if(streets.some(r=>{
            if(r.x===x&&r.z===z)return false
            const dx=X-r.x,dz=Z-r.z
            return Math.abs(dx*cos(r.a)+dz*sin(r.a))<r.l/2+.66&&Math.abs(dz*cos(r.a)-dx*sin(r.a))<r.w/2+.08
          }))continue
          face(X,Z,a,n,0,.112,0xa69e8c)
          flat(X,Z,a,n-.012,.16,.115,0xbfb8ab)
        }
      }
      if(w>7)for(const s of [-1,1])flat(...offset(x,z,a,0,s*(w/2-.16)),a,length,.12,.024,0xd9d8c8)
    },false)
  }
  for(const [k,x,z,a,w] of district.props){
    const at=(u,v)=>offset(x,z,a,u,v)
    if(k==='lamp'||k==='street_lamp'){
      pole(x,z,.12,0,8.25,0x888c8d,.067,5)
      box(...at(0,-.96),a,.106,2,8.06,.105,0x737879)
      box(...at(0,-2.13),a,.45,.95,7.96,.21,0x525b60)
      face(...at(0,-2.6),a,.41,7.96,.14,0xfff8cf)
    }else if(k==='bench'){
      for(const s of [-1,1])box(...at(s*.72,0),a,.12,.5,0,.52,0x4b5053)
      for(let i=0;i<4;i++)box(...at(0,-.21+i*.143),a,1.97,.115,.5,.08,0xa3764e)
      box(...at(0,.27),a,1.97,.08,.63,.36,0x906140)
    }else if(k==='crossing'){
      for(let j=.24;j<w-.18;j+=.83)flat(...at(0,j-w/2),a,3.45,.43,.042,0xf2eed9)
      for(const s of [-1,1]){
        const v=at(-s*2.08,s*(w/2+.63))
        pole(...v,.05,0,3.06,0x838987,.05,4)
        face(...v,a+PI/2,1,2.12,1,0xffffff,'cross',[0,0,1,1],1)
      }
    }else if(k==='bus_stop'){
      for(const i of [-1,1])pole(...at(i*1.86,.73),.065,0,2.46,0x42494e)
      face(...at(0,.74),a,3.73,.46,1.95,0x96a8b1)
      box(...at(0,0),a,4.2,1.84,2.43,.17,0x474e51)
      box(...at(0,.4),a,3.04,.42,.49,.11,0x776954)
      sign(...at(0,-.925),a+PI,3.94,2.31,.45,'А   •   КОКОШКИНО','#1d608e')
    }else if(k==='traffic_signals'){
      pole(x,z,.08,0,3.4,0x626664)
      box(x,z,a,.37,.31,2.2,1.04,0x35393b)
      for(let i=0;i<3;i++)face(...at(0,.17),a,.215,2.31+i*.31,.22,[0x485957,0x756748,0xe84226][i])
    }
  }
  for(const [kind,p] of district.fences)edges(p,(x,z,a,w)=>{
    if(kind==='wall'){face(x,z,a,w,0,1.85,0xa19180);return}
    const h=kind==='guard_rail'?.82:1.55
    for(let j=0;j<w;j+=3.14)face(...offset(x,z,a,j-w/2,0),a,.091,0,h+.1,0x434e51)
    for(const H of [.24,h-.13])face(x,z,a,w,H,.084,0x4a5555)
    if(h>1)for(let k=.2;k<w;k+=.26)face(...offset(x,z,a,k-w/2,0),a,.04,.16,h-.2,0x4c575c)
  },false)
}
function car(x,z,a){
  range=122
  const at=(u,v)=>offset(x,z,a,u,v)
  const c=pick([0xd4d7db,0x454954,0x863e38,0x2a3749,0xf5f4ed,0x9ca5ae,0x374855,0xedece5,0xaab3be,0x374144,0x47638a])
  const h=rand()>.68?1.63:1.45
  box(x,z,a,4.25,1.79,.28,.62,c)
  face(...at(2.139,0),a-PI/2,.83,.49,.33,0x1e252b)
  for(const end of [-1,1]){
    face(...at(end*2.15,0),a-PI/2,1.65,.31,.095,0x293038)
    face(...at(end*2.156,0),a-PI/2,.54,.43,.134,0xe9e9e2)
    face(...at(end*2.157,0),a-PI/2,.4,.48,.032,0x485059)
  }
  const pt=(u,v,y)=>{const [X,Z]=at(u,v);return [X,y,Z]}
  for(const s of [-1,1]){
    const side=a+(s===1?0:PI)
    quad('solid',pt(-1.63,s*.866,.89),pt(1.33,s*.866,.89),pt(.64,s*.688,h),pt(-1.27,s*.688,h),0x44576a,lit(side))
    face(...at(-.28,s*.8),side,.1,.9,h-.9,0x28313b)
    quad('solid',pt(-1.63,-.864,.9),pt(-1.63,.864,.9),pt(-1.27,.688,h),pt(-1.27,-.688,h),0x334452)
    quad('solid',pt(1.33,-.864,.9),pt(1.33,.864,.9),pt(.64,.688,h),pt(.64,-.688,h),0x64798b)
    face(...at(-.18,s*.906),side,.017,.33,.57,0x303236)
    face(...at(.03,s*.909),side,.18,.77,.038,0xd4d7db)
    box(...at(.99,s*.96),a,.23,.22,.93,.124,c)
    for(const end of [-1,1]){
      const [X,Z]=at(end*1.36,s*.91)
      for(let j=0;j<4;j++){
        const dy=(j-1.5)*.15
        const ww=2*Math.sqrt(.316**2-dy*dy)
        face(X,Z,side,ww,.312+dy-.075,.15,0x20232b)
      }
      face(...at(end*1.36,s*.923),side,.29,.16,.29,0x92979e)
      face(...at(end*1.36,s*.926),side,.137,.24,.137,0x535960)
      face(...at(end*2.136,s*.59),a-PI/2,.48,.64,.19,end===1?0xf9f4d9:0xbe2525)
    }

  }
  flat(...at(-.315,0),a,1.99,1.39,h,c)
}
function greenery(){
  range=255
  for(const [x,z,h] of district.trees){
    const id=pick([0,0,0,1,1,2]),a=rand()*PI
    const light=.84+rand()*.23
    for(let i=0;i<2;i++)face(x,z,a+i*PI/2,h*.75,0,h,0xffffff,'tree'+id,[0,0,1,1],light,.73)
  }
  range=124
  for(const [kind,p] of district.land){
    if(kind!=='playground'&&kind!=='pitch'&&kind!=='flowerbed')continue
    const [x,z]=p.reduce(([a,b],[u,v])=>[a+u/p.length,b+v/p.length],[0,0])
    if(kind==='playground'){
      for(const s of [-1,1])for(const t of [-1,1])pole(x+s*.87,z+t*.87,.07,0,2.87,0x277985)
      box(x,z,0,1.87,1.87,1.2,.21,0xe69032)
      pole(x,z,1.65,2.86,1.07,0xd95537,.01,4)
      quad('solid',[x+1,1.32,z-.54],[x+1,1.32,z+.54],[x+3.4,.12,z+.54],[x+3.4,.12,z-.54],0xf2b848)
      for(let i=0;i<6;i++)box(x-2.2+i*.25,z,0,.29,1,.2*i,.09,0xb66742)
    }else if(kind==='pitch'){
      for(const i of [-1,1])pole(x+i*1.66,z,.06,0,2.2,0xe9e9d8)
      box(x,z,0,3.4,.1,2.18,.1,0xf8f8e8)
    }else for(let i=0;i<18;i++)box(x+rand()*2-1,z+rand()*2-1,0,.24,.25,.13,.19,pick([0xe3aa38,0xd96283]))
  }
}
function buildTown(){
  makeMaterials()
  for(const b of district.buildings)makeBuilding(b)
  shops();station();flush()
  streetFurniture();flush()
  for(const row of district.cars)car(...row)
  flush();greenery();flush()
  trainModel()
  materials.text.uniforms.tex.value.needsUpdate=true
}
function trainModel(){
  train=new THREE.Group()
  range=225
  // Local z increases along the track. Each carriage follows its tangent.
  for(let i=0;i<7;i++){
    const car=new THREE.Group()
    box(0,0,0,3.17,20.86,1.04,3.35,0xc7ced2)
    box(0,0,0,3.25,20.9,1.07,.54,0xc22231)
    box(0,0,0,2.78,20.26,4.39,.28,0x798692)
    box(0,0,0,2.85,21.5,.57,.53,0x343b3c)
    for(const side of [-1,1]){
      const a=side*PI/2,x=-side*1.624
      face(x,0,a,20.7,2.09,1.52,0x293746)
      for(let j=-4;j<=4;j++){
        if(Math.abs(j)===3){
          face(x*1.01,j*2.15,a,1.92,1.18,2.87,0xce2c39)
          for(const s of [-1,1])face(x*1.02,j*2.15+s*.42,a,.67,2.1,1.22,0x374b5e)
        }else face(x*1.01,j*2.15,a,1.89,2.18,1.21,0x587181)
      }
    }
    if(i===0||i===6){
      const s=i===0?1:-1
      face(0,s*10.48,0,3.16,1.17,3.12,0xcd2c34)
      face(0,s*10.5,0,2.84,2.2,1.9,0x283448)
      for(const x of [-1,1])face(x,s*10.51,0,.37,1.7,.3,0xffedcd)
    }
    flush(car);train.add(car)
  }
  scene.add(train)
}
function updateTrain(t){
  const rail=district.border.slice(17).reverse()
  const zHead=(t%146)*13.2-85
  let near=false
  for(let i=0;i<train.children.length;i++){
    const m=train.children[i],z=zHead-21.75*i
    m.visible=z>rail[0][1]&&z<rail[rail.length-1][1]
    if(!m.visible)continue
    const j=rail.findIndex(p=>p[1]>=z),[x1,z1]=rail[j-1],[x2,z2]=rail[j]
    const x=x1+(x2-x1)*(z-z1)/(z2-z1)
    m.position.set(x,0,z);m.rotation.y=Math.atan2(x2-x1,z2-z1)
    if(hypot(player.x-x,player.z-z)<340)near=true
  }
  train.visible=near
  return near
}
