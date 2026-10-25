# Análise — seção "Products For You" (grid geral de produtos) na Home, inspirada no Meesho

> Pedido: trazer pra Home uma seção de **descoberta geral de produtos** (busca + filtros + grid),
> separada da navegação específica por categoria que os menus já cobrem. Referência: a seção
> "Products For You" do [meesho.com](https://www.meesho.com/) (print anexado pelo usuário).
>
> **Status:** só análise — nada foi implementado ainda.

---

## 0. Limitação da análise

Tentei acessar `meesho.com` ao vivo (`WebFetch`) e recebi **403 Forbidden** — o site tem proteção
anti-bot e não dá pra inspecionar a página renderizada de fora. Uma busca na web também não achou
nenhuma cobertura técnica específica do Meesho. Por isso, a seção 1 abaixo é baseada em **dois
prints que o usuário mandou** (um recorte da seção "Products For You" + um print da Home inteira,
este último em resolução alta o suficiente pra ler a sidebar de filtros por completo), não numa
inspeção ao vivo do site. Tudo da seção 2 em diante **foi validado ao vivo** contra o nosso próprio
backend local.

---

## 1. O que o print mostra (Meesho)

Layout de duas colunas: sidebar de filtros à esquerda, grid de produtos à direita.

**Topo:**
- Título "Products For You".
- "Sort by: Relevance" (dropdown).

**Sidebar — "Filters" (1000+ Products):**
- **Category** — campo de busca + lista de checkboxes (Women T-shirts, Bangles & Bracelets,
  Bedsheets, Blouses...) com "Show More" pra expandir a lista longa.
- **Gender** — pills clicáveis (Boys, Girls, Men, Women), não checkbox.
- Depois disso, uma lista **longa** de accordions colapsados, confirmada em resolução alta:
  Color, Fabric, Size, Price, Rating, Occassion, Combo, Discount, Meesho Gold, Meesho Mall,
  Fit/Shape, Country Of Origin, Material, Bottom Length, Print Or Pattern Type, Ornamentation,
  Bottom Pattern Type, Surface Styling, Back Type, Loom Type, Compatible Models, Waist Rise,
  Bottom Type, Dial Design, Type.
- **Essa lista é claramente a união de atributos de TODAS as categorias do catálogo** (perfume,
  roupa íntima, joias, eletrônicos, puericultura, skincare... todos aparecendo juntos na mesma
  grid) — não é uma lista fixa pensada pra essa tela. "Meesho Gold"/"Meesho Mall" são programas de
  assinatura/selo do marketplace, não atributos de produto.

**Card de produto:**
- Imagem, às vezes com selo promocional sobreposto (ex. "YEAR END SALE").
- Badge de origem/confiança (ex. "Mall", "Trusted") no canto.
- Nome curto do produto.
- Preço atual + preço original riscado + "% off" (ex. "₹193 ₹748 74% off") — quando não há
  desconto, mostra só o preço atual (confirmado: "New Collections Of Fac... ₹142", sem riscado).
- **Nota/avaliação** + contagem de reviews (pílula verde, ex. "4.3★ 260264 Reviews") — em alguns
  cards aparece uma pílula **azul** com "4.2★ Supplier" no lugar, sem contagem de reviews (nota do
  fornecedor, não do produto, quando o produto ainda não tem reviews próprios).

**Comportamento aparente (pelo layout, não confirmado ao vivo):** grid contínuo, parece paginação
infinita ao rolar (padrão comum nesse tipo de página, não é exclusividade do Meesho).

---

## 2. O que o nosso backend já faz — validado ao vivo (2026-10-16, backend local)

### 2.1 Grid geral sem categoria — já funciona, sem mudança nenhuma

```
GET /products?page=1&limit=1
→ { "data": [...], "meta": { "total": 287, "page": 1, "limit": 1, "totalPages": 287 } }
```

`categoryId` é **opcional** — omitido, devolve o catálogo inteiro (287 produtos hoje). Filtro por
facet e por marca também funcionam sem `categoryId`:

```
GET /products?facets=color:black          → 33 produtos (de qualquer categoria)
GET /products?brand=nike                  → 7 produtos
```

### 2.2 Sidebar de filtros sem categoria — já funciona, sem mudança nenhuma

```
GET /catalog/filters   (sem categoryId)
→ {
    "category": null,
    "categories": [ { "id", "name", "slug", "code", "count" }, ... ],   // todas as 7 categorias-topo
    "brands": [ ... 50 marcas com count ... ],
    "facets": [
      { "key": "gender", "name": "Gender", "inputType": "checkbox", "values": [...] },
      { "key": "color", "name": "Color", "inputType": "swatch", "values": [...] },
      { "key": "size_men" | "size_women" | "size_kids" | "size_apparel", ... },
      { "key": "condition", "name": "Condition", "inputType": "chip", "values": [...] }
    ],
    "priceMin": "20", "priceMax": "560633232"
  }
```

Ou seja: **dá pra montar a sidebar de filtros (Category, Gender, Color, Size, Condition, Price)
igual à do Meesho hoje, sem pedir nada novo ao backend.**

### 2.3 Existe um `/search` dedicado — mais rico que `/products` + `/catalog/filters`

Documentado em `GUIDE-INTEGRACAO/GUIA-INTEGRACAO-FRONTEND.md §3`, não usado em nenhuma tela hoje
(a Home usa `getCategories`/`getProducts` por categoria; `/search` de texto livre está implementado
no frontend mas só pra autocomplete do header de busca, ver `lib/search-index.ts`).

```
GET /search?q=&page=1&limit=12&sort=discount&hasDiscount=true&brand=...&facets=...&categoryId=...&minPrice=...&maxPrice=...
```

- **`q` é opcional** — confirmado ao vivo: omitido ou vazio, devolve o catálogo inteiro (mesmo
  comportamento do `/products`).
- **`sort`** aceita `relevance | newest | price_asc | price_desc | discount` — tem ordenação por
  desconto, que o `/products` normal não tem.
- **`hasDiscount=true`** — filtro direto de "só itens com desconto". Testado ao vivo: devolveu
  exatamente o único produto do catálogo que tem `compareAtPrice` real.
- **Resposta já vem com `sidebar` pronto** (`categories`, `brands`, `facets`, `priceRange`,
  `inStock.count`, `discount.count`) — não precisa de uma segunda chamada a `/catalog/filters` pra
  montar a sidebar nessa tela.

**Isso bate com o filtro "Discount" do Meesho que o `/products` sozinho não cobre.**

---

## 3. Comparação campo a campo

| Filtro/elemento do Meesho | Temos hoje? | Fonte |
|---|---|---|
| Category (busca + checkbox) | ✅ | `categories[]` (ambos endpoints) |
| Gender | ✅ | facet `gender` |
| Color | ✅ | facet `color` (já com `inputType: swatch`) |
| Size | ✅ | facets `size_*` |
| Price (slider) | ✅ | `priceMin`/`priceMax` ou `priceRange` — já implementado na collection page, ver `FilterSidebar.tsx` |
| Discount | ✅ | só via `/search` (`hasDiscount`, `sort=discount`, `sidebar.discount.count`) |
| Sort by Relevance/etc. | ✅ | `sort=relevance\|newest\|price_asc\|price_desc\|discount` |
| Condition (New/Used) | ✅ (extra que o Meesho nem mostra nesse print) | facet `condition` |
| **Fabric** | ❌ | não existe como facet em nenhum dos dois endpoints testados |
| **Occasion** | ❌ | não existe como facet |
| **Combo** | ❌ | não existe como facet |
| **Rating** (nota + nº de reviews) | ❌ | catálogo não tem sistema de avaliação/review em lugar nenhum — confirmado ao longo de toda a integração até agora |
| Preço riscado + "% off" no card | ⚠️ parcial | `/products` (card enxuto da grid) **não traz** `compareAtPrice`/desconto — só id/name/slug/image/brand/priceFrom/featured. `/search` traz (dentro de `variants[]`, precisa calcular no frontend) e o `/products/:id/also-viewed` também já tem isso pronto (`compareAtPrice`, `discountPercent`) |
| Badge "Mall"/"Trusted" | ❌ | não existe conceito de "vendedor confiável" nesse catálogo — é loja própria, não marketplace multi-seller como o Meesho |

---

## 4. Duas formas de construir a seção — trade-off

| | **Opção A — reaproveitar `/products` + `/catalog/filters`** | **Opção B — usar `/search`** |
|---|---|---|
| Endpoint(s) | 2 chamadas (grid + sidebar), igual à collection page hoje | 1 chamada só (já vem com `sidebar`) |
| Peso do card | Leve (`ProductListItemApi` — 7 campos) | Pesado (produto completo + `variants[]`) |
| Suporta "Discount" (filtro/sort/badge) | ❌ | ✅ |
| Já existe lógica pronta pra reaproveitar | ✅ — é literalmente o mesmo padrão de `CollectionBody.tsx`/`FilterSidebar.tsx`, só sem `categoryId` fixo | Parcial — `lib/search-index.ts` já busca com `/products` (lean), não com `/search` |
| Risco | Nenhum campo de desconto no card, igual ao resto do site hoje | Payload mais pesado pra uma grid com paginação infinita; adaptar o parsing do produto completo pra um card leve |

**Recomendação:** Opção A pra manter a página rápida (reaproveita o padrão já testado da collection
page), com uma ressalva: se "mostrar desconto no card" for importante pro visual (como no Meesho),
vale perguntar ao backend se dá pra adicionar `compareAtPrice`/`discountPercent` ao card enxuto do
`/products` (o endpoint `/also-viewed` já prova que o dado existe e que o backend já sabe devolver
essa forma compacta) — em vez de pagar o preço de trocar pro `/search`, mais pesado, só por causa
desse campo.

---

## 4.1 Implicação da lista longa de filtros: nosso componente já serve

O jeito como o Meesho monta essa sidebar — uma lista grande e genérica de todo atributo que existe
em QUALQUER categoria do catálogo, sem hardcode — é **exatamente** o que `FilterSidebar.tsx`
(collection page) já faz hoje: `filters.facets.map(...)`, nunca assume quais chaves existem (ver
comentário no próprio arquivo, confirmado várias vezes ao longo da integração — "nunca hardcode
facet key names"). Isso significa que, pra essa seção na Home, **o mesmo componente de sidebar dá
pra ser reaproveitado quase como está**, só trocando a fonte dos dados pra `/catalog/filters` sem
`categoryId` (ou `sidebar` do `/search`, se for a Opção B). A lista vai sair mais curta que a do
Meesho só porque o nosso catálogo tem menos atributos cadastrados (Gender, Color, Size, Condition)
— não por limitação do componente.

## 5. Pontos de atenção

- **`priceMax: "560633232"`** no filtro global — um produto com preço absurdamente alto está
  distorcendo o range do slider de preço (um slider "$20 a $560 milhões" é inutilizável). É dado,
  não bug de frontend — precisa ser corrigido na origem (produto com preço errado, provavelmente de
  uma submissão de vendedor) antes de montar o slider de preço pra essa seção.
- **Sem rating/reviews**: pra parecer com o Meesho de verdade precisaria de um sistema de
  avaliação inteiro (não existe hoje). Pra essa seção, a sugestão é **não exibir rating** — usar o
  que já temos (`featured: boolean`) como selo de destaque, em vez de inventar número.
- **Sem "Fabric"/"Occasion"/"Combo"**: ou ficam de fora, ou é um pedido separado pro backend (como
  "Condition" foi, há pouco).
- **"Mall"/"Trusted"** é um conceito de marketplace multi-vendedor — não se aplica à Banzylo (loja
  única), não tem pra onde mapear.
- Infinite scroll: já temos o padrão pronto e testado nesta sessão (`InfiniteScrollSentinel.tsx`,
  usado na collection page) — reaproveitável direto aqui, inclusive com o mesmo spinner minimalista.

---

## 6. O que eu preciso de decisão antes de implementar

1. **Opção A ou B** da seção 4 (ou A agora + pedir o campo de desconto ao backend depois)?
2. A seção fica **na Home** (abaixo do que já existe) ou vira uma rota própria tipo `/products`
   (mais parecido com o Meesho, que é uma página de resultado, não um bloco dentro da home)?
3. Mantém o layout de 2 colunas (sidebar fixa + grid), como no print, ou segue o padrão mobile-first
   que o resto do site já usa (filtros num drawer/accordion)?
4. Confirma que **sem rating** está ok, ou isso é bloqueante pro visual que vocês querem?
