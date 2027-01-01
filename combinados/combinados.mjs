/* Servidor dos combinados do Léo (Cloudflare Worker, plano gratuito).
   Um combinado é algo que a pessoa pediu a outra ("me pagar sexta"). Quem recebe abre um link, sem conta, e responde.

   O servidor nunca lê o combinado: nomes, texto e dia chegam cifrados (AES-GCM) e a chave viaja só no # do link,
   parte do endereço que o navegador não envia. Aqui ficam a hora de tocar, a situação e o endereço de aviso dos aparelhos.

   Rotas (tudo POST, menos /chave):
     GET  /chave                                         -> { chave } pública para aceitar avisos
     POST /criar     { id, dono, c, q, dia }             -> cria; repetir com a mesma senha não faz nada
     POST /ver       { id }                              -> { st, c, prop, q, lemb, tq }
     POST /responder { id, st, prop? }                   -> visto | fechado | mudar | nao | feito | depois
     POST /dono      { id, dono, acao, c?, q?, dia?, st?} -> trocar | feito | apagar
     POST /avisar    { id, dono?, endereco }             -> liga (ou desliga, com null) o aviso de um dos lados

   `id` é sorteado (131 bits) e só quem tem o link conhece. `dono` é a senha de quem criou; guardamos só o resumo dela.
   Tudo se apaga sozinho 30 dias depois do dia combinado. */
import { Cofre, assinar, enderecoOk } from '../avisos/avisos.mjs';
export { Cofre };

const H = 3600e3, DIA = 24 * H, GUARDA = 30 * DIA, MAX_MUDANCAS = 60;
const ID = /^[A-Za-z0-9]{22}$/, CIFRA = /^[A-Za-z0-9_-]{24,2048}$/, ABERTO = ['novo', 'visto', 'mudar', 'fechado'];
const resumo = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const horaOk = (q, n) => Number.isSafeInteger(q) && q > n - DIA && q < n + 400 * DIA;

/* Quando tocar, e para quem. "ele" é quem recebeu o combinado: no máximo 4 lembretes, e só se aceitou ser lembrado. */
export function toques(d, n) {
  const L = [];
  if (!d.dia) L.push({ at: d.q - H, p: 'ele' });
  L.push({ at: d.q, p: 'ele' }, { at: d.q + DIA, p: 'ele' }, { at: d.q + 2 * DIA, p: 'ele' });
  L.push({ at: d.q + (d.dia ? 9 : 1) * H, p: 'dono' });            // já passou: hora de cobrar
  if (d.q - n > 30 * H) L.push({ at: n + DIA, p: 'dono', se: 'novo' }); // um dia sem resposta
  return L.filter(t => t.at > n).sort((a, b) => a.at - b.at);
}

export class Combinado {
  constructor(state, env) { this.s = state.storage; this.env = env; }
  async grava(d) {
    await this.s.put('d', d);
    await this.s.setAlarm(Math.min(d.fim, ...d.tq.map(t => t.at)));
  }
  async apaga() { await this.s.deleteAlarm(); await this.s.deleteAll(); }
  /* O toque vai vazio. O aparelho pergunta a situação e monta o aviso com o que só ele sabe ler.
     Enquanto o envio sai, outro pedido pode mudar o combinado: por isso o registro é relido depois de cada espera. */
  async toca(p) {
    const d = await this.s.get('d'), e = d && d.av[p]; if (!e) return;
    const chave = await (await this.env.COFRE.get(this.env.COFRE.idFromName('leo')).fetch('https://cofre/')).json(), n = Date.now(), aut = await assinar(chave, e, n);
    const x = await this.s.get('d'); if (!x) return; x.ult[p] = n; await this.s.put('d', x);
    const r = await (this.env.BUSCAR || fetch)(e, { method: 'POST', headers: { Authorization: aut, TTL: '14400', Urgency: 'high', 'Content-Length': '0' } });
    if (r.status === 404 || r.status === 410) { const y = await this.s.get('d'); if (y && y.av[p] === e) { y.av[p] = ''; await this.s.put('d', y); } }
    else if (r.status === 429 || r.status >= 500) throw new Error('servico_de_aviso_' + r.status);
  }
  async avisa(p) { try { await this.toca(p); } catch (e) { console.log(e.message); } }

  async fetch(req) {
    const { rota, c } = await req.json(), n = Date.now(), d = await this.s.get('d'), ok = (x = {}) => Response.json({ ok: true, ...x }), erro = (e, s) => Response.json({ erro: e }, { status: s });
    if (rota === '/criar') {
      const dono = await resumo(c.dono);
      if (d) return d.dono === dono ? ok() : erro('existe', 409);
      const x = { dono, c: c.c, q: c.q, dia: !!c.dia, st: 'novo', prop: '', av: { ele: '', dono: '' }, ult: { ele: 0, dono: 0 }, n: 0, fim: Math.max(c.q, n) + GUARDA };
      x.tq = toques(x, n); await this.grava(x); return ok();
    }
    if (!d) return erro('nao_achei', 404);
    if (rota === '/ver') return ok({ st: d.st, c: d.c, prop: d.prop, q: d.q, dia: d.dia, lemb: !!d.av.ele, tq: d.ult });
    const eDono = typeof c.dono === 'string' && await resumo(c.dono) === d.dono;
    if (rota === '/avisar') {
      if (c.dono !== undefined && !eDono) return erro('senha', 403);
      d.av[eDono ? 'dono' : 'ele'] = c.endereco || ''; await this.grava(d); return ok();
    }
    if (rota === '/dono') {
      if (!eDono) return erro('senha', 403);
      if (c.acao === 'apagar') { await this.apaga(); return ok(); }
      if (++d.n > MAX_MUDANCAS) return erro('muitas_mudancas', 429);
      if (c.acao === 'feito') { d.st = 'feito'; d.prop = ''; d.tq = []; await this.grava(d); return ok({ st: d.st }); }
      Object.assign(d, { c: c.c, q: c.q, dia: !!c.dia, st: c.st, prop: '', fim: Math.max(c.q, n) + GUARDA }); d.tq = toques(d, n);
      await this.grava(d); await this.avisa('ele'); return ok({ st: d.st });
    }
    /* /responder */
    if (c.st === 'visto') { if (d.st === 'novo') { d.st = 'visto'; await this.grava(d); } return ok({ st: d.st }); }
    if (d.st === 'feito') return ok({ st: d.st });
    if (++d.n > MAX_MUDANCAS) return erro('muitas_mudancas', 429);
    if (c.st === 'depois') { d.tq = [...d.tq.filter(t => !t.sn), { at: n + H, p: 'ele', sn: 1 }]; await this.grava(d); return ok({ st: d.st }); }
    if (c.st === d.st && c.st !== 'mudar') return ok({ st: d.st });
    d.st = c.st; d.prop = c.st === 'mudar' ? c.prop : '';
    if (c.st === 'feito' || c.st === 'nao') d.tq = []; else if (!d.tq.length) d.tq = toques(d, n);
    await this.grava(d); await this.avisa('dono'); return ok({ st: d.st });
  }

  async alarm() {
    const d = await this.s.get('d'); if (!d) return; const n = Date.now();
    if (n >= d.fim) return this.apaga();
    for (const t of d.tq.filter(t => t.at <= n + 1000)) {
      const a = await this.s.get('d'); if (!a) return;
      if (t.at > n - 2 * H && ABERTO.includes(a.st) && (!t.se || a.st === t.se) && (t.p !== 'ele' || a.st === 'fechado')) await this.toca(t.p); // se o serviço falhar, o Cloudflare chama o alarme de novo e só o que falta toca
      const x = await this.s.get('d'); if (!x) return;
      x.tq = x.tq.filter(y => y.at !== t.at || y.p !== t.p); await this.s.put('d', x);
    }
    const x = await this.s.get('d'); if (x) await this.grava(x);
  }
}

/* Devolve o motivo da recusa, ou '' se o pedido pode seguir. */
export function confere(rota, c, n = Date.now()) {
  if (!c || typeof c !== 'object' || typeof c.id !== 'string' || !ID.test(c.id)) return 'id';
  const senha = typeof c.dono === 'string' && ID.test(c.dono), corpo = () => typeof c.c !== 'string' || !CIFRA.test(c.c) ? 'c' : !horaOk(c.q, n) ? 'q' : '';
  if (rota === '/ver') return '';
  if (rota === '/criar') return !senha ? 'dono' : corpo();
  if (rota === '/responder') return !['visto', 'fechado', 'mudar', 'nao', 'feito', 'depois'].includes(c.st) ? 'st' : c.st === 'mudar' && (typeof c.prop !== 'string' || !CIFRA.test(c.prop)) ? 'prop' : '';
  if (rota === '/avisar') return c.dono !== undefined && !senha ? 'dono' : c.endereco !== null && (typeof c.endereco !== 'string' || !enderecoOk(c.endereco)) ? 'endereco' : '';
  if (rota === '/dono') return !senha ? 'dono' : ['feito', 'apagar'].includes(c.acao) ? '' : c.acao !== 'trocar' ? 'acao' : !['novo', 'fechado'].includes(c.st) ? 'st' : corpo();
  return 'rota';
}

const json = (d, status, h) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...h } });
export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin') || '', h = { Vary: 'Origin' }, rota = new URL(req.url).pathname;
    if (String(env.ORIGENS || '').split(',').includes(o)) Object.assign(h, { 'Access-Control-Allow-Origin': o, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Max-Age': '86400' });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    try {
      if (req.method === 'GET') {
        if (rota === '/') return json({ ok: true, app: 'leo-combinados' }, 200, h);
        if (rota === '/chave') return json({ chave: (await (await env.COFRE.get(env.COFRE.idFromName('leo')).fetch('https://cofre/')).json()).publica }, 200, h);
      }
      if (req.method !== 'POST' || !['/criar', '/ver', '/responder', '/dono', '/avisar'].includes(rota)) return json({ erro: 'rota' }, 404, h);
      if (rota === '/criar' && env.LIMITE && !(await env.LIMITE.limit({ key: req.headers.get('CF-Connecting-IP') || '' })).success) return json({ erro: 'devagar' }, 429, h);
      const txt = await req.text(); if (txt.length > 8192) return json({ erro: 'grande_demais' }, 413, h);
      let c = null; try { c = JSON.parse(txt); } catch {}
      const e = confere(rota, c); if (e) return json({ erro: e }, 400, h);
      const r = await env.COMBINADO.get(env.COMBINADO.idFromName(c.id)).fetch('https://combinado/', { method: 'POST', body: JSON.stringify({ rota, c }) });
      return json(await r.json(), r.status, h);
    } catch (e) { console.log(String(e && e.message)); return json({ erro: 'interno' }, 500, h); }
  }
};
