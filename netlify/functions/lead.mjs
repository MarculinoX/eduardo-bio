// Recebe um orçamento enviado pela página (botão "Enviar pelo WhatsApp")
// e guarda no Netlify Blobs, para aparecer no painel /admin/.
import { getStore } from '@netlify/blobs';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
const str = (v, max) => String(v ?? '').trim().slice(0, max);
const num = v => (Number.isFinite(+v) ? Math.max(0, Math.round(+v)) : 0);
const arr = (v, items, max) => (Array.isArray(v) ? v.slice(0, items).map(x => str(x, max)).filter(Boolean) : []);

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'método não permitido' }, 405);

  const raw = await req.text();
  if (raw.length > 10000) return json({ error: 'muito grande' }, 413);
  let d;
  try { d = JSON.parse(raw); } catch { return json({ error: 'json inválido' }, 400); }

  // campo invisível preenchido = robô: responde ok e descarta
  if (d.website) return json({ ok: true });

  const name = str(d.name, 60);
  if (!name) return json({ error: 'nome obrigatório' }, 400);

  const createdAt = new Date().toISOString();
  const id = `${createdAt.replace(/[:.]/g, '-')}-${Math.random().toString(36).slice(2, 8)}`;
  const lead = {
    id, createdAt, status: 'novo', obs: '',
    name,
    phone: str(d.phone, 25),
    note: str(d.note, 400),
    biz: str(d.biz, 40),
    type: str(d.type, 40),
    pages: d.pages ? num(d.pages) : null,
    palette: str(d.palette, 20),
    sections: arr(d.sections, 40, 60),
    features: arr(d.features, 40, 60),
    extras: arr(d.extras, 40, 60),
    total: num(d.total),
    monthly: num(d.monthly),
    days: num(d.days)
  };

  await getStore({ name: 'leads', consistency: 'strong' }).setJSON(id, lead);
  return json({ ok: true, id });
};

export const config = { path: '/api/lead' };
