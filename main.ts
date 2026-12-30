import {emperor} from './emperor'
import {hermit} from './hermit'
import {merchant} from './merchant'
import {boxer} from './boxer'
import {routeMap} from './map'
import * as T from 'three'
import {visitors} from './life'
import {loadRig,type Rig} from './rig'
import {awards,earn} from './keepsakes'
import {subtitles} from './dialogue'
import {study} from './entrances'
import {epilogue} from './story'
import {audioLevel,setLevel,musicEnabled,setMusic,score,ambience,fx,adjustSound,unlockAudio} from './foley'

const scene = new T.Scene()
const camera = new T.PerspectiveCamera(56, 1, .08, 850)
const renderer = new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
  renderer.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
}
resize()
window.addEventListener('resize',resize)
scene.fog=new T.FogExp2(0xcbdcea,.00365)
const skyLight=new T.HemisphereLight(0xcde5ff,0xe9d4be,1.53)
scene.add(skyLight)
// Sun and skylight inks in route order.
const palettes=[
  [0xfff0da,0xb5ebf0],[0xffd69f,0xd9dcff],[0xffe6c8,0xbdddf7],
  [0xffc497,0xffdbe5],[0xffedc7,0xb4e7df],[0xffce9f,0xe0ceff],[0xffdfc5,0xc4ddff]
]
const sun=new T.DirectionalLight(0xffedd2,2.12)
sun.target.position.set(18,-12,64)
sun.position.copy(sun.target.position).add(new T.Vector3(-82,87,47))
scene.add(sun,sun.target)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-103,right:103,bottom:-90,top:90,near:1,far:260})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.055
sun.shadow.bias=-.00038
// Only scenery casts into this cached sun map.
sun.shadow.autoUpdate=false
sun.shadow.needsUpdate=true

// One small tile supplies multiscale grain, cloud cover and ripple slopes.
const pixels=new Uint8Array(256*256*4)
for(let i=0;i<pixels.length;i++)pixels[i]=Math.random()*256
const grain=new T.DataTexture(pixels,256,256)
grain.wrapS=grain.wrapT=T.RepeatWrapping
grain.magFilter=T.LinearFilter
grain.minFilter=T.LinearMipmapLinearFilter
grain.generateMipmaps=grain.needsUpdate=true
const sky=new T.Mesh(new T.SphereGeometry(650,32,24),new T.ShaderMaterial({
  side:T.BackSide,uniforms:{grain:{value:grain},sunDir:{value:new T.Vector3()},evening:{value:0}},
  vertexShader:`varying vec3 dir;
  void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 dir;
  uniform sampler2D grain;uniform vec3 sunDir;uniform float evening;
  void main(){
    vec3 d=normalize(dir);
    vec3 col=mix(vec3(.88,.92,.95),vec3(.14,.49,.81),pow(max(d.y,0.),.52));
    vec3 sunset=mix(vec3(1.,.56,.35),vec3(.23,.28,.52),smoothstep(-.06,.53,d.y));
    col=mix(col,sunset,evening);
    vec2 uv=d.xz/(max(d.y,0.)+.05)*.022;
    float n=.6*texture2D(grain,uv).r+.26*texture2D(grain,uv*2.4).g+.14*texture2D(grain,uv*6.).b;
    col=mix(col,mix(vec3(.99,.98,.96),vec3(.89,.58,.53),evening),smoothstep(.52,.79,n)*smoothstep(.02,.23,d.y)*.75);
    float glow=max(dot(d,sunDir),0.);
    gl_FragColor=vec4(col+vec3(1.,.89,.66)*(.32*pow(glow,16.)+pow(glow,700.)),1.);
  }`
}))
scene.add(sky)
const {sin,cos,PI,abs}=Math
const clamp=T.MathUtils.clamp
const time={value:0}
const player=new T.Group()
scene.add(player)
function part(parent:T.Object3D,g:T.BufferGeometry,color:number,x:number,y:number,z=0){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color}))
  m.receiveShadow=true
  m.position.set(x,y,z);parent.add(m)
  return m
}
const skin=0xd89977, jacket=0x242238, denim=0x3a415d, boot=0x241e2c, trim=0x53dace
const body=new T.Group()
player.add(body)
const ball=new T.SphereGeometry(1,14,10)
function oval(parent:T.Object3D,color:number,x:number,y:number,z:number,w:number,h:number,d:number){
  part(parent,ball,color,x,y,z).scale.set(w,h,d)
}
// Rounded garment profiles, with separate joints for the gait.
function shape(parent:T.Object3D,color:number,depth:number,profile:number[][]){
  const mesh=part(parent,new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),20),color,0,0)
  mesh.scale.z=depth
  return mesh
}
function cord(parent:T.Object3D,color:number,r:number,points:number[][]){
  const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
  return part(parent,new T.TubeGeometry(curve,12,r,6,false),color,0,0)
}
oval(body,denim,0,.936,0,.185,.123,.124)
shape(body,jacket,.72,[[1,0],[1,.164],[1.04,.169],[1.09,.151],[1.17,.15],[1.31,.197],[1.39,.206],[1.43,.176],[1.46,.09],[1.46,0]])
shape(body,trim,.73,[[1.036,.17],[1.049,.17]])
shape(body,skin,.94,[[1.42,.069],[1.57,.061]])
shape(body,0x473555,.92,[[1.405,.132],[1.476,.113],[1.47,.06]])
cord(body,0xc7bbcf,.006,[[0,1.04,-.126],[0,1.17,-.113],[0,1.31,-.145],[0,1.42,-.141]])
// Teal crossbody satchel, contrasting flap and brass clasp.
cord(body,0x78513c,.019,[[-.17,1.11,-.076],[.12,1.4,-.122],[.145,1.442,.013],[.09,1.355,.14],[-.148,1.096,.13]])
oval(body,0x155560,-.147,1.053,.129,.138,.11,.069)
oval(body,0x29848a,-.147,1.082,.164,.136,.075,.049)
oval(body,0xffc168,-.147,1.034,.21,.019,.019,.006)
const head=new T.Group()
body.add(head);head.position.y=1.61
oval(head,skin,0,0,-.01,.11,.14,.119)
oval(head,skin,0,-.032,-.128,.016,.021,.014)
oval(head,0x9e454f,0,-.066,-.117,.025,.006,.006)
for(const side of [-1,1]){
  oval(head,0x332036,side*.043,.001,-.119,.016,.009,.009)
  oval(head,skin,side*.107,-.026,0,.015,.03,.019)
  oval(head,0xffc168,side*.113,-.064,0,.01,.019,.01)
}
// Swept bob with a slanted hem and a violet underlayer.
const hair=new T.PlaneGeometry(1,1,48,13),locks=hair.getAttribute('position')
const tones:number[]=[]
for(let i=0;i<locks.count;i++){
  const t=(i%49)*PI/24,u=Math.floor(i/49)/13
  const fringe=T.MathUtils.smoothstep(-cos(t),.35,.84)
  const angle=u*(1.92-.64*fringe+.15*sin(t))
  const r=sin(angle)*(.137+.006*cos(11*t+u*2))
  const tip=u**4*(1-fringe)
  locks.setXYZ(i,r*sin(t)+.023*u*u,.018+.153*cos(angle)-tip*(.116+.066*sin(t)+.017*cos(9*t)),r*cos(t)*1.13+.019)
  tones.push(...new T.Color(0xff589d).lerp(new T.Color(0x6417af),clamp(.24+.69*tip-.32*sin(t*2+u)+.1*cos(11*t),0,1)).toArray())
}
hair.setAttribute('color',new T.Float32BufferAttribute(tones,3))
hair.computeVertexNormals()
head.add(new T.Mesh(hair,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.56})))
for(const y of [.025,.05])cord(head,trim,.006,[[-.119,y,-.068],[-.129,y+.01,-.034],[-.132,y+.016,0]])
const limbs=[-1,1].map(side=>{
  const leg=new T.Group(),knee=new T.Group(),arm=new T.Group(),elbow=new T.Group()
  body.add(leg,arm);leg.add(knee);arm.add(elbow)
  leg.position.set(.093*side,.935,0);arm.position.set(.213*side,1.374,0)
  knee.position.y=-.43;elbow.position.y=-.293
  shape(leg,skin,1.07,[[-.46,.025],[-.43,.062],[-.35,.07],[-.17,.091],[0,.096]])
  shape(leg,denim,1.14,[[-.165,.093],[-.16,.102],[-.035,.105],[.035,.091]])
  shape(leg,0x606780,1.14,[[-.166,.104],[-.138,.104]])
  oval(knee,skin,0,-.038,0,.064,.104,.068)
  shape(knee,skin,1.04,[[-.32,.044],[-.15,.069],[-.09,.066],[0,.061]])
  shape(knee,boot,1.08,[[-.418,.07],[-.32,.061],[-.208,.073],[-.2,.075],[-.2,.05]])
  shape(knee,0x995c88,1.09,[[-.24,.074],[-.222,.074]])
  oval(knee,boot,0,-.421,-.046,.079,.071,.14)
  oval(knee,0x16141e,0,-.475,-.046,.084,.03,.148)
  oval(arm,jacket,0,-.107,0,.072,.185,.08)
  oval(elbow,jacket,0,-.076,0,.061,.17,.063)
  shape(elbow,0x413854,1,[[-.25,.047],[-.194,.054]])
  oval(elbow,skin,0,-.294,0,.04,.078,.045)
  return {leg,knee,arm,elbow,side}
})
const shadow=new T.Mesh(new T.PlaneGeometry(1.4,1.4),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;void main(){gl_FragColor=vec4(.12,.18,.23,.42*(1.-smoothstep(.02,.48,length(v))));}`
}))
shadow.rotation.x=-PI/2
shadow.renderOrder=2
scene.add(shadow)
import type {finale} from './finale'
let ending:ReturnType<typeof finale>|undefined
import {veteran} from './veteran'
import {startFight,limeKing,student} from './combat'
let traveller:Rig|undefined
let fight:ReturnType<typeof startFight>|undefined
const victories=new Set<string>()
const slotKey='denizli.slot.v1'
let slot=''
try{if(localStorage.getItem(slotKey)==='new')slot='.new'}catch{}
const winKey='denizli.wins.v1'
try{
  const saved=JSON.parse(localStorage.getItem(winKey+slot)??'[]')
  if(Array.isArray(saved))for(const name of saved)victories.add(name)
}catch{}
type Place=ReturnType<typeof import('./hierapolis').create> & {dispose?:()=>void,cameraDistance?:(a:T.Vector3,b:T.Vector3)=>number}
let active:Place|undefined
const places=[
  {name:'Pamukkale Travertenleri',opponent:limeKing.name,art:0,enemy:limeKing,load:()=>import('./pamukkale')},
  {name:'Hierapolis Antik Kenti',opponent:veteran.name,art:1,enemy:veteran,load:()=>import('./hierapolis')},
  {name:'Çınar Meydanı',opponent:boxer.name,art:3,enemy:boxer,load:()=>import('./cinar')},
  {name:'Bayramyeri',opponent:merchant.name,art:4,enemy:merchant,load:()=>import('./bayramyeri')},
  {name:'Denizli Teleferik ve Bağbaşı Yaylası',opponent:hermit.name,art:5,enemy:hermit,load:()=>import('./bagbasi')},
  {name:'Laodikya Antik Kenti',opponent:emperor.name,art:6,enemy:emperor,load:()=>import('./laodikya')},
  {name:'Pamukkale Üniversitesi',opponent:student.name,art:7,enemy:student,load:()=>import('./campus')},
  {name:'Denizli Horozu Heykeli',opponent:'Denizli Horozu ile Zafer Gazozu',art:2,load:()=>import('./finale')}
]
const result=document.querySelector('dialog')!
const nextStage=result.querySelector<HTMLInputElement>('#nextStage')!
const introKey='denizli.intro.v1'
let replay=false,opened=false
try{opened=localStorage.getItem(introKey+slot)==='1'}catch{}
const skip=document.querySelector<HTMLButtonElement>('#skip')!
result.onclose=()=>{keys.clear();clock.start()}
const menu=document.querySelector('main')!
const guide=document.querySelector('aside')!
const {buttons,refresh}=routeMap(places,victories,document.querySelector('#stops')!)
const storageKey='denizli.visits.v1'
const visited=new Set<string>()
try {
  const saved=JSON.parse(localStorage.getItem(storageKey+slot)??'[]')
  if(Array.isArray(saved))for(const name of saved)if(typeof name==='string')visited.add(name)
}catch{}
const toured=()=>places.slice(0,7).every(p=>visited.has(p.name))
awards(slot,victories.has(student.name),toured())
let post=false,postTime=0,postSpeech:ReturnType<typeof subtitles>|undefined
const resume=document.querySelector<HTMLButtonElement>('#resume')!
function updateResume(){
  try{
    const other=slot?'':'.new'
    resume.hidden=![winKey,storageKey,introKey].some(key=>localStorage.getItem(key+other))
    resume.textContent=slot?'Önceki kayıt':'Yeni kayıt'
  }catch{resume.hidden=true}
}
updateResume()
const cover=document.querySelector<HTMLElement>('#cover')!
const settings=cover.querySelector('fieldset')!
const options=cover.querySelector<HTMLElement>('.options')!
const help=document.querySelector<HTMLElement>('#help')!
const pin=cover.querySelector<HTMLInputElement>('#pin')!
const volume=cover.querySelector<HTMLInputElement>('#volume')!
const music=cover.querySelector<HTMLInputElement>('#music')!
const startButton=cover.querySelector<HTMLButtonElement>('#start')!
const proceed=cover.querySelector<HTMLButtonElement>('#continue')!
const newGame=document.querySelector<HTMLButtonElement>('#newGame')!
let guideTimer=0
function title(){
  const hasSave=!!(opened||visited.size||victories.size)
  proceed.textContent=hasSave?'Devam et':'Bölüm haritası'
  startButton.classList.toggle('primary',!hasSave)
  proceed.classList.toggle('primary',hasSave)
  proceed.style.order=hasSave?'-1':'0'
  menu.hidden=true;cover.hidden=false
}
function preferences(open:boolean){
  options.hidden=open;settings.hidden=!open
  if(open){
    volume.value=String(audioLevel()*100)
    music.checked=musicEnabled()
  }
}
try{pin.checked=localStorage.getItem('denizli.guide')==='1'}catch{}
pin.onchange=()=>{try{localStorage.setItem('denizli.guide',pin.checked?'1':'0')}catch{}}
volume.oninput=()=>setLevel(Number(volume.value)/100)
music.onchange=()=>setMusic(music.checked)
cover.addEventListener('pointerdown',()=>{unlockAudio();score('atlas')})
document.querySelector<HTMLButtonElement>('#preferences')!.onclick=()=>{unlockAudio();score('atlas');preferences(true)}
document.querySelector<HTMLButtonElement>('#done')!.onclick=()=>preferences(false)
document.querySelector<HTMLButtonElement>('#titleBack')!.onclick=title
proceed.onclick=()=>{unlockAudio();score('atlas');cover.hidden=true;menu.hidden=false}
startButton.onclick=()=>newGame.click()
function controls(open:boolean){
  clearTimeout(guideTimer)
  guide.hidden=!open;help.hidden=open
}
title()
resume.onclick=()=>{
  localStorage.setItem(slotKey,slot?'original':'new')
  location.reload()
}
newGame.onclick=()=>{
  try{
    const saved=localStorage.getItem(winKey+'.new')
    if(saved&&saved!=='[]'&&!confirm('Yeni kayıt yuvasındaki ilerleme sıfırlanacak. İlk kaydın korunacak. Devam edilsin mi?'))return
    localStorage.setItem(slotKey,'new')
    slot='.new'
    for(const key of [winKey,storageKey,introKey])localStorage.removeItem(key+slot)
    updateResume()
  }catch{
    alert('Yeni oyun için tarayıcıda yerel depolamaya izin ver.')
    return
  }
  cover.hidden=true
  awards(slot,false,false,true)
  victories.clear()
  visited.clear()
  opened=replay=false
  refresh()
  buttons[0].click()
}
let animateVisitors:((dt:number,t:number)=>void)|undefined
let current='',generation=0
places.forEach(({name,load,enemy},i)=>{
  const button=buttons[i]
  if(load)button.onclick=async()=>{
    const after=post&&i===6
    const request=++generation
    button.setAttribute('aria-busy','true')
    try{
      const completed=enemy&&victories.has(enemy.name)&&!replay
      unlockAudio()
      const prologue=i===0&&!victories.size&&!visited.size&&!replay&&!opened
      const [module,rig,opponent,customer,populate]=await Promise.all([prologue?import('./finale'):load(),loadRig(after?'scholar':'traveller',grain),
        enemy&&!completed&&!prologue?loadRig(enemy===student?'scholar':enemy===emperor?'emperor':enemy===hermit?'hermit':enemy===merchant?'merchant':enemy===boxer?'boxer':enemy===veteran?'veteran':'calcite',grain):undefined,
        enemy===merchant&&!completed&&!replay?loadRig('student',grain):undefined,
        enemy&&!prologue&&!after?visitors(i,grain):undefined])
      if(request!==generation)return
      const finish=prologue||!enemy?await import('./finale'):null
      if(request!==generation)return
      active=module.create(grain,time)
      scene.add(active.scene)
      animateVisitors=populate?.(active.scene,active.floor)
      current=name
      const {x,z,floor}=active
      p.set(x,floor(x,z),z)
      traveller=rig
      body.visible=!rig
      if(rig){
        player.add(rig.root)
        ambience(true)
        for(const root of [rig.root,opponent?.root])root?.traverse(node=>{
          if(node instanceof T.SkinnedMesh)node.castShadow=enemy!==emperor||root===rig.root
        })
      }
      const rematch=replay
      replay=false
      if(!after&&enemy&&rig&&opponent)fight=startFight(active,player,rig,opponent,enemy,rematch,clean=>{
        if(!i&&clean)earn(2)
        if(i===6)earn(3)
        victories.add(enemy.name)
        try{localStorage.setItem(winKey+slot,JSON.stringify([...victories]))}catch{}
      },()=>{
        keys.clear()
        fight?.close()
        fight=undefined
        document.querySelector('#route')!.textContent='R · Yeniden dövüş'
        result.querySelector('h2')!.textContent=enemy.name
        nextStage.onclick=()=>{
          result.close()
          leave(true)
          buttons[i+1].click()
        }
        result.showModal()
      },customer)
      yaw=targetYaw=player.rotation.y=active.yaw
      pitch=targetPitch=active.pitch
      follow.copy(p)
      boom=6.2;focus=0;lift=vy=step=stride=landing=air=run=0
      velocity.setScalar(0)
      grounded=true
      keys.clear()
      if(enemy){
        sun.color.set(palettes[i][0])
        skyLight.color.set(palettes[i][1])
        skyLight.intensity=[1.53,1.44,1.55,1.48,1.33,1.18,.92][i]
        sun.intensity=[2.12,2.24,2.6,2.15,1.89,1.57,.82][i]
        sky.material.uniforms.evening.value=[0,.06,0,.11,.37,.93,1][i]
        scene.fog!.color.set([0xcbdcea,0xede1cd,0xd4e7ef,0xffe5d1,0xffdbb7,0xf3ad91,0x9996ba][i])
      }
      sun.target.position.set(i?-16:18,i?2:-12,i?18:64)
      const dir=sky.material.uniforms.sunDir.value as T.Vector3
      dir.set([-82,-58,-10,48,75,86,91][i]??0,[87,125,178,126,49,19,9][i]??1,47).normalize()
      sun.position.copy(sun.target.position).addScaledVector(dir,135)
      score(prologue?'atlas':after?'':['pools','ruins','atlas','market','pools','ruins','atlas','dusk'][i])
      if(after&&rig){
        study(rig,active.scene,camera)
        postTime=0
        postSpeech=subtitles(rig.head,rig.head)
      }
      sun.shadow.needsUpdate=true
      const hints=['Suyu takip et. Kireç Kralı yukarıda.','Gladyatör ileride, tiyatro sahnesinde.',
        'Kabadayı meydanda.','Pazarlık Ustası çarşıda.','Cemal açıklıkta.',
        'Suriye Caddesi boyunca ilerle.','Gölbahçe’ye doğru dümdüz ilerle.']
      document.querySelector('#route')!.textContent=completed?'R · Yeniden dövüş':hints[i]??''
      if(finish){
        ending=finish.finale(active.scene,rig,camera,prologue)
        player.visible=shadow.visible=false
      }
      document.body.classList.remove("fade")
      menu.hidden=true
      if(!finish&&!after){
        controls(pin.checked||i===0&&!rematch)
        if(!pin.checked&&!guide.hidden)guideTimer=window.setTimeout(()=>controls(false),8500)
        document.querySelector<HTMLElement>('#fight')!.style.setProperty('--portrait',(i+1)*100/7+'%')
      }else guide.hidden=help.hidden=true
      document.querySelector("#badges")!.removeAttribute("open")
      button.blur()
      clock.start()
      renderer.setAnimationLoop(frame)
    }catch(err){
      console.error(err)
      if(request===generation){
        leave()
        menu.hidden=false
        button.querySelector('small')!.textContent='Yüklenemedi · Tekrar dene'
      }
    }finally{button.removeAttribute('aria-busy')}
  }
})
function leave(transition=false){
  if(postSpeech){
    postSpeech.clear();postSpeech=undefined
    const hud=document.querySelector<HTMLElement>('#fight')!
    hud.classList.remove('finale');hud.hidden=true
  }
  post=false
  if(!transition)score('atlas')
  if(!transition)document.body.classList.remove("fade")
  generation++
  if(!active){menu.hidden=false;return}
  renderer.setAnimationLoop(null)
  if(ending){
    ending.dispose();ending=undefined
    player.visible=shadow.visible=true
    active.scene.remove(traveller!.root)
  }
  fight?.close();fight=undefined;press=undefined
  if(traveller){
    active.scene.add(traveller.root)
    traveller=undefined
    ambience(false)
  }
  animateVisitors=undefined
  scene.remove(active.scene)
  active.dispose?.()
  const resources=new Set<T.BufferGeometry|T.Material>()
  active.scene.traverse(node=>{
    if(node instanceof T.Mesh){
      resources.add(node.geometry)
      for(const mat of [node.material].flat())resources.add(mat)
      if(node instanceof T.SkinnedMesh)node.skeleton.dispose()
      if(node instanceof T.InstancedMesh)node.dispose()
    }
  })
  resources.forEach(resource=>resource.dispose())
  renderer.renderLists.dispose()
  active=undefined
  keys.clear()
  clearTimeout(guideTimer)
  guide.hidden=help.hidden=true
  menu.hidden=transition
  refresh()
}
function floor(x:number,z:number){return active!.floor(x,z)}
let yaw=PI+.48,pitch=.36,vy=0,step=0,stride=0
const keys=new Set<string>()
let grounded=true,landing=0,air=0,run=0
let targetYaw=yaw,targetPitch=pitch
window.onkeydown=e=>{
  if(!cover.hidden){
    if(e.code==='Escape')preferences(false)
    return
  }
  if(e.code==='KeyH'&&!e.repeat&&active&&!post&&!ending&&!result.open){controls(guide.hidden);return}
  if(e.code==='Escape'&&!active&&!menu.hidden){generation++;title();return}
  if(e.code==='Escape'){
    if(e.repeat)return
    if(ending?.prologue){ending.skip();return}
    result.close();leave();return
  }
  const speech=postSpeech??ending?.speech??fight?.speech
  if(e.code==='KeyE'&&speech?.speaking){
    if(!e.repeat)speech.advance()
    return
  }
  if(e.code==='Enter'&&!skip.hidden){
    e.preventDefault()
    if(!e.repeat)skip.click()
    return
  }
  if(!result.open&&['KeyM','Equal','Minus','NumpadAdd','NumpadSubtract'].includes(e.code)){
    if(!e.repeat){
      const delta=e.code==='KeyM'?0:e.code==='Equal'||e.code==='NumpadAdd'?.1:-.1
      const state=adjustSound(delta)
      document.querySelector('#sound')!.textContent=state
      document.querySelector('#voiceLevel')!.textContent=state
    }
    return
  }
  if(result.open||ending||post)return
  if(!active)return
  if(e.code==='KeyR'&&!e.repeat&&(fight?.lost||!fight)){
    const i=places.findIndex(place=>place.name===current)
    if(places[i].enemy){
      replay=true
      leave()
      buttons[i].click()
    }
    return
  }
  if(fight?.lost)return
  if(e.code==='KeyF'&&!e.repeat)fight?.toggle()
  if(e.code==='KeyQ'&&!e.repeat&&grounded)fight?.dodge(input(),yaw)
  if(e.code==='Space'){
    e.preventDefault()
    if(grounded&&!fight?.busy&&!e.repeat&&!keys.has(e.code)){
      vy=6.65
      grounded=false
      landing=0
    }
  }
  keys.add(e.code)
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{keys.clear();press=undefined}
document.addEventListener('visibilitychange',()=>{if(traveller)ambience(!document.hidden)})
let press:PointerEvent|undefined
renderer.domElement.oncontextmenu=e=>{if(fight)e.preventDefault()}
renderer.domElement.onpointerdown=e=>{
  renderer.domElement.setPointerCapture(e.pointerId)
  if(traveller)unlockAudio()
  press=e
}
renderer.domElement.onpointercancel=()=>{press=undefined}
renderer.domElement.onpointerup=e=>{
  if(press&&press.pointerId===e.pointerId&&press.button===e.button&&(e.button===0||e.button===2))
    fight?.attack(e.button===2)
  press=undefined
}
renderer.domElement.onpointermove=e=>{
  if(press&&Math.hypot(e.clientX-press.clientX,e.clientY-press.clientY)>5)press=undefined
  if(e.buttons&1){
    targetYaw-=e.movementX*.005
    targetPitch=clamp(targetPitch+e.movementY*.004,.04,1.15)
  }
}
const clock=new T.Clock()
const p=player.position,move=new T.Vector3(),up=new T.Vector3(0,1,0)
// Keep yaw readable across the full circle after quaternion interpolation.
player.rotation.set(0,yaw,0,'YXZ')
const heading=new T.Quaternion(),velocity=new T.Vector3(),follow=new T.Vector3()
const damp=T.MathUtils.damp
let lift=0,boom=6.2,focus=0,lastShadow=0
const aim=new T.Vector3(),desired=new T.Vector3(),view=new T.Vector3()
function input(){
  return move.set(+keys.has('KeyD')-+keys.has('KeyA'),0,+keys.has('KeyS')-+keys.has('KeyW')).normalize().applyAxisAngle(up,yaw)
}
function advance(dx:number,dz:number){
  const [west,east,north,south]=active!.bounds
  const x=clamp(p.x+dx,west,east),z=clamp(p.z+dz,north,south)
  const enemy=fight?.enemy
  if(enemy&&Math.abs(p.y-enemy.y)<2.85&&Math.hypot(x-enemy.x,z-enemy.z)<(fight?.spacing??1.16)&&
    Math.hypot(x-enemy.x,z-enemy.z)<Math.hypot(p.x-enemy.x,p.z-enemy.z))return false
  const rise=floor(x,z)-p.y
  if(rise>(grounded?.285:.035))return false
  const scale=grounded?1/Math.hypot(1,clamp(rise/Math.hypot(dx,dz),-.8,.8)):1
  p.x+=(x-p.x)*scale
  p.z+=(z-p.z)*scale
  return true
}
function frame(){
  if(!active||fight?.finished||result.open)return
  let dt=Math.min(.1,clock.getDelta())
  if(postSpeech&&traveller){
    postTime+=dt
    const typing=postTime<1.75
    traveller.head.rotation.x=typing?-.33+.04*sin(postTime*7):-.12
    for(const l of traveller.legs)l.elbow.rotation.x=1.13+(typing?.046*sin(postTime*23+l.side):0)
    if(postTime>=1.75&&postTime-dt<1.75)postSpeech.exchange(epilogue)
    postSpeech.tick();postSpeech.follow(camera)
    if(postTime>2&&!postSpeech.speaking)document.body.classList.add('fade')
    if(postTime>4.7&&!postSpeech.speaking){leave();return}
    renderer.render(scene,camera)
    return
  }
  if(ending){
    if(ending.update(dt)){
      if(!ending.prologue){
        leave(true);post=true;buttons[6].click();return
      }
      opened=true
      try{localStorage.setItem(introKey+slot,'1')}catch{}
      leave(true)
      buttons[0].click()
      return
    }
    ending.speech.follow(camera)
    renderer.render(ending.night,camera)
    return
  }
  if(fight)dt=fight.activeTime(dt)
  if(dt<=0)return
  const lock=fight?.target,fallen=fight?.lost
  focus=damp(focus,lock?1:0,6,dt)
  if(lock){
    const angle=Math.atan2(p.x-lock.x,p.z-lock.z)+.37
    targetYaw=yaw+Math.atan2(sin(angle-yaw),cos(angle-yaw))
  }
  yaw=damp(yaw,targetYaw,lock?8:17,dt)
  pitch=damp(pitch,lock?.25:targetPitch,12,dt)
  input()
  const moving=fallen?0:move.lengthSq()
  const dash=fight?.dodging
  const impulse=fight?.velocity(dt)
  const oldX=p.x,oldZ=p.z
  const facing=fight?.facing
  if(facing!==undefined||moving&&!fight?.busy){
    heading.setFromAxisAngle(up,facing??Math.atan2(-move.x,-move.z))
    player.quaternion.slerp(heading,1-Math.exp(-(facing!==undefined?16:21)*dt))
  }
  const sprint=moving&&(keys.has('ShiftLeft')||keys.has('ShiftRight'))?1:0
  const scale=fight?.speedScale??1
  // Integrate the velocity decay over each substep, including after key-up.
  const slices=Math.ceil(dt*120),h=dt/slices
  const rate=moving?19:25,decay=Math.exp(-rate*h)
  if(dash||fallen)velocity.setScalar(0)
  let ground=floor(p.x,p.z)
  for(let i=0;i<slices;i++){
    run=damp(run,sprint,12,h)
    const pace=moving&&!dash?(2.85+run*3.75)*scale:0
    const vx=pace*move.x,vz=pace*move.z
    const dx=(vx+(impulse?.x??0))*h+(velocity.x-vx)*(1-decay)/rate
    const dz=(vz+(impulse?.z??0))*h+(velocity.z-vz)*(1-decay)/rate
    velocity.x=vx+(velocity.x-vx)*decay
    velocity.z=vz+(velocity.z-vz)*decay
    if(!moving&&velocity.lengthSq()<.0001)velocity.setScalar(0)
    if(!fallen&&(dx||dz)){
      if(!advance(dx,dz)){
        if(dx)advance(dx,0)
        if(dz)advance(0,dz)
      }
      ground=floor(p.x,p.z)
    }
    p.y+=(vy-9.5*h)*h
    vy-=19*h
    if(p.y<=ground||(grounded&&p.y-ground<.285)){
      if(!grounded&&traveller&&vy< -2)fx('land')
      if(!grounded)landing=clamp(-vy/7,0,1)
      p.y=ground
      grounded=true
      vy=0
    }else grounded=false
  }
  time.value+=dt
  const travel=Math.hypot(p.x-oldX,p.z-oldZ)
  if(travel>0&&(moving||dash)&&!visited.has(current)){
    visited.add(current)
    if(toured())earn(1)
    try{localStorage.setItem(storageKey+slot,JSON.stringify([...visited]))}catch{}
  }
  step+=travel*(3.65-1.5*run)
  stride=damp(stride,travel>.0001&&grounded?1:0,16,dt)
  air=damp(air,grounded?0:1,17,dt)
  landing=damp(landing,0,9,dt)
  if(traveller){
    const gait=T.MathUtils.smoothstep(travel/dt,2.85,6.6)
    traveller.pose(dt,player,floor,air,landing,gait,dash?.17:0,()=>{if(!dash&&!fallen)fx('step')},grounded)
    traveller.idle(dt,grounded&&!moving&&!fight?.engaged&&!dash)
    if(time.value-lastShadow>.05){sun.shadow.needsUpdate=true;lastShadow=time.value}
  }else{
    const breathe=sin(time.value*2.4)*(1-stride)
    body.position.y=.007*breathe+stride*(.035*cos(2*step)-.019)-.113*landing
    body.rotation.y=.105*sin(step)*stride
    body.rotation.x=-stride*(.056+.095*run)-.16*landing-.09*air
    head.rotation.y=.07*breathe-body.rotation.y*.55
    head.rotation.x=-body.rotation.x*.54
    for(const {leg,knee,arm,elbow,side} of limbs){
      const swing=side*sin(step)*stride
      leg.rotation.x=(.49+.26*run)*swing+.13*stride+(.48+side*.39)*air+.48*landing
      knee.rotation.x=-.04-(.76+.51*run)*Math.max(0,side*cos(step)*stride)-air*(.85-side*.2)-landing*.93
      arm.rotation.x=-(.44+.3*run)*swing-.105-air*side*.79-.22*run*stride+.025*breathe
      arm.rotation.z=side*(.065+.36*air)
      elbow.rotation.x=.18+(.24+.72*run)*stride-.12*swing+.42*air
    }
  }
  fight?.update(dt)
  shadow.position.set(p.x,ground+.034,p.z)
  shadow.scale.setScalar(1/(1+p.y-ground))
  follow.x=damp(follow.x,p.x,25,dt)
  follow.z=damp(follow.z,p.z,25,dt)
  follow.y=damp(follow.y,p.y,grounded?13:8,dt)
  const cameraY=follow.y
  if(traveller){
    const target=lock??fight?.enemy??p
    const range=Math.min(3,p.distanceTo(target)*.33)
    aim.set(follow.x,cameraY+1.12+.29*focus,follow.z)
    aim.x+=(target.x-p.x)*focus*.38
    aim.z+=(target.z-p.z)*focus*.38
    view.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch))
    const distance=6.2+focus*(range+.62)
    desired.copy(aim).addScaledVector(view,distance)
    let free=active.cameraDistance?.(aim,desired)??distance
    // Keep the camera out of the opponent when orbiting without a lock.
    const enemy=fight?.enemy
    if(enemy){
      for(const y of [.65,1.65,2.65]){
        const offset=desired.copy(enemy).sub(aim);offset.y+=y
        const along=offset.dot(view)
        const side2=offset.addScaledVector(view,-along).lengthSq()
        if(along>0&&side2<1.69)free=Math.min(free,Math.max(.67,along-Math.sqrt(1.69-side2)))
      }
    }
    boom=Math.min(free,damp(boom,free,8,dt))
    camera.position.copy(aim).addScaledVector(view,boom)
    const clearance=floor(camera.position.x,camera.position.z)+.23-camera.position.y
    lift=Math.max(0,clearance,damp(lift,0,12,dt))
    camera.position.y+=lift
    const shake=fight?.shake??0
    camera.position.x+=shake*sin(time.value*37)
    camera.position.y+=shake*.62*cos(time.value*43)
    camera.lookAt(aim)
  }else{
    const dist=6.2*cos(pitch),target=cameraY+1.15
    camera.position.set(p.x+dist*sin(yaw),target+6.2*sin(pitch),p.z+dist*cos(yaw))
    let required=0
    for(let i=1;i<=6;i++){
      const t=i/6
      const obstacle=floor(p.x+dist*sin(yaw)*t,p.z+dist*cos(yaw)*t)
      required=Math.max(required,target+(obstacle+.48-target)/t-camera.position.y)
    }
    lift=Math.max(required,damp(lift,required,9,dt))
    camera.position.y+=lift
    camera.lookAt(p.x,target,p.z)
  }
  fight?.frameIntro(camera)
  fight?.speech.follow(camera)
  animateVisitors?.(dt,time.value)
  sky.position.copy(camera.position)
  renderer.render(scene,camera)
}
