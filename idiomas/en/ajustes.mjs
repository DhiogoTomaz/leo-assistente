// O que não é só trocar um texto por outro: ordem das palavras, datas, voz, preço e caminhos.
// Cada item é [trecho exato do arquivo em português, trecho em inglês]. Se o trecho mudar no original, o gerador para e avisa.
const SEMANA = ["['D','S','T','Q','Q','S','S']", "['S','M','T','W','T','F','S']"];
const HORAS = v => [`'h'+(${v}?String(${v}).padStart(2,'0'):'')`, `'h'+(${v}?' '+${v}+'m':'')`];
export const JS = {
  'agenda.js': [SEMANA,
    ["s=sd.getDate()+' de '+MES[m]+', '", "s=MES[m]+' '+sd.getDate()+', '"],
    ["A.getDate()+' a '+B.getDate()+' de '+MES[B.getMonth()]:A.getDate()+' '+MES[A.getMonth()].slice(0,3)+' a '+B.getDate()+' '+MES[B.getMonth()].slice(0,3)", "MES[B.getMonth()]+' '+A.getDate()+' – '+B.getDate():MES[A.getMonth()].slice(0,3)+' '+A.getDate()+' – '+MES[B.getMonth()].slice(0,3)+' '+B.getDate()"],
    ["d.getDate()+' '+DN[d.getDay()]", "DN[d.getDay()]+' '+d.getDate()"],
    ["d.getDate()+' de '+MES[d.getMonth()].slice(0,3)", "MES[d.getMonth()].slice(0,3)+' '+d.getDate()"]],
  'painel.js': [SEMANA],
  'promessa.js': [SEMANA, ["(ano>base?' de '+ano:'')", "(ano>base?' '+ano:'')"], ['/promessa/.test', '/resolution/.test'],
    ["n+(n>1?' vezes':' vez')+' por semana'", "(n===1?'Once':n===2?'Twice':n+' times')+' a week'"]],
  'core.js': [HORAS('m%60')],
  'agora.js': [HORAS('m%60'),
    [String.raw`/arrum|limp|faxin|louca|lavar roupa|organizar (a )?(casa|quarto|cozinha|sala|armario)|\bcasa\b/`, String.raw`/clean|tidy|dishes|laundry|vacuum|declutter|organize (the |my )?(house|room|kitchen|closet|garage)|\bchores?\b/`],
    [String.raw`/impost|\birpf\b|declarac|receita federal|\bleao\b/`, String.raw`/\btax(es)?\b|\birs\b/`],
    ['/e-?mail|mensagem|responder|whats|escrever para/', String.raw`/e-?mail|message|\breply\b|respond|\btext (to )?|write to/`],
    [String.raw`/mercad|supermerc|\bfeira\b|lista de compras|compras do mes/`, String.raw`/grocer|supermarket|shopping list|food shopping/`],
    ['/mudanc|mudar de casa|encaixot|caixas/', String.raw`/\bmoving\b|move out|move house|\bpack(ing)?\b|boxes/`],
    [String.raw`/estud|prova|\bler\b|leitura|capitulo|materia|revisar|licao|dever de|simulado|enem|concurso/`, String.raw`/study|exam|\btest\b|\bread(ing)?\b|chapter|homework|review|lesson|\bquiz\b|\bsat\b/`]],
  'dashboard.js': [HORAS('r').map((x, i) => i ? "'h'+(r?' '+r+'m':'')" : "'h'+(r?String(r).padStart(2,'0'):'')"),
    ["f(w0).replace(/ de .*/,'')+' a '+f(w6)", "f(w0)+' – '+f(w6)"], ["nx.d===t0?'hoje':", "nx.d===t0?'today':"], ['DB_SEM[S.indexOf(pico)].toLowerCase()', 'DB_SEM[S.indexOf(pico)]']],
  'compromisso.js': [["', de '+dCurto", "', from '+dCurto"], ["+' a '+dCurto(a[0].ate)", "+' to '+dCurto(a[0].ate)"], ["'Repete todo dia '+dd.getDate()+' do mês'", "'Repeats every month on day '+dd.getDate()"], ["'Repete todo ano, em '+dd.toLocaleDateString('pt-BR',{day:'numeric',month:'long'})", "'Repeats every year on '+dd.toLocaleDateString('en-US',{day:'numeric',month:'long'})"], ["cf.includes('sono')", "cf.includes('sleep')"], ["(wd===0||wd===6?'todo ':'toda ')+dName(d).toLowerCase()", "'every '+dName(d)"]],
  'fechar.js': [['fcQuando(d).toLowerCase()', "fcQuando(d).replace(/^./,x=>x.toLowerCase())"], ['dn=dName(am).toLowerCase()', 'dn=dName(am)']],
  'planejar.js': [['dName(k).toLowerCase()', 'dName(k)'], ['/🍽️|almo[cç]/i', '/🍽️|lunch/i'], ['/🍽️|jant/i', '/🍽️|dinner/i']],
  'sono.js': [["', '+dt.getDate()+' de '+MES[dt.getMonth()].slice(0,3)", "', '+MES[dt.getMonth()].slice(0,3)+' '+dt.getDate()"]],
  'rotina.js': [['/estudo/i', '/study/i']],
  'metas.js': [["return+a+'h'+(b==='00'?'':b)", "return leo12(x)"], ["'Quantas vezes por semana?'", "'How many times a week?'"], ["plural(days,'dia','dias')+', cerca de '", "plural(days,'day','days')+' until the due date, about '"]],
  'conta-nuvem.js': [["'Conta '+N.nome", "N.nome+' account'"]],
  'ditado.js': [["r.lang='pt-BR'", "r.lang='en-US'"], ["language:'pt-BR'", "language:'en-US'"]],
  'microsoft.js': [["location.pathname.replace(/[^/]*$/,'')", "location.pathname.replace(/(?:en\\/)?[^/]*$/,'')"]],
  // Sem preço em dólar ainda: os botões de assinar ficam desligados (o "Experimentar uma vez" continua).
  'particular.js': [["if(!ptOcup){$('#pt-ok').textContent='Contratar o Particular';$('#pw-ok').textContent='Contratar o Particular'}", "$$('#pt-ok,#pw-ok').forEach(b=>{b.textContent='US price coming soon';b.disabled=true});$$('#pt-pl,#pw-pl,#pt-preco').forEach(e=>e.hidden=true)"]],
  'avisos-push.js': [["b:'Você deita às '+fm(s+30)+'. Hora de largar o celular.'", "b:leo12('Bedtime is at '+fm(s+30)+'. Time to put the phone down.')"]],
  'lembretes.js': [['{body:sub}', '{body:leo12(sub)}']],
  'avisos-sw.js': [["return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');", "return (d.getHours() % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0') + (d.getHours() < 12 ? ' AM' : ' PM');"], ["lang: 'pt-BR'", "lang: 'en'"]],
};
const BLOCO = (id, arq) => [new RegExp(`(<section class='pg' id='pg-${id}'>.*?<div class='pg-b doc[^']*'>)[\\s\\S]*?(\\n</div></div></section>)`), arq];
export const HTML = {
  'index.html': { blocos: [BLOCO('termos', 'termos.html'), BLOCO('priv', 'privacidade.html'), BLOCO('nuvem', 'nuvem.html')], trocas: [
    [/<title>[^<]*<\/title>/, '<title>Léo: free calendar and personal assistant (test)</title>'],
    [/<meta name="claude:search"[^>]*>/, '<meta name="robots" content="noindex">'],
    [/<script type="application\/ld\+json">[\s\S]*?<\/script>/, ''],
    [/<meta property="og:locale" content="pt_BR">/, '<meta property="og:locale" content="en_US">'],
    [/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*"/g, '$1The free calendar and personal assistant you fill in by talking or typing. Tell Léo your plans and it books them, on your phone or computer."'],
    [/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*"/g, '$1Léo: free calendar and personal assistant"'],
    [/(<meta (?:property="og:image:alt"|name="twitter:image:alt") content=")[^"]*"/g, '$1Just tell Léo. It’s booked. A phone showing the day in Léo."'],
    [/<link rel="canonical"[^>]*>/, ''],
    [/<div class='pt-preco' id='pt-preco'>[\s\S]*?<\/div>/, "<div class='pt-preco' id='pt-preco' hidden></div>"],
    [/<details><summary>Como eu pago\?<\/summary>[\s\S]*?<\/details>/, '<details><summary>How much is it in the US?</summary><p>There’s no US price yet. We’ll show it here once Plus is on sale in dollars. Payment will be handled by Stripe, and Léo never sees your card number.</p></details>'],
    [/<small>R\$ 69,90 por ano<br>sai R\$ 5,83 por mês<\/small>/, '<small>US price coming soon</small>'],
    [/<small>R\$ 9,90 por mês<br>sem fidelidade<\/small>/, '<small>US price coming soon</small>'],
    [/<img class='nv-img'[^>]*>/, ''],
    [/<small lang='en'>Language<\/small>/, "<small lang='pt-BR'>Idioma do app</small>"],
    [/<a href='en\/' data-idi='en' hreflang='en' lang='en'>English<\/a>/, "<a href='../' data-idi='pt' hreflang='pt-BR' lang='pt-BR'>Português</a>"],
    [/<script src='js\/pergunta\.js[^>]*><\/script>\n/, ''],
    [/<div class='sh' id='sh11'>.*\n/, ''],
    [/<script src='js\/combinado-base\.js[^>]*><\/script>\n<script src='js\/combinado\.js[^>]*><\/script>\n/, ''],
    [/<link rel='stylesheet' href='css\/combinado\.css[^>]*>\n/, ''],
    [/<script src='js\/planeta-app\.js[^>]*><\/script>\n/, ''],
    [/<link rel='stylesheet' href='css\/planeta\.css[^>]*>\n/, ''],
    [/<link rel='stylesheet' href='css\/papel\.css[^>]*>\n/, ''],
    [/<script src='js\/papel\.js[^>]*><\/script>\n/, ''],
    [/<script src='js\/dados\.js/, "<script src='js/leo-en.js?v=VERSAO'></script>\n<script src='js/ingles-app.js?v=VERSAO'></script>\n$&"],
    [/(<link rel='stylesheet' href='css\/entrada\.css[^>]*>)/, "$1\n<link rel='stylesheet' href='css-en/ingles.css?v=VERSAO'>"],
  ] },
  'instalar.html': { blocos: [], trocas: [
    [/<title>[^<]*<\/title>/, '<title>Install Léo on iPhone and Android (test)</title>'],
    [/<meta property="og:locale" content="pt_BR">/, '<meta property="og:locale" content="en_US">'],
    [/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*"/g, '$1Install Léo on your phone"'],
    [/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*"/g, '$1How to add Léo to your iPhone or Android home screen, step by step. Free, no app store, 1 minute."'],
    [/(<meta property="og:image:alt" content=")[^"]*"/, '$1Just tell Léo. It’s booked. A phone showing the day in Léo."'],
    [/content="https:\/\/leoassistente\.com\/teste\/instalar"/, 'content="https://leoassistente.com/teste/en/instalar"'],
    [/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex">'],
    [/<a href="en\/instalar\.html" data-idi="en" hreflang="en" lang="en">English<\/a>/, '<a href="../instalar.html" data-idi="pt" hreflang="pt-BR" lang="pt-BR">Português</a>'],
  ] },
};
// Textos que ficam como estão: nomes próprios, termos iguais nas duas línguas e trechos que só rodam dentro do Claude.
export const IGUAIS = new Set(['Google', 'Google Drive', 'Microsoft', 'Google Calendar', 'Instagram', 'Threads', 'Facebook', 'Snapchat', 'Pinterest', 'Opera', 'Opera GX', 'Brave', 'Léo', 'Léo:', 'Léo ·', 'Ok', 'OK', 'Normal', 'min', 'Menu',
  'Dashboard', 'Claude', 'Android', 'iPhone', 'Safari', 'Chrome', 'English', 'Português', 'Notification', 'Tab', 'Escape', 'Enter', 'Home', 'End', 'Bearer', 'OneDrive']);
// Palavras que são nome de classe ou de tipo no código daquele arquivo, nunca texto.
export const CHAVES = { 'agora.js': ['seg', 'mais'], 'planejar.js': ['fixo'] };
