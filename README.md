# 🦁 Léo — seu secretário pessoal

**Use agora: https://dhiogotomaz.github.io/leo-assistente/**

Léo é uma agenda pessoal gratuita em formato de app. Funciona no navegador do celular ou do computador,
pode ser instalada na tela de início e abre mesmo sem internet.

<img src="novidade-metas.webp" alt="Metas no Léo" width="360">

## O que ele faz

- **Entrar com Google (opcional)**: seu perfil e sua agenda ficam numa pasta privada do Léo no seu
  Google Drive, e você encontra tudo em qualquer aparelho. O Léo não mexe na sua Agenda do Google nem nos seus
  outros arquivos. Sem login, tudo fica só no seu aparelho.
- **Léo, organiza**: escreva ou fale “amanhã 9h dentista e sexta pagar boleto” e o Léo separa tudo em compromissos.
  Entende datas (hoje, amanhã, sexta, dia 15, 15/12, 5 de janeiro), horários (9h, 14h30, às 3 da tarde, meio-dia),
  intervalos (das 9 às 10, até 21h, por 2 horas) e repetições (todo dia, toda segunda e quarta, de segunda a sexta).
- **Ditado por voz** pelo microfone do próprio navegador.
- **Compromissos** com visões de Dia, Semana, Mês e Ano, compromissos que se repetem e lembretes.
- **Metas**: diga o que quer conquistar e o Léo monta o plano (ritmo, duração, prazo e passos) e encaixa as sessões
  nos seus horários livres da semana.
- **Tarefas com prazo**, que aparecem na agenda.
- **Sono**: registro das noites e calculadora de ciclos.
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

O Léo não vende dados, não mostra anúncios e não usa rastreadores.
Leia a [Política de privacidade](https://dhiogotomaz.github.io/leo-assistente/privacidade/) e os
[Termos de uso](https://dhiogotomaz.github.io/leo-assistente/termos/).
Dúvidas ou problemas: [abra uma conversa aqui](../../issues).

## Para desenvolvedores

O app inteiro está em `index.html` (HTML, CSS e JavaScript, sem etapa de build).
O site é publicado pelo GitHub Pages a partir da branch `main`.

| Arquivo | O que é |
|---|---|
| `index.html` | O app inteiro |
| `sw.js` | Faz o app abrir sem internet (mude o nome do `CACHE` a cada versão) |
| `manifest.webmanifest` | Nome, cores e ícones do app instalado |
| `privacidade/`, `termos/` | Páginas públicas usadas também na tela de login do Google |
| `icons/`, `leo-logo.webp` | Ícones e logo |
| `ios/`, `capacitor.config.json` | Projeto do app nativo de iPhone (Capacitor), compilado pelo GitHub Actions |

### App nativo de iPhone (.ipa)

A cada mudança na `main`, o GitHub compila um `Leo.ipa` sem assinatura e publica em
[Releases](../../releases/latest). Para instalar, use o [Sideloadly](https://sideloadly.io) com seu Apple ID.
Com um Apple ID grátis o app precisa ser reinstalado a cada 7 dias.

```bash
npm install
npm run ios:sync      # copia o app web para o projeto iOS (precisa de Node 24+)
npx cap open ios      # abre no Xcode (só no Mac)
```

Versão 3.8
