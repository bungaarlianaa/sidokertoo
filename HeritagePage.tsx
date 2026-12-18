import { useState } from 'react';
import { ExternalLink, MapPin, MessageSquareText, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { GalleryItem, PortalPublicData } from '../types';
import { ResilientImage } from '../components/ResilientImage';
import { SmoothHeroItem, SmoothReveal } from '../components/MotionPrimitives';

interface HeritagePageProps {
  data: PortalPublicData;
  onOpenAi: () => void;
}

export function HeritagePage({ data, onOpenAi }: HeritagePageProps) {
  const { heritage, profile } = data;
  const [activeRouteId, setActiveRouteId] = useState<string>(heritage.routes[0]?.id ?? '');
  const [galleryCategory, setGalleryCategory] = useState<string>('Semua');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const selectedRoute = heritage.routes.find((r) => r.id === activeRouteId) ?? heritage.routes[0];
  const categories = ['Semua', 'Cagar Budaya', 'Fasilitas Peziarah', 'Arsip Sejarah', 'Pemerintahan', 'Dokumentasi Kegiatan'];
  const filteredGallery =
    galleryCategory === 'Semua'
      ? heritage.gallery
      : heritage.gallery.filter((g) => g.category === galleryCategory);

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    profile.maps.makamQuery,
  )}`;

  return (
    <div className="space-y-16 lg:space-y-20 pb-8">
      {/* 1. Editorial Header & Operational Ribbon on Crisp Gallery White */}
      <section className="bg-white border-b border-stone-200/90">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 lg:pt-12 pb-10 space-y-6">
          <SmoothHeroItem delay={0.04}>
            <div className="space-y-3 max-w-3xl">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#8C4A27]">
                Pusaka Religi &amp; Sejarah · Dusun Sono, Desa Sidokerto, Buduran, Sidoarjo
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#181A18] leading-tight">
                {heritage.title}
              </h1>
              <p className="text-lg text-stone-700 leading-relaxed">
                {heritage.subtitle}
              </p>
            </div>
          </SmoothHeroItem>

          <SmoothHeroItem delay={0.1}>
            <div className="border-y border-stone-200 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-stone-700">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span>
                  <strong className="font-semibold text-[#181A18]">Waktu Ziarah:</strong> {heritage.visitingHours}
                </span>
                <span aria-hidden="true" className="text-stone-400">·</span>
                <span>
                  <strong className="font-semibold text-[#181A18]">Tiket Masuk:</strong> Gratis / Terbuka untuk Umum
                </span>
              </div>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#1B3B2B] hover:underline underline-offset-4 whitespace-nowrap"
              >
                <MapPin className="w-4 h-4" />
                <span>Buka Lokasi di Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </SmoothHeroItem>

          <SmoothHeroItem delay={0.16}>
            <figure>
              <div className="aspect-[16/9] max-h-[560px] w-full rounded-xl overflow-hidden border border-stone-200 bg-[#EDF1EE]">
                <ResilientImage
                  src={heritage.heroImageUrl}
                  alt="Gerbang Bata Ekspos Cagar Budaya Kompleks Makam Aulia Sono di Desa Sidokerto"
                  className="w-full h-full object-cover object-[50%_42%]"
                  fallbackTitle="Kompleks Makam Aulia Sono, Dusun Sono"
                />
              </div>
              <figcaption className="text-xs font-serif italic text-stone-500 mt-2.5">
                Fig. 1 — Gerbang bata ekspos Kompleks Makam Aulia Sono di Dusun Sono, Desa Sidokerto, Kecamatan Buduran, Kabupaten Sidoarjo.
              </figcaption>
            </figure>
          </SmoothHeroItem>
        </div>
      </section>

      {/* 2. Asymmetric 70/30 Editorial History & Margin Notes */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <SmoothReveal className="lg:col-span-8">
            <article className="space-y-6 max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181A18]">
                Jejak Pondok Pesantren Ummul Ulum &amp; KH. Muhayyin
              </h2>

              <p className="text-base sm:text-[17px] text-stone-800 leading-[1.8] first-letter:text-5xl first-letter:font-display first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#1B3B2B]">
                {heritage.openingDropCap}
              </p>

              {heritage.narrativeParagraphs.map((para, idx) => (
                <p key={idx} className="text-base sm:text-[17px] text-stone-700 leading-[1.8]">
                  {para}
                </p>
              ))}

              <blockquote className="my-8 py-6 border-y border-stone-300 text-center space-y-2">
                <p className="font-display italic text-xl sm:text-2xl text-[#181A18] leading-relaxed">
                  “{heritage.pullQuote}”
                </p>
                <footer className="text-xs tracking-wide text-stone-500">
                  — {heritage.pullQuoteAttribution}
                </footer>
              </blockquote>

              <div className="space-y-3 pt-2">
                <h3 className="font-display text-xl font-semibold text-[#181A18]">
                  Revitalisasi Cagar Budaya &amp; Penataan Kawasan
                </h3>
                <p className="text-base text-stone-700 leading-[1.8]">
                  {heritage.revitalizationNote}
                </p>
              </div>
            </article>
          </SmoothReveal>

          {/* Right Margin Rail */}
          <SmoothReveal delay={0.1} className="lg:col-span-4 space-y-6">
            <div className="bg-[#EEF1EE] border border-stone-200 rounded-xl p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-[#181A18]">
                Ringkasan Arsip Situs
              </h3>
              <dl className="divide-y divide-stone-300/70 text-sm">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-stone-500">Nama Situs</dt>
                  <dd className="font-medium text-right text-[#181A18]">Makam Aulia Sono</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-stone-500">Tokoh Utama</dt>
                  <dd className="font-medium text-right text-[#181A18]">KH. Muhayyin &amp; Dzurriyah</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-stone-500">Lokasi Administratif</dt>
                  <dd className="font-medium text-right text-[#181A18]">Dusun Sono, Sidokerto, Buduran</dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-stone-500">Status Situs</dt>
                  <dd className="font-medium text-right text-[#181A18]">
                    Cagar Budaya Kab. Sidoarjo (2023)
                  </dd>
                </div>
              </dl>
            </div>

            <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4 shadow-xs">
              <h3 className="font-display text-lg font-semibold text-[#181A18]">
                Adab &amp; Tata Tertib Peziarah
              </h3>
              <ul className="space-y-3 text-sm text-stone-700">
                {heritage.etiquetteRules.map((rule, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#8C4A27] mt-0.5">
                      {String(i + 1).padStart(2, '0')}.
                    </span>
                    <span className="leading-relaxed">{rule}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 border-t border-stone-200">
                <button
                  type="button"
                  onClick={onOpenAi}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#1B3B2B] text-white text-xs font-semibold hover:bg-[#142D20] transition-colors cursor-pointer"
                >
                  <MessageSquareText className="w-4 h-4" />
                  <span>Tanya Asisten Pemandu Ziarah</span>
                </button>
              </div>
            </div>
          </SmoothReveal>
        </div>
      </section>

      {/* 3. Tokoh Ulama yang Dimakamkan (Deep Forest-Emerald Archival Band) */}
      <section className="bg-[#142E22] text-[#F7F8F6] py-14 border-y border-[#244736]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <SmoothReveal>
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#E0AA7A]">
                Silsilah &amp; Tokoh Utama
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                Para Muassis &amp; Ulama di Kompleks Makam Aulia Sono
              </h2>
            </div>
          </SmoothReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {heritage.figures.map((fig, idx) => (
              <SmoothReveal key={fig.id} delay={0.05 * (idx + 1)}>
                <div className="h-full bg-[#1B3B2B] border border-white/15 rounded-xl p-6 space-y-2.5 hover:border-[#E0AA7A]/50 transition-colors duration-150">
                  <p className="text-xs text-[#E0AA7A] font-semibold">{fig.era}</p>
                  <h3 className="font-display text-xl font-semibold text-white">
                    {fig.name}
                  </h3>
                  <p className="text-xs font-medium text-[#B9CBBF]">{fig.relation}</p>
                  <p className="text-sm text-[#DCE5DF] leading-relaxed pt-1">
                    {fig.description}
                  </p>
                </div>
              </SmoothReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Panduan & Peta Akses Peziarah Luar Kota */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
        <SmoothReveal>
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#8C4A27]">
              Panduan Akses Peziarah Luar Kota
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181A18]">
              Rute Menuju Makam Aulia Sono (Buduran, Sidoarjo)
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Penting bagi peziarah luar daerah: pastikan titik tujuan pada aplikasi navigasi tertulis <strong>Desa Sidokerto, Kecamatan Buduran, Kabupaten Sidoarjo</strong> agar tidak tertukar dengan Desa Sidokerto di Kabupaten Jombang.
            </p>
          </div>
        </SmoothReveal>

        <div className="flex flex-wrap gap-1.5 p-1 bg-[#EEF1EE] border border-stone-200 rounded-lg w-fit">
          {heritage.routes.map((route) => {
            const active = selectedRoute?.id === route.id;
            return (
              <button
                key={route.id}
                type="button"
                onClick={() => setActiveRouteId(route.id)}
                className={`relative px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  active ? 'text-[#1B3B2B]' : 'text-stone-600 hover:text-[#181A18]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="heritage-route-tab"
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 bg-white rounded-md shadow-xs"
                  />
                )}
                <span className="relative z-10">{route.origin}</span>
              </button>
            );
          })}
        </div>

        {selectedRoute && (
          <motion.div
            key={selectedRoute.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-white border border-stone-200 rounded-xl p-6 sm:p-8 shadow-xs"
          >
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500">
                <span className="font-semibold text-[#1B3B2B]">Estimasi Tempuh: {selectedRoute.duration}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Jarak: {selectedRoute.distance}</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[#181A18]">
                {selectedRoute.origin}
              </h3>
              <ol className="space-y-3 pt-2">
                {selectedRoute.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-stone-700 leading-relaxed">
                    <span className="font-mono text-xs font-semibold text-[#8C4A27] mt-1 shrink-0">
                      0{i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <div className="aspect-[16/11] rounded-lg overflow-hidden border border-stone-200 bg-[#EDF1EE]">
                <iframe
                  title="Peta Makam Aulia Sono Desa Sidokerto Buduran Sidoarjo"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(profile.maps.makamQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-stone-300 bg-[#F7F8F6] text-xs font-semibold text-[#181A18] hover:bg-[#EDF3EF] transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#8C4A27]" />
                <span>Navigasi Langsung via Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </motion.div>
        )}
      </section>

      {/* 5. Galeri Foto & Arsip */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
        <SmoothReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-5">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#1B3B2B]">
                Dokumentasi &amp; Katalog Visual
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181A18]">
                Galeri Foto &amp; Arsip Sidokerto
              </h2>
            </div>

            <div className="flex flex-wrap gap-1 p-1 bg-[#EEF1EE] border border-stone-200 rounded-lg">
              {categories.map((cat) => {
                const active = galleryCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGalleryCategory(cat)}
                    className={`relative px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      active ? 'text-[#1B3B2B] font-semibold' : 'text-stone-600 hover:text-[#181A18]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="gallery-cat-tab"
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 bg-white rounded-md shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </SmoothReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredGallery.map((item, idx) => (
            <SmoothReveal key={item.id} delay={0.04 * (idx + 1)}>
              <figure
                onClick={() => setLightboxItem(item)}
                className="group h-full bg-white border border-stone-200 rounded-xl overflow-hidden cursor-pointer hover:border-[#1B3B2B]/40 hover:shadow-sm transition-all duration-150"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EDF1EE]">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    fallbackTitle={item.title}
                  />
                </div>
                <figcaption className="p-4 space-y-1.5">
                  <p className="text-[11px] font-mono text-stone-500">
                    {item.accessionCode} · {item.dateLabel}
                  </p>
                  <h3 className="font-display text-base font-semibold text-[#181A18] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
                    {item.caption}
                  </p>
                </figcaption>
              </figure>
            </SmoothReveal>
          ))}
        </div>
      </section>

      {/* Lightbox Viewer */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
            onClick={() => setLightboxItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-stone-200 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="aspect-[16/10] bg-[#141715]">
                <ResilientImage
                  src={lightboxItem.imageUrl}
                  alt={lightboxItem.title}
                  className="w-full h-full object-contain"
                  fallbackTitle={lightboxItem.title}
                />
              </div>
              <div className="p-6 flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-mono text-stone-500">
                    {lightboxItem.accessionCode} · {lightboxItem.dateLabel}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#181A18]">
                    {lightboxItem.title}
                  </h3>
                  <p className="text-sm text-stone-700 leading-relaxed">{lightboxItem.caption}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxItem(null)}
                  aria-label="Tutup tampilan arsip"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-md text-stone-600 hover:bg-stone-100 shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
