const iso=d=>d.toISOString().slice(0,10)
const dayDate=value=>new Date(value+'T00:00:00Z')
const add=(day,n)=>iso(new Date(dayDate(day).getTime()+n*86400000))
const label=(day,options)=>dayDate(day).toLocaleDateString('en-IN',{timeZone:'UTC',...options})
const full=day=>label(day,{weekday:'long',day:'numeric',month:'long',year:'numeric'})
const shiftMonth=(day,n)=>{
 const d=dayDate(day),m=d.getUTCMonth()+n,y=d.getUTCFullYear()
 return iso(new Date(Date.UTC(y,m,Math.min(d.getUTCDate(),new Date(Date.UTC(y,m+1,0)).getUTCDate()))))
}
const icon='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h1m5 0h1M8 17h1"/></svg>'
export const dateMarkup=`<div class="entry preferred" role="group" aria-labelledby="date-label">
 <input type="hidden" name="date">
 <div class="date-top"><span id="date-label">Preferred date</span><span>Chennai · IST</span></div>
 <div class="choices"><button type="button"></button><button type="button"></button><button type="button"></button>
 <button type="button" id="calendar-open" aria-haspopup="dialog" aria-describedby="error-date" aria-label="Open full calendar">${icon}Calendar</button></div>
 <div id="picked" aria-live="polite"></div>
 <span class="error" id="error-date" aria-live="polite"></span></div>`
export function installCalendar(form,today,canStart){
 const trigger=form.querySelector('#calendar-open')
 const nearby=[...form.querySelectorAll('.choices button:not(#calendar-open)')]
 const field=form.elements.date
 const modal=document.createElement('dialog')
 modal.className='calendar'
 modal.setAttribute('aria-labelledby','cal-title')
 modal.innerHTML=`<div class="split"><small id="cal-title">Preferred date</small><button type="button" aria-label="Close calendar" class="round">×</button></div>
 <div class="month-nav"><button type="button" aria-label="Previous month">←</button><h2 id="month" aria-live="polite"></h2><button type="button" aria-label="Next month">→</button></div>
 <div class="days" role="grid" aria-labelledby="month"></div>
 <div class="cal-bottom"><button type="button" class="more">Go to today</button><span>Chennai time · IST</span></div>
 <p>Choose a preferred date. Your therapist will confirm the visit.</p>`
 form.parentElement.append(modal)
 const [close,prev,next,now]=modal.querySelectorAll('button')
 const grid=modal.querySelector('.days')
 let cursor=today()
 const first=()=>canStart(today())?today():add(today(),1)
 function update(){
 const day=today()
 nearby.forEach((btn,i)=>{
 const value=add(day,i)
 btn.dataset.day=value
 btn.innerHTML=`<span>${['Today','Tomorrow'][i]||label(value,{weekday:'short'})}</span><strong>${label(value,{day:'numeric',month:'short'})}</strong>`
 btn.setAttribute('aria-pressed',String(field.value===value))
 btn.disabled=value<first()
 btn.setAttribute('aria-label',full(value)+(btn.disabled?', no remaining start times':''))
 })
 trigger.setAttribute('aria-pressed',String(Boolean(field.value)&&!nearby.some(b=>b.dataset.day===field.value)))
 form.querySelector('#picked').textContent=field.value?'✓  '+full(field.value):''
 trigger.setAttribute('aria-label',field.value?'Change date, '+full(field.value):'Open full calendar')
 }
 function select(day){
 if(day<first()){update();draw(first(),true);return}
 if(modal.open)modal.close()
 field.value=day
 field.dispatchEvent(new Event('input',{bubbles:true}))
 update()
 }
 function draw(day,focus=false){
 cursor=day<first()?first():day
 const start=cursor.slice(0,7)+'-01'
 const min=first()
 const name=label(start,{month:'long',year:'numeric'})
 modal.querySelector('#month').textContent=name
 prev.disabled=start.slice(0,7)===min.slice(0,7)
 const offset=dayDate(start).getUTCDay()
 let html='<div role="row">'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>'<span role="columnheader">'+d+'</span>').join('')+'</div>'
 const end=shiftMonth(start,1)
 for(let w=0;w<6;w++){
 if(add(start,w*7-offset)>=end)break
 html+='<div role="row">'
 for(let i=0;i<7;i++){
 const value=add(start,w*7+i-offset)
 if(value<start||value>=end){html+='<span role="gridcell"></span>';continue}
 const current=value===today(),selected=value===field.value
 html+=`<div role="gridcell" aria-selected="${selected}"><button type="button" data-day="${value}" aria-label="${full(value)}" ${current?'aria-current="date"':''} tabindex="${value===cursor?0:-1}" ${value<min?'disabled':''}>${Number(value.slice(-2))}</button></div>`
 }
 html+='</div>'
 }
 grid.innerHTML=html
 if(focus)grid.querySelector('[tabindex="0"]').focus()
 }
 trigger.onclick=()=>{
 update()
 modal.showModal()
 draw(field.value||first(),true)
 }
 modal.onclose=()=>trigger.focus({preventScroll:true})
 close.onclick=()=>modal.close()
 prev.onclick=()=>{draw(shiftMonth(cursor,-1));if(prev.disabled)grid.querySelector('[tabindex="0"]').focus()}
 next.onclick=()=>draw(shiftMonth(cursor,1))
 now.onclick=()=>draw(first(),true)
 grid.onclick=e=>{if(e.target.dataset.day)select(e.target.dataset.day)}
 nearby.forEach(btn=>btn.onclick=()=>select(btn.dataset.day))
 grid.onkeydown=e=>{
 const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-dayDate(cursor).getUTCDay(),End:6-dayDate(cursor).getUTCDay()}[e.key]
 let target
 if(delta!==undefined)target=add(cursor,delta)
 else if(['PageDown','PageUp'].includes(e.key))target=shiftMonth(cursor,(e.key==='PageDown'?1:-1)*(e.shiftKey?12:1))
 else return
 e.preventDefault()
 draw(target,true)
 }
 update()
 return update
}
