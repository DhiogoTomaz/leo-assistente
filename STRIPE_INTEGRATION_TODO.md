# Stripe: o que ainda falta

A sessão de pagamento do Léo fica em [servidor/particular.mjs](servidor/particular.mjs) (`paramsCheckout`).
O Léo chama a API da Stripe direto (sem SDK) e sem `Stripe-Version` fixa, então vale a versão padrão da conta.

## Valores para trocar

Nenhum. `mode`, `line_items`, `success_url` e `cancel_url` já usam valores reais do Léo:

| Campo | Valor | De onde vem |
|-------|-------|-------------|
| mode | subscription | Assinatura do Particular |
| line_items[0].price | preço `particular_mensal` | Buscado pela `lookup_key`; o upsell para o anual fica no painel |
| success_url | `<página do app>?particular=ok&sid={CHECKOUT_SESSION_ID}` | Volta para a mesma versão do app |
| cancel_url | `<página do app>?particular=voltou` | Volta para o app |

## Parâmetros do Checkout Studio (conta real, dez/2026)

**Arquivo:** [servidor/particular.mjs](servidor/particular.mjs)

| Parâmetro | Valor |
|-----------|-------|
| ui_mode | hosted_page |
| billing_address_collection | auto |
| phone_number_collection.enabled | true |
| automatic_tax.enabled | false |
| allow_promotion_codes | false |
| payment_method_collection | always |
| allowed_payment_method_types | card, pix. **Diferença proposital:** sem isto a assinatura só oferece cartão. |
| payment_method_options.pix.mandate_options | amount 6990 (máximo por mês), payment_schedule monthly |
| submit_type | auto |
| name_collection.individual.enabled | true |
| integration_identifier | hosted_web_0001 |
| origin_context | web |
| branding_settings.background_color | #0b0f1a |
| branding_settings.button_color | #ff5a3c (laranja). **Diferença proposital:** o Léo usa a cor que a pessoa escolheu no app (azul, verde, rosa ou dourado; tabela `CORES`). |
| branding_settings.font_family | inter |
| branding_settings.border_style | pill |
| branding_settings.logo | file `file_1Un46BA4O04ZzTsXdJ0M76Ed` (existe só na conta real) |

Removidos por não estarem mais no Studio: `saved_payment_method_options.payment_method_save = enabled`,
`branding_settings.display_name = "Léo · Particular"` e `branding_settings.icon` (URL do ícone 512).
Mantidos por serem do próprio Léo: `customer`, `client_reference_id`, `metadata`, `subscription_data` e `custom_text`.

## Como funciona
1. O app chama `/assinar` no Worker `leo-particular` com o token do Google.
2. O Worker acha ou cria o cliente na Stripe (`metadata.google_sub`) e cria a sessão de pagamento no mensal.
3. A pessoa paga na página da Stripe (pode trocar para o anual ali) e volta para o app com `?particular=ok`.
4. O app pergunta `/status`; a Stripe é a fonte da verdade (sem webhook e sem banco).

## Configuração
- Segredos do GitHub: `STRIPE_SECRET_KEY` (hoje `sk_live`), `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
- O workflow "Servidor do Particular (Stripe)" publica a cada mudança em `servidor/` e cria preços e portal.
- Teste de verdade só no modo teste (cartão 4242 4242 4242 4242). A logo acima não existe na conta de teste:
  para testar lá, envie a logo também no Checkout Studio do modo teste.

## Próximos passos
- [ ] Compra real com o cartão do DhiogoTomaz, depois cancelar e reembolsar pelo painel.
- [ ] Marca da conta (Configurações > Marca): cor da marca #0b0f1a, destaque #ff5a3c, logo; salvar.

Ajuda: https://support.stripe.com e https://docs.stripe.com/mcp
