import {score,unlockAudio} from './foley'

const badges=[
  ['Bir Gazoz İçin','Turnuvayı tamamla ve gazozunu iç.'],
  ['Denizlili Oldun','Yedi durağı da gez.'],
  ['Üstüm Islanmadı','Kireç Kralı’nı hasar almadan yen.'],
  ['Tez Savunması','Tez öğrencisini yen.']
]
const panel=document.querySelector('#badges')!
const toast=document.querySelector<HTMLElement>('#badgeToast')!
let earned=new Set<number>(),key='',timer=0
function paint(){
  panel.innerHTML='<summary>Başarımlar · '+earned.size+'/4</summary>'+badges.map(([title,what],i)=>
    '<div><b>'+(earned.has(i)?'✓ ':'○ ')+title+'</b><br>'+what+'</div>').join('')
}
export function awards(slot:string,student:boolean,all:boolean,reset=false){
  key='denizli.badges.v1'+slot
  earned.clear();clearTimeout(timer);toast.hidden=true
  panel.removeAttribute('open')
  try{
    if(reset)localStorage.removeItem(key)
    else for(const i of JSON.parse(localStorage.getItem(key)??'[]'))if(badges[i])earned.add(i)
  }catch{}
  if(student)earned.add(3)
  if(all)earned.add(1)
  paint()
}
export function earn(i:number){
  if(earned.has(i))return
  earned.add(i)
  try{localStorage.setItem(key,JSON.stringify([...earned]))}catch{}
  paint()
  toast.textContent='✓  '+badges[i][0]
  toast.hidden=false;clearTimeout(timer)
  timer=window.setTimeout(()=>toast.hidden=true,3200)
}
document.querySelector('main')!.addEventListener('pointerdown',()=>{unlockAudio();score('atlas')})
