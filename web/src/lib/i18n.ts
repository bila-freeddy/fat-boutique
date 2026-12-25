import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Lang = 'fr'

const STRINGS = {
  shopName: { fr: 'Fat Boutique' },
  shopAddress: { fr: 'Ouagadougou, Burkina Faso' },
  shopSeal: { fr: 'Nutella & Biscuits' },

  searchProducts: { fr: 'Rechercher un produit' },
  searchPlaceholder: { fr: 'Rechercher Nutella, biscuits…' },
  clearInput: { fr: 'Effacer' },
  cancel: { fr: 'Annuler' },
  startTyping: { fr: 'Tapez un nom pour rechercher dans tout le catalogue' },
  noItemsInCategory: { fr: 'Aucun produit disponible dans cette catégorie' },
  failedToLoad: { fr: 'Impossible de charger les produits.' },

  openCart: { fr: 'Ouvrir le panier' },
  closeCart: { fr: 'Fermer le panier' },
  yourCart: { fr: 'Votre panier' },
  empty: { fr: 'Vide' },
  cartEmpty: { fr: 'Votre panier est vide' },
  cartEmptyHint: {
    fr: 'Parcourez le catalogue et appuyez sur + pour ajouter un produit.',
  },
  checkout: { fr: 'Commander' },
  clearCart: { fr: 'Vider le panier' },
  item: { fr: 'article' },
  items: { fr: 'articles' },

  orderSummary: { fr: 'Récapitulatif' },
  confirmAmount: {
    fr: 'La boutique confirmera le montant final sur WhatsApp',
  },
  deliveryDetails: { fr: 'Informations de livraison' },
  notYou: { fr: 'Pas vous ?' },
  signInWithGoogle: { fr: 'Se connecter avec Google' },
  labelName: { fr: 'Nom' },
  labelPhone: { fr: 'Téléphone' },
  labelEmail: { fr: 'Email' },
  labelAddress: { fr: 'Adresse de livraison' },
  namePlaceholder: { fr: 'Votre nom' },
  submitting: { fr: 'Envoi en cours…' },
  submitAndOpenWhatsApp: { fr: 'Valider & ouvrir WhatsApp' },
  orderRecorded: {
    fr: 'Votre commande est enregistrée et envoyée à la boutique via WhatsApp.',
  },
  confirmOrder: { fr: 'Confirmer la commande' },
  backToShop: { fr: 'Retour à la boutique' },

  errEnterName: { fr: 'Entrez votre nom' },
  errEnterNameDesc: { fr: 'La boutique a besoin d’un nom pour votre commande.' },
  errEnterPhone: { fr: 'Entrez un numéro de téléphone valide' },
  errEnterAddress: { fr: 'Entrez votre adresse de livraison' },
  errEnterAddressDesc: {
    fr: 'La boutique a besoin d’une adresse pour vous livrer.',
  },
  errOrderFailed: { fr: 'Échec de la commande' },

  remove: { fr: 'Retirer' },

  language: { fr: 'Langue' },
  switchToHindi: { fr: 'Français' },
  switchToEnglish: { fr: 'Français' },
} as const

export type StringKey = keyof typeof STRINGS

interface LangState {
  lang: Lang
  setLang: (lang: Lang) => void
}

function applyLang(lang: Lang) {
  document.documentElement.lang = lang
}

export const useLangStore = create<LangState>()(
  persist(
    (set) => ({
      lang: 'fr',
      setLang: (lang) => set({ lang }),
    }),
    {
      name: 'lang',
      onRehydrateStorage: () => (state) => state && applyLang(state.lang),
    }
  )
)

applyLang(useLangStore.getState().lang)
useLangStore.subscribe((state) => applyLang(state.lang))

export function useLang(): Lang {
  return useLangStore((s) => s.lang)
}

export function useT(): (key: StringKey) => string {
  const lang = useLang()
  return (key) => STRINGS[key][lang]
}

export function cartLabel(item: { name: string; nameHi?: string }): string {
  return item.name
}

export function localName(entity: { name: string; name_hi?: string }): string {
  return entity.name
}
