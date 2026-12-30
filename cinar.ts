import * as T from 'three'

// OSM © contributors, rounded metres east/south of 37.77332, 29.08670.
// Square 1497718857, city hall 158597294, glass rooster 624408745.
type Point=[number,number]
export function create(grain:T.Texture,_time:{value:number}){
  const scene=new T.Group()
  const {PI,sin,cos,hypot,atan2}=Math
  let seed=97
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const stone=new T.MeshStandardMaterial({roughness:.87})
  const glass=new T.MeshStandardMaterial({roughness:.29,metalness:.24})
  const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,20)
  const ball=new T.SphereGeometry(.5,12,9),leaf=new T.DodecahedronGeometry(.5,0)
  const point=new T.ConeGeometry(.5,1,16)
  const batches=new Map<T.BufferGeometry,{m:T.Matrix4[],c:number[]}>()
  const obj=new T.Object3D()
  function put(x:number,y:number,z:number,w:number,h:number,d:number,color:number,a=0,g:T.BufferGeometry=cube,tilt=0){
    let batch=batches.get(g)
    if(!batch)batches.set(g,batch={m:[],c:[]})
    obj.position.set(x,y,z);obj.rotation.set(0,a,tilt,'YXZ');obj.scale.set(w,h,d)
    obj.updateMatrix();batch.m.push(obj.matrix.clone());batch.c.push(color)
  }
  const panes=cube.clone(),enamel=ball.clone()
  // Cool sky and warm street reflections across the window bands.
  glass.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normalize(vNormal)),viewMatrix);
      diffuseColor.rgb+=vec3(.08,.135,.18)*smoothstep(-.3,.32,ray.y);
    `)
  }
  const walls:number[][]=[]
  function block(x:number,z:number,w:number,d:number,a:number,h:number){
    walls.push([x,z,w/2+.23,d/2+.23,cos(a),sin(a),h])
  }
  function floor(x:number,z:number){
    for(const [cx,cz,w,d,c,s,h] of walls){
      const dx=x-cx,dz=z-cz
      if(Math.abs(dx*c-dz*s)<w&&Math.abs(dx*s+dz*c)<d)return h
    }
    return 0
  }
  function cameraDistance(a:T.Vector3,b:T.Vector3){
    const distance=a.distanceTo(b)
    for(let t=.03;t<1;t+=.03)
      if(floor(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)>a.y+(b.y-a.y)*t-.18)return Math.max(.6,t*distance-.3)
    return distance
  }
  const labels=new Map<string,T.CanvasTexture>()
  function sign(text:string,x:number,y:number,z:number,w:number,h:number,a:number){
    let map=labels.get(text)
    if(!map){
      const canvas=document.createElement('canvas');canvas.width=512;canvas.height=64
      const ctx=canvas.getContext('2d')!
      ctx.font='bold 43px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff2d4'
      ctx.fillText(text,256,48,492)
      map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;labels.set(text,map)
    }
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
    mesh.position.set(x,y,z);mesh.rotation.y=a;scene.add(mesh)
  }
  const pavement=new T.MeshStandardMaterial({roughness:.93})
  pavement.onBeforeCompile=s=>{
    s.uniforms.grain={value:grain}
    s.vertexShader='varying vec2 pos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npos=(modelMatrix*vec4(position,1.)).xz;')
    s.fragmentShader='varying vec2 pos;uniform sampler2D grain;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=mat2(.92,.392,-.392,.92)*pos;
      vec2 grid=p*vec2(1.25,2.5);
      vec2 edge=abs(fract(grid)-.5);
      vec2 seam=smoothstep(vec2(.479),.5+fwidth(grid),edge);
      float r=length(pos-vec2(41.,-15.));
      float band=max(step(.92,fract(p.x/6.4)),step(.92,fract(p.y/6.4)));
      if(r<12.)band=step(.73,fract(r/2.4));
      float tile=texture2D(grain,(floor(grid)+.5)/256.).r;
      float grit=texture2D(grain,p*.19).r+texture2D(grain,p*.017).g;
      diffuseColor.rgb=mix(vec3(.59,.544,.466),vec3(.235,.247,.255),band)
        *(.81+.13*tile+.105*grit-.38*max(seam.x,seam.y));
    `)
  }
  const ground=new T.Mesh(new T.PlaneGeometry(420,420),pavement)
  ground.rotation.x=-PI/2;ground.receiveShadow=true;scene.add(ground)
  const iron=0x343d42,ivory=0xe5dbca,red=0xbb3027
  function street(path:Point[],width:number){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[X,Z]=path[i],a=atan2(z-Z,X-x),len=hypot(X-x,Z-z)
      put((x+X)/2,.001,(z+Z)/2,len+.8,.012,width,0x57585a,a)
      for(let u=3;u<len-1;u+=6)put(x+u*cos(a),.013,z-u*sin(a),2.6,.01,.14,ivory,a)
      for(const side of [-1,1])put((x+X)/2+sin(a)*width*.5*side,.03,(z+Z)/2+cos(a)*width*.5*side,len,.08,.24,ivory,a)
    }
  }
  street([[12,-131],[30,-84],[43,-61],[64,-22],[33,55],[5,125]],14)
  street([[139,-89],[64,-22],[89,1],[177,51]],13)
  street([[33,55],[-7,44],[-28,43],[-68,-2]],8)
  for(let i=-6;i<=6;i++)put(48+i*.93,.024,16+i*.37,.47,.016,4,ivory,-.382)

  // Distant ridges close the sight lines along the avenues.
  for(let i=0;i<42;i++){
    const a=i*PI/21
    put(255*cos(a),-31,255*sin(a),149,101+26*sin(7*a)+13*cos(11*a),135,0x738b98,a,ball)
  }
  const shops=['KİTAPEVİ','PASTANE','ECZANE','ÇINAR KAHVESİ','BÜFE','FIRIN']
  const colors=[0xe5ceb3,0xc69270,0xf0e7d9,0xc6c3b3,0xe2ac93,0xbcc8c7]
  function building(path:Point[],floors:number,civic=false){
    const height=4+floors*3.08,paint=civic?0xe4d3bc:colors[Math.floor(rand()*6)]
    const shape=new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)))
    const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false}),new T.MeshStandardMaterial({color:paint}))
    mesh.rotation.x=-PI/2;mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
    const center=path.reduce(([u,v],[x,z])=>[u+x/path.length,v+z/path.length],[0,0])
    const winding=Math.sign(T.ShapeUtils.area(path.map(([x,z])=>new T.Vector2(x,z))))
    path.forEach(([x,z],i)=>{
      const [X,Z]=path[(i+1)%path.length],cx=(x+X)/2,cz=(z+Z)/2
      const w=hypot(X-x,Z-z),a=atan2((Z-z)*winding,(x-X)*winding),c=cos(a),s=sin(a)
      block(cx,cz,w,.6,a,height)
      const panel=(u:number,y:number,v:number,W:number,H:number,D:number,col:number,g=cube)=>
        put(cx+c*u+s*v,y,cz-s*u+c*v,W,H,D,col,a,g)
      panel(0,height,.04,w+.5,.49,.64,ivory)
      if(!civic&&(cx-18)*s+(cz-10)*c>1)return
      const n=Math.max(2,Math.floor(w/(civic?2.2:3.1))),step=w/n
      panel(0,1.7,.05,w,3.4,.14,0x384854,panes)
      for(let j=0;j<n;j++){
        const u=(j+.5)*step-w/2
        panel(u,1.64,.16,.15,3.3,.32,ivory)
        for(let k=0;k<floors;k++){
          const y=5.53+k*3.08,balcony=!civic&&j%4===1
          panel(u,y,.09,step*.82,1.96,.19,0x514d49)
          panel(u,y,.205,step*.78,1.83,.06,rand()<.26?0x81939b:0x455f70,panes)
          panel(u,y,.247,.072,1.83,.06,ivory)
          panel(u,y-.98,.23,step*.88,.11,.62,ivory)
          if(balcony){
            panel(u,y-1.35,.57,step,.23,1.24,ivory)
            panel(u,y-.8,1.1,step,.88,.12,0x839398,panes)
            panel(u,y-.31,1.1,step,.08,.14,iron)
          }
        }
      }
      const trim=civic?0x254559:[0x355b56,red,0x754638,0x28455c][i%4]
      panel(0,3.53,.33,w,1,.72,trim)
      if(!civic&&w>8&&hypot(cx,cz)<70){
        for(let j=0;j<n;j++){
          panel((j+.5)*step-w/2,2.98,.68,step-.03,.12,1.38,trim)
          panel((j+.5)*step-w/2,2.84,1.36,step-.03,.23,.07,j%2?trim:ivory)
        }
      }
      if(w>6&&hypot(cx,cz)<80&&(!civic||i===5)){
        sign(civic?'DENİZLİ BÜYÜKŞEHİR BELEDİYESİ':shops[Math.floor(rand()*6)],cx+s*.71,3.55,cz+c*.71,Math.min(w*.92,civic?15:6),.78,a)
      }
      if(civic){
        for(let k=1;k<=floors;k++)panel(0,4+k*3.08,.15,w,.47,.46,ivory)
        panel(0,3,.88,w,.17,1.81,ivory)
      }
    })
    put(center[0],height+.69,center[1],3,1.4,3,0x999792)
  }
  building([[-55,-11],[-3,-59],[7,-26],[11,-17],[2,-9],[8,-2],[-10,12],[-29,-8],[-43,5]],4,true)
  building([[15,-26],[10,-46],[26,-51],[30,-27]],6)
  building([[25,-54],[8,-48],[4,-63],[21,-68]],5)
  building([[101,-41],[85,-25],[96,-16],[109,-32]],6)
  building([[109,-32],[117,-24],[106,-9],[96,-16]],5)
  building([[13,66],[7,84],[-7,80],[-1,62]],5)
  function row(x:number,z:number,a:number,n:number,w:number){
    for(let j=0;j<n;j++){
      const corner=(u:number,v:number):Point=>[x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v]
      building([corner(0,0),corner(w,0),corner(w,14),corner(0,14)],3+Math.floor(rand()*5))
      x+=cos(a)*w;z+=sin(a)*w
    }
  }
  row(79,-53,4.09,6,12)
  row(63,-4,.55,6,14)
  row(84,10,1.97,3,14)
  row(-3,61,2.92,6,14)
  row(-53,4,2.39,4,15)
  row(-45,-69,3.5,5,15)
  // Delikliçınar mosque, southeast skyline
  building([[92,73],[83,57],[101,47],[109,62]],3)
  put(96,13,60,18,15,18,0x78848a,0,ball)
  for(const x of [85,106]){
    put(x,16,56,2,32,2,ivory,0,round)
    for(const y of [21,26])put(x,y,56,3.4,1.24,3.4,ivory,0,round)
    put(x,36,56,2.3,9,2.3,iron,0,point)
  }
  // Coloured glass landmark on a stepped circular basin
  block(41,-15,6,6,0,4.6)
  for(const [r,y,h,col] of [[6.6,.14,.28,iron],[6.2,.36,.2,ivory],[5.9,.47,.08,0x598e93],[3.4,.67,.4,iron],[2.8,1,.4,0x98765d],[2.4,1.3,.28,iron]])
    put(41,y,-15,r,h,r,col,0,round)
  const feather=(u:number,y:number,v:number,w:number,h:number,d:number,col:number,t=0)=>
    put(41+.84*u-.54*v,y,-15+.54*u+.84*v,w,h,d,col,-.57,enamel,t)
  for(const s of [-1,1]){
    feather(s*.21,1.84,0,.12,1,.11,0xd68731,s*.12)
    feather(s*.21,1.49,0,.56,.1,.19,0xd68731)
  }
  feather(0,2.5,0,1.78,1.29,.92,0x873528,-.22)
  feather(-.65,3,0,.82,1.51,.79,0xd28d32,.22)
  feather(-.79,3.69,0,.64,.66,.58,0xb64123)
  feather(-1.18,3.66,0,.41,.19,.23,0xffb535)
  feather(-1,3.37,0,.22,.52,.35,red)
  for(let i=0;i<4;i++)feather(-1+i*.16,4.01+sin(i)*.05,0,.21,.34,.17,red,-.32)
  for(const s of [-1,1]){
    feather(-.91,3.77,s*.25,.1,.1,.075,iron)
    for(let j=0;j<6;j++){
      feather(.08+j*.09,2.66-j*.09,s*.41,1.23,.28,.2,j%2?0x10504f:0x236672,.27)
      feather(1+j*.12,2.96-j*.078,s*.17,.32,1.7,.24,j%2?0x144448:0x298481,-.41-j*.18)
      feather(1.51+j*.09,3.41-j*.22,s*.18,.18,.93,.15,0x1a5259,.85-j*.17)
    }
  }
  function tree(x:number,z:number){
    const h=4+rand()*2
    block(x,z,1.9,1.9,0,6)
    put(x,.22,z,2.5,.44,2.5,0xaea99e,0,round)
    put(x,.47,z,2.22,.14,2.22,0x515e33,0,round)
    put(x,h*.45,z,.55,h*.9,.53,0x705641,0,round)
    for(let i=0;i<6;i++){
      const a=i*PI/3
      put(x+.8*cos(a),h*.79,z-.8*sin(a),.23,3,.23,0x634c38,a,round,-.63)
      for(let j=0;j<9;j++){
        const r=rand()*3.3
        put(x+r*cos(a+j),h+rand()*2.3-r*.35,z-r*sin(a+j),2+rand(),1.6+rand(),2.3,
          [0x506c36,0x79913c,0x385334,0x8a9b4e][j%4],j,leaf,a)
      }
    }
  }
  for(const [x,z] of [[13,-13],[6,-4],[-5,14],[-16,20],[-17,33],[-5,37],[7,40],[23,39],[28,27],[33,15],[38,3],[49,-21],[36,-34]])tree(x,z)
  for(let i=0;i<9;i++)tree(63-i*3.6,14+i*8.4)
  for(let i=0;i<6;i++){
    const x=41-i*3.55,z=-5+i*9
    block(x,z,.36,.36,0,5)
    put(x,2.42,z,.14,4.84,.14,iron,0,round)
    put(x,4.85,z,1,.21,1,ivory,0,round)
    put(x,5,z,1.16,.16,1.16,iron,0,round)
    if(i===0)continue
    const bx=x-2,bz=z-.8
    block(bx,bz,.72,2.55,-.38,1)
    for(const k of [-1,1])put(bx+.36*k,.225,bz-.89*k,.51,.45,.14,iron,-.38)
    for(let j=0;j<7;j++){
      const off=j<4?j*.14-.26:.29
      put(bx+off*.93,j<4?.48:.63+(j-4)*.14,bz+off*.37,.12,.097,2.48,0x98613f,-.38)
    }
  }
  // Parked cars and taxi rank along the east curb
  for(let i=0;i<6;i++){
    const x=65-i*2.35,z=-2+i*6,col=[0xf3b424,0xf3b424,ivory,iron,0xb5bdc1,red][i]
    put(x,.62,z,1.86,.66,4.35,col,-.38)
    put(x,1.02,z,1.72,.72,2.79,0x30424a,-.38,panes)
    put(x,1.41,z,1.78,.1,2.8,col,-.38)
    for(const s of [-1,1])for(const t of [-1,1])
      put(x+s*.84-t*.5,.36,z+s*.34+t*1.28,.24,.7,.7,0x232325,-.38,round,PI/2)
  }
  for(const [g,{m,c}] of batches){
    const group=new T.InstancedMesh(g,g===panes||g===enamel?glass:stone,m.length)
    m.forEach((matrix,i)=>{group.setMatrixAt(i,matrix);group.setColorAt(i,new T.Color(c[i]))})
    group.castShadow=group.receiveShadow=true
    scene.add(group)
  }
  return {scene,floor,cameraDistance,x:20,z:14,yaw:-.49,pitch:.17,bounds:[-33,55,-27,46],
    dispose(){labels.forEach(map=>map.dispose())}}
}
