// Google e Stripe de mentira para os testes do Particular (sem rede, sem chave).
import assert from 'node:assert/strict';

export function mundo() {
  const M = { clientes: [], subs: [], precos: [], sessoes: {}, chamadas: [], idem: {} };
  M.tokens = {
    t: { aud: 'web-id.apps.googleusercontent.com', sub: '111', email: 'ana@exemplo.com', email_verified: 'true', expires_in: '3000' },
    bom: { aud: 'web-id.apps.googleusercontent.com', sub: '111', email: 'ana@exemplo.com', email_verified: 'true', expires_in: '3000' },
    ios: { aud: 'ios-id', azp: 'ios-id', sub: '222', email: 'bia@exemplo.com', email_verified: 'true', expires_in: '3000' },
    outro: { aud: 'outro-app', sub: '333', email: 'x@exemplo.com', email_verified: 'true', expires_in: '3000' },
    naover: { aud: 'web-id.apps.googleusercontent.com', sub: '444', email: 'y@exemplo.com', email_verified: 'false', expires_in: '3000' }
  };
  const ok = d => new Response(JSON.stringify(d), { status: 200 });
  M.fetch = async (url, o) => {
    o = o || {};
    const u = new URL(url);
    if (u.host === 'oauth2.googleapis.com') {
      const t = M.tokens[u.searchParams.get('access_token')];
      return t ? ok(t) : new Response('{}', { status: 400 });
    }
    assert.equal(u.host, 'api.stripe.com');
    assert.equal(o.headers.Authorization, 'Bearer sk_test_x');
    const c = u.pathname.replace('/v1/', ''), q = o.method === 'GET' ? u.searchParams : new URLSearchParams(o.body || '');
    M.chamadas.push({ m: o.method, c, q: Object.fromEntries(q), idem: o.headers['Idempotency-Key'] });
    const idem = o.headers['Idempotency-Key'];
    if (idem && M.idem[idem]) return ok(M.idem[idem]);
    let r;
    if (c === 'customers/search') {
      const sub = /:'(.+)'$/.exec(q.get('query'))[1];
      r = { data: M.clientes.filter(x => x.metadata.google_sub === sub && x.indexado) };
    } else if (c === 'customers') {
      r = { id: 'cus_' + (M.clientes.length + 1), email: q.get('email'), metadata: { google_sub: q.get('metadata[google_sub]') }, indexado: false };
      M.clientes.push(r);
    } else if (c === 'subscriptions') r = { data: M.subs.filter(s => s.customer === q.get('customer')) };
    else if (c === 'prices' && o.method === 'GET') r = { data: M.precos.filter(p => p.lookup_key === q.get('lookup_keys[]')) };
    else if (c === 'prices') { r = { id: 'price_' + q.get('lookup_key'), lookup_key: q.get('lookup_key'), unit_amount: +q.get('unit_amount'), currency: q.get('currency'), product: q.get('product'), recurring: { interval: q.get('recurring[interval]') } }; M.precos.push(r); }
    else if (c === 'products') r = { id: 'prod_1' };
    else if (c.startsWith('products/') && o.method === 'POST') r = { id: c.split('/')[1], ...Object.fromEntries(q) };
    else if (c === 'billing_portal/configurations' && o.method === 'GET') r = { data: M.portal ? [M.portal] : [] };
    else if (c.startsWith('billing_portal/configurations')) { r = M.portal = { id: M.portal ? M.portal.id : 'bpc_1', ...Object.fromEntries(q) }; }
    else if (c === 'checkout/sessions' && o.method === 'POST') { r = { id: 'cs_test_1', url: 'https://checkout.stripe.com/c/pay/cs_test_1', ...Object.fromEntries(q) }; M.sessoes[r.id] = r; }
    else if (c.startsWith('checkout/sessions/')) r = M.sessoes[c.split('/')[2]] || {};
    else if (c === 'billing_portal/sessions') r = { url: 'https://billing.stripe.com/p/session/x', return_url: q.get('return_url') };
    else return new Response(JSON.stringify({ error: { code: 'resource_missing' } }), { status: 404 });
    if (idem) M.idem[idem] = r;
    return ok(r);
  };
  return M;
}
