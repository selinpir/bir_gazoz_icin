import * as T from 'three'
import type {Rig} from './rig'

const {smoothstep}=T.MathUtils
function block(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number){
  const obj=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}))
  obj.position.set(x,y,z);parent.add(obj)
  return obj
}
function laptop(parent:T.Object3D){
  const base=new T.Group()
  parent.add(base)
  block(base,0,0,0,.45,.021,.3,0x384455)
  for(let j=0;j<5;j++)block(base,0,.012,.105-j*.034,.39,.004,.023,0x8e9494)
  const lid=new T.Group()
  base.add(lid);lid.position.set(0,.012,-.145)
  block(lid,0,.143,0,.45,.286,.017,0x293846)
  block(lid,0,.145,.01,.428,.258,.004,0xdbede4).material.emissive.set(0xbad7dc)
  for(let j=0;j<12;j++)block(lid,-.035,.25-j*.017,.014,j%4?.29:.21,.006,.002,0x485172)
  lid.rotation.x=-.23
  return {base,lid}
}

export function study(rig:Rig,scene:T.Group,camera:T.PerspectiveCamera){
  const desk=new T.Group()
  scene.add(desk);desk.position.set(0,.044,-48);desk.rotation.y=Math.PI
  desk.attach(rig.root)
  rig.root.position.set(0,0,0);rig.root.rotation.set(0,0,0)
  rig.hips.position.y=.57
  rig.spine.rotation.x=-.17
  for(const l of rig.legs){
    l.thigh.rotation.x=1.54;l.knee.rotation.x=-1.52
    l.arm.rotation.x=.43;l.arm.rotation.z=.09*l.side
  }
  block(desk,0,.75,-.53,1.62,.08,.68,0x80502e)
  block(desk,0,.45,0,1.62,.08,.32,0x855638)
  for(const x of [-.64,.64])for(const z of [0,-.53])block(desk,x,.36,z,.06,.76,.08,0x323a37)
  laptop(desk).base.position.set(0,.81,-.48)
  for(let j=0;j<6;j++)block(desk,.52,.79+j*.013,-.5,.28,.012,.32,0xf6e8c7).rotation.y=.14*Math.sin(j)
  const glow=new T.PointLight(0xffe4bf,1.7,2)
  glow.position.set(0,1.14,-.53);desk.add(glow)
  camera.position.set(1.48,1.54,-46.26);camera.lookAt(0,1.05,-47.7)
  const hud=document.querySelector<HTMLElement>('#fight')!
  hud.classList.add('finale');hud.hidden=false
}

export function entrance(rig:Rig,model:T.Group,kind:string,scene:T.Group){
  let elapsed=0
  const props=new T.Group()
  props.position.copy(model.position);props.rotation.copy(model.rotation)
  scene.add(props)
  const pc=kind==='campus'?laptop(props):null
  if(pc)pc.base.position.set(0,1.07,-.39)
  const tea=new T.Group()
  if(kind==='hill'){
    props.add(tea)
    block(props,-.59,.76,-.35,.37,.04,.36,0x7b4b28)
    block(props,-.59,.37,-.35,.075,.76,.075,0x594334)
    tea.add(new T.Mesh(new T.LatheGeometry([[0,0],[.049,0],[.034,.075],[.052,.146],[0,.146]].map(([x,y])=>new T.Vector2(x,y)),14),new T.MeshStandardMaterial({color:0x9b3112,roughness:.2})))
    const saucer=new T.Mesh(new T.CylinderGeometry(.096,.075,.013),new T.MeshStandardMaterial({color:0xfff3d6}))
    tea.add(saucer)
    tea.position.set(-.59,.79,-.35)
  }
  const look=new T.Vector3(),eye=new T.Vector3()
  const shade=scene.getObjectByName('awning')
  return {
    animate(dt:number){
      elapsed+=dt
      const t=elapsed/2.55,inward=smoothstep(t,0,.32),out=smoothstep(t,.65,1),gesture=inward*(1-out)
      const [left,right]=rig.legs
      if(kind==='king'){
        rig.hips.position.y-=2.85*(1-smoothstep(t,0,.64))
        for(const l of rig.legs)l.arm.rotation.z+=l.side*gesture
      }else if(kind==='vet'){
        right.arm.rotation.x+=1.29*gesture;right.elbow.rotation.x+=.46*gesture
        rig.spine.rotation.x-=.52*gesture;rig.head.rotation.x-=.3*gesture
        left.arm.rotation.z-=.61*gesture
      }else if(kind==='square'){
        right.arm.rotation.y=.79*gesture;right.arm.rotation.x+=.34*gesture
        right.elbow.rotation.x+=(1.23+1.03*smoothstep(t,.32,.66))*gesture
        rig.head.rotation.x-=.26*gesture
      }else if(kind==='bazaar'){
        if(shade)shade.scale.z=1-.93*smoothstep(t,.12,.74)
        left.arm.rotation.z-=2.43*gesture;left.elbow.rotation.x+=.56*gesture
      }else if(kind==='hill'){
        const set=smoothstep(t,.14,.66)
        tea.position.set(-.27-.32*set,1.23-.44*set,-.37)
        left.arm.rotation.z-=.61*gesture;left.elbow.rotation.x+=(1.94-1.26*set)*(1-out)
        rig.spine.rotation.z+=.21*gesture
      }else if(kind==='ruins'){
        const reveal=smoothstep(t,0,.78)
        rig.hips.position.y-=.32*(1-reveal)
        model.traverse(m=>{if(m instanceof T.SkinnedMesh)m.material.opacity=.67*reveal})
      }else if(pc){
        pc.lid.rotation.x=-.23+1.78*smoothstep(t,.06,.43)
        pc.base.position.y=1.07-.36*out
        pc.base.visible=t<.91
        left.arm.rotation.x+=.5*(1-out);left.elbow.rotation.x+=1.07*(1-out)
        right.arm.rotation.x+=.74*(1-out)+.63*gesture
        right.arm.rotation.y=.81*gesture
        right.elbow.rotation.x+=1.05*(1-out)+1.19*gesture
        rig.head.rotation.x-=.25*(1-out)
      }
    },
    frame(camera:T.PerspectiveCamera){
      const t=elapsed/2.55
      if(!elapsed||t>=1)return
      const weight=smoothstep(t,0,.17)*(1-smoothstep(t,.73,1))
      const height=kind==='king'?1.8:1.2
      look.set(0,height,0);eye.set(.78,height+.3,-(kind==='king'?5:2.72)/Math.min(1,camera.aspect))
      props.localToWorld(look);props.localToWorld(eye)
      if(kind==='bazaar'){
        eye.set(-2.9,1.52,2.6);look.set(1.8,1.38,-.03)
      }
      const normal=camera.quaternion.clone()
      camera.position.lerp(eye,weight)
      camera.lookAt(look)
      camera.quaternion.slerp(normal,1-weight)
    },
    end(){
      if(pc)pc.base.visible=false
      if(shade)shade.scale.z=.07
      if(kind==='ruins')model.traverse(m=>{if(m instanceof T.SkinnedMesh)m.material.opacity=.67})
      elapsed=0;props.visible=false
    }
  }
}
