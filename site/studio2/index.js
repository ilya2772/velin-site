import {prepare as prepareLumiere} from './lumiere.js'
import {prepare,matchMesh,presets} from './blender.js'
import {sizeSides,sideRadii,sideLength,sideLimit,sideCarats} from './side-size.js'
import {viewer} from './viewer.js?v=ground-1'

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
  let c={...defaults,band:codes.band.indexOf('A6')},step=0,timer,playing=false,disposed=false,saved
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
  function scales(key,title,values=items(key)){
    const label=t(title)
    const value=key==='paveCt'?paveWeight(c):c[key]
    const idx=values.indexOf(value)
    const count=key==='sideCt'?3:5
    const start=Math.max(0,Math.min(idx-Math.floor(count/2),values.length-count))
    function change(delta){
      const mark=delta<0?'minus':'plus'
      const desc=delta<0?t('Decrease|Уменьшить'):t('Increase|Увеличить')
      const next=values[idx+delta]
      return `<button data-adjust="${key}" data-delta="${delta}" aria-label="${desc} · ${label}" ${next==null?'disabled':''} data-value="${next??value}">${svg(mark)}</button>`
    }
    const cells=values.slice(start,start+count).map(v=>
      `<button data-key="${key}" data-value="${v}" aria-pressed="${value===v}">${number(v)}</button>`).join('')
    return `<section data-scale="${key}" aria-label="${label}">${stat(label,name(key,value))}
      <div class="ic-scale">${change(-1)}${cells}${change(1)}</div></section>`
  }
  function choicesRow(key,title){
    return `<div class="ic-inline-values" role="group" aria-label="${t(title)}">${items(key).map(i=>option(key,i,name(key,i))).join('')}</div>`
  }
  function stones(key,title){
    const values=items(key),selected=values.indexOf(c[key])
    const shift=dir=>values[(selected+dir+values.length)%values.length]
    const arrowButton=dir=>`<button data-adjust="${key}" data-delta="${dir}" data-value="${shift(dir)}" aria-label="${name(key,shift(dir))}">${svg(dir<0?'back':'arrow')}</button>`
    const controls=[-2,-1,0,1,2].map(n=>{
      const v=shift(n)
      return `<button data-key="${key}" data-value="${v}" title="${name(key,v)}" aria-label="${name(key,v)}" aria-pressed="${c[key]===v}">${thumbnail(key,v)}</button>`
    })
    return `<section>${stat(t(title),name(key))}<div class="ic-scale ic-gems">${arrowButton(-1)}${controls.join('')}${arrowButton(1)}</div></section>`
  }
  function sideFields(){
    const values=items('sideCt').filter(v=>sideLength(c,v)<=sideLimit(c))
    if(!values.includes(c.sideCt))values.push(c.sideCt)
    const length=number(+sideLength(c,c.sideCt).toFixed(2))
    const label=c.side===1?t('Diameter|Диаметр'):t('Length|Длина')
    return stones('accent','Gemstone|Камень')+choicesRow('sideMode','Size per stone|Размер камня')+
      scales('sideCt','Carats per stone|Вес одного камня',values.sort((a,b)=>a-b))+
      `<label class="ic-length">${label}<input inputmode="decimal" data-mm value="${length}" aria-label="${label} (${t('mm|мм')})">${t('mm|мм')}</label>
       <div class="ic-error" role="alert"></div>`+stat(t('Pair total|Всего в паре'),sideSummary(),'ic-pair-total')
  }
  function meta(){
    if(playing)return action('stop',svg('close')+t('Stop replay|Остановить показ'),'ic-link')
    if(step===0)return `<div class="ic-fineness">${[['18K',0,1,2],['14K',3,4,5],['Pt 950',6]].map(([label,...ids])=>`<div><small>${label}</small><div class="ic-metals">${ids.map(i=>option('metal',i,`<b title="${name('metal',i)}" aria-label="${name('metal',i)}"></b>`)).join('')}</div></div>`).join('')}</div>`+
      scales('size','Inner diameter|Внутренний диаметр')+scales('width','Band width|Ширина шинки')
    if(step===1||step===2)return stones('cut','Shape|Огранка')+
      scales('ct','Carat weight|Каратность')+choicesRow('east','Orientation|Положение')
    if(step===3)return c.side?sideFields():t('Choose side stones below|Выберите боковые камни внизу')
    if(step===4){
      if(!c.pave)return t('Polished band|Гладкая поверхность')
      const group=view.weights.groups[4]
      return scales('paveCt',c.pave===8?'Largest stone|Самый крупный камень':'Carats per stone|Вес одного камня',paveOptions(c))+
        (c.pave>4?choicesRow('coverage','Coverage|Длина дорожки'):'')+
        stat(t('Diamonds|Бриллианты'),group.count+' '+t(group.count===1?'stone|шт.':'stones|шт.'),'ic-rule')+
        stat(t('Pavé total|Всего в дорожке'),(graduated()?'≈ ':'')+carats(group.ct))
    }
    const rows=view.weights.groups.map((g,i)=>g.count?stat(t(steps[i]),countWeight(g,i<2||(i===4&&graduated())),'ic-summary'):'').join('')
    return rows+stat(totalTitle,totalWeight(),'ic-rule')+action('play',svg('replay')+t('Replay assembly|Посмотреть сборку'),'ic-link')+'<div class="ic-saved" role="status"></div>'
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
    c.sideMode=3
    c.sideCt=sideCarats(c,mm)
    draft.c={...c}
    view.set(c,step,false,true)
    const temp=document.createElement('div')
    temp.innerHTML=sideFields()
    for(const selector of ['.ic-inline-values','[data-scale=sideCt]','.ic-pair-total']){
      copy.querySelector(selector).replaceWith(temp.querySelector(selector))
    }
  }
  copy.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('[data-mm]'))e.target.blur()}
  copy.onfocusout=e=>{
    if(e.target.matches('[data-mm]')&&c.side){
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
    const duration=view.set(c,step,playing,instant)
    copy.innerHTML=`<small>0${step+1} / 06</small><h1>${t(title[0])} <em>${t(title[1])}</em></h1><div class="ic-meta">${meta()}</div>`
    tray()
    showTotals();sync()
    if(playing)timer=setTimeout(()=>{
      if(disposed)return
      if(step===5){playing=false;copy.querySelector('.ic-meta').innerHTML=meta();tray();showTotals();sync();view.focus();return}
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
    const field=key||button.dataset.adjust
    if(field){
      const delta=button.dataset.delta
      c[field]=+value
      if(field==='sideCt')c.sideMode=3
      if(field==='pave'&&c.pave>0&&c.pave<=4)c.coverage=c.pave-1
      navigate(step)
      const selector=delta?`[data-adjust="${field}"][data-delta="${delta}"]:enabled`:null
      const selected=`[data-key="${field}"][data-value="${value}"]`
      const next=(selector&&$(selector))||$(selected)
      next?.focus({preventScroll:true})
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
