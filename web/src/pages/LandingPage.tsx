import useSWR from "swr";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { getCategories } from "@/lib/api";
import { Scroll3D } from "@/components/Scroll3D";

const serif = { fontFamily: "'Playfair Display', Georgia, serif" };

const avis = [
  { nom: "Aïcha", texte: "Les pots de Nutella et les biscuits arrivent toujours bien protégés et frais." },
  { nom: "Mariam", texte: "Le duo pâte à tartiner et gaufrettes croustillantes est devenu notre rituel." },
  { nom: "Fatou", texte: "Commande rapide sur WhatsApp et livraison super pratique à Ouaga." },
];

function Visuel({
  src,
  nom,
  className,
}: {
  src?: string | null;
  nom: string;
  className: string;
}) {
  return src ? (
    <img src={src} alt={nom} className={`${className} object-cover transition-transform duration-500 group-hover:scale-105`} />
  ) : (
    <div
      className={`${className} flex items-center justify-center bg-gradient-to-br from-[#e7ccb0] via-[#f6e8d7] to-[#d9b38c] text-5xl text-[#4a2511]`}
      style={serif}
    >
      {nom.charAt(0)}
    </div>
  );
}

export const LandingPage = () => {
  const reduce = useReducedMotion();
  const { data: categories = [], error } = useSWR("landing-categories", getCategories);
  const produits = categories.flatMap((c) => c.products.filter((p) => p.available));

  return (
    <div className="min-h-screen overflow-x-clip bg-[#fbf5ee] text-[#2c1a10]">
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&display=swap"
      />

      {/* Barre de navigation */}
      <nav className="sticky top-0 z-40 flex items-center justify-between gap-4 border-b border-[#4a2511]/10 bg-[#fbf5ee]/85 px-6 py-4 backdrop-blur-md">
        <a href="#" className="flex items-center gap-3 text-2xl font-bold tracking-tight text-[#3d1e0d]" style={serif}>
          <img src="/mark.webp" alt="" className="h-8 w-8 rounded-full object-cover shadow-sm" />
          <span>Fat Boutique</span>
        </a>
        <div className="hidden gap-7 overflow-x-auto whitespace-nowrap text-sm font-medium text-[#5c3a21] md:flex">
          {categories.map((c) => (
            <a key={c.id} href={`#cat-${c.id}`} className="transition-colors hover:text-[#9c5a2d]">
              {c.name}
            </a>
          ))}
          <a href="#livraison" className="transition-colors hover:text-[#9c5a2d]">Livraison</a>
          <a href="#avis" className="transition-colors hover:text-[#9c5a2d]">Avis</a>
        </div>
        <Link
          to="/boutique"
          className="shrink-0 rounded-full bg-[#3d1e0d] px-6 py-2.5 text-sm font-medium text-[#fbf5ee] shadow-sm transition hover:bg-[#5c2e14]"
        >
          Commander
        </Link>
      </nav>

      {/* Hero plein écran */}
      <header className="relative isolate flex min-h-[86vh] items-center justify-center px-6 text-center">
        <img
          src="/banniere.jpg"
          alt="Nutella et biscuits gourmands"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#231006]/70 via-[#3d1e0d]/45 to-[#fbf5ee]" />

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9 }}
          className="max-w-2xl"
        >
          <span className="inline-block rounded-full border border-[#f5d5b0]/50 bg-[#2c1509]/40 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.28em] text-[#fce7cf] backdrop-blur-sm">
            Nutella · Biscuits · Coffrets
          </span>
          <h1 className="mt-6 text-5xl font-bold leading-tight text-white drop-shadow-sm md:text-7xl" style={serif}>
            La douceur qui <span className="italic text-[#f6cca0]">fait fondre</span>
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-base text-[#fdf2e6]/95 md:text-lg">
            Pâtes à tartiner authentiques, biscuits croustillants et coffrets gourmands préparés avec soin pour vos envies sucrées.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/boutique"
              className="rounded-full bg-[#3d1e0d] px-8 py-3.5 text-sm font-medium text-[#fbf5ee] shadow-lg transition hover:bg-[#5c2e14]"
            >
              Découvrir la carte
            </Link>
            <a
              href="#livraison"
              className="rounded-full border border-white/60 bg-white/15 px-7 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              Infos livraison
            </a>
          </div>
        </motion.div>
      </header>

      {error && (
        <p className="py-10 text-center text-sm text-[#7a3b1b]">
          Impossible de charger les produits pour le moment.
        </p>
      )}

      {/* Ruban défilant des produits */}
      {produits.length > 0 && (
        <section className="overflow-hidden py-12">
          <p className="mb-6 text-center text-xs font-semibold uppercase tracking-[0.25em] text-[#9c5a2d]">
            En vitrine aujourd'hui
          </p>
          <motion.div
            className="flex w-max"
            animate={reduce ? undefined : { x: ["0%", "-50%"] }}
            transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
          >
            {[...produits, ...produits].map((p, i) => (
              <div key={`${p.id}-${i}`} className="group mr-6 w-48 shrink-0 text-center">
                <div className="overflow-hidden rounded-t-full border border-[#4a2511]/10 bg-white p-1.5 shadow-sm">
                  <Visuel src={p.image} nom={p.name} className="h-56 w-full rounded-t-full" />
                </div>
                <p className="mt-3 text-sm font-medium text-[#3d1e0d]" style={serif}>
                  {p.name}
                </p>
              </div>
            ))}
          </motion.div>
        </section>
      )}

      {/* Catégories & cartes produits avec Scroll3D */}
      {categories.map((c) => (
        <section key={c.id} id={`cat-${c.id}`} className="mx-auto max-w-6xl scroll-mt-24 px-6 py-14">
          <div className="mb-10 text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9c5a2d]">
              Collection
            </span>
            <h2 className="mt-2 text-3xl font-bold text-[#3d1e0d] md:text-4xl" style={serif}>
              {c.name}
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {c.products
              .filter((p) => p.available)
              .map((p) => (
                <Scroll3D key={p.id}>
                  <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#4a2511]/10 bg-white shadow-sm transition-shadow hover:shadow-xl">
                    <div className="overflow-hidden">
                      <Visuel src={p.image} nom={p.name} className="h-72 w-full" />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-xl font-semibold text-[#3d1e0d]" style={serif}>
                          {p.name}
                        </h3>
                        {p.brand && (
                          <span className="shrink-0 rounded-full bg-[#f5e7d8] px-3 py-0.5 text-[11px] font-medium text-[#6e3b1b]">
                            {p.brand}
                          </span>
                        )}
                      </div>
                      {p.description && (
                        <p className="mt-2.5 line-clamp-2 text-sm text-[#6b5344]">
                          {p.description}
                        </p>
                      )}
                      <div className="mt-auto flex items-center justify-between pt-5">
                        <span className="text-base font-bold text-[#3d1e0d]">
                          {Number(p.price).toLocaleString("fr-FR")} FCFA
                        </span>
                        <Link
                          to="/boutique"
                          className="rounded-full bg-[#3d1e0d] px-4 py-2 text-xs font-medium uppercase tracking-wider text-[#fbf5ee] transition hover:bg-[#5c2e14]"
                        >
                          Commander
                        </Link>
                      </div>
                    </div>
                  </article>
                </Scroll3D>
              ))}
          </div>
        </section>
      ))}

      {/* Livraison et paiement */}
      <section id="livraison" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16">
        <div className="rounded-3xl border border-[#4a2511]/10 bg-[#f4e9dc] px-6 py-14 md:px-12">
          <h2 className="text-center text-3xl font-bold text-[#3d1e0d]" style={serif}>
            Livraison & paiement
          </h2>
          <p className="mb-10 mt-2 text-center text-xs text-[#8b5a36]">
            Informations d'exemple — à confirmer avec la boutique
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Zones", "Ouagadougou : Ouaga 2000, Patte d'Oie, Karpala"],
              ["Frais", "À partir de 1 000 FCFA"],
              ["Délai", "24 à 48 heures"],
              ["Paiement", "Orange Money, Moov Money ou espèces"],
            ].map(([titre, texte]) => (
              <div key={titre} className="rounded-2xl bg-white p-6 text-center shadow-sm">
                <h3 className="text-lg font-semibold text-[#3d1e0d]" style={serif}>
                  {titre}
                </h3>
                <p className="mt-2 text-sm text-[#6b5344]">{texte}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Témoignages */}
      <section id="avis" className="scroll-mt-24 bg-[#2e160a] px-6 py-16 text-[#fbf5ee]">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-bold" style={serif}>
            Ils ont craqué
          </h2>
          <p className="mb-10 mt-2 text-center text-xs text-[#d7b493]">
            Exemples de témoignages (démo)
          </p>
          <div className="flex snap-x gap-5 overflow-x-auto pb-4">
            {avis.map((a) => (
              <figure
                key={a.nom}
                className="min-w-72 flex-1 snap-center rounded-2xl border border-[#f5d5b0]/15 bg-[#402010] p-6"
              >
                <blockquote className="text-base italic leading-relaxed" style={serif}>
                  « {a.texte} »
                </blockquote>
                <figcaption className="mt-4 text-sm font-medium text-[#f6cca0]">
                  {a.nom}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#4a2511]/10 bg-[#fbf5ee] py-8 text-center text-xs text-[#6b5344]">
        Fat Boutique · Nutella & Biscuits · Ouagadougou
      </footer>
    </div>
  );
};
