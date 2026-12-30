import {story} from './story'
import * as T from 'three'
import type {Floor,Rig} from './rig'
import {fx} from './foley'

export const boxer={
  name:'Meydanın Kabadayısı',hp:204,power:10,speed:3.1,alert:5,reach:1.19,retreat:.55,
  ...story.boxer
}

type State='circle'|'guard'|'slip'|'oneTwo'|'counter'|'kick'|'rest'
const {sin,cos,hypot,atan2}=Math
const {smoothstep,damp,clamp}=T.MathUtils
export function boxerMoves(rig:Rig,floor:Floor,move:(x:number,z:number)=>boolean,student=false){
  const model=rig.root,b=model.position
  const prev=new T.Vector3(),tip=new T.Vector3()
  let state:State='circle',time=0,turn=0,side=1,brace=0,connected=false,second=false
  let tired=false,breath=0,lean=0
  function enter(next:State){
    state=next;time=0;connected=second=false
    if(next==='slip'){side=-side;fx('dash')}
    if(next==='rest')tired=true
  }
  return {
    get open(){return state==='rest'},
    get tired(){return tired},
    blocks(p:T.Vector3){
      if(state!=='guard'||brace<.65)return false
      const x=p.x-b.x,z=p.z-b.z
      if(-x*sin(model.rotation.y)-z*cos(model.rotation.y)<.54*hypot(x,z))return false
      fx('hit');enter('counter')
      return true
    },
    update(dt:number,p:T.Vector3,ratio:number,flash:number,intro:number,
      sweep:(a:T.Vector3,b:T.Vector3,r:number)=>boolean,damage:(amount:number,push:number)=>void){
      const dx=p.x-b.x,dz=p.z-b.z,d=hypot(dx,dz)||.001
      const rush=ratio<.4,rate=student?(rush?1.15:.83):rush?1.2:1
      tired=false
      time+=dt*rate
      breath+=dt*9
      if(state==='circle'||state==='guard'||state==='slip'||time<.15){
        const a=atan2(-dx,-dz)-model.rotation.y
        model.rotation.y+=clamp(atan2(sin(a),cos(a)),-dt*6,dt*6)
      }
      function step(forward:number,lateral=0){
        const a=model.rotation.y,f=Math.min(forward*dt*rate,Math.max(0,d-.72))
        const x=-sin(a)*f+cos(a)*lateral*dt,z=-cos(a)*f-sin(a)*lateral*dt
        if(hypot(dx-x,dz-z)<=.69||move(x,z))return
        // Follow the edge of a bench or planter instead of pushing into it.
        const slide=side*dt*2.2
        if(!move(cos(a)*slide,-sin(a)*slide))side*=-1
      }
      if(state==='circle'&&intro<.63){
        if(d>1.14)step(Math.min(boxer.speed,(d-.94)*6),d<2.4?side*.8:0)
        else if(time>(rush?.22:.41)){
          turn++
          enter(student?(turn%2?'oneTwo':'guard'):turn%3===2?'guard':d>1.05||turn%3===0?'kick':'oneTwo')
        }
      }else if(state==='guard'){
        if(time>.81)enter('slip')
      }else if(state==='slip'){
        step(d<1?-.96:.25,side*4*sin(Math.PI*time/.38))
        if(time>=.38)enter(d<1.54?'kick':'circle')
      }else if(state==='rest'&&time>(student?1.76:1.22))enter('circle')

      const kick=state==='kick',pair=state==='oneTwo',counter=state==='counter'
      if(pair&&!second&&time>=.48){second=true;connected=false}
      const local=time-(second?.48:0),wind=kick?.48:counter?.235:second?.16:.24
      const active=kick?.2:.135
      const u=(local-wind)/active
      const attacking=kick||pair||counter
      const drive=attacking?smoothstep(u,-.22,.55)*(1-smoothstep(u,.85,1.68)):0
      const draw=attacking?smoothstep(local,0,wind)*(1-smoothstep(u,0,.6)):0
      if(attacking&&u>=0&&u<1){
        if(local-wind<dt*rate)fx('swing')
        if(d>(kick?1.04:.82))step(kick?1.8:2.48)
      }
      brace=damp(brace,state==='guard'?1:0,16,dt)
      lean=damp(lean,state==='rest'?1:0,12,dt)
      const slip=state==='slip'?sin(Math.PI*time/.38):0
      rig.pose(dt,model,floor,0,0,0,.035+.015*sin(breath)+.084*slip+.072*lean,()=>fx('step'))
      const hand=counter||second?1:-1
      if(student){
        rig.spine.rotation.x-=.13+.042*sin(breath*.6)
        rig.head.rotation.x+=.084-.17*lean
      }
      rig.spine.rotation.z+=slip*side*.47-(kick?.23*drive:0)
      rig.spine.rotation.x+=flash*1.42-.11-.45*lean+(kick?.32:-.16)*drive
      rig.spine.rotation.y+=hand*(.57*drive-.34*draw)+.08*sin(breath)
      rig.head.rotation.y-=rig.spine.rotation.y*.54
      for(const l of rig.legs){
        const punch=!kick&&l.side===hand?drive:0
        l.arm.rotation.set(.64+.27*brace+1.17*punch-.4*lean,l.side*(.29+.21*brace-.15*punch),l.side*(.14+.17*slip),'YXZ')
        l.elbow.rotation.x=2.02-.9*lean-1.92*punch
      }
      const leg=rig.legs[1]
      if(kick){
        const lift=smoothstep(time,.07,.45)*(1-smoothstep(u,1,2))
        leg.thigh.rotation.x+=(1.84-leg.thigh.rotation.x)*lift
        leg.knee.rotation.x+=(-1.58+1.43*drive-leg.knee.rotation.x)*lift
        leg.foot.rotation.x+=(-.5-leg.foot.rotation.x)*lift
      }
      if(attacking){
        const bone=kick?leg.foot:rig.legs[hand===1?1:0].hand
        bone.localToWorld(tip.set(0,kick?-.055:-.08,kick?-.09:0))
        if(u>=0&&u<1&&!connected&&sweep(prev,tip,kick?.16:.117)){
          connected=true
          damage(kick?19:counter?14:second?12:8,kick?9:second||counter?4:1.3)
        }
        prev.copy(tip)
        if(kick&&u>=2)enter('rest')
        if((counter||second)&&u>=1.82)enter(counter||rush?'slip':'circle')
      }
      return state==='rest'?'Şimdi vur  ·  %50 ek hasar':state==='guard'?'Gard aldı':kick&&u<0?'Tekme  ·  Q':''
    }
  }
}
