/* StoryNest demo page: hero cover, sample reader, order form. No data leaves the page. */
{
  const SN = window.StoryNest;
  const $ = id => document.getElementById(id);

  const SAMPLE = { name: 'Tanvi', pronoun: 'she', interests: ['space', 'music'],
    look: { skin: 'medium', hair: 'long', outfit: 'pink' } };
  const SAMPLE_NATIVE = { en: '', te: 'తన్వి', hi: 'तन्वी' };
  const SAMPLE_FROM = { en: 'Amma and Nanna', te: 'అమ్మ, నాన్న', hi: 'मम्मी और पापा' };
  const NATIVE_HINT = { te: ['Name in Telugu script', 'తన్వి'], hi: ['Name in Hindi script', 'तन्वी'] };

  let current = null;     // order shown in the reader
  let mine = null;        // the parent's previewed order

  /* ---------- build the option controls from the engine's lists ---------- */
  $('interests').innerHTML = Object.entries(SN.INTERESTS).map(([k, v]) =>
    `<label class="chip"><input type="checkbox" id="int-${k}" name="interests" value="${k}"><span>${SN.esc(v.label)}</span></label>`).join('');
  $('skin').innerHTML = Object.entries(SN.SKIN).map(([k, c], i) =>
    `<label class="sw" title="${k}"><input type="radio" id="skin-${k}" name="skin" value="${k}" aria-label="${k} skin tone" ${k === 'medium' ? 'checked' : ''}><span style="background:${c}"></span></label>`).join('');
  $('hair').innerHTML = Object.entries(SN.HAIR).map(([k, v]) =>
    `<label><input type="radio" id="hair-${k}" name="hair" value="${k}" ${k === 'long' ? 'checked' : ''}><span>${v}</span></label>`).join('');
  $('outfit').innerHTML = Object.entries(SN.OUTFIT).map(([k, c]) =>
    `<label class="sw" title="${k}"><input type="radio" id="out-${k}" name="outfit" value="${k}" aria-label="${k}" ${k === 'pink' ? 'checked' : ''}><span style="background:${c}"></span></label>`).join('');
  $('pkgPick').innerHTML = SN.PRODUCTS.map(p =>
    `<label class="pkg"><input type="radio" name="pkg" id="pkg-${p.id}" value="${p.id}" ${p.ready ? 'checked' : 'disabled'}><span>${SN.esc(p.name)}${p.ready ? '' : ' (coming soon)'}</span><b>₹${p.price.toLocaleString('en-IN')}</b></label>`).join('');
  $('tiers').innerHTML = SN.PRODUCTS.map(p =>
    `<div class="tier${p.ready ? ' ready' : ''}"><h3>${SN.esc(p.name)}</h3><div class="price">₹${p.price.toLocaleString('en-IN')}</div><p>${SN.esc(p.what)}</p><span class="state">${p.ready ? 'Ready in this demo' : 'Planned for launch'}</span></div>`).join('');

  /* ---------- covers ---------- */
  function coverHTML(order) {
    const story = SN.writeStory(order);
    const page = SN.bookPages(story, order)[0];
    return { svg: page.svg, title: story.title, lang: story.lang };
  }
  function paintCover(el, order) {
    const c = coverHTML(order);
    el.className = 'pg cover lang-' + c.lang;
    el.innerHTML = `<div class="art">${c.svg}</div><h2 class="cover-title"></h2><p class="cover-by">StoryNest</p>`;
    el.querySelector('.cover-title').textContent = c.title;
  }

  function heroName() {
    const v = $('heroName').value.trim();
    return v && /^[\p{L}\p{M}][\p{L}\p{M}'-]{0,19}$/u.test(v) ? v : 'Tanvi';
  }
  function paintHero() {
    const name = heroName();
    $('heroTitle').textContent = `Tonight, ${name} saves the moon.`;
    paintCover($('heroCover'), { ...SAMPLE, name, lang: 'en', from: '' });
  }
  $('heroName').addEventListener('input', paintHero);
  $('heroGo').addEventListener('click', () => {
    const v = $('heroName').value.trim();
    if (v && !$('name').value) { $('name').value = v; formChanged(); }
    setTimeout(() => $('name').focus({ preventScroll: true }), 400);
  });

  /* ---------- reader ---------- */
  const pagesEl = $('pages');
  function showBook(order, label, note) {
    current = order;
    const story = SN.writeStory(order);
    pagesEl.innerHTML = SN.bookPages(story, order).map(p => SN.pageHTML(p, order.lang)).join('');
    pagesEl.querySelectorAll('.cover-title').forEach(h => { const d = document.createElement('h3'); d.className = h.className; d.textContent = h.textContent; h.replaceWith(d); });
    $('readerTitle').textContent = label;
    $('readerNote').textContent = note;
    pagesEl.scrollTo({ left: 0 });
    updateCount();
  }
  function pageEls() { return [...pagesEl.children]; }
  function currentIndex() {
    const els = pageEls(), mid = pagesEl.scrollLeft + pagesEl.clientWidth / 2;
    let best = 0, d = Infinity;
    els.forEach((e, i) => { const c = e.offsetLeft + e.offsetWidth / 2, dd = Math.abs(c - mid); if (dd < d) { d = dd; best = i; } });
    return best;
  }
  function go(delta) {
    const els = pageEls(), i = Math.max(0, Math.min(els.length - 1, currentIndex() + delta));
    els[i].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
  }
  function updateCount() {
    const els = pageEls(), i = currentIndex();
    $('pageCount').textContent = i === 0 ? 'Cover' : i === els.length - 1 ? 'The end' : `Page ${i} of ${els.length - 2}`;
    $('prev').disabled = i === 0;
    $('next').disabled = i === els.length - 1;
  }
  let raf = 0;
  pagesEl.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(updateCount); });
  $('prev').addEventListener('click', () => go(-1));
  $('next').addEventListener('click', () => go(1));
  pagesEl.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });

  function showSample(lang) {
    document.querySelectorAll('#sampleLang button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.lang === lang)));
    showBook({ ...SAMPLE, lang, nameNative: SAMPLE_NATIVE[lang], from: SAMPLE_FROM[lang] }, 'Read the sample book',
      'Made for Tanvi, a fictional child who loves the stars and singing. Every page is drawn by StoryNest.');
    $('backSample').hidden = true;
    $('sampleLang').hidden = false;
  }
  $('sampleLang').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showSample(b.dataset.lang); });
  $('sampleLang').addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const bs = [...$('sampleLang').querySelectorAll('button')], i = bs.indexOf(document.activeElement);
    const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); showSample(n.dataset.lang);
  });
  $('backSample').addEventListener('click', () => showSample('en'));

  /* ---------- form ---------- */
  const form = $('orderForm');
  function gather() {
    const fd = new FormData(form);
    return SN.normalise({
      name: fd.get('name'), nameNative: fd.get('nameNative'), lang: fd.get('lang'), pronoun: fd.get('pronoun'),
      interests: fd.getAll('interests'),
      look: { skin: fd.get('skin'), hair: fd.get('hair'), outfit: fd.get('outfit') }, from: fd.get('from')
    });
  }
  function formChanged() {
    const o = gather();
    $('nativeWrap').hidden = o.lang === 'en';
    if (o.lang !== 'en') { $('nativeLbl').textContent = NATIVE_HINT[o.lang][0]; $('nativeHint').textContent = `Write it the way the family writes it, for example ${NATIVE_HINT[o.lang][1]}.`; }
    const picked = form.querySelectorAll('input[name=interests]:checked').length;
    form.querySelectorAll('input[name=interests]').forEach(c => { c.disabled = !c.checked && picked >= 2; });
    const preview = { ...o, name: o.name && !SN.validate({ ...o, lang: 'en' }).name ? o.name : 'Tanvi' };
    if (o.lang !== 'en' && !preview.nameNative) preview.nameNative = preview.name;
    paintCover($('miniCover'), preview);
    $('briefOut').textContent = JSON.stringify(SN.storyBrief(o.name ? o : preview), null, 2);
    for (const k of ['name', 'nameNative']) if ($(k).getAttribute('aria-invalid')) { const e = SN.validate(o); if (!e[k]) clearErr(k); }
  }
  function setErr(k, msg) { $(k).setAttribute('aria-invalid', 'true'); $(k === 'name' ? 'nameErr' : 'nativeErr').textContent = msg; }
  function clearErr(k) { $(k).removeAttribute('aria-invalid'); $(k === 'name' ? 'nameErr' : 'nativeErr').textContent = ''; }
  form.addEventListener('input', formChanged);
  form.addEventListener('change', formChanged);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const o = gather(), errs = SN.validate(o);
    clearErr('name'); clearErr('nameNative');
    if (errs.name) setErr('name', errs.name);
    if (errs.nameNative) setErr('nameNative', errs.nameNative);
    if (errs.name || errs.nameNative) { $(errs.name ? 'name' : 'nameNative').focus(); return; }
    mine = o;
    const shown = o.lang === 'en' ? o.name : o.nameNative;
    showBook(o, `${shown}’s book`, 'This is the whole book as it would be delivered. Turn the pages, then choose how you want it.');
    $('backSample').hidden = false;
    $('sampleLang').hidden = true;
    $('orderBox').hidden = false;
    $('thanks').hidden = true;
    $('sample').scrollIntoView({ block: 'start' });
    setTimeout(() => pagesEl.focus({ preventScroll: true }), 500);
  });

  $('requestBtn').addEventListener('click', () => {
    if (!mine) return;
    const pkg = SN.PRODUCTS.find(p => p.id === (form.ownerDocument.querySelector('input[name=pkg]:checked') || {}).value) || SN.PRODUCTS[0];
    const shown = mine.lang === 'en' ? mine.name : mine.nameNative;
    $('thanksText').textContent = `${pkg.name} of “${SN.writeStory(mine).title}” for ${shown}, in ${SN.LANGS[mine.lang].label}. Price ₹${pkg.price.toLocaleString('en-IN')}.`;
    $('orderBox').hidden = true;
    $('thanks').hidden = false;
    $('thanks').focus();
  });
  $('again').addEventListener('click', () => {
    form.reset(); clearErr('name'); clearErr('nameNative'); mine = null; $('thanks').hidden = true; $('orderBox').hidden = true; formChanged(); showSample('en');
    $('name').focus();
  });

  paintHero();
  showSample('en');
  formChanged();
}
