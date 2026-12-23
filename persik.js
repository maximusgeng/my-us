// Scriptable • Персик. Файл содержит личный ключ чтения питомца.
const link = 'https://maximusgeng.github.io/my-us/?v=7'
const endpoint = 'PROJECT_VALUE/rest/v1/rpc/pet_snapshot'
const publicKey = 'PUBLISHABLE_VALUE'
const ticket = 'TICKET_VALUE'
const art = ART_VALUE
const w = new ListWidget()
w.url = link
w.setPadding(10,12,10,12)
const gradient = new LinearGradient()
gradient.colors = [new Color('#443464'),new Color('#863e61')]
gradient.locations = [0,1]
w.backgroundGradient = gradient
const now = Date.now()
const cache = FileManager.local()
const path = cache.joinPath(cache.cacheDirectory(), 'persik-'+ticket.slice(-12)+'.json')
let p, offline=false, revoked=false
try {
 const r=new Request(endpoint)
 r.method='POST'
 r.headers={'apikey':publicKey,'Content-Type':'application/json'}
 r.body=JSON.stringify({ticket})
 r.timeoutInterval=8
 const text=await r.loadString()
 if(![200,204].includes(r.response.statusCode))throw Error('network')
 p=text?.trim()?JSON.parse(text):null
 if(!p){
  revoked=true
  if(cache.fileExists(path))cache.remove(path)
 }else if(typeof p.xp==='number'){
  cache.writeString(path,JSON.stringify(p))
 }else throw Error('data')
}catch(e){
 offline=true
 if(!revoked&&cache.fileExists(path))p=JSON.parse(cache.readString(path))
}
function label(value,size,bold=false){
 const t=w.addText(value)
 t.font=bold?Font.boldSystemFont(size):Font.mediumSystemFont(size)
 t.textColor=new Color('#fff8eb')
 t.minimumScaleFactor=.6
 t.lineLimit=1
 t.centerAlignText()
}
if(p&&typeof p.xp==='number'){
 const needs=['feed','play','pat'].map((k,i)=>p[k]?Math.min(100,Math.max(0,100-Math.floor((now-Date.parse(p[k]))/36000/[24,36,48][i]))):[55,65,75][i])
 const low=Math.min(...needs)
 const mood=low<40?['Хочу вкусняшку','Поиграем?','Погладь меня'][needs.indexOf(low)]:low>=80?'Мур-р, как хорошо!':'Рад вам обоим'
 const level=Math.floor((1+Math.sqrt(1+.4*p.xp))/2)
 label((p.name||'Персик')+' · Ур. '+level,14,true)
 w.addSpacer()
 const image=w.addImage(Image.fromData(Data.fromBase64String(art[p.wear]||art.plain)))
 image.imageSize=new Size(79,65)
 image.centerAlignImage()
 w.addSpacer()
 label(mood,12)
 w.addSpacer(3)
 label((offline?'Офлайн · ':'')+'Сытость '+needs[0]+'%',13,true)
}else{
 label('Персик',18,true)
 w.addSpacer(8)
 label(revoked?'Доступ отключён':'Нет соединения',13)
 label(revoked?'Создайте новый виджет':'Попробуйте позже',11)
}
w.refreshAfterDate=new Date(now+20*60*1000)
if(!config.runsInWidget)await w.presentSmall()
Script.setWidget(w)
Script.complete()
