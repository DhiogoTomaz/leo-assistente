/* Site do Léo em leoassistente.com (Cloudflare Workers com arquivos estáticos, plano gratuito).
   Só faz três coisas antes de entregar o arquivo:
   1. www.leoassistente.com e o endereço *.workers.dev mandam para https://leoassistente.com (um endereço só).
   2. Acrescenta cabeçalhos de segurança.
   3. Entrega os arquivos publicados (pasta _site, montada pelo workflow site.yml). */

export const DOMINIO = 'leoassistente.com';

const SEGURANCA = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
};

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.hostname !== DOMINIO && u.hostname !== 'localhost') {
      u.protocol = 'https:';
      u.hostname = DOMINIO;
      u.port = '';
      return new Response(null, { status: 301, headers: { Location: u.href, ...SEGURANCA } });
    }
    const r = await env.ASSETS.fetch(req);
    const res = new Response(r.body, r);
    for (const [k, v] of Object.entries(SEGURANCA)) if (!res.headers.has(k)) res.headers.set(k, v);
    return res;
  },
};
