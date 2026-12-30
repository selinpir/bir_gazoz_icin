import * as T from 'three'

// Kınıklı 136318499. Local -Z points west along the pedestrian spine,
// +X north. The faculties and Gölbahçe are brought closer for walking.
export function create(grain:T.Texture,time:{value:number}){
  const scene=new T.Group(),walls:number[][]=[],maps:T.Texture[]=[]
  const {sin,cos,PI,abs,hypot}=Math
  let seed=73
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const box=new T.BoxGeometry(),pane=box.clone(),post=new T.CylinderGeometry(.45,.5,1,9)
  const leaf=new T.IcosahedronGeometry(.5,0),pine=new T.ConeGeometry(.5,1,9)
  const ring=new T.TorusGeometry(.32,.031,6,22)
  const stone=new T.MeshStandardMaterial({roughness:.85}),glass=new T.MeshStandardMaterial({roughness:.21,metalness:.34})
  const obj=new T.Object3D(),batches=new Map<T.BufferGeometry,{m:T.Matrix4[],c:number[]}>()
  const white=0xeee8d9,brick=0xa44a38,iron=0x2e4246,blue=0x164574,wood=0xa56335
  function put(x:number,y:number,z:number,w:number,h:number,d:number,col:number,g:T.BufferGeometry=box,a=0,tilt=0){
    let batch=batches.get(g)
    if(!batch)batches.set(g,batch={m:[],c:[]})
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,a,tilt,'YXZ')
    obj.updateMatrix();batch.m.push(obj.matrix.clone());batch.c.push(col)
  }
  function wall(x:number,z:number,w:number,d:number,h:number){walls.push([x,z,w/2+.22,d/2+.22,h])}
  function sign(x:number,y:number,z:number,w:number,h:number,text:string,a=0,bg='#164574'){
    const el=document.createElement('canvas');el.width=768;el.height=128
    const ctx=el.getContext('2d')!
    ctx.fillStyle=bg;ctx.fillRect(0,0,768,128)
    ctx.fillStyle='#f6eee0';ctx.font='bold 67px sans-serif';ctx.textAlign='center'
    ctx.fillText(text,384,88,723)
    const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;maps.push(map)
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
    mesh.position.set(x,y,z);mesh.rotation.y=a;scene.add(mesh)
  }
  const lawn=new T.MeshStandardMaterial({color:0x839749})
  lawn.onBeforeCompile=s=>{
    s.uniforms.grain={value:grain}
    s.fragmentShader='uniform sampler2D grain;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz).xz;
      diffuseColor.rgb*=.58+.44*texture2D(grain,p*.003).g+.42*texture2D(grain,p*.19).r;
    `)
  }
  const ground=new T.Mesh(new T.PlaneGeometry(550,550),lawn)
  ground.rotation.x=-PI/2;ground.receiveShadow=true;scene.add(ground)
  for(let i=0;i<38;i++){
    const a=i*PI/19
    put(204*cos(a),-32,204*sin(a),150,105+rand()*66,148,0x798d81,leaf,a)
  }
  // East-west walk, side roads and tactile paving.
  put(0,.017,6,9,.034,182,0xdac9b1)
  for(let j=-84;j<97;j+=2){
    put(0,.038,j,9,.008,.035,0x998b7c)
    for(const s of [-1,1])put(4.49*s,.065,j,.19,.13,2,white)
  }
  put(-2,.044,6,.38,.01,182,0xcf962d)
  for(const z of [-40,6,57,85]){
    put(-6,.009,z,94,.018,5,0xd2c2ac)
  }
  put(-5,.021,-49,11,.042,21,0xdac9b1)
  for(const x of [-45,49]){
    put(x,.007,8,9,.014,196,0x565d5f)
    for(let z=-88;z<103;z+=6)put(x,.019,z,.14,.012,3,white)
  }
  function faculty(x:number,z:number,w:number,d:number,n:number,title:string,accent:number){
    const h=3.48*n+.5,dir=-Math.sign(x),face=x+dir*w/2
    wall(x,z,w,d,h)
    put(x,h/2,z,w,h,d,0xe2d8c5)
    put(x,h,z,w+.88,.51,d+.9,white)
    for(const s of [-1,1]){
      put(x,h*.5,z+s*(d*.5-.8),w+.38,h,1.6,accent)
      for(let i=0;i<n;i++){
        const y=2.04+i*3.48
        put(x,y,z+s*(d/2+.055),w-.67,1.95,.15,0x496674,pane)
        for(let u=-w/2+1;u<w/2;u+=2.3)put(x+u,y,z+s*(d/2+.17),.2,2,.24,white)
        put(x+s*(w*.5+.07),y,z,.16,2,d-3.2,0x436371,pane)
        put(x+s*(w*.5+.17),y-1.13,z,.61,.23,d-.35,white)
      }
    }
    for(let u=-d/2+1.8;u<d/2;u+=2.3)put(face+dir*.2,h*.5,z+u,.42,h,.23,white)
    put(face+dir*.85,h*.5,z,1.85,h+.4,7,accent)
    put(face+dir*1.85,h*.5,z,.25,h-.6,4.4,0x476574,pane)
    put(face+dir*2.9,3.53,z,4,.34,10,white)
    for(const s of [-1,1])put(face+dir*4.37,1.76,z+s*4.26,.26,3.5,.26,iron)
    sign(face+dir*2.11,4.54,z,9,1.27,title,dir*PI/2)
    wall(face+dir,z,2,7,h)
    put(face+dir*5,.019,z,10,.035,7,0xd8cbb9)
  }
  faculty(26,65,17,31,4,'EĞİTİM FAKÜLTESİ',brick)
  faculty(-21,30,19,34,4,'MÜHENDİSLİK FAKÜLTESİ',0x9b5035)
  faculty(-63,34,24,41,4,'FEN FAKÜLTESİ',0x907568)
  faculty(-24,-46,18,31,3,'TEKNOLOJİ FAKÜLTESİ',brick)
  faculty(30,19,17,29,2,'MERKEZİ YEMEKHANE',0xb17047)
  for(const z of [79,42,-12,-37]){
    put(4.96,1.46,z,.11,2.9,.11,iron,post)
    sign(4.96,2.38,z+.08,3.6,.7,'GÖLBAHÇE   ↑')
    sign(4.96,1.61,z+.08,3.6,.7,z>50?'EĞİTİM   →':z>0?'←   MÜHENDİSLİK':'←   TEKNOLOJİ',0,'#395f54')
    wall(4.96,z,.15,.15,3)
  }
  sign(0,5.5,55,9,1.28,'PAMUKKALE ÜNİVERSİTESİ')
  for(const s of [-1,1]){
    put(s*4.75,2.95,55,.36,5.9,.36,blue)
    wall(s*4.75,55,.36,.36,6)
  }
  put(0,6.21,55,10,.22,.28,blue)
  function tree(x:number,z:number){
    const h=4+rand()*4
    put(x,h*.32,z,.4,h*.65,.42,0x614b34,post)
    if(rand()<.54){
      for(let j=0;j<3;j++)put(x,h*(.58+j*.18),z,4-j*.69,h*.69,4-j*.69,0x30563e,pine)
    }else for(let j=0;j<9;j++)put(x+cos(j),h*.76+rand()*1.6,z+sin(j),3.2,3.3,3.2,j%2?0x547735:0x749144,leaf,j)
    if(abs(x)<47&&abs(z)<96)wall(x,z,.49,.49,h)
  }
  for(let i=0;i<220;i++){
    const x=rand()*192-96,z=rand()*226-113
    if(abs(x)>54||abs(z)>96)tree(x,z)
  }
  for(let z=-79;z<91;z+=7)for(const s of [-1,1]){
    if([-40,6,57,85,55,42,79,-12,-37].some(v=>abs(z-v)<3)||s>0&&z< -22)continue
    tree(s*6.65,z)
    if(z%2)continue
    const x=s*5.72
    for(let k=-2;k<=2;k++)put(x+k*.12,.48,z+3,.108,.079,2.46,wood)
    for(const k of [-1,1])put(x,.23,z+3+k*.9,.46,.46,.13,iron)
    for(let k=0;k<3;k++)put(x+s*.28,.63+k*.14,z+3,.085,.12,2.46,wood)
    wall(x,z+3,.6,2.46,1)
    put(x,.57,z+3,.28,.08,.39,blue)
    put(x,.63,z+3,.26,.045,.4,white)
    put(x,.68,z+3.67,.132,.21,.132,white,post)
  }
  // Student club boards, bicycle racks and shaded picnic tables.
  for(const z of [69,17,-23]){
    const x=-6
    put(x,1.58,z,3.84,2.16,.17,wood)
    for(const s of [-1,1])put(x+s*1.6,.67,z,.12,1.34,.12,iron)
    sign(x,2.39,z+.1,3.62,.46,'ÖĞRENCİ TOPLULUKLARI')
    for(let j=0;j<5;j++){
      put(x+(j-2)*.69,1.48,z+.107,.59,1.09,.045,[white,brick,blue,0xdbc45a,0x398777][j])
      for(let k=0;k<4;k++)put(x+(j-2)*.69,1.36-k*.105,z+.14,.44,.025,.014,j===0?iron:white)
    }
    wall(x,z,3.84,.17,2.72)
    for(let i=0;i<4;i++){
      const X=x-i*.72
      for(const s of [-1,1]){
        put(X,.35,z+2+s*.53,1,1,1,iron,ring,PI/2)
        put(X,.53,z+2+s*.31,.055,.74,.054,blue,box,PI/2,s*.72)
      }
      put(X,.82,z+2,.067,.068,.87,brick)
      put(X,.9,z+2.36,.18,.085,.29,iron)
      put(X,1,z+1.58,.52,.05,.06,iron)
    }
    wall(x-1.06,z+2,2.8,1.85,1.12)
  }
  // Gölbahçe, OSM 305490861. Compressed shoreline with fountain jets.
  const lakeX=19,lakeZ=-53
  const water=new T.MeshStandardMaterial({color:0x388687,roughness:.22,metalness:.16})
  water.onBeforeCompile=s=>{
    s.uniforms.time=time;s.uniforms.grain={value:grain}
    s.fragmentShader='uniform float time; uniform sampler2D grain;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      normal=normalize(normal+(texture2D(grain,vViewPosition.xz*.024+time*.01).rgb-.5)*.21);
    `)
  }
  const lake=new T.Mesh(new T.CircleGeometry(1,64),water)
  lake.scale.set(12,21,1);lake.rotation.x=-PI/2;lake.position.set(lakeX,.074,lakeZ);scene.add(lake)
  for(let i=0;i<112;i++){
    const a=2*PI*i/112
    const x=lakeX+12*cos(a),z=lakeZ+21*sin(a)
    put(x,.156,z,.54,.35,1.23,0xbeb7a4,box,-Math.atan2(12*sin(a),21*cos(a)))
    wall(x,z,.68,1,.51)
    if(i%6===0&&x>15)tree(x+4*cos(a),z+4*sin(a))
  }
  for(const z of [-61,-49]){
    for(let j=0;j<16;j++){
      const a=j*PI/8
      for(let k=0;k<11;k++){
        const t=k/11
        put(19+2.4*t*sin(a),.13+7*t*(1-t),z+2.4*t*cos(a),.09,.28,.09,0xcce9e2,leaf)
      }
    }
    put(19,1.8,z,.36,3.6,.36,0xd4eceb,post)
  }
  for(const [g,{m,c}] of batches){
    const mesh=new T.InstancedMesh(g,g===pane?glass:stone,m.length)
    m.forEach((matrix,i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(c[i]))})
    mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
  }
  function floor(x:number,z:number){
    if(hypot((x-lakeX)/12,(z-lakeZ)/21)<1)return 2.5
    for(const [X,Z,w,d,h] of walls)if(abs(X-x)<w&&abs(Z-z)<d)return h
    return .044
  }
  function cameraDistance(a:T.Vector3,b:T.Vector3){
    const len=a.distanceTo(b)
    for(let t=.04;t<=1;t+=.04){
      const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
      if(floor(x,z)+.15>a.y+(b.y-a.y)*t)return Math.max(.62,t*len-.26)
    }
    return len
  }
  return {scene,floor,cameraDistance,x:0,z:81,yaw:0,pitch:.16,bounds:[-43,43,-81,91],
    dispose(){maps.forEach(t=>t.dispose())}}
}
