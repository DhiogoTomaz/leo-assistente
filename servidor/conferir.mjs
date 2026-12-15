/* Confere de verdade, na conta da Stripe em MODO TESTE, se a sessão de pagamento do Léo é aceita.
   Cria um cliente descartável, abre uma sessão (sem cobrar nada), expira a sessão e apaga o cliente.
   Uso: STRIPE_SECRET_KEY=sk_test_... node servidor/conferir.mjs  (o workflow do servidor roda sozinho) */
import { stripe, paramsCheckout, PRECOS, CORES } from './particular.mjs';

const env = process.env;
if (!/^(sk|rk)_test_/.test(env.STRIPE_SECRET_KEY || '')) { console.log('Só confere em modo teste: nada a fazer.'); process.exit(0); }
const S = stripe(env, (...a) => fetch(...a));
let cus;
try {
  const p = await S('GET', 'prices', { 'lookup_keys[]': PRECOS.mensal, active: 'true', limit: 1 });
  if (!p.data || !p.data[0]) { console.log('::notice::Os preços ainda não existem (são criados no fim desta publicação).'); process.exit(0); }
  console.log('Preço mensal: ' + p.data[0].id + ' (' + p.data[0].unit_amount / 100 + ' ' + p.data[0].currency + ')');
  cus = await S('POST', 'customers', { email: 'conferencia@exemplo.com', metadata: { app: 'leo-conferencia' } });
  // uma sessão em cada cor do app: a Stripe recusa cor com pouco contraste, então todas precisam passar
  for (const cor of Object.keys(CORES)) {
    const cs = await S('POST', 'checkout/sessions', paramsCheckout({ cus: cus.id, sub: 'conferencia', preco: p.data[0].id, jaTestou: false, base: 'https://dhiogotomaz.github.io/leo-assistente/teste/', cor, plano: 'mensal' }));
    console.log('Sessão de pagamento (' + cor + ') aceita: ' + new URL(cs.url).host + ' (ui_mode ' + cs.ui_mode + ', status ' + cs.status + ')');
    await S('POST', 'checkout/sessions/' + cs.id + '/expire', {});
  }
  const subs = await S('GET', 'subscriptions', { status: 'all', limit: 5 });
  console.log('Assinaturas na conta de teste: ' + subs.data.length + (subs.data.length ? ' (' + subs.data.map(s => s.status).join(', ') + ')' : ''));
} catch (e) {
  console.log('::error::A Stripe recusou: ' + (e.detalhe || '') + ' ' + (e.msg || e.message));
  process.exitCode = 1;
} finally {
  if (cus) await S('DELETE', 'customers/' + cus.id, {}).catch(() => {});
}
