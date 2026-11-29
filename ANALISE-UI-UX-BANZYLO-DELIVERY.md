# Banzylo Delivery — Relatório de Análise UI/UX e Plano de Implementação

> **Âmbito:** apenas UI/UX (visual, layout, interação, responsividade). **Sem integrações** (API, auth, pagamentos).
> **Data:** 29/11/2026
> **Fontes analisadas:**
> 1. Template de referência — `BANZYLO_DELIVERY_RECORTES/Banzylo Delivery_ Sempre ao Seu Lado.png` (1024 × 1536)
> 2. Pasta de recursos — `BANZYLO_DELIVERY_RECORTES/` (191 MB, ~530 ficheiros)
> 3. Código atual — cópia do projeto **Banzylo Shop** (Next.js 16, 233 ficheiros em `src/`)

---

## Índice

1. [Resumo executivo](#1-resumo-executivo)
2. [Análise do template](#2-análise-do-template)
3. [Design system extraído](#3-design-system-extraído)
4. [Inventário e avaliação dos recursos visuais](#4-inventário-e-avaliação-dos-recursos-visuais)
5. [Problemas críticos encontrados nos recursos](#5-problemas-críticos-encontrados-nos-recursos)
6. [Análise do projeto atual (herdado do Banzylo Shop)](#6-análise-do-projeto-atual-herdado-do-banzylo-shop)
7. [Crítica UX do template e melhorias propostas](#7-crítica-ux-do-template-e-melhorias-propostas)
8. [Arquitetura proposta para a implementação](#8-arquitetura-proposta-para-a-implementação)
9. [Mapa secção → componente → recursos](#9-mapa-secção--componente--recursos)
10. [Responsividade (desktop → mobile)](#10-responsividade-desktop--mobile)
11. [Performance, acessibilidade e SEO](#11-performance-acessibilidade-e-seo)
12. [Plano de execução por fases](#12-plano-de-execução-por-fases)
13. [Decisões em aberto](#13-decisões-em-aberto)

---

## 1. Resumo executivo

| Tema | Conclusão |
|---|---|
| **Template** | Landing page de serviço de entregas, estética **preto + amarelo**, fotos reais com cidade de Luanda, 9 secções. Visual forte, mas é um **poster vertical** (desenhado como imagem), não um layout web — precisa de ser reinterpretado em grelha responsiva. |
| **Recursos** | Muito bem organizados (por secção, PNG + WebP, mapa CSV com coordenadas). Os **recortes de pessoas têm transparência real e limpa** — são o melhor ativo. |
| **Limitação principal** | Tudo vem de um template de 1024 px ampliado a 2x (**máx. ~2048 px**). Os **fundos "limpos" têm artefactos fortes** de reconstrução onde as pessoas foram removidas. Textos de logos em fardas/telemóveis estão **ilegíveis** (gerados por IA). |
| **Código** | Stack moderna e reutilizável (Next 16, React 19, Tailwind v4, shadcn/base-ui, lucide). Mas o `layout.tsx` raiz está **totalmente acoplado** ao e-commerce (API, carrinho, checkout, auth). Para UI pura, a home e o layout têm de ser **reescritos**, não adaptados. |
| **Recomendação** | Construir um **design system próprio Delivery** (tokens + primitivas) e montar as secções com **HTML/CSS real + recortes de pessoas**, recriando fundos com **gradientes CSS** em vez de usar os fundos com artefactos. Textos sempre em HTML (nunca as imagens de texto). |

---

## 2. Análise do template

Template original: 1024 × 1536. Os recortes estão a 2x (2048 × 3072). As alturas abaixo estão a 2x (fonte: `_mapa-recortes.csv` e `04_REFERENCIA/`).

| # | Secção | Altura (2x) | Conteúdo | Notas de design |
|---|---|---|---|---|
| 01 | **Barra de topo** | 68 | Localização (Luanda), telefone, email · "Acompanhe a sua encomenda" à direita | Preto, ícones amarelos, texto branco pequeno, separadores verticais |
| 02 | **Cabeçalho** | 154 | Logo horizontal · Menu: Início (pílula amarela ativa), Sobre Nós, Serviços ▾, Para Empresas, Perguntas Frequentes, Contactos · Botão "Entrar" (branco, ícone utilizador) · CTA "Solicitar Entrega →" (amarelo) | Barra **branca flutuante com cantos arredondados** sobre o hero |
| 03 | **Hero** | 882 | Título "BANZYLO / DELIVERY" (itálico, extra-bold; "DELIVERY" em amarelo) · Subtítulo "Recolhemos. Transportamos. Entregamos." · Descrição · 2 CTAs (amarelo "Solicitar uma Entrega", contorno "Ver Apresentação" com play) · 3 benefícios com ícone (Entrega Rápida / Seguro e Fiável / Suporte Dedicado) · À direita: estafeta com caixa + carrinha + skyline de Luanda + faixa diagonal amarela | Fundo preto à esquerda que funde (gradiente) na fotografia à direita |
| 04 | **Os Nossos Serviços** | 328 | Painel branco que **sobrepõe** o fim do hero · Título com sublinhado amarelo + descrição · 4 cartões: Recolha de Produtos, Entrega Rápida, Entrega Comercial, Entregas Personalizadas | Cartões brancos com sombra suave, ícones amarelos com contorno preto |
| 05 | **Como solicitar** | 592 | Logo grande (fundo escuro) · "Solicite. Acompanhe. Receba." · "Uma solução completa e integrada, ao seu alcance!" · CTA "Como Solicitar o Serviço?" · Cliente com telemóvel · Balão amarelo "Faça o seu pedido de forma simples e rápida!" · Estafeta 2 com caixa + carrinha | Mesmo esquema: preto à esquerda → foto à direita |
| 06 | **8 passos** | 430 | "Siga estes passos simples…" · 8 cartões numerados com mini-UI: 1 Aceder site/app (portátil+telemóvel), 2 Fazer pedido (botão "Pedir Agora" + cursor), 3 Escolher serviço, 4 Informar detalhes (campos), 5 Confirmar (resumo), 6 Acompanhar (mapa), 7 Receber (foto), 8 Avaliar (check + estrelas) | Densa; mini-mockups de interface dentro de cada cartão |
| 07 | **Fluxo fotográfico (5 etapas)** | 408 | 1 Faça o pedido (site/WhatsApp) · 2 Confirmamos · 3 Realizamos a recolha · 4 Fazemos a entrega · 5 Cliente satisfeito | Fotos em painéis inclinados (cortes diagonais) com etiqueta preta + número amarelo |
| 08 | **Para quem é o serviço** | 308 | Painel preto com logo+slogan · Painel branco: Particulares / Comerciantes / Empresas · CTA amarelo: "BANZYLO DELIVERY — Sempre ao seu lado, em todo Angola!" + botão preto · Monumento de Luanda à direita | Faixa amarela diagonal a atravessar a secção |
| 09 | **Rodapé** | 172 | Logo · "Conectando pessoas e negócios, com entregas que fazem a diferença." · Selos: Site Seguro, Atendimento de Qualidade, Entrega em Todo Angola | Preto, linha de selos com ícones amarelos. **Muito curto** para um rodapé real (ver §7) |

### Linguagem visual (o que torna o template "ele")

- **Contraste duro preto/amarelo** + branco para leitura — identidade de logística/urgência.
- **Diagonais**: faixa amarela no hero, cortes inclinados das fotos do fluxo, faixa na secção 08 → sensação de movimento/velocidade.
- **Fotografia humana local** (estafetas e clientes angolanos, skyline de Luanda, Monumento) → proximidade e confiança.
- **Painéis brancos flutuantes** com raio grande e sombra, que sobrepõem secções escuras → profundidade.
- **Tipografia display em itálico extra-bold** (título do hero) → velocidade.
- **Pílulas**: botões e itens ativos totalmente arredondados.

---

## 3. Design system extraído

### 3.1 Cores (amostradas do template)

| Token | Hex | Uso |
|---|---|---|
| `brand` / amarelo principal | **`#FCBC15`** (já existe em `globals.css`) — no template varia entre `#FABF00` e `#FEC731` | CTAs, destaques, ícones, números |
| `brand-strong` | `#F5A800` | hover de CTA amarelo, bordas |
| `brand-soft` | `#FFF4D1` | fundos de chip/ícone, estados selecionados |
| `ink` | **`#0B0F14`** (já existe) | fundos escuros, texto principal |
| `ink-900` | `#030202` | hero/rodapé (preto puro do template) |
| `ink-700` | `#1A1F26` | cartões sobre fundo escuro |
| `surface` | `#FFFFFF` | painéis/cartões |
| `surface-muted` | `#F6F7F9` | fundos de secção claros |
| `line` | `#E6E8EC` | bordas, divisores |
| `muted-fg` | `#5B6470` | texto secundário |
| `success` | `#22C55E` | check do passo 8, estados "entregue" |

> **Contraste:** amarelo `#FCBC15` sobre branco **falha** WCAG para texto (≈1,7:1). Regra: **texto preto sobre amarelo** (≈11:1 ✔), **amarelo sobre preto** (✔). Nunca texto amarelo em fundo branco.

### 3.2 Tipografia

O template usa uma sans geométrica pesada em itálico para o display e uma sans limpa para o corpo.

| Papel | Proposta | Pesos |
|---|---|---|
| Display (títulos hero/secção) | **Montserrat** (Google Fonts via `next/font`) | 800/900, itálico para o hero |
| Corpo / UI | **Inter** (ou manter Geist já instalado) | 400/500/600/700 |

Escala (mobile → desktop): Hero `40 → 88px`, H2 `28 → 44px`, H3 `18 → 22px`, corpo `15 → 16px`, legenda `12–13px`. Usar `clamp()` para transições suaves.

> Nota: o `body` atual força `font-family: Arial` (herdado). Deve ser removido.

### 3.3 Forma, sombra, espaço

| Token | Valor |
|---|---|
| Raio cartão | `16–20px` (`rounded-2xl`) |
| Raio painel grande | `24–28px` |
| Raio botão | `9999px` (pílula) |
| Sombra cartão | `0 8px 24px rgb(11 15 20 / .08)` |
| Sombra painel flutuante | `0 20px 50px rgb(11 15 20 / .18)` |
| Container | `max-w-[1280px]` (o `SITE_CONTAINER` atual de 1774 px é largo demais para uma landing de serviço) |
| Ritmo vertical | secções `py-16 md:py-24` |

### 3.4 Componentes base identificados

`Button` (primary amarelo / dark / outline-light / ghost, com ícone à direita `→`) · `Pill` de navegação ativa · `IconBadge` (ícone amarelo em círculo) · `ServiceCard` · `StepCard` (número em círculo amarelo) · `FlowCard` (foto com etiqueta) · `AudienceItem` · `SectionHeading` (título + sublinhado amarelo) · `SpeechBubble` (balão amarelo) · `DiagonalStripe` (decorativo) · `TrustBadge` (selo do rodapé).

---

## 4. Inventário e avaliação dos recursos visuais

Estrutura da pasta:

```
BANZYLO_DELIVERY_RECORTES/
├── 01_PSD/                     master (61 MB) + 1 PSD por secção  → fonte de edição, NÃO vai para o site
├── 02_PNG_transparente/        recortes por tipo (fotos também em WebP)
│   ├── recortes-fotos/         pessoas/carrinhas com alpha  ★ ativo principal
│   ├── fotos/                  fotos do fluxo, mapa, foto de entrega
│   ├── icones/  logos/  formas/  botoes-sem-texto/  textos/
├── 03_FUNDOS/                  fundos por secção sem textos/pessoas (PNG+WebP)
├── 04_REFERENCIA/              template a 2x, completo e por secção
├── 05_TODOS_ELEMENTOS_SITE/    tudo agrupado por categoria (logos, ícones, botões, cartões, barras, pessoas, textos, fundos) + favicons
├── LEIA-ME.md
└── _mapa-recortes.csv          posição/tamanho de cada recorte
```

### 4.1 Avaliação por categoria

Legenda: ✅ usar · ⚠️ usar com cuidado · ❌ não usar (recriar em código)

| Categoria | Avaliação | Justificação |
|---|---|---|
| **Pessoas recortadas** (`recortes-fotos/`, `06_PESSOAS_E_FOTOS/`) | ✅ | Alpha real e limpo (verificado sobre fundo escuro: sem halos). 99_estafeta-com-carrinha (1047×775) é o melhor ativo da pasta. |
| **Fotos do fluxo** (`07_foto-etapa-1..5`) | ⚠️ | Boas, mas já vêm com o corte diagonal e transparência nas pontas; ~480×400 px → só servem em cartões até ~240 px CSS em ecrã retina. Logos nas fardas/caixas ilegíveis ("BAZIIILO"). |
| **Logos** (`01_LOGOS/`, `logos/`) | ⚠️ | Variantes úteis (claro/escuro, com/sem slogan, só ícone). Resolução baixa (máx. 484 px de largura). **Ideal: logo em SVG**. Existem também `public/brand/logo-cortes/banzylo-logo-*` — confirmar qual é o oficial. |
| **Favicons** (`01_LOGOS/favicon/`) | ✅ | 32/192/512, prontos para `app/icon.png` e manifest. |
| **Ícones** (`icones/`, `02_ICONES/`) | ⚠️ → preferir **lucide** | Raster pequeno (30–145 px), estilo "brilho amarelo" inconsistente e sem nitidez em retina. Recomendo **lucide-react** (já instalado) com estilo próprio (traço 2px, amarelo/preto). Exceção possível: os 4 ícones grandes dos serviços (mota, loja, caixa, pin) como ilustração. |
| **Botões sem texto / formas / cartões / painéis** | ❌ | Tudo isto é CSS trivial (raio, sombra, gradiente). Como imagem ficariam pixelizados, não escaláveis e sem estados hover/focus. |
| **Textos em imagem** (`textos/`, `07_TEXTOS/`) | ❌ | O próprio LEIA-ME diz: "Os textos são imagem; no site devem ser escritos em HTML." Servem só como **referência de copy**. |
| **Fundos limpos** (`03_FUNDOS/`) | ❌/⚠️ | Ver §5.2 — artefactos graves. Só a parte esquerda escura é limpa (e essa faz-se em CSS). |
| **Barras/divisores** (`05_BARRAS_E_DIVISORES/`) | ❌ (exceto `08-faixa-amarela`, `03-faixa-amarela-hero` como referência) | Linhas de 4 px e barras são CSS. Faixas diagonais → CSS `clip-path`/`linear-gradient` ou SVG. |
| **Monumento de Luanda** (`08-monumento-luanda`) | ✅ | 499×290, cantos já recortados — bom para a secção 08 em tamanho moderado. |
| **Mini-UIs dos passos** (`06-resumo-pedido`, `06-campo-*`, `06-mapa`, `06-opcoes-servico`, `06-caixa-avaliacao`) | ❌ → recriar | Melhor recriar como componentes reais (fica nítido e pode até animar). `06-mapa` pode ficar como imagem decorativa. |
| **PSD** | — | Para edição em Photoshop. **Nunca** para o site. |

---

## 5. Problemas críticos encontrados nos recursos

### 5.1 Resolução máxima limitada (origem: template 1024 px)

| Recurso | Pixels | Largura máx. nítida em ecrã retina (2x) |
|---|---|---|
| Hero — estafeta + carrinha | 1047 × 775 | ~520 px CSS |
| Estafeta com caixa | 657 × 775 | ~330 px CSS |
| Cliente com telemóvel | 591 × 542 | ~300 px CSS |
| Fotos do fluxo | ~470 × 400 | ~235 px CSS |
| Fundos | 2048 px largura | ~1024 px CSS |

**Impacto:** num desktop 1440 px o hero com a foto a ~600 px CSS fica ligeiramente suave em retina. Aceitável, mas não "excelente". **Recomendação:** se possível, pedir/gerar **versões em alta resolução** (≥2000 px) das 3 fotos principais (hero, como-solicitar, fluxo). Até lá, desenhar o layout para que as fotos não excedam os limites acima.

### 5.2 Fundos "limpos" com artefactos de reconstrução

- `03-hero-fundo-limpo`: zona da direita (onde estava a carrinha) com **manchas, borrões e repetição** de edifícios; topo tem uma faixa branca (resto do cabeçalho).
- `05-como-solicitar-fundo-limpo`: **quase toda a fotografia está borrada/esticada**.
- `07-fluxo-fundo-limpo`: aceitável, mas é a soma das 5 fotos (não precisa).

**Solução proposta:**
1. Fundo do hero em **CSS** (preto → gradiente) + skyline **só como camada decorativa** com `mask-image` em gradiente e o recorte da carrinha **por cima a tapar a zona danificada** (no template original o recorte cobre precisamente essa área: x 988–2035, y 175–950).
2. Na secção 05, **não usar** o fundo: usar preto/gradiente + recortes de pessoas + elemento gráfico (círculo amarelo, padrão de pontos ou linhas de rota).
3. Ideal: obter **uma foto limpa e larga do skyline/Marginal de Luanda** (licenciada) para reutilizar no hero e na secção 05.

### 5.3 Texto ilegível nas imagens geradas

Logos nas fardas, bonés, ecrãs de telemóvel e caixas secundárias aparecem como "BANZYTO", "BAZIIILO", etc. A própria pasta tem `_ilegiveis-no-template/`. Em tamanho pequeno passa despercebido; **evitar ampliar** essas fotos e **não usar** `99_telemovel-app` (ecrã de app falso com texto inválido) em destaque — substituir por um **mockup de telemóvel em HTML/CSS** com a UI real.

### 5.4 Peso e git

- Pasta = **191 MB** e **não está no `.gitignore`** (PSD de 61 MB, PNGs de 2 MB). Fazer commit disto incharia o repositório para sempre.
- **Ação:** adicionar `BANZYLO_DELIVERY_RECORTES/` ao `.gitignore` e copiar para `public/delivery/` **apenas os WebP selecionados** (estimativa: < 2 MB no total).

---

## 6. Análise do projeto atual (herdado do Banzylo Shop)

### 6.1 Stack

| Item | Versão | Reutilizar? |
|---|---|---|
| Next.js (App Router) | 16.3 | ✅ — atenção: `AGENTS.md` avisa que há breaking changes; consultar `node_modules/next/dist/docs/` antes de usar APIs (ex.: `next/image`, `next/font`, metadata) |
| React | 19.2 | ✅ |
| Tailwind CSS | v4 (`@theme` em `globals.css`, sem `tailwind.config`) | ✅ |
| shadcn (`base-nova`) + `@base-ui/react` | — | ✅ `Button`, `Input`, `Select`, `bottom-sheet` |
| `lucide-react` | — | ✅ ícones |
| `class-variance-authority`, `clsx`, `tailwind-merge` (`cn`) | — | ✅ |
| Stripe, `react-phone-number-input` | — | ❌ não usar nesta fase (remover depois, fora do âmbito UI) |

### 6.2 Estrutura atual

```
src/
├── app/            33 rotas de e-commerce (account, cart, checkout, collections, products, marcas, ofertas, sell, …)
├── components/     home/(20) layout/(12) product/(17) collection/(11) checkout/(5) cart/ category/ offers/ coupons/ providers/(4) ui/(7)
├── lib/api/        41 ficheiros de chamadas à API do Shop
├── types/          tipos da API do Shop
└── data/           JSON de catálogo mock
public/             brand/, brand-logos/, hero/, home/ (imagens do Shop)
```

### 6.3 Acoplamentos que bloqueiam o novo UI

1. **`app/layout.tsx`** faz `await` de 4 chamadas à API (`getMenu`, `getTopBar`, `getMainNav`, `getSiteConfig`) e envolve tudo em `SiteFeaturesProvider`, `CatalogCacheProvider`, `CustomerAuthProvider`, `CartProvider`, `CartDrawer`, `CheckoutModal`. → **Cada página do Delivery herdaria o e-commerce.**
2. **`Header.tsx`** (322 linhas) depende de carrinho, favoritos, mega-menu de categorias, pesquisa de produtos e auth.
3. **`app/page.tsx`** monta a home a partir de `getHomeLayout` (blocos do admin do Shop).
4. **`globals.css`**: tokens úteis (`--color-brand`, `--color-ink`, breakpoint `3xl`) misturados com CSS específico do Shop (price slider, phone input).
5. `next.config.ts` só autoriza imagens do Supabase do Shop (irrelevante se usarmos imagens locais).
6. Metadata ainda diz *"Shop sneakers, apparel and accessories…"*.

### 6.4 O que reaproveitar

- `components/ui/*` (button, input, select, bottom-sheet, spinner) e `lib/utils.ts` (`cn`).
- Padrões já testados: `use-body-scroll-lock.ts` (menu mobile), `use-scroll-arrows.ts` (carrosséis), `scroll-arrow-button.tsx`.
- Tokens `brand`/`ink` de `globals.css`.
- `public/brand/logo-cortes/` (logos Banzylo genéricos) — e `banzylo-banner-delivery.png`, que mostra uma **segunda linguagem de marca** (ícone "B" com carrinho/camião, "Precisa entregar? A BANZYLO leva!"). ⚠️ É diferente do logo do template (saco com "B"). Ver §13.

---

## 7. Crítica UX do template e melhorias propostas

O template é bonito como **cartaz**, mas como **site** tem pontos a melhorar. Proponho manter a estética e corrigir a experiência:

| # | Problema no template | Melhoria |
|---|---|---|
| 1 | **Redundância**: secção 06 (8 passos) e 07 (5 etapas fotográficas) contam a mesma história. | Unificar em **"Como funciona"**: 4–5 etapas com foto (secção 07) + um **simulador visual** do pedido (inspirado nos mini-cartões da 06) num único bloco interativo com tabs/stepper. |
| 2 | 8 cartões estreitos com texto de 9–10 px → ilegível no mobile. | Máximo 4 por linha no desktop, carrossel com snap no mobile, texto ≥14 px. |
| 3 | O "Acompanhe a sua encomenda" é só um link pequeno na barra de topo — e é a 2.ª ação mais importante num site de entregas. | **Campo de rastreio** visível no hero ("Insira o código de rastreio" + botão) e acessível no cabeçalho mobile. (UI apenas, sem integração.) |
| 4 | Dois CTAs com o mesmo objetivo ("Solicitar Entrega" no header, "Solicitar uma Entrega" no hero, "Como Solicitar o Serviço?", botão na 08). | Hierarquia clara: 1 CTA primário (**Solicitar Entrega**) repetido de forma consistente + secundário (**Ver como funciona** / **Falar no WhatsApp**). |
| 5 | Não há **preços/estimativa**, **zonas de cobertura**, **testemunhos**, **FAQ** na página (apesar de "Perguntas Frequentes" estar no menu). | Adicionar secções: Zonas/cobertura (Luanda + províncias), Tabela de preços indicativa ou "simulador de custo" (UI), Testemunhos, FAQ em acordeão. |
| 6 | Rodapé com uma linha só — sem links, contactos, redes sociais, legal. | Rodapé completo em 4 colunas (Marca · Serviços · Empresa · Contactos) + selos de confiança + linha legal. |
| 7 | Contacto WhatsApp citado no fluxo mas sem acesso. | **Botão flutuante WhatsApp** (canal dominante em Angola). |
| 8 | Ícones raster com brilho, difíceis de ler a tamanho pequeno. | Ícones vetoriais lucide dentro de `IconBadge` amarelo — mais nítidos e consistentes. |
| 9 | Menu de 6 itens + 2 botões não cabe em tablet. | Breakpoint `lg` para menu completo; abaixo, menu hambúrguer em drawer com CTA fixo. |
| 10 | Movimento só sugerido. | Micro-animações discretas: entrada das secções (fade/slide), faixa amarela a deslizar, carrinha com ligeiro parallax; tudo com `prefers-reduced-motion`. |

### Estrutura final proposta da Home

1. Barra de topo (contactos + rastreio) — oculta no mobile, rastreio vai para o header
2. Cabeçalho flutuante (sticky, fica sólido ao fazer scroll)
3. **Hero** — título, subtítulo, 2 CTAs, **campo de rastreio**, 3 benefícios, estafeta+carrinha
4. **Serviços** — painel sobreposto ao hero, 4 cartões
5. **Banda "Solicite. Acompanhe. Receba."** — cliente com telemóvel + balão + estafeta 2
6. **Como funciona** — 5 etapas fotográficas (diagonais) + stepper/simulador
7. **Para quem** — Particulares / Comerciantes / Empresas (cartões maiores com benefícios)
8. *(nova)* Cobertura & números (ex.: "18 províncias", "+X entregas", "24/7") — números como placeholders
9. *(nova)* Testemunhos
10. *(nova)* FAQ (acordeão)
11. **CTA final** — faixa amarela diagonal + monumento de Luanda
12. **Rodapé** completo
13. Botão flutuante WhatsApp

### Páginas do menu (UI estática)

`/` Início · `/sobre-nos` · `/servicos` (+ âncoras por serviço) · `/empresas` · `/perguntas-frequentes` · `/contactos` · `/solicitar-entrega` (formulário multi-passo, só UI) · `/rastrear` (UI de estado com timeline e mapa decorativo) · `/entrar` (UI de login).

---

## 8. Arquitetura proposta para a implementação

Princípio: **isolar o Delivery do código do Shop**, sem apagar nada já (o utilizador pode querer reutilizar). Usar um **route group** com layout próprio.

```
src/
├── app/
│   ├── layout.tsx                    ← simplificado: só <html>, fontes, globals.css (sem API/providers do Shop)
│   ├── (delivery)/
│   │   ├── layout.tsx                ← TopBar + Header + Footer + WhatsAppFab do Delivery
│   │   ├── page.tsx                  ← Home
│   │   ├── sobre-nos/page.tsx
│   │   ├── servicos/page.tsx
│   │   ├── empresas/page.tsx
│   │   ├── perguntas-frequentes/page.tsx
│   │   ├── contactos/page.tsx
│   │   ├── solicitar-entrega/page.tsx
│   │   └── rastrear/page.tsx
│   └── (shop)/ …                     ← rotas antigas movidas para aqui OU removidas (decisão §13)
├── components/
│   └── delivery/
│       ├── ui/          Button, Container, SectionHeading, IconBadge, Pill, SpeechBubble, DiagonalStripe, TrustBadge
│       ├── layout/      TopBar, Header, MobileNav, Footer, WhatsAppFab
│       └── home/        Hero, TrackingForm, ServicesPanel, RequestBand, HowItWorks, Audience, Stats, Testimonials, Faq, FinalCta
├── content/delivery.ts               ← TODO o copy e dados (menu, serviços, passos, FAQ…) num só ficheiro tipado
public/
└── delivery/
    ├── people/   hero-estafeta-carrinha.webp, estafeta-caixa.webp, cliente-telemovel.webp, estafeta-2-caixa.webp, cliente-satisfeita.webp …
    ├── flow/     etapa-1.webp … etapa-5.webp
    ├── places/   skyline-luanda.webp, monumento-luanda.webp
    ├── brand/    logo-horizontal-claro.png, logo-horizontal-escuro.png, logo-icone.png
    └── favicon/
```

**Regras técnicas**
- Conteúdo em `content/delivery.ts` → páginas sem lógica, fácil trocar textos ou ligar a uma API mais tarde.
- Server Components por defeito; `"use client"` só em Header (scroll/menu), FAQ, stepper, carrossel, formulário.
- Imagens via `next/image` com `sizes` corretos e `priority` só no hero.
- Tokens no `@theme` do `globals.css` (Tailwind v4); limpar CSS do Shop quando as rotas do Shop saírem.
- Fontes via `next/font/google` (Montserrat + Inter) com `display: swap`.

---

## 9. Mapa secção → componente → recursos

| Secção | Componente | Recursos a usar (origem) | Em código |
|---|---|---|---|
| 01 Topo | `TopBar` | — | lucide `MapPin`, `Phone`, `Mail`, `Package` |
| 02 Cabeçalho | `Header`, `MobileNav` | `logos/02_logo-horizontal-fundo-claro.png` (ou SVG) | Menu, pílula ativa, botões |
| 03 Hero | `Hero`, `TrackingForm` | `recortes-fotos/99_estafeta-com-carrinha.webp` (desktop) · `03_estafeta-com-caixa.webp` (mobile, mais vertical) · skyline recortado de `03-hero-fundo-limpo.webp` **só a zona boa** (x≈850–1500) com máscara | Gradiente preto, faixa diagonal amarela (CSS), título, CTAs, benefícios (lucide `Zap`, `ShieldCheck`, `Headset`) |
| 04 Serviços | `ServicesPanel` | Opcional: `04-recolha`, `04-mota`, `04-loja`, `04-pin` como ilustração | Painel, cartões, `SectionHeading` |
| 05 Solicitar | `RequestBand` | `05_cliente-com-telemovel.webp`, `05_estafeta-2-com-caixa.webp`, `05_carrinha-2-parcial.webp`, logo fundo escuro | `SpeechBubble` em CSS (não a imagem), fundo gradiente |
| 06+07 Como funciona | `HowItWorks` | `07_foto-etapa-1..5.webp` (ou `99_*` recortes para compor sobre fundo próprio) · `06-mapa.webp` | Etiquetas, números, stepper/mini-UIs recriadas |
| 08 Para quem | `Audience`, `FinalCta` | `08-monumento-luanda.webp`, logo com slogan | Faixa amarela diagonal, cartões |
| 09 Rodapé | `Footer` | `logos/09_logo-rodape.png` | Colunas, selos (lucide `ShieldCheck`, `Headset`, `MapPin`) |
| Global | `WhatsAppFab`, favicon | `01_LOGOS/favicon/*` | — |

---

## 10. Responsividade (desktop → mobile)

| Secção | Desktop ≥1024 | Tablet 768–1023 | Mobile <768 |
|---|---|---|---|
| TopBar | visível, 1 linha | só telefone + rastreio | oculta |
| Header | menu completo + 2 botões | logo + CTA + hambúrguer | logo + hambúrguer; drawer com menu, "Entrar" e CTA |
| Hero | 2 colunas (texto 55% / foto 45%) | 2 colunas apertadas, foto menor | 1 coluna: texto → CTAs (largura total) → rastreio → foto `estafeta-com-caixa` → benefícios em 3 colunas compactas |
| Serviços | painel sobreposto, 1 título + 4 cartões | título em cima, grelha 2×2 | grelha 2×2 ou carrossel com snap |
| Solicitar | 3 camadas (texto / cliente / estafeta) | texto + 1 foto | texto + cliente com balão; estafeta oculto |
| Como funciona | 5 painéis diagonais em linha | carrossel 2,5 visíveis | carrossel 1,2 visíveis, diagonais desligadas (cortes retos) |
| Para quem | 3 colunas | 3 colunas | empilhado |
| Rodapé | 4 colunas | 2×2 | acordeão/empilhado |

Testar em: 360, 390, 768, 1024, 1280, 1440, 1920 px.

---

## 11. Performance, acessibilidade e SEO

**Performance**
- Só **WebP** em `public/delivery` (os PNG de 800 KB–2 MB passam a 30–130 KB).
- `priority` só na imagem do hero; resto lazy. `sizes` declarados.
- Objetivo Lighthouse mobile: Performance ≥ 90, LCP < 2,5 s, CLS < 0,05.

**Acessibilidade**
- Textos em HTML (nunca imagens de texto).
- Contraste: preto sobre amarelo / branco ou amarelo sobre preto.
- Focus visível em todos os interativos (anel amarelo sobre escuro, preto sobre claro).
- `alt` descritivo nas fotos de pessoas; decorativas com `alt=""`.
- Menu mobile com `aria-expanded`, foco preso no drawer, `Esc` fecha.
- `prefers-reduced-motion` respeitado.

**SEO**
- `metadata` por página (título "Banzylo Delivery — Entregas rápidas em Angola"), Open Graph com imagem do hero.
- `lang="pt-AO"` (ou `pt`), headings hierárquicos (1 `h1` por página).

---

## 12. Plano de execução por fases

| Fase | Entregável | Critério de pronto |
|---|---|---|
| **0. Preparação** | `.gitignore` da pasta de recortes; copiar/converter assets selecionados para `public/delivery/`; ler docs Next 16 (`next/image`, `next/font`, route groups) | Assets < 3 MB no total |
| **1. Fundação** | Tokens no `globals.css`, fontes, `layout.tsx` raiz limpo, route group `(delivery)` com layout próprio, primitivas `components/delivery/ui` | Página em branco com header/footer corretos, sem chamadas à API |
| **2. Shell** | TopBar, Header (sticky + drawer mobile), Footer, WhatsAppFab | Navegação completa em todos os breakpoints |
| **3. Home** | Hero → Serviços → Solicitar → Como funciona → Para quem → Stats → Testemunhos → FAQ → CTA final | Fiel ao template no desktop; mobile pensado de raiz |
| **4. Páginas internas** | Sobre, Serviços, Empresas, FAQ, Contactos, Solicitar Entrega (multi-passo, UI), Rastrear (timeline, UI), Entrar | Todas as ligações do menu funcionam |
| **5. Polimento** | Animações, estados hover/focus, revisão de acessibilidade, Lighthouse, teste multi-ecrã | Métricas da §11 atingidas, `npm run build` e `lint` sem erros |

---

## 13. Decisões em aberto

Preciso da tua confirmação nestes pontos antes/durante a implementação:

1. **Rotas do Shop** — remover já as ~30 rotas e componentes do e-commerce, ou movê-las para `(shop)` e deixá-las inativas? *Recomendação: mover para uma branch/backup e remover do `main` do Delivery — reduz ruído e peso de build.*
2. **Logo oficial** — o do template (saco amarelo com "B" + "Mais perto de si, sempre!") ou o de `public/brand/logo-cortes/banzylo-banner-delivery.png` (ícone "B" com carrinho/camião)? *Recomendação: o do template, e idealmente obter em **SVG**.*
3. **Fotos em alta resolução** — consegues fornecer versões maiores (≥2000 px) das fotos do hero, cliente com telemóvel e fluxo, e uma foto limpa do skyline de Luanda? Se não, avanço com as atuais dentro dos limites da §5.1.
4. **Secções novas** (cobertura, preços, testemunhos, FAQ, WhatsApp) — aprovadas? Os números/testemunhos ficarão como placeholders claramente marcados até haver dados reais.
5. **Contactos reais** — o template usa `+244 923 000 000` e `apoio@banzylo.ao` (aparentam ser fictícios). Confirmar os definitivos.
6. **Fontes** — Montserrat + Inter (proposta) ou manter Geist no corpo?
