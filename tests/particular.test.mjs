// Servidor do Particular: Google e Stripe de mentira, para testar sem rede e sem chave.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import app, { resumo, form } from '../servidor/particular.mjs';
import { garantirPrecos } from '../servidor/precos.mjs';
import { mundo } from './stripe-falsa.mjs';

const ENV = {
  STRIPE_SECRET_KEY: 'sk_test_x',
  GOOGLE_CLIENT_IDS: 'web-id.apps.googleusercontent.com,ios-id',
  ORIGENS: 'https://dhiogotomaz.github.io'
};
const APP = 'https://dhiogotomaz.github.io/leo-assistente/teste/';

const pede = (M, metodo, rota, tok, corpo, origem) => app.fetch(new Request('https://leo-particular.x.workers.dev' + rota, {
  method: metodo,
  headers: { ...(tok ? { Authorization: 'Bearer ' + tok } : {}), Origin: origem || 'https://dhiogotomaz.github.io', ...(corpo ? { 'Content-Type': 'application/json' } : {}) },
  body: corpo ? JSON.stringify(corpo) : undefined
}), ENV, {}, M.fetch);

test('Particular: cria produto e preços uma vez só (R$ 9,90 e R$ 69,90)', async () => {
  const M = mundo();
  await garantirPrecos(ENV, M.fetch, () => {});
  await garantirPrecos(ENV, M.fetch, () => {});
  assert.equal(M.precos.length, 2);
  assert.deepEqual(M.precos.map(p => [p.lookup_key, p.unit_amount, p.currency, p.recurring.interval]),
    [['particular_mensal', 990, 'brl', 'month'], ['particular_anual', 6990, 'brl', 'year']]);
});

test('Particular: sem login, login de outro app ou e-mail não verificado = 401', async () => {
  const M = mundo();
  for (const t of [null, 'falso', 'outro', 'naover']) {
    const r = await pede(M, 'GET', '/status', t);
    assert.equal(r.status, 401, String(t));
  }
  assert.equal(M.chamadas.length, 0, 'não fala com a Stripe sem login válido');
});

test('Particular: conta nova não é assinante; token do app do iPhone também vale', async () => {
  const M = mundo();
  for (const t of ['bom', 'ios']) {
    const r = await pede(M, 'GET', '/status', t);
    assert.equal(r.status, 200);
    assert.deepEqual(await r.json(), { particular: false, status: 'nenhuma', jaTestou: false });
  }
});

test('Particular: assinar cria cliente ligado à conta Google e Checkout com a cara do Léo, sem teste grátis', async () => {
  const M = mundo();
  await garantirPrecos(ENV, M.fetch, () => {});
  const r = await pede(M, 'POST', '/assinar', 'bom', { plano: 'anual', volta: APP + '?x=1#h', cor: 'azul' });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), 'https://dhiogotomaz.github.io');
  assert.match((await r.json()).url, /^https:\/\/checkout\.stripe\.com\//);
  assert.equal(M.clientes.length, 1);
  assert.equal(M.clientes[0].metadata.google_sub, '111');
  const cs = M.chamadas.find(c => c.c === 'checkout/sessions').q;
  assert.equal(cs.mode, 'subscription');
  assert.equal(cs.customer, 'cus_1');
  assert.equal(cs.client_reference_id, '111');
  assert.equal(cs['line_items[0][price]'], 'price_particular_mensal', 'sempre no mensal: a chave do anual aparece no Checkout');
  assert.ok(!('subscription_data[trial_period_days]' in cs), 'sem teste grátis no pagamento');
  assert.equal(cs['branding_settings[button_color]'], '#5B6CFF', 'cor do app da pessoa');
  assert.equal(cs['branding_settings[logo][type]'], 'file');
  assert.equal(cs['branding_settings[logo][file]'], 'file_1Un46BA4O04ZzTsXdJ0M76Ed');
  assert.equal(cs['branding_settings[border_style]'], 'pill');
  assert.match(cs['custom_text[submit][message]'], /Gerenciar assinatura/);
  assert.equal(cs['subscription_data[metadata][cor]'], 'azul');
  assert.equal(cs['metadata[plano]'], 'mensal');
  assert.equal(cs.ui_mode, 'hosted_page');
  assert.equal(cs.allow_promotion_codes, 'false');
  assert.equal(cs['phone_number_collection[enabled]'], 'true');
  assert.equal(cs['name_collection[individual][enabled]'], 'true');
  assert.equal(cs.integration_identifier, 'hosted_web_0001');
  assert.ok(!('locale' in cs), 'idioma fica com o Checkout Studio');
  assert.equal(cs.success_url, APP + '?particular=ok&sid={CHECKOUT_SESSION_ID}');
  assert.equal(cs.cancel_url, APP + '?particular=voltou');
  assert.ok(!('payment_method_types' in cs), 'a Stripe não aceita mais este parâmetro');
  assert.equal(cs['allowed_payment_method_types[0]'], 'card');
  assert.equal(cs['allowed_payment_method_types[1]'], 'pix');
  assert.equal(cs['payment_method_options[pix][mandate_options][amount]'], '6990', 'o Pix autoriza no máximo o preço anual');
  assert.equal(cs['payment_method_options[pix][mandate_options][payment_schedule]'], 'monthly');
  // tocar duas vezes não cria outro cliente (a busca da Stripe ainda não indexou); cor fora da lista vira laranja
  await pede(M, 'POST', '/assinar', 'bom', { plano: 'mensal', volta: APP, cor: '#000\' onclick' });
  assert.equal(M.clientes.length, 1);
  const cs2 = M.chamadas.filter(c => c.c === 'checkout/sessions').pop().q;
  assert.equal(cs2['branding_settings[button_color]'], '#FF5A3C');
  assert.equal(cs2['metadata[cor]'], 'laranja');
  await pede(M, 'POST', '/assinar', 'bom', { plano: 'mensal', volta: APP, cor: 'constructor' });
  assert.equal(M.chamadas.filter(c => c.c === 'checkout/sessions').pop().q['metadata[cor]'], 'laranja');
});

test('Particular: logo depois de pagar, ?sid= já libera; depois a busca acha sozinha', async () => {
  const M = mundo();
  await garantirPrecos(ENV, M.fetch, () => {});
  await pede(M, 'POST', '/assinar', 'bom', { plano: 'mensal', volta: APP });
  const fim = 1800000000;
  M.subs.push({ id: 'sub_1', customer: 'cus_1', status: 'trialing', created: 1, trial_start: 1, trial_end: fim, items: { data: [{ current_period_end: fim, price: { lookup_key: 'particular_mensal', recurring: { interval: 'month' } } }] } });
  M.sessoes.cs_test_1.customer = 'cus_1';
  let j = await (await pede(M, 'GET', '/status?sid=cs_test_1', 'bom')).json();
  assert.deepEqual(j, { particular: true, status: 'trialing', plano: 'mensal', fim: fim * 1000, cancela: false, testeAte: fim * 1000, jaTestou: true });
  // outra conta não consegue usar o sid de alguém
  j = await (await pede(M, 'GET', '/status?sid=cs_test_1', 'ios')).json();
  assert.equal(j.particular, false);
  M.clientes[0].indexado = true;
  j = await (await pede(M, 'GET', '/status', 'bom')).json();
  assert.equal(j.particular, true);
});

test('Particular: quem já assina vai para o portal; quem já testou não ganha outro teste', async () => {
  const M = mundo();
  await garantirPrecos(ENV, M.fetch, () => {});
  M.clientes.push({ id: 'cus_9', metadata: { google_sub: '111' }, indexado: true });
  M.subs.push({ id: 'sub_9', customer: 'cus_9', status: 'active', created: 5, trial_start: 1, trial_end: 2, items: { data: [{ current_period_end: 9, price: { lookup_key: 'particular_mensal' } }] } });
  let j = await (await pede(M, 'POST', '/assinar', 'bom', { plano: 'mensal', volta: APP })).json();
  assert.equal(j.jaAssina, true);
  assert.match(j.url, /billing\.stripe\.com/);
  // pausada ou com pagamento em aberto também vai para o portal (nunca uma segunda assinatura)
  for (const st of ['paused', 'unpaid', 'incomplete']) {
    M.subs[0].status = st;
    j = await (await pede(M, 'POST', '/assinar', 'bom', { plano: 'mensal', volta: APP })).json();
    assert.match(j.url, /billing\.stripe\.com/, st);
  }
  M.subs[0].status = 'canceled';
  await pede(M, 'POST', '/assinar', 'bom', { plano: 'mensal', volta: APP });
  const cs = M.chamadas.filter(c => c.c === 'checkout/sessions').pop().q;
  assert.ok(!('subscription_data[trial_period_days]' in cs));
  assert.equal(cs.customer, 'cus_9');
});

test('Particular: endereço de volta e origem de fora são recusados', async () => {
  const M = mundo();
  let r = await pede(M, 'POST', '/assinar', 'bom', { plano: 'mensal', volta: 'https://golpe.com/' });
  assert.equal(r.status, 400);
  r = await pede(M, 'POST', '/gerenciar', 'bom', { volta: 'http://dhiogotomaz.github.io/' });
  assert.equal(r.status, 400);
  r = await pede(M, 'GET', '/status', 'bom', null, 'https://golpe.com');
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), null);
  r = await pede(M, 'POST', '/gerenciar', 'bom', { volta: APP });
  assert.equal(r.status, 404, 'sem assinatura não há portal');
});

test('Particular: sem a chave da Stripe o servidor avisa e não quebra', async () => {
  const M = mundo();
  const r = await app.fetch(new Request('https://x.dev/status', { headers: { Authorization: 'Bearer bom' } }), { ...ENV, STRIPE_SECRET_KEY: '' }, {}, M.fetch);
  assert.equal(r.status, 503);
  assert.deepEqual(await r.json(), { erro: 'servidor_sem_chave' });
});

test('Particular: resumo e formulário', () => {
  assert.equal(resumo([{ status: 'past_due', items: { data: [] } }]).particular, true, 'cobrança atrasada ainda tem uns dias de tolerância');
  assert.equal(resumo([{ status: 'unpaid', items: { data: [] } }]).particular, false);
  assert.equal(resumo([{ status: 'canceled', created: 9, items: { data: [] } }, { status: 'active', created: 1, items: { data: [] } }]).status, 'active');
  assert.equal(form({ a: { 0: { b: 1 } }, c: 'x y', d: undefined }), 'a%5B0%5D%5Bb%5D=1&c=x%20y');
});

test('Particular: vitrine deixa produto e portal com a cara do Léo (sem pausa, troca de plano liberada)', async () => {
  const { vitrine } = await import('../servidor/vitrine.mjs');
  const M = mundo();
  assert.equal(await vitrine(ENV, M.fetch, () => {}), false, 'sem preços não faz nada');
  await garantirPrecos(ENV, M.fetch, () => {});
  assert.equal(await vitrine(ENV, M.fetch, () => {}), true);
  const prod = M.chamadas.find(c => c.c === 'products/prod_1').q;
  assert.equal(prod.images, '');
  assert.equal(M.portal['features[subscription_pause][enabled]'], 'false');
  assert.equal(M.portal['features[subscription_update][products][0][prices][0]'], 'price_particular_mensal');
  assert.equal(M.portal['features[subscription_update][products][0][prices][1]'], 'price_particular_anual');
  assert.equal(M.portal['features[subscription_cancel][mode]'], 'at_period_end');
  assert.ok(M.portal['business_profile[headline]'].length <= 60);
  assert.equal(M.portal['business_profile[privacy_policy_url]'], 'https://leoassistente.com/privacidade/');
  // de novo: atualiza o mesmo portal, não cria outro
  await vitrine(ENV, M.fetch, () => {});
  assert.equal(M.chamadas.filter(c => c.c === 'billing_portal/configurations/bpc_1').length, 1);
});
