// API do painel /admin/: listar, atualizar status/observação e apagar orçamentos.
// Protegida pela senha definida na variável de ambiente ADMIN_PASSWORD (Netlify).
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';

const STATUS = ['novo', 'contato', 'fechado', 'perdido'];
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  });
const hash = s => createHash('sha256').update(String(s)).digest();
const sleep = ms => new Promise(r => setTimeout(r, ms));

function authorized(req) {
  const pass = process.env.ADMIN_PASSWORD;
  const got = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  return !!pass && !!got && timingSafeEqual(hash(got), hash(pass));
}

export default async (req) => {
  if (!process.env.ADMIN_PASSWORD) return json({ error: 'Defina a variável ADMIN_PASSWORD na Netlify.' }, 500);
  if (!authorized(req)) { await sleep(800); return json({ error: 'senha incorreta' }, 401); }

  const store = getStore({ name: 'leads', consistency: 'strong' });
  const id = new URL(req.url).searchParams.get('id');

  if (req.method === 'GET') {
    const { blobs } = await store.list();
    const items = await Promise.all(blobs.map(b => store.get(b.key, { type: 'json' })));
    return json(items.filter(Boolean).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  }

  if (req.method === 'PATCH' && id) {
    const lead = await store.get(id, { type: 'json' });
    if (!lead) return json({ error: 'não encontrado' }, 404);
    let body = {};
    try { body = await req.json(); } catch {}
    if (STATUS.includes(body.status)) lead.status = body.status;
    if (typeof body.obs === 'string') lead.obs = body.obs.slice(0, 2000);
    lead.updatedAt = new Date().toISOString();
    await store.setJSON(id, lead);
    return json(lead);
  }

  if (req.method === 'DELETE' && id) {
    await store.delete(id);
    return json({ ok: true });
  }

  return json({ error: 'requisição inválida' }, 400);
};

export const config = { path: '/api/leads' };
