import {masonry} from './masonry'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// OSM ways 52287248, 847804943, 847804947. Local +Z follows Frontinus Street SE.
// Compress inter-site distances independently of the walkable architecture.
export function create(grain:T.Texture,_time:{value:number}){
  const scene=new T.Group()
  const {sin,cos,PI,hypot,abs}=Math
  const smooth=T.MathUtils.smoothstep
  let seed=53
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  const street=-44,gate=-50,centre=61
  const rows=36,step=.25,depth=.61,inner=7,outer=inner+rows*depth
  function terrain(x:number,z:number){
    const r=hypot(x,z-centre)
    const undulation=sin(x*.17+z*.08)*.54+cos(z*.19)*.28+sin(x*.56-z*.34)*.08
    const shoulder=smooth(x,6,10)*(1-smooth(r,outer,outer+17))*T.MathUtils.clamp((r-inner)/(outer-inner),0,1)*8.5
    const base=undulation*smooth(abs(x-street),5,17)*smooth(r,27,44)
    const distance=hypot(x+15,z-18)
    const hills=smooth(distance,122,266)*(51+18*sin(.024*x+.018*z)+11*cos(.051*z)+5*sin(.085*x-.03*z))
    return base+shoulder+hills-.12
  }
  const {stone,batch,block,seat,drum,shrub,marble,ochre,buff,walls,obstacle,column}=masonry(scene,grain,random)
  const landMat=stone.clone()
  landMat.vertexColors=true
  landMat.onBeforeCompile=stone.onBeforeCompile
  function patch(size:number,n:number,distant=false){
    const g=new T.PlaneGeometry(size,size,n,n).rotateX(-PI/2)
    const points=g.getAttribute('position'),colors:number[]=[]
    for(let i=0;i<points.count;i++){
      const x=points.getX(i)-15,z=points.getZ(i)+23
      points.setXYZ(i,x,terrain(x,z)-(distant?1.1:0),z)
      const c=new T.Color(distant?0x828776:0xa6a05c)
      const dust=.42+.2*sin(x*.42)+.14*cos(z*.4)+random()*.22
      c.lerp(new T.Color(distant?0xb5ada0:0xdec18b),dust)
      if(!distant)c.lerp(new T.Color(0xc7ad87),1-smooth(hypot(x,z-centre),22,35))
      colors.push(...c.toArray())
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,landMat)
    mesh.receiveShadow=true
    scene.add(mesh)
  }
  patch(246,196);patch(930,142,true)

  // Cavea with radial stair aisles and a horizontal passage.
  for(let i=0;i<rows;i++){
    const r=inner+(i+.5)*depth
    const arc=2*Math.acos(6/r)
    const n=9*Math.ceil(r*arc/12)
    for(let j=0;j<n;j++){
      const a=arc*((j+.5)/n-.5)
      const aisle=j%(n/9)===0
      const y=(i+1)*step-(aisle?.08:0)
      const h=y+.22
      const x=r*cos(a),z=centre+r*sin(a)
      seat(x,y-h/2,z,depth+.018,h,arc*r/n*.997,i===18?ochre:buff,-a)
      if(!aisle&&i!==18)seat(x,y-.044,z,depth+.076,.091,arc*r/n*.99,marble,-a)
    }
  }
  // Surviving stage frontage, alternating recesses and pairs of columns.
  block(-6,.61,centre,6,1.51,32,buff)
  obstacle(-6,centre,6,32,1.365)
  for(let j=-12;j<=12;j++){
    const z=centre+j*1.24
    block(-2.96,.6,z,.25,1.21,1.2,ochre)
    block(-2.91,1.3,z,.44,.16,1.23,marble)
    const courses=abs(j)%5===0?3:8+Math.floor(random()*4)
    for(let k=0;k<courses;k++)block(-8.5,1.65+k*.57,z,1.45,.56,1.235,ochre)
    obstacle(-8.5,z,1.45,1.24,1.36+courses*.57)
  }
  for(let j=-4;j<=4;j++){
    const z=centre+j*3.37,x=-5.9+.51*cos(j*PI)
    const intact=abs(j)<4
    for(const s of [-1,1])column(x,1.36,z+s*.89,intact?4.76:1.4+random()*2,.295,intact)
    if(!intact)continue
    block(x,6.98,z,1.31,.45,3.25,buff)
    block(x,7.29,z,1.54,.19,3.34,marble)
    for(let k=-4;k<=4;k++)block(x+.69,7.1,z+k*.35,.18,.19,.18,marble)
    if(j%2===0)for(const s of [-1,1])block(x,7.69,z+s*.74,1.15,.22,1.68,marble,PI/2,s*.37)
  }
  // A playable apron at stage height. The front and both ends have low risers.
  const apron=batch(new RoundedBoxGeometry(1,1,1,1,.016),320)
  for(let j=-12;j<=12;j++)for(let i=0;i<6;i++){
    const tint=[0xdbc4a1,0xd3b699,0xdcc2a3,0xe1caaa][(i*17+j*j)%4]
    apron(-2.5+i,.61,centre+j*1.22,.993,1.51,1.211,tint)
  }
  for(let k=0;k<7;k++){
    const h=1.365-(k+1)*.19
    for(const side of [-1,1])
      apron(0,h-.24,centre+side*(15.25+.21+k*.42),6,.48,.421,buff)
    apron(3.21+k*.42,h-.24,centre,.42,.48,30.5,marble)
  }
  // Worn blocks on the exposed ends of the seating banks.
  for(const side of [-1,1])for(let k=0;k<17;k++){
    for(let j=0;j<22;j++){
      const z=centre+side*(4.75+j*1.07)
      if(hypot(6,z-centre)<inner+1.22*(k+1))continue
      block(6.02,k*.49+.123,z,.16,.482,1.061,(k+j)%4?buff:ochre)
    }
  }
  // Broken walls and flagstones along the mapped Frontinus axis.
  for(let j=0;j<66;j++){
    const z=gate-8+j*1.03
    for(let k=-3;k<=3;k++)block(street+k*1.06,-.093,z,1.045,.18+random()*.027,1.01,buff,random()*.024)
    for(const side of [-1,1]){
      if(j<13||j%16<3)continue
      const x=street+side*6.7,n=1+Math.floor(random()*3)
      for(let k=0;k<n;k++)block(x,k*.46+.11,z,.88,.455,1.025,ochre)
      obstacle(x,z,.88,1.03,n*.46-.12)
      if(j%4===0)column(street+side*4.25,-.09,z,random()<.28?3.65:.28+random()*1.87,.32,false)
    }
  }
  // Three openings, segmented voussoirs, incomplete cylindrical flanks.
  for(const dx of [-5.4,-1.8,1.8,5.4]){
    for(let k=0;k<6;k++)block(street+dx,.23+k*.47,gate,.92,.462,1.75,buff)
    block(street+dx,2.79,gate,1.14,.18,1.96,marble)
    obstacle(street+dx,gate,.95,1.8,6)
  }
  for(const dx of [-3.6,0,3.6]){
    for(let k=0;k<15;k++){
      const a=PI*(k+.5)/15
      block(street+dx+1.58*cos(a),2.84+1.58*sin(a),gate,.53,.344,1.78,marble,0,a)
    }
    for(const side of [-1,1]){
      block(street+dx+side*1.68,3.93,gate,.24,1.54,1.6,buff)
      block(street+dx+side*1.36,4.38,gate,.46,.65,1.6,buff)
      block(street+dx+side*.95,4.57,gate,.39,.26,1.6,buff)
    }
    for(let j=-1;j<=1;j++)for(let k=0;k<3;k++)
      block(street+dx+j*1.2,4.9+.46*k,gate,1.19,.45,1.74,buff)
    block(street+dx,5.28,gate,3.6,.18,2,marble)
    block(street+dx,6.14,gate,3.48,.21,1.95,ochre)
  }
  for(const side of [-1,1]){
    const x=street+side*8.57
    for(let k=0;k<(side===1?5:10);k++)for(let j=0;j<20;j++){
      const a=(j+.5*(k%2))*PI/10
      block(x+2.7*cos(a),.255+k*.52,gate+2.7*sin(a),.78,.51,.94,ochre,-a)
    }
    obstacle(x,gate,5.6,5.6,side===1?2.6:5.2)
  }
  for(let i=0;i<320;i++){
    const x=random()*140-84,z=random()*172-64
    if(hypot(x,z-centre)<34||abs(x-street)<9||hypot(x-street,z-gate)<15)continue
    const y=terrain(x,z)
    if(i%3===0){
      block(x,y+.12,z,.5+random(),.33+random()*.33,.7,buff,random()*PI,.2)
    }else{
      const h=i%5===0?2+random()*3:.35+random()*.6
      shrub(x,y+h*.76,z,.56,h,.6,h>1?0x324932:0x777842)
      shrub(x+.58,y+.2,z,.72,.47,.56,0x919050)
    }
  }
  function floor(x:number,z:number){
    const r=hypot(x,z-centre)
    let y=terrain(x,z)
    if(x>=6&&r>=inner&&r<outer)y=step*(1+Math.floor((r-inner)/depth))
    if(x>=-3&&x<5.94){
      const edge=Math.max(x-3,abs(z-centre)-15.25)
      if(edge<0)y=1.365
      else if(edge<2.94&&(x<3||abs(z-centre)<15.25))y=1.365-.19*(1+Math.floor(edge/.42))
    }
    if(abs(x-street)<3.7&&z>=gate-8.5&&z<10)y=0
    for(const [left,right,near,far,top] of walls)
      if(x>=left&&x<=right&&z>=near&&z<=far)y=Math.max(y,top)
    return y
  }
  function cameraDistance(a:T.Vector3,b:T.Vector3){
    const distance=a.distanceTo(b)
    for(let t=.05;t<=1.001;t+=.04){
      const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
      if(floor(x,z)+.22>a.y+(b.y-a.y)*t)return Math.max(.6,t*distance-.26)
    }
    return distance
  }
  return {scene,floor,cameraDistance,x:-1,z:19,yaw:PI,pitch:.26,bounds:[-86,62,-72,106]}
}
