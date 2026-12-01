import type { Metadata } from "next";
import { Header } from "@/components/landing/Header";
import { WhatsAppButton } from "@/components/landing/WhatsAppButton";
import {
  Extras,
  Faq,
  FinalCta,
  Footer,
  Hero,
  HowItWorks,
  Plans,
  QuoteRequest,
  ServiceArea,
  Store,
  TrustBar,
} from "@/components/landing/LandingSections";
import { LANDING_EXTRAS, LANDING_FAQS, LANDING_PLANS, SERVICE_AREAS } from "@/lib/landing-data";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://rr-services-crm-p8mj.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: siteUrl,
  },
  title: "Limpezas residenciais na Margem Sul | R&R Services",
  description:
    "Limpezas residenciais recorrentes e pontuais, realizadas por uma equipa de 2 pessoas no Barreiro, Setúbal e Margem Sul.",
  openGraph: {
    url: siteUrl,
    title: "Limpezas residenciais na Margem Sul | R&R Services",
    description:
      "Planos de manutenção, serviços extra e gestão online no Portal do Cliente.",
    type: "website",
    locale: "pt_PT",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "HouseCleaningService"],
  url: siteUrl,
  name: "R&R Services",
  description:
    "Limpezas residenciais recorrentes e pontuais no Barreiro, Setúbal e Margem Sul.",
  telephone: "+351969177571",
  email: "rrservices.pt@gmail.com",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+351969177571",
    email: "rrservices.pt@gmail.com",
    contactType: "customer service",
    availableLanguage: "Portuguese",
  },
  areaServed: SERVICE_AREAS.map((name) => ({
    "@type": "City",
    name,
  })),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Serviços de limpeza residencial",
    itemListElement: [
      ...LANDING_PLANS.map((plan) => ({
        "@type": "Offer",
        price: plan.price,
        priceCurrency: "EUR",
        itemOffered: {
          "@type": "Service",
          name: `Plano ${plan.name} — ${plan.hours} horas`,
          description: "Limpeza de manutenção por uma equipa de 2 pessoas.",
        },
      })),
      ...LANDING_EXTRAS.map((extra) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: extra.title,
          description: extra.description,
        },
      })),
    ],
  },
};

const faqStructuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: LANDING_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([structuredData, faqStructuredData]) }}
      />
      <Header />
      <main>
        <Hero />
        <TrustBar />
        <HowItWorks />
        <Plans />
        <Extras />
        <Store />
        <ServiceArea />
        <QuoteRequest />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
