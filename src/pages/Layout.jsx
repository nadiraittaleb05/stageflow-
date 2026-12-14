import { useState } from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Cpu,
  DraftingCompass,
  FilePlus2,
  GraduationCap,
  HeartPulse,
  Hotel,
  Menu,
  Search,
  X,
} from "../components/icons.jsx";

const programs = [
  {
    id: "sante",
    category: "4 facultés",
    title: "Santé & sciences médicales",
    description: "Médecine, pharmacie, médecine dentaire et sciences de la santé.",
    icon: HeartPulse,
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=85",
    alt: "Professionnels de santé dans un environnement médical",
  },
  {
    id: "ingenierie",
    category: "École d'ingénierie",
    title: "Ingénierie & technologies",
    description: "Des compétences techniques au service de projets concrets.",
    icon: Cpu,
    image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=85",
    alt: "Étudiante en ingénierie travaillant sur un projet technologique",
  },
  {
    id: "architecture",
    category: "École d'architecture",
    title: "Architecture",
    description: "Conception, design et construction des espaces de demain.",
    icon: DraftingCompass,
    image: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1000&q=85",
    alt: "Architecture contemporaine aux lignes lumineuses",
  },
  {
    id: "business-droit",
    category: "2 pôles",
    title: "Business, management & droit",
    description: "Business School, commerce et formations en droit.",
    icon: BriefcaseBusiness,
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=85",
    alt: "Équipe échangeant autour d'un projet en entreprise",
  },
  {
    id: "hotellerie",
    category: "Management hôtelier",
    title: "Hôtellerie internationale",
    description: "Accueil, expérience client et métiers de l'hospitalité.",
    icon: Hotel,
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=85",
    alt: "Hôtel contemporain entouré de jardins",
  },
  {
    id: "executive",
    category: "Formation executive",
    title: "Formation continue",
    description: "Des parcours conçus pour les professionnels et les entreprises.",
    icon: GraduationCap,
    image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=85",
    alt: "Participants suivant une formation en salle",
  },
];

const steps = [
  {
    icon: Search,
    title: "Explorez",
    description: "Repérez les opportunités en lien avec votre domaine et vos envies.",
  },
  {
    icon: FilePlus2,
    title: "Candidatez",
    description: "Présentez votre profil et transmettez votre candidature en ligne.",
  },
  {
    icon: CheckCircle2,
    title: "Suivez votre parcours",
    description: "Retrouvez au même endroit vos candidatures et les étapes de votre stage.",
  },
];

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen bg-[#f3f7fa] font-sans text-[#17344a]">
      <header className="sticky top-0 z-30 border-b border-[#e6edf2] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="#accueil" aria-label="StageFlow, accueil" className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-[#087fb5] text-white shadow-sm">
              <ArrowUpRight size={21} />
            </span>
            <span className="text-xl font-extrabold tracking-[-0.06em] text-[#12334c]">
              Stage<span className="text-[#0789c4]">Flow</span>
            </span>
          </a>

          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg text-[#16394f] transition hover:bg-[#eff7fb] xl:hidden"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          <nav
            className={`${menuOpen ? "flex" : "hidden"} absolute left-0 right-0 top-[75px] flex-col gap-1 border-b border-[#dce8ee] bg-[#f7fafc] p-4 shadow-lg xl:static xl:flex xl:flex-row xl:items-center xl:gap-8 xl:border-0 xl:bg-transparent xl:p-0 xl:shadow-none`}
            aria-label="Navigation principale"
          >
            <a className="rounded-lg px-3 py-2 text-sm font-bold text-[#123b55] transition hover:bg-[#f1f8fb] hover:text-[#087fb5] xl:p-0 xl:hover:bg-transparent" href="#formations" onClick={closeMenu}>Pôles de formation</a>
            <a className="rounded-lg px-3 py-2 text-sm font-bold text-[#123b55] transition hover:bg-[#f1f8fb] hover:text-[#087fb5] xl:p-0 xl:hover:bg-transparent" href="#partenaires" onClick={closeMenu}>Partenaires</a>
            <a className="rounded-lg px-3 py-2 text-sm font-bold text-[#123b55] transition hover:bg-[#f1f8fb] hover:text-[#087fb5] xl:p-0 xl:hover:bg-transparent" href="#etapes" onClick={closeMenu}>Comment ça marche</a>
            <a className="rounded-lg px-3 py-2 text-sm font-bold text-[#123b55] transition hover:bg-[#f1f8fb] hover:text-[#087fb5] xl:hidden" href="mailto:stages@uic.ac.ma" onClick={closeMenu}>Contact</a>
            <a className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#087fb5] px-4 text-sm font-bold text-white transition hover:bg-[#066d9c] xl:mt-0 xl:hidden" href="/register" onClick={closeMenu}>
              Créer mon compte
            </a>
          </nav>

          <div className="hidden items-center gap-5 xl:flex">
            <a href="mailto:stages@uic.ac.ma" className="text-sm font-bold text-[#123b55] transition hover:text-[#087fb5]">Contact</a>
            <a href="/login" className="text-sm font-bold text-[#123b55] transition hover:text-[#087fb5]">Se connecter</a>
            <a href="/register" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#087fb5] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#066d9c]">
              Créer mon compte
            </a>
          </div>
        </div>
      </header>

      <main>
        <section id="accueil" className="relative isolate overflow-hidden bg-[#e8f2f7]">
          <div className="absolute -right-36 -top-32 -z-10 size-[520px] rounded-full bg-[#cfe5ef] blur-3xl" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:py-24">
            <div className="max-w-2xl">
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#cfe6f1] bg-white/80 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#0878aa]">
                <Building2 size={15} />
                Le réseau de stages de l'UIC
              </p>
              <h1 className="max-w-[680px] text-[clamp(2.8rem,6.2vw,5.25rem)] font-extrabold leading-[1.02] tracking-[-0.075em] text-[#102f46]">
                Votre prochain stage commence ici.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-[#526c7e] sm:text-lg sm:leading-8">
                Découvrez des opportunités auprès des entreprises partenaires de l'Université Internationale de Casablanca. Candidatez et suivez votre parcours depuis un seul espace.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="/register" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-[#087fb5] px-5 text-sm font-bold text-white shadow-[0_12px_24px_rgba(8,127,181,0.2)] transition hover:-translate-y-0.5 hover:bg-[#066d9c]">
                  Trouver mon stage
                </a>
                <a href="#formations" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#c8dce6] bg-white px-5 text-sm font-bold text-[#244b63] transition hover:border-[#087fb5] hover:text-[#087fb5]">
                  Découvrir les pôles
                </a>
              </div>
              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-[#476579]">
                <span className="inline-flex items-center gap-2"><CheckCircle2 size={17} className="text-[#0d9b7a]" /> 10 pôles de formation</span>
                <span className="inline-flex items-center gap-2"><CheckCircle2 size={17} className="text-[#0d9b7a]" /> Des partenaires multisectoriels</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[570px] lg:ml-auto">
              <div className="absolute -inset-4 -rotate-2 rounded-[2rem] bg-[#d8ebf3]" />
              <div className="relative overflow-hidden rounded-[1.65rem] border-[6px] border-white bg-[#dbe9ef] shadow-[0_30px_75px_rgba(22,57,79,0.2)]">
                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=85"
                  alt="Étudiants réunis sur un campus universitaire"
                  fetchPriority="high"
                  className="aspect-[1.16/1] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d293e]/55 via-transparent to-transparent" />
              </div>
            </div>
          </div>
        </section>

        <section id="formations" className="scroll-mt-24 bg-white py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#087fb5]">Un réseau, plusieurs expertises</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.055em] text-[#12344c] sm:text-4xl">Les pôles de formation de l'UIC</h2>
              <p className="mt-4 text-sm leading-6 text-[#61798a] sm:text-base">
                De la santé à l'ingénierie, les 10 pôles de l'université ouvrent des voies vers des expériences professionnelles variées.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {programs.map(({ id, category, title, description, icon: Icon, image, alt }) => (
                <article key={id} className="group overflow-hidden rounded-2xl border border-[#e3ebf0] bg-white shadow-[0_8px_28px_rgba(24,56,77,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(24,56,77,0.12)]">
                  <div className="relative h-48 overflow-hidden bg-[#eaf2f6]">
                    <img src={image} alt={alt} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d2b42]/55 to-transparent" />
                    <span className="absolute left-4 top-4 grid size-11 place-items-center rounded-xl border border-white/70 bg-white/95 text-[#087fb5] shadow-sm">
                      <Icon size={21} />
                    </span>
                    <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#31556b]">
                      {category}
                    </span>
                  </div>
                  <div className="p-5 sm:p-6">
                    <h3 className="text-lg font-extrabold tracking-tight text-[#183a52]">{title}</h3>
                    <p className="mt-2 min-h-12 text-sm leading-6 text-[#536b7d]">{description}</p>
                    <a href="/register" className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-[#087fb5] transition hover:text-[#065f89]">
                      Explorer les opportunités
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="partenaires" className="scroll-mt-24 border-y border-[#dce7ed] bg-[#eaf2f6] py-16 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#087fb5]">Du campus au monde professionnel</p>
              <h2 className="mt-3 max-w-xl text-3xl font-extrabold leading-tight tracking-[-0.055em] text-[#12344c] sm:text-4xl">
                Des rencontres qui donnent de l'élan à votre parcours.
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-7 text-[#61798a] sm:text-base">
                Le réseau StageFlow rapproche les étudiants et les entreprises partenaires de l'UIC dans des domaines aussi variés que la santé, la technologie, l'industrie, la finance et les services.
              </p>
              <a href="/register" className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-lg bg-[#123b55] px-5 text-sm font-bold text-white transition hover:bg-[#0a2d43]">
                Rejoindre le réseau
              </a>
            </div>
            <div className="rounded-3xl border border-[#d5e2e9] bg-white p-4 shadow-[0_16px_45px_rgba(24,56,77,0.1)] sm:p-7">
              <img
                src="/partenaires.jpg"
                alt="Entreprises partenaires de StageFlow, dont Akdital, CGI, Capgemini Engineering, IKEA, Allianz et DACHSER"
                loading="lazy"
                className="mx-auto max-h-[440px] w-full object-contain"
              />
            </div>
          </div>
        </section>

        <section id="etapes" className="scroll-mt-24 bg-[#f3f7fa] py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mb-10 max-w-2xl sm:mb-12">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#087fb5]">Simple et accompagné</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.055em] text-[#12344c] sm:text-4xl">Votre stage, étape par étape</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {steps.map(({ icon: Icon, title, description }, index) => (
                <article key={title} className="rounded-2xl border border-[#dce7ed] bg-white p-6 sm:p-7 shadow-[0_8px_24px_rgba(24,56,77,0.04)]">
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-[#eaf6fb] text-[#087fb5]"><Icon size={22} /></span>
                    <span className="text-sm font-extrabold tracking-[0.12em] text-[#b1c6d1]">0{index + 1}</span>
                  </div>
                  <h3 className="mt-6 text-lg font-extrabold text-[#173a52]">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#536b7d]">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 pb-16 sm:px-8 sm:pb-20">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#123b55] px-6 py-10 text-white sm:px-10 sm:py-12 lg:px-14">
            <div className="absolute -right-16 -top-28 size-80 rounded-full border-[44px] border-white/5" />
            <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#9bdcf5]">Votre prochaine étape commence maintenant</p>
                <h2 className="mt-3 text-2xl font-extrabold leading-tight tracking-[-0.04em] sm:text-3xl">Prêt à transformer vos ambitions en expérience ?</h2>
                <p className="mt-3 text-sm leading-6 text-white/75">Créez votre espace et avancez vers votre prochain stage avec StageFlow.</p>
              </div>
              <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                <a href="/register" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-extrabold text-[#123b55] transition hover:bg-[#e8f5fb]">
                  Créer mon compte
                </a>
                <a href="/login" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/35 px-5 text-sm font-bold text-white transition hover:bg-white/10">
                  Se connecter
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#dce7ed] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-7 text-xs text-[#718697] sm:px-8 md:flex-row md:items-center md:justify-between">
          <a href="#accueil" className="flex items-center gap-2 font-extrabold text-[#163850]">
            <span className="grid size-8 place-items-center rounded-lg bg-[#087fb5] text-white"><ArrowUpRight size={17} /></span>
            Stage<span className="-ml-2 text-[#087fb5]">Flow</span>
          </a>
          <span>Une plateforme dédiée aux stages à l'UIC, Casablanca.</span>
          <a href="mailto:stages@uic.ac.ma" className="font-semibold transition hover:text-[#087fb5]">stages@uic.ac.ma</a>
        </div>
      </footer>
    </div>
  );
}
