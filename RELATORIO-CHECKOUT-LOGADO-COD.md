# Relatório — Checkout logado + Pagamento na entrega (COD)

> Ambiente: **desenvolvimento local** (frontend `localhost:3001`, API `localhost:3000`).
> Contexto: o relatório `RELATORIO-BUG-PEDIDO-CONVIDADO-CLIENTE-LOGADO.md` (backend Stockzy)
> apontou que pedidos feitos com sessão ativa viravam pedido de convidado. Este documento
> descreve a correção no frontend e a implementação do COD conforme
> `GUIA-INTEGRACAO-PAGAMENTO-NA-ENTREGA.md`.

---

## 1. Problema original

O checkout do carrinho ([CheckoutModal.tsx](../src/components/checkout/CheckoutModal.tsx)) chamava
sempre `POST /orders/guest`, mesmo com cliente logado. Resultado: `customerId: null` e
`guestToken` preenchido, ou seja, pedido de convidado vinculado a uma conta logada.

A oferta pública ([offers/[offerId]/page.tsx](<../src/app/offers/[offerId]/page.tsx>)) tinha o mesmo
problema, com `POST /orders/guest/from-offer`.

## 2. Correção do checkout logado

| Arquivo | Mudança |
|---|---|
| [lib/api/customer-orders.ts](../src/lib/api/customer-orders.ts) | Nova `createCustomerOrderFromCart`: `POST /customers/orders` com `Authorization` + `x-cart-token`. `paymentMethod` é **sempre enviado explicitamente**. |
| [components/providers/CustomerAuthProvider.tsx](../src/components/providers/CustomerAuthProvider.tsx) | Novo `checkoutCart`: cria o pedido e, para Stripe, cria o PaymentIntent (mesmo padrão de `convertOfferToOrder`). Usa o retry de 401 já existente (`callAuthed`). Se falhar, mostra erro e **nunca cai para o fluxo de convidado**. |
| [components/checkout/CheckoutModal.tsx](../src/components/checkout/CheckoutModal.tsx) | Ramo logado: usa o primeiro endereço salvo, escolha de método (cartão ou entrega) e confirmação. Guest continua igual. |
| [app/offers/[offerId]/page.tsx](<../src/app/offers/[offerId]/page.tsx>) | Se houver cliente logado, redireciona para `/account/offers/[offerId]`, que já fazia a compra autenticada. |

**Retorno após pagamento:** pedido logado volta para `/account/orders/[orderId]` (página já existente,
com polling autenticado).

## 3. Pagamento na entrega (COD)

Só para cliente logado, conforme o guia. Visitante continua sempre com Stripe.

| Arquivo | Mudança |
|---|---|
| [components/checkout/CodConfirmation.tsx](../src/components/checkout/CodConfirmation.tsx) | **Novo.** Campo de 6 dígitos, mensagens de tentativas restantes, bloqueio após esgotar, código expirado, reenvio com cooldown de 60 s (lê também o `RESEND_COOLDOWN` do servidor). |
| [components/checkout/CheckoutModal.tsx](../src/components/checkout/CheckoutModal.tsx) | Opção "Cash on delivery" no passo 1. Após criar o pedido, mostra `CodConfirmation`. Ao confirmar, vai para `/account/orders/[id]`. |
| [app/account/orders/[orderId]/page.tsx](<../src/app/account/orders/[orderId]/page.tsx>) | Pedido COD não pago mostra o formulário de código. Após confirmar, recarrega o pedido. |
| [lib/api/customer-orders.ts](../src/lib/api/customer-orders.ts) | `confirmCodPayment` (`POST .../payment/confirm`), `resendCodPayment` (`POST .../payment/resend-code`). `getCustomerOrder` passa a expor método e validade do código. |
| [lib/api/http.ts](../src/lib/api/http.ts) | `ApiError` agora carrega o corpo do erro em `details`, onde vem `attemptsRemaining`. |
| [types/api/customer-order.ts](../src/types/api/customer-order.ts), [types/view/customer-order.ts](../src/types/view/customer-order.ts) | Tipos de criação com COD, resposta de reenvio e `CreatedCartOrderVM` / `CheckoutCartVM`. |

**Regra de segurança mantida:** `paymentMethod` nunca é omitido. Omitido, o backend assume COD.

## 4. Verificação

### 4.1 Build
- `tsc --noEmit`: sem erros.
- `eslint` nos arquivos alterados: sem erros.
- Páginas `/`, `/cart`, `/offers/[id]`, `/collections/apparel`: 200 no servidor de dev.

### 4.2 Checkout logado (Playwright, conta de teste)
- Login → 201.
- `POST /cart/items` → 201, `POST /customers/orders` → 201, `POST .../payment` → 201, `DELETE /cart` → 200.
- **Nenhum `POST /orders/guest` foi chamado.**
- Tela de pagamento Stripe renderizou.

### 4.3 COD (Playwright + API)
- Criação com `paymentMethod: "cod"` → 201, `awaiting_confirmation`.
- Código errado → 400 `PAYMENT_CODE_INVALID`, UI mostrou "4 attempts left".
- Código correto → 201, redirecionamento para `/account/orders/[id]`, título "Order confirmed!".

### 4.4 Entrega de e-mail (código real recebido na caixa da conta de teste)

| Pedido | Origem do código | Resultado |
|---|---|---|
| `STKZ-00010033` | e-mail de criação | aceito → `paid`, `customerId` preenchido |
| `STKZ-00010032` | e-mail de reenvio | aceito → `paid`, `customerId` preenchido |
| `STKZ-00010034` | e-mail de reenvio (mais recente) | aceito → `paid`, `customerId` preenchido |
| `STKZ-00010034` | código de e-mail anterior ao reenvio | rejeitado (`PAYMENT_CODE_INVALID`) |

Conclusões:
- O e-mail de criação e o de reenvio chegam e funcionam.
- O reenvio invalida o código anterior.
- O cooldown do reenvio responde 429 `RESEND_COOLDOWN` com os segundos restantes.

**Observação:** duas tentativas erradas no `STKZ-00010034` foram feitas durante a investigação (sem
confirmação prévia do código). O pedido foi pago depois, então não há impacto.

## 5. Pendências e limitações

| Item | Situação |
|---|---|
| Reabertura de pedido COD não confirmado pela **tela** da conta | Lógica implementada; testada só pela API. Teste de tela não foi estável. |
| Oferta pública → redirecionamento para `/account/offers/[id]` | Implementado; não testado end-to-end. |
| Pagamento Stripe após as mudanças de COD | Testado antes das mudanças; não reexecutado depois. |
| Endereço do Stripe (AddressElement) | Não pré-preenchido com o endereço salvo nem com o e-mail da conta. O cliente digita de novo. |
| Endereço padrão | A API não tem flag de padrão; usa o primeiro da lista. |
| Textos | Em inglês, seguindo o restante da modal. Português pode ser adotado. |
| Código em produção | Em dev a resposta de criação traz o código; em produção só chega por e-mail. |

## 6. Artefatos de teste (ambiente local)

- Pedidos pagos de teste: `STKZ-00010031`, `STKZ-00010032`, `STKZ-00010033`, `STKZ-00010034`.
- Não há pedidos COD pendentes após os testes.
- Backend **não foi alterado**.
