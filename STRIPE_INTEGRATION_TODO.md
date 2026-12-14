# Stripe: o que ainda falta

A sessão de pagamento fica em `servidor/particular.mjs` (`paramsCheckout`). As opções do Checkout Studio
(`ui_mode: hosted_page`, endereço automático, telefone, nome, sem cupom, sem imposto automático,
salvar cartão, `integration_identifier`/`origin_context`) estão aplicadas como o painel mandou.
`mode`, `line_items`, `success_url` e `cancel_url` já usam valores reais do Léo (nada de exemplo para trocar).

## Versão da API
- O Léo não usa SDK da Stripe: chama a API direto, sem `Stripe-Version` fixa, então vale a versão padrão
  da conta. `ui_mode: hosted_page` precisa de uma versão recente (a de contas novas). Se um dia a Stripe
  recusar `hosted_page`, a troca é para `hosted` em `paramsCheckout`.
- O workflow "Servidor do Particular (Stripe)" confere de verdade, em modo teste, se a Stripe aceita a sessão
  (`servidor/conferir.mjs`). Para conferir sem publicar: Actions > Run workflow > marcar "Só conferir".

## Falta fazer
- [ ] Compra de teste no /teste/ com o cartão 4242 4242 4242 4242.
- [ ] Portal do cliente (Configurações > Billing > Portal do cliente): permitir cancelar e trocar cartão.
- [ ] Decidir o que fica só para assinantes (hoje nada é bloqueado).
- [ ] Cobrar de verdade: trocar o segredo `STRIPE_SECRET_KEY` por `sk_live_...` e rodar o workflow
      (só com o OK do DhiogoTomaz). Os preços são criados sozinhos no modo real também.
- [ ] Levar o Particular para a versão oficial (fora de `teste/`), com permissão.
