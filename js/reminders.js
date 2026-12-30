// The open planner schedules reminders. The worker displays notifications on
// supported devices. Calendar exports give the user a separate, offline alarm.
const Reminders=(()=>{
  const dialog=document.querySelector('#reminder-dialog')
  const enabledKey='daylight.alerts.enabled'
  const sentKey='daylight.alerts.delivered'
  let enabled=false, sent={}, timer, lastDue='', formOwner, editing, visibleList=false
  let active=[], dates=new Set()
  const dueAt=r=>r.snooze??r.at
  function localStamp(time){
    const d=new Date(time)
    return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
  }
  function when(r){
    const time=new Date(dueAt(r))
    return time.toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',
      ...(time.getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})})+
      (r.snooze?' · Snoozed':'')+(r.repeat==='once'?'':' · '+r.repeat)
  }
  const supported=()=>window.isSecureContext && 'Notification' in window
  const allowed=()=>supported() && Notification.permission==='granted' && enabled
  function collect(){
    const rows=data.reminders.map(r=>({r}))
    for(const d of Object.values(data.days)){
      if(d.alert && !d.done)rows.push({r:d.alert,owner:d})
      for(const task of d.tasks)if(task.alert && !task.done)rows.push({r:task.alert,owner:task})
    }
    return rows.sort((a,b)=>dueAt(a.r)-dueAt(b.r))
  }
  function onDay(i){return dates.has(Planner.date(i).toISOString().slice(0,10))}
  function command(action,label,css='',id=''){
    return '<button type="button" class="'+css+'" data-alarm="'+action+'" data-id="'+id+'">'+label+'</button>'
  }
  function show(title,body){
    dialog.innerHTML='<div class="reminder-heading"><i>'+icon('bell')+'</i><h2 id="reminder-title">'+title+
      '</h2><button type="button" aria-label="Close reminders" data-alarm="close">'+icon('remove')+'</button></div>'+body
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
  }
  function noticeSettings(){
    const available=supported(), blocked=available && Notification.permission==='denied'
    let message='Keep this planner open for alerts. Missed reminders appear when you return.'
    if(!available)message='This browser supports in-planner alerts only. Keep this page open.'
    else if(blocked)message='Browser alerts are blocked in site settings. In-planner alerts still work.'
    else if(allowed())message='Notifications are on. Keep the planner open. Background tabs may delay alerts.'
    else message+=' Browser notifications can display reminder text on your lock screen.'
    return '<div class="notification-settings"><div><strong>Browser notifications</strong><p>'+message+'</p></div>'+
      (available&&!blocked?command('permission',allowed()?'Turn off':'Enable','toggle-alerts'):'')+'</div>'
  }
  function entryMarkup({r},now){
    const due=dueAt(r)<=now
    return '<li class="'+(due?'overdue':'')+'"><strong>'+esc(r.label)+'</strong><time>'+(due?'Due · ':'')+
      esc(when(r))+'</time><div class="alarm-actions">'+
      (due?command('snooze','Snooze 10 min','',r.id)+command('dismiss',r.repeat==='once'?'Dismiss':'Skip this time','',r.id):'')+
      command('edit','Edit','',r.id)+command('calendar','Save to calendar','',r.id)+command('remove','Delete','',r.id)+'</div></li>'
  }
  function open(){
    visibleList=true
    const now=Date.now()
    show('Reminders',noticeSettings()+
      '<div class="alarm-toolbar"><strong>'+active.length+' scheduled</strong>'+command('new',icon('plus')+' New reminder','solid')+'</div>'+
      (active.length?'<ul class="alarm-list">'+active.map(item=>entryMarkup(item,now)).join('')+'</ul>':
      '<div class="alarm-empty">'+icon('sparkle')+'<strong>No reminders yet</strong><p>Set one here or tap the bell beside a task.</p></div>')+
      '<p class="alarm-hint">For alerts with the planner closed, save a reminder to your calendar and import the file. Calendar copies don’t sync with later changes.</p>')
  }
  function edit(owner,r=owner?.alert){
    visibleList=false
    formOwner=owner
    editing=r
    const label=r?.label??owner?.priority??owner?.label??''
    const planDate=Planner.date(day).toISOString().slice(0,10)
    const later=Date.now()+15*60000
    const dateValue=planDate>localStamp(later).slice(0,10)?planDate+'T09:00':localStamp(later)
    const value=r?localStamp(dueAt(r)):dateValue
    const repeat=r?.repeat||'once'
    show(r?'Edit reminder':'New reminder',
      '<form id="alarm-form"><label>Remind me to<input name="label" required maxlength="180" placeholder="Take a study break…" value="'+esc(label)+'"></label>'+
      '<label>Local date and time<input type="datetime-local" name="time" required max="2099-12-31T23:59" value="'+value+'"></label>'+
      '<div class="alarm-actions presets">'+[5,15,60].map(n=>command('later',n===60?'In 1 hour':'In '+n+' min','',n)).join('')+'</div>'+
      '<label>Repeat<select name="repeat">'+['once','daily','weekly'].map(s=>'<option value="'+s+'" '+(repeat===s?'selected':'')+'>'+s[0].toUpperCase()+s.slice(1)+'</option>').join('')+'</select></label>'+
      '<p class="alarm-hint">'+(owner?'Completing or deleting this item cancels its reminder. ':'')+
      'Keep the planner open for alerts, or save a calendar copy after scheduling.</p>'+
      '<div class="alarm-error" role="alert"></div><button class="solid">Save reminder</button>'+command('list','Back to reminders')+'</form>')
    if(!label)dialog.querySelector('input').focus()
  }
  function remove({r,owner}){
    if(owner)delete owner.alert
    else data.reminders=data.reminders.filter(item=>item.id!==r.id)
  }
  function commit(){
    const saved=save()
    render()
    if(!saved) Experience.toast('Storage unavailable. Changes are temporary.')
  }
  function schedule(event){
    event.preventDefault()
    event.stopPropagation()
    const fields=new FormData(event.target)
    const at=new Date(fields.get('time')).getTime()
    const label=fields.get('label').trim()
    const error=dialog.querySelector('.alarm-error')
    if(!label){error.textContent='Enter a reminder.';return}
    if(!(at>Date.now()) || localStamp(at)!==fields.get('time')){
      error.textContent='Choose a valid time in the future.'
      return
    }
    const r={id:editing?.id??Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-'),label,at,repeat:fields.get('repeat')}
    if(formOwner)formOwner.alert=r
    else if(editing)data.reminders[data.reminders.indexOf(editing)]=r
    else data.reminders.push(r)
    commit()
    open()
  }

  async function notify(id,text){
    if(!allowed())return
    const options={body:text,tag:'daylight-'+id,icon:new URL('assets/sunrise.svg',location.href).href,data:{id}}
    if('serviceWorker' in navigator && location.protocol!=='file:'){
      try{
        await navigator.serviceWorker.register('./notification-worker.js')
        const reg=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,6000))])
        await reg.showNotification('Daylight',options)
        return
      }catch{}
    }
    try{
      const notification=new Notification('Daylight',options)
      notification.onclick=()=>{window.focus();notification.close();if(id!=='focus')open()}
    }catch{
      enabled=false
      Experience.toast('System alerts unavailable. In-planner reminders are still on.')
      if(visibleList && dialog.open)open()
    }
  }
  async function permission(){
    if(allowed())enabled=false
    else{
      if(!supported())return
      try{enabled=await Notification.requestPermission()==='granted'}catch{enabled=false}
      if(enabled)notify('test','Notifications are on. Keep Daylight open for reminders.')
    }
    try{localStorage.setItem(enabledKey,String(enabled))}catch{}
    if(dialog.open && visibleList)open()
  }
  function refresh(){
    clearTimeout(timer)
    const now=Date.now()
    active=collect()
    dates=new Set(active.map(({r})=>localStamp(dueAt(r)).slice(0,10)))
    const due=active.filter(({r})=>dueAt(r)<=now)
    const future=active.find(({r})=>dueAt(r)>now)
    const launch=$('#reminders')
    launch.innerHTML=icon('bell')+'<span>Reminders</span>'+(active.length?'<b>'+active.length+'</b>':'')
    launch.classList.toggle('ringing',!!due.length)
    launch.title=due.length?due.length+' due':future?'Next reminder · '+when(future.r):'Set a reminder'
    launch.setAttribute('aria-label','Reminders, '+due.length+' due')
    const signature=JSON.stringify(due.map(({r})=>[r.id,dueAt(r),r.label]))
    if(signature!==lastDue){
      lastDue=signature
      const first=due[0]?.r
      $('#due').innerHTML=first?'<div class="due-title">'+icon('bell')+'<strong>'+due.length+' reminder'+(due.length>1?'s':'')+' due</strong></div>'+
        '<p>'+esc(first.label)+'</p><div class="alarm-actions">'+command('snooze','Snooze 10 min','',first.id)+
        command('dismiss','Dismiss','',first.id)+command('list','View all')+'</div>':''
      if(dialog.open && visibleList)open()
    }
    try{sent=JSON.parse(localStorage.getItem(sentKey))||sent}catch{}
    const fresh=due.filter(({r})=>sent[r.id]!==dueAt(r))
    if(fresh.length){
      for(const {r} of fresh)sent[r.id]=dueAt(r)
      try{localStorage.setItem(sentKey,JSON.stringify(sent))}catch{}
      notify(fresh[0].r.id,fresh.length>1?fresh.length+' reminders are due.':fresh[0].r.label)
    }
    if(future)timer=setTimeout(refresh,Math.min(60000,Math.max(1,dueAt(future.r)-now)))
  }
  function act(event){
    const button=event.target.closest('[data-alarm]')
    if(!button)return
    const {alarm,id}=button.dataset
    if(alarm==='close')return dialog.close()
    if(alarm==='permission')return permission()
    if(alarm==='new')return edit()
    if(alarm==='list')return open()
    if(alarm==='later'){
      dialog.querySelector('[name=time]').value=localStamp(Date.now()+Number(id)*60000)
      return
    }
    const item=active.find(({r})=>r.id===id)
    if(!item)return
    const {owner,r}=item
    if(alarm==='edit')return edit(owner,r)
    if(alarm==='calendar')return downloadCalendar(r)
    if(alarm==='snooze')r.snooze=Date.now()+600000
    if(alarm==='dismiss'){
      const next=Planner.nextOccurrence(r)
      if(next){r.at=next;delete r.snooze}
      else remove(item)
    }
    if(alarm==='remove'){
      if(!confirm('Delete this reminder'+(r.repeat==='once'?'':' and all its repeats')+'?'))return
      remove(item)
    }
    commit()
    if(dialog.open)open()
  }
  function downloadCalendar(r){
    const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
    const clean=r.label.replace(/\\/g,'\\\\').replace(/\r?\n|\r/g,'\\n').replace(/[,;]/g,'\\$&')
    const start=dueAt(r)
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Daylight//Planner 2027//EN','BEGIN:VEVENT',
      'UID:'+r.id+'@daylight.local','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(start),'DTEND:'+stamp(start+900000),
      'SUMMARY:'+clean]
    if(r.repeat!=='once')lines.push('RRULE:FREQ='+r.repeat.toUpperCase())
    lines.push('BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:'+clean,'END:VALARM','END:VEVENT','END:VCALENDAR','')
    const encoded=new TextEncoder()
    function fold(line){
      let n=0,result=''
      for(const c of line){
        const size=encoded.encode(c).length
        if(n+size>75){result+='\r\n ';n=1}
        result+=c;n+=size
      }
      return result
    }
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')],{type:'text/calendar;charset=utf-8'}))
    a.download='Daylight-reminder.ics'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  }
  function init(){
    try{enabled=localStorage.getItem(enabledKey)==='true'}catch{}
    dialog.addEventListener('click',act)
    dialog.addEventListener('submit',schedule)
    $('#due').addEventListener('click',act)
    window.addEventListener('pageshow',refresh)
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
    window.addEventListener('focus',refresh)
    if(location.protocol==='https:' && 'serviceWorker' in navigator){
      navigator.serviceWorker.addEventListener('message',event=>{
        if(event.data==='open-reminders')open()
      })
    }
    if(location.hash==='#reminders')setTimeout(open,0)
  }
  return {init,open,edit,refresh,notify,onDay,when}
})()
