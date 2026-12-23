'use strict'
let petDownload='',portraitData,petTemplate
async function petInstall(){
 if(demo)return toast('Войдите в свою пару, чтобы подключить виджет')
 const load=async file=>{const r=await fetch(file+'?v=7');if(!r.ok)throw Error('load');return r}
 if(!portraitData||!petTemplate){
  const [images,template]=await Promise.all([load('portraits.json'),load('persik.js')])
  portraitData=await images.json()
  petTemplate=await template.text()
 }
 const p=state.pet||{},levels=petNeeds(p)
 const mood=petMood(levels)
 const src=portraitData[p.wear]||portraitData.plain
 petDownload=''
 modal('Виджет питомца','<div class="petExample"><strong>'+esc(p.name||'Персик')+' · Ур. '+petProgress(p).level+'</strong><img alt="" src="data:image/png;base64,'+src+'"><span>'+mood+'</span><b>Сытость '+levels[0]+'%</b></div><div id="petExport">'+primary('preparePet','Подготовить виджет')+'</div><small>В файле будет личный ключ чтения состояния питомца. Не пересылайте его. Каждый партнёр устанавливает свой виджет.</small><ol><li>Установите <a href="https://apps.apple.com/app/scriptable/id1405459188" target="_blank" rel="noopener">Scriptable</a>.</li><li>Скачайте файл и откройте через «Поделиться» в Scriptable. Или вставьте скрипт вручную под именем «Персик».</li><li>Запустите ▶, затем добавьте на экран Домой маленький виджет Scriptable. В настройках виджета выберите «Персик».</li></ol><small>Обновление запрашивается каждые 20 минут. Время выбирает iOS. Без сети виджет покажет последнее сохранённое состояние.</small>'+btn('revokePet','Отключить мои виджеты питомца','mini'))
}
async function preparePet(){
 const key=await rpc('petKey')
 if(!/^[a-f0-9-]{36}$/.test(key)||!$('#petExport'))throw Error()
 petDownload=petTemplate.replace('PROJECT_VALUE',PROJECT_URL).replace('PUBLISHABLE_VALUE',PUBLIC_KEY).replace('TICKET_VALUE',key).replace('ART_VALUE',JSON.stringify(portraitData))
 $('#petExport').innerHTML=primary('savePet','Скачать для Scriptable')+btn('copyPet','Скопировать скрипт','secondary')
}
function savePet(){
 const file={name:'Персик',icon:{glyph:'paw',color:'deep-pink'},always_run_in_app:false,share_sheet_inputs:[],script:petDownload}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(file)],{type:'application/octet-stream'}))
 a.download='Persik.scriptable'
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
async function revokePet(){
 if(!confirm('Отключить доступ всех ваших копий виджета Персика? Виджет партнёра продолжит работать.'))return
 await rpc('petRevoke')
 petDownload=''
 dlg.close()
 toast('Доступ отключён')
}
