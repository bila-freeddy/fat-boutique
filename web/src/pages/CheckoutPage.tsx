import { fcfa, useTotal } from "@/lib/prix";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import useSWR from "swr";
import { toast } from "sonner";
import { useCartStore, useCustomerStore, buildWhatsAppUrl } from "@/lib/cart-store";
import { getMe, postOrder } from "@/lib/api";

const serif = { fontFamily: "'Playfair Display', Georgia, serif" };
const champ = "mt-1 w-full rounded-xl border border-rose-200 bg-white px-4 py-3 text-sm outline-rose-300";

export const CheckoutPage = () => {
  const { items, removeItem, clearCart } = useCartStore();
  const client = useCustomerStore();
  const [envoi, setEnvoi] = useState(false);
  useSWR("me", getMe);
  const montant = useTotal(items);
  const tel = client.phone.startsWith("+91") ? "" : client.phone.replace(/^\+226/, "").replace(/\D/g, "").slice(0, 8);

  async function valider(e: FormEvent) {
    e.preventDefault();
    const name = client.name.trim();
    const address = client.address.trim();
    if (!name || !address || tel.length !== 8) {
      toast.error("Renseignez le nom, l'adresse et un numéro à 8 chiffres.");
      return;
    }
    setEnvoi(true);
    try {
      await postOrder({
        customer: { name, address, phone: `+226 ${tel}` },
        products: items.map((i) => ({ productId: i.productId, quantity: `${i.quantity} ${i.unit}` })),
      });
      const url = buildWhatsAppUrl({ name, address, total: fcfa(montant) }, items);
      clearCart();
      window.location.href = url;
    } catch (err) {
      toast.error("La commande n'a pas pu être envoyée.", { description: err instanceof Error ? err.message : "" });
      setEnvoi(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#fdf8f5] text-stone-900">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&display=swap" />
      <nav className="flex items-center justify-between border-b border-rose-100 px-6 py-4">
        <Link to="/" className="text-2xl font-bold" style={serif}>Mira Cosmétique</Link>
        <Link to="/boutique" className="text-sm">← Boutique</Link>
      </nav>

      {items.length === 0 ? (
        <p className="py-20 text-center">Votre panier est vide.</p>
      ) : (
        <form onSubmit={valider} className="mx-auto grid max-w-4xl gap-6 px-6 py-8 md:grid-cols-2">
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl" style={serif}>Votre panier</h2>
            {items.map((i) => (
              <div key={i.productId} className="flex items-center justify-between gap-3 border-b border-rose-50 py-3 text-sm">
                <span>{i.quantity} × {i.name}</span>
                <button type="button" onClick={() => removeItem(i.productId)} className="text-rose-500">Retirer</button>
              </div>
            ))}
          <p className="flex justify-between pt-4 font-bold"><span>Total</span><span>{fcfa(montant)}</span></p>
          </section>

          <section className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-2xl" style={serif}>Livraison</h2>
            <label className="block text-sm">Nom complet
              <input required value={client.name} onChange={(e) => client.setCustomer({ name: e.target.value })} className={champ} />
            </label>
            <label className="block text-sm">Téléphone (+226)
              <input required type="tel" value={tel} onChange={(e) => client.setCustomer({ phone: e.target.value.replace(/\D/g, "").slice(0, 8) })} className={champ} />
            </label>
            <label className="block text-sm">Adresse (quartier, repère)
              <textarea required rows={3} value={client.address} onChange={(e) => client.setCustomer({ address: e.target.value })} className={champ} />
            </label>
            <button disabled={envoi} className="w-full rounded-full bg-stone-900 py-3 text-sm font-bold text-white">
              {envoi ? "Envoi…" : "Commander sur WhatsApp"}
            </button>
          </section>
        </form>
      )}
    </div>
  );
};
