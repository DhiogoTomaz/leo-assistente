// Publica no Instagram do Léo o que está em marketing/instagram/agenda.json quando chega a hora.
// Roda no GitHub Actions (workflow instagram.yml). API oficial: "Instagram API with Instagram Login"
// (graph.instagram.com), conta Comercial, permissão instagram_business_content_publish.
//
// Segredo: IG_TOKEN (token de longa duração gerado no painel do app da Meta).
// As mídias precisam estar num endereço público: https://leoassistente.com/ig/ (montar-site.sh).
//
// Uso: node scripts/instagram.mjs [--simular] [--conferir] [--so=post-02]
//   --simular  mostra o que faria, sem publicar
//   --conferir só confere o token e mostra a conta e o limite de publicações
//   --so=ID    publica só esse item agora, mesmo fora da hora (se ainda não foi publicado)
//   --renovar  renova o token (vale 60 dias a partir da renovação; precisa ter mais de 24h)

import fs from 'node:fs';

const API = 'https://graph.instagram.com/v24.0';
const MIDIA = process.env.IG_MIDIA_BASE || 'https://leoassistente.com/ig/';
const JANELA_DIAS = 4;      // item atrasado mais que isso não sai sozinho (evita despejar tudo de uma vez)
const MAX_POR_RODADA = 3;

const args = process.argv.slice(2);
const SIMULAR = args.includes('--simular');
const CONFERIR = args.includes('--conferir');
const RENOVAR = args.includes('--renovar');
const SO = (args.find(a => a.startsWith('--so=')) || '').slice(5);
const TOKEN = process.env.IG_TOKEN || '';

const resumo = [];
const log = (...m) => { console.log(...m); resumo.push(m.join(' ')); };
const espera = ms => new Promise(r => setTimeout(r, ms));

async function ig(metodo, caminho, params = {}) {
  const u = new URL(API + caminho);
  const corpo = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined) (metodo === 'GET' ? u.searchParams : corpo).set(k, String(v));
  const r = await fetch(u, {
    method: metodo,
    headers: { Authorization: 'Bearer ' + TOKEN, ...(metodo === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
    body: metodo === 'POST' ? corpo : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) {
    const e = j.error || {};
    throw new Error(`${metodo} ${caminho}: ${r.status} ${e.message || ''} (code ${e.code ?? '?'}, sub ${e.error_subcode ?? '?'})`);
  }
  return j;
}

// Primeira linha da legenda identifica o post (para não publicar duas vezes).
const chave = s => (s || '').split('\n')[0].trim().toLowerCase();

async function aguardarPronto(id, nome) {
  for (let i = 0; i < 40; i++) {
    const { status_code, status } = await ig('GET', `/${id}`, { fields: 'status_code,status' });
    if (status_code === 'FINISHED') return;
    if (status_code === 'ERROR' || status_code === 'EXPIRED') throw new Error(`${nome}: contêiner ${status_code} ${status || ''}`);
    await espera(i < 6 ? 5000 : 15000);
  }
  throw new Error(`${nome}: o Instagram demorou demais para processar`);
}

async function conferirUrl(url) {
  const r = await fetch(url, { method: 'HEAD' });
  if (!r.ok) throw new Error(`mídia fora do ar (${r.status}): ${url}`);
}

async function publicar(conta, item) {
  const url = p => MIDIA + p;
  if (item.tipo === 'carrossel') {
    for (const m of item.midia) await conferirUrl(url(m));
    if (SIMULAR) return log(`- (simulação) ${item.id}: carrossel com ${item.midia.length} imagens`);
    const filhos = [];
    for (const m of item.midia) {
      const { id } = await ig('POST', `/${conta}/media`, { image_url: url(m), is_carousel_item: true });
      filhos.push(id);
    }
    for (const f of filhos) await aguardarPronto(f, item.id);
    const { id } = await ig('POST', `/${conta}/media`, { media_type: 'CAROUSEL', children: filhos.join(','), caption: item.legenda });
    await aguardarPronto(id, item.id);
    const pub = await ig('POST', `/${conta}/media_publish`, { creation_id: id });
    return log(`- ✅ ${item.id} publicado (mídia ${pub.id})`);
  }
  if (item.tipo === 'reel') {
    await conferirUrl(url(item.video));
    if (item.capa) await conferirUrl(url(item.capa));
    if (SIMULAR) return log(`- (simulação) ${item.id}: reel ${item.video}`);
    const { id } = await ig('POST', `/${conta}/media`, {
      media_type: 'REELS', video_url: url(item.video), cover_url: item.capa ? url(item.capa) : undefined,
      caption: item.legenda, share_to_feed: true,
    });
    await aguardarPronto(id, item.id);
    const pub = await ig('POST', `/${conta}/media_publish`, { creation_id: id });
    return log(`- ✅ ${item.id} publicado (mídia ${pub.id})`);
  }
  throw new Error(`${item.id}: tipo desconhecido ${item.tipo}`);
}

async function main() {
  if (!TOKEN) { log('Falta o segredo IG_TOKEN. Nada foi publicado.'); return 0; }
  const eu = await ig('GET', '/me', { fields: 'user_id,username,account_type' });
  const conta = eu.user_id || eu.id;
  log(`Conta: @${eu.username} (${eu.account_type || 'tipo ?'})`);
  try {
    const lim = await ig('GET', `/${conta}/content_publishing_limit`, { fields: 'quota_usage,config' });
    const d = (lim.data || [])[0] || {};
    log(`Limite de publicações em 24h: ${d.quota_usage ?? '?'} de ${d.config?.quota_total ?? '?'}`);
  } catch (e) { log('Não consegui ler o limite: ' + e.message); }
  if (RENOVAR) {
    const r = await fetch('https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token', { headers: { Authorization: 'Bearer ' + TOKEN } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.expires_in) log('Não consegui renovar o token: ' + (j.error?.message || r.status));
    else log(`Token renovado: vale por mais ${Math.round(j.expires_in / 86400)} dias${j.access_token && j.access_token !== TOKEN ? ' (o Instagram mandou um token novo: atualize o segredo IG_TOKEN)' : ''}.`);
  }
  if (CONFERIR) return 0;

  const agenda = JSON.parse(fs.readFileSync(new URL('../marketing/instagram/agenda.json', import.meta.url), 'utf8'));
  const recentes = await ig('GET', `/${conta}/media`, { fields: 'caption,timestamp', limit: 50 });
  const feitos = new Set((recentes.data || []).map(m => chave(m.caption)));
  const agora = Date.now();
  let n = 0, erros = 0;
  for (const item of agenda.itens) {
    if (SO && item.id !== SO) continue;
    if ((agenda.publicados_antes || []).includes(item.id)) continue;
    if (feitos.has(chave(item.legenda))) continue;
    const t = Date.parse(item.quando);
    if (!SO && t > agora) continue;
    if (!SO && agora - t > JANELA_DIAS * 864e5) { log(`- ⚠️ ${item.id} passou da hora há mais de ${JANELA_DIAS} dias; não publiquei. Use "so" para publicar.`); continue; }
    if (n >= MAX_POR_RODADA) { log(`- ${item.id} fica para a próxima rodada`); continue; }
    try { await publicar(conta, item); n++; if (!SIMULAR) await espera(20000); }
    catch (e) { erros++; log(`- ❌ ${item.id}: ${e.message}`); }
  }
  const prox = agenda.itens.filter(i => Date.parse(i.quando) > agora && !feitos.has(chave(i.legenda)))[0];
  log(n ? `Publicados nesta rodada: ${n}.` : 'Nada para publicar agora.');
  if (prox) log(`Próximo: ${prox.id} em ${new Date(prox.quando).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}.`);
  return erros ? 1 : 0;
}

main()
  .then(c => { process.exitCode = c; })
  .catch(e => { log('Erro: ' + e.message); process.exitCode = 1; })
  .finally(() => {
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '### Instagram do Léo\n' + resumo.join('\n') + '\n');
  });
