'use strict'
const petKinds=['feed','play','pat']
const petLabels=['Сытость','Игра','Ласка']
const petWords=['Покормить','Поиграть','Погладить']
const petIcons=['M3 11H21Q20 21 12 21Q4 21 3 11ZM5 11Q4 6 9 7Q12 1 15 7Q20 6 19 11','M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M5 5L19 19M2 12Q12 11 12 2M12 22Q12 12 22 12','M12 21C-9 7 8 -1 12 7C16 -1 33 7 12 21Z']
const costumes=`<g class="costumes" stroke-width="2">
 <g data-style="bow" transform="translate(217 43) rotate(22)" fill="#e84f7c">
 <path d="M0 0Q-25 -23 -19 6Q-18 17 0 4Q20 18 20 3Q23 -22 0 0Z"/><circle r="6" fill="#ffb1b8"/><path stroke="#fff1d2" d="M-14 -3l3 2M11 0l4 -3"/>
 </g>
 <g data-style="flower" transform="translate(141 42)" stroke="#ae632a" fill="#fffae5">
 ${Array.from({length:7},(_,i)=>'<ellipse rx="6" ry="10" cy="-10" transform="rotate('+i*360/7+')"/>').join('')}
 <circle r="8" fill="#ffbd31"/>
 </g>
 <g data-style="glasses" stroke="#48344e" stroke-width="3">
 <path d="M123 67L138 70M172 71Q180 65 188 71M222 70L237 67" fill="none"/>
 <circle cx="155" cy="72" r="17" fill="#cea2ff" fill-opacity=".26"/><circle cx="205" cy="72" r="17" fill="#cea2ff" fill-opacity=".26"/>
 <path stroke="#fff9de" stroke-width="2" d="M143 68l6 -7M193 68l6 -7"/>
 </g>
 <g data-style="wizard" transform="rotate(-9 180 33)" stroke="#483269">
 <path fill="#7355b3" d="M148 33Q173 -13 200 9L209 15L189 16L211 35Z"/>
 <path fill="#ffb340" d="M151 28L205 24L210 31L148 37Z"/>
 <ellipse cx="180" cy="36" rx="43" ry="7" fill="#9774db"/>
 <path fill="#fff5a2" stroke="none" d="M173 11L175 16L181 16L176 20L178 25L173 22L168 25L170 20L165 16L171 16Z"/>
 </g>
 <g data-style="crown" transform="rotate(6 180 30)" stroke="#a8571f" fill="#ffd858">
 <path d="M157 39L150 12L168 23L180 6L193 23L210 12L203 39Z"/>
 <circle cx="150" cy="12" r="4"/><circle cx="210" cy="12" r="4"/><circle cx="180" cy="6" r="4"/>
 <path d="M156 33H204V41H156Z" fill="#ffb635"/><path d="M180 20l5 6 -5 6 -5 -6Z" fill="#f35a76"/>
 </g>
</g>`
const petDrawing=`<svg viewBox="0 0 360 184" aria-hidden="true" class="catScene">
<defs>
 <linearGradient id="wall" x2="0" y2="1"><stop stop-color="#bba9e0"/><stop offset="1" stop-color="#ffdecb"/></linearGradient>
 <linearGradient id="fur" x2=".2" y2="1"><stop stop-color="#ffd395"/><stop offset="1" stop-color="#f29456"/></linearGradient>
 <linearGradient id="mat" x2="0" y2="1"><stop stop-color="#cc758b"/><stop offset="1" stop-color="#a44d74"/></linearGradient>
 <path id="shine" d="M0 -7Q0 0 6 0Q0 0 0 7Q0 0 -6 0Q0 0 0 -7" fill="#fff9cd"/>
 <path id="love" d="M0 6C-18 -6 -5 -12 0 -5C5 -12 18 -6 0 6" fill="#ec5478" stroke="#fff4dd" stroke-width="1.3"/>
</defs>
<path fill="url(#wall)" d="M0 0H360V184H0Z"/>
<circle cx="266" cy="50" r="25" fill="#fff0bc"/><circle cx="266" cy="50" r="35" fill="#fff1cd" opacity=".21"/>
<path fill="#fff5ec" opacity=".67" d="M0 68Q22 57 41 61C44 43 70 40 77 57Q88 53 99 68ZM241 75Q258 62 276 68Q299 42 323 63Q344 59 360 74Z"/>
<path d="M0 89Q50 73 125 106T290 91L360 81V152H0" fill="#af93bf"/>
<path d="M0 106L44 88L65 100L85 86L112 104V134H0M219 121L247 101L261 109L304 86L343 107L360 96V149H219Z" fill="#8d7ba6"/>
<path stroke="#ffdda1" stroke-width="5" d="M71 106v7m11 -7v7m14 -7v7m192 -7v7m11 -7v7m11 -7v7"/>
<g fill="#fff1e0"><path d="M0 118H360V129H0ZM75 0H81V122H75ZM310 0H316V122H310Z"/><path d="M0 0H360V7H0Z"/></g>
<path fill="#ffe2c9" d="M0 128H360V184H0Z"/>
<path fill="#f3c7b5" d="M0 128H360V133H0ZM0 168H360V170H0Z"/>
<path fill="#f6b6b9" d="M0 0H54Q55 39 28 76Q44 117 44 131Q20 137 0 128ZM360 0H316Q317 43 341 79Q321 112 325 133Q345 139 360 129Z"/>
<path fill="#d78e9c" d="M16 0Q25 37 15 70Q37 33 34 0ZM15 78Q12 106 21 133L31 133ZM343 0L338 0Q335 45 352 72Z"/>
<path stroke="#b36179" stroke-width="6" stroke-linecap="round" d="M0 73L29 78M341 79L360 75"/>
<g class="blinkStar"><use href="#shine" x="100" y="58"/><use href="#shine" x="244" y="83"/><use href="#shine" x="216" y="20"/><use href="#shine" x="62" y="26"/></g>
<g transform="translate(52 127)">
 <ellipse cy="15" rx="26" ry="5" fill="#b7637933"/>
 <path stroke="#557e71" fill="none" stroke-width="3" d="M0 0Q-8 -35 5 -51M0 0Q-3 -19 -20 -27M0 0Q2 -27 22 -32"/>
 <path fill="#528778" d="M0 -16Q-27 -12 -28 -35Q-5 -35 0 -16M1 -10Q23 -11 29 -34Q6 -33 1 -10"/>
 <path fill="#82ac84" d="M-3 -32Q-16 -57 7 -62Q20 -43 -3 -32M2 -1Q10 -23 23 -16Q21 -1 2 -1"/>
 <path fill="#ce7460" d="M-17 -11H17L12 14H-12Z"/><rect x="-20" y="-14" width="40" height="8" fill="#ed9674" rx="3"/>
</g>
<ellipse cx="180" cy="161" rx="106" ry="17" fill="#843d6b38"/>
<rect x="88" y="133" width="184" height="38" rx="19" fill="url(#mat)"/>
<ellipse cx="180" cy="143" rx="91" ry="16" fill="#ed9da9"/>
<path stroke="#f6bac3" stroke-width="2" stroke-dasharray="4 5" fill="none" d="M94 151Q174 177 266 151"/>
<ellipse cx="181" cy="146" rx="53" ry="11" fill="#76273844"/>
<g class="kitty" stroke="#743e39" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
 <g class="tail"><path d="M208 137Q273 149 258 104Q251 88 267 88Q280 89 281 114Q285 157 211 151" fill="#f7a760"/>
 <path stroke="#dc713e" stroke-width="6" d="M258 113L278 107M256 126L274 131M246 135L252 147"/>
 <path fill="#fff2d6" stroke="none" d="M258 104Q251 88 267 90Q276 92 278 101Z"/></g>
 <path fill="url(#fur)" d="M151 79Q137 92 133 127Q128 151 175 148Q232 151 226 127Q222 91 206 81Z"/>
 <ellipse cx="180" cy="124" rx="27" ry="24" fill="#fff3d9" stroke="none"/>
 <path d="M150 123Q143 133 149 144M210 123Q218 135 211 145" fill="none"/>
 <path fill="#bc4360" d="M141 99Q176 121 219 99L216 110Q185 132 144 110Z"/>
 <circle cx="181" cy="118" r="6" fill="#ffdb72" stroke-width="2"/>
 <g class="head">
 <path fill="url(#fur)" d="M127 58Q119 2 139 17L162 34Q180 29 198 34L222 17Q241 4 233 59Q252 93 219 105Q181 121 141 106Q108 95 127 58Z"/>
 <path fill="#f48f86" stroke="none" d="M134 53Q128 20 137 26L153 39ZM208 39L224 26Q231 20 226 53Z"/>
 <path fill="#da7241" stroke="none" d="M163 35Q165 56 171 36ZM174 34Q180 65 186 34ZM189 36Q193 54 197 36ZM124 67L138 73L122 74ZM237 68L222 74L238 74Z"/>
 <path fill="#fff1d2" stroke="none" d="M128 92Q127 82 150 82Q167 84 174 72Q180 63 187 72Q194 84 210 82Q232 82 232 92Q220 110 181 110Q141 110 128 92Z"/>
 <g stroke="none" fill="#f59888"><ellipse cx="145" cy="85" rx="9" ry="5"/><ellipse cx="215" cy="85" rx="9" ry="5"/></g>
 <g class="eyes" fill="#492d37" stroke="none">
 <ellipse cx="155" cy="72" rx="7.5" ry="10"/><ellipse cx="205" cy="72" rx="7.5" ry="10"/>
 <g fill="white"><circle cx="153" cy="68" r="3"/><circle cx="203" cy="68" r="3"/><circle cx="158" cy="76" r="1.5"/><circle cx="208" cy="76" r="1.5"/></g>
 </g>
 <path class="happyEyes" fill="none" stroke-width="3.5" d="M147 74Q155 62 163 74M197 74Q205 62 213 74"/>
 <path fill="#874343" d="M176 81Q180 79 184 81L180 84Z"/>
 <path stroke-width="2.2" fill="none" d="M180 84Q174 94 170 86M180 84Q186 94 190 86M133 81L110 77M134 87L112 92M227 81L250 77M226 87L248 92"/>
 ${costumes}
 </g>
 <path fill="#fff3dc" d="M148 147C140 127 178 129 174 146Q171 155 148 147ZM187 146C182 129 219 127 213 147Q190 155 187 146Z"/>
 <path fill="none" stroke-width="1.7" d="M156 144v4m8 -3v4m32 -4v4m9 -5v4"/>
</g>
<g class="ball"><circle cx="298" cy="145" r="17" fill="#8073bd" stroke="#5d498f" stroke-width="2"/><path d="M283 138Q309 133 304 161M280 145Q300 138 299 161M292 129Q297 146 315 146M288 131Q289 151 313 152" fill="none" stroke="#c6b8fa" stroke-width="2"/></g>
<g class="bowl" stroke="#934c48" stroke-width="2"><path fill="#995542" d="M153 146Q160 135 166 139Q172 128 178 137Q193 128 204 146Z"/><path fill="#fc7866" d="M148 144H212L204 164H156Z"/><use href="#love" transform="translate(180 155) scale(.64)"/></g>
<g class="hearts"><use href="#love" x="146" y="42"/><use href="#love" x="180" y="29"/><use href="#love" x="217" y="40"/></g>
</svg>`

function petNeeds(p){
 return petKinds.map((key,i)=>p[key]?Math.min(100,Math.max(0,100-Math.floor((Date.now()-Date.parse(p[key]))/36000/[24,36,48][i]))):[55,65,75][i])
}
function petMood(levels){
 const low=Math.min(...levels)
 const mood=low<40?['Хочу вкусняшку','Поиграем?','Погладь меня'][levels.indexOf(low)]:low>=80?'Мур-р, как хорошо!':'Рад вам обоим'
 return mood
}
function petStatus(p){
 const levels=petNeeds(p),mood=petMood(levels)
 const time=p.when?new Date(p.when).toLocaleString('ru',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''
 return '<div class="petTop"><button data-act="petInfo"><b>'+esc(p.name||'Персик')+'</b>'+icon('heart')+'</button><button data-act="petInfo" class="petLevel">Ур. '+petProgress(p).level+' · Награды ›</button></div><div class="petMood" role="status">'+mood+'</div><div class="needs">'+levels.map((n,i)=>'<div>'+petLabels[i]+' <b>'+n+'%</b><span><i style="width:'+n+'%"></i></span></div>').join('')+'</div><div class="petWho">'+(p.who?name(p.who)+' · '+['Кормление','Игра','Ласка'][petKinds.indexOf(p.last)]+' · '+time:'Коснитесь котёнка, чтобы погладить')+'</div>'
}
function petCard(){
 return '<article class="pet" aria-label="Наш питомец"><div class="petStatus">'+petStatus(state.pet||{})+'</div><button class="catBox" data-wear="'+esc(state.pet?.wear||'plain')+'" aria-label="Погладить котёнка" data-act="care:pat">'+petDrawing+'</button><div class="petActions">'+petWords.map((word,i)=>btn('care:'+petKinds[i],icon(petIcons[i])+word)).join('')+'</div></article>'
}
const prizes=[
 ['plain',1,'Без украшений','🐾'],
 ['bow',2,'Ягодный бант','🎀'],
 ['flower',3,'Ромашка','🌼'],
 ['glasses',5,'Круглые очки','👓'],
 ['wizard',8,'Звёздная шляпа','✨'],
 ['crown',12,'Корона','👑']
]
function petProgress(p){
 const c=p.count||0,n=Math.floor(c/10),xp=p.xp??(10*n*(n+1)+2*(c%10)*(n+1))
 const level=Math.floor((1+Math.sqrt(1+xp*.4))/2)
 const start=10*level*(level-1),target=10*level*(level+1)
 return {level,xp,start,target}
}
function petWait(p,k){
 return Math.max(0,Date.parse(p[state.me+':'+k]||'2000-01-01')+14400000-Date.now())
}
function petTime(ms){
 const m=Math.ceil(ms/60000)
 return m>0?(Math.floor(m/60)?Math.floor(m/60)+' ч ':'')+m%60+' мин':'+1 XP'
}
function petInfo(){
 const p=state.pet||{}, {level,xp,start,target}=petProgress(p)
 const wardrobe=prizes.map(([key,at,title,sign])=>{
  const locked=level<at,selected=(p.wear||'plain')===key
  return '<button class="prize" data-act="wear:'+key+'" aria-pressed="'+selected+'" '+(locked||selected?'disabled':'')+'><span>'+sign+'</span>'+title+'<small>'+(locked?'Ур. '+at:selected?'Выбрано ✓':'Выбрать')+'</small></button>'
 }).join('')
 modal(esc(p.name||'Персик'),'<div class="xpBox"><div class="row"><b>Уровень '+level+'</b><span>'+xp+' / '+target+' XP</span></div><progress max="'+(target-start)+'" value="'+(xp-start)+'"></progress><p>До нового уровня ещё '+(target-xp)+' XP</p></div><h3>Гардероб</h3><div class="wardrobe">'+wardrobe+'</div>'+primary('petWidget','Виджет на iPhone')+'<h3>Забота вдвоём</h3><small>За каждое действие вы оба можете получить по 1 XP раз в четыре часа. Повторный уход улучшает состояние котёнка. Время до вашего следующего очка</small><div class="careLog">'+petKinds.map((k,i)=>'<p class="row">'+petWords[i]+'<b>'+petTime(petWait(p,k))+'</b></p>').join('')+'</div><small>Всего действий</small>'+[state.a,state.b].filter(Boolean).map(id=>'<p>'+name(id)+' · '+(p[id]||0)+'</p>').join('')+form('petName','<label>Имя котёнка<input name="body" value="'+esc(p.name||'Персик')+'" maxlength="20" required></label>','Сохранить имя'))
}
let petTimer
function animateCat(k){
 const box=$('.catBox')
 if(!box||!petKinds.includes(k))return
 clearTimeout(petTimer)
 box.removeAttribute('data-move')
 void box.offsetWidth
 box.dataset.move=k
 petTimer=setTimeout(()=>box.removeAttribute('data-move'),1900)
}
function updatePet(p,animate){
 state.pet=p
 const el=$('.petStatus')
 if(!el)return
 el.innerHTML=petStatus(p)
 $('.catBox').dataset.wear=p.wear||'plain'
 if(animate)animateCat(p.last)
}
async function care(kind,body){
 const prev=petProgress(state.pet||{})
 if(petKinds.includes(kind))animateCat(kind)
 const p=await rpc('care',{kind,body})
 if(!p||p.stage||p.items)throw Error('pet')
 if(kind==='rename'||kind==='wear')dlg.close()
 updatePet(p,false)
 if(kind==='rename')toast('Имя сохранено')
 else if(kind==='wear')toast('Образ обновлён для двоих')
 else {
  const now=petProgress(p),prize=prizes.find(r=>r[1]===now.level)
  if(now.level>prev.level)toast('Уровень '+now.level+(prize?' · Награда «'+prize[2]+'» уже в гардеробе!':'!'))
  else if(now.xp>prev.xp)toast('+1 XP · '+now.xp+' / '+now.target)
 }
}
function demoCare(kind,body){
 const p={...state.pet}
 if(kind==='rename')return {...p,name:body}
 if(kind==='wear')return {...p,wear:body}
 const now=new Date().toISOString(),ready=!petWait(p,kind)
 if(ready)p[state.me+':'+kind]=now
 return {...p,xp:petProgress(p).xp+Number(ready),[kind]:now,when:now,who:state.me,last:kind,count:(p.count||0)+1,[state.me]:(p[state.me]||0)+1}
}
setInterval(()=>{if(!document.hidden&&state&&!tab&&!dlg.open&&$('.petStatus'))updatePet(state.pet||{},false)},60000)
