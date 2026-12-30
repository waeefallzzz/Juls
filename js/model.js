const Planner = (() => {
  const start = Date.UTC(2027,0,1), day = 86400000
  function date(index) { return new Date(start + index * day) }
  function index(month, d=1) { return (Date.UTC(2027,month,d)-start)/day }
  function today(now=new Date()) {
    return Math.min(364,Math.max(0,(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-start)/day))
  }
  const defaultName='Juls'
  function profileName(profile) {
    return profile.name==='Ralph' && profile.profileVersion!==2 ? defaultName : profile.name
  }
  function initial() {
    return {name:defaultName, profileVersion:2, word:'Growth', days:{}, months:{}, goals:[], habits:['Drink water','Move my body','Read for 15 minutes'], notes:'',reminders:[],books:[]}
  }
  function entry(data,i) {
    return data.days[i] ??= {priority:'',done:false,tasks:[],checks:[],journal:''}
  }
  function toggle(array,item) {
    const i=array.indexOf(item)
    if(i<0) array.push(item)
    else array.splice(i,1)
  }
  function streak(data,i) {
    let total=0
    for(;i>=0;i--){
      const d=data.days[i]
      if(!d || !(d.done || d.checks.length || d.tasks.some(t=>t.done))) break
      total++
    }
    return total
  }
  function nextOccurrence(reminder,now=Date.now()) {
    if(reminder.repeat==='once') return null
    const next=new Date(reminder.at)
    const days=reminder.repeat==='daily'?1:7
    do { next.setDate(next.getDate()+days) } while(next.getTime()<=now)
    return next.getTime()
  }
  function shelf(book){
    return book.page===0?'Want to read':book.page===book.total?'Finished':'Reading'
  }
  // Rebuild an imported backup from known fields before replacing the current planner.
  function restore(raw) {
    function check(ok) { if(!ok) throw new Error('Invalid Daylight backup') }
    const str=value=>{ check(typeof value==='string'); return value }
    const flag=value=>{ check(typeof value==='boolean'); return value }
    const ids=new Set()
    function reminder(r) {
      check(typeof r.id==='string' && /^[a-z0-9-]{1,80}$/i.test(r.id) && !ids.has(r.id))
      ids.add(r.id)
      const stamp=n=>Number.isSafeInteger(n) && n>0 && n<4102444800000
      check(stamp(r.at) && ['once','daily','weekly'].includes(r.repeat))
      check(str(r.label).trim() && r.label.length<=180)
      const result={id:r.id,label:r.label,at:r.at,repeat:r.repeat}
      if(r.snooze!=null){check(stamp(r.snooze)); result.snooze=r.snooze}
      return result
    }
    function items(list,allowAlarms=false) {
      check(Array.isArray(list))
      return list.map(t=>({label:str(t.label),done:flag(t.done),
        ...(allowAlarms && t.alert && !t.done ? {alert:reminder(t.alert)} : {})}))
    }
    function records(obj,max,build) {
      check(obj && typeof obj==='object' && !Array.isArray(obj))
      return Object.fromEntries(Object.entries(obj).map(([id,v])=>{
        check(/^(0|[1-9]\d*)$/.test(id) && Number(id)<max)
        return [id,build(v)]
      }))
    }
    check(raw?.format==='daylight-2027' && raw.data)
    const d=raw.data
    const habits=d.habits.map(str)
    const days=records(d.days,365,r=>{
      check(!r.mood || ['great','good','okay','low','rough'].includes(r.mood))
      return {priority:str(r.priority),done:flag(r.done),tasks:items(r.tasks,true),
        ...(r.alert && r.priority && !r.done ? {alert:reminder(r.alert)} : {}),
        journal:str(r.journal),mood:r.mood||'',checks:r.checks.map(str).filter(h=>habits.includes(h))}
    })
    const months=records(d.months,12,r=>({focus:str(r.focus),reflection:str(r.reflection)}))
    const reminders=(d.reminders??[]).map(reminder)
    const books=(d.books??[]).map(b=>{
      check(str(b.title).trim() && b.title.length<=140)
      check(Number.isInteger(b.total) && b.total>0 && b.total<=99999)
      check(Number.isInteger(b.page) && b.page>=0 && b.page<=b.total)
      check(Number.isInteger(b.rating) && b.rating>=0 && b.rating<=5)
      return {title:b.title,author:str(b.author),total:b.total,page:b.page,rating:b.rating,notes:str(b.notes)}
    })
    return {name:str(profileName(d)),profileVersion:2,word:str(d.word),notes:str(d.notes),goals:items(d.goals),habits,days,months,reminders,books}
  }
  return {date,index,today,initial,profileName,entry,toggle,streak,restore,nextOccurrence,shelf}
})()
if(typeof module !== 'undefined') module.exports=Planner
