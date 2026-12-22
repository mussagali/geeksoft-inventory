const $=s=>document.querySelector(s),dlg=$('dialog'),I=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>',esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),now=()=>new Date().toLocaleString('ru-RU'),names=['Алия Садыкова','Данияр Омаров','Анна Ким'],rooms=[204,205,206,207],types=['Laptop','Monitor','HardDrive','Printer','Smartphone','Keyboard','Router','Mouse','Projector','Headphones'],models=['MacBook Pro 14″','Dell UltraSharp U2723QE','Док-станция Dell WD19','HP LaserJet Pro M404','iPhone 15 Pro','Logitech MX Keys','MikroTik hAP ax²','Logitech MX Master 3','Epson EB-X49','Sony WH-1000XM5','Lenovo ThinkPad T14','Samsung ViewFinity S8','Док-станция Lenovo USB-C','Canon i-SENSYS 3010','Samsung Galaxy S24','Apple Magic Keyboard','TP-Link Archer AX55','Apple Magic Mouse','BenQ MX550','Jabra Evolve 65','ASUS Zenbook 14']
const base=models.map((name,i)=>({name,id:139+i,num:'INV-0'+(139+i),room:i===20?208:rooms[Math.floor(i/5)],icon:types[i%10],kit:i<3?'К-01':''}))
function seed(){
let c={id:28,name:'Инвентаризация офиса',rooms,dates:'21–25 декабря 2026',staff:[1,2],data:base.slice(0,20),log:[]}
function add(i,room){c.log.unshift({id:139+i,room,author:names[i%2+1],time:'22.12.2026, 10:'+String(10+c.log.length),source:'QR'})}
c.data.forEach((a,i)=>{if(![2,8].includes(i))add(i,[1,6].includes(i)?a.room+1:a.room)})
add(3,205);c.log[0].author=names[1];add(20,206);return [c]}
let db=JSON.parse(localStorage.getItem('gs.v1')||'null')||seed(),c=db[0],role=0,page=0,filter='',room='',query='',actual=204,timer
function save(){localStorage.setItem('gs.v1',JSON.stringify(db));dlg.close();render()}
function toast(s){clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',4500)}
const btn=(t,f,k='',cl='')=>'<button class="'+cl+'" onclick="'+f+'">'+(k?I(k):'')+t+'</button>',opts=(arr,v)=>arr.map(x=>'<option '+(x==v?'selected':'')+'>'+esc(x)+'</option>').join(''),labels=()=>['На месте','В другом кабинете','Спорное место',c.closed?'Не найдено':'Не проверено','Вне перечня','Неизвестная метка'],tag=s=>'<span class="tag s'+Math.min(s,4)+'"><i class=dot></i>'+labels()[s]+'</span>'
function result(a){
let log=c.log.filter(l=>l.id===a.id),obs=log.filter(l=>!l.action),places=[...new Set(obs.map(l=>l.room))],dec=log.find(l=>l.action==='Решение'),fact=places.length===1?places[0]:dec&&!log.slice(0,log.indexOf(dec)).some(l=>!l.action&&l.room!==dec.room)?dec.room:null
return {...a,log,obs,places,dec,fact,s:!c.data.some(b=>b.id===a.id)?4:!places.length?3:!fact?2:fact===a.room?0:1}}
const all=()=>c.data.map(result),extra=()=>base.filter(a=>c.log.some(l=>l.id===a.id)&&!c.data.some(b=>b.id===a.id)).map(result),counts=arr=>[0,1,2,3].map(s=>arr.filter(a=>a.s===s).length),item=a=>'<div class=item><span class="tile '+a.icon+'">'+renderPic(a)+'</span><div><b>'+a.name+'</b><small style="display:block">'+a.num+(a.kit?' · Комплект '+a.kit:'')+'</small></div></div>',nav=['Инвентаризация','Расхождения','Журнал','Отчёт','Все проверки']
function go(p,f=''){byFact=false;selectedId=null;page=p;filter=f;query=room='';$('aside').className='';render();scrollTo(0,0)}
function selectCheck(id){c=db.find(x=>x.id===id);actual=c.rooms[0];go(0)}
function changeRole(n){role=n;if(!role&&page===4)return go(4);if(role&&!c.staff.includes(role))go(4);else render()}
function render(){
let arr=all(),n=counts(arr),done=n[0]+n[1],total=arr.length,allowed=db.filter(x=>!role||x.staff.includes(role))
expanded=false;document.body.classList.remove('enlarged');clearInterval(spinTimer);shell(allowed,n)
let el=$('section')
if(page===4){el.innerHTML='<div class=row><h1>Все проверки</h1>'+(!role?btn('Новая проверка','draft()','Plus','primary'):'')+'</div><br>'+allowed.map(x=>'<div class="panel pad row"><div><h3>№ '+x.id+' · '+esc(x.name)+'</h3><p class=muted>'+x.dates+' · '+x.data.length+' поз. · '+(x.closed?'Закрыта':'В работе')+'</p></div>'+btn('Открыть','selectCheck('+x.id+')','ChevronRight')+'</div>').join('');return}
el.innerHTML=headline()+([0,3].includes(page)?overview(n,done,total):'')
if(page<2){
el.innerHTML+='<div class="panel registry"><div class="row toolbar"><h2>'+(page?'Расхождения':'Имущество')+ ' <small id=count></small></h2><div class=flex><div class=search>'+I('Search')+'<input aria-label="Поиск" placeholder="Найти объект" oninput="query=this.value;rows()"></div><select aria-label="Учётный кабинет" onchange="room=this.value;rows()"><option value="">Все кабинеты</option>'+opts(c.rooms,room)+'</select><select aria-label="Результат" onchange="filter=this.value;rows()"><option value="">Все статусы</option>'+labels().slice(0,4).map((x,i)=>page&&[0,3].includes(i)&&(!c.closed||!i)?'':'<option value="'+i+'" '+(filter===i?'selected':'')+'>'+x+'</option>').join('')+'</select></div></div><table><thead><tr><th>Объект</th><th>По учёту</th><th>Фактически</th><th>Результат</th><th class=optional>Проверил</th><th></th></tr></thead><tbody></tbody></table><div id=empty></div></div>';rows()
if(page)el.insertAdjacentHTML('beforeend',exceptions())
}else if(page===2)el.innerHTML+='<div class="panel pad"><h2>Журнал событий</h2><br>'+historyHtml(c.log)+'</div>'
else el.innerHTML+='<div class="panel pad"><div class=row><h2>По учётным кабинетам</h2>'+btn('Скачать XLSX','excel()','Download')+'</div><br>'+c.rooms.map(r=>{let list=arr.filter(a=>a.room===r);return '<div class=line><b>Кабинет '+r+' · '+list.length+' поз.</b><br><small>'+counts(list).map((x,i)=>labels()[i]+' '+x).join('　')+'</small></div>'}).join('')+(!role&&!c.closed?btn('Закрыть проверку','finish()','LockKeyhole','primary'):c.closed?'Закрыто · '+c.closed:'Закрытие доступно руководителю')+'</div>'+exceptions()
bindMap()
}
function menu(){$('aside').classList.toggle('open')}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('aside,.mobile'))$('aside').className=''})
function rows(){
let list=all().filter(a=>(!page||[1,2].includes(a.s)||c.closed&&a.s===3)&&(!room||matchRoom(a,room))&&(filter===''||a.s==filter)&&(a.name+' '+a.num).toLowerCase().includes(query.trim().toLowerCase()))
$('.toolbar select').value=room;$('.toolbar select').setAttribute('aria-label',byFact?'Фактический кабинет':'Учётный кабинет');$('.toolbar select:last-child').value=filter;$('.search input').value=query
$('#count').textContent=list.length;syncMap()
$('tbody').innerHTML=list.map(a=>'<tr tabindex=0 onkeydown="if(event.key===\'Enter\')detail('+a.id+')" onclick="detail('+a.id+')"><td>'+item(a)+'</td><td>Каб. '+a.room+'</td><td>'+(a.fact?'Каб. '+a.fact:a.places.join(' / ')||'—')+'</td><td>'+tag(a.s)+'</td><td class=optional>'+(a.obs[0]?.author||'—')+'</td><td>'+I('ChevronRight')+'</td></tr>').join('')
$('#empty').innerHTML=list.length?'':'<div class="pad empty">Нет подходящих объектов'+btn('Сбросить фильтры','go('+page+')','RotateCcw')+'</div>';Array.from(document.querySelectorAll('tbody tr')).forEach((tr,i)=>{tr.onmouseenter=()=>{selectedId=list[i].id;drawView(angle)};tr.onmouseleave=()=>{selectedId=null;drawView(angle)}})}
function exceptions(){return '<div class="panel pad"><h2>Вне перечня и неизвестные метки</h2><br>'+historyHtml(c.log.filter(l=>l.id!=null&&!c.data.some(a=>a.id===l.id)))+'</div>'}
function historyHtml(list){return list.map(l=>'<div class=line><b>'+esc(base.find(a=>a.id===l.id)?.num||(l.id===null?'Проверка':'Неизвестная метка'))+' · '+(l.action||l.source)+(l.room?' · каб. '+l.room:'')+'</b><br><small>'+l.author+' · '+l.time+'</small><br>'+esc(l.note)+'</div>').join('')||'Записей нет'}
function modal(title,html){stop();$('aside').classList.remove('open');$('#toast').textContent='';dlg.innerHTML='<div class=row><h2>'+title+'</h2>'+mini('X','Закрыть','dlg.close()')+'</div>'+html+'<p class=error role=alert></p>';dlg.showModal();dlg.scrollTop=0}
function error(s){$('.error').textContent=s}
function qr(a){let q=qrcode(0,'M');q.addData(a.num);q.make();return q.createImgTag(5)}
function resolvePlace(id){let note=$('#reason').value.trim();if(!note)return error('Укажите основание');record({id,action:'Решение',room:+$('#place').value,note})}
function recheck(id){modal('Повторный осмотр','<p>Назначьте исполнителя. Запись появится в журнале.</p><select id=person>'+opts(c.staff.map(i=>names[i]))+'</select>'+btn('Назначить','record({id:'+id+',action:&#39;Осмотр назначен&#39;,note:document.querySelector(&#39;#person&#39;).value})','','primary'))}
let stream,tid,session=0
function stop(){session++;clearTimeout(tid);stream?.getTracks().forEach(x=>x.stop())}
dlg.onclose=()=>{if(!dlg.open)stop()}
async function camera(){stop();let seq=session
try{let media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}});if(seq!==session){media.getTracks().forEach(x=>x.stop());return}
stream=media;let v=$('video');v.srcObject=media;v.className='playing';$('.startCam').style.display='none';$('#camHint').textContent='Наведите камеру на QR-код';await v.play();let canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
function tick(){if(seq!==session)return;if(v.videoWidth){canvas.width=600;canvas.height=600*v.videoHeight/v.videoWidth;ctx.drawImage(v,0,0,600,canvas.height);let code=jsQR(ctx.getImageData(0,0,600,canvas.height).data,600,canvas.height);if(code)return lookup(code.data,'QR')}tid=setTimeout(tick,200)}tick()
}catch{if(seq===session){$('#camHint').textContent='Камера недоступна. Введите номер вручную.';$('#num').focus()}}}
function manual(){let v=$('#num').value.trim();if(!v)return error('Введите номер');lookup(v,'Вручную')}
function demo(id){lookup(base.find(x=>x.id===id)?.num||'XYZ-001','Демо QR')}
function lookup(v,source){let matches=base.filter(x=>x.num.toUpperCase()===v.toUpperCase()),a=matches.length===1?matches[0]:null
let inside=a&&c.data.some(x=>x.id===a.id)
modal(a?'Подтверждение':'Неизвестная метка',(a?inspector(a)+'<p>По учёту · '+a.room+'　Факт · '+actual+'</p>'+tag(inside?a.room===actual?0:1:4)+(inside&&result(a).places.some(x=>x!==actual)?'<p class=errorText>Есть отметка в другом кабинете. Потребуется решение руководителя.</p>':''):'<p>Объект не определён. Опишите его для разбора в кабинете '+actual+'.</p>')+'<label>'+(a?'Комментарий (необязательно)':'Описание')+'<textarea id=note></textarea></label><button class=primary id=confirm>'+(a?'Подтвердить наличие':'Отправить на разбор')+'</button><br>'+btn('К сканеру','scan()','ArrowLeft'))
$('#confirm').onclick=()=>{let note=$('#note').value.trim();if(!a&&!note)return error('Добавьте описание');record({id:a?.id||0,source,note:a?note:v+' · '+note,room:actual})}}
function finish(){let arr=all(),miss=arr.filter(a=>a.s===3)
if(arr.some(a=>a.s===2))return modal('Закрытие недоступно','<p>Сначала разрешите все споры о местоположении.</p>'+btn('Показать спорные места','dlg.close();go(0,2)','','primary'))
modal('Закрытие проверки','<p>После закрытия останется только просмотр и экспорт.</p>'+miss.map(item).join('')+'<label><input type=checkbox id=agree> Подтверждаю список непроверенных позиций ('+miss.length+'). Они получат статус «Не найдено».</label>'+btn('Закрыть проверку','closeCheck()','','primary'))}
function closeCheck(){if(!$('#agree').checked)return error('Подтвердите список');c.closed=now();c.log.unshift({id:null,action:'Закрытие',author:names[0],time:c.closed});save()}
function draft(){modal('Новая проверка','<p>Компания · GeekSoft ТОО</p><input id=titleInput value="Инвентаризация офиса"><label>Начало<input type=date id=startDate value="2026-12-22"></label><label>Окончание<input type=date id=endDate value="2026-12-25"></label><p>Кабинеты и число объектов</p>'+[...rooms,209].map(r=>'<label><input type=checkbox class=rm value='+r+' onchange="sumPlan()"> '+r+' · '+base.filter(a=>a.room===r).length+' поз.</label>').join('')+'<b id=sum>Всего 0</b><p>Исполнители</p>'+[1,2].map(i=>'<label><input type=checkbox checked class=staff value='+i+'> '+names[i]+'</label>').join('')+btn('Зафиксировать и начать','launch()','','primary'))}
const checked=k=>[...document.querySelectorAll('.'+k+':checked')].map(x=>+x.value)
function sumPlan(){$('#sum').textContent='Всего '+base.filter(a=>checked('rm').includes(a.room)).length}
function launch(){let rooms=checked('rm'),staff=checked('staff'),name=$('#titleInput').value.trim(),s=$('#startDate').value,e=$('#endDate').value,data=base.filter(a=>rooms.includes(a.room))
if(!data.length)return error('Нет объектов. Проверьте кабинеты.')
if(!name||!staff.length||!s||!e||s>e)return error('Проверьте название, даты и исполнителей.')
db.unshift({id:db[0].id+1,name,rooms,staff,data,dates:s+' — '+e,log:[]});selectCheck(db[0].id);save()}
function excel(){let wb=XLSX.utils.book_new(),list=all()
function sheet(name,rows){let sh=XLSX.utils.aoa_to_sheet(rows);sh['!cols']=rows[0].map((_,i)=>({wch:Math.min(55,Math.max(16,...rows.map(r=>String(r[i]??'').length+5)))}));XLSX.utils.book_append_sheet(wb,sh,name)}
let group=(r,l)=>[r,l.length,...counts(l)]
sheet('Сводка',[['Проверка № '+c.id,'Всего',...labels().slice(0,4)],group('Все',list),...c.rooms.map(r=>group(r,list.filter(a=>a.room===r))),[c.name,c.closed||'В работе']])
sheet('Результаты',[['Номер','Наименование и модель','Комплект','По учёту','Факт','Результат','Автор','Время','Основание','Решил','Дата решения'],...list.map(a=>{let l=a.obs.find(x=>x.room===a.fact);return [a.num,a.name,a.kit,a.room,a.fact||a.places.join(', '),labels()[a.s],l?.author,l?.time,a.dec?.note,a.dec?.author,a.dec?.time]})])
for(let exceptions of [true,false])sheet(exceptions?'Исключения':'Журнал',[['Объект','Событие','Кабинет','Автор','Время','Комментарий'],...c.log.filter(l=>!exceptions||l.id!=null&&!list.some(a=>a.id===l.id)).map(l=>[base.find(x=>x.id===l.id)?.num||(l.id===0?'Неизвестная метка':'Проверка'),l.action||(exceptions&&l.id?'Вне перечня · ':'')+l.source,l.room,l.author,l.time,l.note])])
XLSX.writeFile(wb,'GeekSoft-'+c.id+'.xlsx')}
function resetDemo(){modal('Вернуть исходное демо?','<p>Созданные проверки и новые отметки в этом браузере будут удалены.</p>'+btn('Вернуть пример','db=seed();role=0;selectCheck(28);save()','','primary'))}
function help(){modal('Как проверить демо','<p>1. Выберите специалиста в правом верхнем углу. Откройте сканер, выберите кабинет 204 и нажмите тестовую метку INV-0141. Подтвердите наличие.</p><p>2. Вернитесь в роль руководителя. В разделе «Расхождения» откройте принтер INV-0142, выберите кабинет и укажите основание.</p><p>3. Откройте отчёт, подтвердите непроверенные позиции и скачайте XLSX.</p><small>Локальное демо. Камера читает QR с тестовыми номерами. Данные остаются в этом браузере.</small>')}
let dark=localStorage.getItem('gs.theme')==='night'
document.body.classList.toggle('night',dark)
function theme(){dark=!dark;document.body.classList.toggle('night',dark);localStorage.setItem('gs.theme',dark?'night':'day');$('.theme').innerHTML=I(dark?'Sun':'Moon');$('.theme').title=dark?'Светлая тема':'Тёмная тема';$('.theme').setAttribute('aria-label',$('.theme').title)}
const $$=s=>Array.from(document.querySelectorAll(s))
const mini=(k,t,f,cls='')=>'<button type=button class="mini '+cls+'" title="'+t+'" aria-label="'+t+'" onclick="'+f+'">'+I(k)+'</button>'
const renderPic=a=>'<img class=product alt="" src="'+pictures[a.icon]+'">'
let angle=matchMedia('(prefers-reduced-motion: reduce)').matches?9:4,byFact=false,spinTimer,expanded=false,selectedId,drag=null
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const logo='<svg viewBox="0 0 40 42" fill="none"><path fill="#849fff" d="M20 1 38 11 20 21 2 11Z"/><path fill="#3558f3" d="M2 14 19 24V41L2 31Z"/><path fill="#203aba" d="M22 24 38 14V21L28 27V30L38 24V31L22 41Z"/><path fill="#4e73ff" d="m20 6 8 4.7-8 4.7-8-4.7Z"/></svg>'
function shell(allowed,n){
let num=n[1]+n[2]+(c.closed?n[3]:0),valid=allowed.includes(c)
$('aside').innerHTML='<div class=brand>'+logo+'<div>GeekSoft<br><small>Inventory</small></div>'+mini('X','Закрыть меню','menu()','mobile')+'</div>'+btn('Все проверки','go(4)','ClipboardList',page===4?'active':'')+(valid?'<hr><label>ПРОВЕРКА № '+c.id+'</label>'+nav.slice(0,4).map((v,i)=>btn(v+(i===1&&num?'<em>'+num+'</em>':''),'go('+i+')',['LayoutDashboard','ArrowRightLeft','History','FileSpreadsheet'][i],page===i?'active':'')).join(''):'')+'<div class=grow></div>'+btn('Как проверить','help()','CircleHelp')+btn('Сбросить демо','resetDemo()','RotateCcw')+'<hr><div class="item company"><span>'+I('Building2')+'</span><div>GeekSoft ТОО<br><small>Деморежим</small></div></div>'
$('main').innerHTML='<header><div class=flex>'+mini('Menu','Открыть меню','menu()','mobile')+btn('Проверки','go(4)','','plain desktop')+(page!==4?'<span class=desktop>'+I('ChevronRight')+'</span><b>№ '+c.id+'</b>':'Все проверки')+'</div><div class="flex identity">'+mini(dark?'Sun':'Moon',dark?'Светлая тема':'Тёмная тема','theme()','theme')+'<div class=profile><div class=avatar>'+names[role].split(' ').map(s=>s[0]).join('')+'</div><div>'+names[role]+'<small>'+(role?'Специалист':'Руководитель')+'</small></div>'+I('ChevronDown')+'<select aria-label="Роль в демо" onchange="changeRole(this.selectedIndex)">'+names.map((v,i)=>'<option '+(role===i?'selected':'')+'>'+v+' · '+(i?'Специалист':'Руководитель')+'</option>').join('')+'</select></div></div></header><section></section>'
}
function headline(){
return '<div class="row headed"><div class="flex title"><h1>'+esc(c.name)+'</h1><span class="tag '+(c.closed?'s3':'s0')+'"><i class=dot></i>'+(c.closed?'Закрыта':'В работе')+'</span></div><div class=flex>'+btn('Экспорт','excel()','Download','desktop')+(!c.closed?btn('Сканировать QR','scan()','ScanLine','primary scan'):'')+'</div></div><div class="flex meta"><span>'+I('CalendarDays')+c.dates+'</span><span>'+I('MapPin')+c.rooms.length+' '+(c.rooms.length===1?'кабинет':c.rooms.length===5?'кабинетов':'кабинета')+'</span><span>'+I('Users')+c.staff.length+' исполнител'+(c.staff.length===1?'ь':'я')+'</span></div>'
}
function summary(n,done,total){
return '<div class="panel summary"><div class="row"><h2>Ход проверки</h2>'+I('ChartNoAxesColumn')+'</div><div class=metric><strong>'+Math.round(done/total*100)+'%</strong><span>Подтверждено <b>'+done+' из '+total+'</b></span></div><div class=bar>'+n.map((v,i)=>('<i class=s'+i+'></i>').repeat(v)).join('')+'</div><div class=statlist>'+n.map((v,i)=>btn('<i class="dot s'+i+'"></i>'+labels()[i]+'<b>'+v+'</b>'+I('ChevronRight'),'chooseStatus('+i+')','','stat')).join('')+'</div></div>'
}
function overview(n,done,total){
return '<div class=overview>'+summary(n,done,total)+'<div class="panel map"><div class="row maphead"><h2>План офиса</h2><div class=flex>'+mini('Rotate3D','Повернуть план','rotateMap()')+mini('Maximize2','Развернуть план','expandMap()','expand')+'</div></div><div class=ground></div><div class=scene><img alt="Демонстрационный план кабинетов 204–207" draggable=false src="'+frames[angle]+'"><svg class=lines viewBox="0 0 1344 900"></svg>'+rooms.map(r=>c.rooms.includes(r)?'<button class=pin data-id="'+r+'" onclick="chooseRoom('+r+')"><i class=dot></i>'+r+'</button>':'').join('')+'</div><div class=mapfoot><div class=switcher>'+btn('По учёту','mode(false)')+btn('По факту','mode(true)')+'</div><span id=roomInfo></span></div></div></div>'
}
function mode(v){byFact=v;if(page===0)rows();else syncMap()}
function chooseRoom(x){room=room==x?'':String(x);query=filter='';if(expanded)expandMap();if(page===3){page=0;render()}else rows();if(room&&innerWidth<=750)$('.registry').scrollIntoView({behavior:reduced()?'instant':'smooth'})}
function chooseStatus(i){if(page!==0)return go(0,i);filter=String(i)===String(filter)?'':String(i);query=room='';rows();if(innerWidth<=750)$('.registry').scrollIntoView({behavior:reduced()?'instant':'smooth'})}
function matchRoom(a,r){return byFact?(a.fact==r||a.s===2&&a.places.includes(+r)):a.room==r}
function pinText(){return room?btn('Каб. '+room,'chooseRoom('+room+')','X','resetPin'):byFact?'Места отметок':'Выберите кабинет'}
function syncMap(){
if(!$('.map'))return
let list=all()
$$('.pin').forEach(p=>{
 let r=p.dataset.id,arr=list.filter(a=>matchRoom(a,r)),t=counts(arr),conflict=arr.some(a=>a.s===2)
 p.className='pin '+(room==r?'picked ':'')+'level'+(conflict?2:t[3]?3:t[1]?1:0)
 p.title='Кабинет '+r+' · '+arr.length+' поз. · '+t[2]+' спорных'
 p.setAttribute('aria-pressed',room==r)
 p.setAttribute('aria-label',p.title)
 p.dataset.tip=byFact?'Отметки · '+arr.length:'Подтверждено '+(t[0]+t[1])+' из '+arr.length
 p.onmouseenter=p.onfocus=()=>{$('#roomInfo').textContent=p.dataset.tip}
 p.onmouseleave=p.onblur=()=>{if($('#roomInfo'))$('#roomInfo').innerHTML=pinText()}
})
$$('.switcher button').forEach((b,i)=>b.setAttribute('aria-pressed',i===+byFact))
$$('.stat').forEach((b,i)=>b.setAttribute('aria-pressed',String(i)===String(filter)))
$('#roomInfo').innerHTML=pinText()
 if($('.registry'))$('.registry').classList.toggle('actualMode',byFact)
drawView(angle)
}
function drawView(i){
 if(!$('.scene'))return
 angle=i;let points=coords[i]
 let image=$('.scene img')
 if(image.dataset.angle!==String(i)){image.dataset.angle=String(i);image.src=frames[i]}
 $$('.pin').forEach(p=>{let [x,y]=points[+p.dataset.id-204];p.style.left=x+'%';p.style.top=y+'%'})
 let a=all().find(x=>x.id===selectedId)||all().find(x=>x.s===2&&(!room||matchRoom(x,room)))
 let rs=a?.s===2?a.places:a?.s===1?[a.room,a.fact]:[]
 let path=''
 for(let j=1;j<rs.length;j++){
 let p=points[rs[0]-204],q=points[rs[j]-204];if(!p||!q)continue
 let x=p[0]*13.44,y=p[1]*9,u=q[0]*13.44,v=q[1]*9
 path+='M'+x+','+y+'Q'+((x+u)/2-175)+','+((y+v)/2-65)+' '+u+','+v
 }
 let svg=$('.lines')
 if(!path){svg.innerHTML='';return}
 if(!svg.children.length)svg.innerHTML='<defs><mask id=dash><path fill="none" stroke="white" stroke-width="12" stroke-dasharray="14 10"/></mask></defs><path class="thread" pathLength="100" mask="url(#dash)"/>'
 svg.querySelectorAll('path').forEach(l=>l.setAttribute('d',path))
 svg.style.color=a.s===2?'#e94251':'#ed920d'
}
function expandMap(){
 expanded=!expanded
 $('.map').classList.toggle('expanded',expanded)
 document.body.classList.toggle('enlarged',expanded)
 $('.expand').innerHTML=I(expanded?'Minimize2':'Maximize2')
 $('.expand').setAttribute('aria-label',expanded?'Свернуть план':'Развернуть план')
 $('.expand').title=$('.expand').getAttribute('aria-label')
}
function rotateMap(){
 clearInterval(spinTimer)
 let target=angle>=17?0:angle<3?9:18
 if(reduced())return drawView(target)
 spinTimer=setInterval(()=>{if(!$('.scene')||angle===target)return clearInterval(spinTimer);drawView(angle+Math.sign(target-angle))},42)
}
function bindMap(){
 let sc=$('.scene');if(!sc)return;drag=null
 syncMap()
 sc.onpointerdown=e=>{if(e.target.closest('button'))return;clearInterval(spinTimer);drag=[e.clientX,angle];sc.setPointerCapture(e.pointerId)}
 sc.onpointermove=e=>{if(drag){let i=Math.min(18,Math.max(0,Math.round(drag[1]+(e.clientX-drag[0])/12)));if(angle!==i)drawView(i)}}
 sc.onlostpointercapture=sc.onpointercancel=sc.onpointerup=()=>drag=null
}
document.addEventListener('keydown',e=>{if(dlg.open)return
 if(e.key==='Escape'){if(expanded)expandMap();$('aside').classList.remove('open')}
 if(e.key==='/'&&$('.search input')&&!e.target.matches('input,textarea,select')){e.preventDefault();$('.search input').focus()}
})
function scan(){
 modal('Сканировать QR','<label class=location>'+I('MapPin')+' Кабинет обхода<select aria-label="Фактический кабинет" onchange="actual=+this.value">'+opts(c.rooms,actual)+'</select></label><div class=viewfinder><video muted playsinline></video><div class=lens>'+I('QrCode')+'</div><i></i></div>'+btn('Включить камеру','camera()','Camera','primary startCam')+'<div id=camHint role=status></div><label>Ввести номер вручную</label><div class=manual><input id=num placeholder="INV-0141" onkeydown="if(event.key===&quot;Enter&quot;)manual()">'+btn('Найти','manual()','Search')+'</div><div class=demoLabels><strong>Попробовать без камеры</strong><div class=flex>'+[c.data.find(a=>result(a).s===3)||c.data[0],base[20]].map(a=>btn(a.num,'demo('+a.id+')','QrCode')).join('')+btn('Неизвестная','demo(0)')+'</div></div>')
}
function record(v){
 if(c.closed)return
 let old=c.log.some(l=>!l.action&&l.id===v.id&&l.room===v.room&&v.id)
 c.log.unshift({...v,time:now(),author:names[role]})
 let a=all().find(x=>x.id===v.id)
 save()
 let s=v.action?'Решение'===v.action?'Решение сохранено':'Осмотр назначен':!v.id?'Передано на разбор':!a?'Добавлено вне перечня':a.s===2?'Спорное место · разные кабинеты':old?'Уже отмечено · итог не изменился':a.s===1?'По учёту '+a.room+' · найдено в '+v.room:'Наличие подтверждено · каб. '+v.room
 toast(s)
 if(!v.action&&!c.closed){$('#toast').innerHTML=I(a?.s===2?'TriangleAlert':'CheckCircle2')+'<span>'+s+'</span>'+btn('Ещё','again()','ScanLine')}
}
function again(){$('#toast').textContent='';scan()}
function inspector(a){
 return '<div class=assetTitle>'+renderPic(a)+'<div><h3>'+a.name+'</h3><small>'+a.num+(a.kit?' · Комплект '+a.kit:'')+'</small></div></div>'
}
function detail(id){let a=all().find(x=>x.id===id)
 modal('Карточка объекта',inspector(a)+'<div class="row assetLoc"><div>'+tag(a.s)+'<p>По учёту <b>'+a.room+'</b>　Факт <b>'+(a.fact||a.places.join(' / ')||'—')+'</b></p></div>'+qr(a)+'</div>'+(!c.closed&&!role&&a.s===2?'<div class=decision><b>Где находится устройство?</b><label>Подтверждённый кабинет<select id=place>'+opts(a.places)+'</select></label><textarea id=reason placeholder="Основание решения"></textarea>'+btn('Сохранить решение','resolvePlace('+id+')','Check','primary')+btn('Назначить осмотр','recheck('+id+')','','plain second')+'</div>':'')+'<p><b>История объекта</b></p>'+historyHtml(a.log))
}

function openingTurn(){
 if(reduced()||!$('.scene')||!c.rooms.length)return
 const sc=$('.scene')
 const steps=[4,5,6,7,8,9]
 let handle,cancelled=false
 const stopTurn=()=>{cancelled=true;clearInterval(handle);sc.parentElement?.removeEventListener('pointerdown',stopTurn)}
 sc.parentElement.addEventListener('pointerdown',stopTurn)
 const pre=steps.map(i=>{let im=new Image();im.src=frames[i];return im.decode()})
 Promise.all(pre).then(()=>{
 if(cancelled||!sc.isConnected||drag||angle!==4||spinTimer)return
 let start=performance.now()
 handle=setInterval(()=>{
 if(!sc.isConnected||drag||spinTimer||reduced())return stopTurn()
 const u=Math.min(1,(performance.now()-start)/520)
 const frame=steps[Math.round((1-(1-u)**2)*5)]
 if(frame!==angle)drawView(frame)
 if(u===1)stopTurn()
 },30)
 }).catch(()=>{})
}
requestAnimationFrame(()=>openingTurn())


render()
