// Scriptable • Мы
const since = 'DATE_VALUE'
const mode = 'MODE_VALUE'
const path = FileManager.local()
const file = path.joinPath(path.documentsDirectory(), 'my-us-'+Script.name()+'.jpg')
const w = new ListWidget()
w.url = 'https://maximusgeng.github.io/my-us/'
w.setPadding(16,16,16,16)
w.backgroundColor = new Color('#753f65')
let image = null
if(mode !== 'days'){
 if(!config.runsInWidget){
  try{const photo = await Photos.fromLibrary()
   if(photo){
    const c=new DrawContext()
    c.size=new Size(850,850)
    c.respectScreenScale=false
    const scale=850/Math.min(photo.size.width,photo.size.height)
    const width=photo.size.width*scale,height=photo.size.height*scale
    c.drawImageInRect(photo,new Rect((850-width)/2,(850-height)/2,width,height))
    path.writeImage(file,c.getImage())
   }
  }catch(e){}
 }
 if(path.fileExists(file))image=path.readImage(file)
 if(image)w.backgroundImage=image
}
const now=new Date()
const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())
const n=Math.max(0,Math.round((today-Date.parse(since+'T00:00:00Z'))/86400000))
function line(s,font,color){
 const t=w.addText(s)
 t.font=font
 t.textColor=new Color(color)
 t.lineLimit=1
 t.minimumScaleFactor=0.56
 t.shadowColor=new Color('#160a20',0.55)
 t.shadowRadius=4
}
if(mode!=='photo'||!image){
 const g=new LinearGradient()
 g.colors=image?[new Color('#100318',0),new Color('#17051f',0.86)]:[new Color('#de849e'),new Color('#533461')]
 g.locations=[0,1]
 w.backgroundGradient=g
 line('Мы  ♡',Font.semiboldSystemFont(16),'#ffffff')
 w.addSpacer()
 line(String(n),Font.boldSystemFont(42),'#ffffff')
 const unit=n%100>=11&&n%100<=14?'дней':(['дней','день','дня','дня','дня'][n%10]||'дней')
 line(unit+' вместе',Font.mediumSystemFont(15),'#ffe5ee')
}
w.refreshAfterDate=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,1)
if(!config.runsInWidget)await w.presentSmall()
Script.setWidget(w)
Script.complete()
