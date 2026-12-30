import {story} from './story'
import * as T from 'three'
import type {Rig,Floor} from './rig'
import {fx} from './foley'

export const emperor={
  name:'İmparatorun Hayaleti',hp:225,power:14,alert:5,speed:2.6,reach:1.55,retreat:.51,
  ...story.emperor
}
const {sin,cos,PI,atan2,hypot}=Math
const {smoothstep,clamp}=T.MathUtils
export function emperorMoves(rig:Rig,floor:Floor,move:(x:number,z:number)=>boolean){
  const body=rig.root,b=body.position,[left,right]=rig.legs
  const samples=Array.from({length:6},()=>new T.Vector3()),tip=new T.Vector3()
  let mode:'approach'|'slash'|'back'|'rest'='approach',t=0,second=false,contact=false,side=1
  return {
    get open(){return mode==='rest'},
    update(dt:number,p:T.Vector3,flash:number,waiting:boolean,
      sweep:(a:T.Vector3,b:T.Vector3,r:number)=>boolean,damage:(amount:number,push:number)=>void){
      const dx=p.x-b.x,dz=p.z-b.z,d=hypot(dx,dz)||.001
      const diff=atan2(-dx,-dz)-body.rotation.y
      if(mode!=='slash'||t<.15)body.rotation.y+=clamp(atan2(sin(diff),cos(diff)),-dt*5,dt*5)
      t=waiting?0:t+dt
      if(mode==='approach'&&!waiting){
        if(d>emperor.reach){
          const f=dt*emperor.speed
          if(!move(dx/d*f,dz/d*f)&&!move(side*dz/d*f,-side*dx/d*f))side*=-1
        }else if(t>.33){
          mode='slash';t=0;second=contact=false
        }
      }else if(mode==='back'){
        const step=dt*3.56*sin(PI*Math.min(t/emperor.retreat,1))
        move((-dx+side*.45*dz)/d*step,(-dz-side*.45*dx)/d*step)
        if(t>=emperor.retreat){mode='rest';t=0;side*=-1}
      }else if(mode==='rest'&&t>.92){mode='approach';t=0}
      const slashing=mode==='slash'
      if(slashing&&!second&&t>.61){second=true;contact=false}
      const local=t-(second?.61:0),wind=second?.2:.32,u=(local-wind)/.165
      const draw=slashing?smoothstep(local,0,wind)*(1-smoothstep(u,0,.56)):0
      const cut=slashing?smoothstep(u,-.05,.62)*(1-smoothstep(u,.75,1.76)):0
      const active=slashing&&u>=0&&u<1
      if(active){
        if(local-wind<dt)fx('swing')
        const f=Math.min(2.05*dt,Math.max(0,d-.95))
        move(-sin(body.rotation.y)*f,-cos(body.rotation.y)*f)
      }
      const sign=second?-1:1
      rig.pose(dt,body,floor,0,0,mode==='back'?.53:0,.046*draw+.03*cut,()=>fx('step'))
      rig.spine.rotation.x+=flash*1.18-.23*cut
      rig.spine.rotation.y+=sign*(.49*cut-.53*draw)
      left.arm.rotation.set(.27-.5*cut,0,-.21-.53*draw)
      left.elbow.rotation.x=.36+.6*draw
      right.arm.rotation.set(.26+1.66*draw+1.11*cut,sign*(-1.14*draw+.48*cut),.24+.39*draw,'YXZ')
      right.elbow.rotation.x=.36+.52*draw
      right.hand.rotation.x=.14*draw
      right.hand.updateWorldMatrix(true,false)
      for(let i=0;i<samples.length;i++){
        tip.set(0,-.19-i*.12,0).applyMatrix4(right.hand.matrixWorld)
        if(active&&!contact&&sweep(samples[i],tip,.096)){
          contact=true;damage(second?17:12,second?4.6:1.7)
        }
        samples[i].copy(tip)
      }
      if(slashing&&second&&u>=1.76){mode='back';t=0}
      return slashing?'Kılıç  ·  Q':mode==='rest'?'Şimdi vur  ·  %50 ek hasar':''
    }
  }
}
