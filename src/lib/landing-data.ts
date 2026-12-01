export type LandingPlan = {
  name: "Essencial" | "Conforto" | "Completo";
  hours: 2 | 3 | 4;
  price: 60 | 85 | 110;
  audience: string;
  includes: readonly string[];
  recommended?: boolean;
};

export type LandingExtra = {
  id: string;
  title: string;
  description: string;
  price: number | null;
  priceLabel: string;
  icon: "oven" | "fridge" | "linen" | "windows" | "iron" | "balcony" | "storage" | "deep" | "post-build" | "moving";
};

export type LandingFaq = {
  question: string;
  answer: string;
};

export const LANDING_PLANS: readonly LandingPlan[] = [
  {
    name: "Essencial",
    hours: 2,
    price: 60,
    audience: "Indicado para T0/T1 ou manutenção rápida.",
    includes: [
      "Cozinha",
      "Casas de banho",
      "Pó em zonas visíveis",
      "Aspiração e lavagem de pavimentos",
      "Arrumação leve",
      "Produtos e equipamento incluídos",
      "Deslocação incluída na zona de atuação",
    ],
  },
  {
    name: "Conforto",
    hours: 3,
    price: 85,
    audience: "Indicado para T2/T3.",
    includes: [
      "Tudo o que está incluído no Essencial",
      "Mais detalhe na cozinha e nas casas de banho",
      "Janelas interiores acessíveis",
      "Pó em mobiliário e zonas de difícil acesso",
      "Produtos e equipamento incluídos",
      "Deslocação incluída na zona de atuação",
    ],
    recommended: true,
  },
  {
    name: "Completo",
    hours: 4,
    price: 110,
    audience: "Indicado para T3/T4, moradias ou casas com mais áreas.",
    includes: [
      "Tudo o que está incluído no Conforto",
      "Limpeza mais detalhada",
      "Mudança de roupa de cama, se solicitada",
      "Organização de espaços",
      "Atenção extra às zonas de circulação",
      "Produtos e equipamento incluídos",
      "Deslocação incluída na zona de atuação",
    ],
  },
];

export const LANDING_EXTRAS: readonly LandingExtra[] = [
  { id: "oven", title: "Forno", description: "Limpeza interior do forno.", price: 15, priceLabel: "Desde 15 €", icon: "oven" },
  { id: "fridge", title: "Frigorífico interior", description: "Limpeza do interior do frigorífico.", price: 15, priceLabel: "Desde 15 €", icon: "fridge" },
  { id: "linen", title: "Mudança de roupa de cama", description: "Mudança de roupa de cama.", price: 10, priceLabel: "Desde 10 €", icon: "linen" },
  { id: "windows", title: "Janelas interiores", description: "Limpeza de janelas interiores acessíveis.", price: 10, priceLabel: "Desde 10 €", icon: "windows" },
  { id: "iron", title: "Ferro / engomadoria", description: "Serviço de engomadoria.", price: 15, priceLabel: "Desde 15 €", icon: "iron" },
  { id: "balcony", title: "Varanda", description: "Limpeza de varanda.", price: 10, priceLabel: "Desde 10 €", icon: "balcony" },
  { id: "storage", title: "Organização de armários", description: "Âmbito e duração definidos para cada pedido.", price: null, priceLabel: "Sob consulta", icon: "storage" },
  { id: "deep", title: "Limpeza profunda", description: "Serviço preparado após avaliação do espaço.", price: null, priceLabel: "Sob consulta", icon: "deep" },
  { id: "post-build", title: "Pós-obra", description: "Serviço sujeito a avaliação e orçamento.", price: null, priceLabel: "Sob consulta", icon: "post-build" },
  { id: "moving", title: "Mudança", description: "Serviço sujeito a avaliação e orçamento.", price: null, priceLabel: "Sob consulta", icon: "moving" },
];

export const ESTIMATOR_EXTRAS = LANDING_EXTRAS.filter((extra) => extra.price !== null);

export const LANDING_FAQS: readonly LandingFaq[] = [
  {
    question: "Os produtos estão incluídos?",
    answer: "Sim. Os planos incluem os produtos e o equipamento necessários para a limpeza de manutenção. Serviços especiais ou produtos específicos podem ter custo adicional.",
  },
  {
    question: "A limpeza é feita por quantas pessoas?",
    answer: "Os planos são realizados por uma equipa de 2 pessoas. O tempo indicado refere-se ao tempo total da equipa na sua casa.",
  },
  {
    question: "Posso pedir extras?",
    answer: "Sim. Pode pedir extras como limpeza do forno, frigorífico interior, mudança de roupa de cama, janelas interiores ou ferro diretamente no Portal do Cliente.",
  },
  {
    question: "Preciso de fidelização?",
    answer: "Não. Pode marcar uma limpeza pontual ou optar por uma frequência semanal, quinzenal ou mensal.",
  },
  {
    question: "Como funciona o acesso à casa?",
    answer: "Pode estar em casa, entregar chaves mediante combinação prévia ou indicar um código de acesso. Os dados de acesso são tratados com confidencialidade.",
  },
  {
    question: "Quais são as zonas de atuação?",
    answer: "Atendemos principalmente Barreiro, Setúbal, Moita, Seixal, Almada, Alcochete e Montijo. Para outras zonas, contacte-nos.",
  },
  {
    question: "Fazem limpezas profundas ou pós-obra?",
    answer: "Sim, mediante avaliação e orçamento personalizado, porque estas limpezas exigem mais tempo, produtos e planeamento.",
  },
];

export const HOW_IT_WORKS = [
  {
    title: "Escolha o plano ou peça orçamento",
    description: "Escolha 2 h, 3 h ou 4 h, ou peça uma proposta para limpeza profunda, mudança ou pós-obra.",
  },
  {
    title: "Confirme a visita",
    description: "Receba a confirmação e acompanhe a marcação no Portal do Cliente.",
  },
  {
    title: "Desfrute de uma casa limpa",
    description: "Depois do serviço, pode pedir extras ou produtos para a próxima visita.",
  },
] as const;

export const SERVICE_AREAS = [
  "Barreiro",
  "Setúbal",
  "Moita",
  "Seixal",
  "Almada",
  "Alcochete",
  "Montijo",
] as const;

export const STORE_CATEGORIES = [
  { title: "Limpeza da casa", description: "Produtos para as rotinas de limpeza.", icon: "sparkles" },
  { title: "Cozinha", description: "Artigos para o cuidado da cozinha.", icon: "cooking" },
  { title: "Casas de banho", description: "Produtos para a higiene da casa de banho.", icon: "bath" },
  { title: "Organização", description: "Soluções para manter a casa organizada.", icon: "boxes" },
  { title: "Kits prontos", description: "Seleções de produtos num só pedido.", icon: "package" },
  { title: "Recomendações", description: "Produtos recomendados pela equipa.", icon: "heart" },
] as const;
