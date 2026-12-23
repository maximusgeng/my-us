'use strict';
const $=s=>document.querySelector(s),main=$('main'),dlg=$('dialog'),db=PROJECT_URL&&PUBLIC_KEY?createClient(PROJECT_URL,PUBLIC_KEY):null;
const photos=new Map();let state,tab=0,demo=false,busy=false,map,point,timer,epoch=0;
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const localDay=()=>{let d=new Date();return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const date=d=>new Date(d+'T12:00:00').toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric'});
const diff=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000);
const btn=(a,t,c='')=>'<button type="button" class="'+c+'" data-act="'+a+'">'+t+'</button>';
const primary=(a,t)=>btn(a,t,'primary'),items=k=>state.items.filter(x=>x.kind===k),name=id=>esc(id===state.a?state.first:state.second);
const titles=['Сегодня','История','Желания','Планы','Письма'];
const paths=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M3 4H21V20H3ZM3 17L9 11L13 15L16 12L21 17M15 8h1','M12 21C-9 7 8 -1 12 7C16 -1 33 7 12 21Z','M3 6H21V21H3ZM7 3V8M17 3V8M3 11H21M8 16H11','M2 5H22V19H2ZM2 6L12 14L22 6'];
const qs='Какой наш день хочется прожить ещё раз?|Что у меня получается лучше, чем мне кажется?|Какую традицию заведём этой зимой?|Какой запах напоминает тебе обо мне?|Что тебя рассмешило на этой неделе?|Куда бы мы поехали на один день?|Когда ты особенно чувствуешь мою поддержку?|Какой фильм похож на нашу историю?|Какой завтрак приготовим друг другу?|Какое наше фото стоит распечатать?|Чему нам стоит научиться вместе?|Какой момент нашего знакомства помнишь лучше всего?|Какая песня могла бы стать нашей?|Как выглядит идеальное воскресенье вдвоём?|Какой мой маленький жест тебе дорог?|Что хочется успеть до конца года?|Как бы мы назвали наше кафе?|Как я могу сделать твой завтрашний день лучше?|Какая моя привычка тебя забавляет?|Какое место ты мечтаешь мне показать?|За что хочется сказать спасибо сегодня?'.split('|');
const question=d=>qs[Math.abs(diff(d,'2020-01-01'))%qs.length];
function toast(s){clearTimeout(timer);let el=dlg.open?$('#msg'):$('#toast');el.textContent=s;timer=setTimeout(()=>el.textContent='',4500)}
function modal(title,html){dlg.innerHTML='<div class="row"><h2>'+title+'</h2>'+btn('close','✕')+'</div>'+html+'<p id="msg"></p>';dlg.showModal()}
function form(a,html,t){return '<form data-op="'+a+'">'+html+'<button class="primary">'+t+'</button></form>'}
const dayInput=(title,limits='')=>'<label>'+title+'<input type="date" name="day" required value="'+localDay()+'" '+limits+'></label>';
const file='<label>Фотография<input type="file" name="photo" accept="image/*"></label>';
function login(){main.innerHTML='<article class="hero"><h1 class="big">Мы</h1><p>Место для ваших общих историй</p></article><article>'+(db?'<h2>Вход</h2>'+form('login','<label>Почта<input name="email" type="email" autocomplete="username" required></label><label>Пароль<input name="password" type="password" autocomplete="current-password" required></label>','Войти'):'<h2>Познакомьтесь с «Мы»</h2><p>Для совместного доступа подключите Supabase по инструкции в README.md.</p>')+primary('demo','Посмотреть демо')+'<small>Изменения в демо исчезнут после перезагрузки.</small></article>'}
async function rpc(op,p={}){
 if(demo){
 let s=state,x=s.items.find(i=>i.id===p.id);
 if(op==='add'&&p.kind==='mood')s.items=s.items.filter(i=>i.kind!=='mood');if(op==='add')s.items.unshift({...p,id:crypto.randomUUID(),owner:s.me});
 if(op==='toggle')x.done=!x.done;
 if(op==='delete')s.items=s.items.filter(i=>i!==x);
 if(op==='date')s.since=p.day;
 if(op==='cover')s.cover=p.photo;
 if(op==='image')return x?.photo||s.cover;
 return s}
 let {data,error}=await db.rpc('our_app',{op,p});if(error)throw error;return data
}
async function update(op='read',p={},silent=false){
 let token=++epoch, next=await rpc(op,p);if(token!==epoch)return;
 if(silent&&(dlg.open||$('form')||JSON.stringify(state)===JSON.stringify(next)&&main.dataset.today===localDay()))return;
 state=next;dlg.close();render()
}
function render(){
 let s=state,d=localDay();main.dataset.today=d;
 let header='<header><h1>Мы <span style="color:#b95778">♡</span></h1>'+btn('settings',demo?'Демо · Настройки':'Настройки')+'</header>';
 if(s.stage){let create=s.stage==='create';main.innerHTML='<h1>Мы</h1><article><h2>'+(create?'Начало истории':'Приглашение')+'</h2>'+form(s.stage,'<label>Ваше имя<input name="body" maxlength="32" required></label>'+(create?dayInput('Вместе с','max="'+d+'"'):'<label>Код от партнёра<input name="code" required autocapitalize="off"></label>'),create?'Создать пару':'Присоединиться')+btn('logout','Выйти','mini')+'</article>';return}
 let days=diff(d,s.since),moods=items('mood'),answers=items('answer').filter(x=>x.day===d);
 let plans=items('plan').sort((a,b)=>a.day.localeCompare(b.day)),up=plans.find(x=>x.day>=d);
 let html='';
 if(!tab){
 html='<article class="hero">'+btn('cover','Фото ＋')+'<h3>'+name(s.a)+(s.b?' и '+name(s.b):'')+'</h3><div class="big">'+days+' '+(days%100>=11&&days%100<=14?'дней':['дней','день','дня','дня','дня'][days%10]||'дней')+'</div><p>Вместе с '+date(s.since)+'</p></article>'+
 (s.code?'<article><h3>Пригласите партнёра</h3>'+primary('invite','Показать код')+'</article>':'')+
 '<article class="question"><small>ВОПРОС ДНЯ</small><h2>'+question(d)+'</h2>'+answers.map(answer).join('')+(answers.some(x=>x.owner===s.me)?(answers.length<2?'<small>Ждём второй ответ</small>':''):primary('answer','Ответить'))+btn('archive','Прошлые ответы','mini')+'</article>'+
 '<div class="grid">'+btn('idea','<b>✧</b>Куда пойдём?')+btn('memory','<b>＋</b>Новый момент')+'</div>'+
 '<article><h3>Как настроение?</h3>'+[s.a,s.b].filter(Boolean).map(id=>{let m=moods.find(x=>x.owner===id);return '<p>'+name(id)+' · '+(m?esc(m.body)+' <small>'+date(m.day)+'</small>':'—')+'</p>'}).join('')+'<div class="mood">'+['🥰','😎','😴','🥺','😤','🤗'].map(m=>btn('mood:'+m,m)).join('')+'</div></article>'+(up?'<h2>Скоро</h2>'+card(up):'')
 }else{
 let k=['','memory','wish','plan','letter'][tab],list=items(k);
 if(tab===1)list.sort((a,b)=>b.day.localeCompare(a.day));
 if(tab===3)list=plans;
 html='<h2>'+['','Наши моменты','Хочу с тобой','Календарь','Капсула времени'][tab]+'</h2>'+primary(k,['','＋ Добавить момент','＋ Загадать желание','＋ Добавить событие','Написать письмо'][tab]);
 if(tab===1&&list.some(x=>x.lat!=null))html+=btn('map','Открыть карту мест','soft');
 if(tab===2)html+=btn('idea','✧ Идеи для свиданий','soft');
 if(tab===3)html+='<article>♡ Годовщина · '+date(s.since).split(' ').slice(0,2).join(' ')+'</article>';
 html+=list.map(card).join('')||'<article>Здесь появятся ваши записи.</article>'
 }
 main.innerHTML=header+html+'<nav>'+titles.map((t,i)=>btn('tab:'+i,'<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'+t,i===tab?'active':'')).join('')+'</nav>';
 if(!tab)loadImage($('.hero'));document.querySelectorAll('img[data-id]').forEach(el=>loadImage(el,el.dataset.id))
}
async function loadImage(el,id){try{let key=id||state.version,src=photos.get(key)||await rpc('image',{id});if(!demo&&src){if(photos.size>=40)photos.delete(photos.keys().next().value);photos.set(key,src)}if(!src||!el.isConnected)return;if(id)el.src=src;else el.style.backgroundImage='url("'+src+'")'}catch{toast('Не удалось загрузить фото')}}
function answer(x){return '<p><b>'+name(x.owner)+'</b> · '+esc(x.body??'Ответ пока скрыт')+'</p>'}
function card(x){let locked=x.kind==='letter'&&(!x.body||demo&&x.day>localDay());return '<article id="i'+x.id+'"><small>'+name(x.owner)+' · '+(locked?'Откроется ':'')+date(x.day)+'</small>'+(x.photo?'<img class="photo" loading="lazy" data-id="'+x.id+'" alt="Наш момент">':'')+'<p>'+(locked?'🔒 Письмо в будущее':esc(x.body))+'</p>'+(x.kind==='wish'?btn('toggle:'+x.id,x.done?'✓ Исполнили':'Отметить исполненным','soft'):'')+(x.owner===state.me?btn('remove:'+x.id,'Удалить','mini'):'')+'</article>'}

function openMap(edit){
 map=L.map('map').setView([55.75,37.62],10);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
 let pin=xy=>L.marker(xy,{icon:L.divIcon({className:'pin',html:'♥',iconAnchor:[12,22]})}).addTo(map);
 if(edit){let marker;map.on('click',e=>{point=e.latlng;if(marker)marker.remove();marker=pin(point)})}
 else{let pts=items('memory').filter(x=>x.lat!=null).map(x=>{let xy=[x.lat,x.lng];pin(xy).bindPopup(esc(x.body));return xy});map.fitBounds(pts,{maxZoom:14,padding:[25,25]})}
 setTimeout(()=>map.invalidateSize(),150)
}
function compose(k,initial=''){
 point=null;
 let title={memory:'Новый момент',plan:'Событие',wish:'Желание',answer:question(localDay()),letter:'Письмо в будущее'}[k];
 modal(title,form(k,'<label>Текст<textarea name="body" maxlength="2000" required>'+esc(initial)+'</textarea></label>'+
 (k==='memory'?dayInput('Когда это было')+file+btn('place','＋ Отметить место','soft'):k==='plan'?dayInput('Дата'):k==='letter'?dayInput('Открыть в 00:00 UTC','min="'+localDay()+'"'):'')+(k==='answer'?'<input type="hidden" name="day" value="'+localDay()+'"><small>После отправки изменить ответ нельзя.</small>':''),'Сохранить'))
}
const ideas=[['Встретить закат с термосом чая','Снять друг другу фотопортреты на прогулке','Составить плейлист из песен о нас','Устроить вечер настольных игр'],['Купить незнакомые десерты и устроить слепую дегустацию','Сходить на утренний сеанс в кино','Собрать пикник у воды','Выбрать друг другу книги в букинистическом'],['Слепить вместе чашки на гончарном мастер-классе','Уехать на выходные в соседний город','Взять урок парного танца','Провести ночь в домике у озера']];
async function act(key){
 let [a,id]=key.split(':'),s=state;
 switch(a){
 case 'close':dlg.close();break;
 case 'demo':demo=true;state={me:'1',a:'1',b:'2',first:'Саша',second:'Женя',since:'2023-08-19',items:[{kind:'memory',id:'3',day:'2023-08-19',lat:55.74,lng:37.61,body:'Наша первая прогулка вдоль реки',owner:'2'}]};render();break;
 case 'tab':tab=+id;render();scrollTo(0,0);break;
 case 'logout':if(!demo){let {error}=await db.auth.signOut({scope:'local'});if(error)throw error}location.reload();break;
 case 'settings':modal('Настройки',form('date',dayInput('Вместе с','max="'+localDay()+'"').replace('value="'+localDay()+'"','value="'+s.since+'"'),'Изменить дату')+btn('logout',demo?'Выйти из демо':'Выйти','mini'));break;
 case 'invite':modal('Код для двоих','<p>Передайте код лично партнёру. Его нужно ввести со второй учётной записи.</p><input readonly value="'+s.code+'">'+primary('copy','Скопировать'));break;
 case 'copy':await navigator.clipboard.writeText(s.code);toast('Скопировано');break;
 case 'cover':modal('Обложка',form('cover',file,'Установить фото')+btn('reset','Вернуть иллюстрацию','mini'));break;
 case 'reset':await update('cover');break;
 case 'archive':{let arr=items('answer').filter(x=>x.day!==localDay());modal('Наши ответы',[...new Set(arr.map(x=>x.day))].map(d=>'<article><small>'+date(d)+'</small><h3>'+question(d)+'</h3>'+arr.filter(x=>x.day===d).map(answer).join('')+'</article>').join('')||'Пока пусто');break}
 case 'idea':modal('Куда пойдём?','<select id="budget"><option>Бесплатно</option><option>Небольшой бюджет</option><option>Особый случай</option></select><h3 id="idea"></h3>'+primary('roll','Другая идея')+btn('saveidea','Добавить в планы','mini'));$('#budget').onchange=()=>act('roll');return act('roll');
 case 'roll':{let choices=ideas[$('#budget').selectedIndex].filter(x=>x!==$('#idea').textContent);$('#idea').textContent=choices[Math.floor(Math.random()*choices.length)];break}
 case 'saveidea':compose('plan',$('#idea').textContent);break;
 case 'place':$('[data-act=place]').outerHTML='<small>Коснитесь карты, чтобы поставить точку</small>'+btn('locate','Найти меня')+'<div id="map"></div>';openMap(true);break;
 case 'locate':navigator.geolocation.getCurrentPosition(e=>map.setView([e.coords.latitude,e.coords.longitude],16),()=>toast('Геолокация недоступна. Выберите место вручную.'));break;
 case 'map':modal('Наши места','<div id="map"></div>');openMap(false);break;
 case 'mood':await update('add',{kind:a,body:id,day:localDay()});break;
 case 'toggle':await update(a,{id});break;
 case 'remove':if(confirm('Удалить запись у обоих?'))await update('delete',{id});break;
 default:compose(a)
 }}
async function compress(file){
 let img=new Image(),url=URL.createObjectURL(file);
 try{img.src=url;await img.decode();let c=document.createElement('canvas');
 for(let size of [1280,950,720,480]){let scale=Math.min(1,size/Math.max(img.width,img.height));c.width=img.width*scale;c.height=img.height*scale;c.getContext('2d').drawImage(img,0,0,c.width,c.height);let src=c.toDataURL('image/jpeg',.78);if(src.length<550000)return src}
 }finally{URL.revokeObjectURL(url)}
 throw Error('photo')
}
async function submit(f){
 let op=f.dataset.op,p=Object.fromEntries(new FormData(f));
 if(op==='login'){let {error}=await db.auth.signInWithPassword(p);if(error)throw Error('login');return update()}
 if(p.body!==undefined){p.body=p.body.trim();if(!p.body)return toast('Добавьте текст')}
 if(p.code)p.code=p.code.trim();
 if(p.photo?.size)p.photo=await compress(p.photo);else delete p.photo;
 if(op==='cover'&&!p.photo)return toast('Выберите фото');
 if(['cover','join','create','date'].includes(op))return update(op,p);
 if(op==='memory'&&point){p.lat=point.lat;p.lng=point.lng}
 await update('add',{day:localDay(),...p,kind:op});toast(demo?'Сохранено в демо':'Сохранено')
}
async function run(fn){
 if(busy)return;busy=true;epoch++;
 try{await fn()}catch(e){toast(({login:'Проверьте почту и пароль',code:'Код неверный или уже использован',photo:'Выберите другое фото'})[e.message]||'Не удалось выполнить действие. Проверьте сеть и настройки Supabase.')}finally{busy=false}
}
document.onclick=e=>{let b=e.target.closest('[data-act]');if(b)run(()=>act(b.dataset.act))};
document.onsubmit=e=>{e.preventDefault();run(()=>submit(e.target))};
async function refresh(){if(state&&!demo&&!busy&&!dlg.open&&!document.hidden&&!state.stage)try{await update('read',{},true)}catch{toast('Нет синхронизации. Повторим автоматически.')}}
setInterval(refresh,20000);document.addEventListener('visibilitychange',refresh);
login();if(db)run(async()=>{if((await db.auth.getSession()).data.session)await update()});



