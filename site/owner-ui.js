import {supabase} from './supabase.js'
export async function mount({admin,db,save,photo,library,esc,money,field,$}){
 const isOwner=async()=>{
 const {data:{session}}=await supabase.auth.getSession()
 if(!session)return false
 const {data}=await supabase.from('owners').select('user_id').maybeSingle()
 return !!data
 }
 const signIn=error=>{
 document.body.className='signin'
 admin.innerHTML=`<img width="95" src="./gold-floral.png" alt="Thai Massage Chennai"><h1>Owner sign-in</h1>${error?'<p role="alert">'+error+'</p>':''}<form id="login"><label>Email<input type="email" name="email" required autocomplete="username"></label><label>Password<input type="password" name="password" required autocomplete="current-password"></label><button class="pill">Sign in ↗</button></form><a href="./">Return to website</a>`
 admin.onsubmit=async e=>{
 e.preventDefault()
 const button=e.target.querySelector('button')
 button.disabled=true
 const {error}=await supabase.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)))
 if(error)return signIn('Incorrect email or password.')
 if(!await isOwner()){await supabase.auth.signOut();return signIn('This account does not have owner access.')}
 location.reload()
 }
 }
 if(!await isOwner())return signIn()
 document.body.className='admin'
 const loaded=await supabase.from('bookings').select('*').order('created_at',{ascending:false}).limit(1000)
 if(loaded.error)throw loaded.error
 db.requests=loaded.data

const icons={
 bookings:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 3v4m10-4v4M3 10h18M8 15h2m4 0h2',
 services:'M12 21C2 21 2 10 2 8c7 0 10 5 10 13Zm0 0c10 0 10-11 10-13-7 0-10 5-10 13ZM7 9q0-3 5-7 5 4 5 7',
 profile:'M12 14a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM6 12 4 22l8-4 8 4-2-10',
 settings:'M3 6h5m4 0h9M3 18h10m4 0h4M10 4a2 2 0 1 0 0 4 2 2 0 1 0 0-4ZM15 16a2 2 0 1 0 0 4 2 2 0 1 0 0-4Z',
 Pending:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18Zm0 4v5l4 2',
 Confirmed:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18ZM8 12l3 3 5-6',
 Completed:'M2 12l5 5L18 6M11 16l2 2L23 8',
 Cancelled:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18ZM9 9l6 6m0-6-6 6',
 search:'M10 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14Zm5 12 6 6',
 edit:'M4 16 17 3l4 4L8 20l-5 1 1-5ZM14 6l4 4'
}
const glyph=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
const tabs={bookings:'Bookings',services:'Services',profile:'Experience',settings:'Settings'}
const headings={...tabs,bookings:'Booking overview',profile:'Experience & achievements',settings:'Business settings'}
const statuses=['Pending','Confirmed','Completed','Cancelled']
let filter='',search='',when=''
function showTab(){
 const id=Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'bookings'
 admin.querySelectorAll('[data-panel]').forEach(el=>el.hidden=el.dataset.panel!==id)
 admin.querySelectorAll('[data-nav]').forEach(el=>el.setAttribute('aria-current',el.dataset.nav===id?'page':'false'))
 $('#page-title').textContent=headings[id]
}
window.addEventListener('hashchange',()=>{showTab();window.scrollTo({top:0,behavior:'instant'})})
function filterRows(){
 let count=0
 admin.querySelectorAll('[data-record]').forEach(el=>{
 const r=db.requests[el.dataset.record]
 const match=[r.customer,r.mobile,r.area,r.service].join(' ').toLowerCase().includes(search.trim().toLowerCase())
 el.hidden=!match||!!filter&&filter!==r.status||!!when&&r.date!==when
 if(!el.hidden)count++
 })
 $('#empty').hidden=count>0
 $('#total').textContent=count
 admin.querySelectorAll('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',String(filter===el.dataset.filter)))
}
function manage(){
 admin.innerHTML=`<div class="rail"><div class="identity"><img src="./gold-floral.png" alt=""><div>Thai Massage<small>Chennai</small></div></div>
 <div class="rail-links" aria-label="Administration" role="navigation">${Object.entries(tabs).map(([k,v])=>`<a href="#${k}" data-nav="${k}">${glyph(k)}${v}</a>`).join('')}</div>
 <a class="visit-site" href="./">View website　↗</a><div class="exit-owner"><button type="button" data-signout>Sign out</button></div></div>
 <div class="workspace"><div class="admin-top"><span>ADMINISTRATION</span><a href="./">View website ↗</a><span class="local">Live</span></div>
 <div class="titlebar"><h1 id="page-title"></h1><span>${new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'})} · Chennai</span></div>
 <div id="notice" role="status" hidden></div>
 <div data-panel="bookings">
 <div class="metrics">${statuses.map(s=>`<button data-filter="${s}" class="${s}"><span>${glyph(s)}${s}</span><strong>${db.requests.filter(r=>r.status===s).length}</strong></button>`).join('')}</div>
 <div class="admin-box"><div class="split"><h3>Requests <span id="total"></span></h3><button id="reset-list">Clear filters</button></div>
 <div class="filters"><label>${glyph('search')}<input type="search" id="lookup" placeholder="Search name, phone or treatment" aria-label="Search requests" value="${esc(search)}"></label>
 <select id="status-filter" aria-label="Filter status"><option value="">All statuses</option>${statuses.map(s=>`<option ${filter===s?'selected':''}>${s}</option>`).join('')}</select>
 <input type="date" id="day-filter" aria-label="Filter visit date" value="${when}"></div>
 ${db.requests.map((r,i)=>`<div data-record="${i}"><div><strong>${esc(r.customer)}</strong><a href="tel:+91${esc(r.mobile)}">${esc(r.mobile)}</a>${esc(r.area)}</div><div><strong>${esc(r.service)}</strong>${esc(r.date)} · ${esc(r.time)} IST${r.preference&&r.preference!=='No preference'?'<br>Therapist · '+esc(r.preference):''}</div>
 <div><select class="${r.status}" aria-label="Status for ${esc(r.customer)}" data-status="${i}">${statuses.map(v=>`<option ${v===r.status?'selected':''}>${v}</option>`).join('')}</select><button data-delete="${i}">Delete request</button></div></div>`).join('')}
 <div id="empty"><div>${glyph('bookings')}</div><h3>${db.requests.length?'No matching requests':'No requests yet'}</h3><p>${db.requests.length?'Try another date, status or search term.':'Booking requests from the website will appear here.'}</p>${db.requests.length?'':'<a href="./booking.html">Open booking form ↗</a>'}</div></div>
 <p class="fine">Updating a status does not notify the customer.</p></div>
 <div data-panel="settings"><div class="admin-box"><h3>Contact details</h3><p>Used for phone links and email drafts across the website.</p>
<form id="settings">${field('Indian phone','phone',db.phone,'required pattern="[0-9]{10}"')}${field('Email','email',db.email,'type=email required')}<button class="pill">Save contact</button></form>
 </div></div><div data-panel="services"><div class="split"><p>${db.services.length} treatments · First three appear on the homepage</p><button class="pill" data-add="index">+ Add service</button></div>${[...db.services,{}].map((s,i)=>`<details name="service"><summary><img src="${esc(photo(s))}" alt=""><span>${s.title?esc(s.title)+'<sub>'+money(s)+'</sub>':'+ Add service'}</span>${glyph('edit')}</summary><form data-index="${i}">
 ${field('Service name','title',s.title,'required maxlength=60 pattern=".*\\S.*"')}
 <label>Description<textarea name="description" rows="3" maxlength="350" required>${esc(s.description||'')}</textarea></label>
 <div class="grid">${field('Minutes','minutes',s.minutes,'required type=number min=15 max=660')}${field('Price (₹)','price',s.price,'required type=number min=1')}</div>
 <div class="photo-editor"><img src="${esc(photo(s))}" alt="Service preview"><div>
 <label>Library photo<select name="image">${Object.entries(library).map(([v,t])=>`<option value="${v}" ${v===s.image?'selected':''}>${t}</option>`).join('')}</select></label>
 <label>Upload or replace photo<input type="file" accept="image/jpeg,image/png,image/webp"></label>
 <button type="button" data-clear>Remove photo and use default</button><output aria-live="polite"></output></div></div>
 <div class="row"><button class="pill">Save service</button>${s.title&&db.services.length>1?`<button type="button" data-remove="${i}">Remove</button>`:''}</div></form></details>`).join('')}
 </div><div data-panel="profile"><div class="split"><p>These entries appear on <a class="more" href="./about.html">About ↗</a>.</p><button class="pill" data-add="entry">+ Add entry</button></div>
 ${[...db.milestones,{}].map((m,i)=>`<details name="milestone"><summary>${glyph('profile')}<span>${m.title?esc(m.title)+'<sub>'+esc(m.kind)+'</sub>':'+ Add experience or achievement'}</span>${glyph('edit')}</summary><form data-entry="${i}">
 <label>Category<select name="kind"><option>Experience</option><option ${m.kind==='Achievement'?'selected':''}>Achievement</option></select></label>
 ${field('Title','title',m.title,'required maxlength=100')}<label>Description<textarea name="description" rows="3" required maxlength="500">${esc(m.description||'')}</textarea></label>
 <div class="row"><button class="pill">Save entry</button>${m.title?`<button type="button" data-drop="${i}">Remove entry</button>`:''}</div></form></details>`).join('')}</div>
 <div class="localnote">Owner session · Changes go live on the website.</div></div>`
 showTab()
 filterRows()
 $('#lookup').oninput=e=>{search=e.target.value;filterRows()}
 $('#day-filter').oninput=e=>{when=e.target.value;filterRows()}
 $('#status-filter').oninput=e=>{filter=e.target.value;filterRows()}
 $('#reset-list').onclick=()=>{filter=search=when='';manage()}
}
let noticeTimer
function report(message){
 const notice=$('#notice')
 notice.textContent=message
 notice.hidden=false
 clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>notice.hidden=true,4500)
}
async function commit(change){
 const previous=structuredClone(db)
 try{change();await save()}
 catch{
 Object.assign(db,previous)
 report('Changes were not saved. Check your connection and sign in again.')
 return false
 }
 manage()
 report('Saved.')
 return true
}
async function booking(index,status){
 const row=db.requests[index]
 const table=supabase.from('bookings')
 const {data,error}=await (status?table.update({status}):table.delete()).eq('id',row.id).select('id')
 if(error||!data.length){report('The booking was not changed. Check your connection and sign in again.');return false}
 if(status)row.status=status
 else db.requests.splice(index,1)
 manage()
 report('Saved.')
 return true
}
admin.onsubmit=e=>{
 e.preventDefault()
 const f=e.target,data=Object.fromEntries(new FormData(f))
 if(f.id==='settings'){commit(()=>Object.assign(db,data));return}
 data.title=data.title.trim()
 data.description=data.description.trim()
 if(!data.title||!data.description){report('Enter a title and description.');return}
 if(f.hasAttribute('data-entry')){commit(()=>db.milestones[f.dataset.entry]=data);return}
 if(f.busy){report('Wait for the photo preview before saving.');return}
 const current=db.services[f.dataset.index]
 data.id=current?.id||crypto.randomUUID()
 data.upload=f.uploadDraft??current?.upload??''
 commit(()=>db.services[f.dataset.index]=data)
}
function setPreview(form,upload){
 form.uploadDraft=upload
 form.querySelector('img').src=photo({upload,image:form.elements.image.value})
 form.querySelector('[type=file]').value=''
 form.querySelector('output').textContent=upload?'Photo ready. Save service to apply.':'Save service to apply the selected photo.'
}
admin.onchange=async e=>{
 const el=e.target,f=el.form
 if(el.hasAttribute('data-status')){
 if(!await booking(el.dataset.status,el.value))el.value=db.requests[el.dataset.status].status
 }else if(el.name==='image')setPreview(f,'')
 else if(el.type==='file'&&el.files.length){
 const file=el.files[0],status=f.querySelector('output')
 f.busy=true
 status.textContent='Preparing preview…'
 const controls=f.querySelectorAll('button,select,input[type=file]')
 controls.forEach(x=>x.disabled=true)
 try{
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12582912)throw Error()
 const image=await createImageBitmap(file)
 const scale=Math.min(1,1280/Math.max(image.width,image.height))
 const canvas=document.createElement('canvas')
 canvas.width=Math.max(1,Math.round(image.width*scale))
 canvas.height=Math.max(1,Math.round(image.height*scale))
 canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
 image.close()
 const upload=canvas.toDataURL('image/webp',.82)
 if(!upload.startsWith('data:image/'))throw Error()
 setPreview(f,upload)
 }catch{
 el.value=''
 status.textContent='Choose a readable JPEG, PNG or WebP photo up to 12 MB. The previous photo is unchanged.'
 }finally{f.busy=false;controls.forEach(x=>x.disabled=false)}
 }
}
admin.onclick=async e=>{
 const el=e.target
 if(el.matches('[data-signout]')){await supabase.auth.signOut();location.reload();return}
 const metric=el.closest('[data-filter]')
 if(metric){filter=filter===metric.dataset.filter?'':metric.dataset.filter;$('#status-filter').value=filter;filterRows();return}
 if(el.dataset.add){
 const form=[...admin.querySelectorAll('form[data-'+el.dataset.add+']')].at(-1)
 form.parentElement.open=true
 form.elements.namedItem('title').focus()
 return
 }
 if(el.matches('[data-clear]')){
 el.form.elements.image.value='hero'
 setPreview(el.form,'')
 return
 }
 if(el.dataset.delete!=null&&confirm('Delete this booking permanently?'))booking(Number(el.dataset.delete))
 for(const [attr,list] of [['remove',db.services],['drop',db.milestones]]){
 if(el.dataset[attr]!=null&&confirm('Remove this entry permanently?'))commit(()=>list.splice(el.dataset[attr],1))
 }
}
manage()

}