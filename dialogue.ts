import {Vector3,MathUtils,type Camera,type Object3D} from 'three'
import type {Line} from './story'
import {voiceSource,soften} from './foley'

let available:Promise<Set<string>>|undefined

export function subtitles(hero:Object3D,partner:Object3D,partnerHeight=.38){
  const box=document.querySelector<HTMLElement>('#speech')!
  const skip=document.querySelector<HTMLButtonElement>('#skip')!
  const point=new Vector3()
  const manifest=available??=fetch('/audio/dialogues/index.json',{cache:'no-cache',signal:AbortSignal.timeout(3000)})
    .then(r=>r.json()).then(ids=>new Set<string>(ids)).catch(()=>new Set<string>())
  let lines:Line[]=[],index=0,until=0,active=false
  let loading:AbortController|undefined,source:AudioBufferSourceNode|undefined
  let speaker:Object3D|undefined,started=0
  function stop(){
    if(speaker)speaker.userData.voice=0
    speaker=undefined
    loading?.abort()
    loading=undefined
    if(source){
      source.onended=null
      source.stop()
      source.disconnect()
      source=undefined
    }
    box.hidden=true
  }
  async function show(){
    stop()
    const line=lines[index]
    const request=loading=new AbortController()
    const timeout=setTimeout(()=>request.abort(),3000)
    let clip:AudioBufferSourceNode|undefined
    try{
      if(line.audio&&(await manifest).has(line.id)&&!request.signal.aborted)
        clip=await voiceSource(line.audio+(line.speaker==='Karakter'?'?v=3':'?v=2'),request.signal)
    }catch{
      // Missing, blocked or undecodable audio uses the normal reading time.
    }finally{clearTimeout(timeout)}
    if(request!==loading)return
    box.textContent=line.text
    box.setAttribute('aria-label',line.speaker+' · '+line.text)
    box.style.visibility="hidden"
    box.hidden=false
    const pause=180
    until=performance.now()+Math.max(1850,750+line.text.length*52)+pause
    if(clip&&!request.signal.aborted){
      source=clip
      clip.onended=()=>{
        if(source===clip)until=performance.now()+pause
      }
      until=performance.now()+(clip.buffer!.duration+1)*1000+pause
      speaker=line.speaker==='Karakter'?hero:partner
      started=clip.context.currentTime
      clip.start(started)
    }
  }
  function clear(){
    stop()
    active=false;soften(false)
    skip.hidden=true
    box.textContent=''
    skip.onclick=null
  }
  function next(){
    if(++index<lines.length)void show()
    else clear()
  }
  clear()
  return {
    clear,
    get speaking(){return active},
    get current(){return active?lines[index].id:undefined},
    exchange(script:Line[]){
      lines=script;index=0;active=true;soften(true)
      skip.hidden=false
      skip.onclick=clear
      void show()
    },
    advance(){if(active)next()},
    tick(){
      // Use the playing buffer's audio clock, including pauses and skipped lines.
      if(source?.buffer&&speaker){
        const b=source.buffer,data=b.getChannelData(0)
        const start=Math.floor((source.context.currentTime-started)*b.sampleRate)
        const end=Math.min(data.length,start+Math.floor(.045*b.sampleRate))
        let power=0
        for(let i=start;i<end;i+=8)power+=data[i]*data[i]
        const rms=Math.sqrt(power*8/Math.max(1,end-start))
        speaker.userData.voice=MathUtils.smoothstep(rms,.008,.154)
      }
      if(!box.hidden&&performance.now()>=until)next()
    },
    follow(camera:Camera){
      if(box.hidden)return
      const girl=lines[index].speaker==='Karakter'
      const head=girl?hero:partner
      head.getWorldPosition(point)
      point.y+=girl?.32:partnerHeight
      camera.updateMatrixWorld()
      point.project(camera)
      box.style.visibility=point.z>1||point.z< -1?'hidden':'visible'
      const w=box.offsetWidth,h=box.offsetHeight
      const x=(point.x+1)*innerWidth/2
      const left=MathUtils.clamp(x-w/2,10,innerWidth-w-10)
      const top=MathUtils.clamp((1-point.y)*innerHeight/2-h-13,10,innerHeight-h-12)
      box.style.setProperty('--tip',MathUtils.clamp(x-left,16,w-16)+'px')
      box.style.transform='translate3d('+Math.round(left)+'px,'+Math.round(top)+'px,0)'
    }
  }
}
