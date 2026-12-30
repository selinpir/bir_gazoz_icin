import {entrance} from './entrances'
import {story} from './story'
import {emperor,emperorMoves} from './emperor'
import {hermit,hermitMoves} from './hermit'
import {merchant,merchantMoves} from './merchant'
import {boxer,boxerMoves} from './boxer'
import * as T from 'three'
import type {Rig,Floor} from './rig'
import {veteran,veteranMoves} from './veteran'
import {fx} from './foley'
import {subtitles} from './dialogue'

type Arena={stalls?:number[][],bounds:number[],scene:T.Group,floor:Floor,x:number,z:number,yaw:number}
const {sin,cos,PI,hypot,atan2}=Math
const {clamp,smoothstep,damp}=T.MathUtils
export const student={
  name:'Bitmeyen Tez Öğrencisi',hp:240,power:12,speed:2.6,alert:6,reach:1.2,retreat:.5,
  ...story.student
}
// Give each side several exchanges before a duel is decided.
const damageScale=.36
export const limeKing={
  name:'Kireç Kralı',hp:190,power:20,speed:2.05,alert:4.7,
  reach:1.76,retreat:.79,
  ...story.king
}

// One reused strip follows the slope. Collision uses the same expanding radius.
function shockwave(arena:Arena){
  const count=36,geometry=new T.PlaneGeometry(1,1,count,1)
  const points=geometry.getAttribute('position')
  const material=new T.MeshBasicMaterial({color:0xc4ab85,transparent:true,side:T.DoubleSide,depthWrite:false})
  const ring=new T.Mesh(geometry,material)
  ring.frustumCulled=false
  ring.visible=false
  arena.scene.add(ring)
  const origin=new T.Vector3()
  let radius=0,passed=false
  const speed=6.4
  return {
    start(at:T.Vector3){
      origin.copy(at);radius=0;passed=false;ring.visible=true
    },
    get passed(){return passed},
    stop(){ring.visible=false},
    remaining(p:T.Vector3){
      return !ring.visible||passed?Infinity:(Math.hypot(p.x-origin.x,p.z-origin.z)-radius-.29)/speed
    },
    beforeImpact(distance:number){return Math.max(0,distance-.29)/speed},
    update(dt:number,p:T.Vector3){
      if(!ring.visible)return false
      radius+=dt*speed
      for(let i=0;i<=count;i++){
        const t=2*Math.PI*i/count,dx=Math.sin(t),dz=Math.cos(t)
        const x=origin.x+radius*dx,z=origin.z+radius*dz
        const y=arena.floor(x,z)+.086+sin(i*13)*.04
        points.setXYZ(i,x,y,z)
        points.setXYZ(i+count+1,x+.29*dx,y+.09,z+.29*dz)
      }
      points.needsUpdate=true
      material.opacity=Math.min(.61,Math.max(0,8-radius))
      if(radius>=8)ring.visible=false
      if(!passed&&Math.hypot(p.x-origin.x,p.z-origin.z)<=radius+.29){
        passed=true
        return p.y-arena.floor(p.x,p.z)<.32
      }
      return false
    }
  }
}

// One short burst pool shared by impacts, the ground strike and the fall.
function debris(scene:T.Group){
  const dust=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshStandardMaterial({color:0xe4d0b3,transparent:true,depthWrite:false}),26)
  const dummy=new T.Object3D(),origin=new T.Vector3()
  dust.frustumCulled=false;dust.visible=false
  scene.add(dust)
  let age=0,power=1
  return {
    burst(point:T.Vector3,strength:number){
      origin.copy(point);age=0;power=strength;dust.visible=true
    },
    update(dt:number){
      if(!dust.visible)return
      age+=dt
      if(age>.47){dust.visible=false;return}
      dust.material.opacity=.81*(1-age/.47)
      for(let i=0;i<dust.count;i++){
        const t=2.4*i,r=age*(.67+i%5*.42)*power
        dummy.position.set(origin.x+cos(t)*r,origin.y+age*(i%6*.58+.32)-5*age*age,origin.z+sin(t)*r)
        dummy.rotation.set(i,t+age*6,age*7)
        dummy.scale.setScalar((i%3?.027:.06+age*.14)*power)
        dummy.updateMatrix();dust.setMatrixAt(i,dummy.matrix)
      }
      dust.instanceMatrix.needsUpdate=true
    }
  }
}

// Active time is only the interval during which the moving fist can hit.
const strikes=[
  {wind:.135,active:.104,end:.41,damage:17,side:1,step:.39},
  {wind:.155,active:.116,end:.46,damage:21,side:-1,step:.34},
  {wind:.24,active:.14,end:.69,damage:32,side:1,step:.49},
  {wind:.39,active:.156,end:.94,damage:42,side:-1,step:.62}
]
const point=new T.Vector3(),centre=new T.Vector3(),sweep=new T.Line3()
// Sweep a fist sphere between bone samples against overlapping torso and head spheres.
function bodySweep(last:T.Vector3,end:T.Vector3,target:Rig,base:number,weapon:number){
  sweep.set(last,end)
  for(const node of [target.hips,target.spine,target.head]){
    node.getWorldPosition(centre)
    if(node===target.spine)centre.y+=base>.5?.27:.17
    const radius=(node===target.head?base*.79:base)+weapon
    if(centre.distanceToSquared(sweep.closestPointToPoint(centre,true,point))<radius*radius)return true
  }
  return false
}
export function startFight(arena:Arena,player:T.Group,hero:Rig,king:Rig,enemy:typeof limeKing|typeof veteran|typeof boxer|typeof merchant|typeof hermit|typeof emperor|typeof student,rematch:boolean,save:(clean:boolean)=>void,onWin:()=>void,customer?:Rig){
  const roman=enemy===veteran,market=enemy===merchant,mountain=enemy===hermit,ghost=enemy===emperor
  const campus=enemy===student,street=enemy===boxer||market||mountain||ghost||campus,human=roman||street
  const model=king.root,p=player.position,b=model.position
  arena.scene.add(model)
  if(roman)b.set(-1,0,61)
  else if(campus)b.set(0,0,-48)
  else if(ghost)b.set(0,0,-22)
  else if(!human)b.set(35.6,0,69)
  else b.set(arena.x-5.5*sin(arena.yaw),0,arena.z-5.5*cos(arena.yaw))
  // Offset the approach so the traveller doesn't obscure the opponent.
  const distance=rematch?3.6:10,side=market?-1.3:1.3
  const sx=sin(arena.yaw),sz=cos(arena.yaw)
  p.x=b.x+distance*sx+side*sz
  p.z=b.z+distance*sz-side*sx
  p.y=arena.floor(p.x,p.z)
  const alert=rematch?3:enemy.alert
  b.y=arena.floor(b.x,b.z)
  model.rotation.y=arena.yaw+PI
  const hud=document.querySelector<HTMLElement>('#fight')!
  const message=hud.querySelector('strong')!
  const speech=subtitles(hero.head,king.head,human?.4:1.32)
  const shot=rematch?null:entrance(king,model,enemy.intro[0].id.split('.')[0],arena.scene)
  let talking=false,met=rematch
  if(customer){
    arena.scene.add(customer.root)
    customer.root.position.set(1,0,1)
    customer.root.rotation.y=PI/4
  }
  const route=document.querySelector('#route')!
  message.hidden=true
  message.textContent=''
  hud.classList.remove('locked')
  const [life,boss]=hud.querySelectorAll('meter')
  const [left,right]=hud.querySelectorAll('label span')
  const tips=document.querySelector<HTMLElement>('#attacks')!
  hud.hidden=tips.hidden=roman
  life.value=100;boss.max=boss.value=enemy.hp
  const wave=human?undefined:shockwave(arena),particles=debris(arena.scene)
  const dashMotion=new T.Vector3(),direction=new T.Vector3(),recoil=new T.Vector3(),lastHand=new T.Vector3(),lastFist=new T.Vector3()
  let awake=false,flash=0,hurt=0,death=0,intro=0,guard=0,breath=0
  let phase:'close'|'wind'|'strike'|'open'|'retreat'='close'
  let timer=0,stomp=false,chain=0,landed=false,retreats=0
  let attack=-1,elapsed=0,queued=-1,hit=false,evade=0,recover=0,caption=''
  let freeze=0,shake=0,kick=0,locked=false
  const still=new T.Vector3()
  function display(text:string){
    if(text!==caption){message.textContent=caption=text;message.hidden=!text}
  }
  function bars(){
    left.textContent='Sen  ·  '+life.value
    right.textContent=(mountain?'Cemal · Yayla Münzevisi':enemy.name)+'  ·  '+boss.value
  }
  function impact(at:T.Vector3,strong:boolean){
    freeze=strong?.071:.044
    shake=strong?.018:.009
    particles.burst(at,strong?1.1:.72)
    fx(strong&&!street?'rock':'hit')
    bars()
  }
  function damage(amount=enemy.power,push=4.8){
    if(evade>0||!life.value)return
    hurt=.43;life.value=Math.max(0,life.value-Math.round(amount*damageScale))
    attack=queued=-1
    recoil.subVectors(p,b).setY(0).normalize().multiplyScalar(push)
    impact(hero.spine.getWorldPosition(point),!street||amount>=14)
    if(roman||ghost)fx('metal')
    if(!life.value){death=0;locked=false}
  }
  const punch=new T.Quaternion(),rotation=new T.Euler()
  function begin(index:number){
    attack=index;elapsed=0;hit=false;queued=-1
    hero.legs[index===0||index===2?1:0].hand.getWorldPosition(lastHand)
  }
  function moveEnemy(dx:number,dz:number){
    if(street){
      const [west,east,north,south]=arena.bounds
      if(b.x+dx<west||b.x+dx>east||b.z+dz<north||b.z+dz>south)return false
    }
    if(roman&&(b.x+dx< -4.1||b.x+dx>3.2||Math.abs(b.z+dz-61)>15.1))return false
    const y=arena.floor(b.x+dx,b.z+dz)
    if(Math.abs(y-b.y)<.36){b.x+=dx;b.z+=dz;b.y=y;return true}
    return false
  }
  function steer(angle:number,goal:number,dt:number){
    return angle+atan2(sin(goal-angle),cos(goal-angle))*(1-Math.exp(-dt*16))
  }
  const phantom=ghost?emperorMoves(king,arena.floor,moveEnemy):null
  const monk=mountain?hermitMoves(king,arena.floor,moveEnemy):null
  const trader=market?merchantMoves(king,arena.floor,moveEnemy,arena.stalls??[]):null
  const boxerAI=enemy===boxer||campus?boxerMoves(king,arena.floor,moveEnemy,campus):null
  const veteranAI=roman?veteranMoves(king,arena.floor,moveEnemy):null
  const bladeContact=(a:T.Vector3,b:T.Vector3,r:number)=>bodySweep(a,b,hero,.245,r)
  bars()
  return {
    speech,
    frameIntro(camera:T.PerspectiveCamera){shot?.frame(camera)},
    get engaged(){return awake||!boss.value},
    get spacing(){return human?.73:1.16},
    get lost(){return !life.value},
    get finished(){return !life.value&&death>=.85},
    get busy(){return attack>=0||evade>0||hurt>.17},
    get dodging(){return evade>0},
    get facing(){
      if(!boss.value||!life.value)return
      if(locked||attack>=0&&elapsed<strikes[attack].wind&&p.distanceToSquared(b)<2.7**2)
        return atan2(p.x-b.x,p.z-b.z)
    },
    get target(){return locked&&boss.value?b:null},
    get enemy(){return boss.value?b:undefined},
    get shake(){return shake},
    get speedScale(){return attack<0?1:.26},
    toggle(){
      if(!roman||awake)locked=!locked
      hud.classList.toggle('locked',locked)
    },
    activeTime(dt:number){
      const paused=Math.min(dt,freeze)
      freeze-=paused
      return dt-paused
    },
    // Route every impulse through the same terrain/step bounds as WASD.
    velocity(dt:number){
      if(evade>0){
        const w=PI/.39
        return dashMotion.copy(direction).multiplyScalar(10*(cos(w*Math.max(0,evade-dt))-cos(w*evade))/(w*dt))
      }
      if(hurt>0)return dashMotion.copy(recoil).multiplyScalar(-Math.expm1(-10*Math.min(dt,hurt))/(10*dt))
      if(attack<0)return still.setScalar(0)
      const a=strikes[attack],u=elapsed/a.wind
      const lunge=u<1?a.step*(cos(PI*u)-cos(PI*Math.min(1,u+dt/a.wind)))/(2*dt):0
      return still.set(-sin(player.rotation.y)*lunge,0,-cos(player.rotation.y)*lunge)
    },
    attack(strong:boolean){
      if(!awake||talking)return
      if(!life.value||!boss.value||evade>0||hurt>.19||freeze>0)return
      if(attack<0)begin(strong?3:0)
      else if(attack<2&&queued<0&&elapsed>=strikes[attack].end-.19)
        queued=strong?3:attack+1
    },
    dodge(move:T.Vector3,yaw:number){
      if(!life.value||!boss.value||recover>0||hurt>.25)return
      if(attack>=0&&elapsed<strikes[attack].wind+strikes[attack].active)return
      evade=.39;recover=.95;attack=queued=-1
      if(move.lengthSq())direction.copy(move).normalize()
      else direction.set(sin(yaw),0,cos(yaw))
      fx('dash')
    },
    update(dt:number){
      speech.tick()
      if(customer&&customer.root.visible){
        const actor=customer.root
        if(speech.current==='bazaar.wait'||met&&!speech.speaking){
          actor.rotation.y=damp(actor.rotation.y,-PI/2,7,dt)
          actor.position.x+=dt*2.1
          if(actor.position.x>36||(!speech.speaking&&actor.position.x<3))actor.visible=false
        }
        customer.pose(dt,actor,arena.floor,0,0,0,0,()=>{})
      }
      guard=damp(guard,awake&&!talking&&boss.value&&life.value&&evade<=0?1:0,10,dt)
      breath+=dt*3.45
      const sway=attack<0&&hurt<=0?guard*sin(breath):0
      hero.head.rotation.x+=.035*sway-.32*hurt
      for(const l of hero.legs){
        l.arm.rotation.x+=guard*.43+sway*.055*l.side
        l.elbow.rotation.x+=guard*1.57
        l.arm.rotation.z+=l.side*guard*.11
      }
      particles.update(dt)
      shake=damp(shake,0,29,dt)
      if(!boss.value||!life.value){
        if(!life.value&&death>=.85)return
        death+=dt
        const down=!life.value?hero:king
        const t=smoothstep(death,0,.82)
        if(down===king){
          king.pose(dt,model,arena.floor,0,0,0,.055*t,()=>{})
          // Lower weapons, acknowledge the result, then return the salute.
          const bow=sin(PI*t),salute=t*(1-smoothstep(death,1.32,2.1))
          king.spine.rotation.x-=(roman||ghost?.46:.29)*bow
          king.head.rotation.x-=.19*bow
          const hand=king.legs[roman||ghost?0:1]
          hand.arm.rotation.z+=hand.side*(roman?.15:.63)*salute
          hand.arm.rotation.x+=.72*salute
          hand.elbow.rotation.x+=(roman?.7:1.58)*salute
          if(!roman&&!ghost)hand.arm.rotation.z+=.13*sin(11*death)*salute
          const cheer=smoothstep(death,.2,.67)*(1-smoothstep(death,.98,1.41))
          hero.legs[1].arm.rotation.z+=2.46*cheer
          hero.legs[1].elbow.rotation.x+=.55*cheer
          hero.spine.rotation.z+=.13*cheer
          hero.head.rotation.x+=.15*cheer
        }else{
          down.hips.position.y=(down===hero||human?.86:1.05)*(1-t)+.19*t
          down.hips.rotation.x=-t*1.46
          down.spine.rotation.x=.2*t
          down.legs.forEach(l=>{l.arm.rotation.z=l.side*(.21+t*.62);l.knee.rotation.x=-.3*t})
          if(death-dt<.65&&death>=.65){particles.burst(down===hero?p:b,1.6);fx('land')}
        }
        if(!boss.value&&death>1.43&&!speech.speaking){
          model.visible=false
          hud.hidden=tips.hidden=true
          onWin()
        }
        return
      }
      const dx=p.x-b.x,dz=p.z-b.z,d=hypot(dx,dz)||.001
      const nx=dx/d,nz=dz/d
      const close=Math.abs(p.y-b.y)<1.42
      if(roman&&awake&&!talking&&d>13){
        awake=locked=false
        hud.hidden=tips.hidden=true
        attack=queued=-1
        b.set(-1,arena.floor(-1,61),61)
        model.rotation.y=0
        speech.clear()
        hud.classList.remove('locked')
        route.textContent='Gladyatör sahnede bekliyor.'
      }
      if(!awake){
        king.pose(dt,model,arena.floor,0,0,0,0,()=>{})
        king.idle(dt,true)
        if(roman)king.legs[0].elbow.rotation.x=1.36
        if(campus){
          king.spine.rotation.x-=.23
          king.head.rotation.x-=.18
        }
        if(d>alert||!close||roman&&Math.abs(p.y-1.365)>.68){
          evade=Math.max(0,evade-dt);recover=Math.max(0,recover-dt)
          return
        }
        awake=true;intro=roman?2.4:1.36
        hud.hidden=tips.hidden=false
        route.textContent=''
        if(!met){
          speech.exchange(enemy.intro)
          talking=met=true
        }
      }
      if(talking){
        talking=speech.speaking
        king.pose(dt,model,arena.floor,0,0,0,0,()=>{})
        if(!talking)shot?.end()
        else shot?.animate(dt)
        if(customer){
          model.rotation.y=damp(model.rotation.y,speech.current==='bazaar.wait'?PI-.94:PI,6,dt)
          king.legs[1].elbow.rotation.x=speech.current==='bazaar.wait'?1.25:0
        }
        evade=Math.max(0,evade-dt);recover=Math.max(0,recover-dt)
        return
      }
      timer=Math.max(0,timer-dt);recover=Math.max(0,recover-dt)
      flash=Math.max(0,flash-dt);hurt=Math.max(0,hurt-dt);intro=Math.max(0,intro-dt)
      recoil.multiplyScalar(Math.exp(-10*dt))
      if(kick>.02){moveEnemy(-nx*kick*dt,-nz*kick*dt);kick*=Math.exp(-11*dt)}
      let open=false,wind=false,strike=false,line=''
      if(phantom){
        line=phantom.update(dt,p,flash,false,bladeContact,damage)
        open=phantom.open
      }else if(monk){
        monk.update(dt,player,flash,false,attack>=0&&elapsed<strikes[attack].wind,bladeContact,damage)
        open=monk.open
        if(open)line='Şimdi vur  ·  %50 ek hasar'
      }else if(trader){
        line=trader.update(dt,p,flash,intro,attack>=0&&elapsed<strikes[attack].wind,bladeContact,damage)
        open=trader.open
      }else if(boxerAI){
        line=boxerAI.update(dt,p,boss.value/enemy.hp,flash,intro,bladeContact,damage)
        open=boxerAI.open
      }else if(veteranAI){
        line=veteranAI.update(dt,p,boss.value/enemy.hp,flash,intro,bladeContact,damage)
        open=veteranAI.open
      }else{
        if(phase==='close'||phase==='retreat'||(phase==='wind'&&timer>.49))
          model.rotation.y=steer(model.rotation.y,atan2(-nx,-nz),dt)
        if(awake&&phase==='close'){
          const sendWave=d<6.3&&(chain>=2||chain>0&&d>2.42||d>3.5&&retreats>0)
          if(intro<.38&&!timer&&(sendWave||d<enemy.reach&&close)){
            stomp=sendWave
            chain=stomp?0:chain+1
            phase='wind';timer=stomp?1.33:.87
            landed=false
          }else if(d>1.63){
            const stride=Math.min(d-1.6,enemy.speed*dt)
            if(!moveEnemy(nx*stride,nz*stride))moveEnemy(-nz*stride,nx*stride)
          }
        }else if(phase==='wind'&&!timer){
          phase='strike';timer=.235;fx('swing')
        }else if(phase==='strike'&&!timer){
          phase='open';timer=stomp?1.69:1.23
        }else if(phase==='open'&&!timer){
          phase='retreat';timer=enemy.retreat;retreats++
        }else if(phase==='retreat'){
          if(!timer||d>3.8){phase='close';timer=.28}
          else{
            const side=retreats%2?.55:-.55
            moveEnemy((-nx*1.43+nz*side)*dt,(-nz*1.43-nx*side)*dt)
          }
        }
        wind=phase==='wind';strike=phase==='strike';open=phase==='open'
        const pull=wind?1-smoothstep(timer,stomp?.55:.3,stomp?1.33:.87):strike?smoothstep(timer,.11,.235):0
        const swing=strike?1-smoothstep(timer,.055,.235):open?smoothstep(timer,stomp?1.12:.72,stomp?1.69:1.23):0
        king.pose(dt,model,arena.floor,0,0,0,(stomp?.34:.068)*swing+flash*.19,()=>fx('land'))
        king.spine.rotation.x+=.21*pull-(stomp?1.02:.19)*swing+flash*.96
        king.spine.rotation.y+=(stomp?0:.29)*(swing-pull)
        for(const l of king.legs){
          if(!stomp&&l.side<0)continue
          const amount=Math.min(1,pull+swing)
          l.arm.rotation.set(l.arm.rotation.x*(1-amount)+pull*(stomp?2.76:1.74)+swing*(stomp?-.16:1.47),
            l.side*(stomp?.34:.30)*swing,l.side*(.12+.55*pull),'YXZ')
          l.elbow.rotation.x=.11+pull*(stomp?.27:1.25)
        }
        const fist=king.legs[1].hand
        if(strike&&!landed&&timer<.144){
          if(stomp&&timer<.07){
            wave!.start(b);landed=true;fx('rock')
            particles.burst(b,1.28)
          }else if(!stomp&&bodySweep(lastFist,fist.getWorldPosition(point),hero,.25,.47)){
            landed=true
            if(evade<=0)damage()
          }
        }
        fist.getWorldPosition(lastFist)
        if(wave!.update(dt,p)&&evade<=0)damage()
      }
      if(attack>=0){
        const a=strikes[attack],strong=attack>=2
        elapsed+=dt
        const prep=smoothstep(elapsed,0,a.wind*.78)
        const extend=smoothstep(elapsed,a.wind*.72,a.wind+a.active*.48)
        const out=1-smoothstep(elapsed,a.wind+a.active*.75,a.end)
        const arm=hero.legs[a.side===1?1:0]
        const windup=prep*(1-extend),force=extend*out
        hero.spine.rotation.y+=a.side*(force*.46-windup*.55)
        hero.spine.rotation.x+=windup*.12-force*(strong?.35:.23)
        const weight=prep*out
        punch.setFromEuler(rotation.set(.54+extend*((strong?2.04:1.86)-.54),
          a.side*(.57*extend-.52),a.side*(.11+.49*(1-extend)),'YXZ'))
        arm.arm.quaternion.slerp(punch,weight)
        arm.elbow.rotation.x=T.MathUtils.lerp(arm.elbow.rotation.x,1.95-1.84*extend,weight)
        if(elapsed>=a.wind&&elapsed-dt<a.wind)fx('swing')
        if(!hit&&elapsed>=a.wind&&elapsed<a.wind+a.active&&bodySweep(lastHand,arm.hand.getWorldPosition(point),king,human?.324:.71,.159)){
          hit=true
          if(veteranAI?.blocks(p)||boxerAI?.blocks(p)||trader?.blocks(p)){
            freeze=.038;shake=.006
            recoil.set(nx,0,nz).multiplyScalar(1.65)
            hurt=.09
          }else{
            boss.value=Math.max(0,boss.value-Math.round(a.damage*damageScale*(open?1.5:1)))
            flash=.23;kick=strong?2.65:1.13
            impact(point,strong)
            if(!boss.value){
              save(life.value===100);wave?.stop();evade=0;attack=-1;locked=false
              speech.exchange(enemy.win);display('');return
            }
          }
        }
        arm.hand.getWorldPosition(lastHand)
        if(elapsed>=a.end){if(queued>=0)begin(queued);else attack=-1}
      }
      const duck=sin(PI*evade/.39)
      hero.spine.rotation.x+=hurt*.97-duck*.47
      hero.spine.rotation.z+=duck*.38*(direction.x*cos(player.rotation.y)-direction.z*sin(player.rotation.y))
      evade=Math.max(0,evade-dt)
      if(!life.value){
        speech.clear()
        hud.classList.remove('locked')
        display('R ile tekrar dene')
        return
      }
      if(human){
        display(line)
        return
      }
      // Time the jump cue to the wave reaching the player's feet rather than the windup.
      const arrival=stomp&&(wind||strike&&!landed)
        ?(wind?timer+.165:timer-.07)+wave!.beforeImpact(d)
        :wave!.remaining(p)
      display(arrival<=.49?'Space  ·  Zıpla':
        wind&&!stomp&&timer<.32||strike&&!stomp?'Q  ·  Kaçın':
        wind||strike?(stomp?'Şok dalgası geliyor':'Yumruk geliyor'):
        arrival<Infinity?'Şok dalgası yaklaşıyor':
        open?'Şimdi vur  ·  %50 ek hasar':'')
    },
    close(){speech.clear();hud.hidden=tips.hidden=true}
  }
}

