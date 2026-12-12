import React, { useState, useEffect, useMemo } from 'react';
import { API_URL } from '../config/api';

const CARDS = [
  {
    key: 'mission',
    title: 'Misión',
    text: 'Software, hardware e IA diseñados para resolver problemas reales y acelerar el crecimiento operativo de nuestros clientes.',
  },
  {
    key: 'vision',
    title: 'Visión',
    text: 'Ser el socio tecnológico de referencia en Perú y Latinoamérica por la solidez y el impacto medible de cada entrega.',
  },
  {
    key: 'what',
    title: '¿Qué hacemos?',
    text: 'Sistemas a medida: aplicaciones web, automatización de procesos, agentes de IA, analítica de datos y soluciones electrónicas.',
  },
  {
    key: 'how',
    title: '¿Cómo trabajamos?',
    text: 'Entendemos la operación, diseñamos la arquitectura correcta y entregamos iteraciones funcionales con resultados medibles.',
  },
];

const SERVICES = [
  'Software a medida',
  'Inteligencia Artificial',
  'Automatización',
  'Datos & Dashboards',
  'Prototipos',
  'Hardware + Software',
  'Consultoría',
];

const CATEGORIES = [
  'Todos',
  'Aplicaciones Web',
  'Análisis de Negocios',
  'Inteligencia Artificial',
  'Automatización',
  'Robótica',
  'Desarrollo de Videojuegos',
];

const LOGOS = [
  { file: 'logoBBVA.png', name: 'BBVA' },
  { file: 'logoBCP.png', name: 'BCP' },
  { file: 'logoScotiabank.png', name: 'Scotiabank' },
  { file: 'logobn.png', name: 'Banco de la Nación' },
  { file: 'logoJetPeru.png', name: 'JetPeru' },
  { file: 'logoMAF.png', name: 'MAF' },
  { file: 'logoRimac.png', name: 'RIMAC' },
  { file: 'logoTottus.png', name: 'Tottus' },
];

const WHATSAPP_URL =
  'https://wa.me/51948413244?text=Hola%20PizzIA%2C%20quisiera%20conversar%20sobre%20un%20proyecto%20de%20software.';
const EMAIL_ADDRESS = 'pizzia.peru@gmail.com';
const PHONE_DISPLAY = '+51 948 413 244';
const PHONE_HREF = 'tel:+51948413244';

function CardIcon({ type }) {
  const common = 'w-5 h-5 text-[#38BDF8]';
  switch (type) {
    case 'mission':
      return (
        <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </svg>
      );
    case 'vision':
      return (
        <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12s3.75-6.75 9.75-6.75S21.75 12 21.75 12s-3.75 6.75-9.75 6.75S2.25 12 2.25 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case 'what':
      return (
        <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 7.5 3.75 12l4.5 4.5M15.75 7.5l4.5 4.5-4.5 4.5M13.5 5.25l-3 13.5" />
        </svg>
      );
    default:
      return (
        <svg className={common} fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h10.5M3.75 17.25h16.5" />
        </svg>
      );
  }
}

function StatusBadge({ status }) {
  const label = status || 'Culminado';
  let dotClass = 'bg-emerald-400';
  if (label === 'En progreso') dotClass = 'bg-amber-400';
  if (label === 'Abandonado') dotClass = 'bg-rose-400';

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#060A12]/90 backdrop-blur-md border border-white/15 text-[11px] font-mono font-medium text-slate-100 tracking-wide shadow-sm">
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
      {label}
    </span>
  );
}

export default function LandingPage({ onEnterGame, onOpenDownloads }) {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [isLoadingClients, setIsLoadingClients] = useState(true);

  const [selectedProject, setSelectedProject] = useState(null);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [showcaseIndex, setShowcaseIndex] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const [projectsPage, setProjectsPage] = useState(1);
  const PROJECTS_PER_PAGE = 6;

  const [clientsPage, setClientsPage] = useState(1);
  const CLIENTS_PER_PAGE = 8;

  const scrollTo = (id) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${EMAIL_ADDRESS}`;
    }
  };

  useEffect(() => {
    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  }, []);

  useEffect(() => {
    fetch(`${API_URL}/api/projects/`)
      .then((res) => res.json())
      .then((json) => setProjects(Array.isArray(json) ? json : []))
      .catch((err) => console.error(err))
      .finally(() => setIsLoadingProjects(false));

    fetch(`${API_URL}/api/clients/`)
      .then((res) => res.json())
      .then((json) => setClients(Array.isArray(json) ? json : []))
      .catch((err) => console.error(err))
      .finally(() => setIsLoadingClients(false));
  }, []);

  // Close modals on Escape and lock background scroll while open
  useEffect(() => {
    if (!selectedProject && !aboutModalOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
        setAboutModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject, aboutModalOpen]);

  const categoryCounts = useMemo(() => {
    const counts = { Todos: projects.length };
    for (const cat of CATEGORIES) {
      if (cat !== 'Todos') counts[cat] = 0;
    }
    for (const p of projects) {
      if (p.category && counts[p.category] !== undefined) {
        counts[p.category] += 1;
      }
    }
    return counts;
  }, [projects]);

  const featuredProjects = useMemo(() => {
    const withImage = projects.filter((p) => p.main_image_url);
    return (withImage.length > 0 ? withImage : projects).slice(0, 3);
  }, [projects]);

  const activeShowcase = featuredProjects[showcaseIndex] || featuredProjects[0] || null;

  const filteredProjects =
    selectedCategory === 'Todos'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  const totalProjectPages = Math.ceil(filteredProjects.length / PROJECTS_PER_PAGE);
  const paginatedProjects = filteredProjects.slice(
    (projectsPage - 1) * PROJECTS_PER_PAGE,
    projectsPage * PROJECTS_PER_PAGE
  );

  const totalClientPages = Math.ceil(clients.length / CLIENTS_PER_PAGE);
  const paginatedClients = clients.slice(
    (clientsPage - 1) * CLIENTS_PER_PAGE,
    clientsPage * CLIENTS_PER_PAGE
  );

  const handleProjectPageChange = (nextPage) => {
    setProjectsPage(nextPage);
    scrollTo('proyectos');
  };

  const handleClientPageChange = (nextPage) => {
    setClientsPage(nextPage);
    scrollTo('clientes');
  };

  const renderPagination = (currentPage, totalPages, onPageChange) => {
    if (totalPages <= 1) return null;
    return (
      <div className="flex justify-center items-center gap-4 mt-10 w-full">
        <button
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="px-4 py-2 border border-white/15 bg-[#0D1422] text-slate-200 text-sm font-medium rounded-lg disabled:opacity-35 hover:border-[#00A2FF]/60 hover:text-white transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          ← Anterior
        </button>
        <div className="flex items-center gap-2 text-sm font-mono text-slate-300">
          <span className="text-[#38BDF8] font-semibold">{currentPage}</span>
          <span className="text-slate-500">/</span>
          <span>{totalPages}</span>
        </div>
        <button
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="px-4 py-2 border border-white/15 bg-[#0D1422] text-slate-200 text-sm font-medium rounded-lg disabled:opacity-35 hover:border-[#00A2FF]/60 hover:text-white transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          Siguiente →
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#060A12] text-slate-100 font-sans overflow-x-hidden selection:bg-[#00A2FF] selection:text-[#040810] relative">
      {/* NAVBAR */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#060A12]/88 backdrop-blur-md border-b border-white/10">
        <nav className="max-w-7xl mx-auto flex items-center justify-between px-5 md:px-10 h-[72px]">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 cursor-pointer text-left"
          >
            <img src="/logo.png" alt="PizzIA Logo" className="w-9 h-9 object-contain" />
            <span className="font-display text-xl font-bold tracking-tight text-white">
              Pizz<span className="text-[#38BDF8]">IA</span>
            </span>
          </button>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setAboutModalOpen(true);
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Nosotros
            </button>
            <button onClick={() => scrollTo('proyectos')} className="hover:text-white transition-colors cursor-pointer">
              Proyectos
            </button>
            <button onClick={() => scrollTo('clientes')} className="hover:text-white transition-colors cursor-pointer">
              Clientes
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenDownloads) onOpenDownloads();
              }}
              className="hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              Descargas
            </button>
            <button onClick={() => scrollTo('contacto')} className="hover:text-white transition-colors cursor-pointer">
              Contacto
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onEnterGame}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#0D1422] border border-[#00A2FF]/45 text-slate-100 hover:bg-[#00A2FF] hover:text-[#040810] font-semibold rounded-lg transition-colors text-xs md:text-sm cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12h4m-2-2v4m7-1h.01M17 11h.01M6.75 6.75h10.5a3.75 3.75 0 0 1 3.75 3.75v3a3.75 3.75 0 0 1-3.75 3.75H6.75A3.75 3.75 0 0 1 3 13.5v-3a3.75 3.75 0 0 1 3.75-3.75Z" />
              </svg>
              <span className="hidden sm:inline">Modo Interactivo</span>
              <span className="sm:hidden">Jugar</span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/15 bg-[#0D1422] text-slate-200 hover:text-white cursor-pointer"
            >
              {mobileMenuOpen ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </nav>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#080D18] px-5 py-4 flex flex-col gap-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setAboutModalOpen(true);
              }}
              className="text-left py-2.5 px-3 rounded-lg text-slate-200 hover:bg-white/5 font-medium"
            >
              Nosotros
            </button>
            <button onClick={() => scrollTo('proyectos')} className="text-left py-2.5 px-3 rounded-lg text-slate-200 hover:bg-white/5 font-medium">
              Proyectos
            </button>
            <button onClick={() => scrollTo('clientes')} className="text-left py-2.5 px-3 rounded-lg text-slate-200 hover:bg-white/5 font-medium">
              Clientes
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (onOpenDownloads) onOpenDownloads();
              }}
              className="text-left py-2.5 px-3 rounded-lg text-[#38BDF8] hover:bg-white/5 font-semibold"
            >
              Descargas
            </button>
            <button onClick={() => scrollTo('contacto')} className="text-left py-2.5 px-3 rounded-lg text-slate-200 hover:bg-white/5 font-medium">
              Contacto
            </button>
            <div className="pt-2 mt-1 border-t border-white/10 flex gap-2">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center py-2.5 px-3 rounded-lg bg-[#00A2FF] text-[#040810] font-bold text-sm"
              >
                WhatsApp directo
              </a>
              <a
                href={`mailto:${EMAIL_ADDRESS}`}
                className="flex-1 text-center py-2.5 px-3 rounded-lg border border-white/15 text-slate-100 font-medium text-sm"
              >
                Correo
              </a>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION (First Impact + Visual Software Proof + Quick Contact) */}
      <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 px-5 md:px-10 overflow-hidden">
        {/* Subtle architectural grid & top radial light */}
        <div
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            backgroundImage:
              'linear-gradient(rgba(56,189,248,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.07) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse 80% 70% at 50% 25%, black 35%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 25%, black 35%, transparent 100%)',
          }}
        />
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] h-[340px] bg-[#00A2FF]/12 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Positioning + CTAs + Quick Contact */}
          <div className="lg:col-span-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#00A2FF]/35 bg-[#0D1422] text-[#38BDF8] text-xs font-mono font-medium tracking-wide mb-6">
              <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
              Ingeniería de Software · Perú & LatAm
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.08] tracking-tight mb-5">
              Software que resuelve.{' '}
              <span className="text-[#38BDF8]">IA y automatización a medida.</span>
            </h1>

            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-xl mb-8">
              Diseñamos y construimos plataformas web, integraciones inteligentes y sistemas operativos listos para producción, adaptados a los procesos reales de tu empresa.
            </p>

            {/* Primary Actions */}
            <div className="flex flex-col sm:flex-row gap-3.5 mb-8">
              <button
                type="button"
                onClick={() => scrollTo('proyectos')}
                className="px-6 py-3.5 bg-[#00A2FF] text-[#040810] font-bold rounded-xl hover:bg-[#38BDF8] transition-colors text-sm tracking-wide cursor-pointer text-center"
              >
                Explorar Proyectos →
              </button>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 border border-white/20 bg-[#0D1422] text-white font-semibold rounded-xl hover:border-[#00A2FF] hover:bg-[#111A2C] transition-colors text-sm tracking-wide text-center"
              >
                Cotizar por WhatsApp
              </a>
            </div>

            {/* Quick Contact Strip right above the fold */}
            <div className="pt-5 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Contacto directo:
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 text-slate-200 hover:text-[#38BDF8] transition-colors cursor-pointer font-medium"
                title="Copiar correo electrónico"
              >
                <svg className="w-4 h-4 text-[#38BDF8]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                </svg>
                <span>{copiedEmail ? '¡Correo copiado!' : EMAIL_ADDRESS}</span>
              </button>
              <a
                href={PHONE_HREF}
                className="inline-flex items-center gap-2 text-slate-200 hover:text-[#38BDF8] transition-colors font-medium"
              >
                <svg className="w-4 h-4 text-[#38BDF8]" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
                </svg>
                <span>{PHONE_DISPLAY}</span>
              </a>
            </div>
          </div>

          {/* Right: Live Product / Engineering Showcase (tangible proof above the fold) */}
          <div className="lg:col-span-6">
            <div className="bg-[#0D1422] border border-white/12 rounded-2xl overflow-hidden shadow-2xl">
              {/* Showcase Window Bar */}
              <div className="flex items-center justify-between px-4 py-3 bg-[#090E1A] border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" />
                  <span className="ml-2 text-xs font-mono text-slate-400">
                    entregas-reales / pizzia
                  </span>
                </div>
                {featuredProjects.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    {featuredProjects.map((fp, idx) => (
                      <button
                        key={fp.id}
                        type="button"
                        onClick={() => setShowcaseIndex(idx)}
                        className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                          showcaseIndex === idx
                            ? 'bg-[#00A2FF] text-[#040810] font-bold'
                            : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Active Featured Project Preview */}
              {activeShowcase ? (
                <div className="p-5">
                  <div
                    onClick={() => setSelectedProject(activeShowcase)}
                    className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-[#060A12] border border-white/10 mb-4 cursor-pointer group"
                  >
                    {activeShowcase.main_image_url ? (
                      <img
                        src={activeShowcase.main_image_url}
                        alt={activeShowcase.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs font-mono">
                        Vista previa del sistema
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-md bg-[#060A12]/90 backdrop-blur-md border border-white/15 text-[11px] font-mono text-[#38BDF8]">
                        {activeShowcase.category || 'Aplicaciones Web'}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <StatusBadge status={activeShowcase.status} />
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-[#38BDF8] mb-1 truncate">
                        Cliente: {activeShowcase.client_name}
                      </p>
                      <h2 className="font-display text-xl font-bold text-white truncate">
                        {activeShowcase.title}
                      </h2>
                      <p className="text-slate-300 text-sm mt-1 line-clamp-2">
                        {activeShowcase.results || activeShowcase.summary || activeShowcase.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedProject(activeShowcase)}
                      className="shrink-0 px-3.5 py-2 rounded-lg border border-[#00A2FF]/45 bg-[#00A2FF]/10 text-[#38BDF8] hover:bg-[#00A2FF] hover:text-[#040810] text-xs font-bold transition-colors cursor-pointer"
                    >
                      Ver caso →
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-5 animate-pulse">
                  <div className="aspect-[16/9] w-full rounded-xl bg-slate-800/60 mb-4" />
                  <div className="h-4 bg-slate-800 rounded w-1/3 mb-2" />
                  <div className="h-6 bg-slate-800 rounded w-2/3 mb-2" />
                  <div className="h-4 bg-slate-800 rounded w-full" />
                </div>
              )}

              {/* Studio Metrics Footer */}
              <div className="grid grid-cols-3 border-t border-white/10 bg-[#090E1A] divide-x divide-white/10 text-center">
                <div className="py-3 px-2">
                  <p className="font-display text-lg font-bold text-white">
                    {isLoadingProjects ? '—' : `${projects.length}+`}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400">Proyectos reales</p>
                </div>
                <div className="py-3 px-2">
                  <p className="font-display text-lg font-bold text-white">
                    {isLoadingClients ? '—' : `${clients.length}+`}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400">Clientes activos</p>
                </div>
                <div className="py-3 px-2">
                  <p className="font-display text-lg font-bold text-[#38BDF8]">E2E</p>
                  <p className="text-[11px] font-mono text-slate-400">Web · IA · Auto</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRAYECTORIA PROFESIONAL (Uniform contrast logo strip) */}
      <section className="py-10 bg-[#090E1A] border-y border-white/10 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 md:px-10 mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-[0.18em] text-[#38BDF8]">
            Trayectoria Profesional del Equipo
          </h3>
          <span className="text-xs text-slate-400">
            Experiencia previa en banca, seguros, retail y fintech
          </span>
        </div>

        <div className="w-full overflow-hidden">
          <div className="animate-scroll items-center gap-6 px-4">
            {[...LOGOS, ...LOGOS].map((logo, idx) => (
              <div
                key={`${logo.file}-${idx}`}
                className="h-14 w-36 shrink-0 rounded-xl bg-white/95 px-4 py-2 flex items-center justify-center border border-white/20 shadow-sm"
                title={logo.name}
              >
                <img
                  src={`/logos/${logo.file}`}
                  alt={logo.name}
                  className="max-h-9 max-w-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-5 md:px-10 mt-5">
          <p className="text-xs text-slate-400 leading-relaxed">
            Los logos mostrados identifican empresas donde integrantes de nuestro equipo desarrollaron experiencia profesional previa. Su aparición no implica relación comercial, patrocinio, alianza, recomendación ni condición de cliente de nuestra empresa.
          </p>
        </div>
      </section>

      {/* PROYECTOS SECTION */}
      <section id="proyectos" className="scroll-mt-24 py-20 md:py-24 px-5 md:px-10 bg-[#090E1A]/60 border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col gap-6 mb-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#38BDF8] mb-2">
                  Portafolio
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-bold text-white tracking-tight">
                  Proyectos Realizados
                </h2>
              </div>
              <p className="text-sm text-slate-400">
                Haz clic en cualquier proyecto para revisar su alcance, cliente e impacto.
              </p>
            </div>

            {/* Wrapped Category Filters (no clipping on mobile or desktop) */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat;
                const count = categoryCounts[cat] ?? 0;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setProjectsPage(1);
                    }}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer inline-flex items-center gap-2 ${
                      isActive
                        ? 'bg-[#00A2FF] text-[#040810] border-[#00A2FF] font-bold'
                        : 'bg-[#0D1422] text-slate-300 border-white/12 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`text-[11px] font-mono px-1.5 py-0.5 rounded ${
                        isActive ? 'bg-[#040810]/15 text-[#040810]' : 'bg-white/5 text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Projects Grid */}
          {isLoadingProjects ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="bg-[#0D1422] border border-white/10 p-5 rounded-2xl h-96 animate-pulse flex flex-col"
                >
                  <div className="w-full h-44 bg-slate-800/70 rounded-xl mb-5" />
                  <div className="h-5 bg-slate-800 rounded w-3/4 mb-3" />
                  <div className="h-4 bg-slate-800 rounded w-1/2 mb-5" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3 bg-slate-800 rounded w-full" />
                    <div className="h-3 bg-slate-800 rounded w-4/5" />
                  </div>
                </div>
              ))}
            </div>
          ) : paginatedProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedProjects.map((p) => (
                <article
                  key={p.id}
                  onClick={() => setSelectedProject(p)}
                  className="bg-[#0D1422] border border-white/10 rounded-2xl p-5 flex flex-col cursor-pointer group hover:border-[#00A2FF]/60 hover:-translate-y-1 transition-all duration-200"
                >
                  <div className="w-full aspect-[16/10] bg-[#060A12] flex items-center justify-center border border-white/10 mb-5 rounded-xl overflow-hidden relative">
                    {p.main_image_url ? (
                      <img
                        src={p.main_image_url}
                        alt={p.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <span className="text-slate-400 text-xs font-mono">Sin imagen</span>
                    )}
                    <div className="absolute top-3 right-3">
                      <StatusBadge status={p.status} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[11px] font-mono text-[#38BDF8] truncate">
                      {p.client_name}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400 shrink-0">
                      {p.category || 'Web'}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-white group-hover:text-[#38BDF8] transition-colors mb-2 leading-snug">
                    {p.title}
                  </h3>

                  <p className="text-slate-300 text-sm mb-5 line-clamp-3 leading-relaxed flex-1">
                    {p.summary || (p.description ? `${p.description.substring(0, 120)}...` : '')}
                  </p>

                  <div className="mt-auto pt-3 border-t border-white/8 flex items-center justify-between text-xs font-semibold text-[#38BDF8]">
                    <span>Ver detalle del proyecto</span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-[#0D1422] border border-white/10 rounded-2xl p-10 text-center max-w-2xl mx-auto">
              <p className="font-display text-xl font-bold text-white mb-2">
                Aún no publicamos casos en &ldquo;{selectedCategory}&rdquo;
              </p>
              <p className="text-slate-300 text-sm mb-6">
                Desarrollamos soluciones en esta área bajo requerimiento. Puedes ver todos nuestros proyectos o escribirnos directamente para tu caso.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('Todos');
                    setProjectsPage(1);
                  }}
                  className="px-4 py-2.5 rounded-lg bg-[#00A2FF] text-[#040810] font-bold text-xs cursor-pointer"
                >
                  Ver todos los proyectos
                </button>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-lg border border-white/20 text-white font-medium text-xs hover:border-[#00A2FF]"
                >
                  Consultar por este servicio
                </a>
              </div>
            </div>
          )}

          {renderPagination(projectsPage, totalProjectPages, handleProjectPageChange)}
        </div>
      </section>

      {/* CLIENTES SECTION */}
      <section id="clientes" className="scroll-mt-24 py-20 md:py-24 px-5 md:px-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#38BDF8] mb-2">
              Confianza
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white tracking-tight mb-4">
              Nuestros Clientes
            </h2>
            <p className="text-slate-300 text-base">
              Empresas y marcas que confían en PizzIA para llevar sus ideas a producción.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {!isLoadingClients &&
              paginatedClients.map((c) => (
                <div
                  key={c.id}
                  className="bg-[#0D1422] border border-white/10 rounded-2xl p-6 flex flex-col items-center text-center hover:border-[#00A2FF]/50 transition-colors"
                >
                  <div className="w-24 h-24 rounded-full bg-white/95 border-2 border-white/20 p-2 flex items-center justify-center overflow-hidden mb-4 shadow-md">
                    {c.logo_url ? (
                      <img
                        src={c.logo_url}
                        alt={c.name}
                        className="w-full h-full object-contain rounded-full"
                      />
                    ) : (
                      <span className="font-display text-2xl text-[#060A12] font-bold">
                        {c.name?.charAt(0) ?? '?'}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-base font-bold text-white leading-snug">
                    {c.name}
                  </h3>
                  <p className="text-xs font-mono text-slate-400 mt-1">{c.industry}</p>
                </div>
              ))}

            {isLoadingClients &&
              [1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="bg-[#0D1422] border border-white/10 rounded-2xl p-6 flex flex-col items-center animate-pulse"
                >
                  <div className="w-24 h-24 rounded-full bg-slate-800 mb-4" />
                  <div className="h-4 bg-slate-800 rounded w-24 mb-2" />
                  <div className="h-3 bg-slate-800 rounded w-16" />
                </div>
              ))}
          </div>

          {renderPagination(clientsPage, totalClientPages, handleClientPageChange)}
        </div>
      </section>

      {/* CONTACTO & FOOTER */}
      <footer id="contacto" className="scroll-mt-24 pt-16 pb-24 px-5 md:px-10 bg-[#090E1A] border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="bg-[#0D1422] border border-[#00A2FF]/30 rounded-3xl p-8 md:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-14">
            <div className="max-w-xl">
              <p className="text-[#38BDF8] text-xs font-mono uppercase tracking-[0.2em] font-semibold mb-3">
                Contacto Rápido
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-3 leading-tight">
                ¿Listo para construir tu próximo sistema?
              </h2>
              <p className="text-slate-300 text-base">
                Cuéntanos qué proceso quieres automatizar o qué producto digital necesitas. Respondemos el mismo día.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 shrink-0">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#00A2FF] text-[#040810] font-bold rounded-xl hover:bg-[#38BDF8] transition-colors text-sm"
              >
                WhatsApp directo
              </a>
              <a
                href={`mailto:${EMAIL_ADDRESS}`}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 border border-white/20 bg-[#060A12] text-white font-semibold rounded-xl hover:border-[#00A2FF] transition-colors text-sm"
              >
                {EMAIL_ADDRESS}
              </a>
              <a
                href={PHONE_HREF}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 border border-white/20 bg-[#060A12] text-slate-200 font-semibold rounded-xl hover:border-[#00A2FF] hover:text-white transition-colors text-sm"
              >
                {PHONE_DISPLAY}
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-white/10 pt-8">
            <div className="flex items-center gap-2.5">
              <img src="/logo.png" alt="PizzIA Logo" className="w-7 h-7 object-contain" />
              <span className="font-display text-lg font-bold text-white">
                Pizz<span className="text-[#38BDF8]">IA</span>
              </span>
            </div>

            <p className="text-slate-400 text-xs text-center">
              © {new Date().getFullYear()} PizzIA. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </footer>

      {/* FLOATING QUICK CONTACT BUTTON */}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#00A2FF] text-[#040810] font-bold text-xs md:text-sm shadow-lg hover:bg-[#38BDF8] transition-colors"
        aria-label="Escribir por WhatsApp a PizzIA"
      >
        <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.86 11.86 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42Zm-8.46 18.32h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.87 9.87 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.46-4.44 9.9-9.91 9.9Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.03-1.05 2.51 0 1.48 1.08 2.91 1.23 3.11.15.2 2.12 3.24 5.14 4.54.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
        </svg>
        <span className="hidden sm:inline">Hablemos</span>
      </a>

      {/* MODAL DE NOSOTROS (se abre solo al pulsar "Nosotros") */}
      {aboutModalOpen && (
        <div
          onClick={() => setAboutModalOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-modal-title"
            className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-[#0D1422] border border-white/15 rounded-2xl shadow-2xl p-6 md:p-10 scrollbar-hide"
          >
            <button
              type="button"
              onClick={() => setAboutModalOpen(false)}
              aria-label="Cerrar sección Nosotros"
              className="absolute top-5 right-5 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <span>ESC</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="mb-8 pr-16">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#38BDF8] mb-2">
                Sobre PizzIA
              </p>
              <h2 id="about-modal-title" className="font-display text-3xl md:text-4xl font-bold text-white tracking-tight">
                ¿Quiénes Somos?
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-5">
                <p className="text-slate-200 text-base md:text-lg leading-relaxed">
                  <span className="text-[#38BDF8] font-semibold">Empresa peruana de tecnología</span> dedicada a transformar procesos complejos en software, hardware e IA prácticos, confiables y escalables.
                </p>

                <div className="bg-[#060A12] border-l-4 border-[#00A2FF] rounded-r-xl px-5 py-4 border border-white/10">
                  <p className="text-[#38BDF8] font-mono font-semibold text-xs uppercase tracking-widest mb-1.5">
                    ¿Por qué elegirnos?
                  </p>
                  <p className="text-slate-200 text-sm md:text-base leading-relaxed">
                    Unimos ingeniería práctica, criterio de negocio e innovación aplicada para construir herramientas que tu equipo realmente usa desde el primer día.
                  </p>
                </div>

                <div className="bg-[#060A12] border border-white/10 rounded-2xl p-5">
                  <p className="text-xs font-mono font-semibold uppercase tracking-widest text-slate-300 mb-3">
                    Capacidades principales
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SERVICES.map((service) => (
                      <span
                        key={service}
                        className="px-3 py-1.5 bg-[#0D1422] border border-white/12 rounded-lg text-xs font-medium text-slate-200"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {CARDS.map((card) => (
                  <div
                    key={card.title}
                    className="bg-[#060A12] border border-white/10 rounded-2xl p-5 hover:border-[#00A2FF]/50 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#00A2FF]/12 border border-[#00A2FF]/25 flex items-center justify-center mb-3.5">
                      <CardIcon type={card.key} />
                    </div>
                    <h3 className="font-display text-lg font-bold text-white mb-1.5">
                      {card.title}
                    </h3>
                    <p className="text-slate-300 text-sm leading-relaxed">{card.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE PROYECTO */}
      {selectedProject && (
        <div
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-[#0D1422] border border-white/15 rounded-2xl shadow-2xl flex flex-col p-6 md:p-10 scrollbar-hide"
          >
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              aria-label="Cerrar detalle del proyecto"
              className="absolute top-5 right-5 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <span>ESC</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="flex flex-col gap-8 mt-4">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="w-full md:w-1/2 shrink-0">
                  <div className="aspect-video w-full bg-[#060A12] border border-white/10 rounded-xl overflow-hidden">
                    {selectedProject.main_image_url ? (
                      <img
                        src={selectedProject.main_image_url}
                        alt={selectedProject.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 font-mono text-xs">
                        Sin imagen
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[#38BDF8] text-xs font-mono uppercase tracking-[0.18em] mb-3">
                    Detalle del Proyecto
                  </p>
                  <h2 className="font-display text-2xl md:text-4xl font-bold text-white leading-tight mb-5">
                    {selectedProject.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-5 mb-7 text-sm">
                    <div className="flex flex-col gap-1">
                      <span className="text-slate-400 text-[11px] font-mono uppercase">Estado</span>
                      <StatusBadge status={selectedProject.status} />
                    </div>
                    <div className="w-px h-8 bg-white/10 hidden sm:block" />
                    <div className="flex flex-col gap-1">
                      <span className="text-slate-400 text-[11px] font-mono uppercase">Cliente</span>
                      <span className="text-white font-semibold">{selectedProject.client_name}</span>
                    </div>
                    <div className="w-px h-8 bg-white/10 hidden sm:block" />
                    <div className="flex flex-col gap-1">
                      <span className="text-slate-400 text-[11px] font-mono uppercase">Categoría</span>
                      <span className="text-slate-200 font-medium">
                        {selectedProject.category || 'Aplicaciones Web'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {selectedProject.preview_link && (
                      <a
                        href={selectedProject.preview_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#00A2FF] text-[#040810] font-bold rounded-lg hover:bg-[#38BDF8] transition-colors text-xs uppercase tracking-wider"
                      >
                        Visitar Proyecto →
                      </a>
                    )}
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 border border-white/20 text-slate-100 font-semibold rounded-lg hover:border-[#00A2FF] transition-colors text-xs uppercase tracking-wider"
                    >
                      Cotizar solución similar
                    </a>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6 border-t border-white/10">
                <div className="lg:col-span-2 space-y-3">
                  <h4 className="text-[#38BDF8] text-xs font-mono uppercase tracking-[0.15em]">
                    Sobre el proyecto
                  </h4>
                  <p className="text-slate-200 text-base leading-relaxed whitespace-pre-wrap">
                    {selectedProject.description}
                  </p>
                </div>
                {selectedProject.results && (
                  <div className="bg-[#060A12] border border-[#00A2FF]/25 p-5 rounded-xl h-fit">
                    <h4 className="text-[#38BDF8] text-xs font-mono uppercase tracking-[0.15em] mb-3">
                      Impacto & Resultados
                    </h4>
                    <p className="text-slate-100 text-sm leading-relaxed">{selectedProject.results}</p>
                  </div>
                )}
              </div>

              {selectedProject.images && selectedProject.images.length > 0 && (
                <div className="pt-6 border-t border-white/10">
                  <h4 className="text-[#38BDF8] text-xs font-mono uppercase tracking-[0.15em] mb-5">
                    Galería de Imágenes
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {selectedProject.images.map((img, idx) => (
                      <div
                        key={img.id || idx}
                        className="aspect-square rounded-xl overflow-hidden border border-white/10 hover:border-[#00A2FF]/50 transition-colors group relative bg-[#060A12]"
                      >
                        <img
                          src={img.image_url}
                          alt={img.caption || ''}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {img.caption && (
                          <div className="absolute inset-x-0 bottom-0 p-2.5 bg-[#060A12]/90 text-[11px] text-slate-100 opacity-0 group-hover:opacity-100 transition-opacity">
                            {img.caption}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
