import {story} from './story'
import * as T from 'three'
import type {Rig,Floor} from './rig'
import {fx} from './foley'

export const merchant={
  name:'Pazarlık Ustası',hp:216,power:12,speed:2.55,alert:5,reach:1.1,retreat:.44,
  ...story.merchant
}
type Mode='study'|'parry'|'fake'|'withdraw'|'reply'|'jab'|'recover'
const {sin,cos,atan2,hypot,PI}=Math
const {smoothstep,damp}=T.MathUtils

export function merchantMoves(rig:Rig,floor:Floor,move:(x:number,z:number)=>boolean,stalls:number[][]){
  const body=rig.root,b=body.position,tip=new T.Vector3(),last=new T.Vector3()
  let mode:Mode='study',t=0,turn=0,side=1,guard=0,hit=false,stagger=0
  let coverX=0,coverZ=0,cover=false
  function enter(m:Mode){
    mode=m;t=0;hit=false
    if(m==='study'){turn++;side=-side}
    if(m==='withdraw')fx('dash')
  }
  // Pick a reachable corner on the near side of a stall. The counter must
  // still have a clear line to the player, even when the hand is above it.
  function clear(x:number,z:number,X:number,Z:number){
    const steps=Math.ceil(hypot(X-x,Z-z)/.2)
    for(let i=1;i<steps;i++)if(floor(x+(X-x)*i/steps,z+(Z-z)*i/steps)>.3)return false
    return true
  }
  function findCover(p:T.Vector3){
    let best=4.8
    cover=false
    for(const [x,z,w,d] of stalls)for(const s of [-1,1])for(const j of [-1,1]){
      const X=x+s*(w/2+.43),Z=z+j*(d/2+.43),dist=hypot(X-b.x,Z-b.z)
      if(dist<.5||dist>=best||hypot(X-p.x,Z-p.z)<1.4||!clear(b.x,b.z,X,Z))continue
      cover=true;coverX=X;coverZ=Z;best=dist
    }
  }
  return {
    get open(){return mode==='recover'},
    blocks(p:T.Vector3){
      if(mode!=='parry'||guard<.54)return false
      const x=p.x-b.x,z=p.z-b.z
      if(-sin(body.rotation.y)*x-cos(body.rotation.y)*z<hypot(x,z)*.48)return false
      fx('hit');enter('reply')
      return true
    },
    update(dt:number,p:T.Vector3,flash:number,intro:number,incoming:boolean,
      sweep:(a:T.Vector3,b:T.Vector3,r:number)=>boolean,damage:(amount:number,push:number)=>void){
      t+=dt
      const dx=p.x-b.x,dz=p.z-b.z,d=hypot(dx,dz)||.001
      const diff=atan2(-dx,-dz)-body.rotation.y
      if(mode!=='reply'&&mode!=='jab'||t<.12)body.rotation.y+=T.MathUtils.clamp(atan2(sin(diff),cos(diff)),-5*dt,5*dt)
      const nx=dx/d,nz=dz/d
      function walk(f:number,l=0){
        const forward=Math.min(f*dt,Math.max(0,d-.74))
        if(!move(nx*forward+nz*l*dt,nz*forward-nx*l*dt)){
          if(!move(nz*side*dt*2.2,-nx*side*dt*2.2))side=-side
        }
      }
      if(flash>stagger&&mode!=='recover')enter('recover')
      stagger=flash
      if(mode==='study'&&intro<.67){
        if(d>1.12)walk(merchant.speed,d<2.4?side*.6:0)
        if(d<1.55&&incoming&&turn%2===0)enter('parry')
        else if(d<=1.13&&t>.27){
          if(turn%3===0)enter('fake')
          else if(turn%3===1)enter('jab')
          else enter('parry')
        }
      }else if(mode==='fake'&&t>.33){
        findCover(p);enter('withdraw')
      }else if(mode==='parry'&&t>.68){
        if(d<1.3)enter('jab')
        else enter('study')
      }else if(mode==='withdraw'){
        if(cover){
          const x=coverX-b.x,z=coverZ-b.z,r=hypot(x,z)
          if(r>.15&&!move(x/r*dt*4.6,z/r*dt*4.6))cover=false
        }else walk(-2.35,side*1.6)
        if(t>merchant.retreat&&(incoming||d<1.8||t>.82)){
          if(d<2.65&&clear(b.x,b.z,p.x,p.z))enter('reply')
          else enter('study')
        }
      }else if(mode==='recover'&&t>.72)enter('study')

      const counter=mode==='reply',attack=counter||mode==='jab',fake=mode==='fake'
      const wind=counter?.34:.19,u=(t-wind)/.145
      const draw=fake?sin(PI*t/.34):attack?smoothstep(t,0,wind)*(1-smoothstep(u,0,.5)):0
      const force=attack?smoothstep(u,-.2,.55)*(1-smoothstep(u,.78,1.94)):0
      if(attack&&u>-.97&&u<.55){
        const a=body.rotation.y,step=Math.min(dt*(counter?7.5:2),Math.max(0,d-.75))
        move(-sin(a)*step,-cos(a)*step)
      }
      guard=damp(guard,mode==='parry'?1:0,17,dt)
      const duck=mode==='withdraw'?sin(PI*Math.min(1,t/.52)):0
      rig.pose(dt,body,floor,0,0,duck,.064*draw+.09*duck+.04*guard,()=>fx('step'))
      const hand=counter?1:-1
      rig.spine.rotation.x+=flash*1.6+.23*duck-.29*force-.08*guard
      rig.spine.rotation.y+=hand*(.64*force-.51*draw)+.18*side*duck
      rig.head.rotation.y-=rig.spine.rotation.y*.5
      for(const l of rig.legs){
        const punch=l.side===hand?force:0
        l.arm.rotation.set(.4+.47*guard+1.46*punch+.39*draw*(1-punch),l.side*(.28+.44*guard-.11*punch),l.side*(.19+.24*duck),'YXZ')
        l.elbow.rotation.x=1.36+.54*guard+.63*draw-1.22*punch
      }
      if(attack){
        rig.legs[counter?1:0].hand.localToWorld(tip.set(0,-.074,0))
        if(u>=0&&u<1){
          if(t-wind<dt)fx('swing')
          if(!hit&&clear(b.x,b.z,p.x,p.z)&&sweep(last,tip,.13)){
            hit=true;damage(counter?19:12,counter?7:3)
          }
        }
        last.copy(tip)
        if(u>=1.94)enter(counter?'recover':'study')
      }
      return mode==='parry'?'Gard aldı':mode==='recover'?'Şimdi vur  ·  %50 ek hasar':''
    }
  }
}
