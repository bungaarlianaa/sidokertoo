import { Lock } from 'lucide-react';
import type { PageRoute, VillageProfile } from '../types';
import { SidoarjoEmblem } from './SidoarjoEmblem';

interface FooterProps {
  profile: VillageProfile;
  onNavigate: (route: PageRoute) => void;
  largeText?: boolean;
  onToggleLargeText?: (large: boolean) => void;
}

export function Footer({ profile, onNavigate, largeText = false, onToggleLargeText }: FooterProps) {
  const handleNav = (route: PageRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#12271D] text-[#E6ECE8] mt-16 border-t border-[#244736]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/15">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-lg bg-white/95 p-1 flex items-center justify-center shrink-0">
                <SidoarjoEmblem className="w-9 h-9" alt="Lambang Kabupaten Sidoarjo" />
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-white">
                  Pemerintah {profile.name}
                </p>
                <p className="text-xs text-[#B9CBBF]">
                  {profile.subdistrict}, {profile.regency}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#D6E1DA] leading-relaxed max-w-md">
              Provinsi {profile.province} · Kode Pos{' '}
              <span className="font-mono tabular-nums text-white">{profile.postalCode}</span>.
            </p>
            <p className="text-xs text-[#B9CBBF] leading-relaxed max-w-md">
              {profile.officeAddress}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E0AA7A]">
              Kanal Portal
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('beranda')}
                  className="text-[#D6E1DA] hover:text-white transition-colors cursor-pointer"
                >
                  Beranda &amp; Statistik Wilayah
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('religi')}
                  className="text-[#D6E1DA] hover:text-white transition-colors cursor-pointer"
                >
                  Jelajah Religi Makam Aulia Sono
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('profil')}
                  className="text-[#D6E1DA] hover:text-white transition-colors cursor-pointer"
                >
                  Profil &amp; Perangkat Desa
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('kontak')}
                  className="text-[#D6E1DA] hover:text-white transition-colors cursor-pointer"
                >
                  Kontak &amp; Layanan Informasi
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E0AA7A]">
              Identitas Wilayah &amp; Kolaborasi
            </p>
            <p className="text-xs text-[#D6E1DA] leading-relaxed">
              Telepon Kantor: <span className="font-mono tabular-nums text-white">{profile.phone}</span>
              <br />
              {profile.officeHours}
            </p>
            <p className="text-xs text-[#B9CBBF] leading-relaxed">
              Dikembangkan dalam program Studi Independen Teknik Informatika UNESA bersama Pemerintah Desa Sidokerto, Buduran, Sidoarjo.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#B9CBBF]">
          <span>
            © 2026 Pemerintah Desa Sidokerto, Kec. Buduran, Kab. Sidoarjo, Jawa Timur
          </span>
          <div className="flex flex-wrap items-center gap-4">
            {onToggleLargeText && (
              <div
                className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-md p-0.5"
                role="group"
                aria-label="Pengaturan ukuran huruf nyaman dibaca"
              >
                <span className="text-[11px] text-[#D6E1DA] pl-2 pr-1">Ukuran Teks:</span>
                <button
                  type="button"
                  onClick={() => onToggleLargeText(false)}
                  aria-pressed={!largeText}
                  className={`px-2 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer ${
                    !largeText ? 'bg-white text-[#12271D]' : 'text-[#E6ECE8] hover:bg-white/10'
                  }`}
                >
                  Standar
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLargeText(true)}
                  aria-pressed={largeText}
                  className={`px-2 py-1 text-[11px] font-semibold rounded transition-colors cursor-pointer ${
                    largeText ? 'bg-white text-[#12271D]' : 'text-[#E6ECE8] hover:bg-white/10'
                  }`}
                >
                  Besar
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="inline-flex items-center gap-1 text-[11px] text-[#9EB3A6] hover:text-white transition-colors cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              <span>Akses Operator Desa</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
