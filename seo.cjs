const origin = 'https://thaimassagechennai.in'
const brand = 'Thai Massage Chennai'
const pages = {
  index: ['Thai Massage at Home in Chennai | S. Dinesh Prabu', 'Book an at-home massage in Chennai with S. Dinesh Prabu. Choose Thai, deep tissue or Swedish massage. Home visits are available daily from 9 am to 8 pm.', 'hero'],
  treatments: ['Massage Treatments, Prices & Durations | Thai Massage Chennai', 'Compare massage techniques, prices and session lengths for home visits in Chennai. Explore Thai massage, deep tissue work, Swedish massage and more.', 'thai'],
  about: ['Meet S. Dinesh Prabu | Thai Massage Chennai', 'Meet S. Dinesh Prabu, your home massage therapist in Chennai. Read about his experience and see his certificate in Thai Sports Massage.', 'profile'],
  visit: ['How a Home Massage Visit Works | Thai Massage Chennai', 'Learn what to wear, how much space to set aside and what your therapist brings for a massage at home in Chennai, from linens to massage oils.', 'thai'],
  booking: ['Book a Massage at Home | Thai Massage Chennai', 'Request a home massage in Chennai. Choose your treatment, preferred date and start time, then confirm availability and your address with the therapist.', 'relax'],
  contact: ['Contact & Visiting Hours | Thai Massage Chennai', 'Call or email Thai Massage Chennai to check home visits in your area or change an appointment. Visiting hours are 9 am to 8 pm daily, including Sundays.', 'fem']
}
const absolute = name => origin + '/' + (name === 'index' ? '' : name)
const escape = s => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

function head(name) {
  if (name === 'admin') return '<title>Admin | Thai Massage Chennai</title>\n<meta name="robots" content="noindex,nofollow">'
  // Treatment IDs come from the live catalogue. app.js sets each detail URL after lookup.
  const detail = name === 'treatment'
  const [title, description, image] = detail
    ? ['Treatment Details | Thai Massage Chennai', 'See the technique, duration and price of your selected home massage in Chennai.', 'thai']
    : pages[name]
  const url = absolute(name)
  const graph = {
    '@context':'https://schema.org', '@graph':[
      {'@type':'WebSite', '@id':origin+'/#website', name:brand, url:origin+'/', inLanguage:'en-IN'},
      {'@type':'Service', '@id':origin+'/#service', name:brand, serviceType:'At-home massage',
        provider:{'@type':'Person', name:'S. Dinesh Prabu', url:absolute('about')},
        areaServed:{'@type':'City',name:'Chennai'}, url:origin+'/', image:origin+'/hero.jpg'},
      {'@type':name==='about'?'AboutPage':name==='contact'?'ContactPage':'WebPage',
        url, name:title, description, inLanguage:'en-IN', isPartOf:{'@id':origin+'/#website'}, about:{'@id':origin+'/#service'}}
    ]
  }
  return [
    '<title>'+escape(title)+'</title>',
    '<meta name="description" content="'+escape(description)+'">',
    '<meta name="robots" content="index,follow,max-image-preview:large">',
    detail ? '' : '<link rel="canonical" href="'+url+'">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="'+brand+'">',
    '<meta property="og:locale" content="en_IN">',
    '<meta property="og:title" content="'+escape(title)+'">',
    '<meta property="og:description" content="'+escape(description)+'">',
    '<meta property="og:image" content="'+origin+'/'+image+'.jpg">',
    detail ? '' : '<meta property="og:url" content="'+url+'">',
    '<meta name="twitter:card" content="summary_large_image">',
    detail ? '' : '<script type="application/ld+json">'+JSON.stringify(graph)+'</script>'
  ].filter(Boolean).join('\n')+'\n'
}
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...Object.keys(pages).map(name => '  <url><loc>'+absolute(name)+'</loc></url>'),
  '</urlset>', ''
].join('\n')
const robots = 'User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml\n'
module.exports = {head, sitemap, robots}
