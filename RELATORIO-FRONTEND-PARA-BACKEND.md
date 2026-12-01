# Banzylo Delivery — Estrutura do Frontend para a Arquitetura do Backend

> **Para:** equipa de backend
> **Objetivo:** descrever como o site está construído (páginas, dados exibidos, formulários e fluxos) para servir de base à arquitetura do backend e ao contrato da API.
> **Estado do frontend:** UI/UX concluída, **sem integração**. Todos os dados são hoje estáticos (ficheiro de conteúdo) ou simulados no browser, e estão marcados com `TODO` no código.
> **Data:** 29/11/2026

---

## Índice

1. [Resumo](#1-resumo)
2. [Stack e como o frontend chama a API](#2-stack-e-como-o-frontend-chama-a-api)
3. [Mapa do site](#3-mapa-do-site)
4. [Elementos globais (todas as páginas)](#4-elementos-globais-todas-as-páginas)
5. [Páginas: conteúdo, dados e ações](#5-páginas-conteúdo-dados-e-ações)
6. [Formulários: campos, validação e valores](#6-formulários-campos-validação-e-valores)
7. [Modelo de dados proposto](#7-modelo-de-dados-proposto)
8. [Ciclo de vida do pedido (estados)](#8-ciclo-de-vida-do-pedido-estados)
9. [Endpoints propostos](#9-endpoints-propostos)
10. [API existente (herdada do Banzylo Shop) que pode ser reutilizada](#10-api-existente-herdada-do-banzylo-shop-que-pode-ser-reutilizada)
11. [Pontos de integração no código do frontend](#11-pontos-de-integração-no-código-do-frontend)
12. [Requisitos transversais](#12-requisitos-transversais)
13. [Questões em aberto](#13-questões-em-aberto)

---

## 1. Resumo

O Banzylo Delivery é um site de **serviço de entregas em Angola** (recolha, transporte e entrega) para particulares, comerciantes e empresas. O frontend tem **9 páginas públicas**. As funcionalidades que dependem do backend são:

| Funcionalidade | Página | Prioridade sugerida |
|---|---|---|
| **Criar pedido de entrega** (formulário de 4 passos) | `/solicitar-entrega` | 🔴 Alta (é o núcleo do negócio) |
| **Estimar o preço** antes de confirmar | `/solicitar-entrega` | 🔴 Alta |
| **Rastrear encomenda** por código | `/rastrear` (e o campo de rastreio no topo da Home) | 🔴 Alta |
| **Formulário de contacto** | `/contactos` | 🟡 Média |
| **Pedido de proposta para empresas** (lead comercial) | `/empresas` | 🟡 Média |
| **Login de cliente** (área de cliente) | `/entrar` | 🟢 Fase seguinte (hoje mostra "em breve") |
| **Conteúdo gerível** (serviços, FAQ, contactos, textos) | todas | 🟢 Opcional (hoje está num ficheiro estático) |

---

## 2. Stack e como o frontend chama a API

| Item | Valor |
|---|---|
| Framework | **Next.js 16** (App Router), React 19, TypeScript |
| Estilos | Tailwind CSS v4 |
| Renderização | Páginas institucionais **estáticas**; `/rastrear` e `/solicitar-entrega` são **dinâmicas** (leem a query string) |
| URL da API | variável `NEXT_PUBLIC_API_BASE_URL` (ver `.env.example`) |
| Cliente HTTP | `src/lib/api/http.ts` → função única `apiFetch<T>(path, options)` |

### Convenções que o cliente HTTP já espera (manter no backend novo)

- Corpo JSON com `Content-Type: application/json`. `FormData` também é suportado, para uploads.
- **Formato de erro:** `{ "code": "STRING_CODE", "message": "texto legível" }`. `message` também pode ser `string[]` (erros de validação ao estilo NestJS/class-validator). Os campos extra do erro são expostos ao frontend como `details`.
- `204 No Content` é tratado como resposta vazia.
- **Autenticação de cliente** (já usada no Shop): `Authorization: Bearer <accessToken>` + endpoint de refresh (`/customers/refresh`).
- Cache: o frontend pode revalidar respostas públicas (ex.: serviços e FAQ a cada 60–300 s). Mutações não usam cache.

> O backend do Banzylo Shop aparenta ser **NestJS** (formato de erro class-validator). Se o Delivery usar o mesmo backend ou o mesmo padrão, a integração fica direta.

---

## 3. Mapa do site

| Rota | Página | Tipo | Dados do backend necessários |
|---|---|---|---|
| `/` | Início (Home) | Estática | Serviços, FAQ, contactos (opcional via CMS). O campo de rastreio redireciona para `/rastrear?codigo=…` |
| `/servicos` | Serviços | Estática | Lista de serviços (com âncoras `#recolha`, `#entrega-rapida`, `#entrega-comercial`, `#personalizadas`) |
| `/sobre-nos` | Sobre Nós | Estática | Texto institucional (opcional via CMS) |
| `/empresas` | Para Empresas | Estática + formulário | **POST** lead de empresa |
| `/perguntas-frequentes` | FAQ | Estática | Lista de perguntas/respostas (opcional via CMS) |
| `/contactos` | Contactos | Estática + formulário | Contactos da empresa + **POST** mensagem de contacto |
| `/solicitar-entrega` | Solicitar Entrega | Dinâmica | Serviços, zonas, tamanhos, formas de pagamento, **estimativa de preço**, **POST** pedido. Aceita `?servico=<slug>` para pré-selecionar o serviço |
| `/rastrear` | Acompanhar encomenda | Dinâmica | **GET** rastreio por código. Lê `?codigo=BZ-XXXXXX` |
| `/entrar` | Entrar | Estática + formulário | **POST** login (fase seguinte) |

Navegação principal (cabeçalho): Início · Sobre Nós · Serviços ▾ (os 4 serviços) · Para Empresas · Perguntas Frequentes · Contactos · botões **Entrar** e **Solicitar Entrega**.

---

## 4. Elementos globais (todas as páginas)

| Elemento | Dados que mostra | Origem hoje | Ideal com backend |
|---|---|---|---|
| **Barra de topo** | Cidade, telefone, email, link "Acompanhe a sua encomenda" | `src/content/delivery.ts` → `contact` | `GET /site/config` (cacheável) |
| **Cabeçalho** | Menu; o submenu "Serviços" lista os 4 serviços (título + descrição curta) | `mainNav`, `services` | Serviços via API (opcional) |
| **Rodapé** | Slogan, links de serviços, contactos, horário, selos de confiança | `brand`, `contact`, `services`, `trustBadges` | `GET /site/config` |
| **Botão WhatsApp flutuante** | Link `https://wa.me/<número>` | `contact.whatsappHref` | `GET /site/config` |

**Valores atuais (são do template e têm de ser confirmados):**

```json
{
  "city": "Luanda, Angola",
  "phoneDisplay": "+244 923 000 000",
  "phoneHref": "tel:+244923000000",
  "email": "apoio@banzylo.ao",
  "whatsappHref": "https://wa.me/244923000000",
  "hours": "Segunda a sábado, 08h–20h"
}
```

---

## 5. Páginas: conteúdo, dados e ações

### 5.1 Início (`/`)

| Secção | Conteúdo | Dados | Ação |
|---|---|---|---|
| Hero | Título, slogan, 2 CTAs, **campo de rastreio**, 3 benefícios | Estáticos | O formulário de rastreio navega para `/rastrear?codigo=<código>` (sem chamada à API nesta página) |
| Os Nossos Serviços | 4 cartões | `services[]` | Links para `/servicos#<slug>` |
| Solicite. Acompanhe. Receba. | Texto + CTA | Estático | — |
| Como funciona (8 passos) | Lista + telemóvel ilustrativo | **Estático e ilustrativo** (nomes, valores e mapa são de exemplo; não vêm da API) | — |
| Do pedido à entrega | 5 fotos com etapas | Estático | — |
| Para quem é o serviço | Particulares / Comerciantes / Empresas | Estático | — |
| Perguntas frequentes | Acordeão | `faqs[]` | — |
| CTA final | Texto + botões | Estático | Links para `/solicitar-entrega` e para o WhatsApp |

### 5.2 Serviços (`/servicos`)

Lista detalhada dos serviços. Cada serviço tem um botão **"Pedir este serviço"** que abre `/solicitar-entrega?servico=<slug>`.

Estrutura de cada serviço (usada no cabeçalho, na Home, nesta página e no formulário do pedido):

```ts
type Service = {
  slug: "recolha" | "entrega-rapida" | "entrega-comercial" | "personalizadas";
  icon: "package" | "bike" | "store" | "map-pin";   // ícone do frontend
  title: string;   // "Entrega Rápida"
  text: string;    // descrição curta (1 linha)
  long: string;    // descrição longa (página Serviços)
  points: string[];// 2–3 destaques
};
```

| slug | Título | Descrição curta |
|---|---|---|
| `recolha` | Recolha de Produtos | Levamos o que precisa, onde estiver. |
| `entrega-rapida` | Entrega Rápida | Com agilidade e eficiência. |
| `entrega-comercial` | Entrega Comercial | Parceria ideal para o seu negócio. |
| `personalizadas` | Entregas Personalizadas | Para si, com total flexibilidade. |

> Se os serviços vierem da API, o `slug` tem de ser **estável**, porque é usado em URLs (`?servico=`, `#âncora`).

### 5.3 Sobre Nós (`/sobre-nos`)

Texto institucional, missão, visão e 4 valores (Rapidez, Segurança, Proximidade, Transparência). **Conteúdo provisório.** Não precisa de backend, a não ser que queiram geri-lo num CMS.

### 5.4 Para Empresas (`/empresas`)

Vantagens (6 cartões), "Como começar" em 3 passos e o **formulário de proposta** (ver §6.3). As condições apresentadas (recolhas agendadas, faturação mensal, gestor de conta, relatórios, prova de entrega) são **provisórias** e implicam funcionalidades de backend futuras:

- conta empresarial com vários pedidos;
- faturação mensal agregada;
- relatórios de entregas;
- prova de entrega (assinatura, foto ou código).

### 5.5 Perguntas Frequentes (`/perguntas-frequentes`)

6 perguntas e respostas (`faqs: { q: string; a: string }[]`). As respostas mencionam regras de negócio que o backend tem de confirmar:

- o **preço** depende da distância, do tamanho e do serviço, e é mostrado antes de confirmar;
- há entregas **fora de Luanda** (outras províncias);
- o **código de rastreio** é enviado após a confirmação;
- **pagamentos:** transferência, Multicaixa Express ou numerário na entrega;
- **empresas:** contratos de volume, recolhas agendadas e faturação mensal.

### 5.6 Contactos (`/contactos`)

5 cartões de canal (WhatsApp, Telefone, Email, Morada, Horário) e o **formulário de contacto** (ver §6.2).

### 5.7 Solicitar Entrega (`/solicitar-entrega`) — núcleo do negócio

Formulário de **4 passos** com um **resumo lateral fixo** (serviço, tamanho, pagamento, **total estimado**):

1. **Serviço:** escolher 1 de 4 serviços.
2. **Endereços:** dados de **recolha** e de **entrega** (nome, telefone, município, endereço).
3. **Encomenda:** tamanho, quando, valor declarado, descrição e instruções.
4. **Confirmação:** revisão dos dados e escolha da forma de pagamento. Botão **Confirmar Pedido**.

Ao confirmar, aparece o ecrã **"Pedido confirmado!"** com o **código de rastreio** (formato `BZ-XXXXXX`) e um botão para `/rastrear?codigo=…`.

**Hoje (simulado no browser):**

- o código é gerado aleatoriamente no frontend; tem de passar a vir do backend;
- o preço estimado usa uma tabela fictícia (`estimate()` em `RequestWizard.tsx`); tem de passar a vir do backend, recalculado quando muda o serviço, o tamanho ou os endereços.

Campos completos em §6.1.

### 5.8 Rastrear (`/rastrear?codigo=…`)

- Sem código: estado vazio com uma explicação.
- Com código: mostra o **código**, o **estado atual** (etiqueta), a **linha temporal** de eventos (ícone, título e hora), o **cartão do estafeta** (tipo de veículo, previsão) e um botão "Ligar para o apoio".
- O frontend normaliza o código para maiúsculas (`bz-1` → `BZ-1`).
- Hoje mostra **dados de exemplo** e a nota "Pré-visualização".

Linha temporal desenhada (mapeamento proposto em §8):

| Ordem | Título no ecrã | Hora |
|---|---|---|
| 1 | Pedido confirmado | 09:12 |
| 2 | Encomenda recolhida | 10:05 |
| 3 | A caminho *(estado atual)* | 10:20 |
| 4 | Entregue | — |

O frontend precisa também de um estado de **"código não encontrado"** (404 com `code`, ver §9).

### 5.9 Entrar (`/entrar`)

Formulário de login (telefone **ou** email + palavra-passe, "Lembrar-me", "Esqueci-me da palavra-passe"). Hoje mostra a mensagem "A área de cliente estará disponível em breve". **Não existe registo nem área de cliente no frontend do Delivery por enquanto.**

---

## 6. Formulários: campos, validação e valores

> Os nomes indicados são os atributos `name` atuais dos campos HTML. Na integração, o frontend vai mapeá-los para o JSON que o backend definir. Os nomes JSON sugeridos estão em §9.

### 6.1 Pedido de entrega (`/solicitar-entrega`)

**Passo 1 — Serviço**

| Campo (`name`) | Tipo | Obrigatório | Valores |
|---|---|---|---|
| `servico` | escolha única | ✔ (pré-selecionado: `entrega-rapida`) | `recolha` · `entrega-rapida` · `entrega-comercial` · `personalizadas` |

**Passo 2 — Endereços** (o mesmo bloco para recolha e para entrega)

| Campo | Tipo | Obrigatório | Notas |
|---|---|---|---|
| `recolha-nome` / `entrega-nome` | texto | ✔ | Nome de quem entrega / de quem recebe |
| `recolha-telefone` / `entrega-telefone` | tel | ✔ | Placeholder `+244 9XX XXX XXX` |
| `recolha-municipio` / `entrega-municipio` | lista | ✔ (tem valor por defeito) | Ver lista de zonas abaixo |
| `recolha-endereco` / `entrega-endereco` | texto | ✔ | "Rua, número, referência" (texto livre) |

Zonas atualmente na lista (**provisória**; idealmente devolvida pela API):

```
Luanda (centro), Belas, Talatona, Viana, Cacuaco, Cazenga, Kilamba Kiaxi, Icolo e Bengo, Outra província
```

**Passo 3 — Encomenda**

| Campo | Tipo | Obrigatório | Valores |
|---|---|---|---|
| `tamanho` | escolha única | ✔ (por defeito `pequeno`) | `pequeno` (documentos, até 2 kg) · `medio` (caixa de sapatos, até 10 kg) · `grande` (várias caixas, até 30 kg) |
| `quando` | lista | ✔ | "O mais rápido possível" · "Hoje, à tarde" · "Amanhã" · "Agendar outra data" → **sugestão:** o backend aceita `asap: true` ou `scheduledAt` (data/hora ISO). O frontend acrescenta um seletor de data quando for "Agendar". |
| `valor` | número (Kz) | ✖ | Valor declarado da mercadoria (seguro?) |
| `descricao` | texto longo | ✖ | "Ex.: frágil, ligar antes de chegar…" |

**Passo 4 — Confirmação**

| Campo | Tipo | Obrigatório | Valores |
|---|---|---|---|
| `pagamento` | escolha única | ✔ (por defeito `numerario`) | `numerario` (numerário na entrega) · `multicaixa` (Multicaixa Express) · `transferencia` (transferência bancária) |

**Resumo lateral:** "Total estimado" em Kz, com a nota "Valor indicativo; o valor final é confirmado antes da recolha". O backend tem de dizer se o preço é **fixo** ou **estimado**.

**Resposta esperada ao confirmar:** `trackingCode` (ex.: `BZ-482913`) e, idealmente, `status`, `price` e `createdAt`.

### 6.2 Contacto (`/contactos`)

| Campo | Tipo | Obrigatório | Valores |
|---|---|---|---|
| `nome` | texto | ✔ | |
| `telefone` | tel | ✔ | |
| `email` | email | ✖ | |
| `assunto` | lista | ✔ | "Informação sobre serviços" · "Acompanhamento de encomenda" · "Reclamação" · "Outro assunto" |
| `mensagem` | texto longo | ✔ | |

Em caso de sucesso, mostra "Mensagem recebida!".

### 6.3 Proposta para empresas (`/empresas`)

| Campo | Tipo | Obrigatório | Valores |
|---|---|---|---|
| `nome` | texto | ✔ | |
| `telefone` | tel | ✔ | |
| `email` | email | ✖ | |
| `empresa` | texto | ✔ | |
| `volume` | lista | ✔ | "Até 50" · "50 a 200" · "200 a 1000" · "Mais de 1000" (entregas por mês) |
| `mensagem` | texto longo | ✔ | |

### 6.4 Login (`/entrar`)

| Campo | Tipo | Obrigatório | Notas |
|---|---|---|---|
| `utilizador` | texto | ✔ | **Telefone ou email.** O login do Shop só aceita email, por isso o backend tem de decidir isto. |
| `senha` | password | ✔ | |
| Lembrar-me | checkbox | ✖ | Sessão longa (refresh token) |

### 6.5 Rastreio (Home e `/rastrear`)

| Campo | Tipo | Notas |
|---|---|---|
| código | texto | Livre; o frontend faz `trim` e passa a maiúsculas. Formato atual: `BZ-` + 6 dígitos |

---

## 7. Modelo de dados proposto

Proposta mínima derivada da UI. Os nomes são sugestões.

```
SiteSettings      (1 registo)  city, phone, email, whatsapp, hours, socialLinks?
Service           slug (PK estável), title, shortText, longText, highlights[], icon, active, order
ServiceArea       id, name ("Talatona"), province, active, order
PackageSize       code (pequeno|medio|grande), label, description, maxWeightKg
PaymentMethod     code (numerario|multicaixa|transferencia), label, active
Faq               id, question, answer, order, active

DeliveryOrder     id, trackingCode (único, "BZ-XXXXXX"), serviceSlug, status,
                  packageSize, declaredValueKz?, description?,
                  asap (bool) | scheduledAt?, paymentMethod, paymentStatus,
                  priceEstimateKz, priceFinalKz?, customerId?, createdAt, updatedAt
OrderStop         id, orderId, type (PICKUP|DROPOFF), contactName, contactPhone,
                  areaId, addressText, lat?, lng?, sequence     ← permite várias paragens ("Personalizadas")
TrackingEvent     id, orderId, status, occurredAt, note?, location?
Courier           id, name, phone, vehicleType (MOTA|CARRINHA)
Assignment        orderId, courierId, assignedAt, eta?
ProofOfDelivery   orderId, receivedBy, signature?/photo?/code?, deliveredAt
Review            orderId, rating (1–5), comment?                 ← "Avalie o Serviço" (passo 8)

ContactMessage    id, name, phone, email?, subject, message, createdAt, handled
BusinessLead      id, name, phone, email?, company, monthlyVolume, message, createdAt, status

Customer          (reutilizar o modelo de cliente do Shop, ver §10) + addresses
```

**Notas de desenho:**

- `OrderStop` com `sequence` cobre o caso de **várias paragens** ("Entregas Personalizadas").
- O `trackingCode` tem de ser **público e não adivinhável** se o rastreio não exigir login. Sugestão: 6 ou mais caracteres aleatórios, ou rastreio com código + telefone.
- Os valores em **Kz** devem ser guardados como **inteiros**. O frontend formata com separador de milhar (`1.500 Kz`).
- A UI aceita **pedidos de convidado** (sem conta). `customerId` é opcional.

---

## 8. Ciclo de vida do pedido (estados)

Estados propostos (o frontend mostra a etiqueta e a linha temporal):

```
PENDING ──► CONFIRMED ──► PICKED_UP ──► IN_TRANSIT ──► DELIVERED
   │            │              │              │
   └────────────┴──────────────┴──────────────┴──► CANCELLED / FAILED
```

| Estado (API) | Texto no ecrã | Etiqueta | Ícone |
|---|---|---|---|
| `PENDING` | Pedido recebido | "A confirmar" | — |
| `CONFIRMED` | Pedido confirmado | "Confirmado" | caixa |
| `PICKED_UP` | Encomenda recolhida | "Recolhido" | caixa com visto |
| `IN_TRANSIT` | A caminho | **"A caminho"** (destaque amarelo) | mota |
| `DELIVERED` | Entregue | "Entregue" (verde) | pin |
| `CANCELLED` / `FAILED` | — | a desenhar no frontend | — |

O frontend precisa, para cada pedido: **estado atual** + **lista de eventos** (`status`, `occurredAt`) e, opcionalmente, o **estafeta** (tipo de veículo) e a **ETA**.

---

## 9. Endpoints propostos

Seguem o estilo REST e o formato de erro já usados pela API do Shop. Os nomes e caminhos são sugestões.

### Públicos (sem autenticação)

| Método | Caminho | Uso no frontend | Cache |
|---|---|---|---|
| GET | `/delivery/config` | Contactos, horário e WhatsApp (barra de topo, rodapé, contactos) | 300 s |
| GET | `/delivery/services` | Cabeçalho, Home, `/servicos`, passo 1 do pedido | 300 s |
| GET | `/delivery/faqs` | Home, `/perguntas-frequentes` | 300 s |
| GET | `/delivery/options` | Zonas, tamanhos e formas de pagamento do formulário de pedido | 300 s |
| POST | `/delivery/quotes` | Total estimado (resumo lateral) | — |
| POST | `/delivery/orders` | Confirmar pedido (convidado ou autenticado) | — |
| GET | `/delivery/tracking/{trackingCode}` | Página `/rastrear` | sem cache ou ≤ 15 s |
| POST | `/delivery/contact-messages` | Formulário `/contactos` | — |
| POST | `/delivery/business-leads` | Formulário `/empresas` | — |

### Autenticados (fase seguinte)

| Método | Caminho | Uso |
|---|---|---|
| POST | `/customers/login` (existente) | `/entrar`; avaliar o login por **telefone** |
| GET | `/delivery/me/orders` | Histórico de pedidos (área de cliente, ainda não desenhada) |
| POST | `/delivery/orders/{id}/review` | Avaliação (passo 8 da Home) |

### Exemplos de contrato

**POST `/delivery/quotes`**

```json
// request
{
  "serviceSlug": "entrega-rapida",
  "packageSize": "medio",
  "pickup":  { "areaId": "talatona", "addressText": "Rua X, 12" },
  "dropoff": { "areaId": "maianga",  "addressText": "Rua 12" }
}
// 200
{ "priceKz": 2800, "currency": "AOA", "isEstimate": true, "expiresAt": "2026-11-29T18:00:00+01:00" }
```

**POST `/delivery/orders`**

```json
// request
{
  "serviceSlug": "entrega-rapida",
  "packageSize": "medio",
  "asap": true,
  "scheduledAt": null,
  "declaredValueKz": 15000,
  "description": "Frágil, ligar antes de chegar",
  "paymentMethod": "numerario",
  "stops": [
    { "type": "PICKUP",  "contactName": "Ana Domingos", "contactPhone": "+244923000000", "areaId": "luanda-centro", "addressText": "Rua A, 1" },
    { "type": "DROPOFF", "contactName": "João Silva",   "contactPhone": "+244924000000", "areaId": "maianga",       "addressText": "Rua 12" }
  ]
}
// 201
{ "id": "uuid", "trackingCode": "BZ-482913", "status": "PENDING", "priceKz": 2800, "createdAt": "2026-11-29T09:12:00+01:00" }
```

**GET `/delivery/tracking/BZ-482913`**

```json
// 200
{
  "trackingCode": "BZ-482913",
  "status": "IN_TRANSIT",
  "serviceSlug": "entrega-rapida",
  "events": [
    { "status": "CONFIRMED",  "occurredAt": "2026-11-29T09:12:00+01:00" },
    { "status": "PICKED_UP",  "occurredAt": "2026-11-29T10:05:00+01:00" },
    { "status": "IN_TRANSIT", "occurredAt": "2026-11-29T10:20:00+01:00" }
  ],
  "courier": { "vehicleType": "MOTA" },
  "eta": "2026-11-29T10:45:00+01:00"
}
// 404
{ "code": "TRACKING_NOT_FOUND", "message": "Código de rastreio não encontrado." }
```

> **Privacidade:** a resposta pública de rastreio **não deve** incluir nomes, telefones nem endereços completos.

**POST `/delivery/contact-messages`** · **POST `/delivery/business-leads`**

```json
// contact-messages
{ "name": "…", "phone": "…", "email": "…", "subject": "INFO|TRACKING|COMPLAINT|OTHER", "message": "…" }
// business-leads
{ "name": "…", "phone": "…", "email": "…", "company": "…", "monthlyVolume": "UP_TO_50|50_200|200_1000|OVER_1000", "message": "…" }
// 201 → { "id": "uuid" }
```

**Erros de validação esperados** (o frontend mostra `message` junto ao formulário):

```json
{ "code": "VALIDATION_ERROR", "message": ["contactPhone must be a valid phone number"] }
```

---

## 10. API existente (herdada do Banzylo Shop) que pode ser reutilizada

A camada de API do Shop foi **mantida** no repositório para reutilização: `src/lib/api/*` (41 serviços), `src/types/*`, `src/components/providers/*`.

| Já existe | Endpoints | Relevância para o Delivery |
|---|---|---|
| Autenticação de cliente | `/customers/register`, `/customers/login`, `/customers/login/otp`, `/customers/login/otp/verify`, `/customers/refresh`, `/customers/logout`, `/customers/me`, `/customers/password-reset/*`, `/customers/verify/phone*`, `/customers/verify/email` | ✅ **Alta** — base da futura área de cliente (`/entrar`). Já existe verificação de telefone e OTP. |
| Moradas do cliente | `/customers/addresses`, `/customers/addresses/{id}` | ✅ Alta — moradas guardadas para recolha e entrega |
| Consentimentos e exportação de dados | `/customers/consents`, `/customers/export` | ✅ Média — conformidade de dados pessoais |
| Configuração do site | `/site/config` | 🟡 Pode ser estendida com os contactos do Delivery |
| Pagamentos de encomenda | `/customers/orders/{id}/payment`, `/payment/confirm`, `/payment/resend-code` | 🟡 Média — fluxo de pagamento com código (útil para Multicaixa?) |
| Newsletter | `/newsletter/subscribe` | 🟢 Baixa (não há campo de newsletter no Delivery) |
| Catálogo, carrinho, cupões, ofertas, vendedores | `/products`, `/catalog/*`, `/coupons/*`, `/customers/offers`, `/seller/submissions`… | ❌ Específicos da loja |

Os padrões técnicos a manter são os do §2: `apiFetch`, `ApiError {status, code, message, details}` e Bearer + refresh.

---

## 11. Pontos de integração no código do frontend

Os sítios exatos onde o frontend vai ligar cada endpoint (todos marcados com `TODO` no código):

| Ficheiro | O que tem hoje | Vai passar a usar |
|---|---|---|
| `src/content/delivery.ts` → `contact` | Contactos do template (`TODO(contactos)`) | `GET /delivery/config` |
| `src/content/delivery.ts` → `services`, `faqs` | Estáticos (`TODO(conteúdo)`) | `GET /delivery/services`, `GET /delivery/faqs` |
| `src/components/delivery/request/RequestWizard.tsx` → `AREAS`, `SIZES`, `PAYMENTS` | Listas fixas | `GET /delivery/options` |
| `RequestWizard.tsx` → `estimate()` | Preço fictício (`TODO(integração)`) | `POST /delivery/quotes` |
| `RequestWizard.tsx` → `onSubmit` | Código `BZ-` aleatório | `POST /delivery/orders` |
| `src/app/(delivery)/rastrear/page.tsx` → `timeline` | Estado de exemplo (`TODO(integração)`) | `GET /delivery/tracking/{code}` |
| `src/components/delivery/forms/ContactForm.tsx` | Mostra sucesso sem enviar | `POST /delivery/contact-messages` ou `POST /delivery/business-leads` (`variant="business"`) |
| `src/components/delivery/forms/LoginForm.tsx` | Aviso "em breve" | `POST /customers/login` |

---

## 12. Requisitos transversais

| Tema | Requisito |
|---|---|
| **Idioma** | Todo o texto de erro devolvido em `message` deve estar em **português (pt-AO)**, porque o frontend mostra-o diretamente. |
| **Fuso horário** | Datas em ISO 8601 com fuso; o frontend mostra em `Africa/Luanda` (UTC+1). |
| **Moeda** | Kwanza (`AOA`), inteiros, sem casas decimais. |
| **Telefones** | Angola `+244` seguido de 9 dígitos (começa por 9). Normalizar para E.164 (`+2449XXXXXXXX`). |
| **CORS** | Permitir o domínio do site e `http://localhost:3001` (porta de desenvolvimento). |
| **Formulários públicos** | Contacto, lead, pedido e rastreio são públicos: aplicar **rate limiting** e anti-spam (honeypot ou captcha a definir) e **não** expor dados pessoais no rastreio. |
| **Notificações** | Ao criar o pedido: enviar o código de rastreio por **SMS/WhatsApp** (o FAQ diz que o código "é enviado"). Avaliar notificações de mudança de estado. |
| **Desempenho** | Endpoints de leitura cacheáveis (serviços, FAQ, config, opções). O rastreio deve responder em menos de 300 ms. |

---

## 13. Questões em aberto

Decisões de negócio ou de arquitetura que o frontend precisa que o backend (ou o negócio) feche:

1. **Preço:** como se calcula (zona a zona, distância em km, tabela fixa por município)? É estimado ou fixo no momento da confirmação?
2. **Zonas de cobertura:** lista oficial de municípios e províncias, e se há preços ou prazos diferentes por zona.
3. **Pedidos de convidado vs. conta:** o pedido exige conta? (A UI atual permite pedir sem conta.)
4. **Login:** por telefone, por email ou ambos? OTP por SMS?
5. **Rastreio público:** só o código, ou código + telefone para proteger os dados?
6. **Pagamentos:** integração Multicaixa Express (referência/QR/push) e regras do pagamento em numerário (pago na recolha ou na entrega?).
7. **Agendamento:** janelas horárias disponíveis para "Agendar outra data".
8. **Várias paragens** ("Entregas Personalizadas"): suportar já no MVP?
9. **Estafetas e operação:** haverá uma app ou painel para estafetas e operadores (atribuição, atualização de estado, prova de entrega)? É isso que gera os `TrackingEvent`.
10. **Mesmo backend do Shop ou serviço separado?** A camada de autenticação do Shop é reutilizável (§10).
11. **CMS:** serviços, FAQ, textos institucionais e contactos são geridos num painel de administração ou ficam no código?

---

*Referências no repositório:* `ANALISE-UI-UX-BANZYLO-DELIVERY.md` (análise de design) · `ESPEC-HOME-BANZYLO-DELIVERY.md` (especificação da Home) · `src/content/delivery.ts` (todo o conteúdo e valores atuais).
