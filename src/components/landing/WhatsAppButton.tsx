import { MessageCircle } from "lucide-react";

export function WhatsAppButton() {
  const message = encodeURIComponent(
    "Olá! Gostaria de saber mais sobre os serviços da R&R Services.",
  );

  return (
    <a
      href={`https://wa.me/351969177571?text=${message}`}
      className="fixed bottom-5 right-4 z-40 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#0B192C] px-4 text-sm font-bold text-white shadow-xl shadow-slate-900/20 transition hover:-translate-y-0.5 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF] sm:right-6"
      aria-label="Contactar por WhatsApp"
      target="_blank"
      rel="noreferrer"
    >
      <MessageCircle className="h-4 w-4" aria-hidden="true" />
      WhatsApp
    </a>
  );
}
