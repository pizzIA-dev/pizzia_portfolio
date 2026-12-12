import React, { useState, useEffect, useMemo } from 'react';
import { API_URL } from '../config/api';

const CATEGORIES = [
  'Todos',
  'Mods & Videojuegos',
  'Software & Herramientas',
  'Utilidades & Scripts',
  'Documentación & Recursos',
];

const WHATSAPP_URL =
  'https://wa.me/51948413244?text=Hola%20PizzIA%2C%20tengo%20una%20consulta%20sobre%20sus%20descargas%20o%20servicios.';
const EMAIL_ADDRESS = 'pizzia.peru@gmail.com';
const PHONE_DISPLAY = '+51 948 413 244';
const PHONE_HREF = 'tel:+51948413244';

export default function DownloadsPage({ onNavigate, onEnterGame }) {
  const [downloads, setDownloads] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [selectedDownload, setSelectedDownload] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [downloadStates, setDownloadStates] = useState({}); // { [id]: 'loading' | 'done' | 'error' }

  useEffect(() => {
    fetch(`${API_URL}/api/downloads/`)
      .then((res) => res.json())
      .then((json) => setDownloads(Array.isArray(json) ? json : []))
      .catch((err) => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedDownload) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedDownload(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedDownload]);

  const categoryCounts = useMemo(() => {
    const counts = { Todos: downloads.length };
    for (const cat of CATEGORIES) {
      if (cat !== 'Todos') counts[cat] = 0;
    }
    for (const item of downloads) {
      if (item.category && counts[item.category] !== undefined) {
        counts[item.category] += 1;
      }
    }
    return counts;
  }, [downloads]);

  const filteredDownloads =
    selectedCategory === 'Todos'
      ? downloads
      : downloads.filter((d) => d.category === selectedCategory);

  const handleDownloadClick = async (item) => {
    const resolvedFileUrl = item.file_url
      ? item.file_url.startsWith('/')
        ? `${API_URL}${item.file_url}`
        : item.file_url
      : null;

    if (!resolvedFileUrl && item.external_url) {
      window.open(item.external_url, '_blank', 'noopener,noreferrer');
      fetch(`${API_URL}/api/downloads/${item.id}/track/`, { method: 'POST' }).catch(() => {});
      return;
    }

    if (!resolvedFileUrl || downloadStates[item.id] === 'loading') return;

    setDownloadStates((prev) => ({ ...prev, [item.id]: 'loading' }));

    try {
      const response = await fetch(resolvedFileUrl);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = item.file_name || 'descarga.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);

      setDownloadStates((prev) => ({ ...prev, [item.id]: 'done' }));
      setTimeout(() => {
        setDownloadStates((prev) => ({ ...prev, [item.id]: undefined }));
      }, 2600);

      fetch(`${API_URL}/api/downloads/${item.id}/track/`, { method: 'POST' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data.download_count === 'number') {
            setDownloads((prev) =>
              prev.map((d) => (d.id === item.id ? { ...d, download_count: data.download_count } : d))
            );
            setSelectedDownload((prev) =>
              prev && prev.id === item.id ? { ...prev, download_count: data.download_count } : prev
            );
          }
        })
        .catch(() => {});
    } catch (err) {
      console.error(err);
      setDownloadStates((prev) => ({ ...prev, [item.id]: 'error' }));
      setTimeout(() => {
        setDownloadStates((prev) => ({ ...prev, [item.id]: undefined }));
      }, 3000);
    }
  };

  const goHomeSection = (hash) => {
    setMobileMenuOpen(false);
    onNavigate(hash ? `/${hash}` : '/');
  };

  return (
    <div className="min-h-screen bg-[#060A12] text-slate-100 font-sans overflow-x-hidden selection:bg-[#00A2FF] selection:text-[#040810] relative flex flex-col">
      {/* NAVBAR */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#060A12]/88 backdrop-blur-md border-b border-white/10">
        <nav className="max-w-7xl mx-auto flex items-center justify-between px-5 md:px-10 h-[72px]">
          <button
            type="button"
            onClick={() => goHomeSection('')}
            className="flex items-center gap-3 cursor-pointer text-left"
          >
            <img src="/logo.png" alt="PizzIA Logo" className="w-9 h-9 object-contain" />
            <span className="font-display text-xl font-bold tracking-tight text-white">
              Pizz<span className="text-[#38BDF8]">IA</span>
            </span>
          </button>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <button onClick={() => goHomeSection('')} className="hover:text-white transition-colors cursor-pointer">
              Inicio
            </button>
            <button onClick={() => goHomeSection('#proyectos')} className="hover:text-white transition-colors cursor-pointer">
              Proyectos
            </button>
            <button onClick={() => goHomeSection('#clientes')} className="hover:text-white transition-colors cursor-pointer">
              Clientes
            </button>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-[#38BDF8] font-semibold cursor-pointer"
            >
              Descargas
            </button>
            <button onClick={() => goHomeSection('#contacto')} className="hover:text-white transition-colors cursor-pointer">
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

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#080D18] px-5 py-4 flex flex-col gap-2">
            <button onClick={() => goHomeSection('')} className="text-left py-2.5 px-3 rounded-lg text-slate-200 hover:bg-white/5 font-medium">
              Inicio
            </button>
            <button onClick={() => goHomeSection('#proyectos')} className="text-left py-2.5 px-3 rounded-lg text-slate-200 hover:bg-white/5 font-medium">
              Proyectos
            </button>
            <button onClick={() => goHomeSection('#clientes')} className="text-left py-2.5 px-3 rounded-lg text-slate-200 hover:bg-white/5 font-medium">
              Clientes
            </button>
            <button onClick={() => setMobileMenuOpen(false)} className="text-left py-2.5 px-3 rounded-lg bg-white/5 text-[#38BDF8] font-semibold">
              Descargas
            </button>
            <button onClick={() => goHomeSection('#contacto')} className="text-left py-2.5 px-3 rounded-lg text-slate-200 hover:bg-white/5 font-medium">
              Contacto
            </button>
          </div>
        )}
      </header>

      {/* HERO / HEADER */}
      <main className="flex-1 pt-28 pb-20 px-5 md:px-10">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#00A2FF]/35 bg-[#0D1422] text-[#38BDF8] text-xs font-mono font-medium tracking-wide mb-5">
              <span className="w-2 h-2 rounded-full bg-[#38BDF8]" />
              Recursos Públicos · PizzIA
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
              Centro de <span className="text-[#38BDF8]">Descargas</span>
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
              Herramientas, mods, utilidades y paquetes publicados por nuestro equipo para la comunidad, listos para descargar con guía de uso incluida.
            </p>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 mb-10">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              const count = categoryCounts[cat] ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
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

          {/* Downloads Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="bg-[#0D1422] border border-white/10 p-5 rounded-2xl h-96 animate-pulse flex flex-col"
                >
                  <div className="w-full aspect-video bg-slate-800/70 rounded-xl mb-5" />
                  <div className="h-5 bg-slate-800 rounded w-3/4 mb-3" />
                  <div className="h-4 bg-slate-800 rounded w-1/2 mb-5" />
                  <div className="h-10 bg-slate-800 rounded w-full mt-auto" />
                </div>
              ))}
            </div>
          ) : filteredDownloads.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDownloads.map((item) => {
                const hasDownload = Boolean(item.file_url || item.external_url);
                const dlState = downloadStates[item.id];
                return (
                  <article
                    key={item.id}
                    className="bg-[#0D1422] border border-white/10 rounded-2xl p-5 flex flex-col hover:border-[#00A2FF]/50 transition-colors"
                  >
                    <div
                      onClick={() => setSelectedDownload(item)}
                      className="w-full aspect-video bg-[#060A12] border border-white/10 mb-5 rounded-xl overflow-hidden relative cursor-pointer group"
                    >
                      {item.thumbnail_url ? (
                        <img
                          src={item.thumbnail_url}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs font-mono">
                          Sin vista previa
                        </div>
                      )}
                      {item.version && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#060A12]/90 backdrop-blur-md border border-white/15 text-[11px] font-mono text-[#38BDF8]">
                          {item.version}
                        </span>
                      )}
                      {item.file_size_label && (
                        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-[#060A12]/90 backdrop-blur-md border border-white/15 text-[11px] font-mono text-slate-100">
                          {item.file_size_label}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 mb-2 text-[11px] font-mono">
                      <span className="text-[#38BDF8] truncate">{item.category}</span>
                      <span className="text-slate-400 shrink-0">
                        {item.download_count} descargas
                      </span>
                    </div>

                    <h2
                      onClick={() => setSelectedDownload(item)}
                      className="font-display text-lg font-bold text-white hover:text-[#38BDF8] transition-colors mb-2 leading-snug cursor-pointer"
                    >
                      {item.title}
                    </h2>

                    <p className="text-slate-300 text-sm mb-4 line-clamp-3 leading-relaxed flex-1">
                      {item.summary}
                    </p>

                    {item.requirements && (
                      <p className="text-xs font-mono text-slate-400 bg-[#060A12] border border-white/8 rounded-lg px-3 py-2 mb-5">
                        {item.requirements}
                      </p>
                    )}

                    <div className="mt-auto flex items-center gap-2.5 pt-3 border-t border-white/10">
                      {hasDownload && (
                        <button
                          type="button"
                          disabled={dlState === 'loading'}
                          onClick={() => handleDownloadClick(item)}
                          className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 font-bold rounded-xl transition-colors text-xs uppercase tracking-wider cursor-pointer disabled:cursor-wait ${
                            dlState === 'done'
                              ? 'bg-emerald-500 text-[#040810]'
                              : dlState === 'error'
                                ? 'bg-rose-500 text-white'
                                : 'bg-[#00A2FF] text-[#040810] hover:bg-[#38BDF8] disabled:opacity-80'
                          }`}
                        >
                          {dlState === 'loading' ? (
                            <>
                              <svg className="w-4 h-4 animate-spin shrink-0" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                                <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v3a5 5 0 0 0-5 5H4Z" />
                              </svg>
                              Preparando...
                            </>
                          ) : dlState === 'done' ? (
                            <>
                              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                              </svg>
                              Descargado
                            </>
                          ) : dlState === 'error' ? (
                            'Error, reintentar'
                          ) : (
                            <>
                              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                              </svg>
                              Descargar
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedDownload(item)}
                        className="px-4 py-2.5 border border-white/15 bg-[#060A12] text-slate-200 hover:border-[#00A2FF] hover:text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Instrucciones
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-[#0D1422] border border-white/10 rounded-2xl p-10 text-center max-w-2xl mx-auto">
              <p className="font-display text-xl font-bold text-white mb-2">
                No hay descargas publicadas en &ldquo;{selectedCategory}&rdquo;
              </p>
              <p className="text-slate-300 text-sm mb-6">
                Prueba seleccionando otra categoría o vuelve a ver todas las descargas disponibles.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('Todos')}
                className="px-4 py-2.5 rounded-lg bg-[#00A2FF] text-[#040810] font-bold text-xs cursor-pointer"
              >
                Ver todas las descargas
              </button>
            </div>
          )}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="pt-12 pb-24 px-5 md:px-10 bg-[#090E1A] border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="PizzIA Logo" className="w-7 h-7 object-contain" />
            <span className="font-display text-lg font-bold text-white">
              Pizz<span className="text-[#38BDF8]">IA</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
            <a href={`mailto:${EMAIL_ADDRESS}`} className="hover:text-white transition-colors">
              {EMAIL_ADDRESS}
            </a>
            <span>·</span>
            <a href={PHONE_HREF} className="hover:text-white transition-colors">
              {PHONE_DISPLAY}
            </a>
            <span>·</span>
            <span>© {new Date().getFullYear()} PizzIA</span>
          </div>
        </div>
      </footer>

      {/* FLOATING WHATSAPP */}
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

      {/* MODAL DE INSTRUCCIONES */}
      {selectedDownload && (
        <div
          onClick={() => setSelectedDownload(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#0D1422] border border-white/15 rounded-2xl shadow-2xl p-6 md:p-10 scrollbar-hide"
          >
            <button
              type="button"
              onClick={() => setSelectedDownload(null)}
              aria-label="Cerrar detalle de descarga"
              className="absolute top-5 right-5 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors cursor-pointer"
            >
              <span>ESC</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="flex flex-col md:flex-row gap-6 items-start mt-2 mb-6">
              {selectedDownload.thumbnail_url && (
                <div className="w-full md:w-72 shrink-0 aspect-video rounded-xl overflow-hidden border border-white/10 bg-[#060A12]">
                  <img
                    src={selectedDownload.thumbnail_url}
                    alt={selectedDownload.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="flex-1 min-w-0 pr-12">
                <p className="text-[#38BDF8] text-xs font-mono uppercase tracking-[0.18em] mb-2">
                  {selectedDownload.category}
                </p>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white leading-tight mb-4">
                  {selectedDownload.title}
                </h2>
                <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-300 mb-5">
                  {selectedDownload.version && <span>Versión: <strong className="text-white">{selectedDownload.version}</strong></span>}
                  {selectedDownload.file_size_label && <span>Tamaño: <strong className="text-white">{selectedDownload.file_size_label}</strong></span>}
                  <span>Descargas: <strong className="text-[#38BDF8]">{selectedDownload.download_count}</strong></span>
                </div>

                {(selectedDownload.file_url || selectedDownload.external_url) && (
                  <button
                    type="button"
                    disabled={downloadStates[selectedDownload.id] === 'loading'}
                    onClick={() => handleDownloadClick(selectedDownload)}
                    className={`inline-flex items-center gap-2.5 px-6 py-3 font-bold rounded-xl transition-colors text-xs uppercase tracking-wider cursor-pointer disabled:cursor-wait ${
                      downloadStates[selectedDownload.id] === 'done'
                        ? 'bg-emerald-500 text-[#040810]'
                        : downloadStates[selectedDownload.id] === 'error'
                          ? 'bg-rose-500 text-white'
                          : 'bg-[#00A2FF] text-[#040810] hover:bg-[#38BDF8] disabled:opacity-80'
                    }`}
                  >
                    {downloadStates[selectedDownload.id] === 'loading' ? (
                      <>
                        <svg className="w-4 h-4 animate-spin shrink-0" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                          <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v3a5 5 0 0 0-5 5H4Z" />
                        </svg>
                        Preparando descarga...
                      </>
                    ) : downloadStates[selectedDownload.id] === 'done' ? (
                      <>
                        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                        </svg>
                        Descarga completada
                      </>
                    ) : downloadStates[selectedDownload.id] === 'error' ? (
                      'Error al descargar, reintentar'
                    ) : (
                      <>
                        <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                        </svg>
                        Descargar {selectedDownload.file_name || 'archivo'}
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {selectedDownload.requirements && (
              <div className="bg-[#060A12] border border-white/10 rounded-xl p-4 mb-6">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1">Requisitos</p>
                <p className="text-sm text-slate-200">{selectedDownload.requirements}</p>
              </div>
            )}

            {selectedDownload.description && (
              <div className="border-t border-white/10 pt-6">
                <h3 className="text-[#38BDF8] text-xs font-mono uppercase tracking-[0.15em] mb-3">
                  Guía de instalación y uso
                </h3>
                <p className="text-slate-200 text-sm md:text-base leading-relaxed whitespace-pre-wrap">
                  {selectedDownload.description}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
