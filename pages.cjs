const fs=require('node:fs')
const template=fs.readFileSync('layout.html','utf8').replaceAll('#home','/').replaceAll('#services','/treatments.html').replaceAll('#about','/about.html').replaceAll('#how','/visit.html').replaceAll('#contact','/contact.html').replaceAll(/<button class="pill" data-book>(.*?)<\/button>/g,'<a class="pill" href="/booking.html">$1</a>').replace('>Services<','>Treatments<').replace('Explore services　↓','Explore treatments　↗')
const part=(a,b)=>template.slice(template.indexOf(a),template.indexOf(b,template.indexOf(a)))
const nav=part('<nav>','</nav>')+'</nav>'
const brand=part('<a class="brand"','</a>')+'</a>'
const marked=()=>brand
const splash='<div id="splash" hidden>'+marked('introLeaf').replace('<a class="brand" href="/">','<div class="brand">').replace('</a>','</div>')+'<div class="load"></div><button>Skip intro ↗</button></div><script>try{if(!sessionStorage.intro&&!matchMedia("(prefers-reduced-motion: reduce)").matches){sessionStorage.intro=1;document.getElementById("splash").hidden=false}}catch{}</script>'
const foot=part('<footer','</main>').replace('<small>',brand+'<small>').replace('<hr>','<div class="directory">'+part('<div id="links">','</div>').split('id="links">')[1]+'</div><hr>')
const how=part('<section id="how"','<footer')
const about=part('<section id="about"','<section id="how"')
const photos=['hero','head','thai','reflex','foot','relax','shoulders']
const images=photos.map((n,i)=>`<img data-photo="${n}" class="scene ${i?'':'active'}" src="/${n}.jpg" alt="" fetchpriority="${i<2?'high':'auto'}">`).join('')
const hero=part('<header>','<section').replace('<header>','<header>'+images).replace('max="3"',`max="${photos.length}"`).replace('03</div>',String(photos.length).padStart(2,'0')+'</div>')
const icon=d=>`<svg width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.3" viewBox="0 0 40 40"><path d="${d}"/></svg>`
const strip=`<aside id="collection">
<a href="/visit.html">${icon('M3 19 20 4 37 19 M8 15V35H32V15 M16 35V23H24V35')}<span>Home visits<sub>Across Chennai</sub></span></a>
<a href="/about.html">${icon('M20 28a12 12 0 1 1 .01 0 M14 26 11 37 20 33 29 37 26 26 M14 16 18 20 26 12')}<span>Certified therapist<sub>Thai Sports Massage</sub></span></a>
<a href="/contact.html">${icon('M20 36a16 16 0 1 1 .01 0 M20 9V20L28 25')}<span>Open daily<sub>9 am to 8 pm</sub></span></a></aside>`
const book='<a class="pill" href="/booking.html">Book a session <i>↗</i></a>'
const background=`<section id="milestones"><small>Professional background</small><h2>Experience & <em>achievements</em></h2><div class="steps" id="timeline"></div></section>`
const relative=html=>html.replace(/(href|src)="\/(?!\/)/g,'$1="./')
const pages={
 index:hero+strip+part('<section id="services"','<section id="about"').replace('Our services','The treatment collection').replace('</section>','<a class="more all" href="/treatments.html">View all treatments ↗</a></section>')+about.replace(/<p>With 15 years.*?<\/p><p>Certified.*?<\/p>/,'<p>Dinesh is certified in Thai Sports Massage by the BMC School of Holistic Wellness and Research in Chennai.</p><p>You can request a male or female therapist when booking, subject to availability.</p>').replace('event.jpg','profile.jpg').replace(' receiving his certificate','').replace('<img','<img class="portrait"').replace('/cert.jpg" target="_blank">View certificate','/about.html">Profile & certificate')+how,
 treatments:'<section class="collection"><small>The treatment collection</small><h1>Choose your <em>therapy</em></h1><p>From gentle oil massage to assisted stretching, compare each session by technique, time and price.</p><div id="cards"></div></section>',
 treatment:'<section id="detail"></section>'+how,
 about:about.replace(/<a class="more".*?<\/a>/,'').replace('<h2>','<h1>').replace('</h2>','</h1>').replace('event.jpg','profile.jpg').replace(' receiving his certificate','').replace('<img','<img class="portrait"')+`${background}<section class="duo"><div><small>Training & credentials</small><h2>Thai Sports <em>Massage</em></h2><p>Dinesh received his certificate from the BMC School of Holistic Wellness and Research in Chennai. You can request a male or female therapist when booking, subject to availability.</p>${book}</div><img src="/event.jpg" alt="Dinesh receiving his certificate"></section><section class="certificate"><small>Credentials</small><h2>Thai Sports Massage <em>certificate</em></h2><img src="/cert.jpg" alt="BMC School of Holistic Wellness and Research certificate in Thai Sports Massage awarded to S. Dinesh Prabu"></section>`,
 visit:`<section class="duo"><div><small>Before your appointment</small><h1>Massage <em>at home</em></h1><p>Set aside a quiet room with space for a massage table and room to move around it. For Thai massage, wear loose clothing that lets you stretch comfortably.</p>${book}</div><img src="/thai.jpg" alt="Assisted stretch during Thai massage"></section>`+how,
 booking:`<section class="reserve"><div class="reservation"><div class="preview"><div><small>Chennai · Home visits</small><h1>Book a <em>session</em></h1><p>Daily from 9 am to 8 pm IST</p></div><img id="visit-photo" alt=""><div class="selection" aria-live="polite"><h3 id="chosen"></h3><span id="rate"></span></div></div><div id="content"></div></div><div id="assistance">Need help choosing? </div></section>`,
 contact:`<section class="duo"><div><small>Thai Massage Chennai</small><h1>Get in <em>touch</em></h1><p>Call or email to check availability in your locality, discuss pressure preferences or change a visit.</p><div id="direct"></div><h3>Visiting hours</h3>Monday – Sunday · 9 am to 8 pm IST<p>We travel to your home in Chennai.</p>${book}</div><img src="/fem.jpg" alt="Aromatic oil massage"></section>`,

}
pages.admin='<section id="admin"></section>'
for(const [name,body] of Object.entries(pages)){
 const home=name==='index'
 const title=home?'At-home massage':name==='visit'?'How it works':name[0].toUpperCase()+name.slice(1)
 fs.writeFileSync('site/'+name+'.html',relative(part('<!doctype','<body>').replace(/<title>.*?<\/title>/,'<title>'+title+' | Thai Massage Chennai</title>')+`<body class="${name}">${home?splash:""}<main>${home||name==='admin'?'':'<div class="mast">'+nav+'</div>'}${body}${name==='admin'?'':foot}</main><script type="module" src="./app.js"></script></body></html>`))
}
