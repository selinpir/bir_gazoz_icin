import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function masonry(scene:T.Group,grain:T.Texture,random:()=>number,capacity=3900){
  // World-space limestone grain shared by the instanced masonry and hillside.
  const stone=new T.MeshStandardMaterial({roughness:.91})
  stone.onBeforeCompile=shader=>{
    shader.uniforms.grain={value:grain}
    shader.vertexShader='varying vec3 rock;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      vec4 coord=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        coord=instanceMatrix*coord;
      #endif
      rock=(modelMatrix*coord).xyz;
      #include <project_vertex>`)
    shader.fragmentShader='varying vec3 rock;uniform sampler2D grain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uv=rock.xz+rock.y*vec2(.53,-.86);
      float stain=texture2D(grain,uv*.006).r;
      vec3 pores=texture2D(grain,uv*.16).rgb;
      float grainy=texture2D(grain,uv*.041).g;
      float chips=texture2D(grain,uv*.096).b;
      float patina=smoothstep(.56,.93,stain*.58+grainy*.34+chips*.08);
      diffuseColor.rgb*=1.-.24*smoothstep(.75,.94,chips);
      diffuseColor.rgb*=.74+.27*stain+.19*grainy+.14*pores.b;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.137,.077),patina*.6);
      diffuseColor.rgb*=1.-.22*smoothstep(.74,.92,pores.r);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      normal=normalize(normal+(pores-.5)*.23);`)
  }
  // Instance batches avoid a draw call for every stone.
  const dummy=new T.Object3D()
  function batch(geometry:T.BufferGeometry,count:number,material=stone){
    const mesh=new T.InstancedMesh(geometry,material,count)
    mesh.castShadow=mesh.receiveShadow=true
    mesh.count=0
    scene.add(mesh)
    return (x:number,y:number,z:number,w:number,h:number,d:number,tint:number,yaw=0,tilt=0)=>{
      dummy.position.set(x,y,z)
      dummy.scale.set(w,h,d)
      dummy.rotation.set(0,yaw,tilt,'YXZ')
      dummy.updateMatrix()
      mesh.setMatrixAt(mesh.count,dummy.matrix)
      mesh.setColorAt(mesh.count++,new T.Color(tint).multiplyScalar(.79+random()*.3))
    }
  }
  const block=batch(new RoundedBoxGeometry(1,1,1,1,.043),2900)
  const seat=batch(new T.BoxGeometry(),capacity)
  const shaft=new T.CylinderGeometry(.47,.5,1,22,4)
  const vertices=shaft.getAttribute('position')
  for(let i=0;i<vertices.count;i++){
    const chip=.973+.027*Math.sin(i*1.51)
    vertices.setX(i,vertices.getX(i)*chip)
    vertices.setZ(i,vertices.getZ(i)*chip)
  }
  shaft.computeVertexNormals()
  const drum=batch(shaft,800)
  const shrub=batch(new T.IcosahedronGeometry(1,1),1000,new T.MeshStandardMaterial({roughness:1}))
  const marble=0xead5b6,ochre=0xc8a579,buff=0xd7b993
  const walls:number[][]=[]
  function obstacle(x:number,z:number,w:number,d:number,top:number){
    walls.push([x-w/2,x+w/2,z-d/2,z+d/2,top])
  }
  function column(x:number,y:number,z:number,h:number,r:number,intact:boolean){
    block(x,y+.13,z,r*2.8,.26,r*2.8,buff)
    drum(x,y+.31,z,r*2.35,.14,r*2.35,marble)
    const n=Math.ceil(h/1.2)
    for(let k=0;k<n;k++)drum(x,y+.36+(k+.5)*h/n,z,2*r,h/n-.008,2*r,marble,0,k===n-1&&!intact?.075:0)
    if(intact){
      drum(x,y+h+.43,z,r*2.6,.17,r*2.6,buff)
      block(x,y+h+.59,z,2.86*r,.16,2.86*r,marble)
    }
    obstacle(x,z,r*2.3,r*2.3,y+h+.5)
  }
  return {stone,batch,block,seat,drum,shrub,marble,ochre,buff,walls,obstacle,column}
}
