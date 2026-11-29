import type { Metadata } from "next";
import { Header } from "@/components/landing/Header";
import { WhatsAppButton } from "@/components/landing/WhatsAppButton";
import {
  Autonomy,
  Extras,
  Faq,
  Footer,
  Hero,
  HomeOffice,
  HowItWorks,
  OneOffServices,
  Plans,
  Testimonials,
  TrustBar,
} from "@/components/landing/LandingSections";
import { LANDING_FAQS } from "@/lib/landing-data";

export const metadata: Metadata = {
  title: "R&R Services | Limpeza Premium por Subscrição em Setúbal e Lisboa",
  description:
    "Limpeza premium por subscrição com atendimento pessoal e discrição na Margem Sul e em Lisboa.",
  openGraph: {
    title: "R&R Services | Limpeza Premium por Subscrição",
    description:
      "Limpeza premium por subscrição com atendimento pessoal e discrição em Setúbal, Lisboa e Margem Sul.",
    type: "website",
    locale: "pt_PT",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["LocalBusiness", "HouseCleaningService"],
      "@id": "https://{{PREENCHER: domínio}}/#business",
      name: "R&R Services",
      description:
        "Limpeza residencial premium por subscrição e serviços pontuais.",
      telephone: "{{PREENCHER: telefone com 351}}",
      address: {
        "@type": "PostalAddress",
        streetAddress: "{{PREENCHER: morada}}",
        addressLocality: "Setúbal",
        addressRegion: "Setúbal",
        addressCountry: "PT",
      },
      areaServed: [
        { "@type": "City", name: "Moita" },
        { "@type": "City", name: "Montijo" },
        { "@type": "City", name: "Alcochete" },
        { "@type": "City", name: "Barreiro" },
        { "@type": "City", name: "Seixal" },
        { "@type": "City", name: "Setúbal" },
        { "@type": "City", name: "Lisboa" },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": "https://{{PREENCHER: domínio}}/#faq",
      mainEntity: LANDING_FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Header />
      <main>
        <Hero />
        <TrustBar />
        <Plans />
        <OneOffServices />
        <Extras />
        <Autonomy />
        <HomeOffice />
        <HowItWorks />
        <Testimonials />
        <Faq />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
