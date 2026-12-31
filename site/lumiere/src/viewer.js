const $=q=>document.querySelector(q), stage=$('.stage'),strip=$('.strip'),shot=$('#shot')
const params=new URLSearchParams(location.search)
const ru=params.get('lang')!=='en'
document.documentElement.lang=ru?'ru':'en'
const t=(ruText,enText)=>ru?ruText:enText
const translation={
 '18K · 2 ct · 17 мм':'18K · 2 ct · 17 mm','Ракурсы':'Gallery','Вращать в 3D':'Rotate in 3D','Груша':'Pear','Круг':'Round','Овал':'Oval',
 'Розовое золото':'Rose gold','Белое золото':'White gold','Жёлтое золото':'Yellow gold','Розовое':'Rose','Белое':'White','Жёлтое':'Yellow',
 'Нажми на кольцо, чтобы приблизить':'Select the ring to zoom in','Открыть фото ↗':'Open image ↗','Скачать вид ↓':'Save view ↓',
 'Выбрать это кольцо':'Choose this ring','Пошаговый конструктор →':'Step-by-step designer →','Огранка':'Cut','Цвет золота':'Gold colour',
 'Предыдущий ракурс':'Previous angle','Следующий ракурс':'Next angle','Увеличить':'Zoom in','Уменьшить':'Zoom out','Исходный вид':'Reset view'
}
if(!ru){
 document.title='Lumière · ICE CULT'
 for(const el of document.querySelectorAll('button,span,small,a,div')){
  for(const node of el.childNodes)if(node.nodeType===3&&translation[node.textContent])node.textContent=translation[node.textContent]
 }
 for(const el of document.querySelectorAll('[aria-label]'))el.ariaLabel=translation[el.getAttribute('aria-label')]||el.getAttribute('aria-label')
}
const titles=ru?['Анфас','Три четверти','Сбоку','В наклоне','Сверху','Огранка','Паве','Скрытое гало','Крепление','Внутри','Профиль']:['Front','Three-quarter','Side','Angled','Top','Facets','Pavé','Hidden halo','Setting','Inside','Profile']
const keys=['Classic','Oval','Pear']
let T
let key=keys.find(k=>k.toLowerCase()===params.get('preset'))||'Classic',rings={},free=false
const native={Pear:2,Oval:1,Classic:0}
const tones=[[.986,.68,.306],[.768,.797,.835],[.987,.534,.43]]
let chosen=null
function finish(){
 const color=chosen??native[key]
 ring.mat.uniforms.tone.value.set(...tones[color])
 for(const b of document.querySelectorAll('[data-metal]'))b.setAttribute('aria-pressed',+b.dataset.metal===color)
 document.body.dataset.color=color
 draw()
}
for(const button of document.querySelectorAll('[data-metal]'))button.onclick=()=>{
 chosen=+button.dataset.metal
 finish()
}
const url=(i,folder='renders')=>folder+'/'+key+String(i+1).padStart(4,'0')+'.jpg'
let index=1,isLive=false,zoom=1,ring,renderer,pivot,scale,pan=[0,0],request=0,loading
let camera,scene
function draw(){
 if(!isLive||!ring||request)return
 request=requestAnimationFrame(()=>{
  request=0
  const {root,mat}=ring
  root.position.copy(pivot).applyQuaternion(root.quaternion).negate()
  mat.uniforms.origin.value.copy(root.position)
  mat.uniforms.axis.value.set(0,0,1).applyQuaternion(root.quaternion)
  camera.zoom=2*zoom/scale;camera.updateProjectionMatrix()
  renderer.render(scene,camera)
 })
}
function resize(){
 if(renderer){
  const n=Math.min(1520,Math.round(stage.clientWidth*Math.max(1.5,devicePixelRatio)))
  const ratio=$('main').clientWidth/stage.clientWidth
  renderer.domElement.style.width=ratio*100+'%'
  camera.left=-ratio;camera.right=ratio
  renderer.setSize(Math.round(n*ratio),n,false);draw()
 }
}
const observer=new ResizeObserver(resize)
observer.observe(stage);observer.observe($('main'))
async function init(){
 const [{prepare,imported},three]=await Promise.all([import('./blender.js'),import('./three.module.js')])
 T=three
 camera=new T.OrthographicCamera(-1,1,1,-1,.1,180)
 scene=new T.Scene()
 camera.position.z=65
 await prepare()
 for (const k of ['Pear','Oval','Classic'])rings[k]=imported({key:k,gem:0,paveCt:.006,size:17,metal:native[k],ct:2,pave:2},5)
 ring=rings[key]
 renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 stage.appendChild(renderer.domElement);scene.add(ring.root)
 resize()
}
function adjust(f){
 zoom=Math.min(3.8,Math.max(1,zoom*f))
 $('#out').disabled=zoom<=1;$('#in').disabled=zoom>=3.8
 if(isLive){draw();return}
 const limit=stage.clientWidth*(zoom-1)/2
 pan=pan.map(v=>Math.min(limit,Math.max(-limit,v)))
 shot.style.transform='translate('+pan[0]+'px,'+pan[1]+'px) scale('+zoom+')'
 stage.style.cursor=zoom>1?'move':'zoom-in'
 stage.style.touchAction=zoom>1?'none':'pan-y'
}
function select(i){
 free=false
 index=(i+11)%11
 ;[...strip.children].forEach((el,k)=>el.setAttribute('aria-current',k===index))
 strip.scrollLeft=strip.children[index].offsetLeft-strip.offsetLeft-(strip.clientWidth-strip.children[index].offsetWidth)/2
 shot.src=$('#open').href=url(index)

 $('#num').textContent=String(index+1).padStart(2,'0')+' / 11'
 $('#label').textContent=titles[index]
 if(isLive){
  let [[w,x,y,z],loc,s]=ring.frames[index]
  ring.root.quaternion.set(x,y,z,w).normalize()
  pivot=new T.Vector3(...loc).negate().applyQuaternion(ring.root.quaternion.clone().invert())
  scale=s
 }
 $('main').classList.toggle('detail',index>=5&&index<=8)
 pan=[0,0];zoom=1;adjust(1)
}
titles.forEach((v,i)=>{
 const b=document.createElement('button')
 b.title=v;b.innerHTML='<img alt="'+v+'" src="'+url(i,'thumbs')+'">'
 b.onclick=()=>select(i);strip.appendChild(b)
})
async function mode(live){
 if(live===isLive)return
 if(live){
  $('#live').disabled=true;$('#hint').textContent=t('Загружаю модель…','Loading model…')
  try{await (loading??=init())}catch(e){console.error(e);$('#hint').textContent=t('Для 3D нужен WebGL 2. Доступны ракурсы.','3D needs WebGL 2. Gallery available.');return}
  $('#live').disabled=false
 }
 isLive=live
 document.body.classList.toggle('editing',live)
 if(live)finish()
 else chosen=null
 stage.style.cursor=''
 stage.style.touchAction='none'
 $('main').classList.toggle('live',live)
 $('#live').setAttribute('aria-pressed',live);$('#still').setAttribute('aria-pressed',!live)
 $('#hint').textContent=live?t('Вращай кольцо мышью или пальцем','Drag to rotate'):t('Нажми на кольцо, чтобы приблизить','Select the ring to zoom in')
 select(index)
}
for(const button of document.querySelectorAll('[data-key]')){
 button.onclick=()=>{
  if(button.dataset.key===key)return
  const keep=free&&isLive?ring.root.quaternion.clone():null
  const z=zoom,oldPan=pan
  key=button.dataset.key
  for(const b of document.querySelectorAll('[data-key]'))b.setAttribute('aria-pressed',b.dataset.key===key)
  if(renderer){
   scene.remove(ring.root)
   ring=rings[key];scene.add(ring.root)
   if(isLive)finish()
  }
  ;[...strip.children].forEach((el,k)=>el.firstChild.src=url(k,'thumbs'))
  syncLabel()
  select(index)
  if(keep){ring.root.quaternion.copy(keep);free=true}
  pan=oldPan;adjust(z)
 }
}
$('#save').onclick=()=>{
 if(!ring||!isLive)return
 requestAnimationFrame(()=>{
  renderer.render(scene,camera)
  const c=document.createElement('canvas'),source=renderer.domElement
  c.height=source.height;c.width=source.width
  const ctx=c.getContext('2d')
  ctx.fillStyle='#f6f7f8'
  ctx.fillRect(0,0,c.width,c.height)
  ctx.drawImage(source,(c.width-source.width)/2,0)
  c.toBlob(blob=>{
   const a=document.createElement('a')
   a.href=URL.createObjectURL(blob)
   a.download=key+'-'+['Yellow','White','Rose'][chosen??native[key]]+'.png'
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  })
 })
}
$('#live').onclick=()=>mode(true);$('#still').onclick=()=>mode(false)
$('#prev').onclick=()=>select(index-1);$('#next').onclick=()=>select(index+1)
$('#reset').onclick=()=>select(index)
$('#out').onclick=()=>adjust(1/1.35);$('#in').onclick=()=>adjust(1.35)
window.onkeydown=e=>{
 if(e.key==='ArrowRight')select(index+1)
 if(e.key==='ArrowLeft')select(index-1)
 if(e.key==='Escape')select(index)
}
stage.onwheel=e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();adjust(Math.exp(-e.deltaY*.0018))}}
const pointers=new Map(),dist=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
let travel=0
stage.onpointerdown=e=>{
 if(!pointers.size)travel=0
 stage.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
}
stage.onpointermove=e=>{
 const a=pointers.get(e.pointerId)
 if(!a)return
 const dx=e.clientX-a.x,dy=e.clientY-a.y,pinch=pointers.size===2&&dist()
 a.x=e.clientX;a.y=e.clientY
 travel+=Math.hypot(dx,dy)
 if(pinch){travel=100;adjust(dist()/pinch);return}
 if(isLive){
  free=true
  const k=4/stage.clientWidth/zoom
  ring.root.quaternion.premultiply(new T.Quaternion().setFromEuler(new T.Euler(dy*k,dx*k,0))).normalize()
  draw()
 }else if(zoom>1){
  pan[0]+=dx;pan[1]+=dy;adjust(1)
 }
}
stage.onpointerup=e=>{
 pointers.delete(e.pointerId)
 if(!isLive&&travel<5){
  const r=stage.getBoundingClientRect()
  pan=[r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY]
  adjust(zoom>1?1/zoom:2)
 }
}
stage.onpointercancel=e=>pointers.delete(e.pointerId)
function syncLabel(){
 for(const button of document.querySelectorAll('[data-key]')){
  const selected=button.dataset.key===key
  button.setAttribute('aria-pressed',selected)
  if(selected)shot.alt='Lumière · '+button.querySelector('span').firstChild.textContent+' · '+button.querySelector('small').textContent
 }
}
const frame=window.frameElement
if(frame){
 const setHeight=()=>{frame.style.height=Math.ceil(document.body.getBoundingClientRect().height)+'px'}
 const room=()=>document.documentElement.style.setProperty('--room',Math.min(1150,window.parent.innerHeight-80)+'px')
 room()
 new ResizeObserver(setHeight).observe(document.body)
 const respond=new ResizeObserver(room)
 respond.observe(frame.ownerDocument.documentElement)
 addEventListener('pagehide',()=>respond.disconnect(),{once:true})
 $('#editor').hidden=!frame.hasAttribute('data-editor')
 for(const id of ['selectRing','editor']){
  $('#'+id).onclick=()=>frame.dispatchEvent(new CustomEvent('lumiere-select',{detail:{key,metal:chosen??native[key],edit:id==='editor'}}))
 }
}else document.querySelector('.request').hidden=true
syncLabel()
select(1)
if(params.get('live')==='1')mode(true)
