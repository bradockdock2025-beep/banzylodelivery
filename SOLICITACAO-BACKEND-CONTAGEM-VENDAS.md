# Solicitação ao backend — contagem de vendas por produto

**Data:** 2026-10-20
**Pedido por:** frontend, a pedido do utilizador — referência visual: AliExpress mostra "24 sold" / "600+ sold" no card do produto, na listagem.

---

## 1. Contexto

O utilizador pediu para o card de produto (grid da Home, categoria, coleções) mostrar nome, preço **e** uma contagem de vendas ("sold"), igual à referência do AliExpress.

Nome e preço já estão implementados. A contagem de vendas **não pode ser implementada no frontend agora**, porque não existe nenhum campo equivalente em nenhum endpoint do catálogo — confirmado ao vivo nesta sessão, em várias ocasiões, nos seguintes endpoints:

- `GET /products` (grelha — `ProductListItemApi`)
- `GET /products?nav=:slug` (grelha do catálogo v2)
- `GET /search` (resultados de pesquisa)
- `GET /products/slug/:slug` (página de produto)
- `GET /products/:id/also-viewed`

Nenhum devolve algo como `soldCount`, `unitsSold`, `ordersCount` ou semelhante.

**Por que não inventar o número:** mostrar uma contagem de vendas falsa a clientes reais seria prova social fabricada — um padrão reconhecido como enganoso em e-commerce, e contrário à regra que o frontend já segue em todo o projeto ("todos os dados de produto vêm sempre da API, nunca mock" — ver `PLANO-PESQUISA-E-PRODUTO-V2.md`, `HomeProductsGrid.tsx`, e as exclusões já documentadas de elementos promocionais do AliExpress que a loja não tem em `PLANO-NAVEGACAO-ALIEXPRESS.md` §3 e `03_pagina_categoria.md` §5).

## 2. O que precisamos

Um campo numérico real, representando as unidades vendidas desse produto, nos endpoints de listagem usados pelos cards:

| Endpoint | Onde o campo apareceria |
|---|---|
| `GET /products` | Em cada item de `data[]`, junto a `priceFrom` |
| `GET /products?nav=:slug` (catálogo v2) | Mesmo formato |
| `GET /search` | Em cada item de `data[]` |
| `GET /products/slug/:slug` (opcional, mas útil) | Na raiz da resposta, para mostrar na página de produto também |

**Forma sugerida:**

```jsonc
{
  "id": "…",
  "name": "…",
  "priceFrom": 9.99,
  "soldCount": 24   // novo — total de unidades vendidas (soma de todas as variantes), inteiro ≥ 0
}
```

- Se o produto nunca vendeu nada, `0` é aceitável — o frontend decide se esconde o selo quando `0` (provavelmente sim, para não comunicar o oposto do que se pretende).
- Período: não há preferência forte — total histórico é o mais simples de calcular e é o que a maioria dos e-commerces mostra. Se for mais fácil calcular "últimos 30 dias" ou outro recorte, também serve, desde que seja um número real.

## 3. Onde entraria no frontend (já preparado, só falta o dado)

- `src/types/view/product-card.ts` — `ProductCardVM` ganha um `soldCount?: number`.
- `src/lib/api/catalog.ts`, `src/lib/api/search.ts`, `src/lib/api/product-detail.ts` — os adaptadores passam a mapear o novo campo quando presente.
- `src/components/product/ProductCard.tsx` — mostra "`{soldCount} sold`" abaixo do preço, só quando `soldCount` existir e for `> 0` (nunca um valor inventado nem um "0 sold").

## 4. Prioridade

Não bloqueia nada em curso — é um pedido de melhoria visual. Pode ser atendido quando for conveniente para a equipa do backend.
