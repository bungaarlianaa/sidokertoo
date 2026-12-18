import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Building2,
  Compass,
  FileText,
  Landmark,
  MapPin,
  MessageSquareText,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { AnnouncementItem, PageRoute, PortalPublicData } from '../types';
import { ResilientImage } from '../components/ResilientImage';
import { SidoarjoEmblem } from '../components/SidoarjoEmblem';
import { SmoothHeroItem, SmoothReveal } from '../components/MotionPrimitives';

interface HomePageProps {
  data: PortalPublicData;
  onNavigate: (route: PageRoute) => void;
  onOpenAi: () => void;
  largeText?: boolean;
  onToggleLargeText?: (large: boolean) => void;
}

const DUSUN_COLORS = {
  sono: { fill: '#F6A04D', stroke: '#D9822B' },
  klanggri: { fill: '#6FBF73', stroke: '#3E9B4F' },
  tlogo: { fill: '#6BA8F0', stroke: '#3B7DD8' },
} as const;

// Menghapus tanda kurung pada teks rincian wilayah: "A (B)" -> "A, B"
const noParen = (t: string) =>
  t.replace(/\s*\(([^)]*)\)/g, (_m, inner: string) => `, ${inner}`).trim();

export function HomePage({
  data,
  onNavigate,
  onOpenAi,
  largeText = false,
  onToggleLargeText,
}: HomePageProps) {
  const { profile, stats, heritage, announcements } = data;
  const [selectedDusunId, setSelectedDusunId] = useState<string>(stats.dusunList[0]?.id ?? '');
  const [activeAnnouncement, setActiveAnnouncement] = useState<AnnouncementItem | null>(null);

  const activeDusun = stats.dusunList.find((d) => d.id === selectedDusunId) ?? stats.dusunList[0];

  const go = (route: PageRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToStats = () => {
    const el = document.getElementById('statistik-desa');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activeDusunKey = (activeDusun?.name ?? '').toLowerCase();

  return (
    <div className="space-y-16 lg:space-y-20 pb-8">
      {/* 1. Hero Section on Crisp Gallery White + 4-Tile Quick Navigation */}
      <section className="bg-white border-b border-stone-200/90">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-10 lg:pt-14 pb-10 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Typographic Authority & Primary CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <SmoothHeroItem delay={0.04}>
                <div className="inline-flex items-center gap-3.5">
                  <SidoarjoEmblem className="w-11 h-11 shrink-0" alt="Lambang Kabupaten Sidoarjo" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold tracking-widest uppercase text-[#8C4A27]">
                      Portal Resmi · Kode Desa <span className="font-mono">{profile.kemendagriCode}</span> · Kode Pos {profile.postalCode}
                    </p>
                    <p className="text-xs text-stone-600">
                      Pemerintah Desa Sidokerto · Kabupaten Sidoarjo, Jawa Timur
                    </p>
                  </div>
                </div>
              </SmoothHeroItem>

              <SmoothHeroItem delay={0.1}>
                <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-semibold tracking-tight text-[#181A18] leading-[1.12]">
                  {profile.tagline}
                </h1>
              </SmoothHeroItem>

              <SmoothHeroItem delay={0.16}>
                <p className="text-base sm:text-lg text-stone-700 leading-relaxed max-w-2xl">
                  {profile.heroDescription}
                </p>
              </SmoothHeroItem>

              <SmoothHeroItem delay={0.22}>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => go('religi')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#1B3B2B] text-white text-sm font-semibold hover:bg-[#142D20] transition-colors duration-150 whitespace-nowrap cursor-pointer shadow-xs"
                  >
                    <span>Jelajah Makam Aulia Sono</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenAi}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-md border border-stone-300 bg-[#F7F8F6] text-[#181A18] text-sm font-medium hover:bg-[#EDF3EF] hover:border-[#1B3B2B]/40 transition-colors duration-150 whitespace-nowrap cursor-pointer"
                  >
                    <MessageSquareText className="w-4 h-4 text-[#1B3B2B]" />
                    <span>Tanya Asisten Desa 24 Jam</span>
                  </button>
                </div>
              </SmoothHeroItem>
            </div>

            {/* Right: 4-Tile Quick Wayfinding Grid ("biar pengunjung langsung paham ke mana") */}
            <SmoothHeroItem delay={0.18} className="lg:col-span-5">
              <div className="bg-[#F7F8F6] border border-stone-200 rounded-xl p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2 px-1">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#1B3B2B]">
                    Akses Cepat Layanan Portal
                  </p>
                  <span className="text-[11px] text-stone-500">Pilih menu tujuan</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    onClick={scrollToStats}
                    className="group w-full text-left bg-white border border-stone-200 hover:border-[#1B3B2B]/45 hover:shadow-sm rounded-lg p-3.5 flex items-center justify-between gap-3 transition-all duration-150 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-md bg-[#EDF3EF] text-[#1B3B2B] flex items-center justify-center shrink-0">
                        <BarChart3 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#181A18] truncate">
                          Statistik &amp; Peta Dusun
                        </p>
                        <p className="text-xs text-stone-500 truncate">
                          {stats.totalDusun} Dusun · {stats.totalRw} RW · {stats.totalRt} RT &amp; Batas Desa
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-[#1B3B2B] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => go('religi')}
                    className="group w-full text-left bg-white border border-stone-200 hover:border-[#8C4A27]/45 hover:shadow-sm rounded-lg p-3.5 flex items-center justify-between gap-3 transition-all duration-150 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-md bg-[#FBF3EC] text-[#8C4A27] flex items-center justify-center shrink-0">
                        <Landmark className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#181A18] truncate">
                          Ziarah Makam Aulia Sono
                        </p>
                        <p className="text-xs text-stone-500 truncate">
                          Sejarah KH. Muhayyin, rute tol &amp; galeri
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-[#8C4A27] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => go('profil')}
                    className="group w-full text-left bg-white border border-stone-200 hover:border-[#1B3B2B]/45 hover:shadow-sm rounded-lg p-3.5 flex items-center justify-between gap-3 transition-all duration-150 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-md bg-[#EDF3EF] text-[#1B3B2B] flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#181A18] truncate">
                          Visi &amp; Perangkat Desa
                        </p>
                        <p className="text-xs text-stone-500 truncate">
                          Profil pemerintahan, visi-misi &amp; SOTK
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-[#1B3B2B] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => go('kontak')}
                    className="group w-full text-left bg-white border border-stone-200 hover:border-[#1B3B2B]/45 hover:shadow-sm rounded-lg p-3.5 flex items-center justify-between gap-3 transition-all duration-150 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-md bg-[#EDF3EF] text-[#1B3B2B] flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#181A18] truncate">
                          Pengajuan Surat &amp; Kontak
                        </p>
                        <p className="text-xs text-stone-500 truncate">
                          Balai Desa, SIPRAJA &amp; PLAVON Dukcapil
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-[#1B3B2B] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>
                </div>
              </div>
            </SmoothHeroItem>
          </div>

          {/* Operational Ribbon + Senior-Friendly Font Switcher */}
          <SmoothHeroItem delay={0.28}>
            <div className="pt-5 border-t border-stone-200 text-xs text-stone-600 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <span className="font-medium text-stone-800">{profile.officeAddress}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.officeHours}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-stone-800">{profile.phone}</span>
              </div>
              {onToggleLargeText && (
                <div
                  className="inline-flex items-center gap-1 bg-[#F7F8F6] border border-stone-300 rounded-md p-0.5 shrink-0"
                  role="group"
                  aria-label="Pengaturan ukuran huruf"
                >
                  <span className="text-[11px] text-stone-600 pl-2 pr-1">Teks Nyaman:</span>
                  <button
                    type="button"
                    onClick={() => onToggleLargeText(false)}
                    aria-pressed={!largeText}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer ${
                      !largeText ? 'bg-[#1B3B2B] text-white shadow-xs' : 'text-stone-600 hover:text-[#181A18]'
                    }`}
                  >
                    Standar
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleLargeText(true)}
                    aria-pressed={largeText}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer ${
                      largeText ? 'bg-[#1B3B2B] text-white shadow-xs' : 'text-stone-600 hover:text-[#181A18]'
                    }`}
                  >
                    Besar
                  </button>
                </div>
              )}
            </div>
          </SmoothHeroItem>
        </div>
      </section>

      {/* 1B. Sambutan Kepala Desa Sidokerto */}
      <section aria-labelledby="sambutan-heading" className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <SmoothReveal>
          <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xs">
            <div className="lg:col-span-4">
              {profile.leaderPhotoUrl ? (
                <div className="aspect-[4/5] max-w-[260px] mx-auto lg:mx-0 rounded-xl overflow-hidden border border-stone-200 bg-[#EDF1EE]">
                  <ResilientImage
                    src={profile.leaderPhotoUrl}
                    alt={`${profile.leaderName} — ${profile.leaderTitle}`}
                    className="w-full h-full object-cover object-top"
                    fallbackTitle={profile.leaderName}
                  />
                </div>
              ) : (
                <div className="aspect-[4/5] max-w-[260px] mx-auto lg:mx-0 rounded-xl border border-stone-200 bg-[#EDF1EE] p-6 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-20 h-20 rounded-full bg-white border border-stone-200 flex items-center justify-center shadow-xs">
                    <SidoarjoEmblem className="w-14 h-14" alt="Lambang Kabupaten Sidoarjo" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-[#8C4A27]">
                      Pemerintah Desa Sidokerto
                    </p>
                    <p className="font-display text-xl font-semibold text-[#181A18]">
                      {profile.leaderName}
                    </p>
                    <p className="text-xs text-stone-600">{profile.leaderTitle}</p>
                  </div>
                  <p className="text-[11px] text-stone-500 leading-relaxed pt-2 border-t border-stone-300/70">
                    Pemerintah Desa Sidokerto · Kecamatan Buduran, Kabupaten Sidoarjo
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#8C4A27]">
                  Sambutan Pimpinan Desa
                </p>
                <h2 id="sambutan-heading" className="font-display text-2xl sm:text-3xl font-semibold text-[#181A18]">
                  Sambutan Kepala Desa Sidokerto
                </h2>
              </div>
              <p className="text-base text-stone-700 leading-[1.8] whitespace-pre-line">
                {profile.leaderGreeting}
              </p>
              <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-semibold text-[#181A18]">
                    {profile.leaderName}
                  </p>
                  <p className="text-xs text-stone-600">{profile.leaderTitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => go('profil')}
                  className="text-sm font-semibold text-[#1B3B2B] hover:underline underline-offset-4 self-start sm:self-auto cursor-pointer"
                >
                  Lihat Struktur Pemerintahan Desa →
                </button>
              </div>
            </div>
          </div>
        </SmoothReveal>
      </section>

      {/* 2. Modul Statistik Wilayah Aktif & Peta Sebaran Dusun (Soft Mineral Stone Band) */}
      <section
        id="statistik-desa"
        aria-labelledby="statistik-heading"
        className="border-y border-stone-200/90 bg-[#EEF1EE] py-14 scroll-mt-20"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
          <SmoothReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#1B3B2B]">
                  01. Data Dasar Terpadu Wilayah
                </p>
                <h2 id="statistik-heading" className="font-display text-2xl sm:text-3xl font-semibold text-[#181A18]">
                  Statistik Wilayah Aktif &amp; Pembagian Dusun
                </h2>
                <p className="text-sm text-stone-600 leading-relaxed">
                  {stats.statsStatusNote}
                </p>
              </div>
              <div className="text-xs font-medium text-stone-600 shrink-0 bg-white border border-stone-200 rounded-md px-3 py-1.5">
                Pembaruan: <span className="text-[#181A18]">{stats.lastValidatedAt}</span>
              </div>
            </div>
          </SmoothReveal>

          {/* 4-column Crisp White KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <SmoothReveal delay={0.04}>
              <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-1.5 h-full hover:-translate-y-0.5 hover:border-[#1B3B2B]/35 hover:shadow-sm transition-all duration-150">
                <p className="text-xs font-medium text-stone-500">Jumlah Dusun</p>
                <p className="font-mono tabular-nums text-3xl font-semibold text-[#1B3B2B]">
                  {stats.totalDusun}
                </p>
                <p className="text-xs text-stone-600">Sono · Klanggri · Tlogo</p>
              </div>
            </SmoothReveal>

            <SmoothReveal delay={0.09}>
              <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-1.5 h-full hover:-translate-y-0.5 hover:border-[#1B3B2B]/35 hover:shadow-sm transition-all duration-150">
                <p className="text-xs font-medium text-stone-500">Rukun Warga (RW)</p>
                <p className="font-mono tabular-nums text-3xl font-semibold text-[#1B3B2B]">
                  {stats.totalRw}
                </p>
                <p className="text-xs text-stone-600">Tersebar di seluruh dusun</p>
              </div>
            </SmoothReveal>

            <SmoothReveal delay={0.14}>
              <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-1.5 h-full hover:-translate-y-0.5 hover:border-[#1B3B2B]/35 hover:shadow-sm transition-all duration-150">
                <p className="text-xs font-medium text-stone-500">Rukun Tetangga (RT)</p>
                <p className="font-mono tabular-nums text-3xl font-semibold text-[#1B3B2B]">
                  {stats.totalRt}
                </p>
                <p className="text-xs text-stone-600">Unit pelayanan warga dasar</p>
              </div>
            </SmoothReveal>

            <SmoothReveal delay={0.19}>
              <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-1.5 h-full hover:-translate-y-0.5 hover:border-[#8C4A27]/35 hover:shadow-sm transition-all duration-150">
                <p className="text-xs font-medium text-stone-500">Luas Wilayah</p>
                <p className="font-mono tabular-nums text-3xl font-semibold text-[#8C4A27]">
                  {stats.areaHectares.toLocaleString('id-ID')} <span className="text-base font-normal">Ha</span>
                </p>
                <p className="text-xs text-stone-600 font-mono tabular-nums">
                  ±{stats.populationEstimate.toLocaleString('id-ID')} jiwa · ±{stats.householdsEstimate.toLocaleString('id-ID')} KK
                </p>
              </div>
            </SmoothReveal>
          </div>

          <SmoothReveal delay={0.2}>
            <div className="bg-white border border-stone-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center gap-x-6 gap-y-1.5 text-sm">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#1B3B2B]">Wilayah Administratif</span>
              <span className="font-semibold text-[#181A18]"><span className="font-mono tabular-nums">{stats.totalDusun}</span> Dusun</span>
              <span className="text-stone-700">Berbatasan dengan <span className="font-mono tabular-nums font-semibold">{stats.neighborDesaCount ?? 7}</span> Desa &amp; <span className="font-mono tabular-nums font-semibold">{stats.neighborKelurahanCount ?? 1}</span> Kelurahan</span>
            </div>
          </SmoothReveal>

          {/* Interactive Dusun Breakdown & Live-Highlighted Schematic Village Map */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <SmoothReveal delay={0.08} className="lg:col-span-7">
              <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs">
                <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
                  <h3 className="font-display text-lg font-semibold text-[#181A18]">
                    Rincian Wilayah per Dusun
                  </h3>
                  <span className="text-xs text-stone-500">Klik baris untuk sorotan di peta</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-stone-200 text-xs font-medium text-stone-500 bg-[#F7F8F6]">
                        <th className="py-3 px-5">Nama Dusun</th>
                        <th className="py-3 px-4 text-right">RW</th>
                        <th className="py-3 px-4 text-right">RT</th>
                        <th className="py-3 px-5 text-right">Est. KK</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200 text-sm">
                      {stats.dusunList.map((dusun) => {
                        const isSelected = activeDusun?.id === dusun.id;
                        return (
                          <tr
                            key={dusun.id}
                            onClick={() => setSelectedDusunId(dusun.id)}
                            className={`transition-colors cursor-pointer ${
                              isSelected ? 'bg-[#EDF3EF]' : 'hover:bg-[#F7F8F6]'
                            }`}
                          >
                            <td className="py-3.5 px-5">
                              <p className={`font-semibold ${isSelected ? 'text-[#1B3B2B]' : 'text-[#181A18]'}`}>
                                {dusun.name}
                              </p>
                              <p className="text-xs text-stone-500 mt-0.5 line-clamp-1">{noParen(dusun.notes)}</p>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums text-stone-800">
                              {dusun.rwCount}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono tabular-nums text-stone-800">
                              {dusun.rtCount}
                            </td>
                            <td className="py-3.5 px-5 text-right font-mono tabular-nums text-stone-700">
                              {dusun.estimatedKk.toLocaleString('id-ID')}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </SmoothReveal>

            {/* Interactive Schematic Territory Locator */}
            <SmoothReveal delay={0.14} className="lg:col-span-5">
              <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#181A18]">
                      Orientasi Wilayah Buduran
                    </h3>
                    <p className="text-xs text-stone-500">
                      Kode Kemendagri: <span className="font-mono tabular-nums">{profile.kemendagriCode}</span> · Buduran, Sidoarjo
                    </p>
                  </div>
                  <Compass className="w-5 h-5 text-[#1B3B2B] shrink-0" />
                </div>

                <div className="rounded-lg border border-stone-200 bg-[#F7F8F6] p-3 sm:p-4">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Desa Sidokerto, Kecamatan Buduran, Kabupaten Sidoarjo')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Buka peta Desa Sidokerto di Google Maps"
                    title="Klik untuk membuka di Google Maps"
                    className="group relative block cursor-pointer rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B2B]"
                  >
                    <svg
                    viewBox="0 0 360 250"
                    className="w-full h-auto"
                    role="img"
                    aria-label="Skema batas wilayah Desa Sidokerto dan tiga dusunnya di Kecamatan Buduran, Kabupaten Sidoarjo"
                  >
                    <rect x="0" y="0" width="360" height="250" fill="#F7F8F6" rx="6" />
                    <g transform="translate(334, 24)">
                      <circle cx="0" cy="0" r="11" fill="#FFFFFF" stroke="#CBD2CD" strokeWidth="1" />
                      <path d="M0,-7 L3,2 L0,0 L-3,2 Z" fill="#1B3B2B" />
                      <text x="0" y="9" textAnchor="middle" fill="#1B3B2B" fontSize="6.5" fontWeight="700" fontFamily="Plus Jakarta Sans">U</text>
                    </g>
                    <text x="180" y="14" textAnchor="middle" fill="#646B66" fontSize="8" fontWeight="600" fontFamily="Plus Jakarta Sans" letterSpacing="1.2">UTARA</text>
                    <text x="180" y="244" textAnchor="middle" fill="#646B66" fontSize="8" fontWeight="600" fontFamily="Plus Jakarta Sans" letterSpacing="1.2">SELATAN</text>
                    <text x="20" y="128" textAnchor="middle" fill="#646B66" fontSize="8" fontWeight="600" fontFamily="Plus Jakarta Sans" letterSpacing="1">BARAT</text>
                    <text x="339" y="128" textAnchor="middle" fill="#646B66" fontSize="8" fontWeight="600" fontFamily="Plus Jakarta Sans" letterSpacing="1">TIMUR</text>

                    <defs>
                      <clipPath id="sidokerto-clip">
                        <polygon points="138.2,30.0 142.5,34.4 203.3,59.8 203.9,59.8 200.2,80.3 217.5,84.6 254.7,94.5 254.1,108.2 264.7,122.4 273.3,137.3 272.7,160.9 267.1,177.6 258.5,183.2 246.7,196.8 242.3,210.5 225.0,205.5 213.8,226.6 185.9,217.9 138.2,195.6 149.3,175.7 142.5,160.9 142.5,143.5 108.4,125.5 78.7,121.8 93.5,69.1 105.9,72.2 117.7,52.4 127.0,35.6" />
                      </clipPath>
                    </defs>

                    {/* Zona warna per dusun (gaya Google Maps), dipotong mengikuti bentuk batas Desa Sidokerto */}
                    <g clipPath="url(#sidokerto-clip)">
                      <rect x="178" y="20" width="140" height="215" fill={DUSUN_COLORS.sono.fill} fillOpacity={activeDusunKey.includes('sono') ? 0.5 : 0.28} />
                      <rect x="60" y="20" width="118" height="108" fill={DUSUN_COLORS.klanggri.fill} fillOpacity={activeDusunKey.includes('klanggri') ? 0.5 : 0.28} />
                      <rect x="60" y="128" width="118" height="107" fill={DUSUN_COLORS.tlogo.fill} fillOpacity={activeDusunKey.includes('tlogo') ? 0.5 : 0.28} />
                      {/* Garis pembatas antar dusun (sebelah kiri Makam Aulia Sono) */}
                      <line x1="178" y1="20" x2="178" y2="235" stroke="#1B3B2B" strokeWidth="1.4" />
                      <line x1="60" y1="128" x2="178" y2="128" stroke="#1B3B2B" strokeWidth="1.4" />
                    </g>

                    {/* Batas luar Desa Sidokerto (garis titik merah seperti di Google Maps) */}
                    <polygon points="138.2,30.0 142.5,34.4 203.3,59.8 203.9,59.8 200.2,80.3 217.5,84.6 254.7,94.5 254.1,108.2 264.7,122.4 273.3,137.3 272.7,160.9 267.1,177.6 258.5,183.2 246.7,196.8 242.3,210.5 225.0,205.5 213.8,226.6 185.9,217.9 138.2,195.6 149.3,175.7 142.5,160.9 142.5,143.5 108.4,125.5 78.7,121.8 93.5,69.1 105.9,72.2 117.7,52.4 127.0,35.6" fill="none" stroke="#D93025" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="0.1 3.2" />

                    {/* Koridor jalan timur */}
                    <line x1="300" y1="24" x2="300" y2="228" stroke="#D5DDD7" strokeWidth="5.5" />
                    <text x="311" y="186" fill="#646B66" fontSize="7" fontWeight="500" fontFamily="Plus Jakarta Sans" transform="rotate(-90 311,186)">
                      Jl. Raya Buduran
                    </text>
                    {/* Museum Negeri Mpu Tantular (di perbatasan desa) */}
                    <rect x="200.5" y="56.5" width="7" height="7" rx="1.2" fill="#6B3FA0" stroke="#FFFFFF" strokeWidth="1.2" transform="rotate(45 204 60)" />
                    <text x="214" y="55" textAnchor="start" fill="#6B3FA0" fontSize="8" fontWeight="600" fontFamily="Plus Jakarta Sans">Museum</text>
                    <text x="214" y="64" textAnchor="start" fill="#6B3FA0" fontSize="8" fontWeight="600" fontFamily="Plus Jakarta Sans">Mpu Tantular*</text>

                    {/* Balai Desa Sidokerto */}
                    <circle cx="195.2" cy="145.4" r="4.5" fill="#1B3B2B" />
                    <text x="204.2" y="158.4" textAnchor="start" fill="#181A18" fontSize="8.5" fontWeight="600" fontFamily="Plus Jakarta Sans">Balai Desa</text>
                    <text x="204.2" y="167.4" textAnchor="start" fill="#181A18" fontSize="8.5" fontWeight="600" fontFamily="Plus Jakarta Sans">Sidokerto</text>

                    {/* Makam Aulia Sono */}
                    <circle cx="243.6" cy="111.3" r="4.5" fill="#8C4A27" />
                    <text x="243.6" y="125.3" textAnchor="middle" fill="#8C4A27" fontSize="8.5" fontWeight="600" fontFamily="Plus Jakarta Sans">Makam</text>
                    <text x="243.6" y="134.3" textAnchor="middle" fill="#8C4A27" fontSize="8.5" fontWeight="600" fontFamily="Plus Jakarta Sans">Aulia Sono</text>

                    {activeDusunKey.includes('klanggri') && (
                      <rect x="92" y="74" width="48" height="15" rx="7.5" fill="#FFFFFF" stroke="#1B3B2B" strokeWidth="1" />
                    )}
                    <text x="116" y="84" textAnchor="middle" fill={activeDusunKey.includes('klanggri') ? '#1B3B2B' : '#44403C'} fontSize="9" fontWeight={activeDusunKey.includes('klanggri') ? '700' : '600'} fontFamily="Plus Jakarta Sans">Klanggri</text>
                    {activeDusunKey.includes('tlogo') && (
                      <rect x="133" y="174" width="48" height="15" rx="7.5" fill="#FFFFFF" stroke="#1B3B2B" strokeWidth="1" />
                    )}
                    <text x="157" y="184" textAnchor="middle" fill={activeDusunKey.includes('tlogo') ? '#1B3B2B' : '#44403C'} fontSize="9" fontWeight={activeDusunKey.includes('tlogo') ? '700' : '600'} fontFamily="Plus Jakarta Sans">Tlogo</text>
                    {activeDusunKey.includes('sono') && (
                      <rect x="190" y="191" width="48" height="15" rx="7.5" fill="#FFFFFF" stroke="#1B3B2B" strokeWidth="1" />
                    )}
                    <text x="214" y="201" textAnchor="middle" fill={activeDusunKey.includes('sono') ? '#1B3B2B' : '#44403C'} fontSize="9" fontWeight={activeDusunKey.includes('sono') ? '700' : '600'} fontFamily="Plus Jakarta Sans">Sono</text>
                  </svg>
                    <span className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition-colors group-hover:bg-[#142D20]">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Buka di Google Maps</span>
                    </span>
                  </a>
                  <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-3 text-[11px] text-stone-700">
                    {(['sono', 'klanggri', 'tlogo'] as const).map((k) => (
                      <li key={k} className="inline-flex items-center gap-1.5">
                        <span
                          className="w-3 h-3 rounded-sm border"
                          style={{ backgroundColor: DUSUN_COLORS[k].fill, borderColor: DUSUN_COLORS[k].stroke, opacity: 0.85 }}
                        />
                        <span>Dusun {k.charAt(0).toUpperCase() + k.slice(1)}</span>
                      </li>
                    ))}
                    <li className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rotate-45 rounded-[2px] bg-[#6B3FA0]" />
                      <span>Museum Mpu Tantular</span>
                    </li>
                    <li className="inline-flex items-center gap-1.5">
                      <span className="w-4 border-t-2 border-[#1B3B2B]" />
                      <span>Batas dusun</span>
                    </li>
                    <li className="inline-flex items-center gap-1.5">
                      <span className="w-4 border-t-2 border-dotted border-[#D93025]" />
                      <span>Batas desa</span>
                    </li>
                  </ul>
                  <p className="pt-2 text-[10px] text-stone-500 leading-snug">
                    Peta skematik. *Museum Negeri Mpu Tantular berada di perbatasan: sebagian wilayahnya masuk Desa Sidokerto, sebagian lainnya masuk desa tetangga.
                  </p>
                </div>

                {/* Full unwrapped 4-direction boundaries (zero text truncation) */}
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-[11px] bg-[#F7F8F6] border border-stone-200 rounded-lg p-3">
                  <div>
                    <dt className="font-semibold text-stone-500 uppercase tracking-wider">Utara</dt>
                    <dd className="text-stone-800 leading-snug">{profile.boundaries.north}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-stone-500 uppercase tracking-wider">Selatan</dt>
                    <dd className="text-stone-800 leading-snug">{profile.boundaries.south}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-stone-500 uppercase tracking-wider">Barat</dt>
                    <dd className="text-stone-800 leading-snug">{profile.boundaries.west}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-stone-500 uppercase tracking-wider">Timur</dt>
                    <dd className="text-stone-800 leading-snug">{profile.boundaries.east}</dd>
                  </div>
                </dl>

                {activeDusun && (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeDusun.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className="pt-2.5 border-t border-stone-200 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs text-stone-500">
                        <span className="font-medium text-[#1B3B2B]">Sorotan Dusun Terpilih</span>
                        <span className="font-mono tabular-nums font-medium text-stone-700">
                          {activeDusun.rwCount} RW · {activeDusun.rtCount} RT
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#181A18]">{activeDusun.name}</p>
                      <p className="text-xs text-stone-600 leading-relaxed">{noParen(activeDusun.notes)}</p>
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>
            </SmoothReveal>
          </div>

          {/* Statistik Kependudukan Desa (diperbarui berkala 3-5 bulan) */}
          <SmoothReveal delay={0.06}>
            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[#181A18]">Statistik Kependudukan Desa</h3>
                <span className="text-xs text-stone-500">
                  Periode {stats.population?.periodLabel ?? stats.lastValidatedAt} · {stats.population?.updateCycle ?? 'Diperbarui setiap 3–5 bulan'}
                </span>
              </div>
              <div className="p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-stone-500">Total Penduduk</p>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-[#1B3B2B]">{stats.populationEstimate.toLocaleString('id-ID')}</p>
                  <p className="text-xs text-stone-600">jiwa</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-stone-500">Kepala Keluarga</p>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-[#1B3B2B]">{stats.householdsEstimate.toLocaleString('id-ID')}</p>
                  <p className="text-xs text-stone-600">KK</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-stone-500">Rata-rata Anggota per KK</p>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-[#1B3B2B]">
                    {stats.householdsEstimate > 0 ? (stats.populationEstimate / stats.householdsEstimate).toLocaleString('id-ID', { maximumFractionDigits: 2 }) : '—'}
                  </p>
                  <p className="text-xs text-stone-600">jiwa / KK</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-stone-500">Laki-laki · Perempuan</p>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-[#8C4A27]">
                    {stats.population?.maleCount != null && stats.population?.femaleCount != null
                      ? `${stats.population.maleCount.toLocaleString('id-ID')} · ${stats.population.femaleCount.toLocaleString('id-ID')}`
                      : '—'}
                  </p>
                  <p className="text-xs text-stone-600">
                    {stats.population?.maleCount != null ? 'jiwa' : 'Menunggu pembaruan data'}
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto border-t border-stone-200">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="text-xs font-medium text-stone-500 bg-[#F7F8F6] border-b border-stone-200">
                      <th className="py-2.5 px-5">Dusun</th>
                      <th className="py-2.5 px-4 text-right">KK</th>
                      <th className="py-2.5 px-4 text-right">Jiwa</th>
                      <th className="py-2.5 px-5 text-right">Porsi KK</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {stats.dusunList.map((d) => (
                      <tr key={d.id}>
                        <td className="py-2.5 px-5 font-medium text-[#181A18]">{d.name}</td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums">{d.estimatedKk.toLocaleString('id-ID')}</td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-stone-700">
                          {d.populationCount != null ? d.populationCount.toLocaleString('id-ID') : '—'}
                        </td>
                        <td className="py-2.5 px-5 text-right font-mono tabular-nums text-stone-700">
                          {stats.householdsEstimate > 0 ? `${((d.estimatedKk / stats.householdsEstimate) * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {stats.population?.note && (
                <p className="px-5 py-3 text-xs text-stone-500 border-t border-stone-200">{stats.population.note}</p>
              )}
            </div>
          </SmoothReveal>

          {/* Informasi Lengkap per Dusun: SD, TPS, Pasar */}
          <SmoothReveal delay={0.08}>
            <div className="space-y-4">
              <h3 className="font-display text-lg font-semibold text-[#181A18]">Informasi Lengkap per Dusun</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {stats.dusunList.map((d) => {
                  const rows: Array<{ label: string; items: string[] }> = [
                    { label: 'Sekolah Dasar (SD)', items: d.facilities?.sd ?? [] },
                    { label: 'TPS (Tempat Pembuangan Sampah)', items: d.facilities?.tps ?? [] },
                    { label: 'Pasar', items: d.facilities?.pasar ?? [] },
                    { label: 'Lainnya', items: d.facilities?.lainnya ?? [] },
                  ];
                  return (
                    <div key={d.id} className="bg-white border border-stone-200 rounded-xl p-5 space-y-3 shadow-xs">
                      <p className="font-display text-base font-semibold text-[#1B3B2B]">{d.name}</p>
                      <dl className="space-y-2.5 text-sm">
                        {rows.map((r) => (
                          <div key={r.label}>
                            <dt className="text-xs font-semibold text-stone-500">{r.label}</dt>
                            <dd className="text-stone-800">
                              {r.items.length > 0 ? (
                                <ul className="list-disc pl-4 space-y-0.5">
                                  {r.items.map((it) => (
                                    <li key={it}>{noParen(it)}</li>
                                  ))}
                                </ul>
                              ) : (
                                <span className="text-xs italic text-stone-400">Belum terdata</span>
                              )}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  );
                })}
              </div>
            </div>
          </SmoothReveal>
        </div>
      </section>

      {/* 3. Signature Deep Forest-Emerald Spotlight Band: Jelajah Religi Makam Aulia Sono */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <SmoothReveal>
          <div className="bg-[#142E22] text-[#F7F8F6] rounded-2xl p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center shadow-sm">
            <div className="lg:col-span-6">
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-white/15 bg-[#0E2219] group">
                <ResilientImage
                  src={heritage.heroImageUrl}
                  alt="Gerbang Bata Ekspos Kompleks Makam Aulia Sono di Dusun Sono, Desa Sidokerto"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  fallbackTitle="Kompleks Makam Aulia Sono"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#E0AA7A]">
                  02. Ciri Khas &amp; Pusaka Wilayah
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white leading-tight">
                  Kompleks Makam Aulia Sono &amp; Jejak KH. Muhayyin
                </h2>
              </div>
              <p className="text-base text-[#DCE5DF] leading-relaxed">
                {heritage.openingDropCap}
              </p>
              <div className="grid grid-cols-2 gap-4 py-3.5 border-y border-white/15 text-sm">
                <div>
                  <p className="text-xs text-[#B9CBBF]">Lokasi Situs</p>
                  <p className="font-medium text-white">Dusun Sono, Sidokerto, Buduran</p>
                </div>
                <div>
                  <p className="text-xs text-[#B9CBBF]">Status Situs</p>
                  <p className="font-medium text-white">Cagar Budaya Kab. Sidoarjo</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => go('religi')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#C87643] text-white text-sm font-semibold hover:bg-[#B26435] transition-colors duration-150 cursor-pointer"
                >
                  <span>Baca Sejarah &amp; Panduan Ziarah</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => go('kontak')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#E0AA7A] hover:text-white hover:underline underline-offset-4 cursor-pointer"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Lihat Peta &amp; Layanan Informasi</span>
                </button>
              </div>
            </div>
          </div>
        </SmoothReveal>
      </section>

      {/* 3B. Dokumentasi Foto */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6" aria-labelledby="dokumentasi-heading">
        <SmoothReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#1B3B2B]">Dokumentasi Foto</p>
              <h2 id="dokumentasi-heading" className="font-display text-2xl sm:text-3xl font-semibold text-[#181A18]">
                Dokumentasi Foto Desa Sidokerto
              </h2>
            </div>
            <button
              type="button"
              onClick={() => go('religi')}
              className="text-sm font-semibold text-[#1B3B2B] hover:underline underline-offset-4 self-start sm:self-auto cursor-pointer"
            >
              Lihat Galeri Lengkap →
            </button>
          </div>
        </SmoothReveal>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8">
          {heritage.gallery.slice(0, 8).map((g, idx) => (
            <SmoothReveal key={g.id} delay={0.03 * (idx % 4)}>
              <figure className="space-y-2">
                <div className="aspect-[4/3] rounded-lg overflow-hidden border border-stone-200 bg-[#EDF1EE]">
                  <ResilientImage src={g.imageUrl} alt={g.title} className="w-full h-full object-cover" fallbackTitle={g.title} />
                </div>
                <figcaption className="text-xs text-stone-600 leading-snug line-clamp-2">{g.title}</figcaption>
              </figure>
            </SmoothReveal>
          ))}
        </div>
      </section>

      {/* 4. Berita & Pengumuman Terkini Desa */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <SmoothReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#1B3B2B]">
                03. Kabar &amp; Pengumuman Resmi
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181A18]">
                Informasi &amp; Pengumuman Pemerintah Desa
              </h2>
              <p className="text-sm text-stone-600">
                Informasi agenda pemerintahan, layanan administrasi warga, dan kegiatan resmi Desa Sidokerto.
              </p>
            </div>
            <button
              type="button"
              onClick={() => go('profil')}
              className="text-sm font-semibold text-[#1B3B2B] hover:underline underline-offset-4 self-start sm:self-auto cursor-pointer"
            >
              Lihat Profil &amp; Perangkat Desa →
            </button>
          </div>
        </SmoothReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
          {announcements.slice(0, 3).map((item, idx) => (
            <SmoothReveal key={item.id} delay={0.05 * (idx + 1)}>
              <article className="h-full flex flex-col justify-between bg-white border border-stone-200 rounded-xl p-6 space-y-4 hover:-translate-y-0.5 hover:border-[#1B3B2B]/35 hover:shadow-sm transition-all duration-150">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <span className="font-semibold text-[#8C4A27]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.publishedDate}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#181A18] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
                <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
                  <span className="text-xs text-stone-500 truncate">{item.author}</span>
                  <button
                    type="button"
                    onClick={() => setActiveAnnouncement(item)}
                    className="text-xs font-semibold text-[#1B3B2B] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Baca Selengkapnya →
                  </button>
                </div>
              </article>
            </SmoothReveal>
          ))}
        </div>
      </section>

      {/* Modal Reader for Full Announcement */}
      <AnimatePresence>
        {activeAnnouncement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ann-modal-title"
            className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
            onClick={() => setActiveAnnouncement(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white border border-stone-200 rounded-xl max-w-xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 space-y-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-stone-500">
                    <span className="font-semibold text-[#8C4A27]">{activeAnnouncement.category}</span>
                    <span className="mx-1.5">·</span>
                    <span>{activeAnnouncement.publishedDate}</span>
                  </p>
                  <h3 id="ann-modal-title" className="font-display text-2xl font-semibold text-[#181A18]">
                    {activeAnnouncement.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveAnnouncement(null)}
                  aria-label="Tutup pengumuman"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-md text-stone-500 hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                {activeAnnouncement.content}
              </p>
              <div className="pt-4 border-t border-stone-200 flex items-center justify-between text-xs text-stone-500">
                <span>Diterbitkan oleh: {activeAnnouncement.author}</span>
                <button
                  type="button"
                  onClick={() => setActiveAnnouncement(null)}
                  className="px-4 py-2 rounded-md bg-[#1B3B2B] text-white font-semibold hover:bg-[#142D20] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
