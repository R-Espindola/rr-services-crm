export const TRUST_FLAGS = {
  insuranceActive: false,
  employeesWithContract: false,
  teamSize: 2,
} as const;

export type LandingPlan = {
  name: "Essencial" | "Completo" | "Executive";
  headline: string;
  duration: string;
  description: string[];
  bonus: string;
  price: string;
  highlighted?: boolean;
};

export type OneOffService = {
  title: string;
  description: string;
};

export type LandingFaq = {
  question: string;
  answer: string;
};

export const LANDING_PLANS: readonly LandingPlan[] = [
  {
    name: "Essencial",
    headline: "A casa sempre em ordem",
    duration: "visita aproximada de 3 h",
    description: [
      "Pavimentos",
      "Casas de banho desinfetadas",
      "Cozinha: bancadas, placa, lavatório e exterior dos eletrodomésticos",
      "Pó nas superfícies acessíveis",
      "Lixo",
      "Camas arrumadas",
    ],
    bonus: "Bónus trimestral: vidros interiores de uma divisão.",
    price: "desde {{PREENCHER}} €/mês",
  },
  {
    name: "Completo",
    headline: "Para quem quer a casa realmente impecável",
    duration: "visita aproximada de 4 h",
    description: [
      "Tudo do Essencial",
      "Rodapés, puxadores, interruptores e portas",
      "Cozinha em profundidade: exterior dos armários e micro-ondas por dentro",
      "Troca de roupa de cama e uma máquina de roupa",
      "Organização leve das zonas de uso diário",
      "Rega de plantas",
    ],
    bonus: "Bónus: vidros e caixilhos bimestralmente; interior do forno trimestralmente; estores ou azulejos semestralmente.",
    price: "desde {{PREENCHER}} €/mês",
    highlighted: true,
  },
  {
    name: "Executive",
    headline: "Concierge doméstico",
    duration: "visita aproximada de 5 h",
    description: [
      "Tudo do Completo",
      "Passar a ferro",
      "Organização de roupeiros e despensa",
      "Reposição de consumíveis",
      "Welcome Home: casa pronta para quem regressa de voo",
      "Relatório fotográfico por WhatsApp, opcional",
      "Contacto prioritário",
    ],
    bonus: "Bónus: frigorífico e forno mensalmente; vidros bimestralmente; limpeza profunda rotativa trimestralmente; sofás ou colchões semestralmente; Limpeza de Primavera anual.",
    price: "desde {{PREENCHER}} €/mês",
  },
];

export const LANDING_PLAN_NOTE =
  "Frequência semanal, quinzenal ou mensal. Desconto de {{PREENCHER}} % em contratos de 6 ou 12 meses.";

export const ONE_OFF_SERVICES: readonly OneOffService[] = [
  {
    title: "Limpeza profunda / pós-obra",
    description: "Uma intervenção detalhada preparada para o estado real do espaço.",
  },
  {
    title: "Higienização de estofados e colchões",
    description: "Serviço pontual adaptado ao material e às necessidades do seu imóvel.",
  },
  {
    title: "Limpeza comercial / escritórios",
    description: "Rotinas discretas para manter zonas de trabalho apresentáveis.",
  },
  {
    title: "Vidros e caixilharia",
    description: "Limpeza exterior ou interior, conforme acordo da proposta.",
  },
];

export const LANDING_EXTRAS = [
  {
    title: "Frigorífico",
    description: "Limpeza interior ou exterior, definida na proposta.",
  },
  {
    title: "Forno",
    description: "Limpeza detalhada mediante confirmação do estado do aparelho.",
  },
  {
    title: "Vidros / estores",
    description: "Extra pontual para superfícies e caixilharia acordadas.",
  },
  {
    title: "Tratamento com ozono",
    description: "{{PREENCHER: confirmar disponibilidade técnica e protocolo de ozono}}",
  },
] as const;

export const HOW_IT_WORKS = [
  "Conversa inicial sem compromisso",
  "Proposta com preço fixo mensal",
  "Contrato e definição de zonas reservadas e chaves",
  "Primeira visita acompanhada",
  "Rotina tranquila com confirmação após cada visita",
] as const;

export const LANDING_FAQS: readonly LandingFaq[] = [
  {
    question: "Os produtos e equipamentos estão incluídos?",
    answer: "Os produtos e equipamentos incluídos são definidos na proposta.",
  },
  {
    question: "Como funcionam as chaves e o alarme?",
    answer: "Chaves e alarme são tratados segundo um procedimento definido e registado, ajustado consigo antes da primeira visita.",
  },
  {
    question: "Preciso de estar em casa?",
    answer: "Não. Podemos combinar horários, acesso e instruções para que a visita decorra com autonomia.",
  },
  {
    question: "E se mudar o meu horário de voo?",
    answer: "A reagendamento é flexível. {{PREENCHER: condições da Visita Flex}}",
  },
  {
    question: "Limpam o escritório em casa sem mexer em nada?",
    answer: "Nunca desligamos, movemos ou abrimos nada. Definimos consigo zonas reservadas verdes, amarelas e vermelhas.",
  },
  {
    question: "E se algo se partir?",
    answer: "Comunicaríamos de imediato, assumiríamos a responsabilidade pelo que fosse causado por nós e acordaríamos consigo a solução. {{PREENCHER: política real de danos}}",
  },
  {
    question: "Quem vem a minha casa?",
    answer: "Somos um casal e trabalhamos sempre os dois ou um de nós. São sempre as mesmas pessoas.",
  },
  {
    question: "Qual é a política de cancelamento?",
    answer: "{{PREENCHER: política de cancelamento}}",
  },
  {
    question: "Como funciona a faturação?",
    answer: "{{PREENCHER: confirmar atividade aberta e emissão de fatura/recibo}}",
  },
  {
    question: "Quais são as zonas atendidas?",
    answer: "Moita, Montijo, Alcochete, Barreiro, Seixal, Setúbal e Lisboa.",
  },
];

export const TESTIMONIALS: readonly {
  quote: string;
  author: string;
}[] = [];
