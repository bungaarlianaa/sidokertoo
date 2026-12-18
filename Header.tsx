import { useState } from 'react';
import { ArrowLeft, Lock, Menu, MessageSquareText, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { PageRoute } from '../types';
import { SidoarjoEmblem } from './SidoarjoEmblem';

interface HeaderProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onOpenAi: () => void;
}

const NAV_ITEMS: Array<{ route: PageRoute; label: string }> = [
  { route: 'beranda', label: 'Beranda' },
  { route: 'religi', label: 'Jelajah Religi' },
  { route: 'profil', label: 'Profil Desa' },
  { route: 'kontak', label: 'Kontak & Layanan' },
];

export function Header({ currentRoute, onNavigate, onOpenAi }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: PageRoute) => {
    onNavigate(route);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/90">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Official Sidoarjo emblem + single-line wordmark */}
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            handleNav('beranda');
          }}
          className="inline-flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight text-[#181A18] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B2B] rounded-sm"
        >
          <SidoarjoEmblem className="w-8 h-8 shrink-0" alt="Lambang Kabupaten Sidoarjo" />
          <span>Desa Sidokerto</span>
        </a>

        {/* Zone 2: 4 concise single-line nav links with smooth sliding indicator */}
        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={`#${item.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.route);
                }}
                className={`relative text-sm font-medium whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B2B] ${
                  active ? 'text-[#1B3B2B] font-semibold' : 'text-stone-600 hover:text-[#181A18]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="header-nav-underline"
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[#1B3B2B] rounded-full"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Public primary action + discreet quiet padlock icon button for operator access */}
        <div className="flex items-center gap-2 shrink-0">
          {currentRoute === 'admin' ? (
            <button
              type="button"
              onClick={() => handleNav('beranda')}
              className="hidden md:inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold tracking-wide rounded-md border border-stone-300 bg-[#F7F8F6] text-[#181A18] hover:bg-[#EDF3EF] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Beranda</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAi}
              className="hidden md:inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold tracking-wide rounded-md bg-[#1B3B2B] text-white hover:bg-[#142D20] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B3B2B]"
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              <span>Tanya Asisten</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNav('admin')}
            title="Akses Operator Desa"
            aria-label="Akses Operator Desa"
            className={`inline-flex items-center justify-center w-9 h-9 rounded-md transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B2B] ${
              currentRoute === 'admin'
                ? 'bg-[#FBF3EC] text-[#8C4A27]'
                : 'text-stone-400 hover:text-[#1B3B2B] hover:bg-stone-100'
            }`}
          >
            <Lock className="w-4 h-4" />
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[#181A18] hover:bg-stone-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Smooth Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-1 shadow-lg"
          >
            {NAV_ITEMS.map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`w-full text-left px-3 py-3 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                    active ? 'bg-[#EDF3EF] text-[#1B3B2B] font-semibold' : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="pt-2 border-t border-stone-200 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAi();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-md bg-[#1B3B2B] text-white cursor-pointer"
              >
                <MessageSquareText className="w-4 h-4" />
                <span>Tanya Asisten Desa 24 Jam</span>
              </button>
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-stone-500 hover:text-[#1B3B2B] rounded-md cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Akses Operator Desa</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
