import * as T from 'three'
import type {Rig} from './rig'
import {ending,opening} from './story'
import {monument} from './monument'
import {uncork,soften} from './foley'
import {earn} from './keepsakes'
import {subtitles} from './dialogue'

// Isolate the overlook from the daylight sky and cached sun shadows.
export function create(){
  return {scene:new T.Group(),floor:()=>0,cameraDistance:(a:T.Vector3,b:T.Vector3)=>a.distanceTo(b),
    x:0,z:0,pitch:0,yaw:0,bounds:[0,0,0,0]}
}

function panorama(morning:boolean){
  const canvas=document.createElement('canvas')
  canvas.width=4096;canvas.height=2048
  const ctx=canvas.getContext('2d')!
  let seed=771
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const sky=ctx.createLinearGradient(0,350,0,1090)
  if(!morning){sky.addColorStop(0,'#05091e');sky.addColorStop(.66,'#203359');sky.addColorStop(1,'#d37a62')}
  if(morning){
    sky.addColorStop(.01,'#6faace');sky.addColorStop(.65,'#bddbe5')
    sky.addColorStop(.67,'#c5e1e6');sky.addColorStop(.99,'#ffe7b9')
  }
  ctx.fillStyle=sky;ctx.fillRect(0,0,4096,2048)
  if(!morning)for(let i=0;i<1900;i++){
    ctx.fillStyle='rgba(225,239,255,'+rand()+')'
    ctx.fillRect(rand()*4096,rand()*980,1.6,1.6)
  }
  for(let i=0;i<3;i++){
    ctx.fillStyle=morning?['#b9c3be','#98aaab','#7e979a'][i]:['#363854','#222a46','#101931'][i]
    ctx.beginPath();ctx.moveTo(0,2048)
    for(let x=0;x<=4096;x+=4)
      ctx.lineTo(x,901+i*64+52*Math.sin(x*.006+i*3)+16*Math.sin(x*.019+i)+10*Math.sin(x*.035)+rand()*5)
    ctx.lineTo(4096,2048);ctx.fill()
  }
  const lights=['#ffb462','#ffdb91','#ffe5b8','#c0dfff','#fff2e4']
  function lamp(x:number,y:number,r:number){
    ctx.fillStyle=lights[Math.floor(rand()*5)]
    ctx.globalAlpha=.07;ctx.fillRect(x-r*2,y-r*2,r*5,r*5)
    ctx.globalAlpha=.51+rand()*.49;ctx.fillRect(x,y,r,r*.91)
  }
  if(morning){
    ctx.fillStyle='#8f9e95';ctx.fillRect(0,1100,4096,948)
    for(let j=0;j<8500;j++){
      const x=rand()*4096,y=1110+rand()*733
      ctx.fillStyle=['#dacdb8','#d4ba9c','#b3b3a3','#dedac6'][j%4]
      ctx.fillRect(x,y,11+rand()*17,14+rand()*18)
      ctx.fillStyle='#b47d64';ctx.fillRect(x,y,16,4)
    }
  }
  if(!morning)for(let i=0;i<420;i++){
    const x=rand()*4096,y=1050+rand()*550
    for(let j=0;j<105;j++){
      const dx=rand()*200,dy=rand()*61
      lamp(x+dx,y+dy+dx*.13,.8+rand()*2.4)
    }
  }
  if(!morning)for(let i=0;i<16;i++){
    const x=rand()*4096,k=(rand()-.5)*5
    for(let j=0;j<135;j++){
      const u=j/135,y=1061+530*u*u
      lamp(x+u*u*k*480+79*Math.sin(i+u*5),y,1+u*3.3)
    }
  }
  ctx.globalAlpha=1
  for(let i=0;i<560;i++){
    const x=rand()*4096,y=1510+rand()*404,w=12+rand()*43
    ctx.fillStyle=morning?'#657878':'#0b1226';ctx.fillRect(x,y,w,84)
    for(let j=3;j<w-3;j+=7)for(let k=7;k<78;k+=10)if(!morning&&rand()<.32)lamp(x+j,y+k,3)
    ctx.globalAlpha=1
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  return map
}

export function finale(scene:T.Group,rig:Rig,camera:T.PerspectiveCamera,prologue=false){
  const stage=new T.Group()
  const night=new T.Scene()
  night.background=new T.Color(prologue?0xaad3e2:0x071028)
  night.add(scene,new T.HemisphereLight(0xb2d2ff,0xffb392,.85))
  const city=panorama(prologue)
  const horizon=new T.Mesh(new T.PlaneGeometry(360,180),new T.MeshBasicMaterial({map:city}))
  horizon.position.set(0,0,-108);scene.add(horizon)
  if(prologue){
    // Keep the panorama behind both subjects during the upward two-shot.
    horizon.position.x=54
    horizon.rotation.y=-.43
    horizon.scale.set(1.34,1.67,1)
  }
  const key=new T.DirectionalLight(0xffd5a0,2.35)
  key.position.set(-4,6,4);night.add(key)
  const rim=new T.DirectionalLight(0x7faaff,3.1)
  rim.position.set(2,3,-4);night.add(rim)
  const lamp=new T.PointLight(0xffae61,prologue?8:3,7)
  lamp.position.set(-1.6,2.4,1);night.add(lamp)
  scene.add(stage);stage.add(rig.root)
  const sphere=new T.SphereGeometry(1,18,12),box=new T.BoxGeometry()
  function piece(parent:T.Object3D,col:number,x:number,y:number,z:number,w:number,h:number,d:number,angle=0,g:T.BufferGeometry=sphere){
    const m=new T.Mesh(g,new T.MeshStandardMaterial({color:col,roughness:.66}))
    m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=angle
    m.castShadow=m.receiveShadow=true;parent.add(m);return m
  }
  const black=0x183338
  const deck=0x513e39
  for(let i=0;i<23;i++)piece(stage,i%2?deck:0x493939,0,-.08,i*.24-2.5,27,.16,.233,0,box)
  for(let i=-8;i<=8;i++)piece(stage,black,i*1.58,.47,-2.52,.045,.94,.045,0,box)
  for(const y of [.23,.48,.73,.95])piece(stage,black,0,y,-2.52,26,y===.95?.052:.015,.041,0,box)
  for(let i=0;i<5;i++)piece(stage,0x95512f,0,.407,i*.115-.2,2.84,.08,.105,0,box)
  for(const s of [-1,1])piece(stage,black,s*1.17,.186,0,.1,.374,.53,0,box)
  if(prologue){
    rig.root.position.set(-.58,0,.04);rig.root.rotation.y=Math.PI+.31
    const leg=rig.legs[0],bend=1.49
    rig.hips.position.y=-leg.foot.position.y-leg.thigh.position.y-leg.knee.position.y*Math.cos(bend)+.09
    for(const l of rig.legs){
      l.thigh.rotation.x=bend;l.knee.rotation.x=-bend;l.foot.rotation.x=0
      l.arm.rotation.x=.39;l.elbow.rotation.x=.82
    }
  }
  const head=monument(scene,night)
  if(prologue){
    night.children.forEach(o=>{if(o instanceof T.PointLight)o.intensity*=.04})
    night.add(new T.HemisphereLight(0xfff5db,0xffd49a,1.35))
  }
  // Timber lookout on the crest, with a descending wooded slope below it.
  piece(stage,0x362e36,0,-1.22,0,27,2.15,5.3,0,box)
  const slope=new T.PlaneGeometry(116,78,92,72).rotateX(-Math.PI/2)
  const v=slope.attributes.position
  function ground(x:number,z:number){
    const deck=Math.max(0,Math.abs(x)-12,-2.4-z)
    const base=Math.max(0,Math.hypot(x-19,z+26)-7)
    return Math.max(-.18-deck*.71-.48*Math.max(z-2.7,0),-4.3-base*.82)+.36*Math.sin(x*1.5+z)*Math.min(1,deck)
  }
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),z=v.getZ(i)-16
    v.setXYZ(i,x,ground(x,z),z)
  }
  slope.computeVertexNormals()
  piece(scene,0x202833,0,0,0,1,1,1,0,slope)
  const trees=new T.InstancedMesh(new T.ConeGeometry(1,1,8),new T.MeshStandardMaterial({color:0x132b29}),600)
  const o=new T.Object3D()
  trees.count=0
  for(let i=0;i<600;i++){
    const x=48*Math.sin(79.21*i),z=17*Math.cos(4.618*i)-15
    if(Math.hypot(x-19,z+26)<9||Math.abs(x)<14&&z> -8)continue
    const h=3+2*Math.sin(i*8.7)
    o.position.set(x,ground(x,z)+h*.27,z);o.scale.set(1,h,1)
    o.updateMatrix();trees.setMatrixAt(trees.count++,o.matrix)
  }
  scene.add(trees)
  for(let i=-6;i<=6;i++)for(const z of [-2.4,2.4]){
    piece(stage,0x966441,i*2,-.045,z,.65,.035,.038,0,box).material.emissive.set(0xffae4e)
  }
  for(let i=0;i<6;i++)piece(stage,deck,0,-.09-.18*i,2.96+i*.38,5.6,.18,.39,0,box)
  const bottle=new T.LatheGeometry([[0,-.27],[.056,-.27],[.056,-.107],[.024,-.066],[.021,0],[.027,.008],[0,.009]]
    .map(([x,y])=>new T.Vector2(x,y)),18)
  const label=document.createElement('canvas')
  label.width=512;label.height=96
  const ctx=label.getContext('2d')!
  ctx.fillStyle='#ffe3aa';ctx.fillRect(0,0,512,96)
  ctx.fillStyle='#b52219';ctx.font='italic bold 45px serif';ctx.textAlign='center'
  for(const x of [64,192,320,448])ctx.fillText('Zafer',x,60,111)
  const paper=new T.CanvasTexture(label);paper.colorSpace=T.SRGBColorSpace
  const soda=piece(rig.root,0x237345,0,0,0,.79,1,.79,0,bottle)
  soda.visible=false
  const cap=piece(soda,0xc33820,0,.015,0,1,1,1,0,new T.CylinderGeometry(.034,.035,.021,16))
  cap.material.metalness=.52
  soda.material.roughness=.15
  const band=piece(soda,0xffffff,0,-.185,0,1,1,1,0,new T.CylinderGeometry(.057,.057,.096,32))
  band.material.map=paper
  const down=new T.Vector3(0,-1,0),up=new T.Vector3(0,1,0)
  const mouth=new T.Vector3(),axis=new T.Vector3(),grip=new T.Vector3(),joint=new T.Vector3()
  function reach(a:Rig['legs'][number],weight:number){
    const upper=-a.elbow.position.y,lower=-a.hand.position.y+.057
    rig.spine.worldToLocal(rig.root.localToWorld(grip))
    grip.sub(a.arm.position)
    const r=grip.length(),along=(upper*upper-lower*lower+r*r)/(2*r)
    const dir=grip.clone().normalize()
    joint.set(a.side*.56,-1,0)
    joint.addScaledVector(dir,-dir.dot(joint)).setLength(Math.sqrt(Math.max(0,upper*upper-along*along))).addScaledVector(dir,along)
    a.arm.quaternion.slerp(new T.Quaternion().setFromUnitVectors(down,joint.clone().normalize()),weight)
    a.elbow.quaternion.slerp(new T.Quaternion().setFromUnitVectors(down,grip.sub(joint).normalize().applyQuaternion(a.arm.quaternion.clone().invert())),weight)
  }
  function drink(sip:number){
    const hand=rig.legs[0]
    hand.arm.rotation.set(-.11,0,-.28)
    hand.elbow.rotation.x=.36
    const take=smoothstep(toast,0,.72)
    if(!take)return
    const open=smoothstep(toast,.74,1.32)*(1-smoothstep(toast,1.72,2.12))
    const pop=smoothstep(toast,1.42,1.85)
    rig.root.worldToLocal(rig.head.localToWorld(mouth.set(0,.052,-.132)))
    axis.set(.19*sip,Math.cos(1.86*sip),Math.sin(1.86*sip)).normalize()
    soda.visible=take>.94
    soda.position.set(-.223+.158*open,1.30+.045*open,-.379).lerp(mouth,sip)
    soda.quaternion.setFromUnitVectors(up,axis)
    cap.visible=pop<1
    cap.position.set(.44*pop,.015+.21*Math.sin(Math.PI*pop)-.19*pop,0)
    cap.rotation.z=-pop*6
    grip.copy(soda.position).addScaledVector(axis,-.153)
    reach(hand,take)
    if(open){
      grip.copy(soda.position)
      grip.y+=.02+.08*pop
      reach(rig.legs[1],open)
    }
  }
  if(prologue){
    for(const x of [-.54,-.35]){
      const shade=piece(stage,0x110e18,x,.004,x<0?.48:0,x<0?.15:.87,.006,x<0?.24:.48)
      shade.material.transparent=true;shade.material.opacity=.66
    }
    piece(stage,0x281421,-.58,.448,.044,.23,.009,.163)
  }
  const hud=document.querySelector<HTMLElement>('#fight')!
  hud.hidden=false;hud.classList.add('finale')
  const speech=subtitles(rig.head,head,2.2)
  const skipButton=hud.querySelector<HTMLButtonElement>('#skip')!
  const title=document.querySelector<HTMLElement>('#introTitle')!
  let skipped=false,started=false,focus=0,fade=0,dealAt=0
  function skip(){
    if(!prologue)return
    skipped=true
    speech.clear()
    title.classList.remove('show')
    document.body.classList.add('fade')
  }
  if(prologue){
    hud.classList.add('opening')
    skipButton.hidden=false
    skipButton.textContent='Atla · Esc'
    skipButton.onclick=skip
  }
  const hint=hud.querySelector('strong')!
  hint.hidden=true
  const album=document.querySelector<HTMLElement>('#album')!
  let slide=-1
  function show(n:number){
    if(slide===n)return
    slide=n
    album.hidden=n<0
    album.className=n===0?'old':''
    if(n<0){album.replaceChildren();return}
    const photo=(old:boolean)=>`<figure><img src="/tournament-${old?'old':'now'}.jpg?v=2" alt="Turnuva arkadaşları"><figcaption>${old?'İlk turnuva':'Yeniden bir arada · Denizli'}</figcaption></figure>`
    album.innerHTML=[
      photo(true),
      '<h2>Bir Gazoz İçin</h2><section><b>SEYİR TEPESİ</b><br>Denizli Horozu ve temsilcisi</section>',
      '<section><b>TURNUVANIN YEDİ ARKADAŞI</b><br>Kireç Kralı · Emekli Gladyatör<br>Meydanın Kabadayısı · Yasin<br>Cemal · İmparatorun Hayaleti<br>Bitmeyen Tez Öğrencisi</section>',
      photo(false),
      '<section><b>SESLENDİRME</b><br>ElevenLabs<br><b>MÜZİK VE SES TASARIMI</b><br>Sound · Web Audio<br><b>HARİTA</b><br>© OpenStreetMap katkıda bulunanlar</section>',
      '<h2>Denizli’de yapılmıştır.</h2><section>Bir gazoz uğruna.</section>'
    ][n]
  }
  let t=0,toast=0
  const start=performance.now()
  const aim=new T.Vector3()
  const {smoothstep,damp}=T.MathUtils
  function openingShot(dt:number){
    if(skipped)return true
    const sec=(performance.now()-start)/1000
    if(sec>=9&&!started){
      started=true
      speech.exchange(opening)
      skipButton.onclick=skip
    }
    speech.tick()
    show(speech.current==='bet.friends'||speech.current==='bet.why'?0:-1)
    rig.head.userData.surprise=speech.current==='bet.photo'?1:0
    const birdSpeaking=opening.find(line=>line.id===speech.current)?.speaker==='Horoz'
    focus=damp(focus,speech.speaking?(birdSpeaking?1:-1):0,5,dt)
    if(!dealAt&&speech.current==='bet.deal')dealAt=sec
    const turn=smoothstep(sec,9,9.9)
    const nod=dealAt?smoothstep(sec-dealAt,0,.45)-smoothstep(sec-dealAt,.45,1):0
    const breath=Math.sin(sec*1.8)
    rig.spine.rotation.x=-.22+.17*turn+.018*breath
    rig.spine.rotation.y=.55*turn
    rig.head.rotation.set(-.18+.59*turn-.16*nod+.02*breath,-.47+1.72*turn,.14*(1-turn),'YXZ')
    const wide=1-smoothstep(sec,0,7)
    const distance=4.4+Math.max(0,1/camera.aspect-1)*2
    camera.position.set(-2.1+8*wide-.34*focus,.98+10*wide,distance+wide*24)
    aim.set(.2+9*wide+.45*focus,2.39+4*wide+.51*focus,0)
    camera.lookAt(aim)
    if(!started||speech.speaking)return false
    if(!fade)fade=sec
    document.body.classList.add('fade')
    title.classList.toggle('show',sec-fade>=.7&&sec-fade<2.75)
    return sec-fade>=3.35
  }
  return {night,prologue,skip,speech,
    update(dt:number){
      if(prologue)return openingShot(dt)
      t+=dt
      const flight=smoothstep(t,.65,6.8),hover=smoothstep(t,5,6.8)
      if(!started&&t>=6.8){
        started=true
        speech.exchange(ending)
      }
      speech.tick()
      if(started&&!speech.speaking){
        if(!toast)soften(true)
        toast+=dt
        if(toast>=1.42&&toast-dt<1.42)uncork()
        if(toast>=4.6&&toast-dt<4.6){soften(false);earn(0)}
      }
      const sip=smoothstep(toast,2.15,3.35)*(1-smoothstep(toast,4.5,5.7))
      const close=smoothstep(toast,0,1.1)*(1-smoothstep(toast,4.7,8))
      const pull=smoothstep(toast,5,18)
      const drift=Math.sin(t*1.75),arc=Math.sin(Math.PI*flight)
      const lift=smoothstep(t,.5,1.6)
      const root=rig.root
      root.position.set(-.58+14.38*flight-1.8*arc,18.96*flight+3.6*arc+.095*hover*drift,1.25-27.25*flight)
      root.rotation.y=-1.48+.9*arc-.72*hover-.43*close
      rig.hips.position.y=.92-.12*(smoothstep(t,.05,.48)-smoothstep(t,.48,.86))
      rig.spine.rotation.x=-.29*arc+.025*drift
      rig.head.rotation.set(.18*arc+.23*sip,.26*hover*(1-close),.03*drift)
      for(const l of rig.legs){
        l.thigh.rotation.x=.42*arc+lift*(.16+.12*l.side+.05*drift*l.side)
        l.knee.rotation.x=-.95*arc-lift*(.45+.19*l.side+.06*drift)
        l.foot.rotation.x=-.19*lift
      }
      const free=rig.legs[1]
      free.arm.rotation.z=.1+lift*(.4+.46*arc+.07*drift)
      free.arm.rotation.x=-.47*arc
      free.elbow.rotation.x=.23+.13*hover
      lamp.position.copy(root.position);lamp.position.x+=1.2;lamp.position.y+=2.2;lamp.position.z+=1.6
      rig.head.userData.smile=smoothstep(toast,5.05,5.72)
      drink(sip)
      // Track the climb, move in for the sip, then reveal the whole skyline.
      const narrow=Math.max(0,1/camera.aspect-.75)
      camera.position.set(1+14.8*flight-.85*close+5*pull,
        root.position.y+1.65+.44*hover-.72*close+1.2*pull,
        root.position.z+7+1.3*flight-5.4*close+27*pull+narrow*(8-5*close+21*pull))
      aim.set(root.position.x+1+.55*flight-1.37*close+4.7*pull,
        root.position.y+2.23-.27*flight-.76*close-10.5*pull,root.position.z-2+2*close-3*pull)
      camera.lookAt(aim)
      if(toast>=18){
        show(toast<20.8?1:toast<24.4?2:toast<29.6?3:toast<32.6?4:5)
        if(toast>35.1)document.body.classList.add('fade')
      }
      return toast>35.85
    },
    dispose(){
      show(-1);city.dispose();paper.dispose()
      speech.clear();hud.hidden=hint.hidden=true;hud.classList.remove('finale','opening')
      title.classList.remove('show')
      skipButton.textContent='Atla · Enter'
      rig.root.position.setScalar(0);rig.root.rotation.set(0,0,0)
    }
  }
}
