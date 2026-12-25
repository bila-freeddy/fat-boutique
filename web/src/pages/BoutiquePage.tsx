import { fcfa, prixDe, useTotal } from "@/lib/prix";
import { useState } from "react";
import useSWR from "swr";
import { Link } from "react-router-dom";
import { getCategories } from "@/lib/api";
import { useCartStore, getUnitsFor } from "@/lib/cart-store";
import type { Product } from "@/lib/types";

const serif = { fontFamily: "'Playfair Display', Georgia, serif" };

export const BoutiquePage = () => {
  const { data: categories = [], error, isLoading } = useSWR("boutique-categories", getCategories);
  const { items, setItem } = useCartStore();
  const [actif, setActif] = useState<number | null>(null);
  const [recherche, setRecherche] = useState("");

  const produits = categories
    .filter((c) => actif === null || c.id === actif)
    .flatMap((c) => c.products)
    .filter((p) => p.available && p.name.toLowerCase().includes(recherche.trim().toLowerCase()));

  const quantite = (id: Product["id"]) => items.find((i) => i.productId === id)?.quantity ?? 0;
  const changer = (p: Product, q: number) =>
    setItem({ productId: p.id, name: p.name, nameHi: p.name, image: p.image, quantity: q, unit: getUnitsFor(p.unit)[0] });
  const montant = useTotal(items);
  const total = items.reduce((n, i) => n + i.quantity, 0);
  const pilule = (on: boolean) =>
    `shrink-0 rounded-full border px-5 py-2 text-sm ${on ? "border-stone-900 bg-stone-900 text-white" : "border-rose-200 bg-white"}`;

  return (
    <div className="min-h-screen bg-[#fdf8f5] pb-24 text-stone-900 lg:pb-0">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&display=swap" />
      <nav className="sticky top-0 z-40 flex items-center justify-between border-b border-rose-100 bg-[#fdf8f5]/90 px-6 py-4 backdrop-blur-md">
        <Link to="/" className="text-2xl font-bold" style={serif}>Mira Cosmétique</Link>
        <Link to="/" className="text-sm text-stone-600">← Accueil</Link>
      </nav>

      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-8 lg:grid-cols-[1fr_20rem]">
        <main>
          <h1 className="text-4xl italic" style={serif}>Votre commande</h1>
          <input value={recherche} onChange={(e) => setRecherche(e.target.value)} placeholder="Rechercher un soin…" className="mt-6 w-full rounded-full border border-rose-200 bg-white px-5 py-3 text-sm outline-rose-300" />
          <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
            <button onClick={() => setActif(null)} className={pilule(actif === null)}>Tout</button>
            {categories.map((c) => (
              <button key={c.id} onClick={() => setActif(c.id)} className={pilule(actif === c.id)}>{c.name}</button>
            ))}
          </div>

          {isLoading && <p className="py-10 text-center">Chargement…</p>}
          {error && <p className="py-10 text-center">Impossible de charger les produits.</p>}
          {!isLoading && !error && produits.length === 0 && <p className="py-10 text-center">Aucun produit trouvé.</p>}

          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
            {produits.map((p) => {
              const q = quantite(p.id);
              return (
                <article key={p.id} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  {p.image ? (
                    <img src={p.image} alt={p.name} className="h-48 w-full object-cover" />
                  ) : (
                    <div className="flex h-48 items-center justify-center bg-gradient-to-br from-rose-100 to-orange-50 text-5xl text-rose-400" style={serif}>{p.name.charAt(0)}</div>
                  )}
                  <div className="flex flex-1 flex-col p-4">
                    <h2 style={serif}>{p.name}</h2>
                    <p className="mt-1 font-bold text-rose-500">{fcfa(prixDe(p))}</p>
                    <p className="mt-1 flex-1 text-xs text-stone-500">{p.description}</p>
                    {q === 0 ? (
                      <button onClick={() => changer(p, 1)} className="mt-3 rounded-full bg-stone-900 py-2 text-sm text-white">Ajouter</button>
                    ) : (
                      <div className="mt-3 flex items-center justify-between rounded-full bg-rose-100 px-2 py-1">
                        <button aria-label="Retirer" onClick={() => changer(p, q - 1)} className="h-7 w-7 rounded-full bg-white">−</button>
                        <span className="text-sm font-bold">{q}</span>
                        <button aria-label="Ajouter" onClick={() => changer(p, q + 1)} className="h-7 w-7 rounded-full bg-white">+</button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </main>

        <aside className="fixed inset-x-0 bottom-0 z-30 border-t border-rose-100 bg-white p-4 lg:sticky lg:top-24 lg:self-start lg:rounded-2xl lg:border lg:p-6">
          <h2 className="hidden text-2xl lg:block" style={serif}>Récapitulatif</h2>
          <ul className="my-4 hidden max-h-80 space-y-2 overflow-y-auto text-sm lg:block">
            {items.length === 0 && <li className="text-stone-500">Votre panier est vide.</li>}
            {items.map((i) => (
              <li key={i.productId} className="flex justify-between gap-3"><span>{i.name}</span><b>× {i.quantity}</b></li>
            ))}
          </ul>
          <p className="mb-3 flex justify-between font-bold"><span>Total</span><span>{fcfa(montant)}</span></p>
          {total > 0 ? (
            <Link to="/checkout" className="block rounded-full bg-rose-500 py-3 text-center text-sm font-bold text-white">Valider la commande ({total})</Link>
          ) : (
            <p className="text-center text-sm text-stone-400">Ajoutez un produit pour commander</p>
          )}
        </aside>
      </div>
    </div>
  );
};
