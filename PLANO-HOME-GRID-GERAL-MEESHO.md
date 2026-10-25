# Plano de implementação — seção geral de descoberta de produtos na Home

> Segue `ANALISE-HOME-GRID-GERAL-MEESHO.md`. Lá eu levantei 4 perguntas em aberto; aqui eu as
> respondo com uma decisão (modo decisivo, sem bloquear em mais uma rodada de perguntas) e desenho
> o plano concreto em cima disso. Nada foi implementado ainda — isto é só o plano.

---

## 1. Decisões (as 4 perguntas da análise, respondidas)

| # | Pergunta | Decisão | Por quê |
|---|---|---|---|
| 1 | `/products`+`/catalog/filters` ou `/search`? | **`/products` + `/catalog/filters`** (Opção A) | Reaproveita 100% o padrão já testado da collection page (`catalog-local.ts`, `CollectionBody.tsx`). `/search` fica como fast-follow se "desconto visível no card" virar requisito — troca de fonte de dado depois, sem redesenhar a tela. |
| 2 | Fica na Home ou vira rota própria? | **Na Home**, como uma seção a mais (não uma rota nova) | Era o pedido original: "tornar a home esta sessão direita de procura de produtos". Os menus já cobrem navegação específica por categoria — esta seção é especificamente o atalho geral a partir da Home. |
| 3 | Layout 2 colunas fixo, ou mobile-first com drawer? | **Mobile-first, reaproveitando o padrão que já existe** (`MobileFilterSheet`/`MobileSortSheet`) | A collection page já resolveu exatamente esse problema (`PLANO-MOBILE-FILTRO-SORT-COLLECTION.md`). Sidebar fixa só em desktop (`lg:`), sheet por baixo no mobile — mesmo comportamento, zero desenho novo. |
| 4 | Sem rating é aceitável? | **Sim, omitido na v1** | Não existe sistema de review/rating no catálogo. Fica fora de escopo até existir esse dado de verdade — não vou inventar número. |

**Decisão extra, não perguntada antes mas necessária:** "Category" nesta seção **não é um filtro
multi-select in-place** (diferente do Meesho) — vira links de atalho que levam pra
`/collections/[handle]` (mesmo padrão de navegação que os menus já usam). Motivo: nosso backend
modela categoria como `categoryId` único por request, não uma lista — filtrar por "duas categorias
ao mesmo tempo" não foi validado e provavelmente não é suportado. Em vez de arriscar um filtro que
pode não funcionar, a seção foca no que REALMENTE é geral: Brand, Gender, Color, Size, Condition,
Price — e "Category" vira só um empurrão pra página focada daquela categoria.

---

## 2. Bug real encontrado — precisa ser corrigido ANTES de tudo

`GET /catalog/filters` sem `categoryId` devolve `"category": null` (confirmado ao vivo). O
adaptador atual assume que `category` sempre existe:

```ts
// src/lib/api/catalog.ts — toCatalogFiltersVM
function toCatalogFiltersVM(res: CatalogFiltersResponseApi): CatalogFiltersVM {
  return {
    categoryId: res.category.id,     // 💥 crasha com TypeError se res.category for null
    categoryName: res.category.name, // 💥
    ...
```

E o tipo (`src/types/api/catalog.ts`) declara `category: { id, name, slug }` sem admitir `null`.
**Isso precisa ser corrigido primeiro**, ou a primeira chamada sem `categoryId` derruba a função
inteira (não é só um warning — é um `TypeError` em runtime).

**Correção:**
```ts
// types/api/catalog.ts
category: { id: string; name: string; slug: string } | null;

// lib/api/catalog.ts
categoryId: res.category?.id ?? "",
categoryName: res.category?.name ?? "",
```

---

## 3. Outro ajuste necessário no mesmo nível

`buildCatalogQueryString` (`src/lib/catalog-query.ts`) hoje sempre manda `categoryId` na query,
mesmo vazio:

```ts
qs.set("categoryId", params.categoryId); // manda "categoryId=" se for ""
```

Os testes ao vivo que validei **omitiram o parâmetro por completo** (não mandaram `categoryId=`
vazio) — não sei se o backend trata `categoryId=` (string vazia) igual a omitido, ou se rejeita
como UUID inválido. **Precisa virar condicional:**

```ts
if (params.categoryId) qs.set("categoryId", params.categoryId);
```

E **validar ao vivo** essa mudança especificamente (passo 1 da implementação) antes de construir o
resto em cima — é a fundação de tudo.

---

## 4. O que é 100% reaproveitável sem nenhuma mudança

Confirmado lendo o código: estes já são genéricos, sem acoplamento a `categoryId`/categoria:

| Peça | Arquivo | Por quê já serve |
|---|---|---|
| Estado local (brand/facet/preço/sort/paginação) | `lib/catalog-local.ts` | `LocalFilterState` nem tem campo de categoria |
| Grid de produtos | `components/product/ProductGrid.tsx` | só recebe `ProductCardVM[]` |
| Sort + densidade | `components/collection/CollectionControls.tsx` | já usado fora de contexto de categoria única (`MockCollectionBody.tsx`) |
| Scroll infinito | `components/collection/InfiniteScrollSentinel.tsx` | só opera sobre `page`/`hasMore` |
| Sidebar de filtros (desktop) | `components/collection/FilterSidebar.tsx` | o bloco "Category" já é condicional (`categoryOptions.length > 0 &&`) — passar `categoryOptions={[]}` já esconde o bloco, **sem editar o componente** |
| Sheet de filtro/sort (mobile) | `MobileFilterSheet.tsx`, `MobileSortSheet.tsx`, `FilterGroupsBody.tsx` | mesma lógica do item acima |

Ou seja: **a única peça de UI genuinamente nova é o componente que orquestra tudo isso sem um
`categoryId` fixo** — não um redesenho de filtro/grid/sort do zero.

---

## 5. Decisão de arquitetura: a seção carrega no cliente, não no SSR da Home

A Home hoje busca só dados pequenos e curados em paralelo no SSR (3 abas de New Arrivals, ~4
carrosséis de marca, etc. — nenhuma seção carrega o catálogo inteiro). O catálogo completo tem
287+ produtos e cresce (seller submissions aprovadas entram direto nele). Colocar esse fetch no SSR
da Home pesaria o TTFB de toda visita à Home, só pra uma seção que fica no fim da página.

**Decisão:** a seção busca os dados **no cliente**, depois da Home já estar renderizada — mesma
filosofia do `CollectionsPrefetch.tsx` ("a Home renderiza primeiro... só depois dispara em
background", comentário já existente no arquivo). Mostra um estado de carregamento mínimo
(skeleton/spinner, nada de bloquear a rolagem) enquanto isso.

**Gatilho do fetch:** `IntersectionObserver` na seção (carrega só quando o usuário rola até perto
dela) — mais barato que carregar sempre no mount da Home, e é o mesmo tipo de padrão já usado em
`InfiniteScrollSentinel.tsx`.

---

## 6. Arquivo novo

### `src/components/home/ProductDiscovery.tsx` (client component)

Orquestrador, moldado em cima de `CollectionBody.tsx` mas **sem** o que é específico de categoria
(sem troca de subcategoria, sem breadcrumb, sem título de categoria). Responsabilidades:

1. `IntersectionObserver` no container — ao entrar na viewport, dispara o fetch inicial
   (`getProducts({categoryId: "", brand: [], facets: [], page: 1, limit: HOME_DISCOVERY_LIMIT})` +
   `getCatalogFilters({categoryId: "", ...})` em paralelo), uma vez só.
2. Enquanto não carregou: placeholder leve (altura reservada, sem layout shift quando o conteúdo
   chegar).
3. Depois de carregado: mesmo `filterState` local de `CollectionBody.tsx` (brand/facet/preço/sort
   resolvidos localmente; fetch remoto só quando precisar de facet ou sort newest/relevance —
   `needsRemoteData`, já pronto em `catalog-local.ts`).
4. Render: `CollectionControls` (sort+densidade) + `FilterSidebar` (desktop,
   `categoryOptions={[]}`, `activeCategoryId=""`, `onSelectSubcategory={() => {}}`) +
   `MobileFilterSheet`/`MobileSortSheet` (mobile) + `ProductGrid` + `InfiniteScrollSentinel`.
5. **Sem navegação/breadcrumb/categoryId** — é só grid + filtro + ordenação.

```ts
const HOME_DISCOVERY_LIMIT = 500; // mesmo teto que lib/search-index.ts já usa pro catálogo inteiro
```

## 7. Arquivo alterado

### `src/app/page.tsx`

Insere `<ProductDiscovery />` entre o loop de `BrandSection` e `<AboutSection>` — depois de todo o
conteúdo editorial/curado, igual ao Meesho (a seção geral vem depois dos banners/carrosséis
temáticos, não antes).

---

## 8. Fora de escopo da v1 (decisão explícita, não esquecimento)

- **Rating/reviews** — não existe o dado.
- **Fabric/Occasion/Combo/Material/etc.** — não existem como facet no nosso catálogo hoje. Se
  algum dia existirem (como "Condition" passou a existir), a sidebar já reaproveitada mostra
  automaticamente — não precisa de código novo aqui.
- **Preço riscado + "% off" no card** — o card enxuto do `/products` não traz esse dado
  (`compareAtPrice`). Fica pro fast-follow com `/search`, ou um pedido ao backend pra adicionar
  esse campo ao card enxuto (o `/also-viewed` já prova que o backend sabe devolver essa forma
  compacta).
- **"Category" como filtro multi-select in-place** — vira link de atalho pra `/collections/[handle]`
  (ver decisão extra na seção 1).
- **Badges tipo "Mall"/"Trusted"** — conceito de marketplace multi-vendedor, não existe aqui.

---

## 9. Riscos / o que validar durante a implementação

1. **`categoryId=` vazio vs omitido** (seção 3) — testar os dois ao vivo antes de generalizar a
   mudança no `buildCatalogQueryString`, pra não quebrar os outros callers (collection page,
   `CollectionsPrefetch`) que sempre mandam um `categoryId` real.
2. **`priceMax` distorcido** (`"560633232"`, visto na análise) — o slider de preço desta seção vai
   nascer inutilizável se não tratar isso. Proposta: **clamp defensivo** no slider (ex.: ignorar
   outliers absurdos ao calcular o teto exibido), independente de o dado na origem ser corrigido ou
   não — é proteção de UI, não conserto do dado.
3. **Tamanho do payload crescendo** — `HOME_DISCOVERY_LIMIT = 500` cobre hoje (287 produtos), mas
   se o catálogo passar disso (seller submissions aprovadas), precisa virar paginação real no
   servidor em vez de "um request pega tudo" — mesmo ponto de atenção que já existe documentado em
   `collections/[handle]/page.tsx` pro `FULL_CATEGORY_LIMIT`.
4. **Nome/copy da seção** — "Products For You" é o texto do Meesho; não decidi um texto final em
   português/inglês pro nosso site, fica pra hora de escrever o componente.

---

## 10. Ordem de implementação sugerida

1. Corrigir `category: null` (seção 2) + `categoryId` condicional na query string (seção 3) —
   validar ao vivo os dois antes de seguir.
2. Criar `ProductDiscovery.tsx` reaproveitando os componentes da seção 4, sem nenhuma mudança
   neles.
3. Inserir na Home (seção 7).
4. Testar ao vivo: fetch dispara só ao rolar até a seção, filtro/sort/scroll infinito funcionando,
   sidebar mobile (sheet) igual à collection page, slider de preço não quebrado pelo outlier.
