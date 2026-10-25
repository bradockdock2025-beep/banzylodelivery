# Plano de execução — Pesquisa e Página de Produto (Catálogo v2)

**Data:** 2026-10-19
**Status:** plano apenas — nada foi implementado ainda. Pedido explícito do utilizador: ler tudo, entender, montar o plano do que falta, não executar.
**Origem:**
- `ProjetBanzylo/GUIDE-CATALOGO-V2/00_INDICE-E-MIGRACAO.md`, `03_GUIA-PESQUISA.md`, `04_GUIA-PAGINA-PRODUTO.md` (contrato de API).
- `stockzy-ecommerce-api/.../PLANO_FRONTEND/00_VISAO_GERAL.md` a `04_top_navbar.md` (visual/comportamento — reconfirmei todos os 5, nenhum mudou desde a última leitura).
- Continuação de [PLANO-NAVEGACAO-ALIEXPRESS.md](PLANO-NAVEGACAO-ALIEXPRESS.md), que cobre as 4 peças já feitas (barra, mega-menu, página de categoria, top navbar).

---

## 1. Ponto de partida — o que já está feito (confirmado, não refazer)

As 4 peças do `PLANO_FRONTEND/00_VISAO_GERAL.md` estão completas e testadas ao vivo (ver `PLANO-NAVEGACAO-ALIEXPRESS.md` §1–§14):

| Peça | Status |
|---|---|
| Barra horizontal de categorias | ✅ `CategoryBar.tsx` |
| Mega-menu desktop + mobile | ✅ `MegaMenu.tsx` / `MegaMenuMobile.tsx` |
| Página de categoria `/c/[slug]` | ✅ `CategoryHeader/Tabs/Sidebar/Sort/PageBody.tsx` |
| Top navbar (busca, idioma, conta, carrinho) | ✅ `SearchBar/LanguageSelector.tsx` + blocos em `Header.tsx` |

`00_INDICE-E-MIGRACAO.md` lista **4 ecrãs** no total do catálogo v2 — os dois que faltam são os que este plano cobre:

| # | Ecrã | Guia | Status |
|---|---|---|---|
| 3 | Pesquisa | `03_GUIA-PESQUISA.md` | ❌ **Não migrado** — `/search` continua 100% no motor antigo (local-first, client-side) |
| 4 | Página de produto | `04_GUIA-PAGINA-PRODUTO.md` | ⚠️ **Parcial** — endpoint já devolve os dados novos, front só usa uma fração |

**Por que isto importa agora, não é opcional:** o próprio `04_top_navbar.md` §5 ("Diferença para o header atual") lista explicitamente "Pesquisa local (índice de `/products` no browser) → `GET /search` no servidor, com a sidebar por tipo de produto" como parte do que muda nesta fase — e o checklist §6 do mesmo ficheiro tem "Mudar o idioma traduz o menu, os filtros e a pesquisa" como item a cumprir. **A pesquisa, hoje, não traduz nada** porque não usa nenhum endpoint que aceite `locale`. O top navbar só fica 100% pronto quando este plano for executado.

---

## 2. Gap 1 — Pesquisa (`03_GUIA-PESQUISA.md`)

### 2.1 Estado atual (confirmado por leitura de código)

- `src/app/search/page.tsx` — Server Component, lê `q` de `searchParams`, não chama nenhum endpoint, só passa `initialQuery` para o client.
- `src/components/search/SearchResultsBody.tsx` — client-side, usa `lib/search-index.ts` (`getOrFetchSearchIndex`/`seedSearchIndex`): busca o catálogo **inteiro** uma vez (`GET /products?limit=500`, sem `q`) e filtra em memória por prefixo de palavra. Nunca chama `GET /search`.
- `SearchBar.tsx` (navbar, já feito) usa `GET /search/suggestions` corretamente — isso **não muda**, é um endpoint diferente (dropdown de sugestões, não a página de resultados).

### 2.2 Contrato confirmado ao vivo hoje (`GET /search?q=nike&locale=pt&limit=3`)

- Resposta: `{ data[], meta, sidebar }` — um só pedido devolve produtos **e** sidebar (nunca chamar `/catalog/filters` aqui).
- `data[]` tem forma **diferente** da grelha normal: cada item tem `variants[]` (não `image`/`priceFrom` direto) — preço = menor `variants[].price`.
- `sidebar.mode` pode vir **ausente** (confirmado ao vivo: pesquisar "nike" devolve sidebar **sem** `mode`, porque mistura resultados do catálogo antigo) — o componente de sidebar precisa aceitar os dois casos.
- `sidebar.priceRange.min/max` (não `priceMin/Max`), `sidebar.discount.count` + param `hasDiscount=true` (não `onSale`/`belowRetail` como na página de categoria).
- `sort` aceita `discount` mas **não** `best_selling` (lacuna L4 — esconder esse botão aqui).
- Suporta `nav=<slug>` para pesquisar dentro de uma categoria (útil para uma futura caixa "Pesquisar em Calçado" dentro da página de categoria — não pedido agora, só mencionar).

### 2.3 O que precisa de ser construído

| Arquivo | Ação |
|---|---|
| `src/types/api/search-v2.ts` *(novo)* | Tipos da resposta de `/search` — `SearchProductItemApi` (com `variants[]`), `SearchSidebarApi` (`mode?`, `scope`, `categories[]`, `brands[]`, `facets[]`, `priceRange`, `inStock`, `discount`) |
| `src/lib/api/search-v2.ts` *(novo)* | `searchProducts(params)` — chama `GET /search` com `q`, `nav?`, `locale`, `facets`, `categoryId`, `brand`, `minPrice/maxPrice`, `hasDiscount`, `sort`, `page/limit` |
| `src/lib/catalog-query.ts` | Avaliar se vale a pena um `CatalogQueryParams`-like próprio para pesquisa (`hasDiscount` em vez de `belowRetail`, sem `nav` obrigatório) ou um tipo irmão dedicado — **decisão a tomar no início da implementação**, não neste plano |
| `src/components/search/SearchSidebar.tsx` *(novo, ou reaproveitar `CategorySidebar.tsx`?)* | Ver §2.4 — decisão de reaproveitamento |
| `src/components/search/SearchResultsBody.tsx` | Reescrever: perde `lib/search-index.ts`, passa a usar `searchProducts` com refetch a cada mudança (mesmo padrão de `CategoryPageBody.tsx` — sem local-first) |
| `src/app/search/page.tsx` | Passa a pedir `GET /search` no servidor (primeira carga) e repassar `initialState`/`initialSidebar`/`initialResults` para o client, como `app/c/[slug]/page.tsx` já faz |
| `src/lib/search-index.ts`, `lib/api/search.ts`'s `getSearchIndexProducts` | **Remover** depois da migração — ficam órfãos (confirmar que nada mais os usa antes de apagar) |

### 2.4 Decisão a validar com o utilizador antes de começar

`CategorySidebar.tsx` e a futura sidebar de pesquisa partilham o mesmo formato de `facets[]` (confirmado no guia §"Diferenças para a página da categoria": "Os blocos `facets[]` têm o mesmo formato — reutilizar o mesmo componente de sidebar"). Mas os dois contentores têm campos-irmãos com nomes diferentes (`priceMin/Max` vs `priceRange.min/max`; `onSale`/`belowRetail` vs `discount`/`hasDiscount`; `categories[]`/`categoryId` igual nos dois). Duas opções:
1. **Adaptar os dois formatos para um tipo comum** antes de chegar ao componente (normalizar em `lib/api/search-v2.ts` para o mesmo shape que `CatalogV2FiltersResponseApi` usa) e reaproveitar `CategorySidebar.tsx` sem alterações.
2. **Generalizar `CategorySidebar.tsx`** para aceitar os dois nomes de campo via props mais genéricas.

Opção 1 é mais simples e isola a pesquisa de mexer num componente já testado da página de categoria — **recomendado**, mas é uma escolha de arquitetura a confirmar, não a decidir sozinho sem avisar.

### 2.5 Fora de escopo deste gap (explícito)

- "Mais vendidos" na pesquisa — lacuna L4, backend não aceita, não simular no front.
- Pesquisa por imagem — não existe no backend.

---

## 3. Gap 2 — Página de produto (`04_GUIA-PAGINA-PRODUTO.md`)

### 3.1 Estado atual (confirmado por leitura de código + teste ao vivo)

`src/lib/api/product-detail.ts` já lê `facetValues[]`/`variants[].facetValues`, mas de forma **incompleta** frente ao que o guia pede:

```ts
// linhas 58-64 atuais
const conditionFacet = api.facetValues.find((fv) => fv.facetValue.facet.key === "condition");
const productFacets: ProductFacetVM[] = api.facetValues
  .filter((fv) => fv.facetValue.facet.key !== "condition")
  .map((fv) => ({ key: fv.facetValue.facet.key, name: fv.facetValue.facet.name, label: fv.facetValue.label }));
```

**Problema confirmado ao vivo** (`GET /products/slug/v2-asics-gel-kayano`): o atributo `features` tem **2** valores reais no mesmo produto ("Respirável", "Amortecido"). O código acima cria **duas entradas separadas** em `productFacets`, uma por valor — o guia pede **uma** entrada agrupada: "Características: Respirável, Amortecido" (§1: "Agrupar por `facetValue.facet.key`… mostrar `facet.name` : valores separados por vírgula").

Eixos de variante: `linkedSizeFacet()` (linhas 21-24) só procura uma chave que comece por `"size"` — **ignora completamente o eixo `color`**, confirmado ao vivo que o mesmo produto tem variantes com `color` ("Blue") **e** `size_eu` ("41") como dois eixos distintos. Hoje a página só constrói um seletor de tamanho; não há seletor de cor nenhum.

### 3.2 O que o guia pede, ponto a ponto

| # | Pedido | Hoje | Gap |
|---|---|---|---|
| 1 | Ficha técnica agrupada por `facet.key`, valores separados por vírgula | Uma entrada por `facetValue`, não agrupado | **Real, confirmado ao vivo** |
| 2 | Excluir `condition` (já tratado como selo) e `gender` (já está no título) da ficha | Só exclui `condition` | `gender` ainda aparece na ficha técnica hoje |
| 3 | Ordem por `facet.sortOrder` | `ProductFacetVM` nem tem campo `sortOrder` | Falta o campo + a ordenação |
| 4 | Eixos de variante = todo `facet.key` presente em `variants[].facetValues` (genérico, N eixos) | Só um eixo fixo (`size*`) | **Real, confirmado ao vivo** — falta eixo `color` (círculos com `extra.hex`) e qualquer eixo futuro |
| 5 | Combinação sem variante ou `isAvailable:false` → opção riscada/desativada | Não implementado (sem lógica de combinação) | Falta |
| 6 | `translations[locale]` com fallback para o valor base | Não implementado — usa sempre `label`/`name` base | Falta (confirmado ao vivo: `translations` presente em todo `facetValue`) |
| 7 | Breadcrumb a partir de `category` (não da entrada do menu) | A verificar — PDP tem `categoryName`/`categorySlug`, mas não os liga a `/c/<slug>` (os slugs não combinam, o guia avisa disto) | Confirmar que o breadcrumb atual não está a montar um link `/c/<categorySlug>` inválido |

### 3.3 O que precisa de ser construído

| Arquivo | Ação |
|---|---|
| `src/types/view/product-detail.ts` | `ProductFacetVM` passa a `{ key, name, sortOrder, labels: string[] }` (agrupado, não mais um `label` singular); novo `ProductVariantAxisVM` tipo `{ key: string; name: string; display: "size" \| "swatch" \| string; options: { value: string; label: string; hex?: string; available: boolean }[] }` |
| `src/lib/api/product-detail.ts` | Reescrever o adaptador: (a) agrupar `facetValues` por `facet.key` com `Map`, (b) excluir `condition` e `gender`, (c) ordenar por `sortOrder`, (d) extrair eixos genericamente de `variants[].facetValues` (não só `size*`), (e) aplicar `translations[locale]?.label ?? label` em cada valor exibido |
| `src/components/product/ProductPurchasePanel.tsx` | Trocar o seletor de tamanho fixo por um loop sobre os eixos genéricos — tamanho continua botões, mas agora generalizado; cor vira círculos com `hex`; combinação escolhida resolve para uma variante (ou mostra riscado/desativado se não existir) |
| `src/components/product/ProductSpecs.tsx` *(novo, ou seção dentro do painel existente)* | Renderiza a ficha técnica agrupada: `facet.name: valor1, valor2` |
| Locale threading | PDP (`app/products/[slug]/page.tsx` ou equivalente) precisa também ler o cookie `locale` (mesmo padrão já usado em `layout.tsx`/`app/c/[slug]/page.tsx`) e passá-lo para o adaptador aplicar `translations[locale]` |

### 3.4 Risco a verificar antes de implementar

O guia avisa (§4): "os slugs da categoria não são slugs do menu" — **não** montar um link de breadcrumb `/c/<categorySlug>` (isso já foi confirmado como um erro conceptual durante a Fase 7: `categories[].slug` ≠ slug do menu). Preciso verificar o código atual do breadcrumb da PDP antes de mexer, para não introduzir esse bug exato se ele ainda não existir, ou corrigi-lo se já existir.

---

## 4. Gaps menores dentro do que já foi feito (não bloqueiam nada, mas ficam por fechar)

Encontrados ao reler os 9 documentos de origem de novo, lado a lado com o código já escrito:

| # | Gap | Onde | Severidade |
|---|---|---|---|
| 1 | Teclado no mega-menu: `02` §5 pede "→ entra no painel, ← volta à coluna"; só implementei ↑/↓ na coluna | `MegaMenu.tsx` | Baixa — acessibilidade, não bloqueia uso normal |
| 2 | Botão redondo "carrinho +" no canto do card (`03` §5) | `ProductCard.tsx` — confirmado por grep que **não existe nenhum** botão de carrinho no card hoje | Média — visual explícito no guia, afeta também o catálogo antigo (componente partilhado) |
| 3 | QA visual pixel-a-pixel contra as imagens reais do AliExpress (156–160) — só trabalhei a partir da descrição em texto dos `.md`, nunca vi as imagens em si | Todas as peças da Fase 7 | A avaliar — preciso que me mostrem as imagens, ou aceitar a descrição em texto como suficiente |
| 4 | "Mudar categoria no admin reflete sem deploy" — nunca testado ao vivo (preciso de acesso ao `/admin/navigation`) | Critério de saída do `00_VISAO_GERAL.md` | A testar quando houver acesso |
| 5 | `410` "coleção terminada" — código escrito, nunca testado ao vivo (não há coleção sazonal ativa nos dados de exemplo) | `app/c/[slug]/page.tsx` | A testar quando houver dado real |
| 6 | `400` com `nav` mal formado → guia pede "repor os valores padrão no URL"; hoje cai no fallback genérico (filtros `null`, grelha vazia) sem repor nada no URL | `app/c/[slug]/page.tsx` | Baixa — caso raro (só acontece com URL editado à mão) |

---

## 5. Ordem de execução recomendada (quando for dado sinal para avançar)

| Passo | O quê | Depende de |
|---|---|---|
| 1 | Tipos (`types/api/search-v2.ts`) + `lib/api/search-v2.ts` | — |
| 2 | Decisão §2.4 (reaproveitar `CategorySidebar.tsx` via normalização, ou generalizar) | 1 |
| 3 | `app/search/page.tsx` + `SearchResultsBody.tsx` reescritos | 1–2 |
| 4 | Remover `lib/search-index.ts` e o código morto associado, confirmando que nada mais depende deles | 3 |
| 5 | `product-detail.ts`: reescrever adaptador (agrupar facets, extrair eixos genéricos, aplicar translations) | — (independente da pesquisa) |
| 6 | `ProductPurchasePanel.tsx` + nova ficha técnica agrupada | 5 |
| 7 | Locale threading na PDP | 5 |
| 8 | Gaps menores da §4 (ordem livre, nenhum bloqueia outro) | — |
| 9 | QA + confirmação ao vivo de cada endpoint/fluxo, como fiz nas fases anteriores | 1–8 |

## 6. Critério de saída

- [ ] `/search` chama `GET /search` (não mais o índice local-first) e mostra sidebar typed/untyped conforme o caso
- [ ] Mudar o idioma agora também traduz a pesquisa (fecha o item pendente do `04_top_navbar.md` §6)
- [ ] Ficha técnica da PDP agrupada por atributo, sem `condition`/`gender`, na ordem de `sortOrder`
- [ ] Seletor de variante genérico por eixos (tamanho + cor confirmados nos dados reais; qualquer eixo futuro funciona sem mudar código)
- [ ] Combinações indisponíveis aparecem riscadas/desativadas
- [ ] Nomes de atributos traduzidos via `translations[locale]` com fallback
- [ ] `lib/search-index.ts` removido, nada quebrado nas páginas que ainda dependiam dele (confirmar antes de apagar)
