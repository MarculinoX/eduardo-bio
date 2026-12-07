/* Painel de orçamentos — lê e atualiza /api/leads (Netlify Function) */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const DT = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  const KEY = 'em-admin';
  const STATUS = { novo: 'novo', contato: 'em contato', fechado: 'fechado', perdido: 'perdido' };

  let pass = sessionStorage.getItem(KEY) || '';
  let leads = [], filter = '', query = '';

  async function api(method = 'GET', id = '', body) {
    const res = await fetch('/api/leads' + (id ? `?id=${encodeURIComponent(id)}` : ''), {
      method,
      headers: { Authorization: `Bearer ${pass}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
    let data = null;
    try { data = await res.json(); } catch {}
    if (!res.ok) { const e = new Error((data && data.error) || `erro ${res.status}`); e.status = res.status; throw e; }
    return data;
  }

  /* ---------- login ---------- */
  function showDash(on) {
    $('#login').hidden = on; $('#dash').hidden = !on;
    if (on) document.dispatchEvent(new CustomEvent('adm:login'));
  }
  // compartilhado com editor.js (mesma senha para orçamentos e edição do site)
  window.EM_ADMIN = {
    pass: () => pass,
    expired() { $('#logout').click(); $('#loginErr').textContent = 'Sessão expirada. Entre de novo.'; }
  };

  /* ---------- abas: orçamentos | editar site ---------- */
  function view(v) {
    $$('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === v));
    $('#viewLeads').hidden = v !== 'leads';
    $('#viewEditor').hidden = v !== 'editor';
    if (v === 'editor') document.dispatchEvent(new CustomEvent('adm:editor'));
    history.replaceState(null, '', v === 'editor' ? '#editar' : location.pathname);
  }
  $$('[data-view]').forEach(b => b.addEventListener('click', () => view(b.dataset.view)));
  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    pass = $('#pass').value;
    $('#loginErr').textContent = 'verificando...';
    try { leads = await api(); sessionStorage.setItem(KEY, pass); $('#loginErr').textContent = ''; showDash(true); render(); }
    catch (err) { $('#loginErr').textContent = err.status === 401 ? 'Senha incorreta.' : err.message; }
  });
  $('#logout').addEventListener('click', () => {
    if (window.EM_EDITOR && EM_EDITOR.dirty() && !confirm('Há alterações não salvas no site. Sair mesmo assim?')) return;
    sessionStorage.removeItem(KEY); pass = ''; leads = []; $('#pass').value = ''; showDash(false);
  });

  /* ---------- dados ---------- */
  async function load() {
    $('#msg').textContent = 'carregando...';
    try { leads = await api(); $('#msg').textContent = ''; render(); }
    catch (err) {
      if (err.status === 401) { $('#logout').click(); $('#loginErr').textContent = 'Sessão expirada. Entre de novo.'; }
      else $('#msg').textContent = 'Não foi possível carregar: ' + err.message;
    }
  }

  const waNumber = p => {
    let d = String(p || '').replace(/\D/g, '');
    if (d.length === 10 || d.length === 11) d = '55' + d;
    return d.length >= 12 ? d : '';
  };
  const matches = l => {
    if (filter && l.status !== filter) return false;
    if (!query) return true;
    return [l.name, l.biz, l.phone, l.type, l.note, l.obs].join(' ').toLowerCase().includes(query);
  };

  function renderStats() {
    const open = leads.filter(l => l.status === 'novo' || l.status === 'contato');
    const won = leads.filter(l => l.status === 'fechado');
    const month = new Date().toISOString().slice(0, 7);
    const stats = [
      ['ORÇAMENTOS', leads.length, ''],
      ['NOVOS', leads.filter(l => l.status === 'novo').length, 'hl'],
      ['EM ABERTO (R$)', BRL.format(open.reduce((a, l) => a + (l.total || 0), 0)), ''],
      ['FECHADOS (R$)', BRL.format(won.reduce((a, l) => a + (l.total || 0), 0)), 'hl'],
    ];
    const thisMonth = leads.filter(l => (l.createdAt || '').startsWith(month)).length;
    $('#stats').innerHTML = stats.map(([k, v, c]) => `<div class="stat ${c}"><span class="px">${k}</span><strong>${v}</strong></div>`).join('') ;
    $('#stats').title = `${thisMonth} orçamento(s) este mês`;
  }

  function card(l) {
    const wa = waNumber(l.phone);
    const tags = [
      ...(l.sections || []).map(t => `<span class="tag">${esc(t)}</span>`),
      ...(l.features || []).map(t => `<span class="tag f">${esc(t)}</span>`),
      ...(l.extras || []).map(t => `<span class="tag x">${esc(t)}</span>`)
    ].join('');
    const meta = [
      ['prazo', l.days ? `~${l.days} dias` : '—'],
      l.pages ? ['páginas', l.pages] : null,
      ['cor', l.palette || '—'],
      l.monthly ? ['mensal', BRL.format(l.monthly)] : null,
      ['telefone', l.phone || '—']
    ].filter(Boolean).map(([k, v]) => `<div><span>${k}</span>${esc(v)}</div>`).join('');
    return `<article class="lead notch" data-id="${esc(l.id)}" data-status="${esc(l.status)}">
      <div class="lead-head">
        <div>
          <span class="px">${esc(DT.format(new Date(l.createdAt)))} ${l.status === 'novo' ? '<b class="badge">NOVO</b>' : ''}</span>
          <h3>${esc(l.name)}</h3>
          <small>${esc([l.biz, l.type].filter(Boolean).join(' · '))}</small>
        </div>
        <div class="lead-val"><strong>${BRL.format(l.total || 0)}</strong><small>estimativa</small></div>
      </div>
      ${tags ? `<div class="tags">${tags}</div>` : ''}
      <div class="meta">${meta}</div>
      ${l.note ? `<p class="note">${esc(l.note)}</p>` : ''}
      <textarea class="obs" placeholder="anotações internas (salva ao sair do campo)" aria-label="Anotações internas">${esc(l.obs || '')}</textarea>
      <div class="lead-foot">
        <select aria-label="Status">${Object.entries(STATUS).map(([v, t]) => `<option value="${v}" ${l.status === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
        ${wa ? `<a class="btn small" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent(`Olá, ${l.name}! Aqui é o Eduardo, recebi seu orçamento pelo site.`)}">WhatsApp ▸</a>` : ''}
        <button type="button" class="del">apagar</button>
      </div>
    </article>`;
  }

  function render() {
    renderStats();
    const list = leads.filter(matches);
    $('#leads').innerHTML = list.length ? list.map(card).join('')
      : `<div class="empty-adm">${leads.length ? 'Nenhum orçamento com esse filtro.' : 'Nenhum orçamento ainda. Eles aparecem aqui quando alguém clica em "Enviar pelo WhatsApp".'}</div>`;
  }

  /* ---------- ações ---------- */
  const byId = id => leads.find(l => l.id === id);
  $('#leads').addEventListener('change', async e => {
    const el = e.target.closest('select'); if (!el) return;
    const id = el.closest('.lead').dataset.id;
    try { Object.assign(byId(id), await api('PATCH', id, { status: el.value })); render(); }
    catch (err) { $('#msg').textContent = 'Erro ao salvar: ' + err.message; }
  });
  $('#leads').addEventListener('focusout', async e => {
    const el = e.target.closest('.obs'); if (!el) return;
    const id = el.closest('.lead').dataset.id, l = byId(id);
    if (!l || (l.obs || '') === el.value) return;
    try { Object.assign(l, await api('PATCH', id, { obs: el.value })); $('#msg').textContent = 'Anotação salva.'; }
    catch (err) { $('#msg').textContent = 'Erro ao salvar: ' + err.message; }
  });
  $('#leads').addEventListener('click', async e => {
    const el = e.target.closest('.del'); if (!el) return;
    const id = el.closest('.lead').dataset.id, l = byId(id);
    if (!confirm(`Apagar o orçamento de ${l.name}? Não dá para desfazer.`)) return;
    try { await api('DELETE', id); leads = leads.filter(x => x.id !== id); render(); }
    catch (err) { $('#msg').textContent = 'Erro ao apagar: ' + err.message; }
  });

  $$('#filters .chip').forEach(b => b.addEventListener('click', () => {
    filter = b.dataset.st; $$('#filters .chip').forEach(x => x.classList.toggle('on', x === b)); render();
  }));
  $('#search').addEventListener('input', e => { query = e.target.value.trim().toLowerCase(); render(); });
  $('#refresh').addEventListener('click', load);

  $('#csv').addEventListener('click', () => {
    const cols = ['createdAt', 'status', 'name', 'phone', 'biz', 'type', 'pages', 'palette', 'sections', 'features', 'extras', 'total', 'monthly', 'days', 'note', 'obs'];
    const cell = v => `"${String(Array.isArray(v) ? v.join(' | ') : v ?? '').replace(/"/g, '""')}"`;
    const csv = [cols.join(';'), ...leads.filter(matches).map(l => cols.map(c => cell(l[c])).join(';'))].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `orcamentos-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click(); URL.revokeObjectURL(a.href);
  });

  /* ---------- selo "Powered by Netlify": reserva a altura dele no pé da tela ---------- */
  (() => {
    let ro = null, cur = null;
    const fit = () => {
      const h = cur && cur.isConnected && cur.offsetWidth ? Math.ceil(cur.getBoundingClientRect().height) : 0;
      document.documentElement.style.setProperty('--nl', h + 'px');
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

  /* ---------- início ---------- */
  if (pass) { showDash(true); load(); } else showDash(false);
  if (location.hash === '#editar') view('editor');
})();
