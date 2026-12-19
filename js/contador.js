/* Contador de visitas do site: Cloudflare Web Analytics.
   Não usa cookies nem guarda nada no aparelho; conta só visitas, páginas, país, aparelho e de onde a pessoa veio.
   Roda apenas no site leoassistente.com: nunca no app das lojas, no github.io nem em testes locais. */
(function () {
  'use strict';
  var TOKEN = '6ac6e4b191e5470e8c118424c8c19f55';
  if (!TOKEN || location.hostname !== 'leoassistente.com' || window.LEO_NATIVO) return;
  var s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', JSON.stringify({ token: TOKEN }));
  document.head.appendChild(s);
})();
