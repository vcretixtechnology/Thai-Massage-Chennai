import {dateMarkup,installCalendar} from './calendar.js'
import {supabase} from './supabase.js'
import {siWhatsapp} from 'simple-icons'
const $=s=>document.querySelector(s)
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const db={
 phone:'7200968648',email:'dineshprabu1010@gmail.com',requests:[],
 services:[
 ['Thai Massage',60,800,'thai','Rhythmic pressure and gentle assisted stretches ease stiffness. Wear loose, comfortable clothing for this oil-free session.'],
 ['Deep Tissue Massage',60,800,'foot','Slow, firm strokes target deeper muscle layers, focusing on knots and tension in your back, neck and shoulders.'],
 ['Swedish Massage',60,1200,'fem','Long, flowing strokes with aromatic oils and gentle pressure help you unwind.'],
 ['Foot & Head Massage',45,600,'head','A shorter session combining focused foot work with a gentle scalp massage.'],
 ['Full Body Relaxation',90,1500,'swed','A longer, unhurried massage with smooth strokes from shoulders to feet.']
 ].map(([title,minutes,price,image,description])=>({title,minutes,price,image,description}))}
const money=s=>'₹'+Number(s.price).toLocaleString('en-IN')+' · '+s.minutes+' min'
const contact=(msg='')=>`<a href="tel:+91${db.phone}">+91 ${db.phone}</a>　<a style="overflow-wrap:anywhere" href="mailto:${esc(db.email)}?subject=Massage%20enquiry&body=${encodeURIComponent(msg)}">${esc(db.email)}</a>`
const cards=$('#cards'),admin=$('#admin')
const whatsapp=(msg='Hi, I would like to book a massage.')=>`https://wa.me/91${db.phone}?text=${encodeURIComponent(msg)}`
const whatsappIcon=`<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><path d="${siWhatsapp.path}"/></svg>`
if(!admin)document.body.insertAdjacentHTML('beforeend',`<a class="whatsapp" href="${esc(whatsapp())}" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">${whatsappIcon}</a>`)
const library={hero:'Default massage photo',thai:'Stretch',foot:'Back',fem:'Oil',head:'Head',swed:'Shoulder',deep:'Hip',male:'Upper back',reflex:'Foot massage',relax:'Relaxation',shoulders:'Back and shoulders'}
const photo=s=>s?.upload||'./'+(Object.hasOwn(library,s?.image)?s.image:'hero')+'.jpg'
db.milestones=[
 {kind:'Experience',title:'15 years in fitness',description:'Dinesh’s gym serves 1,500 members.'},
 {kind:'Achievement',title:'Mr. Tamil Nadu',description:'Bodybuilding title in Tamil Nadu.'},
 {kind:'Experience',title:'Three years in massage therapy',description:'Personalised massage and hospitality.'}
]
// Saved content from Supabase replaces the built-in defaults above.
try{
 const {data}=await supabase.from('site_content').select('key,value').abortSignal(AbortSignal.timeout(4000))
 for(const row of data||[]){
 if(row.key==='contact')Object.assign(db,{phone:row.value.phone,email:row.value.email?.trim().toLowerCase()==="furylifestyle13@gmail.com"?db.email:row.value.email||db.email})
 else db[row.key]=row.value
 }
}catch{}
const save=async()=>{
 const {error}=await supabase.from('site_content').upsert([
 {key:'contact',value:{phone:db.phone,email:db.email}},
 {key:'services',value:db.services},
 {key:'milestones',value:db.milestones}])
 if(error)throw error
}
if($('#milestones')){
 $('#milestones').hidden=!db.milestones.length
 $('#timeline').innerHTML=db.milestones.map(item=>`<div><small>${esc(item.kind)}</small><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p></div>`).join('')
}

const params=new URLSearchParams(location.search)
const slug=s=>s.title.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-')
db.services.forEach((s,i)=>s.id??=slug(s)||String(i))
const selected=db.services.find(s=>s.id===params.get('service'))
const url=(page,s)=>'./'+page+'.html?service='+encodeURIComponent(s.id)

if($('#phone'))$('#phone').innerHTML=contact()
if($('#direct'))$('#direct').innerHTML=contact()
if(cards)cards.innerHTML=(document.body.classList.contains("index")?db.services.slice(0,3):db.services).map((s,i)=>`<article><a class="art" href="${url('treatment',s)}"><img alt="" src="${esc(photo(s))}"><h3>${esc(s.title)}</h3></a><div><p>${esc(s.description)}</p></div><div class="split"><span class="amount"><strong>₹${Number(s.price).toLocaleString('en-IN')}</strong> ${esc(s.minutes)} min</span><a class="more" href="${url('treatment',s)}">Details ↗</a></div></article>`).join('')
const notes={
 'thai-massage':['Medium','Assisted stretching','Wear loose clothing. Your therapist will guide you through stretches on a mat or table without oil.'],
 'deep-tissue-massage':['Firm','Focused muscle work','Point out areas of tension before the session. Ask your therapist to adjust the pressure as you go.'],
 'swedish-massage':['Light to medium','Flowing oil strokes','Tell your therapist about any oil or fragrance preferences before your session.'],
 'foot-head-massage':['To preference','Feet and scalp','Let your therapist know whether you would like more time spent on your feet or your scalp.'],
 'full-body-relaxation':['To preference','Full body','Set aside uninterrupted time and let your therapist know which areas you would like to focus on.']
}
if($('#detail')){
 const s=selected
 if(!s)$('meta[name="robots"]').content='noindex,follow'
 if(!s)$('#detail').innerHTML='<h1>Treatment unavailable</h1><a href="./treatments.html">See all treatments →</a>'
 else{
 document.title=s.title+' | Thai Massage Chennai'
 const canonical=document.createElement('link')
 canonical.rel='canonical'
 canonical.href='https://thaimassagechennai.in/treatment?service='+encodeURIComponent(s.id)
 const ogURL=document.createElement('meta')
 ogURL.setAttribute('property','og:url')
 ogURL.content=canonical.href
 document.head.append(canonical,ogURL)
 $('meta[property="og:title"]').content=document.title
 if(s.description) {
   $('meta[name="description"]').content=s.description
   $('meta[property="og:description"]').content=s.description
 }
 if(!s.upload)$('meta[property="og:image"]').content=new URL(photo(s),canonical.href).href
 const [pressure,style,tip]=notes[s.id]||['To preference','Home visit','Discuss your preferences when confirming your time.']
 $('#detail').innerHTML=`<a class="more" href="./treatments.html">← All treatments</a><div class="duo"><img src="${esc(photo(s))}" alt=""><div><small>Home visit · Chennai</small><h1>${esc(s.title)}</h1><div class="price"><strong>₹${Number(s.price).toLocaleString('en-IN')}</strong><span>per session · ${esc(s.minutes)} minutes</span></div><p>${esc(s.description)}</p><dl><dt>Pressure</dt><dd>${pressure}</dd><dt>Technique</dt><dd>${style}</dd></dl><p>${tip}</p><a class="pill" href="${url('booking',s)}">Book this treatment <i>↗</i></a></div></div>`
 }
}
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const splash=$('#splash')
if(splash&&!splash.hidden){
 const dismiss=()=>{
 if(!splash.isConnected)return
 splash.remove()

 }
 splash.onclick=dismiss
 document.addEventListener('keydown',dismiss,{once:true})
 setTimeout(dismiss,Math.max(0,1800-performance.now()))
}
const scenes=[...document.querySelectorAll('header .scene')]
if(scenes.length){
 const period=2500
 let index=0,timer
 const ready=img=>img.complete&&img.naturalWidth>0
 function advance(){
 for(let step=1;step<scenes.length;step++){
 const candidate=(index+step)%scenes.length
 if(!ready(scenes[candidate]))continue
 scenes[index].classList.remove('active')
 index=candidate
 scenes[index].classList.add('active')
 $('#count').textContent=String(index+1).padStart(2,'0')
 $('progress').value=index+1
 break
 }
 }
 for(const scene of scenes){
 scene.decode().catch(()=>{})
 scene.addEventListener('load',()=>{if(!ready(scenes[index]))advance()})
 }
 function resume(){
 clearInterval(timer)
 if(!ready(scenes[index]))advance()
 timer=setInterval(advance,period)
 }
 resume()
 document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='visible'){advance();resume()}
 })
}

if($('#menu'))$('#menu').onclick=()=>$('#links').classList.toggle('open')
if($('#links'))$('#links').onclick=()=>$('#links').classList.remove('open')
const ist=()=>new Date(Date.now()+19800000).toISOString().slice(0,16)
function field(label,name,value='',attrs='required'){
 return `<label>${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`
}
function booking(i){
 $('#assistance').insertAdjacentHTML('beforeend',contact())
 const control=(name,label,html)=>`<div class="entry"><label for="visit-${name}">${label}</label>${html.replace(' FIELD',` name="${name}" id="visit-${name}" required aria-describedby="error-${name}"`)}<span class="error" id="error-${name}" aria-live="polite"></span></div>`
 $('#content').innerHTML=`<form novalidate>
 <fieldset><legend><b>01</b> Your session</legend>
 <div class="fields">
 ${control('service','Treatment',`<select FIELD><option value="">Choose a treatment</option>${db.services.map((s,j)=>`<option value="${j}" ${j===i?'selected':''}>${esc(s.title)}</option>`).join('')}</select>`)}
 ${dateMarkup}
 ${control('time','Start time (IST)','<select FIELD></select>')}
 </div></fieldset>
 <fieldset><legend><b>02</b> Your details</legend>
 <div class="fields">
 ${control('customer','Full name','<input FIELD maxlength="70" autocomplete="name" placeholder="Your name">')}
 ${control('mobile','Indian mobile number','<input FIELD type="tel" autocomplete="tel" maxlength="22" placeholder="+91 98765 43210">')}
 ${control('area','Locality in Chennai','<input FIELD maxlength="80" autocomplete="address-level3" placeholder="e.g. Adyar or Anna Nagar">')}
 </div></fieldset>
 <div class="trap" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
 <div id="warning" role="alert"></div>
 <button class="pill">Send request <i>→</i></button>
 <div class="privacy">Your details are sent securely to Thai Massage Chennai so we can confirm your visit.</div></form>`
 const f=$('#content form')
 const opened=Date.now()
 const fields=[...f.querySelectorAll('input:not([name=website]),select')]
 const service=()=>db.services.find((_,idx)=>String(idx)===f.service.value)
 const touched=new Set()
 function times(day=f.date.value){
 const now=ist(),s=service()
 const available=[]
 if(!s||!day||day<now.slice(0,10))return available
 for(let t=540;t<=1200-s.minutes;t+=15){
 const time=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
 if(day+'T'+time>now)available.push(time)
 }
 return available
 }
 const syncDate=installCalendar(f,()=>ist().slice(0,10),day=>!service()||times(day).length>0)
 function refresh(){
 syncDate()
 const s=service(),previous=f.time.value
 const list=times()
 $('#visit-photo').src=photo(s)
 $('#chosen').textContent=s?.title||'Choose a treatment'
 $('#rate').textContent=s?money(s):''
 const prompt=!s?'Choose treatment first':!f.date.value?'Choose date first':list.length?'Choose a time':'No times available'
 f.time.innerHTML=`<option value="">${prompt}</option>`+list.map(t=>`<option value="${t}">${Number(t.slice(0,2))%12||12}:${t.slice(3)} ${t<'12:00'?'am':'pm'}</option>`).join('')
 if(list.includes(previous))f.time.value=previous
 }
 function problem(el){
 const value=el.value.trim()
 switch(el.name){
 case 'service':if(!service())return 'Choose a treatment.'
 break

 case 'date':
 if(!value||!/^[0-9]{4}-/.test(value))return 'Choose a preferred date from the nearby days or calendar.'
 if(value<ist().slice(0,10))return 'Choose today or a later date in Chennai.'
 if(service()&&!times().length)return 'No start times remain. Choose a later date.'
 break
 case 'time':
 if(!value)return 'Choose a start time after selecting a date.'
 if(!times().includes(value))return 'Choose a future time that finishes by 8 pm IST.'
 break
 case 'customer':
 if(!value)return 'Enter your name.'
 if(!/\p{L}/u.test(value)||!/^[\p{L}\p{M}\s.’\x27\-\u200c\u200d]+$/u.test(value))return 'Use letters, spaces, apostrophes, dots or hyphens.'
 break
 case 'mobile':
 if(!/^(?:\+?91|0)?[6-9][0-9]{9}$/.test(value.replace(/[\s-]/g,'')))return 'Enter 10 digits starting with 6–9, optionally prefixed by +91.'
 break
 case 'area':if(!/\p{L}/u.test(value))return 'Enter your neighbourhood in Chennai.'
 }
 return ''
 }
 function validate(el){
 const error=problem(el)
 if(el===f.date)$('#calendar-open').setAttribute('aria-invalid',String(Boolean(error)))
 el.setAttribute('aria-invalid',String(Boolean(error)))
 $('#error-'+el.name).textContent=error
 return !error
 }
 refresh()
 const clock=setInterval(()=>{
 if(!f.isConnected){clearInterval(clock);return}
 refresh()
 },60000)
 for(const el of fields){
 el.onblur=()=>{touched.add(el);validate(el)}
 el.oninput=()=>{
 if(el===f.date||el===f.service){
 if(el===f.date)touched.add(el)
 refresh()
 for(const input of [f.date,f.time])if(touched.has(input))validate(input)
 }
 if(touched.has(el))validate(el)
 $('#warning').textContent=''
 }
 }
 f.onsubmit=async e=>{
 e.preventDefault()
 const invalid=fields.filter(el=>{touched.add(el);return !validate(el)})
 if(invalid.length){
 $('#warning').textContent='Please correct the highlighted fields before continuing.'
 refresh()
 if(invalid[0]===f.date)$('#calendar-open').focus()
 else invalid[0].focus()
 return
 }
 const {website,...r}=Object.fromEntries(new FormData(f))
 // Basic bot check: a filled hidden field, or a form completed implausibly fast.
 if(website||Date.now()-opened<3000){
 $('#warning').textContent='Your request could not be sent. Please try again, or contact us directly.'
 return
 }
 r.customer=r.customer.trim()
 r.area=r.area.trim()
 r.mobile=r.mobile.replace(/\D/g,'').slice(-10)
 const s=service()
 r.service=s.title+' · '+money(s)
 const button=f.querySelector('button.pill')
 button.disabled=true
 const {error}=await supabase.from('bookings').insert(r)
 if(error){
 button.disabled=false
 $('#warning').textContent=error.message.includes('duplicate_booking')?'We already have your request for this date and time.':error.message.includes('too_many_requests')?'Too many requests right now. Please call or email us instead.':'Your request could not be sent. Please try again, or contact us directly.'
 return
 }
 const msg=`Please confirm my home visit for ${r.service} on ${r.date} at ${r.time} IST in ${r.area}, Chennai. ${r.customer}, ${r.mobile}`
 $('#content').innerHTML=`<small>Request sent</small><h2 tabindex="-1">Request received</h2><p>${esc(msg)}</p><p>Your appointment is unconfirmed until we contact you. You can also email or call us.</p><a class="pill" href="mailto:${esc(db.email)}?subject=Home%20visit%20request&body=${encodeURIComponent(msg)}">Email us <i>↗</i></a> <a class="pill" href="${esc(whatsapp(msg))}" target="_blank" rel="noopener">WhatsApp us <i>↗</i></a><p>${contact(msg)}</p>`
 $("#content h2").focus()
 }
}
if($('#content')) booking(params.has('service')?db.services.indexOf(selected):0)
if(admin){
 import('./owner-ui.js').then(({mount})=>mount({admin,db,save,photo,library,esc,money,field,$})).catch(()=>{admin.textContent='Please reload to sign in again.'})
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
const cleanPath=p=>p.replace(/\.html$/,'').replace(/\/index$/,'/')
const page=cleanPath(location.pathname).replace(/\/treatment$/,'/treatments')
const current=[...document.querySelectorAll('#links a')].find(a=>cleanPath(a.pathname)===page)
if(current)current.setAttribute('aria-current','page')
const root=document.documentElement
const scrollMotion=()=>!motion.matches||params.get('motion')==='preview'
const revealItems=[...document.querySelectorAll([
 'aside a','section>small','section>h1','section>h2','section>p','#services>.split',
 'article','#about>img','#about>div>*','.steps>div','.duo>img','.duo>div>*',
 '.certificate>img','section>.more','.preview>div','#assistance','footer>small',
 'footer>h2','footer>p','footer>.row','footer>.brand','footer>.directory'
].join(','))].filter(el=>!admin&&!el.closest('#content')&&!el.closest('.steps>div > *'))
let frame
function position(el){
 let y=0
 for(let node=el;node;node=node.offsetParent)y+=node.offsetTop
 return y
}
function paintScroll(){
 frame=0
 const height=innerHeight
 const edge=Math.min(70,height*.09)
 const end=document.documentElement.scrollHeight-height
 const positions=revealItems.map(el=>position(el)-scrollY)
 revealItems.forEach((el,i)=>{
 const y=positions[i]
 const room=Math.min(scrollY<=1?height:y+el.offsetHeight,scrollY>=end-1?height:height-y)
 // Wait until the item enters the reading area. Use a separate exit
 // threshold so a small scroll reversal cannot restart its entrance.
 const arrived=el.classList.contains('arrived')
 const threshold=arrived?Math.min(42,height*.05):Math.min(edge,el.offsetHeight*.45+68)
 const next=room>=threshold
 const state=next?'center':y<0?'above':'below'
 if(el.dataset.edge===state)return
 el.dataset.edge=state
 el.style.setProperty('--edge',next?'0':'1')
 el.style.setProperty('--shift',next?'0px':y<0?'-38px':'44px')
 el.classList.toggle('arrived',next)
 })
}
function queueScroll(){
 if(scrollMotion()&&!frame)frame=requestAnimationFrame(paintScroll)
}
function configureMotion(){
 root.classList.toggle('motion-on',scrollMotion())
 revealItems.forEach(el=>{
 el.classList.toggle('rise',scrollMotion())
 el.style.setProperty('--stagger',(40+(innerWidth>=700&&el.matches('article,.steps>div,aside a')?[...el.parentElement.children].indexOf(el)%3*50:0))+'ms')
 })
 if(scrollMotion())paintScroll()
}
if(!admin){
 motion.addEventListener('change',configureMotion)
 window.addEventListener('scroll',queueScroll,{passive:true})
 window.addEventListener('resize',queueScroll)
 window.addEventListener('load',queueScroll)
 new ResizeObserver(queueScroll).observe(document.body)
 configureMotion()
}