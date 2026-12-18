export type PageRoute = 'beranda' | 'religi' | 'profil' | 'kontak' | 'admin';

export interface VillageProfile {
  name: string;
  subdistrict: string;
  regency: string;
  province: string;
  postalCode: string;
  kemendagriCode: string;
  kemendagriIsTemplate: boolean;
  officeAddress: string;
  altOfficeAddress: string;
  phone: string;
  email: string;
  officeHours: string;
  tagline: string;
  heroDescription: string;
  leaderName: string;
  leaderTitle: string;
  leaderGreeting: string;
  leaderPhotoUrl: string;
  officePhotoUrl: string;
  shortHistory: string;
  vision: string;
  missions: string[];
  boundaries: {
    north: string;
    south: string;
    west: string;
    east: string;
  };
  maps: {
    officeQuery: string;
    officeLat: number;
    officeLng: number;
    makamQuery: string;
    makamLat: number;
    makamLng: number;
  };
  seo: {
    metaTitle: string;
    metaDescription: string;
    localKeywords: string[];
  };
  structureChartUrl?: string;
  updatedAt: string;
}

export interface DusunFacilities {
  sd: string[];
  tps: string[];
  pasar: string[];
  lainnya: string[];
}

export interface DusunItem {
  id: string;
  name: string;
  rwCount: number;
  rtCount: number;
  estimatedKk: number;
  notes: string;
  isTemplate: boolean;
  facilities?: DusunFacilities;
  populationCount?: number | null;
}

export interface PopulationStats {
  periodLabel: string;
  updateCycle: string;
  maleCount: number | null;
  femaleCount: number | null;
  note: string;
}

export interface TerritoryStats {
  totalDusun: number;
  totalRw: number;
  totalRt: number;
  areaHectares: number;
  populationEstimate: number;
  householdsEstimate: number;
  statsStatusNote: string;
  lastValidatedBy: string;
  lastValidatedAt: string;
  isTemplate: boolean;
  neighborDesaCount?: number;
  neighborKelurahanCount?: number;
  population?: PopulationStats;
  dusunList: DusunItem[];
}

export type OfficialCategory = 'Pimpinan' | 'Sekretariat' | 'Pelaksana Teknis' | 'Kewilayahan';

export interface VillageOfficial {
  id: string;
  name: string;
  role: string;
  category: OfficialCategory;
  rankOrder: number;
  nipOrSk: string;
  dutySummary: string;
  isTemplate: boolean;
  photoUrl?: string;
}

export interface HeritageFigure {
  id: string;
  name: string;
  relation: string;
  era: string;
  description: string;
}

export interface PilgrimRoute {
  id: string;
  origin: string;
  duration: string;
  distance: string;
  steps: string[];
}

export interface GalleryItem {
  id: string;
  accessionCode: string;
  title: string;
  caption: string;
  category: 'Cagar Budaya' | 'Arsip Sejarah' | 'Fasilitas Peziarah' | 'Pemerintahan' | 'Dokumentasi Kegiatan';
  imageUrl: string;
  dateLabel: string;
  isTemplate: boolean;
}

export interface HeritageContent {
  title: string;
  subtitle: string;
  heroImageUrl: string;
  openingDropCap: string;
  narrativeParagraphs: string[];
  pullQuote: string;
  pullQuoteAttribution: string;
  revitalizationNote: string;
  visitingHours: string;
  etiquetteRules: string[];
  figures: HeritageFigure[];
  routes: PilgrimRoute[];
  gallery: GalleryItem[];
  updatedAt: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  category: 'Pemerintahan' | 'Wisata Religi' | 'Layanan Warga' | 'Statistik';
  publishedDate: string;
  summary: string;
  content: string;
  author: string;
  isFeatured: boolean;
}

export interface InquiryItem {
  id: string;
  name: string;
  phoneOrEmail: string;
  topic: 'Informasi Administrasi' | 'Rombongan Ziarah Makam Aulia Sono' | 'Koreksi Data Wilayah' | 'Lainnya';
  originCity: string;
  message: string;
  status: 'Baru' | 'Diproses' | 'Selesai';
  createdAt: string;
}

export interface PortalPublicData {
  profile: VillageProfile;
  stats: TerritoryStats;
  officials: VillageOfficial[];
  heritage: HeritageContent;
  announcements: AnnouncementItem[];
}

export interface AiChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
