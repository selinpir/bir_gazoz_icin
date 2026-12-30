import {story} from './story'
import * as T from 'three'
import type {Rig,Floor} from './rig'
import {fx} from './foley'

export const hermit={
  name:'Yayla Münzevisi',hp:210,power:14,alert:5,speed:2.15,reach:1.12,retreat:.46,
  ...story.hermit
}

const {sin,cos,PI,hypot,atan2}=Math
const {clamp,damp,smoothstep}=T.MathUtils
type Mode='watch'|'pivot'|'counter'|'reset'
export function hermitMoves(rig:Rig,floor:Floor,move:(x:number,z:number)=>boolean){
  const body=rig.root,b=body.position,tip=new T.Vector3(),last=new T.Vector3()
  let mode:Mode='watch',t=0,side=1,hit=false,cooldown=0,ready=0,stagger=0
  function enter(next:Mode){
    mode=next;t=0;hit=false
    if(next==='pivot'){cooldown=2.15;fx('dash')}
  }
  return {
    get open(){return mode==='reset'&&t<.67},
    update(dt:number,player:T.Group,flash:number,waiting:boolean,windup:boolean,
      sweep:(a:T.Vector3,b:T.Vector3,r:number)=>boolean,damage:(amount:number,push:number)=>void){
      const p=player.position,dx=p.x-b.x,dz=p.z-b.z,d=hypot(dx,dz)||.001
      const nx=dx/d,nz=dz/d
      t+=dt;cooldown=Math.max(0,cooldown-dt)
      if(flash>stagger&&mode!=='reset')enter('reset')
      stagger=flash
      const diff=atan2(-dx,-dz)-body.rotation.y
      if(mode!=='counter'||t<.18)body.rotation.y+=clamp(atan2(sin(diff),cos(diff)),-dt*6,dt*6)
      if(waiting)t=0
      else if(mode==='watch'){
        const facing=nx*sin(player.rotation.y)+nz*cos(player.rotation.y)
        if(windup&&facing>.42&&d<1.85&&!cooldown){
          side*=-1
          if(Math.abs(floor(b.x+side*nz,b.z-side*nx)-b.y)>.36)side*=-1
          enter('pivot')
        }else if(d>1.09){
          const step=Math.min(d-1.05,dt*hermit.speed)
          if(!move(nx*step,nz*step)&&!move(nz*side*step,-nx*side*step))side*=-1
          t=0
        }else if(t>1.5)enter('counter')
      }else if(mode==='pivot'&&t>.36)enter(d<1.83?'counter':'watch')
      else if(mode==='reset'&&t>.9)enter('watch')

      const slip=mode==='pivot'?sin(PI*t/.36):0
      if(slip){
        const step=dt*slip*5.4
        move(step*(side*nz-.18*nx),step*(-side*nx-.18*nz))
      }
      const striking=mode==='counter',u=(t-.29)/.15
      const draw=striking?smoothstep(t,0,.27)*(1-smoothstep(u,0,.58)):0
      const thrust=striking?smoothstep(u,-.19,.58)*(1-smoothstep(u,.84,2)):0
      if(striking&&u>-.88&&u<.6){
        const step=Math.min(dt*4.7,Math.max(0,d-.74))
        move(-sin(body.rotation.y)*step,-cos(body.rotation.y)*step)
      }
      ready=damp(ready,waiting||mode==='reset'?0:1,10,dt)
      rig.pose(dt,body,floor,0,0,slip,.05*ready+.106*slip,()=>fx('step'))
      rig.spine.rotation.z+=side*.43*slip
      rig.spine.rotation.y+=side*(.57*thrust-.45*draw+.21*slip)
      rig.spine.rotation.x+=1.5*flash-.26*thrust-.15*slip
      rig.head.rotation.y-=rig.spine.rotation.y*.55
      for(const l of rig.legs){
        const punch=l.side===side?thrust:0
        l.arm.rotation.set(.14+.49*ready+1.24*punch,l.side*(.32*ready-.15*punch),l.side*(.13+.31*slip),'YXZ')
        l.elbow.rotation.x=.24+1.34*ready-1.46*punch+.36*draw
      }
      if(striking){
        rig.legs[side>0?1:0].hand.localToWorld(tip.set(0,-.073,0))
        if(u>=0&&u<1){
          if(t-.29<dt)fx('swing')
          if(!hit&&sweep(last,tip,.128)){
            hit=true;damage(16,4.6)
          }
        }
        last.copy(tip)
        if(u>=2)enter('reset')
      }
    }
  }
}
