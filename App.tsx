import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type { PageRoute, PortalPublicData } from './types';
import { fetchPortalData } from './lib/api';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';
import { HomePage } from './pages/HomePage';
import { HeritagePage } from './pages/HeritagePage';
import { ProfilePage } from './pages/ProfilePage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

function readRouteFromHash(): PageRoute {
  const hash = window.location.hash.replace('#', '').trim();
  if (hash === 'religi' || hash === 'profil' || hash === 'kontak' || hash === 'admin') {
    return hash;
  }
  return 'beranda';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(readRouteFromHash);
  const [portalData, setPortalData] = useState<PortalPublicData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [largeText, setLargeText] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sidokerto_large_text') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText);
    try {
      localStorage.setItem('sidokerto_large_text', largeText ? '1' : '0');
    } catch {
      // ignore storage failure
    }
  }, [largeText]);

  const loadPortal = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchPortalData();
      setPortalData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data portal desa.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortal();
  }, [loadPortal]);

  useEffect(() => {
    const onHashChange = () => setRoute(readRouteFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (next: PageRoute) => {
    setRoute(next);
    window.location.hash = next;
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F7F8F6] text-[#181A18] overflow-x-clip">
        <Header
          currentRoute={route}
          onNavigate={navigate}
          onOpenAi={() => setAiOpen(true)}
        />

        <main className="flex-1">
          {loading ? (
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-24 text-center space-y-3">
              <p className="font-display text-xl text-[#181A18]">
                Memuat Portal Informasi Desa Sidokerto...
              </p>
              <p className="text-xs text-stone-500">
                Kecamatan Buduran, Kabupaten Sidoarjo, Jawa Timur
              </p>
            </div>
          ) : error || !portalData ? (
            <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
              <p className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg p-4">
                {error || 'Data portal tidak tersedia.'}
              </p>
              <button
                type="button"
                onClick={loadPortal}
                className="px-4 py-2 rounded-md bg-[#1B3B2B] text-[#F7F8F6] text-xs font-semibold cursor-pointer"
              >
                Muat Ulang Data
              </button>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={route}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                {route === 'beranda' && (
                  <HomePage
                    data={portalData}
                    onNavigate={navigate}
                    onOpenAi={() => setAiOpen(true)}
                    largeText={largeText}
                    onToggleLargeText={setLargeText}
                  />
                )}
                {route === 'religi' && (
                  <HeritagePage data={portalData} onOpenAi={() => setAiOpen(true)} />
                )}
                {route === 'profil' && (
                  <ProfilePage data={portalData} onNavigate={navigate} />
                )}
                {route === 'kontak' && (
                  <ContactPage data={portalData} onOpenAi={() => setAiOpen(true)} />
                )}
                {route === 'admin' && <AdminPage data={portalData} onRefresh={loadPortal} />}
              </motion.div>
            </AnimatePresence>
          )}
        </main>

        {portalData && (
          <Footer
            profile={portalData.profile}
            onNavigate={navigate}
            largeText={largeText}
            onToggleLargeText={setLargeText}
          />
        )}

        <AiAssistantDrawer open={aiOpen} onOpenChange={setAiOpen} />
      </div>
    </MotionConfig>
  );
}
