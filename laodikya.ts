import * as T from 'three'
import {masonry} from './masonry'

// OSM 164857515. -Z follows Syria Street WNW. The church (368492136)
// and Temple A (356071719) are on the north side. Distances compressed.
export function create(grain:T.Texture,_time:{value:number}){
  const scene=new T.Group()
  let seed=413
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const {PI,cos,sin,abs,hypot}=Math
  const {stone,batch,block,seat,drum,shrub,marble,ochre,buff,walls,obstacle,column}=masonry(scene,grain,random,1800)
  const ivory=0xf3e7ce,grey=0xb6ab96
  function land(x:number,z:number){
    const r=hypot(x,z)
    return -.15+T.MathUtils.smoothstep(r,70,255)*(43+17*sin(x*.047)+9*cos(z*.064)+6*sin(x*.1-z*.068))
  }
  const terrain=new T.PlaneGeometry(760,760,158,158).rotateX(-PI/2)
  const p=terrain.attributes.position,colors=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)
    p.setY(i,land(x,z))
    colors.push(...new T.Color(hypot(x,z)>110?0x8e927c:random()<.36?0xb7a268:0xd0ae81).toArray())
  }
  terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  terrain.computeVertexNormals()
  const earth=stone.clone();earth.vertexColors=true;earth.onBeforeCompile=stone.onBeforeCompile
  const ground=new T.Mesh(terrain,earth);ground.receiveShadow=true;scene.add(ground)
  function ruin(x:number,z:number,rows:number,across=false){
    const w=across?1.33:.75,d=across?.75:1.33
    for(let i=0;i<rows;i++)
      block(x,.21+i*.47-.13,z,w-.025,.465,d-.025,i%3?buff:ochre,random()*.046,.018*random())
    obstacle(x,z,w,d,rows*.47-.15)
  }
  // Broad slab pavement, drainage channels and raised porticoes.
  for(let i=0;i<96;i++){
    const z=(i-48)*1.2
    let edge=-4.3
    for(let j=0;j<7;j++){
      const end=j===6?4.3:-4.3+(j+1)*1.228+.28*sin(i*2.47+j*5.1)
      seat((edge+end)/2,-.137,z,end-edge-.018,.267+random()*.012,1.18,j%3?0xdacdb9:0xe2d4c0)
      edge=end
    }
    for(const s of [-1,1]){
      seat(s*4.57,-.06,z,.46,.16,1.18,grey)
      seat(s*6.26,-.039,z,2.83,.304,1.18,buff)
      const crossing=abs(z-15)<3.4||abs(z+10)<4.2
      if(crossing)continue
      if(i%3===0){
        const full=random()>.38||abs(z-25)<7
        const h=full?4.64:.34+random()*2.4
        column(s*5.34,.1,z,h,.323,full)
        if(full){
          for(let j=0;j<8;j++){
            const a=j*PI/4
            drum(s*5.34+.32*cos(a),h+.46,z+.32*sin(a),.16,.34,.16,ivory,a,.27)
          }
          block(s*5.34,h+.91,z,1.08,.19,1.04,ivory)
        }
      }
      if(s<0||z>32||z< -26){
        if(i%5!==0)ruin(s*8.17,z,1+Math.floor(random()*4))
        if(i%6===0)for(let j=0;j<4;j++)ruin(s*(9.2+j*1.34),z,1+Math.floor(random()*3),true)
      }
    }
  }
  // A narrow path turns north from the colonnade to the west narthex.
  for(let i=0;i<22;i++)for(let j=-1;j<=1;j++){
    const x=i<6?8.19+i:13.19+j,z=i<6?15+j:20-i
    seat(x,-.11,z,.98,.22,.98,marble)
  }
  for(let i=0;i<16;i++)for(let j=-1;j<=1;j++)seat(14.19+i,-.11,-1+j,.98,.22,.98,marble)
  for(let j=-1;j<=1;j++)seat(29+j,-.11,1,.98,.22,1.1,marble)
  // Temple A terrace, a partial row of standing columns and dislodged lintels.
  for(let j=0;j<6;j++){
    seat(18+j*.32,-.16+j*.135,-11,16-j*.64,.29,19-j*.64,marble)
    obstacle(18+j*.32,-11,16-j*.64,19-j*.64,j*.135-.015)
  }
  for(let j=0;j<6;j++){
    const z=-17.4+2.55*j
    column(14,.66,z,j===1?1.87:6.2,.45,j!==1)
    if(j>2)block(14,7.8,z,1.37,.58,2.53,ivory)
    if(j>2)block(14,8.19,z,1.57,.21,2.53,buff)
    ruin(28,z,2)
  }
  // The excavated church has five lateral apses on either side, plus the
  // eastern sanctuary. The modern lightweight shelter is separate from the ruins.
  const cx=29,cz=15
  const steel=batch(new T.BoxGeometry(),160,new T.MeshStandardMaterial({color:0x586367,metalness:.38}))
  const roof=batch(new T.BoxGeometry(),2,new T.MeshStandardMaterial({transparent:true,opacity:.38,depthWrite:false,roughness:.32}))
  const mosaic=new T.MeshStandardMaterial({roughness:.85})
  mosaic.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 tile;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntile=position.xy;')
    s.fragmentShader='varying vec2 tile;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=floor(tile*18.)/18.;
      vec2 q=abs(fract(p/2.)-.5);
      float ring=abs(length(q)-.34);
      float border=min(10.-abs(p.x),14.-abs(p.y));
      vec3 col=mix(vec3(.57,.46,.31),vec3(.28,.082,.037),step(.76,q.x+q.y));
      if(ring<.034||abs(q.x-q.y)<.024||border<.61)col=vec3(.12,.14,.125);
      if(border<.42&&border>.16)col=vec3(.53,.34,.16);
      diffuseColor.rgb=col*(.82+.18*step(.08,min(fract(tile.x*18.),fract(tile.y*18.))));
    `)
  }
  const tiles=new T.Mesh(new T.PlaneGeometry(20,28),mosaic)
  tiles.rotation.x=-PI/2;tiles.position.set(cx,.025,cz);tiles.receiveShadow=true;scene.add(tiles)
  function apse(x:number,z:number,angle:number,r:number){
    for(let j=0;j<12;j++){
      const a=angle+PI*((j+.5)/12-.5),X=x+r*cos(a),Z=z+r*sin(a)
      const rows=Z<2.5?2:4
      for(let k=0;k<rows;k++)block(X,.16+k*.405,Z,.64,.397,PI*r/12,marble,-a)
      obstacle(X,Z,.77,.77,rows*.405-.04)
    }
  }
  for(const side of [-1,1]){
    for(let j=0;j<5;j++){
      const z=cz+(j-2)*5.6
      apse(cx+side*10,z,side>0?0:PI,2.33)
      for(let k=0;k<4;k++)block(cx+side*4.66,.415+k*.85,z,1.43,.84,1.36,buff)
      obstacle(cx+side*4.66,z,1.52,1.52,3.42)
      if(!(side<0&&j===2)){
        const X=cx+side*13
        steel(X,3.22,z,.21,6.66,.21,0xffffff)
        obstacle(X,z,.48,.48,6.5)
      }
    }
    for(let j=0;j<6;j++)for(const sign of [-1,1])
      ruin(cx+side*(3.72+j*1.32),cz+sign*14,sign<0?2:3,true)
    const tilt=-side*.115
    roof(cx+side*7,7.31,cz+1,14.15,.11,34,0xb0d7db,0,tilt)
    for(let j=-4;j<=4;j++)steel(cx+side*7,7.23,cz+1+j*4,14.17,.18,.14,0xffffff,0,tilt)
    for(let j=1;j<=5;j++)steel(cx+side*j*2.74,8.07-j*.318,cz+1,.14,.18,34,0xffffff)
  }
  apse(cx,cz+14,PI/2,3.23)
  for(let j=0;j<4;j++)seat(cx,.065+j*.12,cz+15.9-j*.31,4.36,.14,.32,ivory)
  for(let i=0;i<410;i++){
    const x=random()*153-77,z=random()*140-71
    if(abs(x)<16||x>0&&x<45&&z> -25&&z<35)continue
    const h=.23+random()*.77
    if(i%4===0)ruin(x,z,1+Math.floor(random()*3),true)
    else shrub(x,land(x,z)+.08,z,h,h*.79,h*.91,i%2?0x878243:0x626937)
  }
  function floor(x:number,z:number){
    let h=abs(z)<58&&abs(x)<7.7?(abs(x)<4.8?0:.113):land(x,z)
    if((x>7.6&&x<13.7&&abs(z-15)<1.5)||(abs(x-13.19)<1.5&&z> -1.5&&z<15)||
       (x>13.69&&x<29.69&&abs(z+1)<1.5)||(abs(x-29)<1.5&&abs(z-1)<.55))h=0
    if(abs(x-cx)<10&&abs(z-cz)<14)h=.025
    for(const [l,r,n,s,top] of walls)if(x>=l-.11&&x<=r+.11&&z>=n-.11&&z<=s+.11)h=Math.max(h,top)
    return h
  }
  function cameraDistance(a:T.Vector3,b:T.Vector3){
    const len=a.distanceTo(b)
    for(let t=.04;t<=1;t+=.04)
      if(floor(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)+.2>a.y+(b.y-a.y)*t)return Math.max(.55,len*t-.25)
    return len
  }
  return {scene,floor,cameraDistance,x:0,z:23,yaw:0,pitch:.18,bounds:[-31,47,-55,54]}
}
