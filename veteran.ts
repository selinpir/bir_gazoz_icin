import {story} from './story'
import * as T from 'three'
import type {Rig,Floor} from './rig'
import {fx} from './foley'

export const veteran={
  name:'Emekli Gladyatör',hp:224,power:15,speed:1.78,alert:5.4,reach:1.45,retreat:.8,
  ...story.veteran
}

type Action='guard'|'sword'|'bash'|'charge'|'rest'
type Sweep=(from:T.Vector3,to:T.Vector3,radius:number)=>boolean
const {sin,cos,atan2,hypot,PI}=Math
const {smoothstep,damp}=T.MathUtils

// Only the opponent's decisions and weapon poses live here. Combat owns health,
// controls, body contacts, hit-stop, recoil, victory, and scene lifetime.
export function veteranMoves(rig:Rig,floor:Floor,move:(x:number,z:number)=>boolean){
  const model=rig.root,b=model.position
  const [shield,sword]=rig.legs
  const samples=Array.from({length:6},()=>new T.Vector3())
  const tip=new T.Vector3()
  let action:Action='guard',time=0,turn=0,fatigue=0,berserk=false,blocked=0
  let secondPhase=false,justRested=false,guard=0,connected=false,previous=-1,heading=0,breath=0
  function enter(next:Action){
    action=next;time=0;previous=-1;connected=false
    if(next==='rest'){
      fatigue=Math.min(5,fatigue+1)
      breath=1.85+fatigue*.28
    }
  }
  return {
    get open(){return action==='rest'},
    get secondPhase(){return secondPhase},
    get justRested(){return justRested},
    blocks(p:T.Vector3){
      if(action!=='guard'||guard<.45)return false
      const dx=p.x-b.x,dz=p.z-b.z
      const front=(-sin(model.rotation.y)*dx-cos(model.rotation.y)*dz)/hypot(dx,dz)
      if(front<.34)return false
      blocked=.38;fx('metal')
      return true
    },
    update(dt:number,p:T.Vector3,ratio:number,flash:number,intro:number,sweep:Sweep,damage:(amount:number,push:number)=>void){
      const dx=p.x-b.x,dz=p.z-b.z,d=hypot(dx,dz)||.001
      const target=atan2(-dx,-dz)
      secondPhase=!berserk&&ratio<=.5
      if(secondPhase)berserk=true
      justRested=false
      blocked=Math.max(0,blocked-dt)
      const rate=berserk?1.23:1
      time+=dt*(action==='rest'?1:rate)
      const guarding=action==='guard',resting=action==='rest'
      const charging=action==='charge',bash=action==='bash'
      const facing=guarding||(!resting&&time<.32)
      if(facing){
        const diff=target-model.rotation.y
        model.rotation.y+=T.MathUtils.clamp(atan2(sin(diff),cos(diff)),-dt*2.25*rate,dt*2.25*rate)
        heading=model.rotation.y
      }
      const forward=(stride:number)=>{
        const x=-sin(heading)*stride,z=-cos(heading)*stride
        if(hypot(dx-x,dz-z)>.71)move(x,z)
      }
      if(guarding){
        if(d>1.37&&time>.26&&intro<.62)forward(Math.min(d-1.34,veteran.speed*rate*dt))
        if(time>(berserk?.61:1.06)&&intro<.6){
          const next=d>2.55?'charge':d<1.2&&turn%2===1?'bash':'sword'
          if(next==='charge'||d<1.68){turn++;enter(next)}
        }
      }
      let draw=0,cut=0,drive=0,active=false,third=false,index=0,warning=''
      if(!guarding&&!resting){
        const wind=charging?.82:bash?.53:time<.78?.37:time<1.56?.37:.75
        index=charging||bash?0:Math.min(2,Math.floor(time/.78))
        const local=time-index*.78
        third=index===2
        const span=charging?.64:bash?.24:third?.36:.23
        const contact=(local-wind)/span
        draw=smoothstep(local,0,wind)*(1-smoothstep(contact,0,.56))
        active=contact>=0&&contact<1
        cut=smoothstep(contact,-.07,.59)*(1-smoothstep(contact,.76,1.7))
        drive=charging?smoothstep(contact,-.15,.12)*(1-smoothstep(contact,.88,1.27)):bash?cut:0
        if(index!==previous){previous=index;connected=false}
        if(active){
          if(local-wind<dt*rate)fx(charging?'dash':'swing')
          if((charging&&(!connected||d>1.24))||(!charging&&d>1.02))forward(dt*rate*(charging?7.7:bash?1.8:1.03))
        }
        warning=charging?'Yana kaç  ·  Q':bash?'Kalkan darbesi':third?'Ağır vuruş  ·  Q':'Kılıç  '+(index+1)+'/3'
        if((charging||bash||third)&&contact>=1.69)enter('rest')
      }
      guard=damp(guard,guarding?1:0,13,dt)
      const tired=resting?smoothstep(time,0,.27)*(1-smoothstep(time,breath-.36,breath)):0
      if(resting&&time>=breath)enter('guard')
      rig.pose(dt,model,floor,0,0,drive,.107*tired+.06*draw+.05*drive,()=>fx('step'))
      const side=index===1?-1:1
      rig.spine.rotation.x+=flash*.96-(.46+.075*sin(time*10))*tired-.26*drive-.18*cut
      rig.spine.rotation.y+=side*(.48*cut-.54*draw)*(bash||charging?0:1)
      rig.head.rotation.x+=.23*tired
      shield.arm.rotation.set(.29+.48*guard+1.23*drive-blocked*.33,-.39*guard-.34*drive,-.23-.26*draw,'YXZ')
      shield.elbow.rotation.x=.21+.61*guard
      sword.arm.rotation.set(.06+.25*guard+draw*(third?2.53:1.69)+cut*(third?1.13:1.29),
        side*(-1.09*draw+.45*cut),.3+.33*draw,'YXZ')
      sword.elbow.rotation.x=.24+.62*guard+.36*draw
      sword.hand.rotation.x=.05+.21*draw+.89*tired
      const useShield=charging||bash
      const weapon=useShield?shield.hand:sword.hand
      weapon.updateWorldMatrix(true,false)
      for(let i=0;i<samples.length;i++){
        if(useShield)tip.set(0,-.13,(i-2.5)*.108).applyMatrix4(weapon.matrixWorld)
        else tip.set(0,-.22-i*.12,0).applyMatrix4(weapon.matrixWorld)
        if(active&&!connected&&sweep(samples[i],tip,useShield?.235:.096)){
          connected=true
          damage(charging?23:bash?12:third?24:12,charging?13:bash?17:third?7:2.5)
        }
        samples[i].copy(tip)
      }
      return warning||(blocked?'Arkasına geç':resting?'Şimdi vur  ·  %50 ek hasar':'')
    }
  }
}
