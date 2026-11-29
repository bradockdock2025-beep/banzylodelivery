# Banzylo Delivery — Especificação detalhada da Home (análise do template)

> Complementa [ANALISE-UI-UX-BANZYLO-DELIVERY.md](ANALISE-UI-UX-BANZYLO-DELIVERY.md). Este documento é a **referência de construção** da Home: anatomia de cada secção, medidas, textos e decisões de fidelidade.
>
> **Escala usada:** o template tem 1024 px de largura (recortes a 2x = 2048 px). Todas as medidas abaixo foram **convertidas para um ecrã desktop de 1440 px** (fator 0,703 sobre os valores 2x do `_mapa-recortes.csv`) e arredondadas a valores de design (múltiplos de 4).

---

## 0. Leitura geral da página

```
┌──────────────────────────────────────────────────────────────┐
│ 01 TOPO (preto, 48px)                                          │
├──────────────────────────────────────────────────────────────┤
│ 02 CABEÇALHO — cartão branco flutuante sobre o hero           │
│ 03 HERO  ▌texto (preto)        ▐ foto Luanda + estafeta + van │
│          ▌CTAs + 3 benefícios  ▐ faixa diagonal amarela       │
│ 04 SERVIÇOS — painel branco a SOBREPOR o fundo do hero         │
│ 05 SOLICITE/ACOMPANHE/RECEBA ▌texto ▐ cliente+balão ▐ estafeta │
│ 06 8 PASSOS (cartões brancos sobre preto)                      │
│ 07 FLUXO 5 ETAPAS (fotos com cortes diagonais)                 │
│ 08 PARA QUEM (faixa amarela: logo | público | CTA | monumento) │
│ 09 RODAPÉ (preto, 1 linha)                                     │
└──────────────────────────────────────────────────────────────┘
```

**Estrutura de cor:** a página alterna **preto, painel branco, preto, branco, foto, amarelo, preto**. O preto domina a metade superior e o amarelo domina o fecho. Os painéis brancos "flutuam" sempre **por cima** da fronteira entre secções. É esta sobreposição que dá profundidade e deve ser mantida.

**Grelha:** o template vai de ponta a ponta com margens de ~40 px (1440). Para o site recomendo um **container de 1280 px** com fundos a toda a largura (full-bleed). O texto fica alinhado ao container e as fotos podem sangrar até à borda direita.

---

## 01 — Barra de topo

| Item | Detalhe |
|---|---|
| Altura | ~48 px |
| Fundo | Preto `#030202` |
| Esquerda | 📍 Luanda, Angola · 📞 +244 923 000 000 · ✉ apoio@banzylo.ao, separados por **traço vertical** cinzento |
| Direita | 📦 "Acompanhe a sua encomenda" |
| Ícones | Amarelos, ~18 px |
| Texto | Branco, ~14 px, peso 500 |

**Construção:** lucide `MapPin`, `Phone`, `Mail`, `PackageSearch`. Telefone e email são links `tel:`/`mailto:`. O link de rastreio leva a `/rastrear`.

---

## 02 — Cabeçalho

| Item | Medida (1440) | Detalhe |
|---|---|---|
| Contentor | ~100 px de altura, cantos inferiores arredondados (~24 px) | Fundo **branco translúcido** sobre a foto do hero (vê-se o céu por trás, à direita). Na prática: `bg-white/95 backdrop-blur` |
| Logo | ~288 × 86 | Saco amarelo com "B" + "BANZYLO DELIVERY" + slogan itálico *"Mais perto de si, sempre!"* |
| Item ativo "Início" | pílula 72 × 52, amarelo, raio ~12 px | Texto preto 600 |
| Menu | Sobre Nós · Serviços ▾ · Para Empresas · Perguntas Frequentes · Contactos | Texto `#0B0F14`, ~16 px, 500, espaçamento ~24 px |
| "Entrar" | 106 × 52, branco com sombra leve, ícone utilizador | Botão secundário |
| "Solicitar Entrega →" | 180 × 52, amarelo, raio ~12 px | CTA primário |

**Nota:** os botões do cabeçalho são **retângulos arredondados (raio ~12 px)**, não pílulas. Os botões do hero e das secções são **pílulas completas**. Há assim dois tipos de botão: *nav/header* e *CTA de conteúdo*.

**Comportamento proposto:**
- Fixo no topo (sticky). No scroll fica com fundo branco sólido e sombra, e a altura desce para ~72 px.
- "Serviços ▾" abre um dropdown com os 4 serviços (ícone, título e descrição curta).
- Abaixo de 1024 px: logo, CTA compacto e hambúrguer. O drawer leva o menu, "Entrar", o CTA e os contactos.

---

## 03 — Hero

### Anatomia

| Elemento | Posição/medida (1440) | Estilo |
|---|---|---|
| Fundo | ~620 px de altura, do topo até ao painel de serviços | Preto sólido em ~0–40% da largura, depois **gradiente horizontal** a revelar a foto da Marginal de Luanda (céu, prédios, baía, palmeiras) |
| Título linha 1 "BANZYLO" | x 69, y 186, 418 × 65 | Branco, **sans geométrica black itálica** (~90 px) |
| Título linha 2 "DELIVERY" | x 58, y 259, 552 × 81 | **Amarelo**, mesmo estilo, **maior** que a linha 1 (~112 px). Fica ligeiramente recuado à esquerda por causa do itálico |
| Subtítulo | y 352, ~34 px de altura | "Recolhemos. Transportamos. Entregamos." Branco, bold (~28 px), sem itálico |
| Descrição | y 399, 2 linhas | "A sua solução de entrega rápida e segura, / para particulares, comerciantes e empresas." Branco ~20 px, 400 |
| CTA 1 | 304 × 64, x 54 | Amarelo, pílula, ícone 📦 caixa (preto) à esquerda, texto "Solicitar uma Entrega" + **→** |
| CTA 2 | 248 × 64, x 376 | Fundo preto, **contorno branco 2 px**, pílula, ícone ▶ branco, "Ver Apresentação" |
| Benefícios | 3 colunas, y ~550, separadas por **linhas verticais brancas finas** | Ícone amarelo grande (⚡ raio, 🛡 escudo com check, 🎧 auscultadores) por cima, título bold branco e sublinha 400 |
| Foto | estafeta (462 × 545, x 780, y 123) **por cima** da carrinha (736 × 321, x 695, y 330) | O boné do estafeta **ultrapassa o cabeçalho** (sobreposição) e a caixa desce até ao painel de serviços |
| Faixa diagonal | do topo direito (~x 1380) até ~x 1100, y 300, por trás do estafeta | Amarelo `#FCBC15` semi-opaco, ~30 px de largura, ~-55° |

### Textos dos benefícios
| Ícone | Título | Sublinha |
|---|---|---|
| ⚡ | Entrega Rápida | em toda a Angola *(template: "em todo Angola", ver §Revisão de texto)* |
| 🛡 | Seguro e Fiável | para as suas encomendas |
| 🎧 | Suporte Dedicado | sempre consigo |

### Decisões de construção
- **Título em HTML** (`<h1>`) com Montserrat 900 italic, `letter-spacing: -0.02em`, `line-height: 0.9`. Tamanho `clamp(48px, 7vw, 112px)` para "DELIVERY" e ~80% disso para "BANZYLO".
- **Fundo:** camada 1 é preto. Camada 2 é a foto do skyline, apenas na metade direita, com `mask-image: linear-gradient(to right, transparent, #000 35%)`. Camada 3 é o recorte `99_estafeta-com-carrinha.webp`, que tapa a zona da foto com artefactos. Camada 4 é a faixa diagonal em CSS.
- **Campo de rastreio** (melhoria UX, ver relatório §7): por baixo dos CTAs ou dentro de um cartão discreto: `[ Código de rastreio … ] [Rastrear]`. Opcional, e tem de ser aprovado (ver §Decisões).
- **Mobile:** a ordem passa a ser texto, CTAs a 100% de largura, foto `03_estafeta-com-caixa` com a faixa diagonal, e depois os benefícios em 3 colunas compactas (ícone + título só).

---

## 04 — Os Nossos Serviços

| Elemento | Medida (1440) | Estilo |
|---|---|---|
| Painel | 1380 × 196, x 32, y 669 | Branco, raio ~24 px, sombra forte. **Sobrepõe** a base do hero (~50 px para cima) |
| Forma decorativa | **onda/curva amarela** que sai por trás do canto inferior esquerdo do painel e segue para a secção 05 | SVG ou `border-radius` assimétrico |
| Bloco título (esq.) | ~260 px de largura | "Os Nossos / Serviços" (preto, ~44 px, 800, 2 linhas). Pequeno **traço amarelo** debaixo de "Serviços". Descrição: "Uma solução completa de logística, para todas as suas necessidades." (~20 px). **Segundo traço amarelo** debaixo da descrição |
| 4 cartões | ~266 × 180 cada | Branco sobre branco, borda `#E6E8EC` 1 px, raio ~16 px, sombra suave. Ícone ~64 px no topo, título bold ~20 px, descrição centrada ~16 px |

| Ícone | Título | Descrição |
|---|---|---|
| 📦 Caixa | Recolha de Produtos | Levamos o que precisa, onde estiver. |
| 🛵 Mota | Entrega Rápida | Com agilidade e eficiência. |
| 🏪 Loja | Entrega Comercial | Parceria ideal para o seu negócio. |
| 📍 Pin | Entregas Personalizadas | Para si, com total flexibilidade. |

**Estilo dos ícones:** amarelo cheio com **contorno preto grosso** e brilho. Para ficar nítido proponho recriar este estilo em SVG: círculo `brand-soft` com o ícone lucide (`Package`, `Bike`, `Store`, `MapPin`) a preto 2 px e um preenchimento amarelo. Alternativa: usar os PNG `04_icone-*` apenas a ≤ 48 px.

**Interação:** hover levanta o cartão (`-translate-y-1`, sombra maior, borda amarela) e mostra "Saber mais →".
**Mobile:** o título fica por cima e os cartões passam a uma grelha 2×2.

---

## 05 — Solicite. Acompanhe. Receba.

| Elemento | Medida (1440) | Estilo |
|---|---|---|
| Fundo | ~420 px | Preto à esquerda, depois foto de Luanda à direita (mesmo tratamento do hero) |
| Logo | 340 × 99, x 30, y 900 | Variante **para fundo escuro** ("BANZYLO" branco, "DELIVERY" amarelo) |
| Frase | "Solicite. Acompanhe. Receba." | Branco bold ~28 px |
| Destaque | "Uma solução completa / **e integrada, ao seu alcance!**" | 1.ª linha branca, 2.ª **amarela**, ~26 px, 700 |
| Apoio | "Para particulares, comerciantes e empresas." | Branco ~16 px |
| CTA | 348 × 63 | Amarelo, pílula, **sem ícone**: "Como Solicitar o Serviço?" |
| Cliente com telemóvel | 416 × 381, x 401 | Recorte, a olhar para o telemóvel (o telemóvel aponta para o balão) |
| Balão | 317 × 174, x 731 | Amarelo, ligeiramente **rodado (~-6°)**, cauda a apontar para o telemóvel. Texto preto 800: "Faça o seu pedido de forma simples e rápida!" |
| Estafeta 2 + carrinha | 315 × 371 e 532 × 236 | Recortes à direita |

**Construção:** o balão é feito em HTML/CSS (`rotate-[-6deg]`, cauda com pseudo-elemento) e não com a imagem. O CTA leva à âncora `#como-funciona`.
**Mobile:** texto e CTA primeiro, depois a cliente com o balão por cima. O estafeta 2 fica escondido.

---

## 06 — 8 passos

| Elemento | Detalhe |
|---|---|
| Título | "Siga estes passos simples e solicite a sua entrega em poucos minutos:" — branco, bold ~24 px, centrado, sobre fundo preto |
| Cartões | 8 cartões brancos ~160–186 × 252 (1440), raio ~16 px, com pequena seta amarela `›` entre eles |
| Número | Círculo amarelo ~36 px **meio fora** do topo do cartão, número preto 800 |
| Conteúdo | Título bold, descrição curta e **mini-ilustração de UI** na base |

| # | Título | Descrição | Mini-UI |
|---|---|---|---|
| 1 | Aceda ao Site ou App | Entre na plataforma e crie a sua conta. | Portátil + telemóvel com logo |
| 2 | Faça o seu Pedido | Escolha o serviço e confirme. | Botão "Pedir Agora" + cursor |
| 3 | Escolha o Serviço | Selecione o tipo de serviço que precisa. | Lista: 🛵 Entrega Rápida · 🏢 Entrega Empresarial |
| 4 | Informe os Detalhes | Dê informações completas sobre a sua encomenda. | Campos: Nome Completo, Endereço, Telefone + "Confirmar" |
| 5 | Confirme o Pedido | Reveja as informações e confirme a solicitação. | "Resumo do Pedido": Serviço, Origem: Luanda Centro, Destino: Malanje, Total estimado: 1.500 Kz + "Confirmar Pedido" |
| 6 | Acompanhe em Tempo Real | Veja o estado da entrega em tempo real. | Mapa com rota + "📍 A caminho — Entrega em breve!" |
| 7 | Receba a Sua Encomenda | Com segurança e pontualidade. | Foto estafeta a entregar |
| 8 | Avalie o Serviço | Partilhe a sua experiência e ajude-nos a melhorar. | ✅ + ★★★★★ + "Enviar Avaliação" |

**Análise:** é a secção mais rica mas também a **mais densa**. No template o texto fica a ~9–10 px reais, ilegível. Também repete o conteúdo da secção 07.

**Proposta (a aprovar):** fazer um **stepper interativo "Como pedir"**. À esquerda ficam os 8 passos numa lista vertical (número, título e descrição). À direita fica um **mockup de telemóvel em HTML** que mostra a mini-UI do passo ativo: o botão, os campos, o resumo, o mapa, as estrelas. Avança sozinho a cada ~4 s e também por clique. Assim aproveitam-se todas as mini-UIs do template, de forma legível. Em mobile passa a carrossel horizontal de cartões, como no template, com scroll-snap.

---

## 07 — Fluxo em 5 etapas (fotos)

| Elemento | Detalhe |
|---|---|
| Faixa | ~287 px (1440) de altura, 5 fotos lado a lado |
| Cortes | Cada foto tem as **arestas laterais inclinadas** (paralelogramo, ~8°) e há uma ligeira sobreposição entre fotos |
| Etiqueta | Topo-esquerda de cada foto: retângulo **preto translúcido** com raio ~12 px, **círculo amarelo** com número preto e título branco bold (~18 px) |
| Base | Fina linha amarela por baixo da faixa |

| # | Etiqueta | Foto |
|---|---|---|
| 1 | Faça o seu pedido no nosso website ou WhatsApp | Cliente com telemóvel + ecrã da app |
| 2 | Confirmamos o seu pedido | Operadora com auricular |
| 3 | Realizamos a recolha | Estafeta de costas a recolher caixa |
| 4 | Fazemos a entrega com segurança | Estafeta entrega caixa a cliente |
| 5 | Cliente satisfeito! | Cliente com caixa e polegar para cima |

**Construção:** `clip-path: polygon()` em CSS sobre as fotos `07_foto-etapa-*.webp`. As etiquetas são HTML.
- **Hover:** a foto faz um zoom leve e a etiqueta sobe.
- **Mobile:** carrossel com cortes retos, ou uma timeline vertical com foto à esquerda e texto à direita.

⚠️ Na etapa 1 o ecrã do telemóvel tem texto falso ("BANZYTO"). Não se deve ampliar a foto. Uma alternativa é sobrepor um **mini-mockup HTML** por cima do ecrã.

---

## 08 — Para quem é o serviço + CTA

Faixa **amarela** a toda a largura (~216 px) com 4 blocos:

| Bloco | Medida (1440) | Detalhe |
|---|---|---|
| A. Painel preto | 347 × 161, colado à esquerda (sangra até à borda) | Raio só à direita. Logo grande para fundo escuro e slogan "Mais perto de si, sempre!" |
| B. Painel branco | 520 × 171 | Título "Para Quem é o Serviço?" (bold ~22 px). 3 colunas separadas por **linhas verticais escuras** |
| C. CTA | sobre o amarelo, com **forma de lâmina** (aresta direita diagonal/curva) | "BANZYLO DELIVERY" (preto 800 ~24 px) / "Sempre ao seu lado, em toda a Angola!" (~20 px) / botão **preto** pílula 198 × 44 "Solicitar Entrega →" (texto branco) |
| D. Foto | à direita, a sangrar | **Monumento de Luanda** (Memorial Agostinho Neto) com palmeiras. Recorte com aresta esquerda diagonal |

| Ícone | Público | Descrição |
|---|---|---|
| 📦 | Particulares | As suas encomendas no seu dia a dia! |
| 📦✂ | Comerciantes | Entregas aos seus clientes. |
| 🏪 | Empresas | Soluções logísticas para o seu negócio. |

**Construção:** fundo `bg-brand`. Os blocos A e B são cartões. O contorno do bloco C faz-se com `clip-path`. A foto D usa o `08-monumento-luanda.webp` com a máscara diagonal.

**Mobile:** os blocos ficam empilhados (A, B em 3 colunas compactas, C, D como faixa de fundo atrás do CTA).

**Proposta UX:** separar em **duas secções**. Primeiro "Para quem" com cartões maiores e 3 benefícios por público. Depois um **CTA final** com o monumento e a faixa amarela. No template estão espremidas numa só faixa de ~216 px.

---

## 09 — Rodapé

| Item | Detalhe |
|---|---|
| Altura | ~120 px, preto, com **linha amarela fina no topo** |
| Esquerda | Logo (para fundo escuro), divisor vertical branco e a frase "Conectando pessoas e negócios, com entregas que fazem a diferença." |
| Direita | 3 selos separados por **divisores verticais amarelos**: 🛡 Site Seguro · 🎧 Atendimento de Qualidade · 📍 Entrega em Toda a Angola |

**Proposta (relatório §7):** manter esta linha como **faixa de confiança** e acrescentar por cima um rodapé completo com 4 colunas: Marca e redes, Serviços, Empresa, Contactos. Por baixo fica a linha legal "© 2026 Banzylo Delivery · Termos · Privacidade".

---

## Revisão de texto (copy) — correções ao template

O template mistura português do Brasil com português de Portugal/Angola e tem algumas gralhas. Proponho uniformizar para **português europeu/angolano**:

| Template | Correção | Motivo |
|---|---|---|
| Inicio | **Início** | acento |
| logistica | **logística** | acento |
| em todo Angola | **em toda a Angola** | "Angola" é feminino |
| Acesse o Site ou App | **Aceda ao Site ou App** | PT-AO/PT-PT |
| Informe os Detalhes / Dê informações… | **Indique os Detalhes** (opcional) | mais natural |
| Revise as informações | **Reveja as informações** | PT-AO/PT-PT |
| Veja o status da entrega | **Veja o estado da entrega** | PT-AO/PT-PT |
| Suas encomendas no seu dia a dia | **As suas encomendas no dia a dia** | PT-AO/PT-PT |
| Soluções logísticas para seu negócio | **…para o seu negócio** | artigo |
| Destino: Maianga / Malanga (ilegível) | **Destino: Maianga** | bairro de Luanda; confirmar |
| Total Estimado: 1.500 kz | **1.500 Kz** | símbolo do Kwanza com K maiúsculo |
| Conectando pessoas e negócios | **A ligar pessoas e negócios…** (opcional) | gerúndio é BR; aceitável em AO |

---

## Tokens confirmados pela análise

| Token | Valor |
|---|---|
| Amarelo | `#FCBC15` (balão `#FABF00`) |
| Preto de fundo | `#030202` / painéis escuros `#0B0F14` |
| Display | Montserrat 900 italic (hero), 800 (títulos de secção) |
| Botão CTA | pílula, altura 56–64 px, padding-x 28 px, ícone à esquerda opcional, seta → à direita |
| Botão header | raio 12 px, altura 48–52 px |
| Cartão | raio 16 px, borda 1 px `#E6E8EC`, sombra `0 8px 24px rgb(11 15 20/.08)` |
| Painel flutuante | raio 24 px, sombra `0 20px 50px rgb(11 15 20/.18)` |
| Divisores | 1–2 px: brancos sobre preto (hero), escuros sobre branco (08), amarelos sobre preto (rodapé) |
| Motivo gráfico | **diagonal ~55–60°** (faixa do hero, arestas das fotos e do CTA) |

---

## Decisões a confirmar antes de começar

1. **Fidelidade:** (a) **réplica fiel** do template no desktop, só com correções técnicas; ou (b) **fiel na estética mas com as melhorias UX** (stepper no lugar dos 8 cartões, campo de rastreio no hero, secção 08 dividida, rodapé completo). *Recomendo (b).*
2. **Secções novas** (FAQ, testemunhos, cobertura/números, WhatsApp flutuante): incluir já na Home ou numa fase seguinte?
3. **Correções de texto** da tabela acima: aprovadas?
4. **Logo oficial** e **contactos reais** (ver relatório §13).
