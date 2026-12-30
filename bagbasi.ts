import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// OSM 2737312631 (plateau), 3790578598 (cabins), 375709212 (station),
// 375709631 (gondola). North is -Z. Compress the walk between sites.
export function create(grain:T.Texture,_time:{value:number}){
  const scene=new T.Group()
  const {PI,abs,sin,cos,hypot}=Math
  const {smoothstep}=T.MathUtils
  let seed=772
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const cube=new T.BoxGeometry(),rock=new T.IcosahedronGeometry(1,1)
  const round=new RoundedBoxGeometry(1,1,1,1,.15),trunk=new T.CylinderGeometry(.34,.52,1,8)
  const pane=cube.clone(),windowPane=round.clone()
  const solid=new T.MeshStandardMaterial({roughness:.87})
  const glass=new T.MeshStandardMaterial({roughness:.24,metalness:.26})
  const batches=new Map<T.BufferGeometry,{m:T.Matrix4[],c:number[]}>()
  const obj=new T.Object3D()
  function add(x:number,y:number,z:number,w:number,h:number,d:number,col:number,g:T.BufferGeometry=cube,yaw=0,roll=0){
    let batch=batches.get(g)
    if(!batch)batches.set(g,batch={m:[],c:[]})
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,yaw,roll,'YXZ')
    obj.updateMatrix();batch.m.push(obj.matrix.clone());batch.c.push(col)
  }
  const obstacles:number[][]=[]
  function height(x:number,z:number){
    const edge=smoothstep(hypot(x,z),7,44)
    const slope=smoothstep(-z,22,99)
    return .035*sin(x*.8+z*.16)+edge*(1.6*sin(x*.12)+1.3*cos(z*.14)+.42*sin(x*.31+z*.23)+.08*z)
      -Math.max(0,-z-8)*.235-slope*(21+2*sin(x*.053))+smoothstep(abs(x),36,120)*(19+11*cos(z*.062+x*.04))
  }
  function floor(x:number,z:number){
    for(const [X,Z,w,d,h] of obstacles)if(abs(x-X)<w&&abs(z-Z)<d)return h
    return height(x,z)
  }
  function cameraDistance(a:T.Vector3,b:T.Vector3){
    const len=a.distanceTo(b)
    for(let t=.03;t<1;t+=.03){
      if(floor(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)+.22>a.y+(b.y-a.y)*t)return Math.max(.55,t*len-.21)
    }
    return len
  }
  const turf=new T.MeshStandardMaterial({roughness:1})
  turf.onBeforeCompile=s=>{
    s.uniforms.grain={value:grain}
    s.fragmentShader='uniform sampler2D grain;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz).xz;
      vec3 n=texture2D(grain,p*.0016).rgb;
      float grit=texture2D(grain,p*.11).r+texture2D(grain,p*.016).b;
      vec3 meadow=mix(vec3(.085,.158,.047),vec3(.365,.395,.124),n.r);
      float trail=min(abs(p.y+.72*p.x+3.+sin(p.x*.24)*1.7),abs(p.y-.22*p.x-4.));
      float dirt=1.-smoothstep(.46,1.48,trail+.44*n.b+.15*grit);
      diffuseColor.rgb=mix(meadow,vec3(.41,.31,.191),dirt)*(.61+.23*grit+.26*n.g);
    `)
  }
  const terrain=new T.PlaneGeometry(270,240,196,192).rotateX(-PI/2)
  const pos=terrain.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i)-58
    pos.setXYZ(i,x,height(x,z),z)
  }
  terrain.computeVertexNormals()
  const ground=new T.Mesh(terrain,turf);ground.receiveShadow=true;scene.add(ground)

  // Layered silhouettes behind the city basin.
  for(let layer=0;layer<2;layer++){
    const ridge=new T.PlaneGeometry(1,1,190,1),v=ridge.attributes.position
    for(let i=0;i<v.count;i++){
      const a=v.getX(i)*2*PI,r=layer?308:216
      const peak=20+layer*42+18*sin(a*7+layer*4)+9*cos(16*a)+rand()*9
      v.setXYZ(i,r*sin(a),v.getY(i)>0?peak:-88,-r*cos(a))
    }
    scene.add(new T.Mesh(ridge,new T.MeshBasicMaterial({color:layer?0x8094a5:0x597675,side:T.DoubleSide})))
  }
  add(0,-32,-195,280,4,140,0x9a9e86)
  for(let i=0;i<820;i++){
    const x=Math.floor(rand()*45-22)*4.9,z=-133-Math.floor(rand()*23)*5.1
    const h=3+rand()*10
    add(x,h*.5-30,z,3.3,h,3.9,i%3?0xd5d2be:0xc8ada0)
    add(x,h-30,z,3.46,.53,4,i%2?0xa36750:0x998977)
  }
  // Reuse the instanced Pamukkale shrub and rock profiles, with tiered pine crowns.
  const crown=new T.LatheGeometry([[0,0],[.49,.04],[.27,.32],[.42,.29],[.19,.59],[.31,.55],[0,1]]
    .map(([r,y])=>new T.Vector2(r,y)),10)
  for(let i=0;i<crown.attributes.position.count;i++){
    const v=crown.attributes.position
    if(v.getY(i)<.99&&Math.hypot(v.getX(i),v.getZ(i))>.28)v.setY(i,v.getY(i)-rand()*.087)
  }
  crown.computeVertexNormals()
  for(let i=0;i<1650;i++){
    const x=rand()*202-101,z=rand()*154-101
    if(abs(x)<15&&z<20||abs(x)<29&&z>-30&&z<27||z< -22&&abs(x+18+(z+22)*.29)<5)continue
    const y=height(x,z),h=5+rand()*11,w=h*(.31+rand()*.24)
    add(x,y+h*.21-.6,z,h*.041,h*.58,h*.041,0x65503b,trunk)
    add(x,y+.18*h,z,w,h*.81,w,[0x244c37,0x34573a,0x426339,0x294e3d][i%4],crown,rand()*6)
    if(abs(x)<35&&abs(z)<40)obstacles.push([x,z,.47,.47,y+h])
  }
  for(let i=0;i<470;i++){
    const x=rand()*90-45,z=rand()*68-39,r=.19+rand()*.73
    if(hypot(x,z)<10||abs(z+.72*x+3)<3||abs(z-.22*x-4)<2||abs(x)<24&&z<18&&z> -22)continue
    add(x,height(x,z)+.07,z,r,r*.64,r*.84,i%3?0x596838:0xb5a78d,rock,rand()*PI)
  }
  const wood=0x754328,trim=0xf0d3a0,iron=0x3a4446,sky=0x486372
  function cabin(x:number,z:number,a:number){
    const y=height(x,z)+.55
    const part=(u:number,h:number,v:number,w:number,H:number,d:number,col:number,roll=0)=>
      add(x+u*cos(a)+v*sin(a),y+h,z-u*sin(a)+v*cos(a),w,H,d,col,col===sky?pane:cube,a,roll)
    obstacles.push([x,z,3.48,3.48,y+5.4])
    part(0,-.83,0,6,1.7,6,0x897e70)
    for(let i=0;i<20;i++){
      const w=i<12?5.9:5.9-(i-11)*.69
      part(0,i*.25+.12,0,w,.244,5,i%2?0xa26338:0xab6a3a)
    }
    for(const s of [-1,1]){
      part(1.59*s,4.03,0,4.11,.19,6.8,0x633a31,-s*.60)
      part(1.59*s,4.03,3.43,4.12,.19,.12,trim,-s*.60)
      part(s*1.64,1.61,2.54,1.46,1.49,.12,trim)
      part(s*1.64,1.61,2.62,1.27,1.28,.08,sky)
      part(s*1.64,1.61,2.68,.07,1.31,.07,trim)
      part(s*1.64,1.61,2.68,1.31,.07,.07,trim)
      part(s*2.77,1.48,3.19,.18,3.03,.19,wood)
      part(s*1.83,.96,3.2,2.14,.12,.13,wood)
      for(let i=0;i<6;i++)part(s*(.88+i*.36),.49,3.2,.073,1,.073,wood)
    }
    part(0,1.12,2.55,1.16,2.27,.13,wood)
    part(0,3.69,2.56,.89,.78,.12,sky)
    part(-1.85,4.64,-1.32,.56,2.6,.63,iron)
  }
  for(const [x,z,a] of [[14,-12,-.54],[20,-3,-1.28],[19,8,-1.8],[12,17,-2.57],[-19,12,2.1],[-23,1,1.39]])cabin(x,z,a)

  // Upper terminal and static suspended cabins, sharing a sagging cable profile.
  const X=-18,Z=-22,Y=height(X,Z)+3.4
  obstacles.push([X,Z,6.4,4.75,Y+8])
  add(X,Y-1,Z,12,9,9,0x988676)
  add(X,Y+4.86,Z,12,3.32,9,sky,pane)
  for(let i=-5;i<=5;i++)add(X+i,Y+4.89,Z+4.54,.097,3.58,.14,iron)
  add(X,Y+6.92,Z,13.8,.91,10.1,0xb52e25,round)
  add(X,Y+3.31,Z,12.52,.37,9.52,trim)
  for(const s of [-1,1]){
    add(X+s*4,Y+1.45,Z+4.57,3.13,2.72,.15,sky,pane)
    add(X+s*.72,Y+1.37,Z+4.58,1.35,2.76,.22,iron)
    add(X+s*.72,Y+1.69,Z+4.72,1.14,1.72,.1,sky,pane)
    add(X+s*5.64,Y+1.68,Z+5.21,.22,3.46,.22,wood)
  }
  add(X,Y+3.24,Z+4.98,12.63,.31,2.68,iron)
  const cable=(t:number,s:number)=>new T.Vector3(X+.29*t+s*1.7,Y+6.1-.20*t-.8*sin(PI*(t%40)/40),Z-t)
  for(const s of [-1,1]){
    const path=new T.CatmullRomCurve3(Array.from({length:31},(_,i)=>cable(i*4,s)))
    scene.add(new T.Mesh(new T.TubeGeometry(path,60,.054,5,false),new T.MeshStandardMaterial({color:iron})))
    for(let t=s>0?12:25;t<112;t+=26){
      const {x,y,z}=cable(t,s)
      add(x,y-.78,z,.12,1.56,.13,iron)
      add(x,y-2.45,z,2.17,2.32,2.37,0xc33b2d,round,-.28)
      add(x,y-2.26,z,2.21,1.39,2.41,0x294456,windowPane,-.28)
      add(x,y-2.27,z,2.23,1.42,.1,iron,cube,-.28)
    }
  }
  for(const t of [40,80]){
    const {x,y,z}=cable(t,0),base=height(x,z)
    add(x,(y+base)/2,z,.83,y-base,.83,iron,trunk)
    add(x,y,z,5.45,.42,.4,iron)
  }
  for(const [g,{m,c}] of batches){
    const mesh=new T.InstancedMesh(g,g===pane||g===windowPane?glass:solid,m.length)
    m.forEach((matrix,i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(c[i]))})
    mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
  }
  return {scene,floor,cameraDistance,x:0,z:5.5,yaw:0,pitch:.22,bounds:[-31,31,-28,26]}
}
