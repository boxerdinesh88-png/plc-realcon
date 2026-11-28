(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header: slides the top bar away and turns solid once the page scrolls.
  const header = $('.masthead');
  const toTop = $('.to-top');
  const onScroll = () => {
    const y = scrollY;
    header?.classList.toggle('sticky', y > 40);
    toTop?.classList.toggle('show', y > 600);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop?.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  // Mobile menu
  const menu = $('#menu');
  const toggle = $('.nav-toggle[aria-controls]');
  const setMenu = open => { menu.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; };
  toggle?.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $('.nav-close')?.addEventListener('click', () => setMenu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu?.classList.contains('open')) setMenu(false); });

  // Generic rotator used by hero and testimonials.
  function rotator(items, dots, ms) {
    if (items.length < 2) return () => {};
    let i = 0, t;
    const go = n => {
      items[i].classList.remove('on'); dots[i]?.classList.remove('on');
      i = (n + items.length) % items.length;
      items[i].classList.add('on'); dots[i]?.classList.add('on');
      clearTimeout(t); if (!reduce) t = setTimeout(() => go(i + 1), ms);
    };
    dots.forEach((d, k) => d.addEventListener('click', () => go(k)));
    go(0);
    return step => go(i + step);
  }
  rotator($$('.hero .slide'), $$('.hero .dots button'), 6500);
  const testi = $('.testi-wrap');
  if (testi) {
    const step = rotator($$('.testi .item', testi), $$('.testi-avatars button', testi), 8000);
    $('.prev', testi)?.addEventListener('click', () => step(-1));
    $('.next', testi)?.addEventListener('click', () => step(1));
  }

  // Reveal + counters
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    if (e.target.dataset.count) countUp(e.target);
    io.unobserve(e.target);
  }), { threshold: .15 }) : null;
  $$('.reveal, [data-count]').forEach(el => io ? io.observe(el) : el.classList.add('in'));
  function countUp(el) {
    const end = +el.dataset.count, t0 = performance.now(), dur = reduce ? 0 : 1600;
    const tick = t => { const p = dur ? Math.min(1, (t - t0) / dur) : 1; el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }

  // Listing filter + pagination (all cards are in the HTML; this only shows/hides).
  const listing = $('#listing');
  if (listing) {
    const cards = $$('.card', listing);
    const f = $('#filters');
    const per = 9;
    let page = 1;
    const params = new URLSearchParams(location.search);
    ['q', 'loc', 'status', 'type'].forEach(k => { if (params.get(k) && f.elements[k]) f.elements[k].value = params.get(k); });
    const apply = (resetPage = true) => {
      if (resetPage) page = 1;
      // Old URLs redirect here with slugs like "anand-niketan" or "spa-sauna".
      const q = f.elements.q.value.trim().toLowerCase().replace(/-/g, ' ');
      const loc = f.elements.loc.value, st = f.elements.status.value, ty = f.elements.type.value;
      const hits = cards.filter(c => (!q || c.dataset.search.includes(q)) && (!loc || c.dataset.loc === loc) && (!st || c.dataset.status.includes(st)) && (!ty || c.dataset.type === ty));
      const pages = Math.max(1, Math.ceil(hits.length / per));
      page = Math.min(page, pages);
      cards.forEach(c => c.hidden = true);
      hits.slice((page - 1) * per, page * per).forEach(c => c.hidden = false);
      $('#count').textContent = `${hits.length} ${hits.length === 1 ? 'property' : 'properties'} found`;
      $('.empty').style.display = hits.length ? 'none' : 'block';
      const pager = $('.pager');
      pager.innerHTML = pages > 1 ? Array.from({ length: pages }, (_, k) => `<button type="button" class="${k + 1 === page ? 'on' : ''}" aria-label="Page ${k + 1}">${k + 1}</button>`).join('') : '';
    };
    f.addEventListener('input', () => apply());
    f.addEventListener('submit', e => { e.preventDefault(); apply(); });
    $('.pager').addEventListener('click', e => {
      if (e.target.tagName !== 'BUTTON') return;
      page = +e.target.textContent; apply(false);
      listing.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
    apply();
  }

  // Property gallery
  const gal = $('.gallery');
  if (gal) {
    const main = $('.main img', gal), thumbs = $$('.thumbs button'), count = $('.count', gal);
    let i = 0;
    const show = n => {
      i = (n + thumbs.length) % thumbs.length;
      main.src = thumbs[i].dataset.src;
      thumbs.forEach((t, k) => t.classList.toggle('on', k === i));
      thumbs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (count) count.textContent = `${i + 1} / ${thumbs.length}`;
    };
    thumbs.forEach((t, k) => t.addEventListener('click', () => show(k)));
    $('.prev', gal)?.addEventListener('click', () => show(i - 1));
    $('.next', gal)?.addEventListener('click', () => show(i + 1));
    gal.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  }

  // Enquiry forms: no server, so the enquiry is sent as a prefilled WhatsApp message.
  $$('form[data-wa]').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const lines = [form.dataset.subject || 'Website enquiry'];
    $$('input, select, textarea', form).forEach(el => {
      if (el.name && el.value.trim() && el.type !== 'hidden') lines.push(`${el.dataset.label || el.name}: ${el.value.trim()}`);
    });
    open(`https://wa.me/${form.dataset.wa}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
    const note = $('.form-msg', form);
    if (note) note.textContent = 'Opening WhatsApp… If it does not open, please call us.';
    form.reset();
  }));
})();
