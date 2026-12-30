import {mkdir,writeFile,rename,stat} from 'node:fs/promises'
import {opening,story,ending,epilogue,approvedLines} from '../story.ts'

const voices={
  'Karakter':'VOICE_HERO','Horoz':'VOICE_ROOSTER','Kral':'VOICE_KING',
  'Gladyatör':'VOICE_GLADIATOR','Kabadayı':'VOICE_BOXER','Yasin':'VOICE_MERCHANT',
  'Cemal':'VOICE_CEMAL','İmparator':'VOICE_EMPEROR','Öğrenci':'VOICE_STUDENT'
}
const lines=[...opening,...Object.values(story).flatMap(s=>[...s.intro,...s.win]),...ending,...epilogue]
const dir='public/audio/dialogues'
const dry=process.argv.includes('--dry-run')
const key=process.env.ELEVENLABS_API_KEY?.trim()
const ids=new Set(),available=[],pending=[]
for(const line of lines){
  if(!voices[line.speaker]||ids.has(line.id)||!/^[a-zA-Z0-9._-]+$/.test(line.id))throw Error(line.id)
  ids.add(line.id)
  const path='public'+line.audio
  const file=await stat(path).catch(e=>{if(e.code!=='ENOENT')throw e})
  if(file?.isFile()&&file.size)available.push(line.id)
  else if(approvedLines.includes(line))pending.push(line)
}
console.log('Mevcut',available.length,'Üretilecek',pending.length,'Onay bekleyen',lines.length-approvedLines.length)
if(dry)process.exit(0)
const idsByRole=Object.values(voices).map(name=>process.env[name]?.trim())
if(pending.length&&(!key||idsByRole.some(id=>!id||!/^[a-zA-Z0-9_-]+$/.test(id))||new Set(idsByRole).size!==9)){
  throw Error('.env içinde API anahtarı ve dokuz farklı voice ID gerekli.')
}
await mkdir(dir,{recursive:true})
try{
  for(const {text,speaker,id,audio} of pending){
    const voice=process.env[voices[speaker]].trim()
    const res=await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+voice+'?output_format=mp3_44100_128',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(60000),
      headers:{'xi-api-key':key,'Content-Type':'application/json',Accept:'audio/mpeg'},
      body:JSON.stringify(speaker==='Karakter'
        ? {text,model_id:'eleven_flash_v2_5',language_code:'tr',
           voice_settings:{stability:.47,similarity_boost:.77,style:0,use_speaker_boost:true}}
        : {text,model_id:'eleven_multilingual_v2'})
    })
    if(!res.ok||!res.headers.get('content-type')?.startsWith('audio/'))throw Error(id+' HTTP '+res.status)
    const bytes=new Uint8Array(await res.arrayBuffer())
    if(!bytes.length)throw Error(id+' boş yanıt')
    const path='public'+audio
    await writeFile(path+'.part',bytes)
    await rename(path+'.part',path)
    available.push(id)
    console.log(id)
  }
}finally{
  await writeFile(dir+'/index.json',JSON.stringify(available)+'\n')
}
