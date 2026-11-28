// Static site generator: data/*.json + src/assets -> public/. Run: node build.mjs
import fs from 'node:fs';
import path from 'node:path';

const read = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const site = read('./data/site.json');
const props = read('./data/properties.json');
const pages = read('./data/pages.json');
const posts = read('./data/posts.json');
const img = read('./data/theme-images.json');
const OUT = new URL('./public/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const SRC = new URL('./src/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = s => String(s ?? '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s = plain(s)).length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s;
const title = s => plain(s).toLowerCase().replace(/(^|\s|\/|-)\S/g, m => m.toUpperCase()).replace(/bhk\b/gi, 'BHK').replace(/\bGk\b/g, 'GK').replace(/\bRoi\b/g, 'ROI').replace(/\bDlf\b/g, 'DLF').replace(/\bM3m\b/g, 'M3M');
const exists = p => fs.existsSync(path.join(SRC, p));
// Drop images whose file did not survive the import so no page shows a broken image.
const safeHtml = h => (h || '').replace(/<img[^>]*src="([^"]+)"[^>]*>/g, (m, s) => s.startsWith('/assets/') && !exists(s) ? '' : m)
  .replace(/<a href="(\.\.\/)+property\/([^/]+)\/index\.html"/g, '<a href="/property/$2/"')
  .replace(/<a href="(\.\.\/)+([a-z0-9-]+)\/index\.html"/g, '<a href="/$2/"')
  // Old pages embed cards of listings that are no longer on the site: drop the card, repoint stray links.
  .replace(/<article\b[\s\S]*?<\/article>/g, m => [...m.matchAll(/href="\/property\/([^/"]+)\//g)].some(([, s]) => !props.some(p => p.slug === s)) ? '' : m)
  .replace(/href="\/property\/([^/"]+)\/"/g, (m, s) => props.some(p => p.slug === s) ? m : 'href="/properties/"');

const icon = (n, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></symbol>
<symbol id="i-bed" viewBox="0 0 24 24"><path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/></symbol>
<symbol id="i-bath" viewBox="0 0 24 24"><path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.7 3 4 3.7 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M2 12h20M7 19v2M17 19v2"/></symbol>
<symbol id="i-car" viewBox="0 0 24 24"><path d="M5 17H3v-5l2-5h14l2 5v5h-2M3 12h18M9 17h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></symbol>
<symbol id="i-area" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></symbol>
<symbol id="i-phone" viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/></symbol>
<symbol id="i-mail" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></symbol>
<symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></symbol>
<symbol id="i-left" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></symbol>
<symbol id="i-right" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></symbol>
<symbol id="i-down" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
<symbol id="i-up" viewBox="0 0 24 24"><path d="m18 15-6-6-6 6"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></symbol>
<symbol id="i-quote" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M3 21c3 0 7-1 7-8V5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h3c0 4-2 6-4 6Zm12 0c3 0 7-1 7-8V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h3c0 4-2 6-4 6Z"/></symbol>
<symbol id="i-home" viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></symbol>
<symbol id="i-key" viewBox="0 0 24 24"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M17 6l3 3M14.5 8.5l2 2"/></symbol>
<symbol id="i-award" viewBox="0 0 24 24"><circle cx="12" cy="9" r="6"/><path d="M8.2 13.9 7 22l5-3 5 3-1.2-8.1"/></symbol>
<symbol id="i-handshake" viewBox="0 0 24 24"><path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.9-3.9a3 3 0 0 0-4.2 0l-.9.9a1 1 0 1 1-3-3l2.8-2.8a5 5 0 0 1 6 0l.6.4H21M3 6h4l5.7 5.7M3 15h3l1 1"/><path d="M21 6v9h-2"/></symbol>
<symbol id="i-cal" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></symbol>
<symbol id="i-wa" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 7.5c.3-.6.6-.6 1-.6h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.5.9 1.2 1.7 2 2.2.3.2.6.4.9.5.2.1.4.1.5-.1l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .5-.1 1.1-.5 1.5-.5.5-1.4.9-2.2.8-2.3-.3-4.9-2.2-6.1-4.4-.8-1.4-1.1-2.9-.6-3.9Z" fill="currentColor" stroke="none"/></symbol>
</svg>`;

// ---------- Navigation ----------
const services = [
  ['buy-or-sell-property', 'Buy or Sell Property', img.s1],
  ['rent-or-lease-property', 'Rent or Lease Property', img.s2],
  ['buy-sell-or-rent-lease-commercial-properties', 'Commercial Properties', img.s3],
  ['collaborations-joint-ventures', 'Collaborations & Joint Ventures'],
  ['turn-key-construction-projects-architectural-services', 'Turn-Key Construction & Architecture'],
  ['interior-projects', 'Interior Projects'],
];
const cats = [
  ['residential-properties', 'Residential Properties', p => ['Apartment', 'Builder Floor', 'Bungalow'].includes(p.type), img.c1],
  ['commercial-properties', 'Commercial Properties', p => p.type === 'Commercial', img.c2],
  ['farmhouses-villas', 'Farmhouses & Villas', p => ['Farmhouse', 'Villa'].includes(p.type), img.c3],
  ['roi-properties', 'ROI Properties', p => p.type === 'Commercial' || p.status.includes('For Rent'), img.c4],
].filter(([, , f]) => props.some(f)); // a category with no listings gets no page, menu link or tile
const nav = [
  ['/', 'Home'],
  ['/about/', 'About'],
  ['/properties/', 'Properties', [['/properties/', 'All Properties'], ...cats.map(([s, n]) => [`/${s}/`, n])]],
  ['#', 'Services', services.map(([s, n]) => [`/${s}/`, n])],
  ['/localities/', 'Localities', posts.map(p => [`/${p.slug}/`, clip(p.title.split(/[–:|]/)[0], 40)])],
  ['/contact/', 'Contact'],
];

function header(current) {
  const items = nav.map(([href, label, sub]) => {
    const on = href === current || sub?.some(([h]) => h === current);
    const a = `<a href="${href === '#' ? sub[0][0] : href}"${on ? ' aria-current="page"' : ''}>${label}${sub ? icon('down') : ''}</a>`;
    return `<li>${a}${sub ? `<ul class="sub">${sub.map(([h, n]) => `<li><a href="${h}">${esc(n)}</a></li>`).join('')}</ul>` : ''}</li>`;
  }).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<div class="masthead"><div class="top-bar"><div class="container">
  <div class="tb-left"><a href="mailto:${site.emails[1]}">${icon('mail')} ${site.emails[1]}</a><span class="hide-sm">${icon('pin')} ${esc(site.short_address)}</span></div>
  <a class="tb-phone" href="tel:${site.phones[1].replace(/\s/g, '')}">${icon('phone')} ${site.phones[1]}</a>
</div></div>
<header class="site-header"><div class="container nav-wrap">
  <a class="logo" href="/" aria-label="${site.name} home"><img src="/assets/img/logo-light.png" alt="${site.name} Pvt. Ltd. – Real Estate Solutions since 1977" width="640" height="168"></a>
  <nav aria-label="Main"><ul class="menu" id="menu"><li style="display:none" class="nav-close"><button class="nav-toggle" type="button" aria-label="Close menu" style="display:block">${icon('x')}</button></li>${items}</ul></nav>
  <button class="nav-toggle" type="button" aria-label="Open menu" aria-controls="menu" aria-expanded="false">${icon('menu')}</button>
</div></header></div>`;
}

function footer() {
  return `<footer class="footer"><div class="container grid g4">
  <div><a class="flogo" href="/"><img src="/assets/img/logo-light.png" alt="${site.name}" width="640" height="168" loading="lazy"></a><p>${esc(site.tagline)}</p></div>
  <div><h4>Quick Links</h4><ul>${[['/about/', 'About Us'], ['/properties/', 'All Properties'], ...cats.map(([s, n]) => [`/${s}/`, n]), ['/contact/', 'Contact']].map(([h, n]) => `<li><a href="${h}">${n}</a></li>`).join('')}</ul></div>
  <div><h4>Services</h4><ul>${services.map(([s, n]) => `<li><a href="/${s}/">${n}</a></li>`).join('')}</ul></div>
  <div><h4>Contact</h4>
    <div class="ci">${icon('phone')}<div>${site.phones.map(p => `<a href="tel:${p.replace(/\s/g, '')}">${p}</a>`).join('<br>')}</div></div>
    <div class="ci">${icon('mail')}<div>${site.emails.map(e => `<a href="mailto:${e}">${e}</a>`).join('<br>')}</div></div>
    <div class="ci">${icon('pin')}<div>${esc(site.address)}</div></div>
  </div>
</div><div class="container copy"><span>© ${new Date().getFullYear()} ${site.name}. All rights reserved.</span><span>${esc(site.legal_name)}</span></div></footer>
<a class="wa-float" href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${icon('wa', 'ico')}</a>
<button class="to-top" type="button" aria-label="Back to top">${icon('up')}</button>`;
}

function layout({ path: url, title: t, description, body, image, inner = true, jsonld }) {
  const full = t ? `${plain(t)} | ${site.name}` : `${site.name} | South Delhi's Top Luxury Real Estate Agent`;
  const desc = clip(description || site.description, 160);
  const ogImg = site.url + (image || img.hero1);
  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${site.url}${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${site.url}${url}"><meta property="og:image" content="${ogImg}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#86634a">
<link rel="icon" href="/assets/img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600;700&display=swap">
<link rel="stylesheet" href="/assets/css/style.css?v=${BUILD}">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
</head>
<body class="${inner ? 'inner' : 'home'}">
${SPRITE}
${header(url)}
<main id="main">
${body}
</main>
${footer()}
<script src="/assets/js/main.js?v=${BUILD}" defer></script>
</body>
</html>`;
}

const pageTitle = (h1, crumbs, bg) => `<section class="page-title" style="background-image:url('${bg || img.cta}')"><div class="container">
<h1>${h1}</h1><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a>${crumbs.map(([h, n]) => h ? ` / <a href="${h}">${esc(n)}</a>` : ` / ${esc(n)}`).join('')}</nav></div></section>`;

// ---------- Components ----------
const metaRow = p => [
  p.beds && `<span title="Bedrooms">${icon('bed')}${esc(p.beds)}<span class="visually-hidden"> bedrooms</span></span>`,
  p.baths && `<span title="Bathrooms">${icon('bath')}${esc(p.baths)}<span class="visually-hidden"> bathrooms</span></span>`,
  p.garage && `<span title="Parking">${icon('car')}${esc(p.garage)}<span class="visually-hidden"> parking</span></span>`,
  p.area && `<span title="Area">${icon('area')}${esc(p.area)}</span>`,
].filter(Boolean).join('');

const card = p => `<article class="card reveal" data-loc="${esc(p.city)}" data-status="${esc(p.status.join(','))}" data-type="${esc(p.type)}" data-search="${esc([p.title, p.city, p.address, p.type, ...p.features].join(' ').toLowerCase().replace(/[-&+]/g, ' ').replace(/\s+/g, ' '))}">
  <div class="thumb"><img src="${p.card}" alt="${esc(title(p.title))}" width="640" height="440" loading="lazy">
    <div class="tag">${p.status.map(s => `<span>${s}</span>`).join('')}</div>
    <div class="list-price">${esc(p.price)}</div></div>
  <div class="body"><div class="type-chip">${p.type}</div>
    <h3><a href="/property/${p.slug}/">${esc(title(p.title))}</a></h3>
    <p class="location">${icon('pin')}${esc(p.city)}</p>
    <div class="meta">${metaRow(p) || '<span>Details on request</span>'}</div></div>
</article>`;

const enquiryForm = (subject, extra = '') => `<form class="form" data-wa="${site.whatsapp}" data-subject="${esc(subject)}">
  <label class="visually-hidden" for="n-${BUILD_ID()}">Name</label><input id="n-${LAST}" name="name" data-label="Name" placeholder="Your Name *" required autocomplete="name">
  <label class="visually-hidden" for="p-${LAST}">Phone</label><input id="p-${LAST}" name="phone" data-label="Phone" type="tel" placeholder="Phone *" required pattern="[0-9+ ()-]{8,}" autocomplete="tel">
  <label class="visually-hidden" for="e-${LAST}">Email</label><input id="e-${LAST}" name="email" data-label="Email" type="email" placeholder="Email" autocomplete="email">
  ${extra}
  <label class="visually-hidden" for="m-${LAST}">Message</label><textarea id="m-${LAST}" name="message" data-label="Message" placeholder="Message"></textarea>
  <button class="btn" type="submit">${icon('wa')} Send Enquiry</button>
  <p class="form-note form-msg" aria-live="polite">Your enquiry opens in WhatsApp, ready to send to our team.</p>
</form>`;
let _id = 0, LAST = 0;
function BUILD_ID() { LAST = ++_id; return LAST; }
const BUILD = Date.now().toString(36);

const locations = [...new Set(props.map(p => p.city))].sort();
const types = [...new Set(props.map(p => p.type))].sort();
const options = (arr, all) => `<option value="">${all}</option>` + arr.map(v => `<option>${esc(v)}</option>`).join('');

function listing(list, heading = '') {
  return `<form class="toolbar" id="filters" role="search" aria-label="Filter properties">
  <label class="visually-hidden" for="f-q">Keyword</label><input id="f-q" name="q" placeholder="Search keyword or locality…">
  <label class="visually-hidden" for="f-loc">Location</label><select id="f-loc" name="loc">${options(locations, 'All Locations')}</select>
  <label class="visually-hidden" for="f-status">Status</label><select id="f-status" name="status">${options(['For Sale', 'For Rent'], 'Any Status')}</select>
  <label class="visually-hidden" for="f-type">Type</label><select id="f-type" name="type">${options(types, 'All Types')}</select>
  <button class="btn" type="submit">${icon('search')} Search</button>
</form>${heading}
<p class="result-count" id="count" aria-live="polite">${list.length} properties found</p>
<div class="grid g3" id="listing">${list.map(card).join('')}</div>
<p class="empty">No properties match your search. <a href="/contact/">Tell us what you need</a> and we will find it for you.</p>
<nav class="pager" aria-label="Pagination"></nav>`;
}

const counters = `<section class="counters" style="background-image:url('${img.hero3}')"><div class="container">
  <div class="counters-head reveal"><span class="kicker-sm">Since 1977</span><h2>Delivering Results For Over 30 Years</h2><p>Trusted real estate agents at your service</p></div>
  <div class="stats">${site.counters.map(([n, l, ic]) => `<div class="stat reveal"><span class="stat-ico">${icon(ic)}</span><b><span data-count="${n}">${n}</span><sup>+</sup></b><span class="stat-label">${l}</span></div>`).join('')}</div>
</div></section>`;

// ---------- Pages ----------
const files = {};
const put = (url, html) => { files[url.endsWith('/') ? url + 'index.html' : url] = html; };

const featured = [...props].sort((a, b) => (b.gallery.length > 2) - (a.gallery.length > 2) || a.order - b.order).slice(0, 6);
const testimonials = site.testimonials.map((t, k) => ({ ...t, img: img['t' + (k + 1)] }));

put('/', layout({
  path: '/', inner: false, image: img.hero1,
  jsonld: { '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: site.legal_name, url: site.url, logo: site.url + '/assets/img/logo.png', image: site.url + img.hero1, telephone: site.phones, email: site.emails[1], foundingDate: '1977', address: { '@type': 'PostalAddress', streetAddress: 'C 16, Third Floor, LSC, C Block Market, Vasant Vihar', addressLocality: 'New Delhi', postalCode: '110057', addressCountry: 'IN' }, areaServed: 'South Delhi' },
  body: `<section class="hero" aria-label="Featured">
  ${site.slides.map((s, k) => `<div class="slide${k ? '' : ' on'}" style="background-image:url('${img['hero' + (k + 1)]}')"><div class="container">
    <span class="kicker">${esc(s.kicker)}</span>${k ? `<h2>${esc(s.title)}</h2>` : `<h1>${esc(s.title)}</h1>`}<p>${esc(s.text)}</p>
    <a class="btn" href="${s.href}">${esc(s.cta)}</a></div></div>`).join('')}
  <div class="dots">${site.slides.map((_, k) => `<button type="button" class="${k ? '' : 'on'}" aria-label="Slide ${k + 1}">0${k + 1}</button>`).join('')}</div>
</section>
<section class="search-area"><div class="container">
  <div class="search-tab">${icon('search')} Search For Your Home</div>
  <form class="search-box" action="/properties/" method="get">
    <div class="field"><label for="h-q">Keyword</label><input id="h-q" name="q" placeholder="e.g. 4BHK, Vasant Vihar"></div>
    <div class="field"><label for="h-loc">Location</label><select id="h-loc" name="loc">${options(locations, 'All Locations')}</select></div>
    <div class="field"><label for="h-type">Property Type</label><select id="h-type" name="type">${options(types, 'All Types')}</select></div>
    <div class="field"><label for="h-status">Status</label><select id="h-status" name="status">${options(['For Sale', 'For Rent'], 'For Sale or Rent')}</select></div>
    <button class="btn" type="submit">${icon('search')} Search</button>
  </form></div></section>

<section class="section"><div class="container grid g2">
  <div class="about-img reveal"><img src="${img.about}" alt="Luxury living room in a South Delhi home" width="900" height="514" loading="lazy"><div class="since"><b>1977</b>Since</div></div>
  <div class="reveal"><span class="kicker-sm">South Delhi's Top Real Estate Agents</span>
    <h2 style="font-size:30px">Your Go-To Real Estate Agent for Premium South Delhi Properties</h2>
    ${site.about_home.map(p => `<p>${esc(p)}</p>`).join('')}
    <a class="btn" href="/about/">More About Us</a></div>
</div></section>

<section class="section soft"><div class="container">
  <div class="section-heading reveal"><h2>Featured Properties</h2><p>Exclusive listings handpicked by our expert real estate agents</p></div>
  <div class="grid g3">${featured.map(card).join('')}</div>
  <p style="text-align:center;margin-top:50px"><a class="btn" href="/properties/">View All ${props.length} Listings</a></p>
</div></section>

<section class="cta" style="background-image:url('${img.cta}')"><div class="container reveal">
  <h2>Looking To Buy or Rent a Property?</h2>
  <p>Find your dream home with a trusted real estate agent for HNIs, NRIs, top industrialists and MNCs in South Delhi.</p>
  <div class="btns"><a class="btn" href="/properties/">Browse Properties</a><a class="btn btn-outline" href="tel:${site.phones[1].replace(/\s/g, '')}">${icon('phone')} Call ${site.phones[1]}</a></div>
</div></section>

<section class="section"><div class="container">
  <div class="section-heading reveal"><h2>Browse By Category</h2><p>Curated by expert real estate agents</p></div>
  <div class="grid g${cats.length === 4 ? 4 : 3}">${cats.map(([s, n, f, im]) => `<a class="cat reveal" href="/${s}/"><img src="${im}" alt="" width="900" height="600" loading="lazy"><span class="ov"><h3>${n}</h3><span>${props.filter(f).length} Propert${props.filter(f).length === 1 ? "y" : "ies"}</span></span></a>`).join('')}</div>
</div></section>

<section class="section soft"><div class="container testi-wrap">
  <div class="testi-intro reveal"><span class="kicker-sm">Client Testimonials</span>
    <h2>What Our Clients Say About Us</h2>
    <p>How our real estate agents deliver excellence — in the words of the families, investors and businesses we have worked with.</p>
    <div class="testi-proof"><b>500+</b><span>families &amp; companies<br>helped in South Delhi</span></div>
    <div class="testi-avatars" role="group" aria-label="Choose testimonial">${testimonials.map((t, k) => `<button type="button" class="${k ? '' : 'on'}" aria-label="Read ${esc(t.name)}'s review"><img src="${t.img}" alt="" width="52" height="52" loading="lazy"></button>`).join('')}</div>
    <div class="arrows"><button class="arrow prev" type="button" aria-label="Previous testimonial">${icon('left')}</button><button class="arrow next" type="button" aria-label="Next testimonial">${icon('right')}</button></div>
  </div>
  <div class="testi reveal" aria-live="polite">${testimonials.map((t, k) => `<figure class="item${k ? '' : ' on'}">
    <span class="testi-q">${icon('quote')}</span><blockquote>${esc(t.text)}</blockquote>
    <figcaption class="who"><img src="${t.img}" alt="" width="64" height="64" loading="lazy"><div><b>${esc(t.name)}</b><small>${esc(t.role)}</small></div></figcaption></figure>`).join('')}
  </div>
</div></section>

<section class="section"><div class="container">
  <div class="section-heading reveal"><h2>Our Services</h2><p>Tailored solutions by expert real estate agents</p></div>
  <div class="grid g3">${services.slice(0, 3).map(([s, n, im]) => `<div class="svc reveal"><img src="${im}" alt="" width="900" height="560" loading="lazy"><div class="body"><h3>${n}</h3><p>${esc(clip(pages[s]?.description || pages[s]?.html, 130))}</p><a class="more" href="/${s}/">Learn more ${icon('arrow')}</a></div></div>`).join('')}</div>
</div></section>

${counters}

<section class="section"><div class="container grid g2" style="align-items:start">
  <div class="reveal"><span class="kicker-sm">Get In Touch With Us</span><h2 style="font-size:30px">Get Real Help From The Best Real Estate Agent In South Delhi!</h2>
    <div class="contact-info" style="margin-top:30px">
      <div>${icon('phone')}<span><b>Call</b>${site.phones.map(p => `<a href="tel:${p.replace(/\s/g, '')}">${p}</a>`).join(' / ')}</span></div>
      <div>${icon('mail')}<span><b>Write</b>${site.emails.map(e => `<a href="mailto:${e}">${e}</a>`).join('<br>')}</span></div>
      <div>${icon('pin')}<span><b>Visit</b>${esc(site.address)}</span></div></div></div>
  <div class="box reveal" style="margin:0">${enquiryForm('Website enquiry (Home page)', `<div class="row2"><select name="interest" data-label="Interested in" aria-label="Interested in"><option value="">Interested In</option><option>Purchase</option><option>Sale</option><option>Rent</option><option>Collaboration</option><option>Other</option></select><select name="source" data-label="Found us via" aria-label="How did you find us"><option value="">How did you find us?</option><option>Word of Mouth</option><option>Website</option><option>Social Media</option><option>Online Advertisement</option></select></div>`)}</div>
</div></section>`,
}));

put('/properties/', layout({
  path: '/properties/', title: 'Properties for Sale & Rent in South Delhi', description: `Browse ${props.length} luxury apartments, builder floors, bungalows, farmhouses and commercial spaces in South Delhi with ${site.name}.`,
  body: `${pageTitle('Properties', [[null, 'Properties']])}<section class="section soft"><div class="container">${listing(props)}</div></section>`,
}));

for (const [s, n, f, im] of cats) {
  const pg = pages[s] || {};
  const list = props.filter(f);
  const intro = safeHtml(pg.html);
  put(`/${s}/`, layout({
    path: `/${s}/`, title: n, description: pg.description || `${n} in South Delhi — ${list.length} curated listings by ${site.name}.`, image: pg.hero || im,
    body: `${pageTitle(n, [['/properties/', 'Properties'], [null, n]], pg.hero || im)}
${plain(intro).length > 80 ? `<section class="section"><div class="container grid g2" style="align-items:start">${pg.hero ? `<img class="reveal" src="${pg.hero}" alt="" loading="lazy">` : ''}<div class="prose reveal">${intro}</div></div></section>` : ''}
<section class="section soft"><div class="container"><div class="section-heading"><h2>${n}</h2><p>${list.length} listings</p></div><div class="grid g3">${list.map(card).join('')}</div></div></section>`,
  }));
}

for (const [s, n] of services) {
  const pg = pages[s];
  put(`/${s}/`, layout({
    path: `/${s}/`, title: n, description: pg.description || clip(pg.html, 160), image: pg.hero,
    body: `${pageTitle(n, [[null, 'Services'], [null, n]], pg.hero)}
<section class="section"><div class="container layout"><div><div class="box prose">${pg.hero ? `<img src="${pg.hero}" alt="${esc(n)}" loading="lazy" style="margin-top:0">` : ''}${safeHtml(pg.html)}</div></div>
<aside class="sidebar"><div class="box"><h2>Talk To Our Expert</h2>${enquiryForm(`Service enquiry: ${n}`)}</div>
<div class="box"><h2>Our Services</h2><ul class="features" style="columns:1">${services.map(([x, m]) => `<li>${icon('check')}<a href="/${x}/">${m}</a></li>`).join('')}</ul></div></aside></div></section>`,
  }));
}

const about = pages.about;
put('/about/', layout({
  path: '/about/', title: 'About Us', description: about.description, image: about.hero,
  body: `${pageTitle('About Us', [[null, 'About Us']], about.hero)}
<section class="section"><div class="container grid g2" style="align-items:start">
  <div class="about-img reveal"><img src="${about.hero || img.about}" alt="PLC Realcon office" loading="lazy"><div class="since"><b>1977</b>Since</div></div>
  <div class="prose reveal">${safeHtml(about.html)}</div></div></section>
${counters}
<section class="section"><div class="container"><div class="section-heading"><h2>Meet Our Agent</h2><p>Personalised guidance from start to finish</p></div>
<div class="box" style="max-width:640px;margin:0 auto;display:flex;gap:24px;align-items:center;flex-wrap:wrap"><img src="${img.agent}" alt="${site.agent.name}" width="140" height="140" style="border-radius:50%;width:140px;height:140px;object-fit:cover" loading="lazy">
<div><h3 style="margin-bottom:4px"><a href="${site.agent.url}" style="color:inherit">${site.agent.name}</a></h3><p style="margin-bottom:10px">${site.agent.role}</p><a class="btn" href="tel:${site.phones[1].replace(/\s/g, '')}">${icon('phone')} Call Now</a></div></div></div></section>`,
}));

put('/contact/', layout({
  path: '/contact/', title: 'Contact Us', description: `Call ${site.phones.join(' / ')} or visit ${site.address}. Get real help from the best real estate agent in South Delhi.`,
  body: `${pageTitle('Contact Us', [[null, 'Contact']])}
<section class="section"><div class="container grid g2" style="align-items:start">
  <div><span class="kicker-sm">Where To Find Us</span><h2 style="font-size:30px">Get Real Help From The Best Real Estate Agent In South Delhi!</h2>
  <div class="contact-info" style="margin-top:30px">
    <div>${icon('phone')}<span><b>Call</b>${site.phones.map(p => `<a href="tel:${p.replace(/\s/g, '')}">${p}</a>`).join('<br>')}</span></div>
    <div>${icon('mail')}<span><b>Write</b>${site.emails.map(e => `<a href="mailto:${e}">${e}</a>`).join('<br>')}</span></div>
    <div>${icon('pin')}<span><b>Visit</b>${esc(site.address)}</span></div>
    <div>${icon('wa')}<span><b>WhatsApp</b><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">Chat with us</a></span></div></div></div>
  <div class="box" style="margin:0"><h2>Send Us A Message</h2>${enquiryForm('Website enquiry (Contact page)', `<div class="row2"><select name="title" data-label="Title" aria-label="Title"><option value="">Title</option><option>Mr</option><option>Mrs</option><option>Miss</option><option>Dr</option></select><select name="interest" data-label="Interested in" aria-label="Interested in"><option value="">Interested In</option><option>Sale</option><option>Purchase</option><option>Rent</option><option>Collaboration</option><option>Other</option></select></div>`)}</div>
</div></section>
<iframe class="map" title="${site.name} office location" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(site.address)}&output=embed"></iframe>`,
}));

const A = site.agent;
put(A.url, layout({
  path: A.url, title: `${A.name} – Real Estate Agent in South Delhi`, description: A.bio, image: img.agent,
  jsonld: { "@context": "https://schema.org", "@type": "RealEstateAgent", name: A.name, image: site.url + img.agent, telephone: site.phones, email: site.emails[1], worksFor: { "@type": "Organization", name: site.legal_name } },
  body: `${pageTitle(A.name, [[null, "Agents"], [null, A.name]])}
<section class="section soft"><div class="container">
<div class="box agent-profile"><img src="${img.agent}" alt="${A.name}" width="200" height="200">
<div><h2 style="border:0;padding:0;margin-bottom:4px">${A.name} ${icon("check", "ico verified")}</h2><p class="kicker-sm" style="margin-bottom:14px">${A.role} · ${props.length} Listed Properties</p>
<p>${esc(A.bio)}</p>
<ul class="agent-contacts"><li>${icon("phone")}<a href="tel:${site.phones[1].replace(/s/g, "")}">${site.phones[1]}</a> / <a href="tel:${site.phones[0].replace(/s/g, "")}">${site.phones[0]}</a></li>
<li>${icon("wa")}<a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">WhatsApp ${site.phones[1]}</a></li>
<li>${icon("mail")}<a href="mailto:${site.emails[1]}">${site.emails[1]}</a></li>
<li>${icon("pin")}${esc(site.address)}</li></ul></div></div>
<div class="layout"><div><h2 style="font-size:22px;margin-bottom:24px">My Listings</h2>${listing(props)}</div>
<aside class="sidebar"><div class="box"><h2>Contact ${A.name.split(" ")[0]}</h2>${enquiryForm(`Enquiry for ${A.name}`)}</div></aside></div>
</div></section>`,
}));

put('/localities/', layout({
  path: '/localities/', title: 'South Delhi Locality Guides', description: 'Everything you need to know about South Delhi’s most prestigious neighbourhoods — real estate, lifestyle, connectivity and more.',
  body: `${pageTitle('Locality Guides', [[null, 'Localities']])}<section class="section soft"><div class="container grid g3">${posts.map(b => `<article class="svc post-card reveal" style="position:relative"><img src="${b.image}" alt="" width="1200" height="750" loading="lazy"><div class="body"><h3><a href="/${b.slug}/" style="color:inherit">${esc(b.title)}</a></h3><p>${esc(clip(b.description || b.html, 130))}</p><a class="more" href="/${b.slug}/">Read guide ${icon('arrow')}</a></div></article>`).join('')}</div></section>`,
}));

for (const b of posts) {
  const nearby = props.filter(p => b.title.toLowerCase().includes(p.city.toLowerCase())).slice(0, 3);
  put(`/${b.slug}/`, layout({
    path: `/${b.slug}/`, title: b.title, description: b.description, image: b.image,
    jsonld: { '@context': 'https://schema.org', '@type': 'Article', headline: plain(b.title), image: site.url + b.image, publisher: { '@type': 'Organization', name: site.name } },
    body: `${pageTitle(esc(b.title), [['/localities/', 'Localities'], [null, clip(b.title, 40)]], b.image)}
<section class="section"><div class="container layout"><article class="box prose">${safeHtml(b.html)}</article>
<aside class="sidebar"><div class="box"><h2>Looking In This Area?</h2>${enquiryForm(`Enquiry: ${plain(b.title)}`)}</div>
<div class="box"><h2>Other Guides</h2><ul class="features" style="columns:1">${posts.filter(x => x !== b).map(x => `<li>${icon('arrow')}<a href="/${x.slug}/">${esc(clip(x.title, 48))}</a></li>`).join('')}</ul></div></aside></div></section>
${nearby.length ? `<section class="section soft"><div class="container"><div class="section-heading"><h2>Properties Nearby</h2></div><div class="grid g3">${nearby.map(card).join('')}</div></div></section>` : ''}`,
  }));
}

for (const p of props) {
  const similar = props.filter(x => x !== p && (x.type === p.type || x.city === p.city)).slice(0, 3);
  const facts = [['bed', 'Bedrooms', p.beds], ['bath', 'Bathrooms', p.baths], ['car', 'Parking', p.garage], ['area', 'Area', p.area], ['area', 'Lot Size', p.lot], ['cal', 'Year Built', p.year]].filter(f => f[2]);
  const T = title(p.title);
  put(`/property/${p.slug}/`, layout({
    path: `/property/${p.slug}/`, title: T, description: p.description || p.content, image: p.gallery[0],
    jsonld: { '@context': 'https://schema.org', '@type': 'RealEstateListing', name: T, url: `${site.url}/property/${p.slug}/`, image: p.gallery.map(g => site.url + g), description: clip(p.description || p.content, 300), address: { '@type': 'PostalAddress', addressLocality: p.city, addressRegion: 'Delhi NCR', addressCountry: 'IN' } },
    body: `<div class="hdr-space"></div>
<section class="gallery" tabindex="0" aria-label="Photo gallery"><div class="main"><img src="${p.gallery[0]}" alt="${esc(T)}" width="1400" height="700"></div>
${p.gallery.length > 1 ? `<button class="arrow prev" type="button" aria-label="Previous photo">${icon('left')}</button><button class="arrow next" type="button" aria-label="Next photo">${icon('right')}</button><span class="count">1 / ${p.gallery.length}</span>` : ''}</section>
<div class="container">
${p.gallery.length > 1 ? `<div class="thumbs">${p.gallery.map((g, k) => `<button type="button" class="${k ? '' : 'on'}" data-src="${g}" aria-label="Photo ${k + 1}"><img src="${g}" alt="" loading="lazy" width="110" height="72"></button>`).join('')}</div>` : ''}
<div class="p-head"><div><nav class="crumbs" style="color:var(--text)" aria-label="Breadcrumb"><a href="/" style="color:var(--accent)">Home</a> / <a href="/properties/" style="color:var(--accent)">Properties</a> / ${esc(p.city)}</nav>
<h1>${esc(T)}</h1><p class="location">${icon('pin')}${esc(p.address || p.city)}</p></div>
<div class="p-price"><div class="tag" style="position:static;justify-content:flex-end;margin-bottom:8px">${p.status.map(s => `<span>${s}</span>`).join('')}</div><b>${esc(p.price)}</b><small>ID: ${esc(p.id)} · ${p.type}</small></div></div>
<div class="layout" style="padding-bottom:80px"><div>
${facts.length ? `<div class="box"><h2>Overview</h2><div class="facts">${facts.map(([ic, l, v]) => `<div>${icon(ic)}<span><small>${l}</small><b>${esc(v)}</b></span></div>`).join('')}</div></div>` : ''}
<div class="box"><h2>Description</h2><div class="prose">${safeHtml(p.content)}</div></div>
${p.features.length ? `<div class="box"><h2>Features</h2><ul class="features">${p.features.map(f => `<li>${icon('check')}${esc(f)}</li>`).join('')}</ul></div>` : ''}
${p.video.length ? `<div class="box"><h2>Video Tour</h2>${p.video.map(v => `<iframe class="video" src="${esc(v)}" title="Video tour of ${esc(T)}" loading="lazy" allowfullscreen></iframe>`).join('')}</div>` : ''}
</div><aside class="sidebar"><div class="box"><div class="agent"><img src="${img.agent}" alt="${site.agent.name}" width="76" height="76" loading="lazy"><div><b><a href="${site.agent.url}" style="color:inherit">${site.agent.name}</a></b><small>${site.agent.role}</small></div></div>
${enquiryForm(`Property enquiry: ${T} (${p.id})`)}
<div class="quick"><a class="btn btn-dark" href="tel:${site.phones[1].replace(/\s/g, '')}">${icon('phone')} Call</a><a class="btn btn-wa" href="https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hi, I am interested in ${T} (${p.id}) — ${site.url}/property/${p.slug}/`)}" target="_blank" rel="noopener">${icon('wa')} WhatsApp</a></div></div></aside></div></div>
${similar.length ? `<section class="section soft"><div class="container"><div class="section-heading"><h2>Similar Properties</h2></div><div class="grid g3">${similar.map(card).join('')}</div></div></section>` : ''}`,
  }));
}

put('/404.html', layout({ path: '/404.html', title: 'Page Not Found', body: `${pageTitle('Page Not Found', [[null, '404']])}<section class="section"><div class="container" style="text-align:center"><p>The page you are looking for has moved or no longer exists.</p><p><a class="btn" href="/properties/">Browse Properties</a> <a class="btn btn-dark" href="/">Go Home</a></p></div></section>` }));

// ---------- Write ----------
const BASE = (process.env.BASE_PATH || '').replace(/\/$/, '');
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(SRC, 'assets'), path.join(OUT, 'assets'), { recursive: true });
for (const [f, html] of Object.entries(files)) {
  const dest = path.join(OUT, f);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  // GitHub Pages serves the site under /<repo>/, so root-relative links get that prefix there.
  fs.writeFileSync(dest, BASE ? html.replace(/((?:href|src|action|data-src)="|url\(')\/(?!\/)/g, `$1${BASE}/`) : html);
}
const urls = Object.keys(files).filter(f => f !== '/404.html').map(f => site.url + f.replace(/index\.html$/, ''));
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);

// Self-check: every internal link and asset must resolve to a built file.
const bad = new Set();
for (const [f, html] of Object.entries(files)) for (const [, u] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
  const target = path.join(OUT, u.endsWith('/') ? u + 'index.html' : u);
  if (!fs.existsSync(target)) bad.add(`${f} -> ${u}`);
}
console.log(`Built ${Object.keys(files).length} pages to public/`);
if (bad.size) { console.error('Broken links:\n' + [...bad].slice(0, 30).join('\n')); process.exitCode = 1; }
