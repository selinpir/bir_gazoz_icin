import * as T from 'three'

// Metres, from the foot of the lattice tower to the tip of the comb.
// The curved plates and steel sections share a single indexed mesh.
export function monument(scene:T.Group,night:T.Scene){
  const vertices:number[]=[],colors:number[]=[],indices:number[]=[]
  const V=T.Vector3,iron=0x514c48,steel=0xaaa096,brass=0xc89a57,copper=0x9b5334
  function strip(rows:T.Vector3[][],color:number){
    const c=new T.Color(color),n=rows[0].length
    rows.forEach((row,i)=>row.forEach((p,j)=>{
      const k=vertices.length/3
      vertices.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b)
      if(i&&j)indices.push(k-n-1,k-n,k,k-n-1,k,k-1)
    }))
  }
  function bar(a:T.Vector3,b:T.Vector3,r:number,color=iron,end=r){
    const dir=b.clone().sub(a).normalize()
    const u=new V().crossVectors(dir,Math.abs(dir.y)>.9?new V(1,0,0):new V(0,1,0)).normalize()
    const v=new V().crossVectors(dir,u)
    strip([a,b].map((p,i)=>Array.from({length:7},(_,j)=>{
      const t=j*Math.PI/3,R=i?end:r
      return p.clone().addScaledVector(u,R*Math.cos(t)).addScaledVector(v,R*Math.sin(t))
    })),color)
  }
  function plume(points:number[][],width:number,color:number){
    const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new V(x,y,z)))
    strip(curve.getPoints(18).map((p,i)=>{
      const t=i/18,d=curve.getTangent(t),w=width*(.035+Math.sin(Math.PI*t)**.68)
      return [-1,0,1].map(k=>new V(p.x-d.y*w*k,p.y+d.x*w*k,p.z+(k?0:w*.44)*Math.sign(p.z)))
    }),color)
  }
  const corner=(j:number,h:number)=>new V(j%4<2?1:-1,h,j%4===1||j%4===2?1:-1)
  for(let j=0;j<4;j++){
    bar(corner(j,0),corner(j,10.6),.14)
    for(let i=0;i<4;i++){
      const h=i*2.65
      bar(corner(j,h),corner(j+1,h),.08)
      bar(corner(j,h),corner(j+1,h+2.65),.055)
      bar(corner(j+1,h),corner(j,h+2.65),.055)
    }
    const edge=(k:number)=>corner(k,10.6).multiply(new V(2.05,1,1.68))
    bar(corner(j,8.8),edge(j),.11)
    bar(edge(j),edge(j+1),.18,steel)
  }
  for(let i=-5;i<=5;i++)bar(new V(-2,10.62,i*.31),new V(2,10.62,i*.31),.18)
  for(const s of [-1,1]){
    const ankle=new V(.5*s,10.92,s*.82),knee=new V(.34+.52*s,12.7,s*.85)
    bar(ankle,knee,.25,brass,.31);bar(knee,new V(.28*s,15,s*.88),.32,steel,.59)
    for(let i=-1;i<=1;i++)bar(ankle,new V(-1.6+.38*s,10.84,s*.82+i*.63),.125,brass,.035)
    bar(ankle,new V(1.33,10.85,s*.82),.13,brass,.04)
    bar(knee,new V(knee.x+.72,12.24,knee.z),.16,steel,.01)
  }
  // Horizontal hoops define the breast, long neck and skull.
  const profile=[
    [13.55,.12,.45,.47],[14.1,.19,1.43,1.14],[15,.1,2.13,1.63],
    [16.2,0,2.6,1.88],[17.3,-.12,2.86,1.78],[18.1,-.5,2.33,1.63],
    [19,-1.18,1.53,1.29],[20,-1.53,1.13,1.04],[21,-1.78,.99,.91],
    [22,-2,.83,.8],[23,-2.14,.73,.68],[24,-2.25,.79,.7],
    [24.85,-2.38,.87,.71],[25.51,-2.4,.67,.55],[25.75,-2.4,.25,.26]]
  const hoop=(i:number,t:number,r=1)=>{
    const [y,x,w,d]=profile[i]
    return new V(x+w*Math.cos(t)*r,y,d*Math.sin(t)*r)
  }
  const step=Math.PI/20
  for(let j=0;j<40;j++){
    const t=j*step
    strip(profile.map((_,i)=>[hoop(i,t),hoop(i,t+step*.46,1.024),hoop(i,t+step*.93)]),j%3?steel:brass)
    for(let i=1;i<profile.length;i++)bar(hoop(i,t,1.03),hoop(i,t+step,1.03),.028,iron)
  }
  for(const s of [-1,1]){
    for(let j=0;j<11;j++){
      const t=j/10,z=s*(1.23+.58*Math.sin(t*2.6))
      plume([[-1.9+t,18.42,z*.83],[-1.2+t*2,17.3,z*1.14],[1.05+t*2,15.1+t*2,z*.81]],.36,j%2?steel:brass)
      plume([[-2.83+1.36*t,23.7,s*.49],[-2.8+1.83*t,21,s*.98],[-3+3.34*t,18.2+t*.74,s*1.32]],.18,j%3?brass:steel)
    }
    for(let j=0;j<13;j++){
      const t=j/12,z=s*(.15+t*1.16)
      plume([[1.24,16.1,z*.64],[2.56,19.9-t*2,z],[4.32+t*.8,21.35-t*3.3,z*1.28],[6.05-t*.6,19.3-t*3.6,z],[6.45-t*1.65,16.7-t*3.8,z*.8]],.23,j%3?steel:iron)
    }
    plume([[-2.95,24.56,s*.35],[-3.12,23.79,s*.58],[-2.88,22.92,s*.5]],.35,copper)
    bar(new V(-2.72,24.93,s*.59),new V(-2.72,24.93,s*.73),.16,brass)
    bar(new V(-2.72,24.93,s*.73),new V(-2.72,24.93,s*.77),.092,iron)
  }
  bar(new V(-2.99,24.66,0),new V(-4.04,24.4,0),.36,brass,.014)
  bar(new V(-2.93,24.29,0),new V(-3.94,24.36,0),.23,copper,.016)
  for(let i=0;i<7;i++){
    const x=-3.1+i*.22
    bar(new V(x,25.24,.01),new V(x+.25,27-.084*(i-3)**2,0),.255,copper,.02)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const statue=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,metalness:.68,roughness:.4,side:T.DoubleSide,flatShading:true}))
  statue.position.set(19,-4.2,-28);scene.add(statue)
  const head=new T.Object3D()
  head.position.set(-2.4,24.9,0);statue.add(head)
  for(const [x,y,z,col,power] of [[17,8,-24,0xffb353,440],[13,19,-24,0xffcc8a,64],[24,15,-31,0x99beff,420]]){
    const light=new T.PointLight(col,power,22)
    light.position.set(x,y,z);night.add(light)
  }
  return head
}
