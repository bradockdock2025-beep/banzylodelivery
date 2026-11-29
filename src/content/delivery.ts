// Todo o texto e os dados do Banzylo Delivery num só sítio.
// As páginas só desenham isto; mais tarde pode vir de uma API sem mexer no layout.
// Texto revisto para português de Angola/Portugal (ESPEC-HOME-BANZYLO-DELIVERY.md, "Revisão de texto").

// TODO(contactos): valores do template — confirmar os definitivos.
export const contact = {
  city: "Luanda, Angola",
  phoneDisplay: "+244 923 000 000",
  phoneHref: "tel:+244923000000",
  email: "apoio@banzylo.ao",
  whatsappHref: "https://wa.me/244923000000",
  hours: "Segunda a sábado, 08h–20h",
};

export const brand = {
  name: "Banzylo Delivery",
  slogan: "Mais perto de si, sempre!",
  tagline: "Conectando pessoas e negócios, com entregas que fazem a diferença.",
};

export type NavItem = { label: string; href: string };

export const routes = {
  home: "/",
  about: "/sobre-nos",
  services: "/servicos",
  business: "/empresas",
  faq: "/perguntas-frequentes",
  contact: "/contactos",
  request: "/solicitar-entrega",
  track: "/rastrear",
  login: "/entrar",
} as const;

export type ServiceIcon = "package" | "bike" | "store" | "map-pin";

export type Service = {
  slug: string;
  icon: ServiceIcon;
  title: string;
  text: string;
  long: string;
  points: string[];
};

export const services: Service[] = [
  {
    slug: "recolha",
    icon: "package",
    title: "Recolha de Produtos",
    text: "Levamos o que precisa, onde estiver.",
    long: "Vamos buscar a sua encomenda à loja, ao fornecedor ou a casa de quem a envia, e tratamos do resto.",
    points: ["Recolha à porta", "Embalagem cuidada", "Confirmação no momento da recolha"],
  },
  {
    slug: "entrega-rapida",
    icon: "bike",
    title: "Entrega Rápida",
    text: "Com agilidade e eficiência.",
    long: "Estafetas de mota para entregas urgentes dentro da cidade, com acompanhamento em tempo real.",
    points: ["Prioridade no percurso", "Ideal para documentos e pequenos volumes", "Estado do pedido em tempo real"],
  },
  {
    slug: "entrega-comercial",
    icon: "store",
    title: "Entrega Comercial",
    text: "Parceria ideal para o seu negócio.",
    long: "Entregas regulares para lojas, restaurantes e vendedores online, com condições para volume.",
    points: ["Recolhas agendadas", "Gestor de conta", "Relatórios de entregas"],
  },
  {
    slug: "personalizadas",
    icon: "map-pin",
    title: "Entregas Personalizadas",
    text: "Para si, com total flexibilidade.",
    long: "Horário, local e forma de entrega à sua medida, incluindo várias paragens no mesmo percurso.",
    points: ["Escolha de horário", "Várias paragens", "Instruções especiais ao estafeta"],
  },
];

export const mainNav: NavItem[] = [
  { label: "Início", href: routes.home },
  { label: "Sobre Nós", href: routes.about },
  { label: "Serviços", href: routes.services },
  { label: "Para Empresas", href: routes.business },
  { label: "Perguntas Frequentes", href: routes.faq },
  { label: "Contactos", href: routes.contact },
];

export const heroBenefits = [
  { icon: "zap", title: "Entrega Rápida", text: "em toda a Angola" },
  { icon: "shield", title: "Seguro e Fiável", text: "para as suas encomendas" },
  { icon: "headset", title: "Suporte Dedicado", text: "sempre consigo" },
] as const;

// Os 8 passos (secção 06). `screen` escolhe o ecrã do telemóvel mostrado no stepper.
export const steps = [
  { title: "Aceda ao Site ou App", text: "Entre na plataforma e crie a sua conta." },
  { title: "Faça o seu Pedido", text: "Escolha o serviço e confirme." },
  { title: "Escolha o Serviço", text: "Selecione o tipo de serviço de que precisa." },
  { title: "Indique os Detalhes", text: "Dê informações completas sobre a sua encomenda." },
  { title: "Confirme o Pedido", text: "Reveja as informações e confirme a solicitação." },
  { title: "Acompanhe em Tempo Real", text: "Veja o estado da entrega em tempo real." },
  { title: "Receba a Sua Encomenda", text: "Com segurança e pontualidade." },
  { title: "Avalie o Serviço", text: "Partilhe a sua experiência e ajude-nos a melhorar." },
];

// O fluxo fotográfico (secção 07).
export const flow = [
  { title: "Faça o seu pedido no nosso website ou WhatsApp", image: "/delivery/flow/etapa-1.webp", alt: "Cliente a fazer um pedido no telemóvel" },
  { title: "Confirmamos o seu pedido", image: "/delivery/flow/etapa-2.webp", alt: "Assistente da Banzylo a confirmar o pedido ao telefone" },
  { title: "Realizamos a recolha", image: "/delivery/flow/etapa-3.webp", alt: "Estafeta a recolher a encomenda" },
  { title: "Fazemos a entrega com segurança", image: "/delivery/flow/etapa-4.webp", alt: "Estafeta a entregar a caixa à cliente" },
  { title: "Cliente satisfeito!", image: "/delivery/flow/etapa-5.webp", alt: "Cliente sorridente com a encomenda" },
];

export type AudienceIcon = "user" | "shopping-bag" | "building";

export const audiences: { icon: AudienceIcon; title: string; text: string; points: string[] }[] = [
  {
    icon: "user",
    title: "Particulares",
    text: "As suas encomendas no dia a dia!",
    points: ["Envie presentes e documentos", "Receba compras em casa"],
  },
  {
    icon: "shopping-bag",
    title: "Comerciantes",
    text: "Entregas aos seus clientes.",
    points: ["Entregas para vendas online", "Recolha na sua loja"],
  },
  {
    icon: "building",
    title: "Empresas",
    text: "Soluções logísticas para o seu negócio.",
    points: ["Contratos de volume", "Faturação mensal"],
  },
];

// TODO(conteúdo): respostas genéricas — validar prazos e condições reais.
export const faqs = [
  {
    q: "Como faço um pedido de entrega?",
    a: "Clique em «Solicitar Entrega», escolha o serviço, indique os endereços de recolha e de entrega e confirme. Também pode pedir pelo WhatsApp.",
  },
  {
    q: "Quanto custa uma entrega?",
    a: "O valor depende da distância, do tamanho da encomenda e do tipo de serviço. Vê o total estimado antes de confirmar o pedido.",
  },
  {
    q: "Fazem entregas fora de Luanda?",
    a: "Sim. Para além de Luanda, organizamos entregas para outras províncias. O prazo e o valor são indicados no momento do pedido.",
  },
  {
    q: "Como acompanho a minha encomenda?",
    a: "Depois de confirmar, recebe um código de rastreio. Introduza-o em «Acompanhe a sua encomenda» para ver o estado em tempo real.",
  },
  {
    q: "Que formas de pagamento aceitam?",
    a: "Pode pagar por transferência, Multicaixa Express ou em numerário no momento da entrega, conforme o serviço escolhido.",
  },
  {
    q: "Têm condições para empresas?",
    a: "Sim. Para entregas regulares oferecemos contratos de volume, recolhas agendadas e faturação mensal. Fale connosco em «Para Empresas».",
  },
];

export const trustBadges = [
  { icon: "shield", label: "Site Seguro" },
  { icon: "headset", label: "Atendimento de Qualidade" },
  { icon: "map-pin", label: "Entrega em Toda a Angola" },
] as const;
