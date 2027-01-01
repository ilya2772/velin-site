import {prepare as prepareLumiere} from './lumiere.js'
import {prepare,matchMesh,presets} from './blender.js'
import {sizeSides,sideRadii,sideLength,sideLimit,sideCarats} from './side-size.js'
import {viewer} from './viewer.js?v=orbit-1'

import {defaults,fields,choices,codes,items,valid,readSaved,paveOptions,paveWeight} from './catalog.js'
const steps=['Band|Основа','Setting|Оправа','Centre stone|Камень','Side stones|По бокам','Pavé|Дорожка','Review|Итог']
const titles=[
  ['Shape your|Форма','band|кольца'], ['Choose your|Выберите','setting|оправу'],
  ['Choose your|Главный','centre stone|камень'], ['Add your|Боковые','side stones|камни'],
  ['Set the|Добавьте','pavé|дорожку'],['Your ring,|Ваше кольцо','complete.|готово.']
]
const labels=['Band shape|Форма шинки','Setting|Крепление','Gemstone|Камень','Side stones|Боковые камни','Pavé|Дорожка','Your design|Ваш проект']
const path={
  orbit:'M7 8C-1 9 -1 16 12 16S25 9 17 8M8 11Q12 -4 16 11M5 5L7 8 4 10M12 14L15 16 12 19',
  plus:'M4 12H20M12 4V20',minus:'M4 12H20',
  shrink:'M9 3V9H3M15 3V9H21M9 21V15H3M15 21V15H21',
  expand:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
  replay:'M4 9a9 9 0 1 1 0 6M4 3v6h6',
  arrow:'M2 12H22M15 5L22 12 15 19',down:'M5 9L12 16 19 9',check:'M3 12l6 6L21 5',
  none:'M4 4L20 20M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0',
  close:'M4 4L20 20M20 4L4 20',back:'M21 12H3M10 5L3 12 10 19',
  size:'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M3 12H21M6 9L3 12 6 15M18 9L21 12 18 15'
}
function svg(key){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><path d="${path[key]}"/></svg>`}
const storage='ice.studio.v2'
let draft
export function studio(el,locale){
  let closed=false,unmount
  Promise.all([prepare(),prepareLumiere()]).then(()=>{
    if(!closed)unmount=mountStudio(el,locale)
  }).catch(err=>{
    console.error(err)
    if(!closed)el.textContent=locale==='ru'?'Не удалось открыть 3D. Включите WebGL 2 и обновите браузер.':'Please use a browser with WebGL 2.'
  })
  return ()=>{closed=true;unmount?.()}
}
function mountStudio(el,locale){
  const ru=locale==='ru'
  el.lang=ru?'ru':'en'
  const t=s=>s.split('|')[+ru]||s.split('|')[0]
  document.title=t('Design your ring|Создать кольцо')+' | ICE CULT'
  const $=s=>el.querySelector(s)
  const rings=['classic','oval','pear']
  const model=(cut,metal=cut-1)=>({...defaults,cut,metal,mount:7,gem:0,side:0})
  const selection=new URLSearchParams(location.hash.split('?')[1])
  const params=new URLSearchParams(location.search)
  const cut=Number(selection.get('cut')),metal=Number(selection.get('metal'))
  const preset=rings.indexOf(params.get('preset'))+1
  const entry=history.state?.jewelsEntry
  let c={...defaults},step=0,timer,playing=false,disposed=false,saved
  if(entry!=null&&entry===draft?.entry){
    c={...draft.c};step=draft.step
  }else if(selection.has('editor')&&[1,2,3].includes(cut)&&[0,1,2].includes(metal)){
    c=model(cut,metal);step=5
  }else if(params.has('band')){
    const band=codes.band.indexOf(params.get('band'))
    if(band!==-1){
      c.band=band
      if(band>=7){c.width=[2.8,2.4,4,2.8][band-7];c.metal=[1,0,0,1][band-7]}
    }
  }else if(preset){
    c=model(preset);step=5
  }else if(params.get('preset')==='sides'){
    c={...defaults,gem:0,cut:1,side:1,pave:0}
    step=3
  }
  saved=readSaved()
  const unit=key=>(key==='ct'||key==='paveCt'||key==='sideCt')?t(' ct| кт'):t(' mm| мм')
  const number=v=>String(v).replace('.',ru?',':'.')
  const name=(key,v=c[key])=>typeof choices[key][0]==='string'?t(choices[key][v]):number(v)+unit(key)
  el.innerHTML=`
    <div class="ic-surface" aria-hidden="true"><div class="ic-light"></div></div>
    <div class="ic-scene">
      <div class="ic-window">
        <div class="ic-shadow"></div>
        <canvas tabindex="0" aria-label="${t('3D ring. Drag or use arrow keys to rotate.|Кольцо в 3D. Вращайте мышью или стрелками.')}"></canvas>
      </div>
      <nav class="ic-steps" aria-label="${t('Assembly steps|Этапы сборки')}"></nav>
      <div class="ic-copy" aria-live="polite"></div>
      <div class="ic-tools">
        <button data-action="reset" title="${t('Reset view|Вернуть ракурс')}">${svg('orbit')}${t('Drag to rotate|Вращайте кольцо')}</button>
        <button data-turn="-1" aria-label="${t('Turn left|Повернуть влево')}">${svg('back')}</button>
        <button data-turn="1" aria-label="${t('Turn right|Повернуть вправо')}">${svg('arrow')}</button>
        <button data-zoom="-1" aria-label="${t('Zoom out|Отдалить')}">${svg('minus')}</button>
        <button data-zoom="1" aria-label="${t('Zoom in|Приблизить')}">${svg('plus')}</button>
        <button data-action="expand" aria-label="${t('Full view|На весь экран')}">${svg('expand')}</button>
      </div>
    </div>
    <div class="ic-tray"></div>`
  const panel3d=document.createElement('div')
  panel3d.className='classic-bar'
  panel3d.innerHTML=`
    <div class="cb-logo">ICE <span>♦</span> CULT</div>
    <div class="cb-group" aria-label="Classic">
    ${presets.map((p,i)=>`<button data-classic="${i}" aria-pressed="false" title="${name('metal',i)} · ${name('ct',p.ct)}"><i></i><span>${t(['Yellow|Жёлтое','White|Белое','Rose|Розовое'][i])} · </span>${name('ct',p.ct)}</button>`).join('')}
    </div>
    <div class="cb-cuts" role="group" aria-label="Lumière">
      ${rings.map((_,i)=>`<button data-lumiere="${i+1}" aria-pressed="false" title="Lumière · ${name('cut',i+1)} · ${name('metal',i)} · ${name('ct',2)}">${name('cut',i+1)}</button>`).join('')}
    </div>
    <div class="cb-modes">
      <a href="#/bespoke?gallery=1">${t('Gallery|Ракурсы')}</a><span class="cb-live">3D</span>
      <button data-media="still">${t('Render|Рендер')}</button>
      <button data-media="film"> ${t('Film|Видео')}</button>
    </div>`
  el.before(panel3d)
  const compare=document.createElement('dialog')
  compare.className='classic-dialog'
  document.body.append(compare)
  panel3d.onclick=e=>{
    const button=e.target.closest('button')
    if(!button)return
    if(button.dataset.lumiere){
      c=model(+button.dataset.lumiere)
      clearTimeout(timer);playing=false;step=5;paint(true);view.focus()
    }
    if(button.dataset.classic!==undefined){
      const {key,...values}=presets[+button.dataset.classic]
      c={...defaults,...values,gem:0,side:0,cut:1,coverage:Math.max(0,values.pave-1)}
      clearTimeout(timer);playing=false;step=5;paint(true);view.focus()
    }
    if(button.dataset.media){
      const p=matchMesh(c)
      if(!p||p.metal!==c.metal||c.gem||step!==5)return
      const film=button.dataset.media==='film'
      compare.innerHTML=`<div><span>Classic · ${name('ct')} · Cycles</span><button autofocus>${t('Back to 3D|Вернуться в 3D')} ×</button></div>`+
        (film?'<video src="studio2/Classic.mp4" controls autoplay muted loop playsinline></video>':`<img alt="Classic · Blender Cycles" src="studio2/${p.key}.png">`)
      compare.querySelector('button').onclick=()=>compare.close()
      compare.showModal()
    }
  }
  compare.onclose=()=>compare.replaceChildren()
  compare.onclick=e=>{if(e.target===compare)compare.close()}
  function sync(){
    for(const button of panel3d.querySelectorAll('[data-lumiere]')){
      const initial=model(+button.dataset.lumiere)
      const same=['band','cut','gem','metal','ct','pave','paveCt','width','size','mount','side','east','solo'].every(k=>c[k]===initial[k])
      button.setAttribute('aria-pressed',String(same))
    }
    const match=matchMesh(c)
    const exact=match&&c.metal===match.metal&&!c.gem&&step===5&&!playing
    for(const b of panel3d.querySelectorAll('[data-classic]'))b.setAttribute('aria-pressed',String(!!exact&&presets[+b.dataset.classic]===match))
    panel3d.querySelector('[data-media=still]').hidden=!exact
    panel3d.querySelector('[data-media=film]').hidden=!exact||match.key!=='Classic'
    panel3d.querySelector('.cb-live').textContent=match||['Classic','Oval','Pear'].includes(el.dataset.mesh)?'Blender 3D':'Studio 3D'
  }
  function fullView(enabled){
    el.classList.toggle('ic-expanded',enabled)
    const button=$('[data-action=expand]')
    button.innerHTML=svg(enabled?'shrink':'expand')
    button.setAttribute('aria-label',enabled?t('Exit full view|Свернуть'):t('Full view|На весь экран'))
    button.setAttribute('aria-pressed',String(enabled))
  }
  fullView(false)
  const view=viewer(el)
  const controls=$('.ic-tray'),copy=$('.ic-copy')
  const go=(i,body,attrs='')=>`<button data-step="${i}" ${attrs}>${body}</button>`
  const action=(key,body,cls='')=>`<button data-action="${key}" class="${cls}">${body}</button>`
  function option(key,i,label,cls=''){
    return `<button aria-pressed="${c[key]===i}" data-key="${key}" data-value="${i}" class="${cls}">${label}</button>`
  }
  function thumbnail(key,i){
    if(key==='side'&&!i)return svg('none')
    if(key==='size')return svg('size')
    const url=key==='accent'?view.thumbnail('gem',i,{cut:1}):view.thumbnail(key,i,c)
    return `<img draggable="false" alt="" src="${url}">`
  }
  function format(key,i,showCode=false){
    return `<span class="ic-model">${thumbnail(key,i)}</span><span>${showCode&&codes[key]?codes[key][i]+' · ':''}${name(key,i)}</span>`
  }
  function sideDimensions(){
    const axes=sideRadii(c,c.sideCt).map(r=>number(+(2*r).toFixed(2)))
    return (c.side===1?axes[0]:axes.join(' × '))+t(' mm| мм')
  }
  function sideSummary(){
    return '2 '+t('stones|шт.')+' · '+carats(+(2*c.sideCt).toFixed(4))
  }
  const carats=ct=>number(ct)+unit('ct')
  const countWeight=({count,ct},estimate=false)=>count+' '+(count===1?t('stone|шт.'):t('stones|шт.'))+' · '+(estimate?'≈ ':'')+carats(ct)
  const graduated=()=>c.pave===8&&!c.solo
  const paveSummary=()=>countWeight(view.weights.groups[4],graduated())
  const totalWeight=()=>(view.weights.estimated||graduated()?'≈ ':'')+carats(view.weights.total)
  const totalTitle=t('Total carat weight|Общая каратность')
  function stat(label,value,cls=''){
    return `<div class="ic-stat ${cls}"><span>${label}</span><strong>${value}</strong></div>`
  }
  // Text and numeric choices use the same wheel, drag and keyboard interactions.
  function field(key,title){
    const text=typeof choices[key]?.[0]==='string'
    const label=t(title)
    const hint=t('Scroll, drag or use the arrow keys|Прокрутите, потяните или используйте стрелки')
    const attrs=`aria-label="${label}" aria-description="${hint}"`
    const input=key==='mm'
    return `<div class="ic-field"><div>${label}</div>
      <div class="ic-ruler ${text?'ic-choice':''}" data-scale="${key}" ${input?'':`role="slider" tabindex="0" ${attrs}`}>
        <i aria-hidden="true"></i>${input?`<input data-mm inputmode="decimal" role="spinbutton" ${attrs}>`:
        '<span aria-hidden="true"><em></em></span>'}<i aria-hidden="true"></i>
      </div></div>`
  }
  function rulerValue(key){
    if(key==='paveCt')return paveWeight(c)
    if(key==='mm')return +sideLength(c,c.sideCt).toFixed(2)
    return c[key]
  }
  function range(key){
    if(key==='mm')return [1,sideLimit(c)]
    if(key==='paveCt')return paveOptions(c)
    if(key!=='sideCt')return items(key)
    const values=items(key).filter(v=>sideLength(c,v)<=sideLimit(c))
    if(!values.includes(c.sideCt))values.push(c.sideCt)
    return values.sort((a,b)=>a-b)
  }
  function display(ruler){
    const key=ruler.dataset.scale,value=rulerValue(key),values=range(key)
    const input=ruler.querySelector('input'),target=input||ruler
    const text=input?number(value)+unit('size'):name(key,value)
    target.setAttribute('aria-valuemin',values[0])
    target.setAttribute('aria-valuemax',values.at(-1))
    target.setAttribute('aria-valuenow',value)
    target.setAttribute('aria-valuetext',text)
    const changed=ruler.dataset.value!==String(value)
    ruler.dataset.value=value
    if(input){
      if(document.activeElement!==input)input.value=number(value)
      return
    }
    if(!changed)return
    const label=ruler.querySelector('em')
    label.textContent=key==='metal'?text.replace(' gold',' Gold'):ruler.classList.contains('ic-choice')?text:number(value)
    if(key==='metal'&&!label.previousElementSibling)label.insertAdjacentHTML('beforebegin','<b></b>')
    if(key==='cut'||key==='accent'){
      label.previousElementSibling?.remove()
      label.insertAdjacentHTML('beforebegin',thumbnail(key,value))
    }
  }
  function setChoice(key,value){
    if(key==='mm'||key==='sideCt'){
      c.sideMode=3
      c.sideCt=key==='mm'?sideCarats(c,value):value
    }else c[key]=value
    if(key==='pave'&&value>0&&value<=4)c.coverage=value-1
  }
  const preview=()=>step===0&&!playing?{...c,solo:1}:c
  function edit(key,value){
    setChoice(key,value)
    sizeSides(c)
    draft.c={...c}
    view.set(preview(),step,false,true)
    // Keep the active ruler mounted, including during drags across the None option.
    if(key==='side'||key==='pave'){
      const details=copy.querySelector('.ic-dependent')
      details.innerHTML=dependentFields()
      details.querySelectorAll('.ic-ruler').forEach(bindControl)
    }
    copy.querySelectorAll('.ic-ruler').forEach(display)
    const totals=copy.querySelector('.ic-totals')
    if(totals)totals.innerHTML=summary()
    if(step===5){
      $('.ic-saved').replaceChildren()
      tray()
      showTotals()
    }else if(key===fields[step])tray()
    else if(key==='metal'||key==='accent'||(key==='cut'&&step===2)){
      const tileKey=fields[step]
      for(const img of controls.querySelectorAll('[data-key] img')){
        img.src=view.thumbnail(tileKey,+img.closest('[data-key]').dataset.value,c)
      }
    }
    sync()
  }
  function bindControl(ruler){
    const key=ruler.dataset.scale
    function move(delta,origin=rulerValue(key),values=range(key)){
      const first=values[0],last=values.at(-1)
      const next=key==='mm'?Math.max(first,Math.min(last,+(origin+delta*.1).toFixed(2))):
        values[Math.max(0,Math.min(values.length-1,values.indexOf(origin)+delta))]
      if(next!==rulerValue(key)){
        if(key==='mm'){
          const input=ruler.querySelector('input')
          input.value=number(next)
          input.removeAttribute('aria-invalid')
          $('.ic-error').textContent=''
        }
        edit(key,next)
      }
    }
    ruler.onkeydown=e=>{
      const delta={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,Home:-Infinity,End:Infinity}[e.key]
      if(delta===undefined||key==='mm'&&e.key!=='ArrowUp'&&e.key!=='ArrowDown')return
      e.preventDefault()
      move(delta)
    }
    let distance=0,previous=0
    ruler.addEventListener('wheel',e=>{
      if(e.ctrlKey||e.metaKey)return
      e.preventDefault()
      const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
      if(e.timeStamp-previous>180||distance*delta<0)distance=0
      previous=e.timeStamp
      distance+=e.deltaMode?Math.sign(delta)*40:delta
      if(Math.abs(distance)>=36){move(Math.sign(distance));distance=0}
    },{passive:false})
    let drag
    ruler.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary||e.target.matches('input'))return
      ruler.setPointerCapture(e.pointerId)
      drag={id:e.pointerId,x:e.clientX,origin:rulerValue(key),values:range(key),moved:false}
    }
    ruler.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return
      const dx=drag.x-e.clientX
      if(Math.abs(dx)>5)drag.moved=true
      if(drag.moved)move(Math.round(dx/26),drag.origin,drag.values)
    }
    ruler.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return
      if(!drag.moved){
        const box=ruler.getBoundingClientRect()
        move(e.clientX<box.left+box.width/2?-1:1)
      }
      drag=null
    }
    ruler.onlostpointercapture=ruler.onpointercancel=()=>{drag=null}
  }
  function dependentFields(){
    if(step===3&&c.side){
      return field('accent','Gemstone|Камень')+field('sideMode','Size per stone|Размер камня')+
        field('sideCt','Weight per stone (ct)|Вес камня (кт)')+
        field('mm',c.side===1?'Diameter (mm)|Диаметр (мм)':'Length (mm)|Длина (мм)')+
        '<div class="ic-error" role="alert"></div>'
    }
    if(step===4&&c.pave)return field('paveCt',c.pave===8?'Largest stone (ct)|Крупный камень (кт)':'Weight per stone (ct)|Вес камня (кт)')+
      (c.pave>4?field('coverage','Coverage|Длина дорожки'):'')
    return ''
  }
  function summary(){
    if(step===3)return c.side?stat(t('Pair total|Всего в паре'),sideSummary(),'ic-pair-total'):''
    if(step===4){
      if(!c.pave)return ''
      const group=view.weights.groups[4]
      return stat(t('Diamonds|Бриллианты'),group.count)+
        stat(t('Pavé total|Всего в дорожке'),(graduated()?'≈ ':'')+carats(group.ct),'ic-rule')
    }
    if(c.solo)return ''
    return view.weights.groups.map((g,i)=>g.count?stat(t(steps[i]),countWeight(g,i<2||(i===4&&graduated())),'ic-summary'):'').join('')+
      stat(totalTitle,totalWeight(),'ic-rule')
  }
  function meta(){
    if(playing)return action('stop',svg('close')+t('Stop replay|Остановить показ'),'ic-link')
    if(step===1||step===2)return field('cut','Shape|Огранка')+
      field('ct','Carat weight (ct)|Вес камня (кт)')+field('east','Orientation|Положение')
    const totals=step>=3?`<div class="ic-totals">${summary()}</div>`:''
    if(step===3||step===4)return (step===3?field('side','Shape|Огранка'):field('pave','Style|Тип дорожки'))+
      `<div class="ic-dependent">${dependentFields()}</div>`+totals
    const band=field('metal','Metal|Металл')+field('size','Inner diameter (mm)|Внутренний диаметр (мм)')
    const width=field('width','Band width (mm)|Ширина шинки (мм)')
    if(step===0)return band+width
    return band+(c.solo?width:totals)+action('play',svg('replay')+t('Replay assembly|Посмотреть сборку'),'ic-link')+'<div class="ic-saved" role="status"></div>'
  }
  function renderMeta(){
    copy.querySelector('.ic-meta').innerHTML=meta()
    copy.querySelectorAll('.ic-ruler').forEach(ruler=>{display(ruler);bindControl(ruler)})
  }
  copy.oninput=e=>{
    const input=e.target
    if(!input.matches('[data-mm]'))return
    const raw=input.value.trim().replace(',','.')
    const mm=Number(raw),limit=sideLimit(c)
    const ok=/^\d+(\.\d{0,2})?$/.test(raw)&&mm>=1&&mm<=limit
    input.setAttribute('aria-invalid',String(!ok))
    $('.ic-error').textContent=ok?'':t('Enter 1–|Введите от 1 до ')+number(limit)+t(' mm| мм')
    if(!ok)return
    edit('mm',mm)
  }
  copy.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('[data-mm]'))e.target.blur()}
  copy.onfocusout=e=>{
    if(e.target.matches('[data-mm]')&&c.side&&step===3){
      e.target.value=number(+sideLength(c,c.sideCt).toFixed(2))
      e.target.removeAttribute('aria-invalid')
      $('.ic-error').textContent=''
    }
  }
  const arrow=(direction)=>`<button class="ic-nudge" data-nudge="${direction}" aria-label="${direction<0?t('Previous|Предыдущие'):t('Next options|Следующие')}">${svg('down')}</button>`
  function rail(body,cls=''){
    return `<div class="ic-rack ${cls}">${arrow(-1)}<div class="ic-scroll">${body}</div>${arrow(1)}</div>`
  }
  let expandedOptions=false
  function tray(){
    const key=fields[step]
    const intro=step===5?'':`<div class="ic-current"><small>${codes[key]?.[c[key]]??t(labels[step])}</small><em>${name(key)}</em>${action('all',expandedOptions?t('Collapse|Свернуть'):t('All|Все')+' · '+items(key).length,'ic-all')}</div>`
    let options
    if(step<5){
      const tiles=items(key).map(i=>option(key,i,format(key,i),'ic-option')).join('')
      options=expandedOptions?`<div class="ic-all-options">${tiles}</div>`:rail(tiles,'ic-carousel')
    }else{
      const data=c.solo?[['band',0],['size',0]]:[['band',0],['mount',1],['gem',2],['side',3],['pave',4],['size',0]]
      options='<div class="ic-options">'+data.map(([k,j])=>{
        const text=k==='band'?name('metal'):k==='gem'?name('ct')+' '+name('gem'):k==='size'?name('size')+' · '+name('width'):k==='side'&&c.side?name(k)+' · '+sideSummary():k==='pave'&&c.pave?name(k)+'<span data-pave-total></span>':name(k)
        return go(j,`<span class="ic-model">${thumbnail(k,c[k])}</span><span>${text}</span>`,'class="ic-option"')
      }).join('')+'</div>'
    }
    const next=step===5?action('save',t('Save design|Сохранить проект')+svg('arrow'),'ic-primary'):go(step+1,t('Next|Далее')+': '+t(steps[step+1])+svg('arrow'),'class="ic-primary"')
    const bottom=step===5?action('new',t('Start again|Начать заново')):step?go(step-1,t('Back|Назад')):action('solo',t('Band only|Только основа'))+(valid(saved)?action('load',t('My design|Мой проект')):'')
    controls.innerHTML=intro+options+`<div class="ic-actions">${playing?action('stop',t('Skip to ring|К результату')+svg('arrow'),'ic-primary'):next+bottom}</div>`
    if(step<5&&!expandedOptions)wire(controls.querySelector('.ic-scroll'))
  }
  function center(scroller,btn,smooth=false){
    const left=btn.offsetLeft+(btn.offsetWidth-scroller.clientWidth)/2
    scroller.scrollTo({left,behavior:smooth?'smooth':'instant'})
  }
  function wire(scroller){
    const selected=scroller.querySelector('[aria-pressed=true]')
    if(selected)center(scroller,selected)
    const [prev,next]=scroller.parentElement.querySelectorAll('.ic-nudge')
    function bounds(){
      prev.disabled=scroller.scrollLeft<2
      next.disabled=scroller.scrollLeft+scroller.clientWidth>scroller.scrollWidth-2
    }
    bounds()
    scroller.onscroll=bounds
    scroller.onwheel=e=>{
      if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){
        e.preventDefault()
        scroller.scrollLeft+=Math.sign(e.deltaY)*Math.max(scroller.children[0].offsetWidth,Math.abs(e.deltaY))
      }
    }
    let drag,suppress=false
    scroller.onpointerdown=e=>{
      suppress=false
      if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,scroll:scroller.scrollLeft}
    }
    scroller.onpointermove=e=>{
      if(!drag||!e.buttons)return
      if(Math.abs(e.clientX-drag.x)>5){
        suppress=true
        scroller.setPointerCapture(e.pointerId)
        scroller.style.scrollSnapType='none'
        scroller.scrollLeft=drag.scroll+drag.x-e.clientX
      }
    }
    scroller.onpointercancel=scroller.onpointerup=()=>{drag=null;scroller.style.scrollSnapType=''}
    scroller.addEventListener('click',e=>{if(suppress&&e.detail){e.stopPropagation();suppress=false}},true)
  }
  function showTotals(){
    if(step!==5||playing)return
    const pave=$('[data-pave-total]')
    if(pave)pave.textContent=(graduated()?' · ≈ ':' · ')+carats(view.weights.groups[4].ct)
  }
  function paint(instant=false){
    sizeSides(c)
    if(step===5||playing)expandedOptions=false
    draft={entry,step,c:{...c}}
    el.dataset.stage=step
    el.dataset.solo=String(!!c.solo)
    $('.ic-steps').innerHTML=steps.map((s,i)=>go(i,(i<step&&(!c.solo||i===0)?svg('check'):i===step?'<b>✦</b>':'')+t(s),i===step?'aria-current="step"':'')).join('<i></i>')
    const title=titles[step]
    // At the band step show the uncut shank, even when editing a pavé preset.
    const duration=view.set(preview(),step,playing,instant)
    copy.innerHTML=`<small>0${step+1} / 06</small><h1>${t(title[0])} <em>${t(title[1])}</em></h1><div class="ic-meta"></div>`
    renderMeta()
    tray()
    showTotals();sync()
    if(playing)timer=setTimeout(()=>{
      if(disposed)return
      if(step===5){playing=false;renderMeta();tray();showTotals();sync();view.focus();return}
      step=c.solo?5:step+1
      paint()
    },duration+520)
  }
  function navigate(i){
    expandedOptions=false
    playing=false;clearTimeout(timer)
    if(i<5)c.solo=0
    step=i
    paint()
  }
  function save(){
    const list=['band','metal','size','width']
    if(!c.solo){
      list.push('mount','gem','cut','ct','east','side')
      if(c.side)list.push('accent','sideWeights')
      list.push('pave')
      if(c.pave)list.push('paveWeights')
      if(c.pave>4)list.push('coverage')
    }
    const details=list.map(k=>{
      if(k==='paveWeights')return (c.pave===8?t('Up to |До '):t('Each |По '))+carats(paveWeight(c))+' ('+paveSummary()+')'
      if(k!=='sideWeights')return name(k)
      return name('sideMode')+' · '+sideDimensions()+' · 2 × '+carats(c.sideCt)+' ('+sideSummary()+')'
    }).join(' · ')+' · '+totalTitle+' '+totalWeight()
    let ok=false
    try{localStorage.setItem(storage,JSON.stringify(c));saved={...c};ok=true}catch{}
    $('.ic-saved').innerHTML=`${t(ok?'Saved in this browser|Сохранено в браузере':'Storage unavailable|Не удалось сохранить')} · <a download="ICE-CULT-ring.txt" href="data:text/plain;charset=utf-8,${encodeURIComponent('ICE ♦ CULT\n'+details)}">${t('Download details|Скачать параметры')}</a>`
  }
  el.onclick=e=>{
    const button=e.target.closest('button')
    if(!button)return
    const {action:a,step:i,key,value,nudge}=button.dataset
    if(nudge){
      const scroller=button.parentElement.querySelector('.ic-scroll')
      const width=scroller.children[0].offsetWidth
      scroller.scrollBy({left:+nudge*width*Math.max(1,Math.floor(scroller.clientWidth/width)-1),behavior:'smooth'})
      return
    }
    if(i!==undefined)return navigate(+i)
    if(key){
      setChoice(key,+value)
      navigate(step)
      $(`[data-key="${key}"][data-value="${value}"]`)?.focus({preventScroll:true})
      return
    }
    if(a==='all'){expandedOptions=!expandedOptions;tray();$('[data-action=all]').focus({preventScroll:true})}
    if(a==='reset')view.focus()
    if(a==='expand')fullView(!el.classList.contains('ic-expanded'))
    if(a==='solo'){c.solo=1;navigate(5)}
    if(a==='play'){playing=true;step=0;paint()}
    if(a==='stop')navigate(5)
    if(a==='save')save()
    if(a==='new'){c={...defaults};navigate(0)}
    if(a==='load'){c={...saved};navigate(5)}
  }
  function escape(e){if(e.key==='Escape'&&!compare.open){if(expandedOptions){expandedOptions=false;tray()}else fullView(false)}}
  document.addEventListener('keydown',escape)
  paint(true)
  return ()=>{panel3d.remove();compare.remove();disposed=true;clearTimeout(timer);document.removeEventListener('keydown',escape);view.dispose()}
}
