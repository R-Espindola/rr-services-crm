export function WhatsAppButton() {
  const message = encodeURIComponent(
    "Olá! Gostaria de saber mais sobre os serviços da R&R Services.",
  );

  return (
    <a
      href={`https://wa.me/{{PREENCHER: número com 351}}?text=${message}`}
      className="fixed bottom-5 right-4 z-40 inline-flex min-h-12 items-center justify-center rounded-full bg-[#25D366] px-4 text-sm font-black text-white shadow-xl shadow-slate-900/20 transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] sm:right-6"
      aria-label="Contactar por WhatsApp"
      target="_blank"
      rel="noreferrer"
    >
      WhatsApp
    </a>
  );
}
