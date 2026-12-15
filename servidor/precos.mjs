/* Cria (uma vez só) o produto "Léo · Particular" e os dois preços na Stripe.
   Pode rodar quantas vezes quiser: se os preços já existem, não faz nada.
   Uso: STRIPE_SECRET_KEY=sk_test_... node servidor/precos.mjs   (o workflow do servidor roda sozinho) */
import { stripe, PRECOS } from './particular.mjs';

export const PLANOS = {
  mensal: { valor: 990, intervalo: 'month', nome: 'Particular mensal' },
  anual: { valor: 6990, intervalo: 'year', nome: 'Particular anual' }
};

export async function garantirPrecos(env, f, log) {
  const S = stripe(env, f || ((...a) => fetch(...a)));
  log = log || console.log;
  const achados = {};
  for (const k of Object.keys(PRECOS)) {
    const r = await S('GET', 'prices', { 'lookup_keys[]': PRECOS[k], active: 'true', limit: 1 });
    if (r.data && r.data[0]) achados[k] = r.data[0];
  }
  if (achados.mensal && achados.anual) { log('Preços já existem: ' + achados.mensal.id + ', ' + achados.anual.id); return achados; }
  const prod = await S('POST', 'products', {
    name: 'Léo · Particular',
    description: 'Seu secretário particular: planeja o dia, protege o foco, acolhe quando o dia está difícil e fecha o expediente com você. Metas sem limite e a cor dourada.',
    metadata: { app: 'leo' }
  }, 'leo-produto-particular-v1');
  for (const k of Object.keys(PLANOS)) {
    if (achados[k]) continue;
    const p = PLANOS[k];
    achados[k] = await S('POST', 'prices', {
      product: prod.id, currency: 'brl', unit_amount: p.valor, nickname: p.nome,
      recurring: { interval: p.intervalo }, lookup_key: PRECOS[k], transfer_lookup_key: 'true'
    }, 'leo-preco-' + k + '-v1');
    log('Criado ' + p.nome + ': ' + achados[k].id);
  }
  return achados;
}

if (import.meta.url === 'file://' + process.argv[1]) {
  if (!process.env.STRIPE_SECRET_KEY) { console.log('Sem STRIPE_SECRET_KEY: nada a fazer.'); process.exit(0); }
  garantirPrecos(process.env).catch(e => { console.error('Falhou:', e.codigo || e.message, e.detalhe || ''); process.exit(1); });
}
