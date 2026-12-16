import { useRef, useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Cpu,
  DraftingCompass,
  GraduationCap,
  HeartPulse,
  Hotel,
  Menu,
  X,
} from "../components/icons.jsx";
import UicLogo from "../components/UicLogo.jsx";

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

const studentSignup = "/register?role=etudiant";
const companySignup = "/register?role=entreprise";

const navigation = [
  ["#formations", "Domaines de formation"],
  ["#partenaires", "Partenaires de l’UIC"],
  ["#fonctionnement", "Comment ça marche"],
];

const journeys = [
  {
    title: "Pour les étudiants",
    icon: GraduationCap,
    steps: [
      ["Trouvez une offre", "Consultez les offres de stage dans votre espace étudiant."],
      ["Envoyez votre candidature", "Déposez votre candidature et consultez son statut."],
      ["Suivez votre stage", "Retrouvez vos échéances et soumettez vos travaux dans le planning partagé."],
    ],
  },
  {
    title: "Pour les entreprises",
    icon: Building2,
    steps: [
      ["Publiez une offre", "Présentez la mission, les compétences recherchées et les dates du stage."],
      ["Sélectionnez vos stagiaires", "Consultez les candidatures reçues et répondez aux candidats."],
      ["Accompagnez vos stagiaires", "Attribuez des tâches, demandez des corrections et validez les travaux remis."],
    ],
  },
];

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);
  const closeMenu = () => setMenuOpen(false);

  function handleMenuKey(event) {
    if (event.key === "Escape" && menuOpen) {
      closeMenu();
      menuButton.current?.focus();
    }
  }

  return (
    <div className="min-h-screen bg-[#f3f7fa] font-sans text-[#17344a]">
      <header className="sticky top-0 z-30 border-b border-[#e6edf2] bg-white/95 backdrop-blur" onKeyDown={handleMenuKey}>
        <div className="mx-auto flex min-h-[72px] max-w-7xl flex-wrap items-center justify-between px-5 sm:px-8">
          <a href="#accueil" aria-label="StageFlow, accueil" className="flex items-center gap-3" onClick={closeMenu}>
            <UicLogo />
            <span className="text-xl font-extrabold tracking-[-0.06em] text-[#12334c]">
              Stage<span className="text-[#0789c4]">Flow</span>
            </span>
          </a>

          <button
            ref={menuButton}
            type="button"
            className="grid size-11 place-items-center rounded-lg text-[#16394f] transition hover:bg-[#eff7fb] lg:hidden"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
            aria-controls="landing-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          <nav
            id="landing-navigation"
            aria-label="Navigation principale"
            className={`${menuOpen ? "flex" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100dvh-72px)] flex-col gap-2 overflow-y-auto border-y border-[#e6edf2] bg-white px-5 py-3 shadow-md sm:px-8 lg:static lg:flex lg:max-h-none lg:flex-1 lg:flex-row lg:items-center lg:justify-end lg:gap-6 lg:overflow-visible lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
          >
            {navigation.map(([href, label]) => (
              <a key={href} href={href} onClick={closeMenu} className="rounded-lg px-3 py-2 text-sm font-semibold text-[#35576d] transition hover:bg-[#eff7fb] hover:text-[#075e88] lg:px-0 lg:hover:bg-transparent">
                {label}
              </a>
            ))}
            <a href="/login" className="rounded-lg px-3 py-2 text-sm font-bold text-[#075e88] hover:bg-[#eff7fb] lg:px-0 lg:hover:bg-transparent">Se connecter</a>
            <a href="/register" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0873a6] px-4 text-sm font-bold text-white transition hover:bg-[#065e88]">Créer mon compte</a>
          </nav>
        </div>
      </header>

      <main>
        <section id="accueil" className="relative isolate scroll-mt-24 overflow-hidden bg-[#e8f2f7]">
          <div className="absolute -right-36 -top-32 -z-10 size-[520px] rounded-full bg-[#cfe5ef] blur-3xl" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:py-24">
            <div className="max-w-2xl">
              <h1 className="max-w-[680px] text-[clamp(2.8rem,6.2vw,5.25rem)] font-extrabold leading-[1.02] tracking-[-0.075em] text-[#102f46]">
                Votre prochain stage commence ici.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-[#526c7e] sm:text-lg sm:leading-8">
                Découvrez les domaines de formation de l’UIC et les entreprises de son réseau. Retrouvez les offres de stage disponibles dans votre espace étudiant.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href={studentSignup} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#0873a6] px-5 text-sm font-bold text-white shadow-[0_12px_24px_rgba(8,127,181,0.2)] transition hover:bg-[#065e88]">
                  <GraduationCap size={18} /> Je cherche un stage
                </a>
                <a href={companySignup} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#a8c7d8] bg-white px-5 text-sm font-bold text-[#123b55] transition hover:bg-[#f1f8fc]">
                  <Building2 size={17} /> Je propose un stage
                </a>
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
              <h2 className="text-3xl font-extrabold tracking-[-0.055em] text-[#12344c] sm:text-4xl">Les domaines de formation de l’UIC</h2>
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
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-7 flex justify-center">
              <a href={studentSignup} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#a8c7d8] px-4 text-sm font-bold text-[#075e88] transition hover:bg-[#eff7fb]">
                Créer un compte pour voir les offres <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </section>

        <section id="partenaires" className="scroll-mt-24 border-y border-[#dce7ed] bg-[#eaf2f6] py-16 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <h2 className="max-w-xl text-3xl font-extrabold leading-tight tracking-[-0.055em] text-[#12344c] sm:text-4xl">
                Les entreprises partenaires de l’UIC
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-7 text-[#61798a] sm:text-base">
                Le réseau de l’UIC réunit des entreprises dans la santé, la technologie, l’industrie, la finance et les services. Dans votre espace étudiant, vous pouvez consulter les offres publiées sur StageFlow et rechercher une entreprise par son nom.
              </p>
              <a href="/login" className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-lg bg-[#123b55] px-5 text-sm font-bold text-white transition hover:bg-[#0a2d43]">
                Se connecter pour voir les offres <ArrowRight size={16} />
              </a>
            </div>
            <div className="rounded-3xl border border-[#d5e2e9] bg-white p-4 shadow-[0_16px_45px_rgba(24,56,77,0.1)] sm:p-7">
              <img
                src="/partenaires.jpg"
                alt="Logos d’entreprises partenaires de l’UIC, dont Akdital, CGI, Capgemini Engineering, IKEA, Allianz et DACHSER"
                width="1284"
                height="1189"
                loading="lazy"
                className="mx-auto max-h-[440px] w-full object-contain"
              />
            </div>
          </div>
        </section>


        <section id="fonctionnement" className="scroll-mt-24 border-b border-[#dce7ed] bg-[#f3f7fa] py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <h2 className="mb-7 text-3xl font-extrabold tracking-[-0.055em] text-[#12344c] sm:mb-9 sm:text-4xl">Comment ça marche ?</h2>
            <div className="grid gap-5 md:grid-cols-2">
              {journeys.map(({ title, icon: Icon, steps }) => (
                <article key={title} className="rounded-2xl border border-[#dde8ef] bg-white p-5 shadow-[0_8px_28px_rgba(24,56,77,0.05)] sm:p-7">
                  <h3 className="flex items-center gap-3 text-xl font-extrabold tracking-tight text-[#12344c]">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#e8f4fa] text-[#075e88]"><Icon size={19} /></span>
                    {title}
                  </h3>
                  <ol className="mt-5 list-decimal space-y-4 pl-5 marker:font-bold marker:text-[#075e88]">
                    {steps.map(([label, description]) => (
                      <li key={label} className="pl-1">
                        <h4 className="font-bold text-[#17344a]">{label}</h4>
                        <p className="mt-1 text-sm leading-6 text-[#526c7e]">{description}</p>
                      </li>
                    ))}
                  </ol>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-14 sm:px-8 sm:py-20">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#123b55] px-6 py-10 text-white sm:px-10 sm:py-12 lg:px-14">
            <div className="absolute -right-16 -top-28 size-80 rounded-full border-[44px] border-white/5" />
            <div className="relative flex flex-col justify-between gap-7 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-extrabold leading-tight tracking-[-0.04em] sm:text-3xl">Rejoignez StageFlow</h2>
              </div>
              <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
                <a href={studentSignup} className="inline-flex min-h-12 items-center justify-center rounded-lg bg-white px-5 text-sm font-bold text-[#123b55] transition hover:bg-[#e8f5fb]">
                  Je cherche un stage
                </a>
                <a href={companySignup} className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/50 px-5 text-sm font-bold text-white transition hover:bg-white/10">
                  Je propose un stage
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#dce7ed] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-7 text-xs text-[#718697] sm:px-8 md:flex-row md:items-center md:justify-between">
          <a href="#accueil" className="flex items-center gap-2 font-extrabold text-[#163850]">
            <UicLogo />
            Stage<span className="-ml-2 text-[#087fb5]">Flow</span>
          </a>
          <span>Une plateforme dédiée aux stages à l'UIC, Casablanca.</span>
          <a href="mailto:stageflow@uic.ac.ma" className="font-semibold transition hover:text-[#087fb5]">stageflow@uic.ac.ma</a>
        </div>
      </footer>
    </div>
  );
}
