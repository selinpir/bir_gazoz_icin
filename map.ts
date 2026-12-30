type Stop={name:string,opponent:string,art:number,load?:()=>Promise<unknown>}

export function progression(stops:Stop[],wins:Set<string>){
  const final=stops.length-1
  const done=stops.map(({opponent},i)=>i<final&&wins.has(opponent))
  const next=done.indexOf(false)
  return {done,next,count:done.filter(Boolean).length,final,
    playable:stops.map((s,i)=>!!s.load&&(done[i]||i===next))}
}

const icons={
  soon:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  done:'<path d="m4 12 5 5L20 6" stroke-width="3.5"/>',
  play:'<path d="M7 4v16l13-8Z" fill="currentColor"/>'
}

export function routeMap(stops:Stop[],wins:Set<string>,container:HTMLElement){
  const roads=document.querySelector('#roads')!
  const mobile=matchMedia('(max-width:840px),(max-aspect-ratio:1/1)')
  const buttons=stops.map(({name,opponent,art},i)=>{
    const button=document.createElement('button')
    const final=i===stops.length-1
    if(final)button.className='final'
    button.innerHTML=`<span class="medal"><svg viewBox="0 0 600 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="/places.svg#p${art}"/></svg><span class="num">${final?'FİNAL':i+1}</span><span class="seal"></span></span><span class="caption"><b>${name}</b><small>${opponent}</small></span>`
    container.append(button)
    return button
  })
  let previous=progression(stops,wins)
  function refresh(){
    const state=progression(stops,wins)
    const {next,done,playable,final,count}=state
    const portrait=mobile.matches
    const points=portrait?
      [[260,110],[735,156],[735,363],[260,313],[260,527],[735,579],[735,777],[260,830]]:
      [[143,348],[377,272],[611,362],[838,274],[840,660],[610,751],[375,650],[143,735]]
    const turns=portrait?[1,3,5]:[3]
    const paths:string[]=[]
    document.querySelector('output span')!.textContent=count+'/'+final
    buttons.forEach((button,i)=>{
      const [x,y]=points[i]
      button.style.left=x/10+'%'
      button.style.top=y/10+'%'
      const {name,opponent,load}=stops[i]
      const current=i===next&&playable[i]
      button.disabled=!playable[i]
      button.classList.toggle('current',current)
      button.classList.toggle('done',done[i])
      button.classList.toggle('unavailable',!load)
      button.classList.toggle('arrive',current&&previous.next!==i)
      if(current)button.setAttribute('aria-current','step')
      else button.removeAttribute('aria-current')
      const soon=i===next&&!load
      const status=done[i]?'Tamamlandı':current?'Oyna':soon?'Açıldı · Yakında':!load?'Yakında':'Kilitli'
      button.setAttribute('aria-label',`${i===final?'Final':i+1}. ${name} · ${opponent} · ${status}`)
      button.title=status
      const symbol=done[i]?'done':current?'play':soon?'soon':'lock'
      button.querySelector('.seal')!.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${icons[symbol]}</svg>`
      button.querySelector('small')!.textContent=opponent+(soon?' · Yakında':'')
      if(i===final)return
      const [u,v]=points[i+1]
      const dx=(u-x)*.58,bend=(x>500?1:-1)*(portrait?260:170)
      const d=turns.includes(i)?`M${x} ${y} C${x+bend} ${y-10} ${u+bend} ${v+20} ${u} ${v}`:
        `M${x} ${y} C${x+dx} ${y+64} ${u-dx} ${v-64} ${u} ${v}`
      const segment=(style:string)=>`<path class="${style}" pathLength="1" d="${d}"/>`
      paths.push(segment('base')+segment('road')+(done[i]?segment(previous.done[i]?'earned':'earned drawing'):segment('marks').replace('pathLength="1"','')))
    })
    roads.innerHTML=paths.join('')
    previous=state
  }
  mobile.addEventListener('change',refresh)
  refresh()
  return {buttons,refresh}
}
