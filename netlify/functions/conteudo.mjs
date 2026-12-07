// Conteúdo do site editado pelo painel /admin/ e imagens enviadas por ele.
// Tudo fica no Netlify Blobs. A edição usa a mesma senha dos orçamentos (ADMIN_PASSWORD).
//   GET    /api/conteudo         público: conteúdo salvo (ou null)
//   PUT    /api/conteudo         painel: salva o conteúdo
//   POST   /api/upload?nome=x    painel: envia uma imagem (corpo = bytes)
//   GET    /api/arquivo/:chave   público: serve a imagem
//   DELETE /api/arquivo/:chave   painel: apaga a imagem
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';

const SECOES = ['geral', 'servicos', 'portfolio', 'processo', 'faq', 'orcamento'];
const MAX_CONTEUDO = 400 * 1024;
const MAX_UPLOAD = 5.5 * 1024 * 1024; // limite das funções da Netlify é ~6 MB
const TIPOS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg' };

const store = name => getStore({ name, consistency: 'strong' });
const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }
  });
const hash = s => createHash('sha256').update(String(s)).digest();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const senha = () => process.env.ADMIN_PASSWORD || '';
const autorizado = req => {
  const got = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  return !!senha() && !!got && timingSafeEqual(hash(got), hash(senha()));
};
const slug = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'imagem';

export default async (req) => {
  const url = new URL(req.url);
  const [, , rota, chave] = url.pathname.split('/'); // "", "api", rota, chave
  const m = req.method;

  try {
    /* ----- público ----- */
    if (rota === 'conteudo' && m === 'GET') {
      const dados = await store('site').get('conteudo', { type: 'json' });
      return json(dados ?? null, 200, { 'Cache-Control': 'public, max-age=0, must-revalidate' });
    }
    if (rota === 'arquivo' && chave && m === 'GET') {
      const res = await store('uploads').getWithMetadata(chave, { type: 'arrayBuffer' });
      if (!res) return new Response('Imagem não encontrada', { status: 404 });
      const tipo = (res.metadata && res.metadata.contentType) || 'application/octet-stream';
      return new Response(res.data, {
        headers: {
          'Content-Type': tipo,
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-Content-Type-Options': 'nosniff',
          ...(tipo === 'image/svg+xml' ? { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } : {})
        }
      });
    }

    /* ----- só com a senha do painel ----- */
    if (!senha()) return json({ error: 'Defina a variável ADMIN_PASSWORD na Netlify.' }, 500);
    if (!autorizado(req)) { await sleep(800); return json({ error: 'senha incorreta' }, 401); }

    if (rota === 'conteudo' && m === 'PUT') {
      const raw = await req.text();
      if (raw.length > MAX_CONTEUDO) return json({ error: 'conteúdo grande demais' }, 413);
      let body;
      try { body = JSON.parse(raw); } catch { return json({ error: 'json inválido' }, 400); }
      const dados = { atualizado: new Date().toISOString() };
      for (const s of SECOES) {
        if (body && body[s] && typeof body[s] === 'object' && !Array.isArray(body[s])) dados[s] = body[s];
      }
      await store('site').setJSON('conteudo', dados);
      return json({ ok: true, atualizado: dados.atualizado });
    }

    if (rota === 'upload' && m === 'POST') {
      const tipo = (req.headers.get('content-type') || '').split(';')[0].trim();
      if (!TIPOS[tipo]) return json({ error: 'Formato não aceito. Use JPG, PNG, WEBP, GIF ou SVG.' }, 400);
      const buf = await req.arrayBuffer();
      if (buf.byteLength > MAX_UPLOAD) return json({ error: 'Imagem grande demais (máx. 5 MB).' }, 413);
      const base = slug((url.searchParams.get('nome') || 'imagem').replace(/\.[^.]+$/, ''));
      const k = `${Date.now().toString(36)}-${base}.${TIPOS[tipo]}`;
      await store('uploads').set(k, buf, { metadata: { contentType: tipo } });
      return json({ url: `/api/arquivo/${k}` });
    }

    if (rota === 'arquivo' && chave && m === 'DELETE') {
      await store('uploads').delete(chave);
      return json({ ok: true });
    }

    return json({ error: 'rota não encontrada' }, 404);
  } catch (e) {
    console.error(e);
    return json({ error: 'erro no servidor: ' + e.message }, 500);
  }
};

export const config = { path: ['/api/conteudo', '/api/upload', '/api/arquivo/*'] };
