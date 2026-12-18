import { useState } from 'react';
import { Search } from 'lucide-react';
import type { OfficialCategory, PageRoute, PortalPublicData } from '../types';
import { ResilientImage } from '../components/ResilientImage';
import { SmoothHeroItem, SmoothReveal } from '../components/MotionPrimitives';

interface ProfilePageProps {
  data: PortalPublicData;
  onNavigate: (route: PageRoute) => void;
}

const CATEGORIES: Array<'Semua' | OfficialCategory> = [
  'Semua',
  'Pimpinan',
  'Sekretariat',
  'Pelaksana Teknis',
  'Kewilayahan',
];

export function ProfilePage({ data, onNavigate }: ProfilePageProps) {
  const { profile, stats, officials } = data;
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | OfficialCategory>('Semua');
  const [query, setQuery] = useState('');

  const filteredOfficials = officials.filter((off) => {
    const cleanName = off.name.trim();
    if (!cleanName || cleanName === '-') return false;
    const matchesCat = categoryFilter === 'Semua' || off.category === categoryFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q || off.name.toLowerCase().includes(q) || off.role.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="space-y-16 lg:space-y-20 pb-8">
      {/* 1. Profil Wilayah & Sejarah Desa on Crisp Gallery White */}
      <section className="bg-white border-b border-stone-200/90">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 lg:pt-12 pb-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <SmoothHeroItem delay={0.04} className="lg:col-span-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#1B3B2B]">
                Profil &amp; Pemerintahan Desa
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#181A18] leading-tight">
                {profile.name}, {profile.subdistrict}
              </h1>
              <p className="text-base text-stone-700 leading-relaxed">
                {profile.shortHistory}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-4 pt-4 border-t border-stone-200 text-sm">
              <div>
                <dt className="text-xs text-stone-500">Kabupaten / Provinsi</dt>
                <dd className="font-semibold text-[#181A18] mt-0.5">
                  {profile.regency}, {profile.province}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Luas Wilayah</dt>
                <dd className="font-mono tabular-nums font-semibold text-[#181A18] mt-0.5">
                  {stats.areaHectares.toLocaleString('id-ID')} Ha
                </dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Kode Pos</dt>
                <dd className="font-mono tabular-nums font-semibold text-[#181A18] mt-0.5">
                  {profile.postalCode}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-stone-500">Kode Wilayah Kemendagri</dt>
                <dd className="font-mono tabular-nums font-semibold text-stone-800 mt-0.5">
                  {profile.kemendagriCode}
                </dd>
              </div>
            </dl>
          </SmoothHeroItem>

          <SmoothHeroItem delay={0.12} className="lg:col-span-6">
            <figure className="h-full flex flex-col">
              <div className="flex-1 min-h-[260px] rounded-xl overflow-hidden border border-stone-200 bg-[#EDF1EE]">
                <ResilientImage
                  src={profile.officePhotoUrl || '/assets/sidokerto/balai_desa_sidokerto.jpg'}
                  alt="Balai Desa Sidokerto, Kecamatan Buduran, Kabupaten Sidoarjo"
                  className="w-full h-full object-cover"
                  fallbackTitle="Balai Desa Sidokerto"
                />
              </div>
              <figcaption className="text-xs font-serif italic text-stone-500 mt-2.5">
                Fig. 1 — Pusat pelayanan administrasi dan pemerintahan Desa Sidokerto, Kecamatan Buduran, Kabupaten Sidoarjo.
              </figcaption>
            </figure>
          </SmoothHeroItem>
        </div>
      </section>

      {/* 2. Batas Wilayah & Visi Misi (Mineral Stone Band + Deep Emerald Visi Card) */}
      <section className="border-y border-stone-200/90 bg-[#EEF1EE] py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <SmoothReveal className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#1B3B2B]">
                Arah Pembangunan Desa
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181A18]">
                Visi &amp; Misi Kepala Desa
              </h2>
              <div className="flex items-center gap-3 pt-1">
                {profile.leaderPhotoUrl ? (
                  <ResilientImage
                    src={profile.leaderPhotoUrl}
                    alt={`${profile.leaderName} — ${profile.leaderTitle}`}
                    className="w-11 h-11 rounded-full object-cover object-top border border-stone-200"
                    fallbackTitle={profile.leaderName}
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[#1B3B2B] text-white flex items-center justify-center font-display font-semibold">
                    {profile.leaderName.trim().charAt(0).toUpperCase()}
                  </div>
                )}
                <p className="text-xs text-stone-600 leading-snug">
                  Disampaikan langsung oleh <span className="font-semibold text-[#181A18]">{profile.leaderName}</span>
                  <br />
                  {profile.leaderTitle}
                </p>
              </div>
            </div>

            <div className="bg-[#142E22] text-white rounded-xl p-6 sm:p-7 space-y-2 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#E0AA7A]">Visi Kepala Desa</p>
              <p className="font-display text-xl sm:text-2xl text-white leading-relaxed">
                “{profile.vision}”
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-stone-500">Misi Kepala Desa</p>
              <ol className="space-y-3">
                {profile.missions.map((mission, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 bg-white border border-stone-200 rounded-lg p-4 text-sm text-stone-700 leading-relaxed shadow-xs"
                  >
                    <span className="font-mono text-xs font-semibold text-[#1B3B2B] mt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{mission}</span>
                  </li>
                ))}
              </ol>
            </div>
          </SmoothReveal>

          <SmoothReveal delay={0.1} className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#8C4A27]">
                Geografis Administratif
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#181A18]">
                Batas Wilayah Desa
              </h2>
            </div>

            <div className="bg-white border border-stone-200 rounded-xl p-6 shadow-xs">
              <dl className="divide-y divide-stone-200 text-sm">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-stone-500 font-medium">Sebelah Utara</dt>
                  <dd className="text-right text-[#181A18] font-medium">{profile.boundaries.north}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-stone-500 font-medium">Sebelah Selatan</dt>
                  <dd className="text-right text-[#181A18] font-medium">{profile.boundaries.south}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-stone-500 font-medium">Sebelah Barat</dt>
                  <dd className="text-right text-[#181A18] font-medium">{profile.boundaries.west}</dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-stone-500 font-medium">Sebelah Timur</dt>
                  <dd className="text-right text-[#181A18] font-medium">{profile.boundaries.east}</dd>
                </div>
              </dl>
            </div>

            <div className="bg-white border border-stone-200 rounded-xl px-5 py-3.5 text-sm text-stone-700 shadow-xs">
              <span className="font-mono tabular-nums font-semibold">{stats.totalDusun}</span> Dusun · berbatasan dengan{' '}
              <span className="font-mono tabular-nums font-semibold">{stats.neighborDesaCount ?? 7}</span> Desa &amp;{' '}
              <span className="font-mono tabular-nums font-semibold">{stats.neighborKelurahanCount ?? 1}</span> Kelurahan
            </div>

            <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-2 shadow-xs">
              <h3 className="font-display text-base font-semibold text-[#181A18]">
                Pelayanan Administrasi Balai Desa
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Pelayanan tatap muka dibuka di {profile.officeAddress} ({profile.officeHours}), serta terintegrasi layanan daring SIPRAJA dan PLAVON Dukcapil Sidoarjo.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('kontak')}
                className="text-xs font-semibold text-[#1B3B2B] hover:underline underline-offset-4 cursor-pointer"
              >
                Lihat Lokasi &amp; Panduan Pengajuan Surat →
              </button>
            </div>
          </SmoothReveal>
        </div>
      </section>

      {/* 3. Struktur Perangkat Desa (Berbasis Database) */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
        <SmoothReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#1B3B2B]">
                Susunan Organisasi &amp; Tata Kerja
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181A18]">
                Struktur Perangkat Desa Sidokerto
              </h2>
              <p className="text-sm text-stone-600 leading-relaxed">
                Daftar perangkat pemerintahan Desa Sidokerto, Kecamatan Buduran, Kabupaten Sidoarjo yang melayani administrasi dan pembinaan wilayah.
              </p>
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama atau jabatan..."
                aria-label="Cari perangkat desa"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
              />
            </div>
          </div>
        </SmoothReveal>

        {/* Bagan Struktur Organisasi (foto saja) */}
        <SmoothReveal>
          <figure className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-stone-500">Bagan Struktur Organisasi</p>
            {profile.structureChartUrl ? (
              <div className="rounded-xl overflow-hidden border border-stone-200 bg-white">
                <ResilientImage
                  src={profile.structureChartUrl}
                  alt="Bagan struktur organisasi Pemerintah Desa Sidokerto"
                  className="w-full h-auto object-contain"
                  fallbackTitle="Bagan Struktur Organisasi"
                />
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-stone-300 bg-white py-14 text-center text-xs text-stone-500">
                Foto bagan struktur organisasi belum diunggah.
              </div>
            )}
          </figure>
        </SmoothReveal>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1 p-1 bg-[#EEF1EE] border border-stone-200 rounded-lg w-fit">
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white text-[#1B3B2B] shadow-xs font-semibold'
                    : 'text-stone-600 hover:text-[#181A18]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filteredOfficials.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl p-10 text-center text-sm text-stone-600">
            Tidak ditemukan data perangkat desa yang sesuai dengan pencarian Anda.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredOfficials.map((off, idx) => (
              <SmoothReveal key={off.id} delay={0.04 * (idx % 6)}>
                <article className="h-full bg-white border border-stone-200 hover:border-[#1B3B2B]/40 hover:shadow-sm rounded-xl p-6 flex flex-col justify-between space-y-4 transition-all duration-150">
                  <div className="space-y-2">
                    {off.photoUrl ? (
                      <div className="aspect-[4/5] max-w-[180px] rounded-lg overflow-hidden border border-stone-200 bg-[#EDF1EE]">
                        <ResilientImage src={off.photoUrl} alt={`${off.name} — ${off.role}`} className="w-full h-full object-cover object-top" fallbackTitle={off.name} />
                      </div>
                    ) : (
                      <div className="aspect-[4/5] max-w-[180px] rounded-lg border border-stone-200 bg-[#EDF1EE] flex items-center justify-center font-display text-4xl font-semibold text-[#1B3B2B]/60">
                        {off.name.trim().charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-xs text-stone-500">
                      <span className="font-semibold text-[#1B3B2B]">{off.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{off.nipOrSk}</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold leading-snug text-[#181A18]">
                      {off.name}
                    </h3>
                    <p className="text-sm font-medium text-[#8C4A27]">{off.role}</p>
                    <p className="text-xs text-stone-600 leading-relaxed pt-1">
                      {off.dutySummary}
                    </p>
                  </div>
                </article>
              </SmoothReveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
