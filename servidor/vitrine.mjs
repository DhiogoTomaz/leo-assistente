/* Deixa a Stripe com a cara do Léo: produto (descrição, sem foto) e o portal de "Gerenciar assinatura".
   Pode rodar quantas vezes quiser (sempre grava o mesmo). O workflow do servidor roda sozinho depois dos preços.
   Uso: STRIPE_SECRET_KEY=sk_... node servidor/vitrine.mjs
   As cores e o ícone do portal e dos recibos ficam em Configurações › Marca, no painel da Stripe. */
import { stripe, PRECOS } from './particular.mjs';

export const PRODUTO = {
  images: '', // sem foto grande no Checkout (o DhiogoTomaz não gostou); o ícone pequeno da marca continua no topo
  description: 'Seu secretário particular: planeja o dia, protege o foco, acolhe quando o dia está difícil e fecha o expediente com você. Metas sem limite e a cor dourada.'
};

export function paramsPortal(produto, precos, volta) {
  return {
    business_profile: { headline: 'Léo · Particular, o seu secretário', privacy_policy_url: 'https://leoassistente.com/privacidade/', terms_of_service_url: 'https://leoassistente.com/termos/' }, // a Stripe aceita até 60 letras
    default_return_url: volta,
    features: {
      subscription_pause: { enabled: 'false' }, // pausada, a pessoa ficaria sem o Particular e sem saber por quê
      subscription_update: { enabled: 'true', default_allowed_updates: ['price'], proration_behavior: 'create_prorations', products: { 0: { product: produto, prices: precos } } },
      subscription_cancel: { enabled: 'true', mode: 'at_period_end', proration_behavior: 'none', cancellation_reason: { enabled: 'true', options: ['too_expensive', 'missing_features', 'unused', 'switched_service', 'too_complex', 'other'] } },
      customer_update: { enabled: 'true', allowed_updates: ['name', 'email', 'phone'] },
      payment_method_update: { enabled: 'true' },
      invoice_history: { enabled: 'true' }
    },
    metadata: { app: 'leo' }
  };
}

export async function vitrine(env, f, log) {
  const S = stripe(env, f || ((...a) => fetch(...a)));
  log = log || console.log;
  const P = {};
  for (const k of Object.keys(PRECOS)) {
    const r = await S('GET', 'prices', { 'lookup_keys[]': PRECOS[k], active: 'true', limit: 1 });
    if (!r.data || !r.data[0]) { log('Preços ainda não existem: nada a fazer.'); return false; }
    P[k] = r.data[0];
  }
  const produto = P.mensal.product;
  await S('POST', 'products/' + produto, PRODUTO);
  log('Produto com foto e descrição: ' + produto);
  const volta = env.PORTAL_VOLTA || 'https://leoassistente.com/?particular=portal';
  const cf = await S('GET', 'billing_portal/configurations', { is_default: 'true', limit: 1 });
  const atual = cf.data && cf.data[0];
  const dados = paramsPortal(produto, [P.mensal.id, P.anual.id], volta);
  const r = atual ? await S('POST', 'billing_portal/configurations/' + atual.id, dados) : await S('POST', 'billing_portal/configurations', dados);
  log('Portal configurado: ' + r.id);
  return true;
}

if (import.meta.url === 'file://' + process.argv[1]) {
  if (!process.env.STRIPE_SECRET_KEY) { console.log('Sem STRIPE_SECRET_KEY: nada a fazer.'); process.exit(0); }
  vitrine(process.env).catch(e => { console.error('Falhou:', e.codigo || e.message, e.detalhe || '', e.msg || ''); process.exit(1); });
}
