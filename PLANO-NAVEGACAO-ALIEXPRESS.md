# Plano de execução — Navegação por categorias (estilo AliExpress)

**Data:** 2026-10-18 (atualizado após descoberta do contrato oficial em `GUIDE-CATALOGO-V2/`)
**Origem:**
- Visual/comportamento: `stockzy-ecommerce-api/LEVANTAMENTO_ORGANIZACAO_PRODUTOS/PLANO_FRONTEND/` (00–03) + `LEVANTAMENTO_COMPORTAMENTO_ALIEXPRESS/notas_aliexpress.md`.
- **Contrato de API (fonte de verdade para parâmetros/erros/campos):** `ProjetBanzylo/GUIDE-CATALOGO-V2/` (00–04, um guia por ecrã) — JSONs capturados da API real em 2026-10-18, não exemplos inventados.
**Status dos dados:** endpoints testados ao vivo hoje contra `localhost:3000` (ver §2) — a forma documentada em ambas as fontes bate com a resposta real.

---

## 1. O que vai ser construído

Quatro peças, todas alimentadas por um único fetch de menu feito no `layout.tsx`:

1. **Barra horizontal de categorias** — segunda linha do header, abaixo do logo/busca/conta/carrinho.
2. **Mega-menu "All Categories"** — painel de duas colunas que abre ao passar o rato no botão da barra (desktop) ou em ecrã inteiro (mobile).
3. **Página de categoria `/c/[slug]`** — serve categoria de topo, grupo, subcategoria e atalho, com abas+carrossel, sidebar de filtros, ordenação e grid.
4. **Top navbar (primeira linha do header)** — logo, campo de pesquisa largo com sugestões, seletor de idioma, conta (2 linhas) e carrinho (ícone+texto+badge sempre visível). Peça adicionada depois (`04_top_navbar.md`), implementada em §13.

A rota antiga `/collections/[handle]` e os componentes em `src/components/collection/*` **não mudam nesta fase** — continuam a servir o catálogo antigo até a Fase 8 (limpeza), que não está neste escopo.

### 1.1 Página Home — o que muda e o que não muda

A barra e o mega-menu vivem no `Header.tsx`, renderizado no `layout.tsx` — por isso aparecem **em todas as páginas, incluindo a Home**, sem precisar de nenhuma mudança em `src/app/page.tsx` (01_barra_categorias.md §1: "Aparece em todas as páginas (home, categoria, produto, pesquisa), sempre igual").

| Na Home | Muda nesta fase? | Detalhe |
|---|---|---|
| Header: logo + busca + conta + carrinho (linha 1) | Não | Inalterado |
| **Header: barra de categorias + botão "All Categories" (linha 2)** | **Sim** | É o próprio `CategoryBar`/`MegaMenu` — a Home é só mais uma página que o recebe via `layout.tsx`, nenhum código específico da Home muda para isso acontecer |
| `Hero`, `BrandLogoStrip`, `ShopByCategory`, `NewArrivals`, `CategoryBanners`, `WomensCollection`, `BrandCollectionBanners`, `MensCollection`, `TopsSweatshirts`, `NewSeasonBanner`, `BrandSection` (marcas curadas), `AboutSection` | Não | Confirmado em 00_VISAO_GERAL §1: "O resto da home... não muda nesta fase" |
| `ProductDiscovery.tsx` ("Shop All", seção mais recente da Home — ver [PLANO-HOME-GRID-GERAL-MEESHO.md](PLANO-HOME-GRID-GERAL-MEESHO.md)) | Não — mas atenção abaixo | Continua a usar `categoryId=""`/`FilterSidebar`/`FilterGroupsBody` do catálogo **antigo**, não `nav=`. Não migrar para o catálogo v2 nesta fase. |
| `getCategories()` (`src/lib/api/categories.ts`), hoje chamado só para montar os `NAV_ITEMS` do `Header.tsx` | **Deixa de ser usado no Header** | Verificar se mais algum ponto da Home ainda depende desse endpoint antes de removê-lo — `ProductDiscovery.tsx`/Collection page usam `getCatalogFilters`/`getProducts`, não `getCategories` diretamente, mas confirmar no passo 3 (ver §7) |

**Risco específico da Home:** `ProductDiscovery.tsx` e a Collection page continuam no catálogo antigo (`categoryId`) enquanto a barra/mega-menu passam a apontar para `/c/<slug>` (catálogo novo, `nav`). Os slugs dos dois catálogos **não são os mesmos** (00_VISAO_GERAL §3.1: "há slugs com o mesmo nome nos dois catálogos, ex. `shoes`"). Isso significa que, por um tempo, a Home vai ter duas entradas de navegação paralelas e não-equivalentes para "produtos em geral": o link "Shop All" existente (catálogo antigo) e os links do novo mega-menu (catálogo novo, `/c/…`) — **não tentar unificá-los nesta fase**, é exatamente o que a Fase 8 resolve.

## 2. Contrato de API (consolidado do `GUIDE-CATALOGO-V2/`, confirmado ao vivo)

### 2.1 Conceitos (00_INDICE-E-MIGRACAO.md §1)

| Conceito | O que é | Onde aparece |
|---|---|---|
| **Entrada do menu** (`navigation node`) | O que o cliente clica: categoria de topo, grupo, subcategoria, atalho (`kind: "rule"`) ou coleção. Slug próprio (`shoes`, `shoes-women`). | Menu, `/c/<slug>`, param `nav` |
| **Categoria** (`category`) | Classificação real do produto. Slug **diferente** do da entrada do menu (`footwear-sneakers` ≠ `shoes-sneakers`). | Filtro "Categoria" (`categoryId`), página de produto |
| **Atributo** (`facet`) | Tamanho, cor, material… cada tipo de produto tem os seus. | Sidebar, página de produto |

**Regra de ouro:** a página de categoria pede sempre pelo **slug do menu** (`nav=…`), nunca por `categoryId` fixo — o backend resolve o que está por trás de um atalho.

### 2.2 Endpoints

| Endpoint | Confirmado ao vivo | Parâmetros / observações |
|---|---|---|
| `GET /navigation/menu?locale=pt` | ✅ | 5 categorias de topo hoje. Cada item: `slug`, `name`, `icon` (nome lucide kebab-case — renderizar com `<DynamicIcon name={icon} />` de `lucide-react/dynamic`), `imageUrl` (não usado na barra/mega-menu, reservado p/ banners), `href`, `kind`, `children` (grupos→subcategorias, **máx. 3 níveis**), `recommended` (até 7), `strip` (carrossel da página de categoria), `featuredBrands` (até 7). Atalhos (`kind:"rule"`) vêm **no fim** dos `children` da categoria de topo, sem filhos próprios — decisão visual nossa: tratar como mais um grupo sem subcategorias (link direto) ou agrupar num bloco "Atalhos". |
| `GET /navigation/:slug?locale=pt` | ✅ | `banner`, `breadcrumb` (sem a própria página), `children` (achatado, 1 nível, mistura `kind:"category"` e `kind:"rule"`), `scope.productCount`, `scope.fixedFilters` (filtros que o atalho já aplica — **não mostrar como removível**, o backend já os esconde da sidebar), `scope.isCollection`/`startsAt`/`endsAt`. `404` → não encontrada; `410` → "Esta coleção terminou". |
| `GET /catalog/filters?nav=:slug&locale=pt&…` | ✅ | Mesmo DTO/parâmetros do `/products` (ver §2.3). Traz `categories[]` (`slug` é da **categoria**, não do menu — **nunca** usar para montar `/c/<slug>`, usar `categoryId`), `brands[]`, `facets[]` (`display` decide o widget; `null` → cair no `inputType`), `priceMin`/`priceMax`, `onSale:{count}`, `inStock:{count}`, `mode:"typed"` (presença desse campo = motor novo). |
| `GET /products?nav=:slug&…` | ✅ | Mesma forma de sempre (`data[]`, `meta`), só troca `categoryId` por `nav`. Cartão **sem** `compareAtPrice` (lacuna L3) — preço riscado só na página de produto. |

### 2.3 Parâmetros comuns de `/catalog/filters` e `/products` (idênticos — mandar sempre os dois com os mesmos)

| Param | Valores | Efeito |
|---|---|---|
| `nav` | slug do menu | Âmbito da página. `404` se não existir, `400` se mal formado (`^[a-z0-9]+(-[a-z0-9]+)*$`) |
| `locale` | `pt`\|`en`\|`fr`\|`es` | Nomes traduzidos |
| `facets` | ver gramática abaixo | Filtros da sidebar |
| `categoryId` | uuid | Filtro "Categoria" (estreita dentro do `nav`) |
| `brand` | slug, repetir p/ várias | Filtro "Marca" |
| `minPrice`, `maxPrice` | número | Filtro "Preço" |
| `inStock` | `true` | Só com stock |
| `belowRetail` | `true` | Só promoção (bloco "Deals & discounts") |
| `sort` | `relevance`\|`best_selling`\|`price_asc`\|`price_desc`\|`newest`\|`featured` | Só `/products` |
| `page`, `limit` | inteiros ≥ 1 | Só `/products` |

**Gramática de `facets`:** `facets=<chave>:<valor>|<valor>;<chave>:<valor>` — `|` = OU dentro do mesmo filtro, `;` = E entre filtros. Numérico por faixa: `<key>:@<range.key>` (ex. `laptop_size:@14-15`); numérico livre: `capacity_l:20..30` / `..30` / `20..`. Chave/valor inválidos são **ignorados silenciosamente** (sem erro) — **codificar com `encodeURIComponent`** (`|` e `;` incluídos).

**Confirmado ao vivo (2026-10-18):** o parser do backend é tolerante ao formato antigo também — `facets=gender:men,color:black` (vírgula, estilo `catalog-query.ts` atual) devolve o mesmo resultado que `facets=gender:men;color:black` (E), e `facets=size_eu:41,size_eu:42` (tokens repetidos separados por vírgula) devolve o mesmo que `facets=size_eu:41|42` (OU). **Conclusão: `buildCatalogQueryString`/`parseFilterSearchParams` não precisam mudar** — a lógica de facets já existente funciona sem alteração nos dois catálogos.

**Ordem de pedidos (02_GUIA-PAGINA-CATEGORIA.md §0):** ao abrir a página, `/navigation/:slug` + `/catalog/filters` + `/products` em **paralelo** com `Promise.allSettled` (uma falha nos filtros não pode derrubar a grelha); ao mudar filtro/ordenação/página, refazer só `/catalog/filters` + `/products` com os mesmos parâmetros.

### 2.4 Lacunas conhecidas do backend (00_INDICE-E-MIGRACAO.md §4 — não são bugs do front, não tentar contornar além do indicado)

| # | Lacuna | Contorno |
|---|---|---|
| L1 | 52/93 entradas do menu sem imagem | Quadrado cinzento com a inicial |
| L2 | Produtos de exemplo sem foto (`image: null`) | Mesmo marcador cinzento |
| L3 | Cartão da grelha sem `compareAtPrice` | Preço riscado só na página de produto |
| L4 | `/search` não aceita `sort=best_selling` | Esconder esse botão na pesquisa |
| L5 | Página de produto sem atributos numéricos e sem `locale` nas traduções de `facetValues` | Ver §2.6; traduzir via `translations[locale]` com fallback |
| L6 | Catálogo antigo: fotos não batem com o produto | Correção é no admin, não no front |

Nenhuma mock necessária — os 3 "momentos de filtro" (facets variam por `nav`) já foram confirmados no trabalho anterior da Collection page; aqui é o mesmo mecanismo, outra chave de query (`nav` em vez de `categoryId`).

### 2.5 Escopo adicional descoberto (fora do pedido original, decidir se entra)

O índice do `GUIDE-CATALOGO-V2` cobre **4 ecrãs**, não só os 3 do `PLANO_FRONTEND`:

| Ecrã | Guia | Já estava no pedido original? |
|---|---|---|
| Menu (barra + mega-menu) | [01](../../../GUIDE-CATALOGO-V2/01_GUIA-MENU.md) | Sim |
| Página da categoria | [02](../../../GUIDE-CATALOGO-V2/02_GUIA-PAGINA-CATEGORIA.md) | Sim |
| **Pesquisa** (`/search`) — passa a aceitar `nav`, sidebar muda de forma (`priceRange` em vez de `priceMin/Max`, `hasDiscount` em vez de `belowRetail`), **sem** `sort=best_selling` | [03](../../../GUIDE-CATALOGO-V2/03_GUIA-PESQUISA.md) | **Não** |
| **Página de produto** — ficha técnica por `facetValues[]` agrupados por `facet.key`, seletor de variante por eixos (`size_eu`×`color`), traduções via `translations[locale]` | [04](../../../GUIDE-CATALOGO-V2/04_GUIA-PAGINA-PRODUTO.md) | **Não** |

**Este plano mantém o escopo original (peças 1–3, §1).** Pesquisa e página de produto ficam documentadas aqui para quando entrarem — não implementar agora sem confirmação explícita.

## 3. Decisões já tomadas (vêm do relatório do backend, não a rediscutir)

1. Rota nova `/c/[slug]` — não reaproveita `/collections/[handle]`.
2. Um único `GET /navigation/menu` no `layout.tsx` (`revalidate: 300`), passado à barra e ao mega-menu — nunca dois pedidos separados.
3. Zero mocks: API fora do ar → barra mostra só "All Categories", mega-menu mostra erro com "Tentar de novo", nada de listas fixas de reserva (isto substitui o padrão atual do `Header.tsx` com `FALLBACK_CATEGORY_ITEMS`/`STATIC_NAV_ITEMS`).
4. Nenhum nome de categoria escrito no código — tudo vem do admin via API.
5. Elementos promocionais do AliExpress que a loja não tem (selos Choice/Fashion+/Brand+, "Ad", estrelas, "sold", moedas, frete grátis por item) **não entram** — já excluídos no 03 §5, não é omissão.

## 4. Arquivos — criar / modificar

| Arquivo | Ação | Depende de |
|---|---|---|
| `src/types/api/navigation.ts` | **novo** — tipos da resposta de `/navigation/menu` e `/navigation/:slug` (§2) | — |
| `src/lib/api/navigation.ts` | **novo** — `getMenu(locale)`, `getNode(slug, locale)`, com fallback seguro (`try/catch` → `null`/lista vazia, mesmo padrão de `lib/api/catalog.ts`) | tipos acima |
| `src/lib/catalog-query.ts` | editar — aceitar `nav?: string` e `belowRetail?: boolean` em `CatalogQueryParams`. **Não são mutuamente exclusivos** com `categoryId`: confirmado no guia (§2.2) que `categoryId` "estreita dentro do `nav`" — os dois podem ir juntos | — |
| `src/lib/api/catalog.ts` | **sem mudança** — `getProducts`/`ProductsResponseApi` têm a forma idêntica nos dois catálogos (confirmado ao vivo: `categoryId=` e `nav=` devolvem o mesmo `data[]`/`meta`); só precisa receber `nav` no params object, que `buildCatalogQueryString` já resolve | `catalog-query.ts` |
| `src/types/api/catalog-v2.ts` *(novo)* | Forma de `/catalog/filters?nav=…` — **diferente da antiga**: confirmado ao vivo que `categoryId=` devolve `priceMin` como string, sem `mode`, facets só com `inputType`; `nav=` devolve `mode:"typed"`, `priceMin`/`priceMax` como **number**, facets com `dataType`/`display`/`unit`/`defaultExpanded`/`ranges`/`selected`. Reaproveitar `CatalogFiltersResponseApi` perderia esses campos silenciosamente — por isso é tipo irmão, não extensão | — |
| `src/lib/api/catalog-v2.ts` *(novo)* | `getCatalogFiltersV2(params)` — mesmo padrão defensivo do `catalog.ts` (try/catch → fallback seguro), mas aqui falhar não pode ser silencioso a ponto de a sidebar sumir sem explicação; a página trata `null` como "filtros indisponíveis", nunca como "sem filtros" | tipos acima |
| `src/components/layout/CategoryBar.tsx` | **novo** | tipos + lib navigation |
| `src/components/layout/MegaMenu.tsx` | **novo** (desktop) | idem |
| `src/components/layout/MegaMenuMobile.tsx` | **novo** | `MegaMenu.tsx` |
| `src/components/layout/Header.tsx` | editar — remove `getCategories()`/`NAV_LABEL_OVERRIDES`/`STATIC_NAV_ITEMS`/`FALLBACK_CATEGORY_ITEMS`; passa a receber `menu` e renderizar `CategoryBar` + `MegaMenu`/`MegaMenuMobile` | componentes acima |
| `src/app/layout.tsx` | editar — chama `getMenu(locale)` e passa ao `Header` | `lib/api/navigation.ts` |
| `src/app/c/[slug]/page.tsx` + `loading.tsx` | **novos** | tudo acima |
| `src/components/category/CategoryTabs.tsx` | **novo** — abas Recommended/Shop By Brand + carrossel (03 §2) | — |
| `src/components/category/CategorySidebar.tsx` | **novo** — adapta `FilterGroupsBody.tsx` para o novo shape de filtros (`display` em vez de só `inputType`, bloco "Deals & discounts" via `onSale`) — **não editar `FilterGroupsBody.tsx`**, esse é do catálogo antigo | — |
| `src/components/category/CategorySort.tsx` | **novo** — 3 botões (Best Match/Orders/Price ⇅), substitui o dropdown `CollectionControls` usa hoje | — |

## 5. O que é 100% reaproveitável sem mudança

| Componente | Uso na página nova |
|---|---|
| `InfiniteScrollSentinel.tsx` | Scroll contínuo na grid — props genéricas (`hasMore`, `onLoadMore`), zero acoplamento ao catálogo antigo. |
| `ProductGrid.tsx` | Grid 4 colunas — `columns={4}` no desktop, cai pra 2 em mobile via CSS já embutido no componente. |
| Padrão de `MobileFilterSheet.tsx` / `MobileSortSheet.tsx` | **Padrão**, não o componente — a sidebar e a ordenação da página nova têm forma diferente (rádios "All" em vez de checkboxes, 3 botões em vez de dropdown), então viram sheets próprias (`CategorySidebar`/`CategorySort` dentro de um `BottomSheet`), mas reaproveitam o mesmo componente `BottomSheet` de base. |

## 6. Design de cada peça (resumo do que já está especificado nos .md de origem — não repetir aqui o detalhe completo, só os pontos que guiam a implementação)

### 6.1 CategoryBar (ref: [01_barra_categorias.md](../../../STACKZ/stockzy-ecommerce-api/LEVANTAMENTO_ORGANIZACAO_PRODUTOS/PLANO_FRONTEND/01_barra_categorias.md))
- Botão "☰ All Categories" em pílula, fixo (não rola com a barra), abre o mega-menu.
- Itens de `menu.items`, ordem do backend, cada um link para `/c/<slug>` (ou `href` quando não é `null`).
- Categoria atual → pílula cinzenta; precisa saber em que categoria/subcategoria a página atual está (via `usePathname()` + o `breadcrumb` do nó atual, ou comparando o slug da rota com `menu.items` recursivamente).
- Setas ‹ › só quando overflow; scroll com trackpad/touch mesmo sem clicar nas setas.
- Mobile: só ícone, sem setas, scroll por toque.

### 6.2 MegaMenu desktop (ref: [02_mega_menu_all_categories.md](../../../STACKZ/stockzy-ecommerce-api/LEVANTAMENTO_ORGANIZACAO_PRODUTOS/PLANO_FRONTEND/02_mega_menu_all_categories.md))
- Abre em 150ms de hover, fecha em 300ms, clique alterna, Esc fecha, clique no overlay escurecido fecha.
- Coluna esquerda: `menu.items`, ícone via `<DynamicIcon name={item.icon} />` (`lucide-react/dynamic`, §2.2), item ativo branco+negrito, troca o painel direito no hover **com "menu aim"** (tolerância diagonal — só troca quando o rato pára ~100ms sobre o item ou se move na vertical dentro da coluna; sem isso é "impossível" alcançar itens do meio, conforme nota do AliExpress).
- Painel direito: Recommended (7, grid 7 colunas) → Shop By Brand (logos, clique → `/c/<slug-topo>?brand=<slug-marca>`) → um bloco por grupo em `children` (grupo = título + suas subcategorias no mesmo formato do Recommended). Mesma subcategoria pode repetir em Recommended e num grupo — não deduplicar. Atalhos (`kind:"rule"`) no fim dos `children` — decisão visual: bloco "Atalhos" próprio ou tratados como grupo de 1 link.
- Pré-carregar imagens da categoria que o rato está sobrevoando (~100ms antes da troca).
- `imageUrl`/`logoUrl` nulo → quadrado cinzento claro com a inicial do nome (lacuna L1/L2, §2.4).

### 6.3 MegaMenu mobile ([02] §6)
- Painel full-screen por cima, desliza da esquerda.
- Ecrã 1: lista de categorias de topo (ícone + nome + seta ›).
- Toque → Ecrã 2: "‹ Nome" + "Ver tudo" + Recommended/Shop By Brand/grupos em grid de 4 colunas.

### 6.4 Página `/c/[slug]` (ref: [03_pagina_categoria.md](../../../STACKZ/stockzy-ecommerce-api/LEVANTAMENTO_ORGANIZACAO_PRODUTOS/PLANO_FRONTEND/03_pagina_categoria.md) + [02_GUIA-PAGINA-CATEGORIA.md](../../../GUIDE-CATALOGO-V2/02_GUIA-PAGINA-CATEGORIA.md))
- 3 pedidos em paralelo ao abrir (`Promise.allSettled`): `/navigation/:slug`, `/catalog/filters?nav=…`, `/products?nav=…` — mesmos parâmetros nos dois últimos. `404` → "não encontrada"; `410` → "Esta coleção terminou".
- Abas Recommended/Shop By Brand + carrossel — fonte exata (02_GUIA §1 "Carrossel"):
  - categoria de **topo** (`breadcrumb` vazio): Recommended = `strip` do item do **menu**; Shop By Brand = `featuredBrands` do item do menu.
  - **grupo/subcategoria/atalho**: Recommended = `children` deste pedido; se vazio, pedir `/navigation/<último slug do breadcrumb>` e usar os `children` dele (os "irmãos"); Shop By Brand = `featuredBrands` da categoria de topo (`breadcrumb[0].slug`).
- Sidebar: ordem fixa — Deals & discounts (`onSale.count`, esconder se 0, param `belowRetail=true`) → Categoria (`categories[]`, só se 2+, param `categoryId=<id>` — **nunca** `categories[].slug`) → facets na ordem de `facets[]` (param `facets=<key>:<value>`, numérico `<key>:@<range.key>`) → Marca (`brands[]`, param `brand=<value>`) → Preço (`priceMin`/`priceMax`, params `minPrice`/`maxPrice`). Rádios de escolha única com "All" no topo (não checkboxes, diferente da sidebar do catálogo antigo). Widget por `display` (cair em `inputType` quando `display` é `null`): `checkbox`/`chip` → rádios; `size_grid` → rádios; `swatch` → rádios com bolinha de cor (`values[].extra.hex`); `range`/numérico → rádios com `ranges[]` + unidade (`unit`); `toggle` → checkbox simples. Mais de 10 valores → mostra 10 + "Ver mais". `defaultExpanded` decide aberto/fechado. `scope.fixedFilters` de um atalho **não** aparece como removível.
- Ordenação: Best Match (`relevance`, padrão) / Orders (`best_selling`) / Price ⇅ (`price_asc` ↔ `price_desc` alternando a cada clique).
- Filtros/ordenação/página **na URL** (`?facets=...&sort=...&page=...`) — refetch de filtros e produtos sempre que mudam, com os mesmos parâmetros (diferente do catálogo antigo, que é local-first — aqui é refetch a cada mudança, não filtragem local).
- Grid 4 colunas desktop / 2 mobile, scroll contínuo, sem elementos promocionais do AliExpress que a loja não tem, sem preço riscado na grelha (lacuna L3, §2.4).

## 7. Ordem de execução

| # | Passo | Entrega verificável |
|---|---|---|
| 1 | ✅ Tipos (`types/api/navigation.ts`) + `lib/api/navigation.ts` | `getMenu()`/`getNode()` retornam dado real batendo com §2 — confirmado com smoke test ao vivo (0 campos em falta, 0 campos extra, 404 tratado) |
| 2 | ✅ `catalog-query.ts` aceita `nav`/`belowRetail`/`best_selling`; `types/api/catalog-v2.ts` + `lib/api/catalog-v2.ts` novos | build sem erro, smoke test ao vivo contra `/catalog/filters?nav=` (0 campos em falta/extra, facet numérica e por opção confirmadas) |
| 3 | ✅ `CategoryBar.tsx` + `UtilityBar.tsx` (novo, links institucionais) + `Header.tsx`/`layout.tsx` atualizados | barra aparece com itens do menu real, confirmado ao vivo via Playwright (screenshot) |
| 4 | ✅ `CategoryThumb.tsx` (novo, fallback inicial) + `MegaMenu.tsx` (desktop) | confirmado ao vivo via Playwright: abre por hover (150ms)/clique/Esc, fecha por hover-fora (300ms) após corrigir um bug real (overlay full-viewport absorvia o mouseleave do wrapper — fix: overlay e painel passam a disparar close/cancel-close diretamente, não via bubbling), cancela o fecho ao reentrar a tempo, troca de categoria no hover do item, painel completo com Recommended+Brand+grupos, navegação fecha o menu |
| 5 | ✅ `MegaMenuMobile.tsx` | confirmado ao vivo via Playwright a 390px: ecrã 1 (ícone+nome+seta), toque → ecrã 2 (‹ nome, Ver tudo, X, grid 4 colunas com Recommended/Brand/grupos), botão ‹ volta ao ecrã 1 |
| 6 | ✅ `CategoryHeader.tsx` + `CategoryTabs.tsx` + `/c/[slug]/page.tsx` + `loading.tsx` | confirmado ao vivo: `/c/shoes` resolve categoria de topo (breadcrumb vazio → `strip`/`featuredBrands` do menu), 404 confirmado contra backend real e contra `/navigation/:slug` (UI "This page could not be found" renderiza corretamente — status HTTP 200 em vez de 404 no `curl` é uma característica pré-existente do dev server do Next já presente na rota antiga `/collections/[handle]`, não uma regressão desta fase); 410 implementado por simetria de código (sem caso ao vivo disponível para testar) |
| 7 | ✅ `CategorySidebar.tsx` + `CategorySort.tsx` + `CategoryPageBody.tsx` + grid | confirmado ao vivo: clique num facet/categoria atualiza grid + sidebar + URL sem reload (bug real encontrado e corrigido — `router.replace()` disparava refetch duplicado do Server Component; fix: `window.history.replaceState` direto, ver §11); ordenação Best Match/Orders/Price ⇅ funcionando; sidebar mobile (BottomSheet) confirmada; grid 4 colunas confirmada; infinite scroll correto por construção (`InfiniteScrollSentinel` reaproveitado sem alteração) mas não exercível ao vivo agora — nenhuma categoria do catálogo atual passa de 24 produtos (maior é "shoes" com 15) |
| 8 | QA visual contra as imagens 156–160 e os critérios "Pronto quando" de cada .md de origem — **em aberto** | checklist da seção 10 abaixo |

## 8. Fora de escopo (explícito, não fazer "de brinde")

- Qualquer mudança em `/collections/[handle]` ou `src/components/collection/*` (catálogo antigo).
- Preencher ícones/imagens/logótipos que faltam no admin — isso é trabalho de conteúdo (00_VISAO_GERAL §4), não de código.
- Elementos promocionais do AliExpress que a loja não tem (selos Choice/Fashion+/Brand+, "Ad", estrelas, "sold", moedas — ver notas_aliexpress.md §3.5).
- Avaliações/estrelas, "quality & trust" — a loja não tem reviews de produto.
- **Pesquisa (`/search`) e página de produto** — contrato documentado em §2.5, mas fora deste plano; só entram com pedido explícito.

## 9. Riscos / pontos de atenção

- **Imagens faltando** (41/93 entradas têm foto hoje): todo componente que mostra imagem de categoria/marca precisa do fallback "quadrado cinzento + inicial" desde o primeiro commit, não como polish depois — senão o layout quebra visualmente assim que touchar em produção.
- **`kind: "rule"` nos filhos de `/navigation/:slug`**: confirmado ao vivo (ex. "Mulher"/"Homem"/"Running" dentro de `shoes`) — o carrossel da página de categoria precisa tratar `category` e `rule` da mesma forma visual (são todos links clicáveis), só o destino muda.
- **Sidebar nova é rádio (1 escolha), sidebar antiga é checkbox (múltipla)** — não dá para reaproveitar `FilterGroupsBody.tsx` diretamente; vai ser um componente irmão novo (`CategorySidebar.tsx`), mesmo puxando o mesmo tipo de dado de `/catalog/filters`.
- **Refetch a cada mudança de filtro** (página nova) é diferente do local-first da Collection page atual — não copiar `catalog-local.ts`/`deriveLocalProducts` aqui, seria o padrão errado.
- **`categories[].slug` na sidebar é da categoria, não do menu** — usar `categoryId` para o filtro "Categoria"; usar `slug` ali para montar `/c/<slug>` seria um bug silencioso (a rota existe mas resolve outra coisa, ou nem existe).
- **`facets` precisa de `encodeURIComponent`** nos valores antes de ir para a URL — `|` e `;` são delimitadores da própria gramática, um valor de facet que contenha esses caracteres sem encode quebra o parse no backend.

## 10. Critério de saída (consolidado dos 3 .md de origem)

- [x] Barra: categorias do menu real, sem nada fixo no código; setas só com overflow; categoria atual em pílula
- [x] Mega-menu: abre/fecha com os tempos certos, menu-aim funcionando, painel com Recommended+Brand+grupos, mobile em ecrã inteiro
- [x] `/c/[slug]` resolve categoria de topo e subcategoria/grupo (confirmado ao vivo); 404 confirmado (ver §6 na tabela acima); 410 implementado mas não testado ao vivo (sem caso real disponível); nada de mock
- [x] Sidebar com rádios "All", ordem de blocos correta (Deals & discounts → Categoria → facets → Marca → Preço); os 3 momentos variam `facets[]` automaticamente por `nav`/`categoryId`, confirmado ao vivo em `/c/shoes`
- [x] Ordenação Best Match/Orders/Price ⇅ funcionando e refletida na URL
- [x] Grid 4 colunas, scroll contínuo por construção (`InfiniteScrollSentinel` reaproveitado) — não exercitável ao vivo agora, catálogo atual não tem categoria com mais de 24 produtos; sem elementos promocionais que a loja não tem
- [ ] Mudar ordem/nome de categoria no admin reflete na barra e no mega-menu sem deploy (após 5 min de cache) — **não testado**, precisa de acesso ao admin de navegação
- [ ] Visual igual às imagens 156–160 — **não comparado lado-a-lado com as imagens reais do AliExpress**, só contra a descrição em texto dos .md de origem; QA visual pixel-a-pixel ainda pendente
- [x] Home (`/`): barra + mega-menu aparecem no header igual a qualquer outra página; nenhuma seção existente da Home (Hero até `ProductDiscovery`/"Shop All") foi alterada; `ProductDiscovery.tsx` continua no catálogo antigo (`categoryId`), não migrado para `nav=`; confirmado sem regressão também em `/collections/apparel` (catálogo antigo intacto, incluindo a caixa de busca de categoria) — ver §1.1

## 12. Decisões de design não especificadas nos documentos de origem (julgamento próprio, a validar)

- **Links institucionais (Contact/Sell/Inquire):** movidos para uma linha utilitária fina acima do header (`UtilityBar.tsx`) — decidido com o utilizador 2026-10-18, não estava em nenhum dos .md de origem.
- **Atalhos (`kind:"rule"`) no mega-menu:** tratados como mais um bloco de grupo sem subcategorias (título clicável, sem grid por baixo) — a opção mais simples das duas sugeridas no guia (01_GUIA-MENU.md §"Atalhos"), não a de agrupar num bloco "Atalhos" separado.
- **"Marca" na sidebar da página de categoria:** implementado como checkboxes (múltipla escolha), não rádio — os documentos de origem só afirmam explicitamente que os *facets* são rádios de escolha única; "Marca" nunca é mencionado nessa regra, e a API aceita `brand=a&brand=b` (multi-valor), igual ao catálogo antigo. Decisão própria, documentada aqui para fácil reversão se o utilizador preferir rádio.
- **Sidebar mobile:** aplica o filtro imediatamente ao tocar (sem passo de rascunho + "Aplicar" como o `MobileFilterSheet.tsx` do catálogo antigo) — simplificação deliberada, mesma UX do desktop, não specificado nos documentos de origem.
- **Menu-aim do mega-menu:** implementado como debounce de 100ms por item (não o algoritmo de ângulo do cursor da Amazon) — ver comentário em `MegaMenu.tsx`; atinge o mesmo resultado comportamental descrito no guia, mais simples de manter.

## 11. Decisão de arquitetura — sync de URL em `/c/[slug]` (descoberta durante o passo 6)

`CategoryPageBody.tsx` precisa manter a URL sincronizada a cada mudança de filtro/ordenação (02_GUIA-PAGINA-CATEGORIA.md §0) **sem** causar um novo round-trip ao servidor a cada clique — o componente já faz o próprio fetch client-side (`getCatalogFiltersV2`/`getProducts`) com os mesmos parâmetros.

Verificado contra o código-fonte real do router desta versão (Next 16.3.2, `node_modules/next/dist/client/components/segment-cache/navigation.js`): `router.replace()`/`push()` do `next/navigation` **sempre** dispara um novo fetch do Server Component quando a URL muda (mesmo só no searchParams) — a única exceção documentada no próprio código ("same-page navigation", `url.href === currentUrl.href`) não se aplica porque o searchParams muda a cada filtro. Usar `router.replace()` aqui duplicaria o fetch a cada clique.

**Decisão:** `CategoryPageBody.tsx` usa `window.history.replaceState(null, "", url)` diretamente (bypass do router do Next) em vez de `router.replace()`. Ressalva confirmada na mesma investigação: `useSearchParams()`/`usePathname()` do Next leem do contexto interno do router, não de `window.location` — depois do bypass, esses hooks ficam desatualizados até a próxima navegação real. **Seguro aqui** porque nada nesta árvore de rota lê `useSearchParams()`, e o único uso de `usePathname()` (`CategoryBar.tsx`, para destacar a categoria atual) só precisa do *path* (`/c/<slug>`), que nunca muda ao filtrar — só o searchParams muda.

---

## 13. Top navbar (`04_top_navbar.md`) — implementado 2026-10-18

Peça descoberta depois do resto deste plano (o guia correspondente só apareceu em `PLANO_FRONTEND/` mais tarde na sessão). Âmbito: a **primeira** linha do header (logo, pesquisa, idioma, conta, carrinho) — a barra de categorias (§6.1) não muda.

### 13.1 O que foi construído

| Peça | Arquivo | Nota |
|---|---|---|
| Campo de pesquisa largo + sugestões | `components/layout/SearchBar.tsx` (novo) | `GET /search/suggestions?q=` — **novo** endpoint, nada a ver com a busca local-first já existente em `/search` (`lib/search-index.ts`/`SearchResultsBody.tsx`), que não foi tocada. Confirmado ao vivo que o endpoint **rejeita** `locale` com 400 ("property locale should not exist") — nunca enviar. Enter ou clique na lupa → `/search?q=<texto>`. |
| Seletor de idioma | `components/layout/LanguageSelector.tsx` (novo), `lib/locale.ts` (novo) | Bandeira emoji + código + "EUR" fixo (moeda não é escolhível, só a loja tem uma). Grava cookie `locale` e faz **hard reload** (`window.location.reload()`), não `router.refresh()` — decisão explícita: `CategoryPageBody.tsx` copia os dados iniciais do servidor para `useState` uma única vez; um `refresh()` traria dados novos como prop mas o componente já montado os ignoraria, mantendo filtros/produtos no idioma antigo até alguma interação não relacionada forçar um refetch. O reload evita esse estado inconsistente. |
| Conta (2 linhas) | `AccountBlock` em `Header.tsx` | Visitante: "Welcome" / **"Sign in / Register"**. Logado: "Olá, `<firstName>`" / **"A minha conta"** — este segundo estado é proposta própria (as notas do AliExpress só mostram visitante), usando `CustomerVM.firstName` já existente em `useCustomerAuth()`. |
| Carrinho (ícone+texto+badge sempre visível) | `CartBlock` em `Header.tsx` | Badge mostra "0" em vez de sumir — mudança de comportamento do `CartButton` anterior (que escondia o badge em 0), confirmado nas notas do AliExpress ("o carrinho vazio mostra 0"). |
| Mobile (proposta §3, não está nas notas) | `Header.tsx` (linhas 1–2) + `MegaMenuMobile.tsx` (idioma no rodapé do painel) | Ver §13.3 — decisão de remover o hambúrguer duplicado da `CategoryBar.tsx` em mobile. |

### 13.2 Fio de dados do idioma (`locale`)

`LanguageSelector`/`MegaMenuMobile` gravam o cookie `locale` → `layout.tsx` lê via `next/headers`'s `cookies()` (primeiro uso desse API neste projeto) → passa para `getMenu(locale)` e para `Header`/`CategoryPageBody`. Também passei a enviar `locale` para `/catalog/filters`/`/products` do catálogo v2 (`CatalogQueryParams.locale`, novo campo) — confirmado ao vivo que o catálogo **antigo** ignora silenciosamente um `locale` desconhecido (200, no-op), então o campo opcional não quebra nada em `/collections/[handle]`.

**Confirmado ao vivo:** trocar para inglês traduz a barra de categorias na hora (Calçado→Shoes, Roupa de mulher→Women's Clothing, etc. — screenshot). A busca (`/search`, local-first) **não** foi traduzida por esta mudança — não usa nenhum endpoint locale-aware, está fora do escopo deste plano (seria a migração para `GUIDE-CATALOGO-V2/03_GUIA-PESQUISA.md`, já listada como pendente em §2.5).

### 13.3 Decisão — hambúrguer único no mobile

`01_barra_categorias.md` §4 (escrito antes de `04_top_navbar.md` existir) já previa um botão "☰" na própria `CategoryBar` para mobile. `04_top_navbar.md` §3 (proposta, não está nas notas do AliExpress) pede um "☰" na **primeira** linha também, abrindo o mesmo mega-menu. Os dois juntos seriam um hambúrguer duplicado a poucos cm de distância. Decisão: o botão da `CategoryBar.tsx` fica `hidden sm:flex` (só desktop/tablet); no mobile só existe o da primeira linha (`Header.tsx`), controlando o mesmo estado (`isMegaMenuOpen`) já compartilhado.

### 13.4 Bugs reais encontrados nesta peça

1. **`react-hooks/immutability`** (regra nova deste projeto, não vista antes nesta sessão): `document.cookie = …` direto dentro de um handler de componente é rejeitado ("Modifying a variable defined outside a component or hook"). Fix: extraído para `setLocaleCookie()` em `lib/locale.ts`, uma função de módulo comum — chamá-la de dentro do componente passa no lint.
2. **`react-hooks/set-state-in-effect`** em `SearchBar.tsx`: a forma original tinha um `return` antecipado com `setSuggestions([])` síncrono no corpo do efeito para query vazia. Fix: `getSearchSuggestions("")` já resolve para `[]` sem rede — removida a ramificação síncrona, todo `setSuggestions` passou a viver dentro do `.then()`.

### 13.5 Falsos alarmes descartados (timing de teste, não bugs de produto)

Dois "bugs" que pareciam reais em testes automatizados e foram confirmados como artefactos de timing do teste, não do produto, após investigação direta do estado em runtime:
- Dropdown de sugestões "não aparecia" em alguns screenshots — confirmado via log de estado (`isOpen`/`suggestions.length` no corpo do render) que o fetch real para `/search/suggestions` às vezes leva mais que os ~1s assumidos nos primeiros testes; com espera adequada (~2–3s) o dropdown renderiza corretamente todas as vezes.
- Enter não submetia a busca quando pressionado **imediatamente** (0ms) após a última tecla digitada num teste automatizado — com um intervalo realista (≥300ms, equivalente à cadência de digitação humana) funciona sempre. Confirmado que o clique no botão de lupa sempre funcionou, isolando o problema a essa corrida específica de teste, não à lógica do componente.

### 13.6 Pronto quando (checklist do `04_top_navbar.md` §6)

- [x] Logo, campo de pesquisa, idioma, conta e carrinho na ordem das notas §1.1
- [x] Campo de pesquisa arredondado com borda preta, lupa preta, termo atual visível (só na página `/search`, ver nota abaixo) e sugestões
- [x] Conta com "Welcome / Sign in / Register" (visitante) — confirmado ao vivo
- [x] Carrinho com "Cart" e badge preto sempre visível (também "0") — confirmado ao vivo
- [x] Mudar o idioma traduz o menu (confirmado ao vivo) — filtros da página de categoria também recebem `locale` agora; **pesquisa não traduz** (fora de escopo, ver §13.2)
- [x] Sem câmara nem "Download app" — nenhum dos dois foi implementado
- **Não implementado (decisão documentada, não omissão):** prefill do campo de pesquisa com o nome da categoria atual nas páginas `/c/[slug]` (só funciona hoje na própria página `/search`) — exigiria passar o nome de exibição da página por toda a árvore até o `Header.tsx` global; ver comentário em `SearchBar.tsx`.

---

## 14. Teste geral de navegação + 2 bugs reais de site-wide scroll/clique (2026-10-19)

Pedido do utilizador: "o site nao esta fazer scrolling" ao navegar entre páginas, "muitos erro de operação". Investigação encontrou e corrigiu **dois bugs reais, confirmados ao vivo e reproduzidos de forma determinística antes do fix**.

### 14.1 Bug 1 — scroll travado permanentemente após abrir/fechar o mega-menu

**Causa raiz:** `MegaMenu.tsx` e `MegaMenuMobile.tsx` ficam **ambos sempre montados** (um escondido por CSS conforme o breakpoint), ambos reagindo ao mesmo `isMegaMenuOpen`. Cada um geria `document.body.style.overflow` de forma independente (padrão "guarda o valor anterior, restaura ao fechar" — também usado em `BottomSheet.tsx`, `CartDrawer.tsx`, `CheckoutModal.tsx`, `MakeOfferModal.tsx`). Com os dois a abrir ao mesmo tempo, o segundo a "restaurar" ao fechar escrevia de volta um valor `"hidden"` que tinha capturado **enquanto o primeiro já tinha o bloqueio ativo** — resultado: depois de fechar o menu uma única vez, a página ficava **permanentemente** com `overflow: hidden`, sem forma de voltar a dar scroll sem recarregar a página.

**Confirmado ao vivo antes do fix:** `body.overflow` ficava em `"hidden"` depois de fechar o menu, `scrollY` não se movia nada com a roda do rato.

**Fix:** novo hook partilhado `src/lib/use-body-scroll-lock.ts` — contador de referências em vez de guardar/restaurar um valor "anterior". O bloqueio só é levantado quando **todos** os componentes que o pediram já o libertaram, seja qual for a ordem. Aplicado aos 6 pontos que tinham a duplicação do padrão antigo: `MegaMenu.tsx`, `MegaMenuMobile.tsx`, `BottomSheet.tsx`, `CartDrawer.tsx`, `CheckoutModal.tsx`, `MakeOfferModal.tsx`.

**Confirmado ao vivo depois do fix:** 5/5 execuções limpas — `body.overflow` sempre volta a vazio ao fechar, scroll sempre funciona depois.

### 14.2 Bug 2 — clique no botão "All Categories" não fechava o menu de forma fiável

**Causa raiz:** o overlay escurecido do mega-menu (`fixed inset-0 z-40`) é irmão do botão no DOM. O botão (dentro de `CategoryBar.tsx`) não tinha `position`/`z-index` próprio — ficava no nível de empilhamento "auto" (abaixo de qualquer elemento posicionado com z-index, incluindo o overlay a z-40, independentemente da ordem no DOM ou do `<header>` ter z-50). Confirmado via `document.elementFromPoint()` nas coordenadas exatas do botão enquanto o menu estava aberto: o elemento no topo era o **overlay**, não o botão. Isto tornava o segundo clique (para fechar) **não-determinístico** — às vezes acertava no botão, às vezes era intercetado pelo overlay.

**Fix:** `CategoryBar.tsx` passou a ter `relative z-50` na barra inteira, garantindo que fica sempre acima do overlay escurecido, igual ao resto do header.

**Confirmado ao vivo depois do fix:** 5/5 execuções limpas (antes: 1/3 falhava de forma intermitente).

### 14.3 Falsos alarmes descartados nesta investigação

Vários cliques/navegações pareciam falhar em testes automatizados isolados mas **funcionaram de forma 100% consistente em 6/6 e depois 10/10 execuções** assim que deixei de editar ficheiros *enquanto* o teste corria contra o servidor de dev ao vivo (o Fast Refresh do Turbopack interrompe navegações em curso). Não são bugs de produto — são ruído do ambiente de desenvolvimento ativo. Confirmado com `hydrationWarnings: 0` em todas as repetições.

### 14.4 Teste geral final — 10 passos, confirmado ao vivo, zero erros

Home → 3× abrir/fechar mega-menu → navegar para página de categoria via mega-menu → clicar filtro na sidebar → navegar para página de produto → abrir/fechar gaveta do carrinho → voltar à Home pelo logo → `/collections/apparel` (catálogo antigo) → `/search?q=nike` → `/cart`. **Scroll funcionando em todos os 10 passos, zero erros de consola/página, navegação mobile (mega-menu ecrã inteiro → categoria) também confirmada.**
