// Non-musical Foley from filtered noise and short resonant transients.
let ctx:AudioContext|undefined,noise:AudioBuffer,wind:AudioBufferSourceNode|undefined
let enabled=true,volume=1,master:GainNode
let musicOn=true
try{
  const saved=Number(localStorage.getItem('denizli.volume')??1)
  if(saved>=0&&saved<=1){volume=saved;enabled=volume>0}
  musicOn=localStorage.getItem('denizli.music')!=='off'
}catch{}
export const audioLevel=()=>enabled?volume:0
export const musicEnabled=()=>musicOn
export function setMusic(on:boolean){
  musicOn=on
  try{localStorage.setItem('denizli.music',on?'on':'off')}catch{}
  soften(quiet)
}
export function setLevel(level:number){
  volume=level;enabled=volume>0
  if(ctx)master.gain.setTargetAtTime(audioLevel(),ctx.currentTime,.015)
  try{localStorage.setItem('denizli.volume',String(audioLevel()))}catch{}
}
export function unlockAudio(){
  if(!window.AudioContext)return
  if(!ctx){
    ctx=new AudioContext()
    master=ctx.createGain()
    master.gain.value=audioLevel()
    master.connect(ctx.destination)
    noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  if(ctx.state==='suspended')void ctx.resume()
}
export function ambience(on:boolean){
  wind?.stop();wind=undefined
  if(!ctx||!enabled||!on)return
  wind=ctx.createBufferSource()
  wind.buffer=noise;wind.loop=true
  const low=ctx.createBiquadFilter(),vol=ctx.createGain()
  low.type='lowpass';low.frequency.value=690
  vol.gain.value=.052
  wind.connect(low).connect(vol).connect(master);wind.start()
}
export function adjustSound(delta:number){
  unlockAudio()
  if(!delta)enabled=!enabled
  else{
    volume=Math.max(0,Math.min(1,Math.round((volume+delta)*10)/10))
    enabled=volume>0
  }
  if(enabled&&!volume)volume=1
  if(ctx)master.gain.setTargetAtTime(audioLevel(),ctx.currentTime,.015)
  try{localStorage.setItem('denizli.volume',String(audioLevel()))}catch{}
  ambience(true)
  return enabled?'Ses %'+Math.round(volume*100):'Ses kapalı'
}

export async function voiceSource(path:string,signal:AbortSignal){
  if(!ctx||ctx.state!=='running')return
  const response=await fetch(path,{signal})
  if(!response.ok||response.headers.get('content-type')?.includes('text/html'))return
  const buffer=await ctx.decodeAudioData(await response.arrayBuffer())
  if(signal.aborted)return
  const source=ctx.createBufferSource()
  source.buffer=buffer
  source.connect(master)
  return source
}
export function fx(kind:'step'|'dash'|'rock'|'hit'|'swing'|'land'|'metal'){
  if(!ctx||!enabled)return
  const [length,hz,amp,thump]={
    metal:[.28,3500,.18,0],step:[.104,1460,.116,111],dash:[.31,940,.15,0],rock:[.42,1120,.33,75],
    hit:[.22,2100,.24,123],swing:[.15,720,.145,0],land:[.16,880,.18,86]
  }[kind]
  const t=ctx.currentTime,source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
  source.buffer=noise
  filter.type='bandpass'
  filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(hz*.33,t+length)
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+(thump?.008:.055))
  g.gain.exponentialRampToValueAtTime(.0001,t+length)
  source.connect(filter).connect(g).connect(master)
  source.start(t,Math.random()*3,length)
  if(kind==='metal'){
    for(const hz of [860,1467,2627]){
      const partial=ctx.createOscillator(),level=ctx.createGain()
      partial.frequency.value=hz
      level.gain.value=.22
      partial.connect(level).connect(g)
      partial.start(t);partial.stop(t+length)
    }
  }
  if(thump){
    const o=ctx.createOscillator()
    o.frequency.setValueAtTime(thump,t);o.frequency.exponentialRampToValueAtTime(38,t+length)
    o.connect(g);o.start(t);o.stop(t+length)
  }
}

// One decoded loop at a time. Keep speech and game volume on the same master.
let track='',version=0,loop:AudioBufferSourceNode|undefined,bus:GainNode|undefined
let quiet=false,cap:AudioBuffer|undefined
export function soften(value:boolean){
  quiet=value
  if(ctx&&bus)bus.gain.setTargetAtTime(!musicOn?0:value?.048:.22,ctx.currentTime,value?.06:.48)
}
export async function score(name:string){
  if(!ctx||name===track)return
  const token=++version
  track=name
  const old=loop
  if(old&&bus){
    bus.gain.setTargetAtTime(0,ctx.currentTime,.15)
    old.stop(ctx.currentTime+.8)
  }
  loop=undefined
  if(!name)return
  const read=async(id:string)=>ctx!.decodeAudioData(await (await fetch('/audio/score/'+id+'.mp3')).arrayBuffer())
  if(name==='dusk'&&!cap)void read('pop').then(b=>cap=b).catch(()=>{})
  try{
    const buffer=await read(name)
    if(token!==version)return
    loop=ctx.createBufferSource();loop.buffer=buffer;loop.loop=true
    bus=ctx.createGain();bus.gain.value=0
    loop.connect(bus).connect(master)
    soften(quiet);loop.start()
  }catch{if(token===version)track=''}
}
export function uncork(){
  if(!ctx)return
  if(cap){
    const click=ctx.createBufferSource()
    click.buffer=cap;click.connect(master);click.start()
  }
  const hiss=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  hiss.buffer=noise;filter.type='bandpass';filter.frequency.value=5200
  const t=ctx.currentTime+.06
  gain.gain.setValueAtTime(.16,t)
  gain.gain.exponentialRampToValueAtTime(.001,t+1.6)
  hiss.connect(filter).connect(gain).connect(master);hiss.start(t);hiss.stop(t+1.7)
}
