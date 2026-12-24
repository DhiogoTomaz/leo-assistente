/* Servidor de avisos do Léo (Cloudflare Worker, plano gratuito).
   Serve para o lembrete tocar com o Léo fechado. Ele é só um despertador: sabe QUANDO tocar e em qual aparelho,
   nunca O QUE é. O título do compromisso fica guardado no aparelho, e quem monta o aviso é o próprio aparelho.

   Rotas:
     GET  /chave                            -> { chave } pública que o navegador usa para aceitar os avisos
     POST /agendar { id, endereco, horas }  -> troca a lista de horários (ms) daquele aparelho
     POST /apagar  { id }                   -> apaga tudo daquele aparelho

   `id` é sorteado pelo aparelho (256 bits) e funciona como senha. Nada liga o id à conta ou ao nome da pessoa.
   Cada aparelho é um objeto próprio com um alarme no próximo horário. Sem horário futuro, o registro se apaga sozinho.
   A chave que assina os envios (VAPID) nasce aqui dentro na primeira vez e nunca sai do servidor. */

export const MAX_HORAS = 200, DIAS = 15;
const MIN = 60e3, DIA = 864e5;
/* Só serviços de aviso dos navegadores: sem isso o servidor poderia ser usado para chamar qualquer endereço. */
const SERVICOS = [/^fcm\.googleapis\.com$/, /^([a-z0-9-]+\.)*push\.apple\.com$/, /^([a-z0-9-]+\.)*push\.services\.mozilla\.com$/, /^([a-z0-9-]+\.)*notify\.windows\.com$/];

export function enderecoOk(e) {
  try { const u = new URL(e); return e.length <= 1024 && u.protocol === 'https:' && !u.port && !u.username && SERVICOS.some(r => r.test(u.hostname)); } catch { return false; }
}
export function limpaHoras(h, agora) {
  if (!Array.isArray(h) || h.length > MAX_HORAS) return null;
  if (h.some(x => !Number.isSafeInteger(x))) return null;
  return [...new Set(h)].filter(x => x > agora && x <= agora + DIAS * DIA).sort((a, b) => a - b);
}

const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const EC = { name: 'ECDSA', namedCurve: 'P-256' };
export async function criarChave() {
  const p = await crypto.subtle.generateKey(EC, true, ['sign', 'verify']);
  return { publica: b64(await crypto.subtle.exportKey('raw', p.publicKey)), privada: await crypto.subtle.exportKey('jwk', p.privateKey) };
}
/* Assinatura que os serviços de aviso exigem (RFC 8292). */
export async function assinar(chave, endereco, agora) {
  const t = s => b64(new TextEncoder().encode(JSON.stringify(s)));
  const corpo = t({ typ: 'JWT', alg: 'ES256' }) + '.' + t({ aud: new URL(endereco).origin, exp: Math.floor(agora / 1000) + 12 * 3600, sub: 'https://leoassistente.com' });
  const k = await crypto.subtle.importKey('jwk', chave.privada, EC, false, ['sign']);
  const s = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, new TextEncoder().encode(corpo));
  return 'vapid t=' + corpo + '.' + b64(s) + ', k=' + chave.publica;
}

/* Guarda a única chave do servidor. */
export class Cofre {
  constructor(state) { this.state = state; }
  async fetch() {
    const chave = await this.state.blockConcurrencyWhile(async () => {
      let c = await this.state.storage.get('chave');
      if (!c) { c = await criarChave(); await this.state.storage.put('chave', c); }
      return c;
    });
    return Response.json(chave);
  }
}
const pegaChave = async env => (await env.COFRE.get(env.COFRE.idFromName('leo')).fetch('https://cofre/')).json();

/* Um por aparelho. */
export class Aparelho {
  constructor(state, env) { this.state = state; this.env = env; }
  async apagar() { await this.state.storage.deleteAlarm(); await this.state.storage.deleteAll(); }
  async fetch(req) {
    const d = await req.json();
    if (!d.horas || !d.horas.length) { await this.apagar(); return Response.json({ ok: true, avisos: 0 }); }
    /* Horário vencido que ainda não tocou (tocando agora ou em nova tentativa) não se perde quando a lista é trocada. */
    const agora = Date.now(), a = await this.state.storage.get('dados'), horas = [...(a ? a.horas.filter(h => h <= agora && h > agora - 60 * MIN) : []), ...d.horas];
    await this.state.storage.put('dados', { endereco: d.endereco, horas });
    await this.state.storage.setAlarm(horas[0]);
    return Response.json({ ok: true, avisos: horas.length, proximo: horas[0] });
  }
  async alarm() {
    const d = await this.state.storage.get('dados'); if (!d) return;
    const agora = Date.now(), venceu = d.horas.filter(h => h <= agora + 1000); let resto;
    /* Um toque só, mesmo que dois compromissos caiam na mesma hora: o aparelho mostra todos os que venceram. Atraso de mais de 1 h não toca. */
    if (venceu.some(h => h > agora - 60 * MIN)) {
      const f = this.env.BUSCAR || fetch;
      const r = await f(d.endereco, { method: 'POST', headers: { Authorization: await assinar(await pegaChave(this.env), d.endereco, agora), TTL: '3600', Urgency: 'high', 'Content-Length': '0' } });
      if (r.status === 404 || r.status === 410) return this.apagar(); // a pessoa desligou os avisos ou desinstalou
      if (r.status === 429 || r.status >= 500) throw new Error('servico_de_aviso_' + r.status); // o Cloudflare tenta de novo sozinho
      if (!r.ok) console.log('aviso recusado: ' + r.status);
    }
    /* A lista pode ter sido trocada enquanto o toque saía: tira só o que tocou. */
    const x = await this.state.storage.get('dados'); if (!x) return;
    resto = x.horas.filter(h => !venceu.includes(h));
    if (!resto.length) return this.apagar();
    await this.state.storage.put('dados', { ...x, horas: resto });
    await this.state.storage.setAlarm(resto[0]);
  }
}

const json = (d, status, h) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...h } });
export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin') || '', h = { Vary: 'Origin' }, rota = new URL(req.url).pathname;
    if (String(env.ORIGENS || '').split(',').includes(o)) Object.assign(h, { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Max-Age': '86400' });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    try {
      if (rota === '/' && req.method === 'GET') return json({ ok: true, app: 'leo-avisos' }, 200, h);
      if (rota === '/chave' && req.method === 'GET') return json({ chave: (await pegaChave(env)).publica }, 200, h);
      if (req.method === 'POST' && (rota === '/agendar' || rota === '/apagar')) {
        const txt = await req.text(); if (txt.length > 8192) return json({ erro: 'grande_demais' }, 413, h);
        let c = null; try { c = JSON.parse(txt); } catch {}
        if (!c || typeof c.id !== 'string' || !/^[a-f0-9]{64}$/.test(c.id)) return json({ erro: 'id' }, 400, h);
        let dados = {};
        if (rota === '/agendar') {
          if (typeof c.endereco !== 'string' || !enderecoOk(c.endereco)) return json({ erro: 'endereco' }, 400, h);
          const horas = limpaHoras(c.horas, Date.now()); if (!horas) return json({ erro: 'horas' }, 400, h);
          dados = { endereco: c.endereco, horas };
        }
        const r = await env.APARELHO.get(env.APARELHO.idFromName(c.id)).fetch('https://aparelho/', { method: 'POST', body: JSON.stringify(dados) });
        return json(await r.json(), 200, h);
      }
      return json({ erro: 'rota' }, 404, h);
    } catch { return json({ erro: 'interno' }, 500, h); }
  }
};
