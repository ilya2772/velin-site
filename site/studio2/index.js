import {prepare as prepareLumiere} from './lumiere.js'
import {prepare,matchMesh,presets} from './blender.js'
import {sizeSides,sideRadii,sideLength,sideLimit,sideCarats} from './side-size.js'
import {viewer} from './viewer.js?v=lumiere-1'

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
    <div class="ic-tray"></div>
    <dialog class="ic-dialog"></dialog>`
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
  const controls=$('.ic-tray'),copy=$('.ic-copy'),dialog=$('dialog')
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
  const link=(key,text)=>action(key,text+svg('down'),'ic-link')
  function sideSummary(){
    return '2 '+t('stones|шт.')+' · '+carats(+(2*c.sideCt).toFixed(4))
  }
  const carats=ct=>number(ct)+unit('ct')
  const countWeight=({count,ct},estimate=false)=>count+' '+(count===1?t('stone|шт.'):t('stones|шт.'))+' · '+(estimate?'≈ ':'')+carats(ct)
  const graduated=()=>c.pave===8&&!c.solo
  const paveSummary=()=>countWeight(view.weights.groups[4],graduated())
  const totalWeight=()=>(view.weights.estimated||graduated()?'≈ ':'')+carats(view.weights.total)
  const totalTitle=t('Total carat weight|Общая каратность')
  function weightBreakdown(){
    const labels=[t('Band|Основа'),t('Setting|Оправа'),t('Centre stone|Центральный камень'),t('Side stones|Боковые камни'),t('Pavé|Дорожка')]
    const rows=view.weights.groups.map((g,i)=>g.count?
      `<div class="ic-total">${labels[i]}<strong>${countWeight(g,i<2||(i===4&&graduated()))}</strong></div>`:'').join('')
    const note=(c.side&&!c.solo)||view.weights.estimated||graduated()?t('Weights calculated from stone dimensions are estimates.|Вес, рассчитанный по размерам камней, указан приблизительно.'):''
    panel(totalTitle,rows+`<div class="ic-total ic-grand">${t('Total|Итого')}<strong>${totalWeight()}</strong></div>`+(note?`<p>${note}</p>`:''),'weights')
  }
  function paveFields(){
    const label=c.pave===8?t('Largest stone|Самый крупный камень'):t('Carats per stone|Каратность одного камня')
    const selected=paveWeight(c)
    const options=paveOptions(c).map(ct=>`<option value="${ct}" ${ct===selected?'selected':''}>${carats(ct)}</option>`).join('')
    return `<section class="ic-weights"><label>${label}<select data-weight="paveCt">${options}</select></label></section>`+
      (c.pave>4?row('coverage','Coverage|Длина дорожки'):'')+
      `<div class="ic-total" aria-live="polite">${t('Pavé total|Всего в дорожке')}<strong>${paveSummary()}</strong></div>`
  }
  function sideDimensions(){
    const axes=sideRadii(c,c.sideCt).map(r=>number(+(2*r).toFixed(2)))
    return (c.side===1?axes[0]:axes.join(' × '))+t(' mm| мм')
  }
  function sizeNote(){
    return name('side')+' · '+sideDimensions()+' · '+t('Estimated weight per stone|Расчётный вес одного камня')
  }
  function weightFields(){
    const modes=items('sideMode').map(i=>option('sideMode',i,name('sideMode',i))).join('')
    const label=c.side===1?t('Diameter|Диаметр'):t('Length|Длина')
    const mm=+sideLength(c,c.sideCt).toFixed(2)
    return `<h3>${t('Size per stone|Размер одного камня')}</h3>
      <div class="ic-values ic-presets">${modes}</div>
      <p class="ic-size-note">${sizeNote()}</p>
      <div class="ic-pair">
        <label for="mm-sideCt">${label}</label>
        <div class="ic-mm"><input id="mm-sideCt" inputmode="decimal" autocomplete="off" data-mm="sideCt" value="${number(mm)}" aria-label="${label} ${t('in mm|в мм')}"><span>${t('mm|мм')}</span></div>
        <select aria-label="${t('Weight per stone|Вес одного камня')}" data-weight="sideCt">${weightOptions()}</select>
      </div>
      <div class="ic-size-error" role="alert"></div>
      <div class="ic-total" aria-live="polite">${t('Pair total|Всего в паре')} <strong>${sideSummary()}</strong></div>`
  }
  function weightOptions(){
    const values=items('sideCt').filter(ct=>sideLength(c,ct)<=sideLimit(c))
    if(!values.includes(c.sideCt))values.push(c.sideCt)
    return values.sort((a,b)=>a-b).map(v=>`<option value="${v}" ${v===c.sideCt?'selected':''}>${carats(v)}</option>`).join('')
  }
  function sideError(message=''){
    dialog.querySelector('[data-mm]').setAttribute('aria-invalid',String(!!message))
    dialog.querySelector('[data-action=done]').disabled=!!message
    dialog.querySelector('.ic-size-error').textContent=message
  }
  dialog.oninput=e=>{
    if(!e.target.dataset.mm)return
    const raw=e.target.value.trim().replace(',','.')
    const mm=Number(raw),limit=sideLimit(c)
    if(!/^\d+(\.\d{0,2})?$/.test(raw)||mm<1||mm>limit)
      return sideError(t('Enter 1–|Введите от 1 до ')+number(limit)+t(' mm, up to 2 decimals.| мм, до двух знаков после запятой.'))
    update('sideCt',sideCarats(c,mm))
  }
  dialog.onchange=e=>{
    const key=e.target.dataset.weight
    if(key)update(key,Number(e.target.value))
  }
  function meta(){
    if(playing)return action('stop',svg('close')+t('Stop replay|Остановить показ'),'ic-link')
    if(step===0)return `<div class="ic-fineness">${[['18K',0,1,2],['14K',3,4,5],['Pt 950',6]].map(([label,...ids])=>`<div><small>${label}</small><div class="ic-metals">${ids.map(i=>option('metal',i,`<b title="${name('metal',i)}" aria-label="${name('metal',i)}"></b>`)).join('')}</div></div>`).join('')}</div>`+
      link('sizing',`${t('Size|Размер')} ${name('size')} · ${t('Width|Ширина')} ${name('width')}`)
    if(step===1)return link('cut',name('cut'))
    if(step===2)return link('cut',name('cut')+' &nbsp;·&nbsp; '+name('ct'))
    if(step===3)return c.side?link('accents','<span>'+t('Size|Размер')+' · '+name('sideMode')+'<span class="ic-side-info">'+name('accent')+' · '+sideSummary()+'</span></span>'):t('Choose an accent below|Выберите камни внизу')
    if(step===4)return c.pave?link('stones',(c.pave===8?t('Up to |До '):t('Diamonds · |Бриллианты · '))+carats(paveWeight(c))):t('Polished band|Гладкая поверхность')
    return action('weights',totalTitle+' <strong data-total-ct></strong>'+svg('down'),'ic-link ic-weight-link')+action('play',svg('replay')+t('Replay assembly|Посмотреть сборку'),'ic-link')
  }
  const arrow=(direction)=>`<button class="ic-nudge" data-nudge="${direction}" aria-label="${direction<0?t('Previous|Предыдущие'):t('Next options|Следующие')}">${svg('down')}</button>`
  function rail(body,cls=''){
    return `<div class="ic-rack ${cls}">${arrow(-1)}<div class="ic-scroll">${body}</div>${arrow(1)}</div>`
  }
  function tray(){
    const key=fields[step]
    const intro=step===5?'':`<div class="ic-current"><small>${codes[key]?.[c[key]]??t(labels[step])}</small><em>${name(key)}</em>${action('all',t('All|Все')+' · '+items(key).length,'ic-all')}</div>`
    let options
    if(step<5){
      options=rail(items(key).map(i=>option(key,i,format(key,i),'ic-option')).join(''),'ic-carousel')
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
    if(step<5)wire(controls.querySelector('.ic-scroll'))
  }
  function center(scroller,btn,smooth=false){
    const left=btn.offsetLeft+(btn.offsetWidth-scroller.clientWidth)/2
    scroller.scrollTo({left,behavior:smooth?'smooth':'instant'})
  }
  function wire(scroller,picker=false){
    const selected=scroller.querySelector('[aria-pressed=true]')
    if(selected)center(scroller,selected)
    const [prev,next]=scroller.parentElement.querySelectorAll('.ic-nudge')
    function bounds(){
      prev.disabled=scroller.scrollLeft<2
      next.disabled=scroller.scrollLeft+scroller.clientWidth>scroller.scrollWidth-2
    }
    bounds()
    scroller.onscroll=()=>{
      bounds()
      if(!picker||!dialog.open||!scroller.isConnected)return
      const x=scroller.scrollLeft+scroller.clientWidth/2
      const button=[...scroller.children].find(b=>Math.abs(b.offsetLeft+b.offsetWidth/2-x)<=b.offsetWidth/2+.2)
      if(button&&button.getAttribute('aria-pressed')!=='true')update(button.dataset.key,+button.dataset.value)
    }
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
    $('[data-total-ct]').textContent=totalWeight()
    const pave=$('[data-pave-total]')
    if(pave)pave.textContent=(graduated()?' · ≈ ':' · ')+carats(view.weights.groups[4].ct)
  }
  function paint(instant=false){
    sizeSides(c)
    draft={entry,step,c:{...c}}
    el.dataset.stage=step
    el.dataset.solo=String(!!c.solo)
    $('.ic-steps').innerHTML=steps.map((s,i)=>go(i,(i<step&&(!c.solo||i===0)?svg('check'):i===step?'<b>✦</b>':'')+t(s),i===step?'aria-current="step"':'')).join('<i></i>')
    const title=titles[step]
    copy.innerHTML=`<small>0${step+1} / 06</small><h1>${t(title[0])} <em>${t(title[1])}</em></h1><div class="ic-meta">${meta()}</div>`
    tray()
    const duration=view.set(c,step,playing,instant)
    showTotals();sync()
    if(playing)timer=setTimeout(()=>{
      if(disposed)return
      if(step===5){playing=false;copy.querySelector('.ic-meta').innerHTML=meta();tray();showTotals();sync();view.focus();return}
      step=c.solo?5:step+1
      paint()
    },duration+520)
  }
  function navigate(i){
    playing=false;clearTimeout(timer)
    if(i<5)c.solo=0
    step=i
    paint()
  }
  function panel(title,content,mode='save'){
    dialog.dataset.mode=mode
    dialog.innerHTML=action('close',svg('close'),'ic-close')+`<h2>${title}</h2>`+content
    dialog.querySelector('.ic-close').ariaLabel=t('Close|Закрыть')
    if(!dialog.open)dialog.showModal()
    dialog.querySelectorAll('.ic-scroll').forEach(node=>wire(node,true))
  }
  function row(key,title){
    const numeric=['size','width','ct'].includes(key)
    const tiles=key==='cut'||key==='accent'
    const body=items(key).map(i=>option(key,i,numeric?number(i):tiles?format(key,i):name(key,i),tiles?'ic-option':'')).join('')
    return `<section><h3>${t(title)} <span data-field="${key}">${numeric?name(key):''}</span></h3>${numeric?rail(body,'ic-picker'):`<div class="${tiles?'ic-tiles':'ic-values'}">${body}</div>`}</section>`
  }
  function edit(type){
    const done=action('done',t('Done|Готово')+svg('check'),'ic-primary')
    if(type==='all'){
      const key=fields[step]
      panel(t(labels[step]),`<div class="ic-tiles">${items(key).map(i=>option(key,i,format(key,i,true),'ic-option')).join('')}</div>`,type)
    }
    if(type==='sizing')panel(t('Band dimensions|Размеры кольца'),row('size','Inner diameter|Внутренний диаметр')+row('width','Band width|Ширина шинки')+done,type)
    if(type==='cut')panel(t('Centre stone|Центральный камень'),row('cut','Shape|Огранка')+row('east','Orientation|Положение')+row('ct','Carat weight|Вес камня')+done,type)
    if(type==='accents')panel(t(steps[3]),row('accent','Gemstone|Камень')+`<section class="ic-side-weights">${weightFields()}</section>`+done,type)
    if(type==='stones')panel(t(steps[4]),paveFields()+done,type)
  }
  function update(key,value){
    c[key]=value
    if(key==='sideCt'){
      c.sideMode=3
      sideError()
      const field=dialog.querySelector('[data-mm]')
      if(field!==document.activeElement)field.value=number(+sideLength(c,value).toFixed(2))
      dialog.querySelector('[data-weight="sideCt"]').innerHTML=weightOptions()
      dialog.querySelector('.ic-size-note').textContent=sizeNote()
      dialog.querySelector('.ic-total strong').textContent=sideSummary()
    }
    sizeSides(c)
    if(key==='sideMode'){
      dialog.querySelector('.ic-side-weights').innerHTML=weightFields()
      dialog.querySelector('[data-action=done]').disabled=false
    }
    for(const btn of dialog.querySelectorAll('[data-key]'))btn.setAttribute('aria-pressed',+btn.dataset.value===c[btn.dataset.key])
    const label=dialog.querySelector(`[data-field="${key}"]`)
    if(label&&['ct','size','width'].includes(key))label.textContent=name(key)
    view.set(c,step,false,true)
    if(key==='paveCt'||key==='coverage')dialog.querySelector('.ic-total strong').textContent=paveSummary()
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
    panel(t(ok?'Design saved|Проект сохранён':'Your design|Ваш проект'),`<p>${details}</p><p>${t(ok?'Saved in this browser. You can reopen it from the first step. No order has been sent.|Сохранено в этом браузере. Открыть проект можно на первом шаге. Заявка не отправлена.':'Browser storage is unavailable. Download your design below.|Хранилище недоступно. Скачайте проект.')}</p>`+
      `<a class="ic-primary" download="ICE-CULT-ring.txt" href="data:text/plain;charset=utf-8,${encodeURIComponent('ICE ♦ CULT\n'+details)}">${t('Download details|Скачать параметры')}${svg('down')}</a>`)
  }

  function dismiss(){
    dialog.close()
    if(['weights','save','all'].includes(dialog.dataset.mode))return
    c={...draft.c}
    view.set(c,step,false,true)
  }
  dialog.oncancel=e=>{e.preventDefault();dismiss()}
  el.onclick=e=>{
    const button=e.target.closest('button')
    if(!button){
      if(e.target===dialog){
        const r=dialog.getBoundingClientRect()
        if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)dismiss()
      }
      return
    }
    const {action:a,step:i,key,value,nudge}=button.dataset
    if(nudge){
      const scroller=button.parentElement.querySelector('.ic-scroll')
      const width=scroller.children[0].offsetWidth
      if(scroller.closest('.ic-picker')){
        const current=scroller.querySelector('[aria-pressed=true]')
        const dest=nudge==='1'?current.nextElementSibling:current.previousElementSibling
        if(dest){update(dest.dataset.key,+dest.dataset.value);center(scroller,dest)}
      }else scroller.scrollBy({left:+nudge*width*Math.max(1,Math.floor(scroller.clientWidth/width)-1),behavior:'smooth'})
      return
    }
    if(i!==undefined)return navigate(+i)
    if(key){
      if(dialog.open&&dialog.dataset.mode!=='all'){
        update(key,+value)
        if(button.closest('.ic-picker'))center(button.parentElement,button)
        return
      }
      if(dialog.open)dialog.close()
      c[key]=+value
      if(key==='pave'&&c.pave>0&&c.pave<=4)c.coverage=c.pave-1
      navigate(step)
      el.querySelector(`[data-key="${key}"][data-value="${value}"]`)?.focus({preventScroll:true})
      return
    }
    if(a==='weights')weightBreakdown()
    if(a==='reset')view.focus()
    if(a==='expand')fullView(!el.classList.contains('ic-expanded'))
    if(['sizing','cut','accents','stones','all'].includes(a))edit(a)
    if(a==='solo'){c.solo=1;navigate(5)}
    if(a==='play'){playing=true;step=0;paint()}
    if(a==='stop')navigate(5)
    if(a==='done'){dialog.close();paint()}
    if(a==='close')dismiss()
    if(a==='save')save()
    if(a==='new'){c={...defaults};navigate(0)}
    if(a==='load'){c={...saved};navigate(5)}
  }
  function escape(e){if(e.key==='Escape'&&!dialog.open)fullView(false)}
  document.addEventListener('keydown',escape)
  paint(true)
  return ()=>{panel3d.remove();compare.remove();disposed=true;clearTimeout(timer);document.removeEventListener('keydown',escape);view.dispose()}
}
