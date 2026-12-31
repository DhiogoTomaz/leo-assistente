# 🦁 Léo — seu secretário pessoal

**Use agora: https://dhiogotomaz.github.io/leo-assistente/**

Léo é uma agenda pessoal gratuita em formato de app. Funciona no navegador do celular ou do computador,
pode ser instalada na tela de início e abre mesmo sem internet.

<img src="novidade-metas.webp" alt="Metas no Léo" width="360">

## Novo na 3.15

- **Planejar meu dia**: diga como está sua energia e quais são as 3 coisas mais importantes. O Léo encaixa as tarefas
  nos horários livres, com pausas e refeições, mostra a prévia, explica cada escolha e só coloca na agenda quando você confirma.
- **Modo foco**: uma tela calma só com a atividade de agora, um anel de tempo que esvazia e o que vem depois.
  “Começar só 5 minutos” e “Quebrar em passos” ajudam a destravar. Se o horário estoura, o Léo oferece empurrar o resto do dia.
- **Hoje está difícil**: ficam os compromissos fixos e no máximo uma prioridade; o resto vai para os próximos dias livres,
  com prévia e desfazer.
- **Fechar o dia**: ritual de 2 minutos à noite (o que você fez, o que ficou aberto, como foi o dia e a prévia de amanhã),
  com convite no horário que você escolher e uma sequência de dias fechados sem cobrança no dashboard.
- **Sono novo**: página reorganizada com resumo da noite, registro rápido, semana, ciclos, histórico e dicas.
- **Lembretes no app**: no iPhone e no Android, os lembretes (e o convite para fechar o dia) chegam como notificações
  do sistema, mesmo com o Léo fechado. Tocar na notificação abre o dia certo.
- **Atalhos do ícone**: toque e segure o ícone do Léo para criar um compromisso, falar ou abrir o dia de hoje.
- Mais acessibilidade (teclado, leitores de tela) e correções de segurança.

## O que ele faz

- **Entrar com Google ou Microsoft (obrigatório desde a 3.11)**: seu perfil e sua agenda ficam numa pasta privada
  do Léo no seu Google Drive (`drive.appdata`) ou no seu OneDrive (`Aplicativos/Léo`), e você encontra tudo em
  qualquer aparelho. O Léo não vê seus outros arquivos. Quem usava sem conta não perde nada: no primeiro login, a
  agenda do aparelho é juntada com a da conta. A página "Onde ficam seus dados" explica a permissão que é pedida.
- **No computador**: menu fixo à esquerda, agenda larga e janelas no centro da tela (a partir de 1024 px).
- **Login com Microsoft**: fica escondido até ter o ID do app do Microsoft Entra (`npm run microsoft -- <id>`;
  veja como registrar no topo de `scripts/microsoft.mjs`).
- **Léo, organiza**: escreva ou fale “amanhã 9h dentista e sexta pagar boleto” e o Léo separa tudo em compromissos.
  Entende datas (hoje, amanhã, sexta, dia 15, 15/12, 5 de janeiro), horários (9h, 14h30, às 3 da tarde, meio-dia),
  intervalos (das 9 às 10, até 21h, por 2 horas) e repetições (todo dia, toda segunda e quarta, de segunda a sexta).
- **Ditado por voz** pelo microfone do próprio navegador.
- **Compromissos** com visões de Dia, Semana, Mês e Ano, compromissos que se repetem e lembretes.
- **Metas**: diga o que quer conquistar e o Léo monta o plano (ritmo, duração, prazo e passos) e encaixa as sessões
  nos seus horários livres da semana.
- **Tarefas com prazo**, que aparecem na agenda.
- **Sono**: registro das noites e calculadora de ciclos.
- **Planejar meu dia**, **Modo foco** e **Fechar o dia** (veja acima).
- **Otimizar rotina**: análise ponto a ponto da semana.
- **Importar** compromissos de um arquivo `.ics` (Google Agenda, Outlook, Apple).
- **Personalização**: foto de perfil, tema claro ou escuro, cor de destaque e menos animações.

## Instalar no celular

1. Abra **https://dhiogotomaz.github.io/leo-assistente/**
2. **iPhone:** no Safari, toque em Compartilhar → **Adicionar à Tela de Início**.
   **Android:** no Chrome, toque no menu ⋮ → **Instalar app**.
3. Pronto: o Léo aparece com o ícone do leão e abre em tela cheia.

Para trazer compromissos de outro calendário: **Conta → Importar compromissos → Usar arquivo .ics**.

Tudo isso funciona no próprio aparelho, sem servidor. O Léo também roda dentro do Claude, onde o “organiza” e as Metas usam IA.

## Privacidade

O Léo não vende dados, não mostra anúncios e não usa ferramentas de análise ou de publicidade.
No site, o script de login do Google é carregado ao abrir a página (a política explica o que o Google recebe).
Leia a [Política de privacidade](https://dhiogotomaz.github.io/leo-assistente/privacidade/) e os
[Termos de uso](https://dhiogotomaz.github.io/leo-assistente/termos/).
Dúvidas ou problemas: [abra uma conversa aqui](../../issues).

## Para desenvolvedores

O app é HTML, CSS e JavaScript puro, sem etapa de build: o GitHub Pages publica a branch `main` do jeito que está.

| Arquivo | O que é |
|---|---|
| `index.html` | A estrutura das telas e a política de segurança (CSP) |
| `css/app.css` | Todo o visual |
| `js/leo-local.js` | “Léo, organiza” e o plano de metas sem internet (entende frases em português) |
| `js/dados.js` | Valida tudo o que é carregado (aparelho, Google Drive, arquivos importados) |
| `js/core.js` | Funções básicas, estado e preferências |
| `js/agenda.js` | Agenda: dia, semana, mês e ano |
| `js/navegacao.js` | Menu, páginas, entrar e sair |
| `js/compromisso.js` | Criar e editar compromissos |
| `js/sono.js`, `js/rotina.js`, `js/tarefas.js`, `js/metas.js` | Cada página do app |
| `js/lembretes.js` | Lembretes e avisos na tela (no app, notificações do sistema) |
| `js/planejar.js`, `js/agora.js`, `js/fechar.js` | Planejar meu dia, Modo foco / Hoje está difícil, Fechar o dia |
| `js/app-nativo.js` | Só no app: atalhos do ícone, links `leo://`, toque nas notificações, botão Voltar do Android |
| `js/acessivel.js` | Acessibilidade: foco e teclado nas janelas (carrega depois do `main.js`) |
| `js/perfil.js`, `js/importar.js`, `js/ditado.js` | Foto de perfil, importar .ics, ditado por voz |
| `js/conta-nuvem.js` | Login com Google e sincronização pelo Drive |
| `js/main.js` | Liga o app (carrega por último) |
| `sw.js` | Faz o app abrir sem internet |
| `manifest.webmanifest` | Nome, cores e ícones do app instalado |
| `privacidade/`, `termos/` | Páginas públicas usadas também na tela de login do Google |
| `icons/`, `leo-logo.webp`, `novidade-metas.webp` | Ícones e imagens |
| `ios/`, `capacitor.config.json` | Projeto do app nativo de iPhone (Capacitor), compilado pelo GitHub Actions |
| `teste/` | Cópia de teste do site, sem service worker, em `/leo-assistente/teste/` |
| `tests/` | Testes automáticos |

Os arquivos de `js/` são scripts comuns carregados em ordem no fim do `index.html`. Eles compartilham as
mesmas variáveis globais, então a ordem importa: um arquivo só pode usar, ao carregar, o que veio antes dele.

### Nova versão

```bash
npm run versao -- 3.10.0   # troca a versão no package.json, no sw.js (cache) e no index.html
```

Se criar um arquivo novo em `js/` ou `css/`, coloque-o no `index.html`, na lista `FILES` do `sw.js`
e, se for pasta nova, em `scripts/build-www.mjs`.

### Segurança

- **CSP** no `index.html`: só roda script do próprio site e do login do Google. Nada de `onclick=`,
  `<script>` ou `style=` dentro do HTML; use os arquivos de `js/` e `css/`.
- Texto digitado pela pessoa entra na tela só com `textContent` (a função `h()`), nunca com `innerHTML`.
- Dados do aparelho, do Google Drive e de arquivos `.ics` passam por `js/dados.js` antes de serem usados.
- O token do Google fica só na memória e no `sessionStorage`; o e-mail e o nome ficam no aparelho.
- O script do Google (`accounts.google.com/gsi/client`) não aceita SRI porque o Google o atualiza sem aviso;
  a CSP limita de onde ele pode vir.

### Testes

```bash
npm test                 # rápidos, sem navegador
npx playwright install chromium
npm run test:navegador   # abre o app num navegador, usa todas as telas, testa offline e dados corrompidos
node tests/teste-bugs.mjs        # e teste-seguranca, teste-fechar, teste-agora: rodam no /teste/;
BASE=/ node tests/teste-bugs.mjs # com BASE=/ rodam na versão oficial (raiz)
```

Eles rodam sozinhos em cada pull request (aba Actions → Testes).

### App nativo de iPhone (.ipa)

A cada mudança na `main`, o GitHub compila um `Leo.ipa` sem assinatura e publica em
[Releases](../../releases/latest). Para instalar, use o [Sideloadly](https://sideloadly.io) com seu Apple ID.
Com um Apple ID grátis o app precisa ser reinstalado a cada 7 dias.

```bash
npm install
npm run ios:sync      # copia o app web para o projeto iOS (precisa de Node 24+)
npx cap open ios      # abre no Xcode (só no Mac)
```

### Arquivo da Play Store (.aab)

Actions → **Gerar arquivo da Play Store (.aab)** → Run workflow. Com os segredos da chave sai `Leo-play-store`; sem eles, só um
arquivo de conferência. O mesmo workflow abre a versão final em um Android 16 no emulador. O Android assina de novo na Play
Store: cadastre no Google Cloud também o SHA-1 que aparece em Play Console → Assinatura de apps.

### App nativo de Android (.apk)

A cada mudança na `main`, o GitHub compila um `Leo.apk` e publica em [Releases](../../releases).
Em cada pull request ele também compila, para conferir que nada quebrou (aba Actions → Gerar app do Android).

```bash
npm run android:sync   # copia o app web para o projeto Android (precisa de Node 24+)
npx cap open android   # abre no Android Studio
```

### Voz e login do Google dentro do app

No app (iPhone e Android) o Léo não usa o navegador para isso, porque o WebView não tem ditado e o Google
não deixa fazer login por popup dentro dele. Ele usa plugins nativos:

- **Ditado:** `@capacitor-community/speech-recognition` (Speech no iPhone, SpeechRecognizer no Android), em pt-BR.
- **Login do Google:** `@capgo/capacitor-social-login` (Google Sign-In no iPhone, Credential Manager no Android),
  com o mesmo escopo `drive.appdata` do site. O código fica em `js/conta-nuvem.js` e `js/nativo.js`.

A sincronização é automática: no app o acesso ao Google é renovado em silêncio; no site, o Google só permite
renovar depois de um toque, então o próximo toque em qualquer lugar do Léo renova (a janelinha abre e fecha sozinha).
O aviso "Toque para sincronizar" só aparece se a renovação automática falhar.

O que precisa ser feito uma vez no [Google Cloud](https://console.cloud.google.com/apis/credentials),
no mesmo projeto do cliente web que o site já usa:

1. **iPhone:** criar um ID do cliente OAuth do tipo **iOS**, com o ID do pacote `com.dhiogotomaz.leo`.
   Depois rodar `npm run google:ios -- <id>.apps.googleusercontent.com` e fazer commit (grava o ID em
   `js/conta-nuvem.js` e o esquema de retorno no `Info.plist`). Sem isso, o app avisa que o login ainda não está ativado.
2. **Android:** criar uma chave de assinatura fixa
   (`keytool -genkeypair -v -keystore leo.jks -alias leo -keyalg RSA -keysize 2048 -validity 10000`),
   guardar nos segredos do repositório `LEO_KEYSTORE_BASE64` (o arquivo em base64) e `LEO_KEYSTORE_SENHA`,
   e criar um ID do cliente OAuth do tipo **Android** com o pacote `com.dhiogotomaz.leo` e o SHA-1 que
   aparece no log do workflow. O Android usa o cliente web que já existe (`GG_ID`).
3. Se a tela de consentimento estiver em modo **Teste**, adicionar as contas Google que vão testar em Público-alvo → Usuários de teste.

Versão 3.25.2
