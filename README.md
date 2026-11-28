# PLC Realcon website (South-style theme)

Static site, no server needed. `node build.mjs` turns `data/*.json` + `src/assets/` into `public/`.

- Edit business info, testimonials, counters: `data/site.json`
- Edit / add properties: `data/properties.json` (images go in `src/assets/img/p/`)
- Page texts: `data/pages.json`, locality guides: `data/posts.json`
- Styles: `src/assets/css/style.css`, scripts: `src/assets/js/main.js`

Deploy on Vercel: import this folder; `vercel.json` already sets build command and `public` output.
Preview locally: `node build.mjs` then `python -m http.server 5173 --directory public`.

Enquiry forms open WhatsApp (919811255186) with the details filled in — change `whatsapp` in `data/site.json`.
Canonical/sitemap domain is `url` in `data/site.json` (https://www.plcrealcon.com).
