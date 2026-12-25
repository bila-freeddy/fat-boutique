import { MessageCircle } from "lucide-react";

const message = encodeURIComponent("Bonjour Mira Cosmétique, j'aimerais un conseil.");

export function BoutonWhatsApp() {
  return (
    <a
      href={`https://wa.me/22657297651?text=${message}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Nous écrire sur WhatsApp"
      className="fixed bottom-40 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-green-500 text-white shadow-lg transition hover:scale-110 lg:bottom-6"
    >
      <MessageCircle className="h-7 w-7" />
    </a>
  );
}
