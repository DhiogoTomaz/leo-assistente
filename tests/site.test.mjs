import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import site, { DOMINIO } from '../site/worker.mjs';

const ASSETS = { fetch: async (req) => new Response('ok ' + new URL(req.url).pathname, { headers: { 'Content-Type': 'text/html' } }) };

test('www e workers.dev vão para o domínio principal, com o caminho', async () => {
  for (const h of ['www.leoassistente.com', 'leo-site.algo.workers.dev']) {
    const r = await site.fetch(new Request(`https://${h}/teste/instalar.html?cor=azul`), { ASSETS });
    assert.equal(r.status, 301);
    assert.equal(r.headers.get('Location'), `https://${DOMINIO}/teste/instalar.html?cor=azul`);
  }
});

test('domínio principal entrega o arquivo com cabeçalhos de segurança', async () => {
  const r = await site.fetch(new Request(`https://${DOMINIO}/`), { ASSETS });
  assert.equal(r.status, 200);
  assert.equal(await r.text(), 'ok /');
  assert.equal(r.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.match(r.headers.get('Strict-Transport-Security'), /max-age=/);
});

test('o site publicado não leva servidor, testes nem projetos nativos', () => {
  const s = fs.readFileSync(new URL('../scripts/montar-site.sh', import.meta.url), 'utf8');
  for (const p of ['servidor', 'tests', 'ios', 'android', 'node_modules', 'scripts', 'package'])
    assert.ok(!new RegExp(`\\b${p}\\b`).test(s.split('\n').filter(l => /^(for|  cp)/.test(l)).join('\n')), p);
});

test('servidor do Particular aceita o domínio novo', () => {
  const t = fs.readFileSync(new URL('../servidor/wrangler.toml', import.meta.url), 'utf8');
  assert.match(t, /ORIGENS = "[^"]*https:\/\/leoassistente\.com/);
});
