/* Página de quem recebe um combinado: lê o link, mostra e responde. Não precisa de conta. */
(function () {
  const $ = s => document.querySelector(s), m = /^#([A-Za-z0-9]{22})\.([A-Za-z0-9]{22})/.exec(location.hash), id = m && m[1], k = m && m[2];
  let o = null, v = null, ocupado = false, lembra = false;
  /* quem criou abriu o próprio link: mostra como fica, sem contar como visto */
  const meu = (() => { try { const M = JSON.parse(localStorage.getItem('leo-meta') || '{}'); return !!(M && Array.isArray(M.combs) && M.combs.some(c => c && c.id === id)); } catch { return false; } })();
  const mostra = (q, x) => { $(q).hidden = !x; };
  function erro(t) { $('#erro').textContent = t; mostra('#erro', !!t); }
  function falha(t) { document.body.dataset.st = 'falha'; $('#tit').textContent = t; }

  function pinta() {
    const st = v.st, de = o.de || 'Alguém', hoje = cbYmd(new Date()), D = new Date(o.d + 'T12:00'); document.body.dataset.st = st;
    $('#tit').textContent = st === 'feito' ? 'Combinado cumprido.' : st === 'fechado' ? 'Seu combinado com ' + de + '.' : de + ' quer combinar com você.';
    $('#oque').textContent = '“' + o.t + '”'; $('#mes').textContent = D.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''); $('#dia').textContent = D.getDate();
    const q = cbDiz(o.d, ''); $('#q1').textContent = (q[0].toUpperCase() + q.slice(1)).split(', ')[0]; $('#q2').textContent = o.h ? 'às ' + cbHr(o.h) : o.d < hoje ? D.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }) : 'sem hora marcada';
    const S = { fechado: ['Fechado!', de + ' já sabe.'], feito: ['Feito!', de + ' já sabe que você cumpriu.'], nao: ['Tudo bem.', de + ' vai saber que você não consegue.'], mudar: ['Proposta enviada.', 'Agora é com ' + de + '. Volte a este link para ver a resposta.'] }[st];
    mostra('#sit', !!S); if (S) { $('#st').textContent = S[0]; $('#ss').textContent = S[1]; }
    mostra('#outro', false); mostra('#bs', !S || st === 'nao' || st === 'mudar'); mostra('#bf', st === 'fechado'); mostra('#cart', true);
    $('#sim').textContent = st === 'nao' ? 'Mudei de ideia, combinado!' : st === 'mudar' ? 'Deixa no dia marcado' : 'Combinado!'; mostra('#mudar', st !== 'mudar'); mostra('#nao', st !== 'nao');
    mostra('#lembra', CB_PUSH && Notification.permission !== 'denied' && v.q > Date.now() && !meu);
    $('#lembra').textContent = lembra ? 'Pronto, o Léo vai lembrar você' : 'Me lembrar no dia'; $('#lembra').disabled = lembra;
    /* "Me pagar 200 reais" na agenda de quem recebe vira "Pagar 200 reais (Ana)" */
    const t = o.t.replace(/^me\s+(\S)/i, (x, l) => l.toUpperCase()) + (o.de ? ' (' + o.de + ')' : ''), ev = { id: 'cb' + id, t, d: o.d, h: o.h, f: '', ok: false };
    $('#agenda').href = '../?usar=1&veio=1#levar=j' + cbB64(new TextEncoder().encode(JSON.stringify({ ev: [ev], meta: {}, prefs: {} })));
    mostra('#previa', meu);
  }

  async function busca() {
    const r = await cbPost('/ver', { id }); let x;
    try { x = cbLimpa(await cbAbre(k, r.c)); } catch { throw Object.assign(new Error('link'), { st: 404 }); }
    if (!x.t || !x.d) throw Object.assign(new Error('link'), { st: 404 });
    o = x; v = r;
  }
  async function responde(st, prop) {
    if (ocupado) return; erro('');
    if (meu) return erro('Este combinado é seu. Mande o link para a outra pessoa responder.');
    ocupado = true; document.querySelectorAll('.b').forEach(b => { b.disabled = true; });
    try { const r = await cbPost('/responder', { id, st, ...(prop ? { prop } : {}) }); v.st = r.st; if (navigator.vibrate && (st === 'fechado' || st === 'feito')) navigator.vibrate(18); }
    catch (e) { erro(e.st === 404 ? 'Este combinado não existe mais.' : e.st === 429 ? 'Foram respostas demais. Fale direto com ' + (o.de || 'quem enviou') + '.' : 'Não consegui enviar. Confira a internet e tente de novo.'); }
    ocupado = false; document.querySelectorAll('.b').forEach(b => { b.disabled = false; }); if (!$('#erro').hidden) return;
    pinta(); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function outroDia() { erro(''); mostra('#bs', false); mostra('#bf', false); mostra('#sit', false); mostra('#outro', true); const h = cbYmd(new Date()); $('#pd').min = h; $('#pd').value = o.d > h ? o.d : h; $('#ph').value = o.h; }

  $('#sim').onclick = () => responde('fechado'); $('#nao').onclick = () => responde('nao'); $('#feito').onclick = () => responde('feito');
  $('#mudar').onclick = $('#mudar2').onclick = outroDia; $('#outro-x').onclick = pinta;
  $('#outro').onsubmit = async e => {
    e.preventDefault(); const d = cbDia($('#pd').value), h = cbHora($('#ph').value); if (!d) return erro('Escolha um dia.');
    if (cbQuando(d, h || '23:59') < Date.now()) return erro('Esse horário já passou.');
    if (d === o.d && h === o.h) return erro('Este já é o dia combinado.');
    responde('mudar', await cbFecha(k, { d, h }));
  };
  $('#lembra').onclick = async () => {
    erro(''); $('#lembra').disabled = true; $('#lembra').textContent = 'Ligando…';
    try {
      if (Notification.permission !== 'granted' && await Notification.requestPermission() !== 'granted') { pinta(); return erro('Sem a permissão, o Léo não consegue lembrar você neste aparelho.'); }
      const endereco = await cbInscreve('./'); await cbBancoPoe({ id, k, papel: 'ele', p: o.de, t: o.t, d: o.d, h: o.h }); await cbPost('/avisar', { id, endereco }); lembra = true; pinta();
    } catch { pinta(); erro('Não consegui ligar o lembrete agora. Tente de novo em instantes.'); }
  };
  /* o aviso pede para abrir outro combinado nesta mesma aba */
  addEventListener('hashchange', () => location.reload());
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { const u = e.data && e.data.abrir; if (typeof u === 'string' && new URL(u, location.href).origin === location.origin) { if (u === location.href) location.reload(); else location.href = u; } });
  document.addEventListener('visibilitychange', async () => { if (document.hidden || !v || ocupado || !$('#outro').hidden) return; try { await busca(); pinta(); } catch {} });

  (async () => {
    if (!id) return falha('Este link está incompleto. Peça para quem enviou mandar de novo.');
    for (let i = 0; ; i++) try { await busca(); break; } catch (e) {
      if (i < 2) { await new Promise(r => setTimeout(r, 900)); continue; } /* o link pode chegar antes de o combinado terminar de ser salvo */
      return falha(e.st === 404 ? 'Este combinado não existe mais.' : 'Não consegui abrir. Confira a internet e tente de novo.');
    }
    if (CB_PUSH && Notification.permission === 'granted') try { lembra = v.lemb && (await cbBancoTodos()).some(x => x.id === id); } catch {}
    pinta(); if (!meu && v.st === 'novo') cbPost('/responder', { id, st: 'visto' }).catch(() => {});
  })();
})();
