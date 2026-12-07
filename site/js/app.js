/* =========================================================
   Eduardo Marculino — link na bio
   ========================================================= */
/* Conteúdo editável (textos, preços, portfólio): o que foi salvo pelo painel /admin/
   (Netlify Blobs, via /api/conteudo) tem prioridade; o resto vem de /content/*.json. */
async function loadContent() {
  const names = ['geral', 'servicos', 'portfolio', 'processo', 'faq', 'orcamento'];
  // conteúdo salvo pelo painel (/admin) tem prioridade; o que faltar vem de content/*.json
  let saved = null;
  try { const r = await fetch('/api/conteudo', { cache: 'no-store' }); if (r.ok) saved = await r.json(); } catch {}
  const [geral, servicos, portfolio, processo, faq, orc] = await Promise.all(
    names.map(n => saved && saved[n] && typeof saved[n] === 'object' ? saved[n] : fetch(`content/${n}.json`, { cache: 'no-cache' }).then(r => {
      if (!r.ok) throw new Error(`content/${n}.json: ${r.status}`);
      return r.json();
    })));
  const list = v => Array.isArray(v) ? v.filter(x => x !== '' && x != null) : [];
  return {
    whatsapp: String(geral.whatsapp || '').replace(/\D/g, ''),
    instagram: String(geral.instagram || '').replace(/^@/, ''),
    installments: +orc.installments || 1,
    expressMultiplier: +orc.expressMultiplier || 1,
    types: list(orc.types).map(t => ({
      ...t, base: list(t.base),
      defaults: Object.fromEntries(list(t.defaults).map(id => [id, 1])),
      pages: +t.pages_included > 0
        ? { included: +t.pages_included, extraPrice: +t.pages_extraPrice || 0, extraDays: +t.pages_extraDays || 0, max: +t.pages_max || +t.pages_included }
        : null
    })),
    sections: list(orc.sections).map(x => ({ ...x, max: +x.max || 1, types: list(x.types) })),
    features: list(orc.features).map(x => ({ ...x, types: list(x.types) })),
    extras: list(orc.extras).map(x => ({ ...x, multiplier: !!x.multiplier, monthly: +x.monthly || 0 })),
    palettes: list(orc.palettes),
    portfolio: list(portfolio.items).map(p => {
      const shots = (p.shots_desktop || p.shots_mobile) ? { desktop: p.shots_desktop || '', mobile: p.shots_mobile || '' } : null;
      return {
        cat: p.cat || 'social', title: p.title || '', tag: p.tag || '', accent: p.accent || '#00E57A',
        img: p.img || '', url: p.url || '', thumb: p.thumb || '', shots,
        client: p.client || '', year: p.year || '', desc: p.desc || '',
        services: list(p.services), budget: p.budget || '', slot: !!p.slot
      };
    }),
    text: { geral, servicos, portfolio, processo, faq }
  };
}

(async () => {
  'use strict';
  let C;
  try { C = await loadContent(); }
  catch (err) { console.error('Falha ao carregar o conteúdo', err); return; }
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const motion = () => root.dataset.motion !== 'off';
  const reduce = !motion(); // estado inicial (para animações de entrada)
  const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const BRL2 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 });
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const waLink = text => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}`;

  /* ---------------- textos editáveis ---------------- */
  // formatação simples: **negrito**, *destaque verde*, quebra de linha
  const fmt = t => esc(t || '')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
  (function renderText() {
    const g = C.text.geral, h = g.hero || {};
    const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
    set('cStatus', esc(g.status || ''));
    set('cHero', `<span class="h-small">${fmt(h.chamada)}</span>${fmt(h.titulo)}`);
    set('cLead', fmt(h.texto));
    set('cBtn', esc(h.botao || 'Montar meu site'));
    set('cBtnWa', esc(h.botao_whatsapp || 'Chamar no WhatsApp'));
    $('#cBtnWa').dataset.wa = h.mensagem_whatsapp || 'Olá, Eduardo!';
    set('cIgHandle', '@' + esc(C.instagram));
    const tags = h.etiquetas || [];
    set('cTag1', esc(tags[0] || '')); $('#cTag1').hidden = !tags[0];
    set('cTag2', esc(tags[1] || '')); $('#cTag2').hidden = !tags[1];
    if (g.foto) {
      const img = $('#cFoto');
      img.addEventListener('load', () => { img.hidden = false; });
      img.addEventListener('error', () => img.remove());
      img.src = g.foto;
    }
    set('cFaixa', (g.faixa || []).map(t => `<span>${esc(t)}</span><i>✦</i>`).join(''));

    const sv = C.text.servicos;
    set('cSvcTitle', fmt(sv.titulo));
    set('cServices', (sv.items || []).map(it => {
      const href = it.acao === 'portfolio' ? '#portfolio' : it.acao === 'whatsapp' ? '#' : '#orcamento';
      const wa = it.acao === 'whatsapp' ? ` data-wa="${esc(it.mensagem || 'Olá, Eduardo!')}"` : '';
      return `<article class="svc notch reveal">
        <span class="svc-ico px">${esc(it.icone || '✦')}</span>
        <h3>${esc(it.titulo)}</h3><p>${fmt(it.texto)}</p>
        <a href="${href}"${wa} class="link">${esc(it.link_texto || 'saiba mais')} →</a></article>`;
    }).join(''));

    set('cPfTitle', fmt(C.text.portfolio.titulo || 'Trabalhos recentes'));

    const o = g.orcamento || {};
    set('cBudgetTitle', fmt(o.titulo));
    set('cBudgetText', fmt(o.texto));
    set('cBudgetNote', fmt(o.aviso));

    const pr = C.text.processo;
    set('cProcTitle', fmt(pr.titulo));
    set('cProcess', (pr.items || []).map((it, i) =>
      `<li class="reveal"><span class="px">FASE ${i + 1}</span><h3>${esc(it.titulo)}</h3><p>${fmt(it.texto)}</p></li>`).join(''));

    const fq = C.text.faq;
    set('cFaqTitle', fmt(fq.titulo));
    set('cFaq', (fq.items || []).map(it =>
      `<details><summary>${esc(it.pergunta)}</summary><p>${fmt(it.resposta)}</p></details>`).join(''));

    const f = g.final || {};
    set('cFinalTitle', fmt(f.titulo));
    set('cFinalBtn', esc(f.botao || 'Montar orçamento'));
    set('cFinalWa', esc(f.botao_whatsapp || 'Falar agora'));
    $('#cFinalWa').dataset.wa = f.mensagem_whatsapp || 'Olá, Eduardo!';
  })();

  /* ---------------- links externos ---------------- */
  $$('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-ig]').forEach(a => { a.href = `https://instagram.com/${C.instagram}`; a.target = '_blank'; a.rel = 'noopener'; });
  $('#year').textContent = new Date().getFullYear();

  /* ---------------- logo em pixel (montagem animada) ---------------- */
  function logoPixels() {
    const H = 14, map = new Map();
    const add = (x, y, c) => map.set(`${x},${y}`, [x, y, c]);
    // E
    for (let y = 0; y < H; y++) for (let x = 0; x < 3; x++) { if ((y === 0 || y === H - 1) && x === 0) continue; add(x, y, 'w'); }
    for (let x = 3; x < 9; x++) { add(x, 0, 'w'); add(x, 1, 'w'); add(x, 12, 'w'); add(x, 13, 'w'); }
    for (let x = 3; x < 8; x++) { add(x, 6, 'w'); add(x, 7, 'w'); }
    // traços diagonais do M + barra verde
    const diag = (xb, xt, c) => { for (let y = 0; y < H; y++) { const x = Math.round(xt + (xb - xt) * (y / (H - 1))); for (let k = 0; k < 3; k++) add(x + k, y, c); } };
    diag(10, 15, 'w'); diag(20, 15, 'w'); diag(20, 25, 'w'); diag(30, 25, 'w'); diag(34, 29, 'g');
    return [...map.values()];
  }
  const PIX = logoPixels();
  $$('[data-logo]').forEach((svg, n) => {
    const ns = 'http://www.w3.org/2000/svg';
    PIX.forEach(([x, y, c]) => {
      const r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', 1.02); r.setAttribute('height', 1.02);
      r.style.fill = c === 'g' ? (n === 0 ? 'var(--green)' : 'var(--blue)') : (n === 0 ? 'var(--white)' : 'var(--ink)');
      if (!reduce) {
        r.style.transform = `translate(${(Math.random() - .5) * 60}px, ${(Math.random() - .5) * 30}px)`;
        r.style.opacity = '0';
        r.style.transitionDelay = `${Math.random() * .5 + .1}s`;
      }
      svg.appendChild(r);
    });
    if (!reduce) {
      const go = () => requestAnimationFrame(() => requestAnimationFrame(() =>
        $$('rect', svg).forEach(r => { r.style.transform = 'none'; r.style.opacity = '1'; })));
      if (n === 0) go();
      else new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { go(); o.disconnect(); } }, { threshold: .4 }).observe(svg);
    }
  });

  /* ---------------- barras "carregando" ---------------- */
  function makeBar(el, n = 10) { el.innerHTML = '<i></i>'.repeat(n); return el; }
  function setBar(el, pct) { const segs = $$('i', el); const on = Math.round(segs.length * pct / 100); segs.forEach((s, i) => s.classList.toggle('on', i < on)); }

  const heroBar = makeBar($('#heroBar'));
  (function heroLoad() {
    let p = 0; const target = 70;
    const tick = () => { p = Math.min(target, p + 2); $('#heroPct').textContent = p; setBar(heroBar, p); if (p < target) setTimeout(tick, 40); };
    setTimeout(tick, reduce ? 0 : 900);
  })();

  /* ---------------- terminal de boot ---------------- */
  (function boot() {
    const el = $('#boot');
    const lines = ((C.text.geral.hero || {}).boot || []).map(l => [l.texto || '', l.status || '']);
    if (!lines.length) return;
    if (reduce) { el.innerHTML = lines.map(l => esc(l[0]) + (l[1] ? `<span class="hl">${l[1]}</span>` : '')).join('\n') + '<span class="cursor"></span>'; return; }
    let li = 0, ci = 0, out = '';
    const step = () => {
      if (li >= lines.length) { el.innerHTML = out + '<span class="cursor"></span>'; return; }
      const [txt, ok] = lines[li];
      if (ci < txt.length) { ci++; el.innerHTML = out + esc(txt.slice(0, ci)) + '<span class="cursor"></span>'; setTimeout(step, 18 + Math.random() * 30); }
      else { out += esc(txt) + (ok ? `<span class="hl">${ok}</span>` : '') + (li < lines.length - 1 ? '\n' : ''); li++; ci = 0; setTimeout(step, 220); }
    };
    step();
  })();

  /* ---------------- campo de pixels interativo ---------------- */
  (function field() {
    const cv = $('#field'), ctx = cv.getContext('2d');
    const S = 26; let W, H, cols, rows, heat, dpr;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / S) + 1; rows = Math.ceil(H / S) + 1; heat = new Float32Array(cols * rows);
    };
    resize(); addEventListener('resize', resize);
    const poke = (x, y) => {
      const cx = Math.floor(x / S), cy = Math.floor(y / S);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const X = cx + dx, Y = cy + dy; if (X < 0 || Y < 0 || X >= cols || Y >= rows) continue;
        const d = Math.hypot(dx, dy); if (d > 2.3) continue;
        const i = Y * cols + X; heat[i] = Math.max(heat[i], 1 - d / 2.6);
      }
    };
    addEventListener('pointermove', e => { if (motion()) poke(e.clientX, e.clientY); }, { passive: true });
    let dot = getComputedStyle(root).getPropertyValue('--dot').trim(), running = false;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const i = y * cols + x, h = heat[i];
        if (h > .02) {
          ctx.fillStyle = `rgba(0,229,122,${h * .55})`;
          ctx.fillRect(x * S + 2, y * S + 2, S - 4, S - 4);
          heat[i] = h * .93;
        } else {
          ctx.fillStyle = dot;
          ctx.fillRect(x * S + S / 2 - 1, y * S + S / 2 - 1, 2, 2);
        }
      }
      if (running && Math.random() < .25) heat[(Math.random() * heat.length) | 0] = .5;
      if (running) requestAnimationFrame(draw);
    };
    window.__field = {
      refresh() {
        dot = getComputedStyle(root).getPropertyValue('--dot').trim();
        const want = motion();
        if (!want) heat.fill(0);
        if (want && !running) { running = true; requestAnimationFrame(draw); }
        else { running = want; if (!want) draw(); }
      }
    };
    addEventListener('resize', () => { if (!running) draw(); });
    window.__field.refresh();
  })();

  /* ---------------- faixa infinita (sem vazios) ---------------- */
  (function marquee() {
    const track = $('.marquee-track'); const set = track.innerHTML;
    const fill = () => {
      track.innerHTML = set;
      const one = track.scrollWidth || 1;
      const copies = Math.max(1, Math.ceil((innerWidth + 200) / one));
      const half = set.repeat(copies);
      track.innerHTML = half + half;          // anima -50%: emenda perfeita
      track.style.animationDuration = `${(one * copies) / 70}s`; // ~70px/s
    };
    fill();
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fill, 200); });
    document.fonts && document.fonts.ready.then(fill);
  })();

  /* ---------------- voltar ao topo ---------------- */
  (function toTop() {
    const b = $('#toTop');
    const sync = () => b.classList.toggle('show', scrollY > innerHeight * 0.8);
    addEventListener('scroll', sync, { passive: true }); sync();
    b.addEventListener('click', () => scrollTo({ top: 0, behavior: motion() ? 'smooth' : 'auto' }));
  })();

  /* ---------------- selo "Powered by Netlify" ----------------
     No plano gratuito a Netlify fixa um selo no canto inferior direito.
     Medimos a altura dele (--nl) para a barra do orçamento, o botão de topo
     e o fim da página ficarem acima/fora dele, sem nada escondido por baixo. */
  (function netlifyBadge() {
    let ro = null, cur = null;
    const fit = () => {
      const h = cur && cur.isConnected && cur.offsetWidth ? Math.ceil(cur.getBoundingClientRect().height) : 0;
      root.style.setProperty('--nl', h + 'px');
      root.classList.toggle('has-nl', h > 0);
    };
    const watch = () => {
      const f = document.getElementById('nl-badge-frame');
      if (f === cur) return;
      ro && ro.disconnect(); cur = f;
      if (f && 'ResizeObserver' in window) { ro = new ResizeObserver(fit); ro.observe(f); }
      fit();
    };
    new MutationObserver(watch).observe(document.body, { childList: true });
    watch();
  })();

  /* ---------------- tema e animações ---------------- */
  (function prefs() {
    const tb = $('#themeBtn'), mb = $('#motionBtn');
    const meta = $('meta[name="theme-color"]');
    const sync = () => {
      const dark = root.dataset.theme !== 'light';
      tb.setAttribute('aria-pressed', String(!dark));
      tb.title = dark ? 'Mudar para tema claro' : 'Mudar para tema escuro';
      meta.content = dark ? '#0B0F1A' : '#EEF1F8';
      mb.setAttribute('aria-pressed', String(motion()));
      mb.title = motion() ? 'Desativar animações' : 'Ativar animações';
      window.__field && window.__field.refresh();
    };
    tb.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      try { localStorage.setItem('em-theme', root.dataset.theme); } catch {}
      sync();
    });
    mb.addEventListener('click', () => {
      root.dataset.motion = motion() ? 'off' : 'on';
      if (!motion()) { $$('.logo rect').forEach(r => { r.style.transform = 'none'; r.style.opacity = '1'; }); }
      sync();
    });
    sync();
  })();

  /* ---------------- revelar ao rolar ---------------- */
  const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { threshold: .15 });
  $$('.reveal').forEach(el => ro.observe(el));

  /* =========================================================
     PORTFÓLIO
     ========================================================= */
  (function portfolio() {
    const grid = $('#pfGrid');
    const EMBED = window.self !== window.top; // dentro do visualizador: evita miniaturas recursivas
    const art = it => {
      const words = it.title.split(' ');
      const tail = words.splice(-2).join(' ');
      return `<div class="pf-art" style="--c:${it.accent}"><span class="px">${esc(it.tag)}</span>
        <span class="big">${esc(words.join(' '))} <em>${esc(tail)}</em></span></div>`;
    };
    const host = u => { try { const h = new URL(u, location.href).host; return h || 'eduardomarculino.com.br'; } catch { return u; } };
    const viewable = it => it.cat === 'site' && !!(it.url || it.shots || it.videos);
    const sites = C.portfolio.filter(viewable);

    C.portfolio.forEach(it => {
      const b = document.createElement('button');
      const isSite = viewable(it);
      b.className = 'pf reveal' + (it.slot ? ' slot' : '') + (isSite ? ' pf-site' : '');
      b.dataset.cat = it.cat;
      b.type = 'button';
      b.setAttribute('aria-label', isSite ? `Visualizar o site ${it.title}` : it.title);

      let media;
      if (isSite) {
        const live = it.thumb ? `<img src="${esc(it.thumb)}" alt="" loading="lazy" class="pf-shot">`
          : (it.url && !EMBED) ? `<iframe src="${esc(it.url)}" loading="lazy" tabindex="-1" aria-hidden="true" scrolling="no"></iframe>`
          : art(it);
        media = `<div class="pf-browser"><div class="pf-chrome"><i></i><i></i><i></i><span>${esc(host(it.url || ''))}</span></div>
          <div class="pf-live">${live}</div></div>`;
      } else {
        media = it.img ? `<img src="${esc(it.img)}" alt="${esc(it.title)}" loading="lazy">` : art(it);
      }
      const cta = it.slot ? 'montar o meu' : isSite ? 'visualizar site' : (it.img ? 'ver arte' : 'ver no instagram');
      b.innerHTML = media +
        `<div class="pf-info"><span class="px">${esc(it.cat === 'site' ? 'SITE' : 'SOCIAL')}</span><strong>${esc(it.title)}</strong></div>
         <span class="pf-cta px">${cta} ▸</span>`;
      const img = $('img:not(.pf-shot)', b);
      if (img) img.addEventListener('error', () => { img.outerHTML = art(it); b.dataset.noimg = '1'; b.classList.add('noimg'); });
      else if (!isSite || !$('.pf-live iframe, .pf-live img', b)) b.classList.add('noimg');
      b.addEventListener('click', () => {
        if (it.slot) return $('#orcamento').scrollIntoView();
        if (isSite) return Viewer.open(sites.indexOf(it));
        if (it.img && !b.dataset.noimg) openLightbox(it.img, it.title);
        else window.open(`https://instagram.com/${C.instagram}`, '_blank', 'noopener');
      });
      grid.appendChild(b); ro.observe(b);
    });

    // escala das miniaturas ao vivo (iframe de 1440px dentro do card)
    const fit = () => $$('.pf-live', grid).forEach(l => l.style.setProperty('--s', l.clientWidth / 1440));
    fit(); addEventListener('resize', fit); addEventListener('load', fit);

    $$('.filters .chip').forEach(ch => ch.addEventListener('click', () => {
      $$('.filters .chip').forEach(c => { c.classList.toggle('on', c === ch); c.setAttribute('aria-selected', c === ch); });
      const f = ch.dataset.filter;
      $$('.pf', grid).forEach(p => p.classList.toggle('hide', f !== 'all' && p.dataset.cat !== f));
      fit();
    }));

    /* ---------------- VISUALIZADOR DE SITES ---------------- */
    const vw = $('#viewer'), stage = $('#vwStage'), dev = $('#vwDevice'), screen = $('#vwScreen');
    const wipe = $('#vwWipe'), loading = $('#vwLoading'), loadBar = makeBar($('#vwBar'), 12);
    // medidas naturais dos aparelhos (contorno 3px + moldura)
    const DEV = {
      desktop: { w: 1440, line: 3, bez: 14, chin: 30, stand: 112 },
      mobile: { w: 390, h: 844, line: 3, bez: 14 }
    };
    let idx = 0, mode = 'desktop', lastFocus = null, loadTimer, hintTimer;

    // grade da transição em pixels
    const COLS = 16, ROWS = 10;
    wipe.innerHTML = Array.from({ length: COLS * ROWS }, (_, i) => {
      const x = i % COLS, y = (i / COLS) | 0;
      return `<i style="transition-delay:${((x + y) * 16 + Math.random() * 40) | 0}ms"></i>`;
    }).join('');
    const pixelWipe = swap => {
      if (!motion()) { swap(); return; }
      wipe.classList.add('on');
      setTimeout(() => { swap(); requestAnimationFrame(() => wipe.classList.remove('on')); }, 620);
    };

    function layout() {
      const sw = stage.clientWidth, sh = stage.clientHeight;
      dev.className = `vw-device ${mode}`;
      if (mode === 'desktop') {
        const { w, line, bez, chin, stand } = DEV.desktop, W = w + (line + bez) * 2;
        const s = Math.min(1, (sw - 48) / W);
        dev.style.width = W + 'px';
        dev.style.height = Math.max(400, (sh - 24) / s - stand) + 'px';   // monitor + pé ocupam a altura
        dev.style.transform = `translateX(-50%) scale(${s})`;
      } else {
        const { w, h, line, bez } = DEV.mobile, W = w + (line + bez) * 2, H = h + (line + bez) * 2;
        const s = Math.min(1, (sh - 24) / H, (sw - 24) / W);
        dev.style.width = W + 'px';
        dev.style.height = H + 'px';
        dev.style.transform = `translateX(-50%) scale(${s})`;
      }
      $$('[data-vdev]', vw).forEach(b => { b.classList.toggle('on', b.dataset.vdev === mode); b.setAttribute('aria-pressed', b.dataset.vdev === mode); });
    }

    const pick = set => (mode === 'mobile' && set.mobile) || set.desktop || set.mobile;
    let view = 'video';   // sites com vídeo + prints: 'video' (animação) ou 'shots' (página inteira)

    function renderScreen(it, done = () => {}) {
      $('#vwModes').hidden = !(it.videos && it.shots);
      $$('[data-vview]', vw).forEach(b => { const on = b.dataset.vview === view; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      if (it.url && !it.shots && !it.videos) {
        screen.innerHTML = `<iframe title="${esc(it.title)}" src="${esc(it.url)}"></iframe>`;
        $('iframe', screen).addEventListener('load', done);
      } else if (it.videos && (view === 'video' || !it.shots)) {
        screen.innerHTML = `<video src="${esc(pick(it.videos))}" muted loop playsinline preload="auto" ${motion() ? 'autoplay' : 'controls'}></video>`;
        const v = $('video', screen);
        v.addEventListener('loadeddata', done); v.addEventListener('error', done);
      } else {
        screen.innerHTML = `<div class="vw-scroll"><img alt="${esc(it.title)}" src="${esc(pick(it.shots))}"></div>`;
        const im = $('img', screen); im.addEventListener('load', done); im.addEventListener('error', done);
      }
    }

    function load() {
      const it = sites[idx];
      $('#vwTitle').textContent = it.title;
      $('#vwTag').textContent = it.tag || '';
      $('#vwDesc').textContent = it.desc || '';
      $('#vwMeta').innerHTML = [
        it.client && `<li><span>cliente</span>${esc(it.client)}</li>`,
        it.year && `<li><span>ano</span>${esc(it.year)}</li>`,
        it.services && `<li><span>entregas</span>${it.services.map(esc).join(' · ')}</li>`
      ].filter(Boolean).join('');
      $('#vwUrl').textContent = host(it.url || '');
      $('#vwCount').textContent = `${String(idx + 1).padStart(2, '0')}/${String(sites.length).padStart(2, '0')}`;
      const open = $('#vwOpen'); open.hidden = !it.url; if (it.url) open.href = it.url;
      $('#vwWa').dataset.budget = it.budget || '';
      $$('[data-vgo]', vw).forEach(b => { b.disabled = sites.length < 2; });

      clearTimeout(loadTimer); clearTimeout(hintTimer);
      loading.hidden = false; loading.classList.remove('hint');
      let p = 0; setBar(loadBar, 0);
      const tick = () => { p = Math.min(90, p + 6 + Math.random() * 10); setBar(loadBar, p); $('#vwPct').textContent = p | 0; loadTimer = setTimeout(tick, 120); };
      tick();
      const done = () => {
        clearTimeout(loadTimer); clearTimeout(hintTimer);
        setBar(loadBar, 100); $('#vwPct').textContent = 100;
        setTimeout(() => { loading.hidden = true; }, 250);
      };
      hintTimer = setTimeout(() => loading.classList.add('hint'), 7000);

      view = 'video';
      renderScreen(it, done);
    }

    function setMode(m) {
      if (m === mode) return;
      pixelWipe(() => {
        mode = m; layout();
        const it = sites[idx];
        if (it.shots || it.videos) renderScreen(it);
      });
    }
    function go(d) { pixelWipe(() => { idx = (idx + d + sites.length) % sites.length; load(); layout(); }); }

    window.Viewer = {
      open(i) {
        if (i < 0) return;
        idx = i; lastFocus = document.activeElement;
        mode = innerWidth < 700 ? 'mobile' : 'desktop';
        vw.hidden = false; document.body.style.overflow = 'hidden';
        load(); layout();
        requestAnimationFrame(() => { layout(); vw.classList.add('show'); });
        $('.vw-x', vw).focus();
      },
      close() {
        vw.classList.remove('show'); document.body.style.overflow = '';
        clearTimeout(loadTimer); clearTimeout(hintTimer);
        setTimeout(() => { vw.hidden = true; screen.innerHTML = ''; }, motion() ? 250 : 0);
        if (lastFocus) lastFocus.focus({ preventScroll: true });
      }
    };

    vw.addEventListener('click', e => {
      const d = e.target.closest('[data-vdev]'); if (d) return setMode(d.dataset.vdev);
      const g = e.target.closest('[data-vgo]'); if (g) return go(+g.dataset.vgo);
      const vv = e.target.closest('[data-vview]');
      if (vv) { if (vv.dataset.vview !== view) { view = vv.dataset.vview; pixelWipe(() => renderScreen(sites[idx])); } return; }
      const q = e.target.closest('#vwWa');
      if (q) {   // "quero um assim" → vai para a montagem do orçamento
        e.preventDefault();
        const budget = q.dataset.budget;
        Viewer.close();
        const tb = budget && $(`[data-type="${budget}"]`);
        if (tb && !tb.classList.contains('on')) tb.click();
        requestAnimationFrame(() => $('#orcamento').scrollIntoView({ behavior: motion() ? 'smooth' : 'auto' }));
        return;
      }
      if (e.target.closest('.vw-x') || e.target === vw) Viewer.close();
    });
    addEventListener('keydown', e => {
      if (vw.hidden) return;
      const typing = e.target.closest && e.target.closest('input, textarea');
      if (e.key === 'Escape') Viewer.close();
      else if (e.key === 'ArrowRight' && sites.length > 1) go(1);
      else if (e.key === 'ArrowLeft' && sites.length > 1) go(-1);
      else if (!typing && e.key.toLowerCase() === 'd') setMode('desktop');
      else if (!typing && e.key.toLowerCase() === 'm') setMode('mobile');
    });
    // recalcula sempre que a área de visualização muda de tamanho
    new ResizeObserver(() => { if (!vw.hidden) layout(); }).observe(stage);
  })();

  const lb = $('#lightbox');
  function openLightbox(src, alt) { $('img', lb).src = src; $('img', lb).alt = alt; lb.hidden = false; }
  lb.addEventListener('click', () => { lb.hidden = true; });
  addEventListener('keydown', e => { if (e.key === 'Escape') { lb.hidden = true; closePreview(); } });

  /* =========================================================
     ORÇAMENTO
     ========================================================= */
  const KEY = 'em-orcamento-v1';
  const typeById = id => C.types.find(t => t.id === id);
  const fresh = typeId => ({ type: typeId, sections: { ...typeById(typeId).defaults }, features: ['whats'], extras: [], pages: 0, palette: 0, biz: '' });
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || null; } catch { S = null; }
  const firstType = () => (typeById('landing') || C.types[0]).id;
  if (!S || !typeById(S.type)) S = fresh(firstType());
  if (!C.palettes[S.palette]) S.palette = 0;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

  const T = () => typeById(S.type);
  const okType = item => !!item && (!item.types || item.types.includes(S.type));
  const has = id => S.features.includes(id) && okType(C.features.find(f => f.id === id));

  /* ---------- wireframes ---------- */
  const lns = (...c) => c.map(x => `<div class="ln ${x}"></div>`).join('');
  const rep = (n, s) => Array.from({ length: n }, (_, i) => typeof s === 'function' ? s(i) : s).join('');
  const nav = c => `<div class="nav-w"><span class="lg"></span><span class="nm">${esc(c.biz || 'Seu Negócio')}</span>
    <span class="lks">${rep(c.navLinks, '<i></i>')}${c.lang ? '<span class="lang">PT|EN</span>' : ''}</span></div>`;
  const TPL = {
    hero: c => `${nav(c)}<div class="row2"><div><div class="title-txt">${esc(c.biz || 'Seu Negócio')}</div>${lns('m', 'l', 's')}<span class="bt"></span></div><div class="img" style="min-height:120px"></div></div>`,
    links: c => `<div class="center"><div class="av big"></div><div class="title-txt sm">${esc(c.biz || 'Seu Negócio')}</div>${lns('s c')}</div>
      <div class="linkbtn acc"></div>${rep(3, '<div class="linkbtn"></div>')}`,
    about: () => `<div class="row2"><div class="img" style="min-height:110px"></div><div>${lns('t', 'f', 'l', 'f', 'm')}<span class="bt o"></span></div></div>`,
    services: (c, i) => i % 2
      ? `<div class="row2"><div>${lns('t', 'l', 'm')}${rep(3, '<div style="display:flex;gap:8px;align-items:center"><span class="ico-s" style="margin:0"></span><div class="ln m"></div></div>')}</div><div class="img" style="min-height:120px"></div></div>`
      : `<div class="ln t c" style="width:40%"></div>${lns('s c')}<div class="g3" style="margin-top:14px">${rep(3, `<div class="card"><div class="ico-s"></div>${lns('m', 'f', 'l')}</div>`)}</div>`,
    numbers: () => `<div class="g3 center">${['+250', '98%', '10 anos'].map(n => `<div><div class="num">${n}</div>${lns('m c')}</div>`).join('')}</div>`,
    portfolio: (c, i) => `${lns('t')}<div class="${i % 2 ? 'g4' : 'g3'}" style="margin-top:12px">${rep(i % 2 ? 8 : 6, '<div class="img" style="min-height:60px"></div>')}</div>`,
    video: () => `<div class="ln t c" style="width:45%"></div>${lns('s c')}<div class="vid" style="margin-top:12px"></div>`,
    team: () => `<div class="ln t c" style="width:35%"></div><div class="g4 center" style="margin-top:14px">${rep(4, `<div><div class="av"></div>${lns('m c', 's c')}</div>`)}</div>`,
    testimonials: () => `<div class="ln t c" style="width:45%"></div><div class="g3" style="margin-top:14px">${rep(3, `<div class="card"><div class="stars">★★★★★</div>${lns('f', 'l', 'm')}<div style="display:flex;gap:6px;align-items:center;margin-top:6px"><span class="av" style="width:16px;height:16px;margin:0"></span><div class="ln s" style="margin:0"></div></div></div>`)}</div>`,
    pricing: () => `<div class="ln t c" style="width:40%"></div><div class="g3" style="margin-top:14px">${['R$ 99', 'R$ 199', 'R$ 299'].map((p, i) => `<div class="pcol ${i === 1 ? 'hl' : ''}">${lns('s c')}<div class="pv">${p}</div>${lns('m c', 'l c', 'm c')}<span class="bt" style="width:70%"></span></div>`).join('')}</div>`,
    schedule: () => `<div class="ln t c" style="width:45%"></div><div class="row2" style="margin-top:12px;align-items:start"><div class="cal">${rep(28, i => `<i class="${[9, 12, 17, 22].includes(i) ? 'on' : ''}"></i>`)}</div><div>${lns('m')}${rep(3, '<div class="inp"></div>')}<span class="bt"></span></div></div>`,
    blog: () => `${lns('t')}<div class="g3" style="margin-top:12px">${rep(3, `<div class="card" style="padding:0"><div class="img" style="min-height:54px"></div><div style="padding:8px">${lns('s acc', 'f', 'm')}</div></div>`)}</div>`,
    faq: () => `${lns('t')}${rep(4, '<div class="faq-r"><div class="ln m" style="margin:0"></div><b>+</b></div>')}`,
    cta: () => `<div class="center">${lns('t c', 'm c')}<span class="bt"></span></div>`,
    contact: c => `<div class="row2" style="align-items:start"><div>${lns('t')}${c.form ? `<div class="inp"></div><div class="inp"></div><div class="inp ta"></div><span class="bt"></span>` : lns('m', 'l', 's', 'm')}</div>${c.maps ? '<div class="map"></div>' : `<div>${lns('s acc', 'm', 'l', 's acc', 'm')}</div>`}</div>`,
    footer: c => `<div class="g3">${rep(3, () => `<div>${lns('m', 's', 's')}</div>`)}</div>${c.badges.length ? `<div style="margin-top:10px">${c.badges.map(b => `<span class="badge-w">${b} ✓</span>`).join('')}</div>` : ''}`
  };
  const LABEL = { hero: 'topo', links: 'links', about: 'sobre', services: 'serviços', numbers: 'números', portfolio: 'portfólio', video: 'vídeo', team: 'equipe', testimonials: 'depoimentos', pricing: 'planos', schedule: 'agenda', blog: 'blog', faq: 'faq', cta: 'cta', contact: 'contato', footer: 'rodapé' };
  // seção criada no painel sem desenho próprio: bloco genérico
  const generic = () => `<div class="ln t c" style="width:40%"></div>${lns('m c')}<div class="g3" style="margin-top:12px">${rep(3, `<div class="card">${lns('m', 'f', 'l')}</div>`)}</div>`;
  const labelOf = id => LABEL[id] || ((C.sections.find(s => s.id === id) || {}).name || id).toLowerCase();
  const block = (id, c, i = 0, key = id) =>
    `<div class="wf${id === 'cta' ? ' ctaw' : ''}${id === 'footer' ? ' foot-w' : ''}" data-key="${key}"><span class="tagname">${esc(labelOf(id))}</span>${(TPL[id] || generic)(c, i)}</div>`;

  /* ---------- montagem das opções ---------- */
  function renderTypes() {
    $('#optTypes').innerHTML = C.types.map(t => `
      <button type="button" class="type ${S.type === t.id ? 'on' : ''}" data-type="${t.id}" aria-pressed="${S.type === t.id}">
        <span class="px">${esc(t.tag)}</span><strong>${esc(t.name)}</strong><small>${esc(t.desc)}</small>
        <span class="from">a partir de <b>${BRL.format(t.price)}</b></span>
      </button>`).join('');
  }
  function renderPalette() {
    $('#optPalette').innerHTML = C.palettes.map((p, i) =>
      `<button type="button" class="swatch ${S.palette === i ? 'on' : ''}" style="--c:${p.accent}" data-pal="${i}" aria-label="Cor ${esc(p.name)}" title="${esc(p.name)}"></button>`).join('');
  }
  const demo = { biz: '', navLinks: 3, form: true, maps: true, lang: false, badges: [] };
  function renderSections() {
    const t = T();
    $('#optPages').innerHTML = t.pages ? `
      <div class="pages-row">
        <div><strong>Páginas do site</strong><small>${t.pages.included} inclusas · +${BRL.format(t.pages.extraPrice)} por página extra</small></div>
        <div class="stepper"><button type="button" data-pg="-1" aria-label="Menos páginas">−</button><output>${t.pages.included + S.pages}</output><button type="button" data-pg="1" aria-label="Mais páginas">+</button></div>
      </div>` : '';
    $('#optSections').innerHTML = C.sections.filter(okType).map(s => {
      const q = S.sections[s.id] || 0;
      const ctrl = s.max > 1
        ? (q ? `<div class="stepper"><button type="button" data-sq="${s.id}" data-d="-1" aria-label="Remover ${esc(s.name)}">−</button><output>${q}</output><button type="button" data-sq="${s.id}" data-d="1" aria-label="Adicionar ${esc(s.name)}">+</button></div>`
             : `<button type="button" class="add" data-sq="${s.id}" data-d="1">+ add</button>`)
        : `<button type="button" class="add ${q ? 'on' : ''}" data-sq="${s.id}" data-d="${q ? -1 : 1}" aria-pressed="${!!q}">${q ? '✓ ok' : '+ add'}</button>`;
      return `<div class="sec ${q ? 'on' : ''}">
        <div class="thumb" aria-hidden="true"><div class="wfi" style="--acc:${C.palettes[S.palette].accent}">${block(s.id, demo)}</div></div>
        <div class="sec-body"><strong>${esc(s.name)}</strong><small>${esc(s.desc)}</small>
          <div class="sec-foot"><span class="pr">+${BRL.format(s.price)}${s.max > 1 ? ' /un' : ''}</span>${ctrl}</div></div>
      </div>`;
    }).join('');
  }
  const toggleHTML = (it, on, attr, priceTxt) => `
    <button type="button" class="tg ${on ? 'on' : ''}" ${attr}="${it.id}" aria-pressed="${on}">
      <span class="ico">${it.icon || '+'}</span>
      <span><strong>${esc(it.name)}</strong><small>${esc(it.desc)}</small></span>
      <span><span class="pr">${priceTxt}</span><span class="box"></span></span>
    </button>`;
  function renderFeatures() {
    $('#optFeatures').innerHTML = C.features.filter(okType).map(f => toggleHTML(f, S.features.includes(f.id), 'data-ft', '+' + BRL.format(f.price))).join('');
  }
  function renderExtras() {
    $('#optExtras').innerHTML = C.extras.map(x => {
      const txt = x.multiplier ? `+${Math.round((C.expressMultiplier - 1) * 100)}%` : x.monthly ? `${BRL.format(x.monthly)}/mês` : '+' + BRL.format(x.price);
      const icon = x.icon || '+';
      return toggleHTML({ ...x, icon }, S.extras.includes(x.id), 'data-ex', txt);
    }).join('');
  }

  /* ---------- cálculo ---------- */
  function calc() {
    const t = T(), lines = [];
    let days = t.days;
    lines.push({ g: 'Projeto', l: t.name + (t.pages ? ` (${t.pages.included} páginas)` : ''), p: t.price });
    if (t.pages && S.pages) { lines.push({ g: 'Projeto', l: `Páginas extras ×${S.pages}`, p: S.pages * t.pages.extraPrice }); days += S.pages * t.pages.extraDays; }
    C.sections.filter(okType).forEach(s => {
      const q = S.sections[s.id] || 0;
      if (q) { lines.push({ g: 'Seções', l: s.name + (q > 1 ? ` ×${q}` : ''), p: s.price * q, short: s.name + (q > 1 ? ` ×${q}` : '') }); days += s.days * q; }
    });
    C.features.filter(okType).forEach(f => { if (S.features.includes(f.id)) { lines.push({ g: 'Funcionalidades', l: f.name, p: f.price }); days += f.days; } });
    C.extras.forEach(x => {
      if (!S.extras.includes(x.id) || x.multiplier || x.monthly) return;
      lines.push({ g: 'Extras', l: x.name, p: x.price }); days += x.days;
    });
    let total = lines.reduce((a, b) => a + b.p, 0);
    if (S.extras.includes('express')) {
      const add = Math.round(total * (C.expressMultiplier - 1));
      lines.push({ g: 'Extras', l: 'Entrega expressa', p: add });
      total += add; days *= .6;
    }
    const care = C.extras.find(x => x.id === 'care');
    const monthly = S.extras.includes('care') ? care.monthly : 0;
    const nSec = Object.values(S.sections).reduce((a, b) => a + b, 0);
    const pct = Math.min(100, Math.round(((T().base.length + nSec) * 9) + S.features.length * 6 + S.extras.length * 4 + (S.biz ? 8 : 0)));
    return { lines, total, days: Math.max(2, Math.ceil(days)), monthly, pct };
  }

  /* ---------- prévia ---------- */
  const ORDER = ['links', 'hero', 'about', 'services', 'cta#0', 'numbers', 'portfolio', 'video', 'team', 'testimonials', 'cta#1', 'pricing', 'schedule', 'blog', 'faq', 'cta#2', '*novas', 'contact', 'footer'];
  const KNOWN = new Set(ORDER.map(s => s.split('#')[0]));
  let prevKeys = new Set(), firstPaint = true;
  function renderPreview() {
    const t = T(), body = $('#pvBody'), pal = C.palettes[S.palette];
    const totalPages = t.pages ? t.pages.included + S.pages : 1;
    const ctx = {
      biz: S.biz, navLinks: Math.min(6, Math.max(3, totalPages)), form: has('form'), maps: has('maps'), lang: has('lang'),
      badges: [has('seo') && 'SEO', has('pixel') && 'PIXEL', has('cms') && 'ADMIN'].filter(Boolean)
    };
    const want = new Set([...t.base, ...Object.keys(S.sections).filter(k => S.sections[k] > 0 && okType(C.sections.find(s => s.id === k)))]);
    if (has('schedule')) want.add('schedule');
    if (has('blog')) want.add('blog');

    let html = '', keys = [];
    ORDER.forEach(slot => {
      if (slot === '*novas') {   // seções criadas no painel entram antes do contato
        [...want].filter(id => !KNOWN.has(id)).forEach(id => {
          const q = S.sections[id] || 1;
          for (let i = 0; i < q; i++) { const k = `${id}-${i}`; keys.push(k); html += block(id, ctx, i, k); }
        });
        return;
      }
      const [id, n] = slot.split('#');
      if (!want.has(id)) return;
      if (id === 'cta') {
        const q = S.sections.cta || 0;
        if (+n < q) { const k = `cta-${n}`; keys.push(k); html += block('cta', ctx, +n, k); }
        return;
      }
      const q = C.sections.find(s => s.id === id) ? (S.sections[id] || 0) : 1;
      for (let i = 0; i < Math.max(1, q); i++) { const k = `${id}-${i}`; keys.push(k); html += block(id, ctx, i, k); }
    });
    if (!keys.length) html = '<div class="empty">adicione seções para ver seu site nascer</div>';
    if (has('whats')) html += '<div class="fab" aria-hidden="true"></div>';

    const wrap = `<div class="wfi ${has('anim') ? 'anim' : ''}" style="--acc:${pal.accent}">${html}</div>`;
    body.innerHTML = wrap;
    // anima blocos novos e rola até o primeiro
    const fresh = keys.filter(k => !prevKeys.has(k));
    if (!firstPaint && fresh.length) {
      let first = null;
      fresh.forEach(k => { const el = $(`[data-key="${k}"]`, body); if (el) { el.classList.add('enter'); first = first || el; } });
      if (first) body.scrollTop = Math.max(0, first.offsetTop - 30);
    }
    prevKeys = new Set(keys); firstPaint = false;

    const slug = (S.biz || 'seunegocio').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'seunegocio';
    $('#pvUrl').textContent = `${slug}.com.br`;
    const serp = $('#pvSerp');
    serp.hidden = !has('seo');
    if (has('seo')) serp.innerHTML = `<small>${slug}.com.br</small><b>${esc(S.biz || 'Seu Negócio')} — site oficial</b><p>Conheça nossos serviços, veja avaliações e fale com a gente pelo WhatsApp.</p>`;
  }

  /* ---------- preço animado ---------- */
  let shown = 0, raf;
  function tweenPrice(to) {
    cancelAnimationFrame(raf);
    const from = shown, t0 = performance.now(), dur = motion() ? 450 : 0;
    const step = now => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      shown = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      $('#pvPrice').textContent = BRL.format(shown);
      $('#cbPrice').textContent = BRL.format(shown);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const p = $('#pvPrice'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump');
  }

  function renderReceipt(r) {
    const groups = {};
    r.lines.forEach(l => (groups[l.g] = groups[l.g] || []).push(l));
    const d = new Date();
    $('#receipt').innerHTML = `
      <h4><span>ORÇAMENTO</span><span>${d.toLocaleDateString('pt-BR')}</span></h4>
      <ul>${Object.entries(groups).map(([g, ls]) => `<li class="grp">${g}</li>` + ls.map(l => `<li><span>${esc(l.l)}</span><span>${BRL.format(l.p)}</span></li>`).join('')).join('')}</ul>
      <div class="tot"><div><small>total estimado</small><strong>${BRL.format(r.total)}</strong></div>
        <div style="text-align:right"><small>ou ${C.installments}x de</small><b>${BRL2.format(r.total / C.installments)}</b></div></div>
      <p class="note">Prazo estimado: ~${r.days} dias úteis${r.monthly ? ` · Manutenção: ${BRL.format(r.monthly)}/mês` : ''}</p>`;
  }

  const pvBar = makeBar($('#pvBar'), 16);
  function update(opts = {}) {
    if (opts.options !== false) { renderTypes(); renderPalette(); renderSections(); renderFeatures(); renderExtras(); }
    renderPreview();
    const r = calc();
    tweenPrice(r.total);
    $('#pvInst').textContent = `ou ${C.installments}x de ${BRL2.format(r.total / C.installments)}`;
    $('#pvDays').textContent = `~${r.days} dias`;
    $('#pvPct').textContent = r.pct; setBar(pvBar, r.pct);
    renderReceipt(r);
    save();
  }

  /* ---------- eventos ---------- */
  $('#bOptions').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.type && b.dataset.type !== S.type) {
      const nt = b.dataset.type;
      const keep = {};
      Object.entries(S.sections).forEach(([k, v]) => { const s = C.sections.find(x => x.id === k); if (v && s && s.types.includes(nt)) keep[k] = v; });
      S.type = nt; S.pages = 0;
      S.sections = Object.keys(keep).length >= 2 ? keep : { ...typeById(nt).defaults };
      prevKeys = new Set(); // anima tudo de novo
    } else if (b.dataset.pal) {
      S.palette = +b.dataset.pal;
    } else if (b.dataset.pg) {
      const p = T().pages; S.pages = Math.max(0, Math.min(p.max - p.included, S.pages + +b.dataset.pg));
    } else if (b.dataset.sq) {
      const s = C.sections.find(x => x.id === b.dataset.sq);
      S.sections[s.id] = Math.max(0, Math.min(s.max, (S.sections[s.id] || 0) + +b.dataset.d));
      if (!S.sections[s.id]) delete S.sections[s.id];
    } else if (b.dataset.ft) {
      const id = b.dataset.ft; S.features = S.features.includes(id) ? S.features.filter(x => x !== id) : [...S.features, id];
    } else if (b.dataset.ex) {
      const id = b.dataset.ex; S.extras = S.extras.includes(id) ? S.extras.filter(x => x !== id) : [...S.extras, id];
    } else return;
    update();
  });

  const bizIn = $('#bizName');
  bizIn.value = S.biz;
  bizIn.addEventListener('input', () => { S.biz = bizIn.value.trim(); update({ options: false }); });

  $('#resetBtn').addEventListener('click', () => { S = fresh(firstType()); bizIn.value = ''; prevKeys = new Set(); update(); $('#orcamento').scrollIntoView(); });

  $$('.device-toggle .chip').forEach(ch => ch.addEventListener('click', () => {
    $$('.device-toggle .chip').forEach(c => c.classList.toggle('on', c === ch));
    $('#browser').classList.toggle('mobile', ch.dataset.device === 'mobile');
  }));

  // prévia em tela cheia no celular
  const pv = $('#bPreview');
  function openPreview() { pv.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closePreview() { pv.classList.remove('open'); document.body.style.overflow = ''; }
  $('#cbPreview').addEventListener('click', openPreview);
  $('#pvClose').addEventListener('click', closePreview);

  // barra fixa aparece quando o orçamento está na tela
  const cartbar = $('#cartbar');
  new IntersectionObserver(es => es.forEach(e => {
    cartbar.classList.toggle('show', e.isIntersecting);
    document.body.classList.toggle('has-cart', e.isIntersecting);
  }), { rootMargin: '0px 0px -40% 0px' }).observe($('#bOptions'));

  // envio pelo WhatsApp
  $('#sendForm').addEventListener('submit', e => {
    e.preventDefault();
    const r = calc(), t = T();
    const name = $('#clientName').value.trim(), note = $('#clientNote').value.trim();
    const secs = r.lines.filter(l => l.g === 'Seções').map(l => l.short);
    const feats = r.lines.filter(l => l.g === 'Funcionalidades').map(l => l.l);
    const extras = r.lines.filter(l => l.g === 'Extras').map(l => l.l).concat(r.monthly ? ['Manutenção mensal'] : []);
    const out = [`Olá, Eduardo! Sou ${name} e montei um orçamento pelo seu link da bio.`, ''];
    out.push(`*Projeto:* ${t.name}${t.pages ? ` (${t.pages.included + S.pages} páginas)` : ''}`);
    if (S.biz) out.push(`*Negócio:* ${S.biz}`);
    out.push(`*Cor da marca:* ${C.palettes[S.palette].name}`);
    if (secs.length) out.push(`*Seções:* ${secs.join(', ')}`);
    if (feats.length) out.push(`*Funcionalidades:* ${feats.join(', ')}`);
    if (extras.length) out.push(`*Extras:* ${extras.join(', ')}`);
    out.push('', `*Estimativa:* ${BRL.format(r.total)} (ou ${C.installments}x de ${BRL2.format(r.total / C.installments)})`);
    if (r.monthly) out.push(`*Manutenção:* ${BRL.format(r.monthly)}/mês`);
    out.push(`*Prazo estimado:* ~${r.days} dias úteis`);
    if (note) out.push('', `*Observações:* ${note}`);
    const msg = out.join('\n');
    window.open(waLink(msg), '_blank', 'noopener');   // abre primeiro (evita bloqueio de pop-up)

    // registra o orçamento no painel /admin/ (não bloqueia o envio)
    const lead = {
      name, note, phone: $('#clientPhone').value.trim(), website: $('#clientWebsite').value,
      biz: S.biz, type: t.name, pages: t.pages ? t.pages.included + S.pages : null,
      palette: C.palettes[S.palette].name, sections: secs, features: feats, extras,
      total: r.total, monthly: r.monthly, days: r.days
    };
    try {
      fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead), keepalive: true })
        .catch(() => {});
    } catch {}
  });

  update();
})();
