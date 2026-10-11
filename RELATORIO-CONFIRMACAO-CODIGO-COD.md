# Relatório — Confirmação do código (pagamento na entrega)

> Ambiente: **desenvolvimento local** (frontend `localhost:3001`, API `localhost:3000`).
> Referência de regras: `GUIA-INTEGRACAO-PAGAMENTO-NA-ENTREGA.md` (seções 3, 4 e 7).
> Relatório geral do checkout: `RELATORIO-CHECKOUT-LOGADO-COD.md`.

---

## 1. Objetivo

Depois que um cliente logado escolhe **Cash on delivery**, o pedido é criado em `pending` e o
backend envia um código de 6 dígitos por e-mail. A confirmação do código é a trava que prova que
foi o próprio cliente quem fez o pedido. Este relatório cobre só essa etapa: a tela, os estados,
as chamadas à API e os testes.

## 2. Onde a confirmação aparece

| Lugar | Quando | Arquivo |
|---|---|---|
| Modal de checkout, logo após criar o pedido | Primeira confirmação, sem sair do fluxo | [CheckoutModal.tsx](../src/components/checkout/CheckoutModal.tsx) |
| Página do pedido na conta (`/account/orders/[orderId]`) | Pedido COD não pago ao reabrir | [account/orders/[orderId]/page.tsx](<../src/app/account/orders/[orderId]/page.tsx>) |

Ambos usam o mesmo componente: [CodConfirmation.tsx](../src/components/checkout/CodConfirmation.tsx).

## 3. Comportamento do componente

| Situação | O que o cliente vê |
|---|---|
| Entrada | Campo de 6 dígitos (só números, máx. 6) e botão **Confirm order**, habilitado só com 6 dígitos. |
| Código correto | Chama `onConfirmed`. Na modal, vai para `/account/orders/[id]`. Na conta, recarrega o pedido e a tela passa a "Order confirmed!". |
| Código errado (`PAYMENT_CODE_INVALID`) | Mensagem "Incorrect code. N attempts left." e o campo é limpo. Com 0 tentativas, a entrada trava. |
| Tentativas esgotadas (`PAYMENT_CODE_ATTEMPTS_EXCEEDED`) | Entrada travada e mensagem pedindo novo código. O botão de reenvio vira o principal. |
| Código expirado (`PAYMENT_CODE_EXPIRED`, ou validade passada) | Entrada travada e reenvio como ação principal. A expiração é marcada por um timer, não por cálculo no render. |
| Pedido já confirmado (`PAYMENT_ALREADY_CONFIRMED`) | Trata como sucesso (`onConfirmed`). |
| Outro erro | "We couldn't confirm the code. Please try again." |
| Reenvio | Gera código novo (o anterior deixa de valer). Mostra "A new code was sent to your email." e inicia cooldown de 60 s. |
| Reenvio em cooldown (`RESEND_COOLDOWN`) | Mostra "Please wait Ns…" usando os segundos que o servidor devolve, e inicia o contador. |

## 4. Camada de dados

| Função | Chamada | Retorno para a UI |
|---|---|---|
| `confirmCod` (provider) | `POST /customers/orders/:id/payment/confirm` com `{ code }` | `{ ok: true }` ou `{ ok: false, code, attemptsRemaining }`. Erros de código **não** vão para o banner global. |
| `resendCod` (provider) | `POST /customers/orders/:id/payment/resend-code` | `{ ok: true, expiresAt }` ou `{ ok: false, cooldownSeconds }`. |
| `ApiError.details` ([http.ts](../src/lib/api/http.ts)) | Corpo do erro | Carrega `attemptsRemaining`, que a UI usa na mensagem. |

Ambas as chamadas usam o Bearer da sessão com o mesmo retry de 401 do provider (`callAuthed`).

## 5. Verificação

### 5.1 Build
- `tsc --noEmit` e `eslint` nos arquivos da confirmação: sem erros.

### 5.2 Testes com a API (conta de teste, dev local)

| Pedido | Passo | Resultado |
|---|---|---|
| `STKZ-00010033` | Confirmação com o código do e-mail de criação | 201, `paid`, `customerId` preenchido |
| `STKZ-00010032` | Reenvio e confirmação com o código do e-mail de reenvio | Reenvio 201. Confirmação 201, `paid` |
| `STKZ-00010032` | Reenvio imediato (cooldown) | 429 `RESEND_COOLDOWN`, "Please wait 58s…" |
| `STKZ-00010034` | Código de criação depois de um reenvio | 400 `PAYMENT_CODE_INVALID`, código anterior invalidado |
| `STKZ-00010034` | Código do e-mail de reenvio mais recente | 201, `paid`, `customerId` preenchido |

### 5.3 Testes de tela (Playwright, conta de teste, pedidos criados pela API)

Script: `ui-cod-confirm.js` (cenários A e B) e `ui-cod-expired.js` (cenário C).

| Cenário | Verificação | Resultado |
|---|---|---|
| A | Reabrir pedido COD não confirmado pela conta | PASS: título "Confirm your order" |
| A | Código errado | PASS: "Incorrect code. 4 attempts left." |
| A | Código correto | PASS: "Order confirmed!" na mesma página |
| A | Total do pedido após confirmar | PASS: `Total $300.00` (sem NaN) |
| B | 5 códigos errados | PASS: entrada travada, "Incorrect code. 0 attempts left." |
| B | Estado travado | PASS: botão "Send a new code" vira principal |
| B | Reenvio | PASS: destrava e inicia "Resend code in 60s" |
| B | Contador do cooldown | PASS: 60s → 58s em 2 s |
| C | Código expirado (validade passada, simulada no navegador) | PASS: "Send a new code" como ação principal; link secundário ausente |

Capturas: `ui-A1-reopened.png`, `ui-A2-wrong.png`, `ui-A3-confirmed.png`, `ui-B1-locked.png`,
`ui-B2-resent-cooldown.png`, `ui-C-expired.png` (na pasta de scratchpad da sessão).

**Sobre o cenário C:** a expiração real leva 24 h. A validade foi trocada apenas na resposta que
o navegador recebe, sem tocar no backend. O que se testa é a reação da tela à expiração.

**Bug encontrado e corrigido durante os testes:** a página do pedido mostrava `Total $NaN`.
A API de detalhe devolve `total` (número), e o mapeamento lia `totalAmount`. Corrigido em
`lib/api/customer-orders.ts` (`api.total ?? api.totalAmount`) e no tipo
`types/api/customer-order.ts`. Verificado depois da correção.

### 5.4 E-mail
- Os códigos de criação e de reenvio chegaram à caixa da conta de teste e foram aceitos.
- O código anterior ao reenvio foi rejeitado.

## 6. Limitações e pendências

| Item | Situação |
|---|---|
| Reabertura de pedido COD não pago pela **tela** da conta | **Testada** (cenário A/B, tela real). |
| Estados da UI (tentativas esgotadas, expirado, cooldown) | **Testados na tela** (cenários B e C). |
| Expiração real (24 h) | Simulada na resposta do navegador. Não se espera 24 h. |
| Mensagens | Em inglês, como o resto da modal. |
| Tentativas | As duas tentativas erradas do `STKZ-00010034` foram minhas, durante a investigação, sem confirmação prévia do código. O pedido foi pago depois. |
| Produção | Em dev a criação devolve o código na resposta, para testes. Em produção o código só chega por e-mail. A tela não depende disso. |

## 7. Artefatos

- Nenhum pedido COD pendente ficou nos testes.
- Pedidos pagos de teste: `STKZ-00010031` a `STKZ-00010034`.
- Pedidos COD criados nos cenários de tela (confirmados nas capturas/logs): `STKZ-00010039` (cenário B, na captura de tela) e `STKZ-00010042` (cenário C). Os cenários A e B criam pedidos a cada execução.
- Códigos de confirmação não são registrados neste relatório.
- Backend **não foi alterado**.

> **Nota:** os pedidos dos cenários A, B e C ficaram pendentes ou pagos conforme o teste.
> Os cenários de tela criam pedidos COD novos a cada execução. Nenhum código foi registrado aqui.
