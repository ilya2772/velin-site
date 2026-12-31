// A trilogy has two matching side stones. sideCt is the weight of one.
const weights=[.01,.015,.02,.03,.04,.05,.06,.08,.1,.12,.15,.18,.2,.25,.3,.35,.4,.45,.5]
export const defaults={band:0,metal:0,size:17,width:2,mount:0,gem:1,cut:0,ct:2,east:0,side:5,accent:0,sideMode:1,sideCt:.1,pave:2,coverage:1,paveCt:.006,melee:1,solo:0}
export const fields=['band','mount','gem','side','pave']
export const codes={band:['A1','A2','A4','A5','A6','A7','A8','A10','A11','A12','A13'],mount:series('B',12),side:['C0',...series('C',11)],pave:series('D',9)}
function series(prefix,n){return Array.from({length:n},(_,i)=>prefix+(i+1))}
const gems=['Diamond|Бриллиант','Emerald|Изумруд','Sapphire|Сапфир','Ruby|Рубин','Morganite|Морганит','Yellow diamond|Жёлтый бриллиант','Pink diamond|Розовый бриллиант','Blue diamond|Голубой бриллиант','Aquamarine|Аквамарин','Paraíba|Параиба','Black diamond|Чёрный бриллиант']
export const choices={
  band:['Classic|Классика','Tapered|Сужение','Split|Раздвоенная','Knife edge|Ребро','Twisted|Витая','Cathedral|Свод','Bypass|Встречная','Torsion|Торсион','Pyramid|Шипы','Double pyramid|Двойные шипы','Scales|Чешуя'],
  metal:['18K Yellow gold|18К Жёлтое золото','18K White gold|18К Белое золото','18K Rose gold|18К Розовое золото','14K Yellow gold|14К Жёлтое золото','14K White gold|14К Белое золото','14K Rose gold|14К Розовое золото','Platinum 950|Платина 950'],
  mount:['Four prongs|4 крапана','Six prongs|6 крапанов','Bezel|Ободок','Half bezel|Полуободок','Tulip|Тюльпан','Lotus|Лотос','Double claw|Парные крапаны','Hidden halo|Скрытое гало','Crown|Корона','Compass|Компас','Floating|Парящий','Ice Signature|Ice Signature'],
  gem:gems,accent:gems,
  side:['None|Без камней','Round|Круг','Pear|Груша','Marquise|Маркиз','Trillion|Триллион','Tapered baguette|Суженный багет','Baguette|Багет','Half moon|Полумесяц','Trapezoid|Трапеция','Cadillac|Кадиллак','Kite|Кайт','Shield|Щит'],
  pave:['Plain|Без дорожки','Short pavé|Короткая','Half pavé|Половина','Three-quarter|Три четверти','Full pavé|По кругу','Double row|Двойной ряд','Side pavé|На торце','Channel|Канал','Graduated|Градация'],
  cut:['Emerald cut|Изумрудная','Round|Круг','Oval|Овал','Pear|Груша','Cushion|Кушон','Marquise|Маркиз','Princess|Принцесса','Radiant|Радиант','Asscher|Ашер','Heart|Сердце','Baguette|Багет','Trillion|Триллион'],
  ct:Array.from({length:12},(_,i)=>(i+1)/2),width:[1.6,2,2.4,2.8,3.2,3.6,4],size:[15,15.5,16,16.5,17,17.5,18,18.5,19,19.5,20],
  east:['Original|Исходная','Rotate 90°|Поворот 90°'],solo:[0,1],
  sideMode:['Small|Маленький','Medium|Средний','Large|Большой','Custom|Свой'],
  sideCt:weights,
  coverage:['Short|Короткая','Half|½','Three quarters|¾','Full|Полная'],
  paveCt:[.0005,.0008,.001,.0015,.002,.003,.004,.005,.006,.008,.01,.012,.015,.02,.025,.03,.04,.05],
  // Retained for the standalone Classic viewer and older saved designs.
  melee:['Fine|Мелкие','Medium|Средние','Large|Крупные']
}
export const items=key=>choices[key].map((v,i)=>typeof v==='string'?i:v)
export const valid=data=>data&&Object.keys(defaults).every(key=>{
  if(key==='sideCt')return Number.isFinite(data[key])&&data[key]>0&&data[key]<=3
  return items(key).includes(data[key])
})
function migrateWeights(data){
  if(!data||typeof data!=='object')return
  // Keep the first pair and its original weight in old projects. A former
  // cluster becomes one round on each side, without rewriting localStorage.
  const {pairs,sideCt2,sideCt3,clusterCt,scale=1,...c}=data
  if(c.paveCt===undefined)c.paveCt=[.002,.006,.015][c.melee??1]
  if(c.sideMode===undefined||pairs!==undefined)c.sideMode=3
  if(c.side===12){
    c.side=1
    c.sideCt=clusterCt??[.01,.015,.03][scale]
    c.sideMode=3
  }
  if(c.sideCt===undefined)c.sideCt=[.05,.1,.18][scale]
  return c
}
export function readSaved(){
  try{
    const saved=migrateWeights(JSON.parse(localStorage.getItem('ice.studio.v2')))
    if(valid(saved))return saved
    const old=JSON.parse(localStorage.getItem('ice.studio.v1'))
    if(old&&old.band!==2){
      const updated={...defaults,...migrateWeights(old),band:old.band===3?2:old.band,side:[0,5,1,2][old.side],pave:[0,1,2,4][old.pave]}
      if(valid(updated))return updated
    }
  }catch{}
}
export const sideCuts=[null,1,3,5,11,12,10,13,14,15,16,17]
export const dimensions=[[4.62,3.21],[3.96,3.96],[3.36,4.52],[4.62,3.2],[3.7,3.7],[5.65,2.94],[3.55,3.55],[4.42,3.35],[3.61,3.61],[4.2,3.9],[4.93,2.67],[4.39,4.03],[1.68,1.05],[1.07,1.76],[1.15,1.5],[1.55,1.38],[1.95,1.18],[1.29,1.62]]


// Use the same round-stone dimensions as the centre stone at 2 ct.
export const roundRadius=ct=>dimensions[1][0]*Math.cbrt(ct/2)
export const roundCarats=r=>2*(r/dimensions[1][0])**3
export function paveOptions(c){
  const twoRows=c.band===2||c.pave===5
  const space=c.pave===6?.55:twoRows?c.width*.21:c.pave===7||c.band===1?c.width*.32:c.width*.416
  const limit=space*(twoRows?.89:1)
  return choices.paveCt.filter(ct=>roundRadius(ct)<=limit)
}
export const paveWeight=c=>Math.min(c.paveCt,paveOptions(c).at(-1))
