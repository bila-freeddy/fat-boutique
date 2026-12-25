import useSWR from "swr";
import { getCategories } from "@/lib/api";

export const fcfa = (n: number) => `${n.toLocaleString("fr-FR")} FCFA`;
export const prixDe = (p: object) => Number((p as { price?: string | number }).price ?? 0);

export function useTotal(items: { productId: number; quantity: number }[]) {
  const { data = [] } = useSWR("prix", getCategories);
  const produits = data.flatMap((c) => c.products);
  return items.reduce((somme, i) => {
    const p = produits.find((x) => x.id === i.productId);
    return somme + (p ? prixDe(p) * i.quantity : 0);
  }, 0);
}
