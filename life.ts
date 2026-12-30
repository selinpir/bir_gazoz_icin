import * as T from 'three'
import {loadRig,type Floor} from './rig'

const {sin,cos,PI}=Math
// Background visitors stay outside the duel and use the same rig as the market customer.
const spots=[
  [34,78,2.8],[11.5,61,PI/2],[31.9,12.2,PI/2-.38],[6.5,-4.2,-.8],
  [-5.4,-6,2.5],[3.65,-34,-1.2],[4.8,-52,PI]
]
export async function visitors(i:number,grain:T.Texture){
  const actors=await Promise.all(Array.from({length:i===6?2:1},()=>loadRig('student',grain)))
  return (scene:T.Group,floor:Floor)=>{
    const [x,z,yaw]=spots[i]
    const updates=actors.map((actor,j)=>{
      const {root,head,legs,hips}=actor
      const dye=new T.Color(j?0xcb8540:[0x42688b,0x406655,0x526998,0xe4be82,0xa65529,0x826947,0x387b73][i])
      root.traverse(mesh=>{
        if(!(mesh instanceof T.SkinnedMesh))return
        mesh.castShadow=true
        const c=mesh.geometry.attributes.color
        for(let k=0;k<c.count;k++){
          if(Math.abs(c.getX(k)-.238)<.03&&c.getY(k)<.04&&Math.abs(c.getZ(k)-.067)<.012)
            c.setXYZ(k,dye.r,dye.g,dye.b)
        }
      })
      const y=i===2?0:floor(x,z+j*1.48)
      root.position.set(x,y,z+j*1.48)
      root.rotation.y=yaw+PI*j
      scene.add(root)
      const ground=()=>y
      return (dt:number,t:number)=>{
        actor.pose(dt,root,ground,0,0,0,0,()=>{})
        head.rotation.y+=.25*sin(.84*t+j*3)
        if(i===2){
          hips.position.y=.61
          for(const leg of legs){
            leg.thigh.rotation.x=1.53
            leg.knee.rotation.x=-1.53
            leg.elbow.rotation.x=.85
          }
        }else if(i===6){
          const gesture=Math.max(0,sin(1.1*t+j*PI))
          legs[j].elbow.rotation.x+=gesture*(1.23+.22*cos(6*t))
          head.rotation.x+=.07*sin(5*t)*(1-gesture)
        }else actor.idle(dt,true)
      }
    })
    const tail=i===2||i===3||i===6?cat(scene,floor,x-1.4,z+.8):null
    // A single mesh for the flock.
    const birds=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(5*18),3)
    birds.setAttribute('position',points)
    const flock=new T.Mesh(birds,new T.MeshBasicMaterial({color:0x433e44,side:T.DoubleSide}))
    flock.position.set(x,0,z)
    flock.frustumCulled=false
    scene.add(flock)
    return (dt:number,t:number)=>{
      for(const update of updates)update(dt,t)
      if(tail)tail.rotation.y=sin(t*1.3)*.54
      for(let j=0;j<5;j++){
        const a=t*.14+j*.079,r=29+3*sin(j*4),u=r*sin(a),v=r*cos(a)
        const h=actors[0].root.position.y+12+sin(t*.63+j),wing=.28*sin(t*9+j*2)
        for(let k=0;k<2;k++){
          const n=6*j+3*k,d=k?.42:-.42
          points.setXYZ(n,u,h,v)
          points.setXYZ(n+1,u-.23*cos(a),h,v+.23*sin(a))
          points.setXYZ(n+2,u+d*sin(a),h+wing,v+d*cos(a))
        }
      }
      points.needsUpdate=true
    }
  }
}

function cat(scene:T.Group,floor:Floor,x:number,z:number){
  const group=new T.Group(),fur=new T.MeshStandardMaterial({color:0xb56531})
  const white=new T.MeshStandardMaterial({color:0xffedca}),dark=new T.MeshStandardMaterial({color:0x322823})
  const ball=new T.SphereGeometry(1,10,8),ear=new T.ConeGeometry(.051,.11,5)
  function part(x:number,y:number,z:number,w:number,h:number,d:number,material=fur,shape:T.BufferGeometry=ball){
    const m=new T.Mesh(shape,material)
    m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;group.add(m)
    return m
  }
  part(0,.15,0,.13,.15,.17)
  part(0,.25,.076,.105,.19,.105)
  part(0,.24,.132,.082,.14,.06,white)
  part(0,.436,.1,.128,.11,.11)
  for(const s of [-1,1]){
    part(.082*s,.535,.098,1,1,1,fur,ear).rotation.z=-s*.18
    part(.047*s,.442,.2,.013,.015,.009,dark)
    part(.048*s,.12,.146,.034,.115,.035)
    part(.048*s,.032,.164,.038,.031,.053,white)
  }
  part(0,.406,.199,.049,.032,.025,white)
  part(0,.419,.222,.014,.009,.008,dark)
  const path=new T.CatmullRomCurve3([[0,0,0],[.16,-.03,-.11],[.36,-.03,-.03],[.43,0,.06]].map(p=>new T.Vector3(...p)))
  const tail=part(0,.066,-.132,1,1,1,fur,new T.TubeGeometry(path,12,.03,6))
  group.rotation.y=-.72
  group.position.set(x,floor(x,z),z)
  scene.add(group)
  return tail
}
