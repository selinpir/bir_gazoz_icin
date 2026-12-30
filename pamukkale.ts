import * as T from 'three'
const {sin,cos,PI,abs}=Math
const clamp=T.MathUtils.clamp
export function create(grain:T.Texture,time:{value:number}){
const scene=new T.Group()
let seed=771
function rand(){ seed=seed*16807%2147483647; return seed/2147483647 }

// OSM ways 140776044 (Traverten Yolu), 419565580 and 1464186220.
// Local metres east/north of 29.117 E, 37.920 N, scaled 1:4. Heights are illustrative.
function profile(points:number[][]){
  return (z:number)=>{
    const n=clamp(516-z*4,points[0][1],points.at(-1)![1])
    const i=points.findIndex((p,j)=>j>0 && p[1]>=n)
    const [a,b]=points[i-1], [c,d]=points[i]
    return (a+(c-a)*(n-b)/(d-b)-536)/4
  }
}
const path=profile([[664,-28],[699,7],[721,27],[727,42],[730,55],[729,72],[726,95],[728,126],[720,140],[708,155],[694,176],[670,220],[666,234],[631,331],[627,350],[619,371],[597,412],[587,431],[576,449],[557,469],[552,486],[544,503],[536,516]])
const edge=profile([[623,-27],[667,13],[699,38],[715,64],[720,118],[690,164],[678,181],[652,231],[629,318],[593,400],[572,420],[560,457],[535,492],[505,510]])
const ridge=profile([[770,75],[760,122],[721,163],[689,219],[674,264],[655,311],[638,369],[623,400],[603,442],[572,479]])
function height(x:number,z:number){
  const dx=x-path(z), w=T.MathUtils.smoothstep(abs(dx),1.7,6.2)
  const rough=.21*sin(x*1.2+z*.4)+.14*cos(z*1.7-x)+.4*sin(z*.45+x*.42)
  const flank=x-edge(z)+2*sin(.23*z)+1.6*sin(.47*x+.14*z)
  const slope=clamp(flank,-62,0)*.39+clamp(x-ridge(z)+3,0,18)*.32
  const descent=clamp(z,0,136)
  return Math.max(-34,-descent*.204+.61*sin(descent*.083)+w*(slope+rough))
}
const solid:T.Mesh[]=[]
const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide})
const water=new T.MeshStandardMaterial({vertexColors:true,roughness:.19,transparent:true,depthWrite:false})

function localShader(shader:T.WebGLProgramParametersWithUniforms){
  shader.uniforms.grain={value:grain}
  shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsite=position;')
  shader.fragmentShader='uniform sampler2D grain; varying vec3 site;\n'+shader.fragmentShader
}
stone.onBeforeCompile=shader=>{
  localShader(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 uv=site.xz+site.y*vec2(.32,.55);
    float m=texture2D(grain,uv*.003).r*.55+texture2D(grain,uv*.024).g*.3+texture2D(grain,uv*.17).b*.15;
    float wall=1.-abs(normalize(cross(dFdx(site),dFdy(site))).y);
    vec2 mineral=site.xz+vec2(.055,-.035)*sin(site.y*2.+m*3.);
    float grooves=texture2D(grain,mineral*.049+site.y*.0016).r;
    float crust=smoothstep(.52,.85,texture2D(grain,uv*.065).b+.22*(m-.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.98,.96,.91),crust*.24*wall);
    
    float seam=sin(site.y*31.+m*6.+sin(site.z*3.));
    diffuseColor.rgb*=mix(vec3(.83,.79,.72),vec3(1.07,1.07,1.09),m);
    diffuseColor.rgb*=1.+wall*(.42*(grooves-.54)+.057*seam);
  `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 grit=texture2D(grain,uv*.12).rgb-.5;
    normal=normalize(normal+grit*(.08+.13*crust)+vec3((grooves-.5)*wall*.32,0.,0.));
  `)
}
water.forceSinglePass=true
water.onBeforeCompile=shader=>{
  localShader(shader)
  shader.uniforms.seconds=time
  shader.fragmentShader='uniform float seconds;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec2 st=site.xz*vec2(.024,.06);
    vec2 ripple=texture2D(grain,st+seconds*vec2(.002,.004)).rg+
                texture2D(grain,st.yx*.53-seconds*.003).gb-1.;
    vec3 wave=normalize(vec3(ripple.x*.115,1.,ripple.y*.115));
    normal=mat3(viewMatrix)*wave;
    vec3 eye=normalize(cameraPosition-site);
    float fresnel=pow(1.-max(0.,dot(wave,eye)),3.);
    vec3 reflected=reflect(-eye,wave);
    vec3 skyColor=mix(vec3(.81,.9,.97),vec3(.18,.52,.84),max(0.,reflected.y));
    float glint=pow(max(0.,dot(reflected,normalize(vec3(-82.,87.,47.)))),160.);
    skyColor+=vec3(1.,.9,.7)*glint;
    float shore=smoothstep(.24,.76,vColor.r);
    diffuseColor.rgb=mix(diffuseColor.rgb,skyColor,.065+.64*fresnel);
    diffuseColor.rgb+=shore*.075*pow(abs(sin(15.*site.z+9.*site.x+ripple.y*2.+seconds)),5.);
    
    diffuseColor.a=clamp(.91-.58*vColor.r+fresnel*.22,.42,.96);
  `)
}
function surface(pos:number[],colors:number[],indices:number[],material:T.Material=stone){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,material)
  mesh.receiveShadow=true
  mesh.castShadow=material===stone
  scene.add(mesh)
  return mesh
}
function grid(cols:number,rows:number,point:(u:number,v:number)=>[number,number,number,T.Color]){
  const p:number[]=[], c:number[]=[], f:number[]=[]
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const [x,y,z,color]=point(i/cols,j/rows)
    p.push(x,y,z); c.push(...color.toArray())
    const a=j*(cols+1)+i,b=a+cols+1
    if(i<cols&&j<rows)f.push(a,b,a+1,a+1,b,b+1)
  }
  return surface(p,c,f)
}
// Small ground tiles keep the downward collision ray local.
for(let i=-4;i<6;i++)for(let j=-2;j<8;j++){
  solid.push(grid(24,24,(u,v)=>{
    const x=24*(i+u),z=24*(j+v),y=height(x,z)
    const d=x-path(z)
    const grass=Math.max(x-ridge(z)-13,edge(z)-x-48,-z-8,z-141,-32-y)
    const color=new T.Color(abs(d)<1.7?0xefe6d5:0xfffefa)
    color.lerp(new T.Color(0xaca074),T.MathUtils.smoothstep(grass,-2,5))
    return [x,y,z,color.multiplyScalar(.91+rand()*.09)]
  }))
}
const hills=grid(148,148,(u,v)=>{
  const x=u*920-460,z=v*920-400,r=Math.hypot(x,z-64)
  const h=clamp((r-153)/133,0,1)*(78+26*sin(x*.028+z*.02)+16*cos(z*.057)+10*sin(x*.084-z*.06)+4*cos(.14*x+.17*z)+rand()*3)
  return [x,h-36,z,new T.Color(h>52?0x657481:0x939064).multiplyScalar(.76+.24*rand())]
})
hills.castShadow=false

function pool(x:number,z:number,rx:number,rz:number,y:number,dry=false){
  const count=96, phase=rand()*6.28
  const outline=Array.from({length:count},(_,i)=>{
    const t=i*2*PI/count
    const r=1+.12*sin(3*t+phase)+.084*cos(5*t-phase)+.052*sin(9*t)+.023*cos(15*t+phase)+rand()*.021
    return [rx*(r*cos(t)+.13*sin(2*t+phase)),rz*r*sin(t),rand()]
  })
  function rings(layers:number[][],mat:T.Material){
    const p:number[]=[],c:number[]=[],f:number[]=[]
    layers.forEach(([scale,dy,tint],j)=>{
      outline.forEach(([a,b,noise],i)=>{
        const flute=mat===stone?(noise*.064+.025*sin(13*i+phase+dy))*Math.min(1.5,abs(dy)):0
        const px=x+a*(scale+flute), pz=z+b*(scale+flute)
        const side=Math.sign(x-path(z))
        const margin=side*(px-path(pz))
        // Compress the outer lobes near the footpath to keep the route open.
        const offset=margin<3 ? 2+Math.exp(margin-3)-margin : 0
        p.push(px+side*offset,y+dy+(mat===stone?noise*.042+Math.min(abs(dy),.8)*(.11*sin(i*.39+phase)+noise*.12):0),pz)
        c.push(...new T.Color(tint).multiplyScalar(1-noise*(mat===stone?.09:.025)).toArray())
        const k=j*count+i,l=j*count+(i+1)%count
        if(j)f.push(k-count,l-count,k,l-count,l,k)
      })
    })
    solid.push(surface(p,c,f,mat))
  }
  const depth=dry?.04:.35+rand()*.46
  rings([[0,-depth,dry?0xeee7d6:0x72b4af],[.68,-depth*.6,dry?0xfbf7ea:0x9cd6c8],[.96,-.07,0xe4ede1],
    [.977,.052,0xfffefa],[1,.097,0xfffdf7],[1.024,.062,0xf9f8f4],[1.037,-.05,0xf5f3eb],
    [1.026,-.22,0xd6d6d2],[1.054,-.29,0xfffdf8],[1.061,-.4,0xe7e7e4],
    [1.05,-.69,0xd4d2cd],[1.086,-.81,0xf7f6ee],[1.09,-1.53,0xeeeae3],[1.23,-6,0xe1ded8]],stone)
  if(!dry)rings([[0,0,depth>.55?0x0087a8:0x19aab9],[.56,0,0x21b5c5],[.82,0,0x68d4d1],[.98,0,0xdaf3eb]],water)
}
for(let z=3;z<135;z+=4.7+rand()*2.5){
  for(const side of [-1,1]){
    const rx=4+rand()*3.5,x=path(z)+side*(rx+3.8)
    const level=Math.min(height(x,z)+.82,height(path(z),z)+(side>0?1.5:.45))
    pool(x,z,rx,3.6+rand()*2,level,rand()<.09)
  }
}
for(let row=0;row<4;row++)for(let z=4+rand()*6;z<131;z+=7+rand()*4){
  const x=edge(z)-10-row*9+rand()*4
  if(height(x,z)>-32)pool(x,z,6+rand()*4,5+rand()*2,height(x,z)+1.1,rand()<.26)
}

// Reuse one rounded mesh for cypress crowns, low shrubs and limestone outcrops.
const dummy=new T.Object3D()
const plants=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial(),1200)
let instances=0
function cluster(x:number,y:number,z:number,w:number,h:number,d:number,color:number){
  dummy.position.set(x,y,z)
  dummy.scale.set(w,h,d)
  dummy.rotation.set(rand()*.14,rand()*3,rand()*.14)
  dummy.updateMatrix()
  plants.setMatrixAt(instances,dummy.matrix)
  plants.setColorAt(instances++,new T.Color(color).multiplyScalar(.72+.4*rand()))
}
for(let i=0;i<218;i++){
  const z=rand()*153-10,x=i<130?ridge(z)+13+rand()*18:edge(z)-52-rand()*19
  const h=2+rand()*5,y=height(x,z)
  if(i%3===0){
    cluster(x,y,z,h*.5,h*.33,h*.4,0xb5a78d)
    cluster(x+1,y+.25,z,1.6,.92,1,0x78793c)
  }else{
    const w=i%2?.68:1.55
    cluster(x,y+h*.39,z,w,h*.55,w,0x334e34)
    for(let j=0;j<3;j++)cluster(x+sin(j*2)*w*.5,y+h*(.32+rand()*.35),z+cos(j*2)*w*.5,w*.71,h*.38,w*.75,0x506334)
  }
}
for(let i=0;i<75;i++){
  const z=rand()*146-5,x=i%2?ridge(z)+12+rand()*18:edge(z)-50-rand()*23
  for(let k=0;k<4;k++){
    const a=x+rand()*3,b=z+rand()*2,r=.28+rand()*.69
    cluster(a,height(a,b)+.15,b,r,r*(.6+rand()),r*.84,k%2?0x878943:0x596838)
  }
}
plants.count=instances
plants.castShadow=plants.receiveShadow=true
scene.add(plants)

const ray=new T.Raycaster(undefined,new T.Vector3(0,-1,0))
for(const mesh of solid)mesh.geometry.computeBoundingBox()
const hits:T.Intersection[]=[]
function floor(x:number,z:number){
  ray.ray.origin.set(x,50,z)
  let top=-34
  for(const mesh of solid){
    const {min,max}=mesh.geometry.boundingBox!
    if(x<min.x||x>max.x||z<min.z||z>max.z||max.y<=top)continue
    hits.length=0
    mesh.raycast(ray,hits)
    for(const hit of hits)top=Math.max(top,hit.point.y)
  }
  return top
}
// Sweep the near plane against the existing solid surfaces.
const cameraRay=new T.Raycaster(),forward=new T.Vector3(),right=new T.Vector3()
function cameraDistance(a:T.Vector3,b:T.Vector3){
  const length=forward.subVectors(b,a).length()
  forward.normalize()
  right.set(forward.z,0,-forward.x).normalize()
  cameraRay.far=length
  hits.length=0
  for(const offset of [0,-.145,.145]){
    cameraRay.ray.origin.copy(a).addScaledVector(right,offset)
    cameraRay.ray.direction.copy(forward)
    for(const mesh of solid)if(cameraRay.ray.intersectsBox(mesh.geometry.boundingBox!))
      mesh.raycast(cameraRay,hits)
  }
  let safe=length
  for(const hit of hits)safe=Math.min(safe,hit.distance-.22)
  return Math.max(.48,safe)
}
return {scene,floor,cameraDistance,x:path(19),z:19,yaw:PI+.48,pitch:.36,bounds:[-70,105,-21,155]}
}
