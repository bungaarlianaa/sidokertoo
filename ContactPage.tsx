import { useState } from 'react';
import { ExternalLink, MapPin, Phone, Clock, Mail, MessageSquareText, FileText } from 'lucide-react';
import type { PortalPublicData } from '../types';
import { SmoothHeroItem, SmoothReveal } from '../components/MotionPrimitives';

interface ContactPageProps {
  data: PortalPublicData;
  onOpenAi: () => void;
}

const SERVICE_GUIDES: Array<{
  title: string;
  detail: string;
  links?: Array<{ label: string; href: string }>;
}> = [
  {
    title: 'Pengajuan Surat & Administrasi Kependudukan',
    detail:
      'Siapkan surat pengantar RT/RW setempat, fotokopi KK, dan KTP asli untuk dibawa ke loket pelayanan Balai Desa (Jl. Sono Indah No. 17), atau gunakan layanan resmi Pemkab Sidoarjo secara daring melalui SIPRAJA (surat pengantar/keterangan desa) dan PLAVON Dukcapil (KTP-el, KK, KIA, dan akta).',
    links: [
      { label: 'Buka SIPRAJA Sidoarjo', href: 'https://sipraja.sidoarjokab.go.id' },
      { label: 'Buka PLAVON Dukcapil', href: 'https://plavon.sidoarjokab.go.id' },
    ],
  },
  {
    title: 'Informasi Kunjungan Ziarah Makam Aulia Sono',
    detail:
      'Berlokasi di Jl. Kesatrian, Dusun Sono, RT 01/RW 05 (area sekitar Gupusjat Optronik II TNI AD). Kawasan makam dan Pendopo Peziarah terbuka 24 jam setiap hari tanpa tiket masuk.',
  },
  {
    title: 'Pencarian Rute Anti-Keliru Lokasi',
    detail:
      'Gunakan kata kunci "Desa Sidokerto, Buduran, Sidoarjo" pada aplikasi peta agar navigasi tidak mengarah ke Desa Sidokerto di Kecamatan Mojowarno, Kabupaten Jombang.',
  },
];

export function ContactPage({ data, onOpenAi }: ContactPageProps) {
  const { profile } = data;
  const [mapMode, setMapMode] = useState<'office' | 'makam'>('office');

  const activeQuery = mapMode === 'office' ? profile.maps.officeQuery : profile.maps.makamQuery;
  const googleMapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeQuery)}`;

  return (
    <div className="space-y-16 pb-8">
      {/* Header on Crisp Gallery White */}
      <section className="bg-white border-b border-stone-200/90">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 lg:pt-12 pb-10 space-y-4">
          <SmoothHeroItem delay={0.04}>
            <p className="text-xs font-semibold tracking-widest uppercase text-[#1B3B2B]">
              Kontak &amp; Layanan Informasi Publik
            </p>
          </SmoothHeroItem>
          <SmoothHeroItem delay={0.1}>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#181A18] leading-tight max-w-3xl">
              Kantor Pemerintah Desa Sidokerto, Buduran, Sidoarjo
            </h1>
          </SmoothHeroItem>
          <SmoothHeroItem delay={0.16}>
            <p className="text-base text-stone-700 leading-relaxed max-w-2xl">
              Informasi alamat resmi, jam pelayanan tatap muka, peta lokasi Google Maps Kantor Desa dan Makam Aulia Sono, serta akses cepat Asisten Digital 24 jam.
            </p>
          </SmoothHeroItem>
        </div>
      </section>

      {/* Contact Details + Interactive Google Maps */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <SmoothReveal delay={0.06} className="lg:col-span-5">
          <div className="h-full bg-white border border-stone-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs">
            <div className="space-y-5">
              <h2 className="font-display text-xl font-semibold text-[#181A18]">
                Saluran Resmi Kantor Desa
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-md bg-[#FBF3EC] flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4 text-[#8C4A27]" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#181A18]">Alamat Resmi</p>
                    <p className="text-stone-700 leading-relaxed">{profile.officeAddress}</p>
                    <p className="text-xs text-stone-500 mt-1">{profile.altOfficeAddress}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-md bg-[#EDF3EF] flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-4 h-4 text-[#1B3B2B]" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#181A18]">Jam Operasional Layanan</p>
                    <p className="text-stone-700">{profile.officeHours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-md bg-[#EDF3EF] flex items-center justify-center shrink-0 mt-0.5">
                    <Phone className="w-4 h-4 text-[#1B3B2B]" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#181A18]">Telepon Kantor</p>
                    <p className="font-mono tabular-nums text-stone-700">{profile.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-md bg-[#EDF3EF] flex items-center justify-center shrink-0 mt-0.5">
                    <Mail className="w-4 h-4 text-[#1B3B2B]" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#181A18]">Surel Resmi</p>
                    <p className="text-stone-700 break-all">{profile.email}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-stone-200 space-y-1.5">
              <p className="text-xs font-semibold text-[#8C4A27]">
                Verifikasi Lokasi Pencarian (Anti-Keliru Wilayah)
              </p>
              <p className="text-xs text-stone-600 leading-relaxed">
                Pastikan tujuan Anda adalah <strong>Kecamatan Buduran, Kabupaten Sidoarjo, Jawa Timur (61252)</strong>, bukan Desa Sidokerto di Kecamatan Mojowarno, Kabupaten Jombang.
              </p>
            </div>
          </div>
        </SmoothReveal>

        <SmoothReveal delay={0.14} className="lg:col-span-7">
          <div className="h-full bg-white border border-stone-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex gap-1 p-1 bg-[#EEF1EE] border border-stone-200 rounded-lg w-fit">
                <button
                  type="button"
                  onClick={() => setMapMode('office')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    mapMode === 'office'
                      ? 'bg-white text-[#1B3B2B] shadow-xs'
                      : 'text-stone-600 hover:text-[#181A18]'
                  }`}
                >
                  Kantor Desa Sidokerto
                </button>
                <button
                  type="button"
                  onClick={() => setMapMode('makam')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    mapMode === 'makam'
                      ? 'bg-white text-[#8C4A27] shadow-xs'
                      : 'text-stone-600 hover:text-[#181A18]'
                  }`}
                >
                  Makam Aulia Sono
                </button>
              </div>

              <a
                href={googleMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B2B] hover:underline underline-offset-4 whitespace-nowrap"
              >
                <span>Buka di Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="flex-1 min-h-[320px] rounded-lg overflow-hidden border border-stone-200 bg-[#EDF1EE]">
              <iframe
                key={mapMode}
                title={`Peta Lokasi ${activeQuery}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(activeQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full min-h-[320px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <p className="text-xs text-stone-500 flex items-center justify-between gap-2">
              <span>{activeQuery}</span>
              <span className="font-mono tabular-nums">Kode Pos {profile.postalCode}</span>
            </p>
          </div>
        </SmoothReveal>
      </section>

      {/* Panduan Layanan Mandiri & Asisten AI 24 Jam */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <SmoothReveal>
          <div className="bg-[#EEF1EE] border border-stone-200 rounded-xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#8C4A27]">
                Layanan Informasi Otomatis
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181A18]">
                Panduan Layanan &amp; Asisten Digital 24 Jam
              </h2>
              <p className="text-sm text-stone-700 leading-relaxed">
                Untuk pertanyaan cepat di luar jam operasional Kantor Desa—seperti rute peziarah luar kota, informasi wilayah dusun, maupun persyaratan berkas—gunakan Asisten Digital Desa Sidokerto yang menjawab secara instan.
              </p>
              <button
                type="button"
                onClick={onOpenAi}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#1B3B2B] text-white text-sm font-semibold hover:bg-[#142D20] transition-colors cursor-pointer"
              >
                <MessageSquareText className="w-4 h-4" />
                <span>Mulai Tanya Asisten Desa</span>
              </button>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 gap-4">
              {SERVICE_GUIDES.map((guide, i) => (
                <div
                  key={guide.title}
                  className="bg-white border border-stone-200 hover:border-[#1B3B2B]/40 hover:shadow-sm rounded-xl p-5 flex items-start gap-4 transition-all duration-150"
                >
                  <div className="w-9 h-9 rounded-md bg-[#EDF3EF] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-[#1B3B2B]" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-mono font-semibold text-[#8C4A27]">0{i + 1}</p>
                    <h3 className="font-display text-base font-semibold text-[#181A18]">
                      {guide.title}
                    </h3>
                    <p className="text-xs text-stone-600 leading-relaxed">{guide.detail}</p>
                    {guide.links && (
                      <div className="flex flex-wrap gap-3 pt-1.5">
                        {guide.links.map((lnk) => (
                          <a
                            key={lnk.href}
                            href={lnk.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B3B2B] hover:underline underline-offset-4"
                          >
                            <span>{lnk.label}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SmoothReveal>
      </section>
    </div>
  );
}
