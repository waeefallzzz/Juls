const test=require('node:test')
const assert=require('node:assert/strict')
const p=require('../js/model')
test('Juls replaces the previous default while preserving custom names and entries',()=>{
 assert.equal(p.initial().name,'Juls')
 assert.equal(p.profileName({name:'Julianne'}),'Julianne')
 assert.equal(p.profileName({name:'Ralph',profileVersion:2}),'Ralph')
 const data={...p.initial(),name:'Ralph',notes:'Keep this'}
 delete data.profileVersion
 const restored=p.restore({format:'daylight-2027',data})
 assert.equal(restored.name,'Juls')
 assert.equal(restored.notes,'Keep this')
})
test('all 365 calendar dates round trip',()=>{
 for(let i=0;i<365;i++){
  const d=p.date(i)
  assert.equal(d.getUTCFullYear(),2027)
  assert.equal(p.index(d.getUTCMonth(),d.getUTCDate()),i)
 }
 assert.equal(p.index(12),365)
 assert.equal(p.today(new Date(2026,11,31)),0)
 assert.equal(p.today(new Date(2028,0,1)),364)
})
test('daily records stay separate after saving',()=>{
 const data=p.initial()
 p.entry(data,0).tasks.push({label:'Plan',done:false})
 p.toggle(p.entry(data,0).checks,'Drink water')
 const copy=JSON.parse(JSON.stringify(data))
 assert.equal(p.entry(copy,0).tasks.length,1)
 assert.equal(p.entry(copy,1).tasks.length,0)
 assert.deepEqual(p.entry(copy,1).checks,[])
 p.toggle(p.entry(copy,0).checks,'Drink water')
 assert.deepEqual(p.entry(copy,0).checks,[])
})
test('streak counts once per day and stops at a gap',()=>{
 const data=p.initial()
 p.entry(data,0).done=true
 p.entry(data,2).checks.push('Drink water')
 p.entry(data,3).tasks.push({label:'Plan',done:true})
 p.entry(data,3).done=true
 assert.equal(p.streak(data,0),1)
 assert.equal(p.streak(data,1),0)
 assert.equal(p.streak(data,3),2)
 assert.equal(p.streak(data,4),0)
})
test('backups restore moods, journal, goals and monthly focus',()=>{
 const data=p.initial()
 data.goals.push({label:'Hike a trail',done:false})
 data.months[6]={focus:'Sketch',reflection:'Good month'}
 const d=p.entry(data,182)
 d.mood='great'
 d.journal='First time on the mountain'
 const json=JSON.stringify({format:'daylight-2027',data})
 assert.deepEqual(p.restore(JSON.parse(json)),data)
})
test('malformed records and unexpected dates cannot replace the planner',()=>{
 const data=p.initial()
 assert.throws(()=>p.restore({data}))
 data.days[365]=p.entry(data,0)
 assert.throws(()=>p.restore({format:'daylight-2027',data}))
 delete data.days[365]
 data.days[0].mood='unknown'
 assert.throws(()=>p.restore({format:'daylight-2027',data}))
})
