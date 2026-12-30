const Books=(()=>{
  const dialog=document.querySelector('#book-dialog')
  const categories=['All','Reading','Want to read','Finished']
  let filter='All'
  const reset=()=>{filter='All'}
  function shortcut(){
    const reading=data.books.find(b=>Planner.shelf(b)==='Reading')
    const detail=reading?esc(reading.title):'My bookshelf'
    return `<div class="story">
      <button class="shelf-link" data-action="Reading" aria-label="Open my bookshelf">${icon('Reading')}<span>${detail}</span>${icon('next')}</button>
      <div class="story-count"><span>Page ${day+1} of 365</span><span>${Math.floor(day/364*100)}%</span></div>
      <input id="story-range" type="range" aria-label="Page of 2027" min="1" max="365" value="${day+1}" style="--read:${day/364*100}%">
    </div>`
  }
  function bookCard(b,i){
    const pct=100*b.page/b.total
    const status=Planner.shelf(b)
    return `<article class="book-row" style="--cover:var(--cover-${i%4})">
      <div class="book-spine" aria-hidden="true">${icon('sparkle')}</div>
      <div class="book-info">
        <strong>${esc(b.title)}</strong>
        ${b.author?'<span class="book-author">'+esc(b.author)+'</span>':''}
        <div class="book-meta"><span>${status}</span><span>${b.page} / ${b.total} pages</span></div>
        <progress value="${b.page}" max="${b.total}" aria-label="Reading progress">${Math.round(pct)}%</progress>
        ${b.rating?'<span class="review-stars" aria-label="'+b.rating+' out of five stars">'+'★'.repeat(b.rating)+'</span>':''}
        ${b.notes?'<details><summary>My notes</summary><p>'+esc(b.notes)+'</p></details>':''}
      </div>
      <div class="book-buttons">
        ${btn('editBook:'+i,'Edit '+b.title,icon('edit')+' Edit','edit-book')}
        ${b.page<b.total?btn('logBook:'+i,'Update progress for '+b.title,b.page?'Update page':'Start reading','solid'):''}
      </div>
    </article>`
  }
  function view(){
    const counts=categories.map((name,i)=>i?data.books.filter(b=>Planner.shelf(b)===name).length:data.books.length)
    const rows=data.books.map((b,i)=>filter==='All'||Planner.shelf(b)===filter?bookCard(b,i):'').join('')
    return `<div class="library">
      <div class="book-summary"><div><b>${counts[3]}</b> ${counts[3]===1?'book':'books'} finished</div>
        ${btn('addBook','Add a book',icon('plus')+' Add book','solid')}</div>
      <div class="book-tabs" role="group" aria-label="Filter books">
        ${categories.map((name,i)=>`<button data-action="shelf:${i}" aria-pressed="${filter===name}">${name} <small>${counts[i]}</small></button>`).join('')}
      </div>
      ${rows||`<div class="empty-library"><div class="mini-stack"><b></b><b></b><b></b></div>
        <h2>${data.books.length?'No books on this shelf':'What will you read first?'}</h2>
        <p>${data.books.length?'Choose another shelf or add a book.':'Add a book to save your place, rate it and keep your notes.'}</p></div>`}
    </div>`
  }
  function editor(i,quick=false){
    const b=data.books[i]
    const title=quick?'Update page':b?'Edit book':'Add a book'
    const fields=quick?`<strong class="log-title">${esc(b.title)}</strong>`:
      `<label>Book title<input required maxlength="140" name="title" value="${esc(b?.title||'')}" placeholder="Title"></label>
      <label>Author (optional)<input name="author" maxlength="100" value="${esc(b?.author||'')}" placeholder="Author"></label>`
    dialog.innerHTML=`<form id="book-form">
      <h2 id="book-heading">${title}</h2>
      ${fields}
      <div class="page-fields">
        ${quick?'':`<label>Total pages<input name="total" type="number" min="1" max="99999" required value="${b?.total||''}"></label>`}
        <label>Current page${quick?' of '+b.total:''}<input name="page" type="number" min="0" max="${b?.total||99999}" required value="${quick&&!b.page?1:b?.page??0}"></label>
        ${quick?'<button type="button" id="finish-book">Last page</button>':''}
      </div>
      ${quick?'':`<p class="book-hint">Use page 0 for Want to read. The last page marks it finished.</p>
        <label>Rating<select name="rating">${Array.from({length:6},(_,n)=>'<option value="'+n+'" '+(b?.rating===n?'selected':'')+'>'+(n?'★'.repeat(n):'Not rated')+'</option>').join('')}</select></label>
        <label>Notes<textarea rows="3" name="notes" placeholder="A favorite quote or thought…">${esc(b?.notes||'')}</textarea></label>`}
      <button class="solid">${quick?'Save page':'Save book'}</button>
      <div class="dialog-actions">${b&&!quick?'<button type="button" class="delete-book">Remove book</button>':''}
        <button type="button" class="cancel-book">Cancel</button></div>
    </form>`
    const form=dialog.querySelector('form')
    const input=name=>form.elements.namedItem(name)
    if(quick)form.querySelector('#finish-book').onclick=()=>{input('page').value=b.total}
    else {
      input('total').oninput=()=>input('page').max=input('total').value||99999
      input('title').oninput=()=>input('title').setCustomValidity('')
    }
    form.querySelector('.cancel-book').onclick=()=>dialog.close()
    if(b&&!quick)form.querySelector('.delete-book').onclick=()=>{
      if(!confirm('Remove “'+b.title+'” and its notes?'))return
      data.books.splice(i,1)
      finish()
    }
    form.onsubmit=event=>{
      event.preventDefault()
      event.stopPropagation()
      if(!quick && !input('title').value.trim()){
        input('title').setCustomValidity('Enter a title.')
        input('title').reportValidity()
        return
      }
      const page=Number(input('page').value)
      const book=quick?{...b,page}:{
        title:input('title').value.trim(),author:input('author').value.trim(),
        total:Number(input('total').value),page,rating:Number(input('rating').value),notes:input('notes').value
      }
      if(b)data.books[i]=book
      else data.books.unshift(book)
      finish()
      if(book.page===book.total && (!b||b.page!==b.total)){
        Experience.celebrate($('.book-summary b'))
        Experience.toast('Book finished!')
      }
    }
    dialog.showModal()
    if(quick)input('page').select()
  }
  function finish(){
    reset()
    save()
    dialog.close()
    render()
  }
  function action(action,i){
    if(action==='shelf'){filter=categories[Number(i)];render();return}
    editor(i===undefined?-1:Number(i),action==='logBook')
  }
  document.addEventListener('input',event=>{
    if(event.target.id!=='story-range')return
    const number=Number(event.target.value)
    const percent=(number-1)/364*100
    event.target.style.setProperty('--read',percent+'%')
    $('.story-count span').textContent='Page '+number+' of 365'
    $('.story-count span:last-child').textContent=Math.floor(percent)+'%'
    ReaderArt.show(number)
    $('#date').textContent=fmt(number-1,{weekday:'long',month:'long',day:'numeric',year:'numeric'})
  })
  document.addEventListener('change',event=>{
    if(event.target.id!=='story-range')return
    day=Number(event.target.value)-1
    month=date(day).getUTCMonth()
    render()
    $('#story-range').focus({preventScroll:true})
  })
  return {shortcut,view,action,reset}
})()
