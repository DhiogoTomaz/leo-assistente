# Servidor do plano Particular (Stripe)

O Léo continua sem servidor para os seus dados: a agenda fica no Google Drive de cada pessoa.
Este servidor pequeno só existe para a cobrança, porque a chave secreta da Stripe não pode ficar no app.

```
App (GitHub Pages) ── token do Google ──▶ Worker (Cloudflare, grátis) ── chave secreta ──▶ Stripe
                                              │
                                              └── confere no Google quem é a pessoa (tokeninfo)
```

- **Sem banco de dados.** Cada conta Google vira um cliente na Stripe com `metadata.google_sub`.
  O status vem sempre da assinatura na Stripe, então não existe nada para sincronizar ou perder.
- **Pagamento:** Stripe Checkout (página da Stripe), cartão e boleto conforme o painel. Pix na Stripe Brasil ainda é só por convite.
- **Gerenciar/cancelar:** portal do cliente da Stripe.
- **Sem teste grátis no pagamento** (o preço é baixo). No app, cada recurso do Particular (Planejar, Modo foco, Fechar o dia) pode ser usado uma vez de graça.
- A página de pagamento sai com a cara do Léo, na cor que a pessoa usa no app (`CORES` em particular.mjs). `vitrine.mjs` deixa o produto e o portal prontos (troca mensal↔anual, sem pausa, cancelamento no fim do período). Cores e ícone do portal e dos recibos: painel da Stripe › Configurações › Marca.
- **Preços:** produto "Léo · Particular", `particular_mensal` (R$ 9,90/mês) e `particular_anual` (R$ 69,90/ano).
  `precos.mjs` cria tudo sozinho se ainda não existir.

## Rotas

| Rota | O que faz |
| --- | --- |
| `GET /status` | `{ particular, status, plano, fim, cancela, testeAte, jaTestou }` da conta que chamou |
| `POST /assinar` `{ plano, volta }` | devolve a URL do Checkout (ou do portal, se já assina) |
| `POST /gerenciar` `{ volta }` | devolve a URL do portal |

Todas pedem `Authorization: Bearer <token do Google>`. O servidor aceita só tokens dos clientes OAuth do Léo
(`GOOGLE_CLIENT_IDS`) e só devolve a pessoa para os endereços de `ORIGENS`.

## Como ligar (uma vez)

1. **Stripe:** crie a conta, fique no **modo teste** e copie a chave secreta (`sk_test_...`) em Desenvolvedores > Chaves de API.
   Em Configurações > Billing > Portal do cliente, ative "cancelar assinatura" e "trocar forma de pagamento".
2. **Cloudflare:** crie a conta grátis, abra Workers e escolha o seu subdomínio `*.workers.dev`.
   Crie um token em Meu perfil > Tokens de API com o modelo **Edit Cloudflare Workers** e copie o **Account ID**.
3. **GitHub:** no repositório, Settings > Secrets and variables > Actions, crie
   `STRIPE_SECRET_KEY`, `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID`.
4. Rode o workflow **Servidor do Particular (Stripe)** (Actions > Run workflow). Ele testa, publica o Worker,
   grava a chave como segredo do Worker e cria os preços. O endereço do servidor aparece no resumo da execução.
5. Coloque esse endereço em `PART_API` no `teste/js/particular.js` (e troque `https://*.workers.dev` na CSP pelo endereço exato).

Para cobrar de verdade, troque o segredo `STRIPE_SECRET_KEY` pela chave `sk_live_...` e rode o workflow de novo.

## Lojas de aplicativo

No app do iPhone e do Android o Particular fica escondido (`LEO_NATIVO`): a Apple e o Google exigem a cobrança
deles para assinaturas digitais dentro do app. Quando o Léo for para as lojas, a assinatura dentro do app vai
precisar da compra nativa (App Store / Google Play Billing), ligada à mesma conta.

## Testes

`node --test tests/particular.test.mjs` (servidor) e `node tests/teste-particular.mjs` (tela, no navegador).
Os dois usam Google e Stripe de mentira (`tests/stripe-falsa.mjs`), sem rede e sem chave.
