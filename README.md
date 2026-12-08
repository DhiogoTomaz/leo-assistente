# 🦁 Léo — seu secretário pessoal

<img src="novidade-metas.webp" alt="Metas no Léo 3.6" width="360">

Léo é uma agenda pessoal em formato de app para iPhone, feita com Claude.

## O que ele faz

- **Metas — você diz o que quer conquistar, o Léo acha o tempo.** Escreva “passar no ENEM em novembro” ou “correr 5 km até março”: o Léo monta o plano (com IA, dentro do Claude), encaixa as sessões nos seus horários livres da semana, longe do sono e sem chocar com nada, avisa na hora, remarca quando você falha e mostra seu progresso e suas semanas seguidas. Toda semana ele reabastece a agenda sozinho.
- **Sua agenda do Google** — importe seus compromissos do Google Agenda (arquivo `.ics`), e cada pessoa monta a própria rotina.
- **Compromissos por texto ou voz** — “amanhã 9h dentista” vira compromisso; o botão “Léo, organiza” usa IA para separar frases soltas.
- **Visões de Dia, Semana, Mês e Ano**, com compromissos que se repetem e lembretes.
- **Tarefas com prazo**, que aparecem na agenda.
- **Sono**: registro das noites e calculadora de ciclos.
- **Otimizar rotina**: análise ponto a ponto da semana.
- **Importar** do Google Agenda ou de um arquivo `.ics`.
- **Configurações**: foto de perfil, tema claro/escuro, cor de destaque, reduzir animações.
- Visual de vidro fosco no estilo iOS.

## App do iPhone (.ipa)

O Léo também é um app nativo de iPhone, feito com [Capacitor](https://capacitorjs.com).
A cada mudança na branch `main`, o GitHub compila o app num Mac na nuvem e publica o arquivo
**`Leo.ipa`** em [Releases](../../releases/latest).

### Como instalar com o Sideloadly (Windows ou Mac, grátis)

1. No computador, instale o **iTunes** e o **iCloud** baixados do site da Apple (no Windows, não use as versões da Microsoft Store).
2. Instale o **Sideloadly**: https://sideloadly.io
3. Baixe o `Leo.ipa` mais recente em [Releases](../../releases/latest).
4. Ligue o iPhone no computador com o cabo, desbloqueie e toque em **Confiar**.
5. Abra o Sideloadly, arraste o `Leo.ipa` para ele, digite seu **Apple ID** e clique em **Start**.
6. No iPhone:
   - **Ajustes → Privacidade e Segurança → Modo de Desenvolvedor → Ativar** (o iPhone reinicia).
   - **Ajustes → Geral → VPN e Gerenciamento de Dispositivo →** toque no seu Apple ID **→ Confiar**.
7. Abra o Léo. 🦁

**Importante:** com um Apple ID grátis, a Apple faz o app parar de abrir depois de **7 dias**.
Para renovar, é só repetir o passo 5 (seus dados continuam salvos). O Sideloadly tem a opção de renovar
sozinho quando o iPhone está no mesmo Wi-Fi do computador. Com a conta paga de desenvolvedor da Apple
(US$ 99 por ano), o app dura 1 ano e pode ir para o TestFlight ou para a App Store.

### Para desenvolvedores

```bash
npm install
npm run ios:sync      # copia o app web para o projeto iOS (precisa de Node 24+)
npx cap open ios      # abre no Xcode (só no Mac)
```

## Instalar pelo navegador (sem computador)


1. Abra o link do app: **https://dhiogotomaz.github.io/leo-assistente/**
2. **iPhone:** no Safari, toque em Compartilhar → **Adicionar à Tela de Início**.
   **Android:** no Chrome, toque no menu ⋮ → **Instalar app**.
3. Pronto: o Léo aparece com o ícone do leão, abre em tela cheia e funciona sem internet.

A agenda fica salva só no seu aparelho. Fora do Claude não funcionam a IA (“Léo, organiza”),
o ditado por voz, o login com a conta Claude e a importação direta do Google Agenda.
Para trazer compromissos de outro calendário, use **Configurações → Importar → Usar arquivo .ics**.

## Como publicar (GitHub Pages)

1. Deixe o repositório público: **Settings → Danger Zone → Change visibility → Public**.
2. Em **Settings → Pages**, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)`, e salve.
3. Em 1 ou 2 minutos o app fica no ar no link acima.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | O app inteiro (HTML, CSS e JavaScript) |
| `leo-logo.webp` | Logo do leão |
| `novidade-metas.webp` | Imagem da novidade Metas (a página Novidades usa uma cópia embutida no `index.html`) |
| `manifest.webmanifest` | Nome, cores e ícones do app instalado |
| `sw.js` | Faz o app abrir sem internet |
| `icons/` | Ícones para iPhone, Android e navegador |

Versão 3.6
