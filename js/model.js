const Planner = (() => {
  const start = Date.UTC(2027,0,1), day = 86400000
  function date(index) { return new Date(start + index * day) }
  function index(month, d=1) { return (Date.UTC(2027,month,d)-start)/day }
  function today(now=new Date()) {
    return Math.min(364,Math.max(0,(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())-start)/day))
  }
  function initial() {
    return {name:'Ralph', word:'Growth', days:{}, goals:[], habits:['Drink water','Move my body','Read for 15 minutes'], notes:''}
  }
  function entry(data,i) {
    return data.days[i] ??= {priority:'',done:false,tasks:[],checks:[],journal:''}
  }
  function toggle(array,item) {
    const i=array.indexOf(item)
    if(i<0) array.push(item)
    else array.splice(i,1)
  }
  return {date,index,today,initial,entry,toggle}
})()
if(typeof module !== 'undefined') module.exports=Planner
