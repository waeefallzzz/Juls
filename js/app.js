const $ = selector => document.querySelector(selector)
const {date,index,today,initial,entry,toggle} = Planner
const key = 'daylight.2027.v1'
let data=initial(), day=today(), page='Today', month=date(day).getUTCMonth()
function warning(){ $('#notice').textContent='Browser storage unavailable. Changes may be lost when you close this page.' }
try { data=JSON.parse(localStorage.getItem(key)) || initial() } catch { warning() }
data.months ??= {}
data.reminders ??= []
data.books ??= []
data.name=Planner.profileName(data)
data.profileVersion=2
function save(){
 try {
   localStorage.setItem(key,JSON.stringify(data))
   $('#notice').textContent=''
   updateWritingStatus(true)
   return true
 } catch { warning(); updateWritingStatus(false); return false }
}
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const icons={
 Reading:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
 bell:'M18 10a6 6 0 0 0-12 0c0 6-3 6-3 8h18c0-2-3-2-3-8M10 21q2 2 4 0M12 2v2',
 Today:'M3 10 12 3l9 7v11h-7v-7h-4v7H3Z',
 Calendar:'M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18M8 15h2m4 0h2',
 Tasks:'M4 12l5 5L20 5M20 12v9H3V4h12',
 Habits:'M12 21 3 12C-2 4 8 0 12 7 16 0 26 4 21 12Z',
 Journal:'M5 3h15v18H5q-3-2 0-4h15M4 4v14M9 8h6',
 Goals:'M21 12a9 9 0 1 1-9-9M16 12a4 4 0 1 1-4-4m0 4 9-9m-4 0v4h4',
 Notes:'M4 3h16v12l-6 6H4ZM14 21v-6h6M8 8h8m-8 4h5',
 Year:'M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
 settings:'M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM10 2h4l1 3 3 1 3 0 1 4-2 2 2 2-1 4h-3l-3 1-1 3h-4l-1-3-3-1H3l-1-4 2-2-2-2 1-4h3l3-1Z',
 star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z',
 sparkle:'M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3ZM19 2v6m-3-3h6',
 flame:'M10 3c5 2 7 6 6 10q3-1 3-4c6 12-9 18-14 9Q2 13 7 8q0 4 2 4 3-4 1-9Z',
 arrow:'M4 12h16m-6-6 6 6-6 6',
 edit:'M4 20l1-5L17 3l4 4L9 19ZM14 6l4 4',
 prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',remove:'M6 6l12 12M6 18 18 6',plus:'M12 5v14M5 12h14',check:'M5 12l5 5 9-10'
}
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`
const btn = (action,label,body,cls='') => `<button class="${cls}" data-action="${action}" aria-label="${esc(label)}">${body}</button>`
const fmt=(i,options)=>date(i).toLocaleDateString('en-US',{timeZone:'UTC',...options})
const compactDate=matchMedia('(max-width:540px)')
function showDate(i){
 const label=$('#date')
 const full=fmt(i,{dateStyle:'full'})
 label.textContent=compactDate.matches?fmt(i,{weekday:'short',month:'long',day:'numeric',year:'numeric'}):full
 label.setAttribute('aria-label','Open calendar for '+full)
}
compactDate.addEventListener('change',()=>showDate(day))
const monthName=m=>fmt(index(m),{month:'long'})
const current=()=>entry(data,day)
const drafts=new Map()
const draftKey=type=>['priority','tasks'].includes(type)?day+':'+type:type
function card(title,symbol,body,meta=''){
 return `<section class="card-${symbol}"><div class="heading"><i class="${symbol}">${icon(symbol)}</i><h2>${title}</h2>${meta}</div>${body}</section>`
}
function add(type,placeholder,label='Add'){
 return `<form data-type="${type}"><input required maxlength="180" name="value" value="${esc(drafts.get(draftKey(type))||'')}" aria-label="${placeholder}" placeholder="${placeholder}"><button class="solid">${label==='Add'?icon('plus'):''}${label}</button></form>`
}
function row(type,i,label,done){
 const owner=type==='priority'?current():type==='tasks'?current().tasks[i]:null
 const alarm=owner?.alert
 const time=alarm?'<time>'+esc(Reminders.when(alarm))+'</time>':''
 const bell=owner&&!done?btn('remind:'+type+':'+i,(alarm?'Edit':'Set')+' reminder for '+label,icon('bell'),'alarm-button'+(alarm?' armed':'')):''
 return `<div class="row ${done?'done':''}">${btn('toggle:'+type+':'+i,done?'Mark incomplete':'Mark complete',done?icon('check'):'','box')}<span>${esc(label)}${time}</span>${bell}${btn('delete:'+type+':'+i,'Remove '+label,icon('remove'),'small')}</div>`
}
function list(type){
 const goals=type==='goals', items=goals?data.goals:current().tasks
 return card(goals?'2027 goals':'My tasks',goals?'Goals':'Tasks',
 add(type,goals?'Add a goal…':'Add a task…')+items.map((t,i)=>row(type,i,t.label,t.done)).join(''),
 `<small>${items.filter(t=>t.done).length} / ${items.length}</small>`)
}
function priority(){
 const d=current()
 return card('Daily priority','star',d.priority?row('priority',0,d.priority,d.done):add('priority','Top priority today…','Set'))
}
function habits(){
 const checks=current().checks
 return card('Habits','Habits',data.habits.map((h,i)=>row('habits',i,h,checks.includes(h))).join('')+
 (page==='Habits'?add('habits','New daily habit…'):btn('Habits','Manage habits','Manage habits','link')),
 `<small>${checks.length} / ${data.habits.length}</small>`)
}
function moodPicker(){
 const faces={
   great:'M6 10q2-4 4 0m4 0q2-4 4 0M7 14q5 8 10 0Z',
   good:'M8 9v1m8-1v1M7.5 14q4.5 6 9 0',
   okay:'M8 9v1m8-1v1M8 15h8',
   low:'M8 9v1m8-1v1M8 17q4-5 8 0',
   rough:'M6 9l4 2m4 0 4-2M7 17q5-6 10 0'
 }
 return '<div class="moods" role="group" aria-label="Daily mood">'+Object.entries(faces).map(([name,path])=>
   `<button title="${name}" aria-label="${name}" data-action="mood:${name}" aria-pressed="${current().mood===name}"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="${path}"/></svg></button>`
 ).join('')+'</div>'
}
const prompts=[
 'What made you smile today?',
 'What would you like to remember about this day?',
 'What gave you energy today?',
 'Which small win deserves a little celebration?',
 'What surprised you today?',
 'What would make tomorrow easier?',
 'Who made a difference in your day?'
]
let promptOffset=0
const promptText=()=>prompts[(day+promptOffset)%prompts.length]
function writingStatus(text,saved){
 const count=(text.match(/\S+/g)||[]).length
 return `<span>${count} ${count===1?'word':'words'}</span><span>${saved?icon('check')+' Saved on this device':'Not saved'}</span>`
}
function updateWritingStatus(saved){
 const status=$('.writing-status')
 if(status)status.innerHTML=writingStatus($('textarea[data-field]').value,saved)
}
function writing(notes=false){
 const type=notes?'notes':'journal'
 const text=notes?data.notes:current().journal
 const input=`<textarea aria-label="${type}" data-field="${type}" rows="${page==='Today'?4:9}" placeholder="${notes?'Capture an idea…':'What’s on your mind today?'}">${esc(text)}</textarea>`
 if(page==='Today')return card('Daily journal','Journal',input,moodPicker())
 const mood=notes?'':`<div class="feel"><span>How are you feeling?</span>${moodPicker()}</div>`
 const prompt=notes?'':`<button class="prompt" data-action="prompt" title="Show another writing prompt">${icon('sparkle')}<span>${promptText()}</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/></svg></button>`
 return `<section class="paper">${mood}${prompt}${input}<div class="writing-status">${writingStatus(text,!$('#notice').textContent)}</div></section>`
}
function week(){
 const first=Math.max(0,Math.min(358,day-3))
 return '<div class="week" role="group" aria-label="Nearby dates">'+Array.from({length:7},(_,n)=>{
   const i=first+n
   const label=fmt(i,{dateStyle:'full'})
   return `<button data-action="pick:${i}" aria-label="${label}" aria-pressed="${i===day}" title="${label}"><span>${fmt(i,{weekday:'short'})}</span>${date(i).getUTCDate()}</button>`
 }).join('')+'</div>'
}
function calendar(){
 const first=index(month), last=index(month+1)
 let html='<div class="grid">'+[...'SMTWTFS'].map(s=>'<b>'+s+'</b>').join('')+'<span></span>'.repeat(date(first).getUTCDay())
 for(let i=first;i<last;i++){
  const d=data.days[i], marked=Reminders.onDay(i)||d&&(d.priority||d.tasks.length||d.journal||d.mood||d.checks.length)
  html+=btn('day:'+i,fmt(i,{dateStyle:'long'}),i-first+1,(i===day?'selected ':'')+(marked?'marked':''))
 }
 return card(monthName(month)+' 2027','Calendar',html+'</div>',`<div>${month?btn('back','Previous month',icon('prev')):''}${month<11?btn('forward','Next month',icon('next')):''}</div>`)
}
function checkIn(){
 const m=date(day).getUTCMonth()
 const saved=data.months[m]
 return `<section class="check-in"><i>${icon('sparkle')}</i>
   <div><h2>${monthName(m)} check-in</h2>
   <p>${esc(saved?.focus || 'Set a focus and reflect on the month.')}</p></div>
   ${btn('check-in','Open monthly check-in',(saved?'Review':'Begin')+icon('arrow'),'solid')}</section>`
}
function openCheckIn(){
 const m=date(day).getUTCMonth()
 const {focus='',reflection=''}=data.months[m] || {}
 $('dialog').innerHTML=`<form data-type="check-in"><h2>${monthName(m)} check-in</h2>
   <label>My focus this month<input name="focus" maxlength="120" placeholder="One thing to make time for…" value="${esc(focus)}"></label>
   <label>Reflection<textarea name="reflection" rows="5" placeholder="What went well? What would I change?">${esc(reflection)}</textarea></label>
   <button class="solid">Save check-in</button><button type="button" data-action="close">Cancel</button></form>`
 $('dialog').showModal()
}
function renderJourney(){
 const ratio=day/364
 const pct=Math.floor(ratio*100)
 ReaderArt.show(day+1)
 $('.progress').innerHTML=`<span style="--p:${pct}%"></span>Day ${day+1} of 365`
 $('.progress').title='2027 story · '+pct+'% · Open year overview'
 $('.streak').innerHTML=icon('flame')+Planner.streak(data,day)+' day streak'
}
let previousPage,calendarReturn='Today'
function render(){
 Reminders.refresh()
 $('nav').innerHTML=['Today','Calendar','Tasks','Habits','Journal','Reading','Goals','Notes','Year'].map(n=>btn(n,n,icon(n)+(n==='Year'?'Year overview':n),n===page?'active':'')).join('')
 $('nav .active')?.setAttribute('aria-current','page')
 showDate(day)
 for(const [a,disabled] of [['prev',day===0],['next',day===364]]){
  const el=$('[data-action='+a+']')
  el.disabled=disabled
  el.innerHTML=icon(a)
 }
 renderJourney()
 const hr=new Date().getHours()
 const heading=page==='Today'?`Good ${hr<12?'morning':hr<18?'afternoon':'evening'}, <em>${esc(data.name)}!</em>`:page==='Year'?'Your 2027':page
 const views={
 Reading:Books.view,
 Today:()=>checkIn()+priority()+list('tasks')+habits()+writing(),
 Tasks:()=>priority()+list('tasks'),Habits:habits,Journal:()=>writing(),Notes:()=>writing(true),Calendar:calendar,Goals:()=>list('goals'),
 Year:()=>card('2027 at a glance','Year','<div class="months">'+Array.from({length:12},(_,m)=>btn('month:'+m,monthName(m),monthName(m))).join('')+'</div>')
 }
 const view=$('#view')
 const home=page==='Today'
 document.body.classList.toggle('in-panel',!home)
 view.className=home?'':'workspace'
 if(home){
   view.innerHTML=`<div class="hero"><h1>${heading}</h1>${btn('settings','Edit personal details','<span>My word <span class="year-intro">for 2027 </span>is</span> <em>'+esc(data.word)+'</em> '+icon('edit'),'word')}${Books.shortcut()}</div><div class="cards dashboard">${views.Today()}</div>`
 }else{
   const daily=['Tasks','Journal','Habits'].includes(page)
   const title=page==='Journal'?'Daily journal':page==='Reading'?'My bookshelf':heading
   view.innerHTML=`<div class="sheet" data-page="${page}">
     ${btn('dismiss','Return to dashboard',icon('remove'),'dismiss')}
     <h1>${icon('sparkle')}${title}${icon('sparkle')}</h1>
     ${daily?week():''}
     <div class="cards">${views[page]()}</div>
   </div>`
 }
 if(previousPage!==page){
   view.classList.add('arrive')
   if(previousPage)window.scrollTo(0,0)
   previousPage=page
 }
}
$('.settings').innerHTML=icon('settings')+'Settings'
function settings(){
 $('dialog').innerHTML=`<form data-type="settings"><h2>Personalize your planner</h2>
   <label>Your name<input name="person" maxlength="24" required value="${esc(data.name)}"></label>
   <label>Word for 2027<input name="word" maxlength="32" required value="${esc(data.word)}"></label>
   <label class="pause"><input type="checkbox" name="pause" ${Experience.paused()?'checked':''}>Pause animations</label>
   <div class="backups"><strong>Planner backup</strong><p>Entries stay in this browser. Save a private copy to move them to another device or to GitHub Pages.</p>
   <div><button type="button" data-action="export">Export JSON</button><button type="button" data-action="import">Import JSON</button></div></div>
   <button class="solid">Save changes</button><button type="button" data-action="close">Cancel</button></form>`
 $('dialog').showModal()
}
function exportBackup(){
 const a=document.createElement('a')
 const blob=new Blob([JSON.stringify({format:'daylight-2027',data})],{type:'application/json'})
 a.href=URL.createObjectURL(blob)
 a.download='daylight-backup-'+new Date().toISOString().slice(0,10)+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('#backup').addEventListener('change',async event=>{
 const file=event.target.files[0]
 if(!file)return
 event.target.value=''
 let restored
 try{ restored=Planner.restore(JSON.parse(await file.text())) }
 catch{ return alert('Choose a valid Daylight 2027 backup. Nothing was changed.') }
 if(!confirm('Replace this browser’s 2027 entries and profile with the backup? Export a copy first if you want to keep your current planner.'))return
 const oldData=data
 data=restored
 Books.reset()
 if(!save()){data=oldData;return alert('Could not save your backup. The previous planner was kept.')}
 drafts.clear()
 $('dialog').close()
 render()
 Experience.toast('Planner restored')
})
const compactNav=matchMedia('(max-width:930px)')
function setMenu(open){
 const trigger=$('.menu')
 if(open===$('aside').classList.contains('open'))return
 $('aside').classList.toggle('open',open)
 document.documentElement.classList.toggle('nav-open',open)
 $('.menu-shade').hidden=!open
 $('main').inert=open
 $('#due').inert=open
 trigger.setAttribute('aria-expanded',String(open))
 trigger.setAttribute('aria-label',open?'Close navigation':'Open navigation')
 trigger.innerHTML=open?icon('remove'):'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></svg>'
 if(open){
   const nav=$('nav')
   nav.scrollTop=0
   const active=nav.querySelector('.active')
   if(active && active.offsetTop+active.offsetHeight>nav.clientHeight){
     nav.scrollTop=active.offsetTop-nav.clientHeight/2
   }
 }else if(compactNav.matches && !$('dialog[open]')){
   trigger.focus({preventScroll:true})
 }
}
function closeMenu(){setMenu(false)}
compactNav.addEventListener('change',closeMenu)
document.addEventListener('click',event=>{
 const el=event.target.closest('[data-action]')
 if(!el){if(!event.target.closest('nav'))closeMenu();return}
 const [action,type,id]=el.dataset.action.split(':')
 if(action==='menu'){
   setMenu(!$('aside').classList.contains('open'))
   return
 }
 closeMenu()
 const d=current()
 switch(action){
 case 'shelf':case 'addBook':case 'editBook':case 'logBook':return Books.action(action,type)
 case 'reminders':return Reminders.open()
 case 'remind':return Reminders.edit(type==='priority'?d:d.tasks[id])
 case 'prompt':
   promptOffset++
   $('.prompt span').textContent=promptText()
   return
 case 'dismiss':page='Today';break
 case 'pick':day=Number(type);break
 case 'export':return exportBackup()
 case 'import':return $('#backup').click()
 case 'mood':
 d.mood=d.mood===type?'':type
 for(const button of $('.moods').children)button.setAttribute('aria-pressed',button.dataset.action==='mood:'+d.mood)
 save();return
 case 'check-in':return openCheckIn()
 case 'settings':return settings()
 case 'close':return $('dialog').close()
 case 'calendar':case 'Calendar':
 calendarReturn=action==='calendar' && ['Journal','Tasks','Habits'].includes(page)?page:'Today'
 page='Calendar';month=date(day).getUTCMonth();break
 case 'year':page='Year';break
 case 'month':calendarReturn='Today';month=Number(type);page='Calendar';break
 case 'forward':month++;break
 case 'back':month--;break
 case 'Today':day=today();page='Today';break
 case 'day':day=Number(type);page=calendarReturn;break
 case 'prev':case 'next':
 day+=action==='prev'?-1:1
 month=date(day).getUTCMonth()
 if(['Notes','Year','Goals','Reading'].includes(page)) page='Today'
 break
 case 'delete':case 'toggle':{
 const remove=action==='delete'
 if(!remove && !el.closest('.done'))Experience.celebrate(el)
 if(type==='habits'){
 const habit=data.habits[id]
 if(remove){
 if(!confirm('Remove this habit and its history for 2027?'))return
 data.habits.splice(id,1)
 for(const e of Object.values(data.days))e.checks=e.checks.filter(h=>h!==habit)
 }else toggle(d.checks,habit)
 }else if(type==='priority'){
 delete d.alert
 if(remove){d.priority='';d.done=false}else d.done=!d.done
 }else{
 const items=type==='tasks'?d.tasks:data.goals
 delete items[id].alert
 if(remove) items.splice(id,1)
 else items[id].done=!items[id].done
 }
 save();break
 }
 default:page=action
 }
 render()
})
document.addEventListener('submit',event=>{
 if(event.target.closest('#reminder-dialog,#book-dialog'))return
 event.preventDefault()
 const form=event.target,type=form.dataset.type,fields=new FormData(form)
 const value=fields.get('value')?.trim()
 if(type==='check-in'){
 const m=date(day).getUTCMonth()
 const focus=fields.get('focus').trim(), reflection=fields.get('reflection').trim()
 if(focus || reflection) data.months[m]={focus,reflection}
 else delete data.months[m]
 $('dialog').close()
 }else if(type==='settings'){
 Experience.pause(fields.has('pause'))
 data.name=fields.get('person').trim()||data.name
 data.word=fields.get('word').trim()||data.word
 $('dialog').close()
 }else if(!value)return
 else if(type==='priority')current().priority=value
 else if(type==='habits'){
 if(data.habits.includes(value))return alert('This habit already exists.')
 data.habits.push(value)
 }else (type==='tasks'?current().tasks:data.goals).push({label:value,done:false})
 drafts.delete(draftKey(type))
 save();render()
})
document.addEventListener('input',({target})=>{
 if(target.name==='value') drafts.set(draftKey(target.form.dataset.type),target.value)
 if(target.dataset.field==='journal')current().journal=target.value
 else if(target.dataset.field==='notes')data.notes=target.value
 else return
 save()
})
document.addEventListener('keydown',event=>{
 if(event.key==='Escape' && !$('dialog[open]')){
   if($('aside.open'))closeMenu()
   else $('.dismiss')?.click()
   return
 }
 if($('aside.open'))return
 if(event.target.closest('input,textarea,dialog,button') || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)return
 if(event.key==='ArrowLeft')$('[data-action="prev"]').click()
 if(event.key==='ArrowRight')$('[data-action="next"]').click()
})
let swipeStart
$('#view').addEventListener('touchstart',event=>{
 swipeStart=event.touches.length===1 && event.target.closest('.hero,.week') && !event.target.closest('.story') ? event.touches[0] : null
},{passive:true})
$('#view').addEventListener('touchcancel',()=>{swipeStart=null},{passive:true})
$('#view').addEventListener('touchend',event=>{
 if(!swipeStart)return
 const dx=event.changedTouches[0].clientX-swipeStart.clientX
 const dy=event.changedTouches[0].clientY-swipeStart.clientY
 swipeStart=null
 if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*2)$(dx>0?'[data-action="prev"]':'[data-action="next"]').click()
},{passive:true})
Reminders.init()
render()
