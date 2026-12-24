/* Servidor do plano Particular (Cloudflare Worker, sem banco de dados).
   A Stripe é a fonte da verdade: cada conta Google vira um cliente da Stripe com metadata.google_sub,
   e o status vem direto da assinatura dele. Assim não há nada para sincronizar nem para perder.

   Rotas (todas pedem "Authorization: Bearer <token do Google>" do próprio usuário):
     GET  /status[?sid=cs_...]          -> { particular, status, plano, fim, cancela, testeAte }
     POST /assinar   { plano, volta }   -> { url } da página de pagamento da Stripe
     POST /gerenciar { volta }          -> { url } do portal (trocar cartão, mudar plano, cancelar)

   Segredos/variáveis (nunca no código):
     STRIPE_SECRET_KEY   sk_test_... ou sk_live_...  (segredo do Worker)
     GOOGLE_CLIENT_IDS   ids de cliente OAuth aceitos, separados por vírgula
     ORIGENS             origens do app aceitas (CORS e endereço de volta), separadas por vírgula */

// Sem Stripe-Version fixa: vale a versão padrão da conta (a do Checkout Studio).
export const PRECOS = { mensal: 'particular_mensal', anual: 'particular_anual' };
// Sem teste grátis no pagamento (o preço é baixo): no app cada recurso do Particular pode ser experimentado uma vez.
export const DIAS_TESTE = 0;
export const PIX_MAXIMO = 6990; // centavos: o preço do plano anual
/* A página de pagamento com a cara do Léo, na cor que a pessoa usa no app. Só cores desta lista (nada vem solto do app). */
export const LOGO = 'file_1Un46BA4O04ZzTsXdJ0M76Ed'; // arquivo da conta real (Checkout Studio)
export const CORES = {
  // Checkout escuro como o Léo à noite (#0b0f1a, o mesmo fundo de Termos e Privacidade), botão na cor que a pessoa escolheu
  laranja: { botao: '#FF5A3C', fundo: '#0B0F1A' },
  azul: { botao: '#5B6CFF', fundo: '#0B0F1A' },
  verde: { botao: '#14A37C', fundo: '#0B0F1A' },
  rosa: { botao: '#E5487F', fundo: '#0B0F1A' },
  ouro: { botao: '#C8901C', fundo: '#0B0F1A' }
};
const ATIVOS = new Set(['trialing', 'active', 'past_due']);
// Assinatura pausada ou com pagamento em aberto: quem tem uma dessas vai para o portal, nunca para uma segunda assinatura.
const NO_PORTAL = new Set(['paused', 'incomplete', 'unpaid']);

const lista = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean);

function cors(req, env) {
  const o = req.headers.get('Origin') || '';
  const h = { 'Vary': 'Origin' };
  if (lista(env.ORIGENS).includes(o)) {
    h['Access-Control-Allow-Origin'] = o;
    h['Access-Control-Allow-Headers'] = 'Authorization, Content-Type';
    h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}

function json(dado, status, extra) {
  return new Response(JSON.stringify(dado), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...(extra || {}) }
  });
}

class Erro extends Error { constructor(status, codigo) { super(codigo); this.status = status; this.codigo = codigo; } }

/* Confere o token do Google: precisa ser de um dos nossos clientes OAuth, estar válido e ter e-mail verificado. */
export async function quemE(req, env, f) {
  const a = req.headers.get('Authorization') || '';
  const tok = a.startsWith('Bearer ') ? a.slice(7).trim() : '';
  if (!tok || tok.length > 4096) throw new Erro(401, 'sem_login');
  const r = await f('https://oauth2.googleapis.com/tokeninfo?access_token=' + encodeURIComponent(tok));
  if (!r.ok) throw new Erro(401, 'login_invalido');
  const t = await r.json();
  const ids = lista(env.GOOGLE_CLIENT_IDS);
  if (!ids.includes(t.aud) && !ids.includes(t.azp)) throw new Erro(401, 'login_de_outro_app');
  if (!t.sub || !t.email || String(t.email_verified) !== 'true' || !(+t.expires_in > 0)) throw new Erro(401, 'login_invalido');
  return { sub: String(t.sub), email: String(t.email) };
}

/* Chamada à API da Stripe (formulário x-www-form-urlencoded, como a API espera). */
export function stripe(env, f) {
  return async (metodo, caminho, dados, idem) => {
    const h = { 'Authorization': 'Bearer ' + env.STRIPE_SECRET_KEY };
    let url = 'https://api.stripe.com/v1/' + caminho, body;
    const q = form(dados || {});
    if (metodo === 'GET') { if (q) url += (url.includes('?') ? '&' : '?') + q; }
    else { body = q; h['Content-Type'] = 'application/x-www-form-urlencoded'; if (idem) h['Idempotency-Key'] = idem; }
    const r = await f(url, { method: metodo, headers: h, body });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Erro(502, 'stripe'); e.detalhe = j.error && (j.error.code || j.error.type); e.msg = j.error && j.error.message; throw e; }
    return j;
  };
}
export function form(o, pre) {
  const p = [];
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined || v === null) continue;
    const n = pre ? pre + '[' + k + ']' : k;
    if (typeof v === 'object') { const s = form(v, n); if (s) p.push(s); }
    else p.push(encodeURIComponent(n) + '=' + encodeURIComponent(String(v)));
  }
  return p.join('&');
}

const aspas = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

async function acharCliente(S, quem) {
  const r = await S('GET', 'customers/search', { query: "metadata['google_sub']:'" + aspas(quem.sub) + "'", limit: 1 });
  return r.data && r.data[0] || null;
}
async function criarCliente(S, quem) {
  // A chave de idempotência evita dois clientes para a mesma conta se a pessoa tocar duas vezes seguidas.
  return S('POST', 'customers', { email: quem.email, metadata: { google_sub: quem.sub, app: 'leo' }, preferred_locales: ['pt-BR'] }, 'leo-cliente-' + quem.sub);
}
async function assinaturas(S, cus) {
  const r = await S('GET', 'subscriptions', { customer: cus, status: 'all', limit: 20, 'expand[]': 'data.items.data.price' });
  return r.data || [];
}

/* Escolhe a assinatura que vale para o acesso e resume para o app. */
export function resumo(subs) {
  const peso = s => (ATIVOS.has(s.status) ? 10 : 0) + (s.status === 'active' ? 2 : s.status === 'trialing' ? 1 : 0);
  const s = [...subs].sort((a, b) => peso(b) - peso(a) || (b.created || 0) - (a.created || 0))[0];
  if (!s) return { particular: false, status: 'nenhuma', jaTestou: false };
  const it = s.items && s.items.data && s.items.data[0] || {};
  const pr = it.price || {};
  const fim = s.current_period_end || it.current_period_end || null;
  return {
    particular: ATIVOS.has(s.status),
    status: s.status,
    plano: pr.lookup_key === PRECOS.anual || (pr.recurring && pr.recurring.interval === 'year') ? 'anual' : 'mensal',
    fim: fim ? fim * 1000 : null,
    cancela: !!(s.cancel_at_period_end || s.cancel_at),
    testeAte: s.status === 'trialing' && s.trial_end ? s.trial_end * 1000 : null,
    jaTestou: subs.some(x => x.trial_start || x.trial_end)
  };
}

function volta(env, url) {
  try {
    const u = new URL(String(url || ''));
    if (lista(env.ORIGENS).includes(u.origin)) { u.hash = ''; u.search = ''; return u.href; }
  } catch {}
  throw new Erro(400, 'volta_invalida');
}

async function status(req, env, f) {
  const quem = await quemE(req, env, f), S = stripe(env, f);
  const sid = new URL(req.url).searchParams.get('sid');
  if (sid && /^cs_[A-Za-z0-9_]+$/.test(sid)) {
    // Logo depois do pagamento a busca da Stripe pode levar alguns segundos: a sessão já diz quem é.
    const cs = await S('GET', 'checkout/sessions/' + sid, {});
    if (cs.client_reference_id === quem.sub && cs.customer) return resumo(await assinaturas(S, cs.customer));
  }
  const c = await acharCliente(S, quem);
  return c ? resumo(await assinaturas(S, c.id)) : resumo([]);
}

async function assinar(req, env, f, corpo) {
  const quem = await quemE(req, env, f), S = stripe(env, f);
  // Sempre abre no mensal: com o upsell configurado no painel, a Stripe mostra a chave "anual" e a pessoa troca nos dois sentidos.
  // Aberto direto no anual, a Stripe não oferece volta para o mensal.
  const plano = 'mensal';
  const base = volta(env, corpo.volta);
  let c = await acharCliente(S, quem), jaTestou = false;
  if (c) {
    const r = resumo(await assinaturas(S, c.id));
    // Quem já assina não paga duas vezes: vai para o portal.
    if (r.particular || NO_PORTAL.has(r.status)) return { url: (await portal(S, c.id, base)).url, jaAssina: true };
    jaTestou = r.jaTestou; // os 7 dias de experiência valem uma vez por conta
  } else c = await criarCliente(S, quem);
  const precos = await S('GET', 'prices', { 'lookup_keys[]': PRECOS[plano], active: 'true', limit: 1 });
  const preco = precos.data && precos.data[0];
  if (!preco) throw new Erro(503, 'preco_nao_configurado');
  const cor = Object.hasOwn(CORES, corpo.cor) ? corpo.cor : 'laranja';
  const cs = await S('POST', 'checkout/sessions', paramsCheckout({ cus: c.id, sub: quem.sub, preco: preco.id, jaTestou, base, cor, plano }));
  return { url: cs.url };
}

/* Parâmetros da sessão de pagamento. Os "fixos" vêm do Checkout Studio da Stripe (configurado no painel). */
export function paramsCheckout({ cus, sub, preco, jaTestou, base, cor, plano }) {
  const C = CORES[cor] || CORES.laranja;
  return {
    // do Léo
    mode: 'subscription',
    customer: cus,
    client_reference_id: sub,
    line_items: { 0: { price: preco, quantity: 1 } },
    subscription_data: {
      ...(jaTestou || !DIAS_TESTE ? {} : { trial_period_days: DIAS_TESTE }),
      metadata: { google_sub: sub, app: 'leo', cor: cor || 'laranja' }
    },
    metadata: { app: 'leo', plano: plano || '', cor: cor || 'laranja' },
    success_url: base + '?particular=ok&sid={CHECKOUT_SESSION_ID}',
    cancel_url: base + '?particular=voltou',
    // do Checkout Studio
    ui_mode: 'hosted_page',
    billing_address_collection: 'auto',
    phone_number_collection: { enabled: 'true' },
    automatic_tax: { enabled: 'false' },
    allow_promotion_codes: 'false',
    payment_method_collection: 'always',
    // Cartão e Pix. Em assinatura a Stripe só mostra o Pix (Pix Automático) se ele for pedido aqui; ligado só no painel, não aparece.
    allowed_payment_method_types: { 0: 'card', 1: 'pix' },
    // No Pix a pessoa autoriza no banco um valor máximo por mês. R$ 69,90 cobre o mensal e a troca para o anual (sem isto o padrão é R$ 400).
    payment_method_options: { pix: { mandate_options: { amount: PIX_MAXIMO, payment_schedule: 'monthly' } } },
    submit_type: 'auto',
    name_collection: { individual: { enabled: 'true' } },
    integration_identifier: 'hosted_web_0001',
    origin_context: 'web',
    // a cara do Léo
    branding_settings: {
      logo: { type: 'file', file: LOGO }, // logo enviada no Checkout Studio da conta real
      button_color: C.botao,
      background_color: C.fundo,
      border_style: 'pill',
      font_family: 'inter'
    },
    custom_text: {
      submit: { message: 'Dica: ligue a cobrança anual ali em cima e pague só R$ 5,83 por mês, 41% a menos. Cancele quando quiser no app, em Conta › Léo · Particular › Gerenciar assinatura.' },
      after_submit: { message: 'Pronto! Assim que a Stripe confirmar, o Léo já começa a trabalhar como o seu secretário particular.' }
    }
  };
}

function portal(S, cus, base) {
  return S('POST', 'billing_portal/sessions', { customer: cus, return_url: base + '?particular=portal', locale: 'pt-BR' });
}

async function gerenciar(req, env, f, corpo) {
  const quem = await quemE(req, env, f), S = stripe(env, f);
  const base = volta(env, corpo.volta);
  // Logo depois de assinar a busca da Stripe pode ainda não achar o cliente; a chave de idempotência devolve o mesmo (24 h).
  let c = await acharCliente(S, quem);
  if (!c) {
    c = await criarCliente(S, quem);
    if (!resumo(await assinaturas(S, c.id)).particular) throw new Erro(404, 'sem_assinatura');
  }
  return { url: (await portal(S, c.id, base)).url };
}

export default {
  async fetch(req, env, ctx, f) {
    f = f || ((...a) => fetch(...a));
    const h = cors(req, env), rota = new URL(req.url).pathname.replace(/\/+$/, '') || '/';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    try {
      if (!env.STRIPE_SECRET_KEY) throw new Erro(503, 'servidor_sem_chave');
      if (rota === '/status' && req.method === 'GET') return json(await status(req, env, f), 200, h);
      if (req.method === 'POST' && (rota === '/assinar' || rota === '/gerenciar')) {
        if (+(req.headers.get('Content-Length') || 0) > 4096) throw new Erro(413, 'grande_demais');
        let corpo = {};
        try { corpo = await req.json(); } catch {}
        if (!corpo || typeof corpo !== 'object') corpo = {};
        return json(rota === '/assinar' ? await assinar(req, env, f, corpo) : await gerenciar(req, env, f, corpo), 200, h);
      }
      if (rota === '/') return json({ ok: true, app: 'leo-particular' }, 200, h);
      return json({ erro: 'rota' }, 404, h);
    } catch (e) {
      const st = e instanceof Erro ? e.status : 500;
      return json({ erro: e instanceof Erro ? e.codigo : 'interno' }, st, h);
    }
  }
};
