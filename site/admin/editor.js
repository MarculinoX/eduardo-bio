/* Editor do site — mesma senha do painel. Salva em /api/conteudo (Netlify Blobs).
   Os formulários são montados a partir do SCHEMA abaixo. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = o => JSON.parse(JSON.stringify(o));

  /* ---------- campos ---------- */
  const F = (name, label, widget = 'string', o = {}) => ({ name, label, widget, ...o });
  const TYPES = [{ v: 'bio', t: 'Página de links' }, { v: 'landing', t: 'Landing page' }, { v: 'site', t: 'Site institucional' }];

  const SCHEMA = [
    { id: 'geral', label: 'Geral e topo', fields: [
      F('whatsapp', 'WhatsApp', 'string', { hint: 'Só números, com 55 e DDD. Ex.: 5588997054523' }),
      F('instagram', 'Instagram', 'string', { hint: 'Sem o @' }),
      F('status', 'Selo do topo', 'string', { hint: 'Ex.: agenda aberta' }),
      F('foto', 'Sua foto', 'image'),
      F('hero', 'Topo da página', 'object', { fields: [
        F('boot', 'Linhas do terminal', 'list', { summary: '{{texto}} {{status}}', fields: [
          F('texto', 'Texto'), F('status', 'Resultado (em destaque)')] }),
        F('chamada', 'Frase acima do título'),
        F('titulo', 'Título', 'string', { hint: 'Use *palavra* para destacar em verde' }),
        F('texto', 'Texto de apresentação', 'text', { hint: 'Use **palavra** para negrito' }),
        F('botao', 'Botão principal'),
        F('botao_whatsapp', 'Botão do WhatsApp'),
        F('mensagem_whatsapp', 'Mensagem pronta do WhatsApp', 'text'),
        F('etiquetas', 'Etiquetas na foto (até 2)', 'list', { max: 2 })] }),
      F('faixa', 'Faixa animada (itens)', 'list'),
      F('orcamento', 'Textos do orçamento', 'object', { fields: [
        F('titulo', 'Título', 'text', { hint: 'Use *frase* para destacar em verde' }),
        F('texto', 'Texto', 'text'),
        F('aviso', 'Aviso abaixo do botão', 'text')] }),
      F('final', 'Chamada final', 'object', { fields: [
        F('titulo', 'Título', 'text'),
        F('botao', 'Botão principal'),
        F('botao_whatsapp', 'Botão do WhatsApp'),
        F('mensagem_whatsapp', 'Mensagem pronta do WhatsApp', 'text')] })
    ] },

    { id: 'servicos', label: 'Serviços', fields: [
      F('titulo', 'Título da seção', 'text'),
      F('items', 'Cards', 'list', { summary: '{{titulo}}', fields: [
        F('icone', 'Ícone', 'string', { hint: 'Um símbolo curto. Ex.: </>  ↗  ⌕  ▦' }),
        F('titulo', 'Título'),
        F('texto', 'Texto', 'text'),
        F('acao', 'O link leva para', 'select', { options: [{ v: 'orcamento', t: 'Montar orçamento' }, { v: 'portfolio', t: 'Portfólio' }, { v: 'whatsapp', t: 'WhatsApp' }] }),
        F('link_texto', 'Texto do link'),
        F('mensagem', 'Mensagem do WhatsApp (se o link for WhatsApp)', 'text')] })
    ] },

    { id: 'portfolio', label: 'Portfólio', fields: [
      F('titulo', 'Título da seção'),
      F('items', 'Trabalhos', 'list', { summary: '{{title}} · {{cat}}', fields: [
        F('cat', 'Tipo', 'select', { options: [{ v: 'social', t: 'Arte para redes sociais' }, { v: 'site', t: 'Site' }] }),
        F('title', 'Título'),
        F('tag', 'Etiqueta', 'string', { hint: 'Ex.: Carrossel • Tipografia' }),
        F('accent', 'Cor de destaque', 'color', { def: '#00E57A', hint: 'Usada no card quando não há imagem' }),
        F('img', 'Imagem da arte (redes sociais)', 'image'),
        F('url', 'Endereço do site', 'string', { hint: 'Sites: abre ao vivo no visualizador' }),
        F('thumb', 'Miniatura do card (sites, opcional)', 'image'),
        F('shots_desktop', 'Print da página inteira — desktop', 'image', { hint: 'Use quando o site não abre dentro de outra página' }),
        F('shots_mobile', 'Print da página inteira — celular', 'image'),
        F('client', 'Cliente'),
        F('year', 'Ano'),
        F('desc', 'Descrição', 'text'),
        F('services', 'Entregas', 'list'),
        F('budget', '"Quero um assim" abre o orçamento em', 'select', { options: [{ v: '', t: '—' }, ...TYPES] }),
        F('slot', 'Card "o próximo pode ser o seu"', 'boolean')] })
    ] },

    { id: 'processo', label: 'Como funciona', fields: [
      F('titulo', 'Título da seção', 'text'),
      F('items', 'Fases', 'list', { summary: '{{titulo}}', fields: [F('titulo', 'Título'), F('texto', 'Texto', 'text')] })
    ] },

    { id: 'faq', label: 'Dúvidas', fields: [
      F('titulo', 'Título da seção'),
      F('items', 'Perguntas', 'list', { summary: '{{pergunta}}', fields: [F('pergunta', 'Pergunta'), F('resposta', 'Resposta', 'text')] })
    ] },

    { id: 'orcamento', label: 'Preços do orçamento', fields: [
      F('installments', 'Parcelas exibidas', 'number', { int: true }),
      F('expressMultiplier', 'Multiplicador da entrega expressa', 'number', { step: 0.05, hint: '1.25 = +25%' }),
      F('types', 'Tipos de projeto', 'list', { summary: '{{name}} — R$ {{price}}', fields: [
        F('id', 'Código', 'string', { hint: 'Sem espaços. Usado pelas seções (bio, landing, site)' }),
        F('name', 'Nome'), F('tag', 'Etiqueta'), F('desc', 'Descrição', 'text'),
        F('price', 'Preço base (R$)', 'number', { int: true }),
        F('days', 'Prazo base (dias úteis)', 'number', { step: 0.5 }),
        F('base', 'Blocos sempre inclusos', 'list', { hint: 'Ex.: hero, footer (ou links, footer)' }),
        F('defaults', 'Seções já marcadas ao escolher', 'list', { hint: 'Códigos das seções' }),
        F('pages_included', 'Páginas inclusas', 'number', { int: true, def: 0, hint: '0 = página única' }),
        F('pages_extraPrice', 'Preço por página extra', 'number', { int: true, def: 0 }),
        F('pages_extraDays', 'Dias por página extra', 'number', { step: 0.5, def: 0 }),
        F('pages_max', 'Máximo de páginas', 'number', { int: true, def: 0 })] }),
      F('sections', 'Seções', 'list', { summary: '{{name}} — R$ {{price}}', fields: [
        F('id', 'Código', 'string', { hint: 'Sem espaços. Com desenho próprio na prévia: about, services, portfolio, testimonials, numbers, pricing, video, team, faq, cta, contact' }),
        F('name', 'Nome'), F('desc', 'Descrição'),
        F('price', 'Preço (R$)', 'number', { int: true }),
        F('days', 'Dias úteis', 'number', { step: 0.25 }),
        F('max', 'Quantidade máxima', 'number', { int: true, def: 1 }),
        F('types', 'Aparece em', 'multi', { options: TYPES })] }),
      F('features', 'Funcionalidades', 'list', { summary: '{{name}} — R$ {{price}}', fields: [
        F('id', 'Código', 'string', { hint: 'Com efeito na prévia: whats, form, maps, anim, seo, pixel, schedule, blog, lang, cms' }),
        F('name', 'Nome'), F('desc', 'Descrição'),
        F('price', 'Preço (R$)', 'number', { int: true }),
        F('days', 'Dias úteis', 'number', { step: 0.25 }),
        F('icon', 'Ícone'),
        F('types', 'Aparece em', 'multi', { options: TYPES })] }),
      F('extras', 'Extras', 'list', { summary: '{{name}}', fields: [
        F('id', 'Código', 'string', { hint: 'express e care têm regras especiais' }),
        F('name', 'Nome'), F('desc', 'Descrição'), F('icon', 'Ícone'),
        F('price', 'Preço (R$)', 'number', { int: true, def: 0 }),
        F('days', 'Dias úteis', 'number', { step: 0.25, def: 0 }),
        F('multiplier', 'É a entrega expressa (multiplica o total)', 'boolean'),
        F('monthly', 'Valor mensal (R$)', 'number', { int: true, def: 0, hint: 'Para serviços mensais, como manutenção' })] }),
      F('palettes', 'Cores da prévia', 'list', { summary: '{{name}} {{accent}}', fields: [
        F('name', 'Nome'), F('accent', 'Cor', 'color', { def: '#00E57A' })] })
    ] }
  ];
  const IDS = SCHEMA.map(s => s.id);

  /* ---------- estado ---------- */
  let data = null, saved = '', current = 'geral', loading = null;
  const dirty = () => !!data && JSON.stringify(data) !== saved;
  window.EM_EDITOR = { dirty };

  const api = async (method, path, body, type) => {
    const res = await fetch(path, {
      method,
      headers: { Authorization: `Bearer ${EM_ADMIN.pass()}`, ...(type ? { 'Content-Type': type } : {}) },
      body
    });
    let out = null;
    try { out = await res.json(); } catch {}
    if (res.status === 401) { EM_ADMIN.expired(); throw new Error('sessão expirada'); }
    if (!res.ok) throw new Error((out && out.error) || `erro ${res.status}`);
    return out;
  };

  function state(msg, cls = '') {
    const el = $('#edState');
    el.textContent = msg; el.className = 'ed-state ' + cls;
    $('#edSave').disabled = !dirty();
  }
  const touch = () => state(dirty() ? 'alterações não salvas' : 'tudo salvo', dirty() ? 'warn' : 'ok');

  async function original(id) {
    const r = await fetch(`../content/${id}.json`, { cache: 'no-cache' });
    if (!r.ok) throw new Error(`content/${id}.json: ${r.status}`);
    return r.json();
  }

  async function load() {
    state('carregando...');
    const r = await fetch('/api/conteudo', { cache: 'no-store' });
    const stored = r.ok ? await r.json() : null;
    const out = {};
    await Promise.all(IDS.map(async id => {
      out[id] = stored && stored[id] && typeof stored[id] === 'object' ? stored[id] : await original(id);
    }));
    data = out; saved = JSON.stringify(data);
    $('#edHint').textContent = stored && stored.atualizado
      ? `Última publicação pelo painel: ${new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(stored.atualizado))}.`
      : 'Ainda não houve publicação pelo painel: mostrando o conteúdo original do site.';
    renderTabs(); renderForm(); touch();
  }

  /* ---------- abas e formulário ---------- */
  function renderTabs() {
    $('#edTabs').innerHTML = SCHEMA.map(s =>
      `<button type="button" class="chip${s.id === current ? ' on' : ''}" data-sec="${s.id}">${esc(s.label)}</button>`).join('');
  }
  $('#edTabs').addEventListener('click', e => {
    const b = e.target.closest('[data-sec]'); if (!b) return;
    current = b.dataset.sec; renderTabs(); renderForm();
  });

  function renderForm() {
    const sec = SCHEMA.find(s => s.id === current);
    const form = $('#edForm');
    form.innerHTML = '';
    sec.fields.forEach(f => form.appendChild(field(f, data[current])));
  }

  const blank = f => {
    if (f.def !== undefined) return f.def;
    if (f.widget === 'list' || f.widget === 'multi') return [];
    if (f.widget === 'boolean') return false;
    if (f.widget === 'number') return 0;
    if (f.widget === 'object') return newItem(f.fields);
    if (f.widget === 'select') return f.options[0].v;
    return '';
  };
  const newItem = fields => Object.fromEntries(fields.map(f => [f.name, blank(f)]));
  const summary = (tpl, o) => tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => o[k] ?? '').trim() || '(sem título)';

  function wrap(f, inner, cls = '') {
    const el = document.createElement('div');
    el.className = 'ed-field ' + cls;
    el.innerHTML = `<span class="ed-label">${esc(f.label)}</span>${f.hint ? `<small class="ed-hint">${esc(f.hint)}</small>` : ''}`;
    if (typeof inner === 'string') el.insertAdjacentHTML('beforeend', inner); else el.appendChild(inner);
    return el;
  }

  // cria o campo f, lendo e gravando em obj[f.name]
  function field(f, obj) {
    const v = obj[f.name];
    switch (f.widget) {
      case 'text': {
        const el = wrap(f, `<textarea rows="3">${esc(v ?? '')}</textarea>`);
        $('textarea', el).addEventListener('input', e => { obj[f.name] = e.target.value; changed(); });
        return el;
      }
      case 'number': {
        const el = wrap(f, `<input type="number" step="${f.int ? 1 : (f.step || 'any')}" value="${esc(v ?? '')}">`, 'short');
        $('input', el).addEventListener('input', e => {
          const n = e.target.value === '' ? 0 : Number(e.target.value);
          obj[f.name] = f.int ? Math.round(n) : n; changed();
        });
        return el;
      }
      case 'boolean': {
        const el = document.createElement('label');
        el.className = 'ed-field ed-check';
        el.innerHTML = `<input type="checkbox"${v ? ' checked' : ''}> <span>${esc(f.label)}</span>`;
        $('input', el).addEventListener('change', e => { obj[f.name] = e.target.checked; changed(); });
        return el;
      }
      case 'select': {
        const el = wrap(f, `<select>${f.options.map(o => `<option value="${esc(o.v)}"${(v ?? '') === o.v ? ' selected' : ''}>${esc(o.t)}</option>`).join('')}</select>`, 'short');
        $('select', el).addEventListener('change', e => { obj[f.name] = e.target.value; changed(); });
        return el;
      }
      case 'multi': {
        const cur = Array.isArray(v) ? v : [];
        const el = wrap(f, `<div class="ed-multi">${f.options.map(o =>
          `<label><input type="checkbox" value="${esc(o.v)}"${cur.includes(o.v) ? ' checked' : ''}> ${esc(o.t)}</label>`).join('')}</div>`);
        el.addEventListener('change', () => {
          obj[f.name] = [...el.querySelectorAll('input:checked')].map(i => i.value); changed();
        });
        return el;
      }
      case 'color': {
        const hex = /^#[0-9a-f]{6}$/i.test(v || '') ? v : (f.def || '#000000');
        const el = wrap(f, `<div class="ed-color"><input type="color" value="${esc(hex)}"><input type="text" value="${esc(v ?? '')}" maxlength="9"></div>`, 'short');
        const [pick, txt] = el.querySelectorAll('input');
        pick.addEventListener('input', () => { txt.value = pick.value; obj[f.name] = pick.value; changed(); });
        txt.addEventListener('input', () => { obj[f.name] = txt.value; if (/^#[0-9a-f]{6}$/i.test(txt.value)) pick.value = txt.value; changed(); });
        return el;
      }
      case 'image': return imageField(f, obj);
      case 'object': {
        if (!obj[f.name] || typeof obj[f.name] !== 'object') obj[f.name] = newItem(f.fields);
        const box = document.createElement('fieldset');
        box.className = 'ed-group';
        box.innerHTML = `<legend>${esc(f.label)}</legend>`;
        f.fields.forEach(sub => box.appendChild(field(sub, obj[f.name])));
        return box;
      }
      case 'list': return f.fields ? objectList(f, obj) : stringList(f, obj);
      default: {
        const el = wrap(f, `<input type="text" value="${esc(v ?? '')}">`);
        $('input', el).addEventListener('input', e => { obj[f.name] = e.target.value; changed(); });
        return el;
      }
    }
  }

  // lista de textos simples (faixa, etiquetas, entregas...)
  function stringList(f, obj) {
    if (!Array.isArray(obj[f.name])) obj[f.name] = [];
    const arr = obj[f.name];
    const el = wrap(f, '<div class="ed-strs"></div><button type="button" class="ed-add">+ adicionar</button>');
    const box = $('.ed-strs', el), add = $('.ed-add', el);
    const draw = () => {
      box.innerHTML = arr.map((s, i) => `<div class="ed-str" data-i="${i}">
        <input type="text" value="${esc(s)}">
        <button type="button" data-a="up" title="Subir" ${i ? '' : 'disabled'}>↑</button>
        <button type="button" data-a="down" title="Descer" ${i < arr.length - 1 ? '' : 'disabled'}>↓</button>
        <button type="button" data-a="del" title="Remover">×</button></div>`).join('');
      add.hidden = !!f.max && arr.length >= f.max;
    };
    box.addEventListener('input', e => { arr[+e.target.closest('.ed-str').dataset.i] = e.target.value; changed(); });
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const i = +b.closest('.ed-str').dataset.i;
      move(arr, i, b.dataset.a); draw(); changed();
    });
    add.addEventListener('click', () => { arr.push(''); draw(); changed(); box.lastElementChild?.querySelector('input').focus(); });
    draw();
    return el;
  }

  // lista de itens com vários campos (cards, trabalhos, preços...)
  function objectList(f, obj) {
    if (!Array.isArray(obj[f.name])) obj[f.name] = [];
    const arr = obj[f.name];
    const box = document.createElement('fieldset');
    box.className = 'ed-group';
    box.innerHTML = `<legend>${esc(f.label)} <small>(${arr.length})</small></legend>`;
    const list = document.createElement('div');
    list.className = 'ed-items';
    const add = document.createElement('button');
    add.type = 'button'; add.className = 'ed-add'; add.textContent = '+ adicionar item';
    box.append(list, add);
    const open = new Set();

    const draw = () => {
      $('legend small', box).textContent = `(${arr.length})`;
      list.innerHTML = '';
      arr.forEach((item, i) => {
        const d = document.createElement('details');
        d.className = 'ed-item';
        d.open = open.has(item);
        d.innerHTML = `<summary><span class="ed-sum">${esc(summary(f.summary, item))}</span>
          <span class="ed-ctl">
            <button type="button" data-a="up" title="Subir" ${i ? '' : 'disabled'}>↑</button>
            <button type="button" data-a="down" title="Descer" ${i < arr.length - 1 ? '' : 'disabled'}>↓</button>
            <button type="button" data-a="dup" title="Duplicar">⧉</button>
            <button type="button" data-a="del" title="Remover">×</button>
          </span></summary>`;
        const body = document.createElement('div');
        body.className = 'ed-item-body';
        f.fields.forEach(sub => body.appendChild(field(sub, item)));
        d.appendChild(body);
        d.addEventListener('toggle', () => { d.open ? open.add(item) : open.delete(item); });
        body.addEventListener('input', () => { $('.ed-sum', d).textContent = summary(f.summary, item); });
        body.addEventListener('change', () => { $('.ed-sum', d).textContent = summary(f.summary, item); });
        $('.ed-ctl', d).addEventListener('click', e => {
          const b = e.target.closest('button'); if (!b) return;
          e.preventDefault();
          if (b.dataset.a === 'del' && !confirm(`Remover "${summary(f.summary, item)}"?`)) return;
          if (b.dataset.a === 'dup') { const c = clone(item); arr.splice(i + 1, 0, c); open.add(c); }
          else move(arr, i, b.dataset.a);
          draw(); changed();
        });
        list.appendChild(d);
      });
    };
    add.addEventListener('click', () => {
      const it = newItem(f.fields); arr.push(it); open.add(it); draw(); changed();
      list.lastElementChild?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    draw();
    return box;
  }

  function move(arr, i, a) {
    if (a === 'up' && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    if (a === 'down' && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    if (a === 'del') arr.splice(i, 1);
  }

  /* ---------- imagens ---------- */
  const src = p => !p ? '' : /^(https?:)?\/\//.test(p) || p.startsWith('/') ? p : '../' + p;

  function imageField(f, obj) {
    const el = wrap(f, `<div class="ed-img">
      <div class="ed-thumb"></div>
      <div class="ed-img-side">
        <input type="text" placeholder="sem imagem" aria-label="Endereço da imagem">
        <div class="ed-img-btns">
          <label class="btn small ghost">enviar imagem<input type="file" accept="image/*" hidden></label>
          <button type="button" class="ed-link" data-a="clear">remover</button>
        </div>
        <small class="ed-img-msg"></small>
      </div></div>`);
    const txt = $('input[type=text]', el), file = $('input[type=file]', el), msg = $('.ed-img-msg', el), th = $('.ed-thumb', el);
    const show = () => {
      txt.value = obj[f.name] || '';
      th.innerHTML = obj[f.name] ? `<img src="${esc(src(obj[f.name]))}" alt="">` : '<span>sem<br>imagem</span>';
      const im = $('img', th);
      if (im) im.onerror = () => { th.innerHTML = '<span>imagem não<br>encontrada</span>'; };
    };
    txt.addEventListener('change', () => { obj[f.name] = txt.value.trim(); show(); changed(); });
    $('[data-a=clear]', el).addEventListener('click', () => { obj[f.name] = ''; show(); changed(); });
    file.addEventListener('change', async () => {
      const fl = file.files[0]; file.value = '';
      if (!fl) return;
      msg.textContent = 'enviando...';
      try {
        const blob = await shrink(fl);
        const r = await api('POST', `/api/upload?nome=${encodeURIComponent(fl.name)}`, blob, blob.type);
        obj[f.name] = r.url; show(); changed();
        msg.textContent = 'enviada. Clique em "Salvar e publicar" para aparecer no site.';
      } catch (err) { msg.textContent = 'Erro: ' + err.message; }
    });
    show();
    return el;
  }

  // fotos muito pesadas são reduzidas no navegador antes do envio (limite da Netlify ~5 MB)
  async function shrink(fl) {
    const LIMIT = 5 * 1024 * 1024;
    if (fl.size <= LIMIT || !/^image\/(jpeg|png|webp)$/.test(fl.type)) return fl;
    const img = await createImageBitmap(fl);
    let scale = Math.min(1, 2400 / img.width);
    for (let q = 0.88; ; q -= 0.12) {
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q));
      if (b.size <= LIMIT || q < 0.5) return b;
      scale *= 0.85;
    }
  }

  /* ---------- salvar ---------- */
  function changed() { touch(); }

  $('#edSave').addEventListener('click', async () => {
    $('#edSave').disabled = true;
    state('publicando...');
    try {
      const body = JSON.stringify(data);
      const r = await api('PUT', '/api/conteudo', body, 'application/json');
      saved = body;
      $('#edHint').textContent = `Publicado em ${new Intl.DateTimeFormat('pt-BR', { timeStyle: 'short' }).format(new Date(r.atualizado))}. Recarregue o site para ver.`;
      state('publicado no site ✓', 'ok');
    } catch (err) { state('Erro ao salvar: ' + err.message, 'err'); }
  });

  $('#edReset').addEventListener('click', async () => {
    const sec = SCHEMA.find(s => s.id === current);
    if (!confirm(`Voltar "${sec.label}" para o conteúdo original? Fica valendo depois de "Salvar e publicar".`)) return;
    try { data[current] = await original(current); renderForm(); touch(); }
    catch (err) { state('Erro: ' + err.message, 'err'); }
  });

  window.addEventListener('beforeunload', e => { if (dirty()) { e.preventDefault(); e.returnValue = ''; } });

  document.addEventListener('adm:editor', () => {
    if (data || loading) return;
    loading = load().catch(err => state('Não foi possível carregar: ' + err.message, 'err')).finally(() => { loading = null; });
  });
})();
