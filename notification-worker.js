// Notification clicks return to the same planner, even if its tab was closed.
self.addEventListener('notificationclick', event => {
  const id=event.notification.data?.id
  event.notification.close()
  event.waitUntil((async()=>{
    const scope=self.registration.scope
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true})
    const tab=windows.find(client=>client.url.startsWith(scope))
    const showList=id!=='focus' && id!=='test'
    if(tab){
      await tab.focus()
      if(showList)tab.postMessage('open-reminders')
    }else await self.clients.openWindow(scope+(showList?'#reminders':''))
  })())
})
