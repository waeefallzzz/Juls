const test=require('node:test')
const assert=require('node:assert/strict')
const p=require('../js/model')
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
