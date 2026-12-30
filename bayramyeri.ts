import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'

// Compressed local plan. OSM 136433869, 122947343, 136330233,
// 518813021, 519361364, 519361377. +X follows Sarayköy Cd towards SE.
export function create(grain:T.Texture,_time:{value:number}){
  const scene=new T.Group(),stalls:number[][]=[],walls:number[][]=[]
  const {sin,cos,PI,abs}=Math
  let seed=31
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const box=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,12)
  const globe=new T.SphereGeometry(.5,12,8),leaf=new T.IcosahedronGeometry(.5,0)
  const cone=new T.ConeGeometry(.5,1,16),fold=new RoundedBoxGeometry(1,1,1,1,.12),glass=box.clone()
  const batches=new Map<T.BufferGeometry,{m:T.Matrix4[],colors:number[]}>()
  const temp=new T.Object3D()
  function add(x:number,y:number,z:number,w:number,h:number,d:number,color:number,g:T.BufferGeometry=box,yaw=0,tilt=0){
    let batch=batches.get(g)
    if(!batch)batches.set(g,batch={m:[],colors:[]})
    temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(tilt,yaw,0,'YXZ')
    temp.updateMatrix();batch.m.push(temp.matrix.clone());batch.colors.push(color)
  }
  const cream=0xede0bd,wood=0x79462b,iron=0x363d3a,teal=0x246960
  const cloth=[0x317f70,0xb34b36,0xd79a42,0x34546a,0xb15558,0xf1dcb4]
  const plaster=[0xe7cdb1,0xd7b489,0xd9d5c0,0xdeb59d,0xc8c8ae]
  const trades=['Peştemal','Kumaş','Bornoz','Havlu','Perde','Nevresim','Ev Tekstili']
  const names=['İki Mekik','Ak Pınar','Yedi İplik','Çifte Çınar','Meltem','Gün Işığı','Kırk Tel']
  const counts=trades.map(()=>0)
  const textures=new Map<string,T.CanvasTexture>()
  function sign(name:string,x:number,z:number,a:number){
    let map=textures.get(name)
    if(!map){
      const el=document.createElement('canvas');el.width=512;el.height=80
      const ctx=el.getContext('2d')!
      ctx.fillStyle='#ffefc8';ctx.font='bold 48px Georgia, serif';ctx.textAlign='center'
      ctx.fillText(name,256,58,480)
      map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;textures.set(name,map)
    }
    const m=new T.Mesh(new T.PlaneGeometry(4.5,.72),new T.MeshBasicMaterial({map,transparent:true}))
    m.position.set(x,3.87,z);m.rotation.y=a;scene.add(m)
  }
  // Local axes along each shop front. All solid footprints share the floor query.
  function shop(x:number,z:number,q:number,index:number){
    const a=q*PI/2,c=Math.round(cos(a)),s=Math.round(sin(a))
    const part=(u:number,y:number,v:number,w:number,h:number,d:number,col:number,g:T.BufferGeometry=box,t=0)=>
      add(x+c*u+s*v,y,z-s*u+c*v,w,h,d,col,g,a,t)
    const solid=(v:number,w:number,d:number,h:number,stall=false)=>{
      const area=[x+s*v,z+c*v,c?w:d,c?d:w,h]
      walls.push(area)
      if(stall)stalls.push(area)
    }
    const n=1+Math.floor(random()*3),height=n*2.91+4.4
    const tone=cloth[index%5],kind=index%trades.length
    part(0,height/2,-3,5.99,height,6,plaster[index%5])
    solid(-3,6,6,height)
    part(0,height,-3,6.25,.34,6.6,0x994e39)
    part(0,height+.32,-3,5.8,.32,6,0xb36040)
    for(let i=0;i<n;i++){
      const y=5.81+i*2.91
      part(0,y-1.32,.08,6,.21,.39,cream)
      for(const u of [-1.38,1.38]){
        part(u,y,.09,2.19,1.94,.18,wood)
        part(u,y,.19,1.97,1.76,.06,random()>.4?0x4b6166:0x84999b,glass)
        part(u,y,.25,.083,1.84,.08,cream)
        part(u,y+.51,.25,2,.07,.07,cream)
        part(u,y-.97,.22,2.36,.14,.55,cream)
      }
      if(index%3===0){
        part(0,y-1.25,.6,5.5,.18,1.37,cream)
        part(0,y-.38,1.24,5.5,.065,.067,iron)
        for(let j=-10;j<=10;j++)part(j*.26,y-.83,1.24,.034,.9,.034,iron)
      }
    }
    part(0,1.68,.06,5.8,3.33,.17,0x293336,glass)
    for(const u of [-2.83,-.78,.78,2.83])part(u,1.74,.22,.14,3.47,.22,wood)
    part(0,3.86,.18,5.88,.86,.36,index%2?teal:wood)
    const brand=names[(kind+counts[kind]++)%names.length]
    sign(brand+' '+trades[kind],x+s*.37,z+c*.37,a)
    part(0,.065,.83,6,.13,1.68,0xa8a394)
    const rolling=x===10&&z===-6
    if(rolling){
      const awning=new T.Group()
      awning.name='awning';awning.position.set(x,3.4,z);awning.rotation.y=a;scene.add(awning)
      for(let j=0;j<14;j++){
        const stripe=new T.Mesh(box,new T.MeshStandardMaterial({color:j%2?cream:tone}))
        stripe.scale.set(.42,.07,2.35);stripe.position.set((j-6.5)*.42,-.33,1.18);stripe.rotation.x=.29
        awning.add(stripe)
      }
    }
    for(let i=0;!rolling&&i<14;i++){
      const u=(i-6.5)*.42,col=i%2&&index%3?cream:tone
      part(u,3.07,1.18,.424,.065,2.34,col,box,.29)
      part(u,2.64,2.28,.422,.21,.05,col)
      part(u,2.54,2.28,.42,.22,.058,col,globe)
    }
    if(!rolling)for(const u of [-2.8,2.8])part(u,2.8,1.24,.046,.06,2.15,iron,box,-.13)
    for(const u of [-1.82,1.82]){
      for(let k=0;k<4;k++){
        part(u,.55+k*.5,.46,1.94,.076,.55,wood)
        for(let j=0;j<3;j++){
          const offset=u+(j-1)*.61
          for(let l=0;l<2;l++)part(offset,.69+k*.5+l*.183,.46,.58,.179,.53,cloth[(j+k+index+l)%6],fold)
        }
      }
    }
    // Keep the original facade and tree random sequence after removing produce.
    if(index%4===2&&index%5!==4)for(let j=0;j<96;j++)random()
    if(index%5===4)return
    solid(1.63,3.74,1.08,1.23,true)
    for(const u of [-1.65,1.65])part(u,.48,1.63,.14,.93,.83,wood)
    part(0,.9,1.63,3.74,.14,1.08,wood)
    part(0,.58,2.08,3.67,.57,.06,tone)
    const fabric=(j:number)=>cloth[(j+index)%cloth.length]
    if(kind===1){
      for(let j=0;j<9;j++){
        const u=(j-4)*.39,h=1.02+.13*(j%3)
        part(u,.97+h/2,1.29,.37,h,.37,fabric(j),tube)
        part(u,1+h,1.29,.13,.065,.13,wood,tube)
        part(u,1.15,1.87,.354,.94,.354,fabric(j+1),tube,PI/2)
        part(u,1.15,2.345,.1,.025,.1,cream,tube,PI/2)
      }
    }else{
      const bundles=kind===5||kind===6
      const stacks=bundles?4:6,step=3.56/stacks
      for(let j=0;j<stacks;j++)for(let k=0;k<(bundles?2:4);k++){
        const u=(j+.5)*step-1.78,h=bundles?.23:.105,y=.97+h*(k+.5)
        part(u,y,1.73,step-.025,h,.84,fabric(j+Math.floor(k/2)),fold)
        part(u,y,2.152,bundles?.21:step-.06,bundles?h:.025,.01,cream)
      }
      part(0,2.57,.94,3.82,.046,.046,iron)
      for(const u of [-1.86,1.86])part(u,1.76,.94,.04,1.65,.04,iron)
      if(kind===2){
        for(let j=-1;j<=1;j++){
          const u=j*1.16,col=fabric(j+1)
          part(u,2.5,.94,.035,.18,.035,iron)
          part(u,2.4,.94,.89,.06,.08,wood)
          part(u,1.91,.94,.66,1.03,.21,col,fold)
          for(const dir of [-1,1]){
            part(u+dir*.414,2.05,.94,.194,.73,.2,col,fold)
            part(u+dir*.1,2.22,1.051,.095,.44,.042,cream,fold)
          }
          part(u,1.92,1.054,.68,.074,.046,cream)
          part(u+.08,1.77,1.077,.074,.29,.035,cream)
        }
      }else if(kind===4){
        for(let j=0;j<32;j++)part((j-15.5)*.107,1.98,.94,.154,1.17,.19,j<10||j>21?tone:cream,tube)
      }else{
        for(let j=0;j<5;j++){
          const u=(j-2)*.708
          part(u,1.99,.94,.65,1.18,.077,fabric(j),fold)
          for(const y of [1.49,1.55,2.45])part(u,y,.981,.64,.028,.015,cream)
        }
      }
    }
  }
  // Recessed forecourt with three narrow passages towards Kaleiçi.
  for(const side of [-1,1]){
    for(const i of [-1,1])shop(side*10,i*6,-side,i+3+side)
    for(let i=0;i<4;i++){
      shop(side*5,-12-i*6,-side,7+i+side)
      shop(side*5,12+i*6,-side,13+i-side)
      shop(side*(19+6*i),-5,0,i+4+side)
      shop(side*(19+6*i),5,2,i+7-side)
    }
    shop(side*13,-9,0,7+side)
    shop(side*13,9,2,10+side)
  }
  for(const z of [-33,33])for(let j=-1;j<=1;j++)shop(6*j,z,z<0?0:2,j+6)
  for(const x of [-40,40])shop(x,0,x<0?1:-1,3)
  // Suspended shade cloth, with an open gap over the fight.
  for(const z of [-24,-15,16,24]){
    for(let j=-4;j<=4;j++){
      add(j*1.1,5.3-.053*j*j,z,1.13,.055,5.6,0x438d82,box,PI/2,.095*j)
    }
    add(0,4.36,z,10,.044,.045,iron)
  }
  for(const side of [-1,1]){
    const x=side*5.45,z=side*3.1
    add(x,.26,z,1.98,.52,1.98,0xa58e72,tube)
    add(x,2.52,z,.44,4.8,.44,wood,tube)
    walls.push([x,z,1.93,1.93,6])
    for(let i=0;i<48;i++){
      const r=random()*3.28
      add(x+cos(i)*r,6+random()*1.7-r*.42,z+sin(i)*r,2.47,2.03,2.55,[0x516633,0x728747,0x889a4f][i%3],leaf,i,i)
    }
    // Freestanding textile carts also serve as cover.
    const X=side*3.45,Z=-side*1.8
    const cart=[X,Z,1.24,2.38,1.32]
    stalls.push(cart);walls.push(cart)
    add(X,.62,Z,1.22,.63,2.36,wood)
    for(const j of [-1,1])for(const k of [-1,1])
      add(X+j*.59,.33,Z+k*.82,.62,.09,.62,iron,tube,PI/2,PI/2)
    for(let j=0;j<5;j++)for(let k=0;k<3;k++)
      add(X,.99+k*.13,Z+(j-2)*.45,1.11,.122,.42,cloth[(j+k)%6],fold)
  }
  // Bayramyeri mosque behind the western street frontage.
  add(-21,6,-13,13,12,14,cream)
  add(-21,12,-13,13,10,13,0x748285,globe)
  add(-17,12,-9,1.46,24,1.46,cream,tube)
  add(-17,19,-9,2.94,1,2.94,cream,tube)
  add(-17,26,-9,1.8,5,1.8,iron,cone)
  const plasterMat=new T.MeshStandardMaterial({roughness:.84})
  const cotton=new T.MeshStandardMaterial({roughness:1})
  const paneMat=new T.MeshStandardMaterial({roughness:.29})
  for(const [g,{m,colors}] of batches){
    const mesh=new T.InstancedMesh(g,g===fold?cotton:g===glass?paneMat:plasterMat,m.length)
    m.forEach((matrix,i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(colors[i]))})
    mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
  }
  const paving=new T.MeshStandardMaterial({roughness:.95})
  paving.onBeforeCompile=s=>{
    s.uniforms.grain={value:grain}
    s.fragmentShader='uniform sampler2D grain;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=(cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz).xz;
      vec2 tile=p*vec2(1.8,3.);
      tile.x+=.5*mod(floor(tile.y),2.);
      vec2 edge=abs(fract(tile)-.5);
      vec2 seam=smoothstep(vec2(.464),.5+fwidth(p*vec2(1.8,3.)),edge);
      float grit=texture2D(grain,p*.23).g+texture2D(grain,p*.025).r;
      float tone=texture2D(grain,(floor(tile)+.5)/256.).b;
      diffuseColor.rgb=vec3(.47,.414,.344)*(.7+.21*tone+.16*grit-.4*max(seam.x,seam.y));
    `)
  }
  const ground=new T.Mesh(new T.PlaneGeometry(130,130),paving)
  ground.rotation.x=-PI/2;ground.receiveShadow=true;scene.add(ground)
  function floor(x:number,z:number){
    for(const [u,v,w,d,h] of walls)if(abs(x-u)<w*.5+.2&&abs(z-v)<d*.5+.2)return h
    return 0
  }
  function cameraDistance(a:T.Vector3,b:T.Vector3){
    const len=a.distanceTo(b)
    for(let t=.03;t<=1;t+=.03){
      const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t
      for(const [u,v,w,d,h] of walls){
        const pad=h>6&&y>2.35?2.4:.22
        if(y<h+.2&&abs(x-u)<w*.5+pad&&abs(z-v)<d*.5+pad)return Math.max(.65,t*len-.25)
      }
    }
    return len
  }
  return {scene,floor,stalls,cameraDistance,x:0,z:5.5,yaw:0,pitch:.19,bounds:[-37,37,-30,30],
    dispose(){textures.forEach(t=>t.dispose())}}
}
