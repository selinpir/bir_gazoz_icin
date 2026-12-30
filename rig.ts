import * as T from 'three'



const {sin,cos,PI,acos,atan2,hypot}=Math
const {clamp,damp,smoothstep}=T.MathUtils
export type Floor=(x:number,z:number)=>number
export async function loadRig(model:"traveller"|"calcite"|"veteran"|"boxer"|"merchant"|"hermit"|"emperor"|"student"|"scholar",grain:T.Texture){
  const large=model==='calcite'
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
  const {scene:root}=await new GLTFLoader().loadAsync('/'+model+'.glb')
  const bone=(name:string)=>root.getObjectByName(name) as T.Bone
  const hips=bone('hips'),spine=bone('spine'),head=bone('head')
  const rest=hips.position.y
  const legs=[-1,1].map(side=>({
    side,thigh:bone('thigh'+side),knee:bone('shin'+side),foot:bone('foot'+side),
    arm:bone('arm'+side),elbow:bone('elbow'+side),hand:bone('hand'+side),
    anchor:new T.Vector3(),planted:false,release:false,x:0,z:0,y:0,height:undefined as number|undefined
  }))
  const acting=new T.Vector4()
  const seed=model.charCodeAt(1)*.31+model.length
  root.traverse(node=>{
    if(!(node instanceof T.SkinnedMesh))return
    node.frustumCulled=false
    node.onBeforeRender=()=>{
      const t=performance.now()*.001+seed
      const blink=1-smoothstep(Math.abs(t%(3.5+seed%1)-2),.012,.106)
      const mouth=head.userData.voice||0
      acting.set(mouth,blink,Math.max(head.userData.surprise||0,mouth*.64),
        .11*sin(t*3)+blend*(.38+.47*gait)*sin(phase*PI*2))
    }
    node.receiveShadow=true
    const mat=node.material as T.MeshStandardMaterial
    if(model==='emperor'){
      mat.transparent=true;mat.opacity=.67;mat.depthWrite=false;mat.side=T.FrontSide
      mat.color.set(0xc9eeff)
      mat.emissive.set(0x294656)
      node.castShadow=false
    }
    mat.onBeforeCompile=shader=>{
      shader.uniforms.grain={value:grain}
      shader.uniforms.acting={value:acting}
      shader.uniforms.smile={get value(){return head.userData.smile||0}}
      shader.vertexShader='varying vec3 restPoint; attribute vec4 _act; uniform vec4 acting; uniform float smile;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        restPoint=position;
        transformed.y+=dot(_act.xyz,acting.xyz)*.0705556;
        if(abs(_act.x)>.001){
          transformed.y+=smile*.009*pow(min(1.,abs(position.x)*42.),2.);
          transformed.x*=1.+.23*smile-.12*acting.x;
        }
        transformed.x+=_act.w*acting.w*.07055;
        transformed.z+=abs(_act.w*acting.w)*.041;
      `)
      shader.fragmentShader='varying vec3 restPoint; uniform sampler2D grain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 uv=restPoint.xy+restPoint.z*vec2(.63,.72);
        vec3 fleck=texture2D(grain,uv*.27).rgb-.5;
        float vein=texture2D(grain,uv*.038).x-.5;
        float thread=sin(uv.x*650.)*sin(uv.y*800.)*max(0.,1.-length(fwidth(uv))*190.);
        diffuseColor.rgb*=1.+fleck.g*.16+vein*.22+thread*.034;
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=normalize(normal+fleck*.055);
      `).replace('#include <opaque_fragment>',`
        // Soft ink edges and three light bands in the existing skin pass.
        vec3 keyDir=mat3(viewMatrix)*normalize(vec3(-82.,87.,47.));
        float key=dot(normal,keyDir);
        float band=.62+.32*smoothstep(-.12,.01,key)+.19*smoothstep(.59,.7,key);
        vec3 paint=diffuseColor.rgb*mix(vec3(.54,.52,.74),vec3(1.24,1.11,.96),smoothstep(-.12,.01,key));
        outgoingLight=mix(outgoingLight*band,paint,.31)+totalEmissiveRadiance*.25;
        float edge=abs(dot(normal,normalize(vViewPosition)));
        float ink=1.-smoothstep(.09,.22+min(fwidth(edge),.13),edge);
        outgoingLight=mix(outgoingLight,vec3(.018,.014,.036),ink*.84);
        #include <opaque_fragment>
      `)
    }
  })
  const hero=model==='traveller'
  let phase=0,blend=0,elapsed=0,baseY=0,gait=0,duck=0
  const heading=new T.Vector3()
  const last=new T.Vector3(),delta=new T.Vector3(),local=new T.Vector3()
  const legLength=-legs[0].knee.position.y
  // Two-link leg solve. The supporting foot stays in world space until toe-off.
  function pose(dt:number,actor:T.Group,floor:Floor,air:number,landing:number,run:number,crouch:number,stepSound:()=>void,grounded=true){
    const p=actor.position,angle=actor.rotation.y
    const sy=sin(angle),cy=cos(angle)
    if(!elapsed){last.copy(p);baseY=p.y}
    elapsed+=dt
    delta.subVectors(p,last);last.copy(p)
    const travel=hypot(delta.x,delta.z)
    const pace=travel/Math.max(.001,dt)
    if(hero){
      gait=damp(gait,run,16,dt)
      run=gait
      duck=damp(duck,crouch,25,dt)
      baseY=grounded?clamp(damp(baseY,p.y,26,dt),p.y-.095,p.y+.065):p.y
      if(pace>.02){
        heading.x=damp(heading.x,delta.x/travel,27,dt)
        heading.z=damp(heading.z,delta.z/travel,27,dt)
      }
    }
    const cycle=large?2.04:1.46+run*.86
    blend=damp(blend,Math.min(1,pace*1.45)*(1-air),16,dt)
    phase+=travel/cycle*(hero?1-air:1)
    const bob=blend*cos(4*PI*(hero?phase+.048*run:phase))
    const idle=sin(elapsed*2.65)
    const lower=landing*.12+(hero?duck:crouch)
    hips.position.y=rest-(large?.068:.05)-lower-bob*.028+idle*.006
    if(hero)hips.position.y+=baseY-p.y-.023*blend
    hips.rotation.set(0,0,0)
    spine.rotation.set(-.04-.11*run*blend-lower*.6,.105*blend*cos(2*PI*phase),.017*idle)
    head.rotation.set(-spine.rotation.x*.57,-spine.rotation.y*.69,0)
    const forward=hero?-(heading.x*sy+heading.z*cy):travel>0?-(delta.x*sy+delta.z*cy)/travel:1
    const lateral=hero?heading.x*cy-heading.z*sy:travel>0?(delta.x*cy-delta.z*sy)/travel:0
    const hipTarget=hips.position.y,stance=hero?.42-run*.165:.45-run*.155
    for(const limb of legs){
      const {side,thigh,anchor}=limb
      const t=(phase+(side===1?.5:0))%1
      const swing=smoothstep(t,stance,1)
      const reach=cycle*(t<stance?stance/2-t:stance*(swing-.5))*blend
      const offset=thigh.position.x
      let x=offset+reach*lateral,z=-reach*forward
      const plant=t<stance&&grounded&&air<.05&&blend>.18&&pace>.2
      if(plant&&!limb.planted){
        anchor.set(p.x+x*cy+z*sy,0,p.z+z*cy-x*sy)
        stepSound()
      }
      limb.release=hero&&grounded&&t>=stance&&t<stance+.065&&(limb.planted||limb.release)
      limb.planted=plant
      if(plant||limb.release){
        local.subVectors(anchor,p)
        const hold=hero?smoothstep(blend,.18,.75)*(1-smoothstep(t,stance,stance+.065)):1
        x+=hold*(local.x*cy-local.z*sy-x)
        z+=hold*(local.z*cy+local.x*sy-z)
      }
      let ground=air<.96?clamp(floor(p.x+x*cy+z*sy,p.z+z*cy-x*sy)-p.y,-.15,.225):0
      const rise=Math.sin(PI*swing)*blend*(.135+.17*run)
      if(hero){
        limb.height=limb.height===undefined||plant?ground:damp(limb.height,ground,32,dt)
        ground=limb.height
      }
      limb.x=x-offset
      limb.z=z
      limb.y=(large?.2:.09)+ground+rise
      // Keep the support leg inside its reach instead of snapping to full extension.
      if(hero&&grounded){
        const reachY=Math.sqrt(Math.max(0,(2*legLength-.005)**2-limb.x**2-z**2))
        hips.position.y=Math.min(hips.position.y,Math.max(hipTarget-.12,limb.y+reachY))
      }
    }
    for(const {side,thigh,knee,foot,arm,elbow,x,y,z} of legs){
      const t=(phase+(side===1?.5:0))%1
      const down=Math.max(.25,hips.position.y-y)
      const bend=acos(clamp(hypot(x,down,z)/(legLength*2),.12,1))
      const thighAngle=atan2(-z,hypot(down,x))+bend
      thigh.rotation.set(thighAngle*(1-air)+(.64+side*.41)*air,0,atan2(x,down)*(1-air),'ZXY')
      knee.rotation.x=-2*bend*(1-air)-(.93-side*.24)*air
      foot.rotation.set(-thigh.rotation.x-knee.rotation.x-.24*air,0,-thigh.rotation.z)
      const motion=cos(2*PI*(t-stance/2+.25))*blend*forward
      arm.rotation.set(-.1-motion*(.45+.24*run)-air*side*.68,0,side*(.075+.31*air))
      elbow.rotation.x=.15+blend*(.18+.62*run)+.26*air
    }
  }
  // Layer a short gesture over the planted pose, never over an attack.
  let still=0
  function idle(dt:number,waiting:boolean){
    if(!waiting||blend>.08){still=0;return}
    still+=dt
    const t=(still+(hero?0:1.9))%8
    const a=smoothstep(t,2,2.7)*(1-smoothstep(t,3.65,4.35))
    const left=legs[0],right=legs[1]
    head.rotation.y+=.19*a
    spine.rotation.z+=.035*a
    if(hero){hips.rotation.z=.034*a;spine.rotation.z-=.082*a}
    if(hero||model==='student'||model==='scholar'){
      // Tuck hair behind the ear or rub tired eyes.
      right.arm.rotation.set(1.48*a,0,.075+.31*a)
      right.elbow.rotation.x+=2.22*a
      right.arm.rotation.y=(hero?.36:.95)*a
      head.rotation.x-=(hero?.09:.29)*a
      head.rotation.z+=.14*a
    }else if(model==='veteran'){
      spine.rotation.x-=.47*a
      head.rotation.x-=.2*a
    }else if(model==='hermit'){
      for(const l of legs)l.arm.rotation.z+=l.side*1.63*a
      spine.rotation.z+=.16*a
    }else if(model==='merchant'){
      right.arm.rotation.y=.65*a
      right.elbow.rotation.x+=1.38*a
      head.rotation.x-=.31*a
    }else if(large||model==='boxer'){
      left.arm.rotation.y=-1.08*a
      left.arm.rotation.x+=.84*a
      left.elbow.rotation.x+=(1.17+.17*sin(10*t))*a
      spine.rotation.y+=.18*a
    }else head.rotation.y-=.64*a
  }
  return {root,hips,spine,head,legs,pose,idle}
}
export type Rig=Awaited<ReturnType<typeof loadRig>>
