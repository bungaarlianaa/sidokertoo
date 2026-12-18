import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Crop,
  Download,
  Edit3,
  Loader2,
  LogOut,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ImageCropModal, type CropAspectPreset } from '../components/ImageCropModal';
import type {
  AnnouncementItem,
  DusunItem,
  GalleryItem,
  HeritageFigure,
  OfficialCategory,
  PilgrimRoute,
  PortalPublicData,
  VillageOfficial,
} from '../types';
import {
  adminAddAnnouncement,
  adminAddGallery,
  adminAddOfficial,
  adminDeleteAnnouncement,
  adminDeleteGallery,
  adminDeleteOfficial,
  adminDownloadProjectZip,
  adminDraftAnnouncementAi,
  adminLogin,
  adminLogout,
  adminUpdateAnnouncement,
  adminUpdateGallery,
  adminUpdateHeritage,
  adminUpdateOfficial,
  adminUpdateProfile,
  adminUpdateStats,
  verifyAdminToken,
} from '../lib/api';

interface AdminPageProps {
  data: PortalPublicData;
  onRefresh: () => Promise<void>;
}

type AdminTab = 'beranda' | 'statistik' | 'perangkat' | 'pengumuman' | 'konten';

const STORAGE_KEY = 'sidokerto_admin_token';

export function AdminPage({ data, onRefresh }: AdminPageProps) {
  const [token, setToken] = useState<string>(() => localStorage.getItem(STORAGE_KEY) || '');
  const [authChecked, setAuthChecked] = useState(false);
  const [username, setUsername] = useState('admin.sidokerto');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('beranda');
  const [toast, setToast] = useState<{ id: number; type: 'ok' | 'err'; text: string } | null>(null);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Tab 1: Beranda & Sambutan Kepala Desa
  const [tagline, setTagline] = useState(data.profile.tagline);
  const [heroDescription, setHeroDescription] = useState(data.profile.heroDescription);
  const [leaderName, setLeaderName] = useState(data.profile.leaderName);
  const [leaderTitle, setLeaderTitle] = useState(data.profile.leaderTitle);
  const [leaderGreeting, setLeaderGreeting] = useState(data.profile.leaderGreeting);
  const [leaderPhotoUrl, setLeaderPhotoUrl] = useState(data.profile.leaderPhotoUrl);
  const [savingHome, setSavingHome] = useState(false);

  // Tab 2: Statistik Wilayah
  const [areaHectares, setAreaHectares] = useState(String(data.stats.areaHectares));
  const [populationEstimate, setPopulationEstimate] = useState(String(data.stats.populationEstimate));
  const [householdsEstimate, setHouseholdsEstimate] = useState(String(data.stats.householdsEstimate));
  const [statsStatusNote, setStatsStatusNote] = useState(data.stats.statsStatusNote);
  const [dusunList, setDusunList] = useState<DusunItem[]>(data.stats.dusunList);
  const [savingStats, setSavingStats] = useState(false);
  const [popPeriod, setPopPeriod] = useState(data.stats.population?.periodLabel ?? data.stats.lastValidatedAt);
  const [popCycle, setPopCycle] = useState(data.stats.population?.updateCycle ?? 'Diperbarui setiap 3–5 bulan');
  const [popMale, setPopMale] = useState(data.stats.population?.maleCount != null ? String(data.stats.population.maleCount) : '');
  const [popFemale, setPopFemale] = useState(data.stats.population?.femaleCount != null ? String(data.stats.population.femaleCount) : '');
  const [popNote, setPopNote] = useState(data.stats.population?.note ?? '');
  const [nbDesa, setNbDesa] = useState(String(data.stats.neighborDesaCount ?? 7));
  const [nbKel, setNbKel] = useState(String(data.stats.neighborKelurahanCount ?? 1));

  // Tab 3: Struktur Pemerintahan Desa
  const [editingOfficial, setEditingOfficial] = useState<VillageOfficial | null>(null);
  const [offName, setOffName] = useState('');
  const [offRole, setOffRole] = useState('');
  const [offCategory, setOffCategory] = useState<OfficialCategory>('Pelaksana Teknis');
  const [offRank, setOffRank] = useState('12');
  const [offNipOrSk, setOffNipOrSk] = useState('Perangkat Desa Sidokerto');
  const [offDuty, setOffDuty] = useState('');
  const [offPhoto, setOffPhoto] = useState('');
  const [savingOfficial, setSavingOfficial] = useState(false);

  // Modal Crop & Pencahayaan Foto
  const [cropJob, setCropJob] = useState<{
    src: string;
    title: string;
    defaultAspect: CropAspectPreset;
    onApply: (dataUrl: string) => void;
  } | null>(null);

  // Tab 4: Berita & Draf AI (Tambah + Edit + Hapus)
  const [editingAnnouncement, setEditingAnnouncement] = useState<AnnouncementItem | null>(null);
  const [aiNotes, setAiNotes] = useState('');
  const [aiDrafting, setAiDrafting] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annCategory, setAnnCategory] = useState<AnnouncementItem['category']>('Pemerintahan');
  const [annSummary, setAnnSummary] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annAuthor, setAnnAuthor] = useState('Pemerintah Desa Sidokerto');
  const [savingAnn, setSavingAnn] = useState(false);

  // Tab 5A: Profil, Visi-Misi, Batas & Kontak
  const [officeAddress, setOfficeAddress] = useState(data.profile.officeAddress);
  const [altOfficeAddress, setAltOfficeAddress] = useState(data.profile.altOfficeAddress);
  const [phone, setPhone] = useState(data.profile.phone);
  const [email, setEmail] = useState(data.profile.email);
  const [officeHours, setOfficeHours] = useState(data.profile.officeHours);
  const [shortHistory, setShortHistory] = useState(data.profile.shortHistory);
  const [vision, setVision] = useState(data.profile.vision);
  const [missionsText, setMissionsText] = useState(data.profile.missions.join('\n'));
  const [boundNorth, setBoundNorth] = useState(data.profile.boundaries.north);
  const [boundSouth, setBoundSouth] = useState(data.profile.boundaries.south);
  const [boundWest, setBoundWest] = useState(data.profile.boundaries.west);
  const [boundEast, setBoundEast] = useState(data.profile.boundaries.east);
  const [officeMapQuery, setOfficeMapQuery] = useState(data.profile.maps.officeQuery);
  const [makamMapQuery, setMakamMapQuery] = useState(data.profile.maps.makamQuery);
  const [officePhotoUrl, setOfficePhotoUrl] = useState(data.profile.officePhotoUrl);
  const [structureChartUrl, setStructureChartUrl] = useState(data.profile.structureChartUrl ?? '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Tab 5B: Jelajah Religi (Makam Aulia Sono) + Tokoh + Rute
  const [heritageTitle, setHeritageTitle] = useState(data.heritage.title);
  const [heritageSubtitle, setHeritageSubtitle] = useState(data.heritage.subtitle);
  const [heritageHeroUrl, setHeritageHeroUrl] = useState(data.heritage.heroImageUrl);
  const [heritageHours, setHeritageHours] = useState(data.heritage.visitingHours);
  const [heritageDropCap, setHeritageDropCap] = useState(data.heritage.openingDropCap);
  const [heritageNarrativeText, setHeritageNarrativeText] = useState(
    data.heritage.narrativeParagraphs.join('\n\n'),
  );
  const [heritageQuote, setHeritageQuote] = useState(data.heritage.pullQuote);
  const [heritageQuoteSource, setHeritageQuoteSource] = useState(data.heritage.pullQuoteAttribution);
  const [heritageRevitalization, setHeritageRevitalization] = useState(data.heritage.revitalizationNote);
  const [heritageEtiquetteText, setHeritageEtiquetteText] = useState(
    data.heritage.etiquetteRules.join('\n'),
  );
  const [figures, setFigures] = useState<HeritageFigure[]>(data.heritage.figures);
  const [editingFigureId, setEditingFigureId] = useState<string | null>(null);
  const [figName, setFigName] = useState('');
  const [figRelation, setFigRelation] = useState('');
  const [figEra, setFigEra] = useState('');
  const [figDesc, setFigDesc] = useState('');

  const [routes, setRoutes] = useState<PilgrimRoute[]>(data.heritage.routes);
  const [editingRouteId, setEditingRouteId] = useState<string | null>(null);
  const [routeOrigin, setRouteOrigin] = useState('');
  const [routeDuration, setRouteDuration] = useState('');
  const [routeDistance, setRouteDistance] = useState('');
  const [routeStepsText, setRouteStepsText] = useState('');
  const [savingHeritage, setSavingHeritage] = useState(false);

  // Tab 5C: Galeri Foto (Tambah + Edit + Hapus)
  const [editingGallery, setEditingGallery] = useState<GalleryItem | null>(null);
  const [galTitle, setGalTitle] = useState('');
  const [galCategory, setGalCategory] = useState<
    'Cagar Budaya' | 'Arsip Sejarah' | 'Fasilitas Peziarah' | 'Pemerintahan' | 'Dokumentasi Kegiatan'
  >('Cagar Budaya');
  const [galDateLabel, setGalDateLabel] = useState('Dokumentasi Desa 2026');
  const [galCaption, setGalCaption] = useState('');
  const [galImageUrl, setGalImageUrl] = useState(
    '/assets/sidokerto/gerbang_makam_aulia_sono.jpg',
  );
  const [savingGallery, setSavingGallery] = useState(false);

  const notify = (type: 'ok' | 'err', text: string) => {
    const id = Date.now();
    setToast({ id, type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 4500);
  };

  useEffect(() => {
    let active = true;
    if (!token) {
      setAuthChecked(true);
      return;
    }
    verifyAdminToken(token).then((ok) => {
      if (!active) return;
      if (!ok) {
        localStorage.removeItem(STORAGE_KEY);
        setToken('');
      }
      setAuthChecked(true);
    });
    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    setTagline(data.profile.tagline);
    setHeroDescription(data.profile.heroDescription);
    setLeaderName(data.profile.leaderName);
    setLeaderTitle(data.profile.leaderTitle);
    setLeaderGreeting(data.profile.leaderGreeting);
    setLeaderPhotoUrl(data.profile.leaderPhotoUrl);

    setAreaHectares(String(data.stats.areaHectares));
    setPopulationEstimate(String(data.stats.populationEstimate));
    setHouseholdsEstimate(String(data.stats.householdsEstimate));
    setStatsStatusNote(data.stats.statsStatusNote);
    setDusunList(data.stats.dusunList);

    setOfficeAddress(data.profile.officeAddress);
    setAltOfficeAddress(data.profile.altOfficeAddress);
    setPhone(data.profile.phone);
    setEmail(data.profile.email);
    setOfficeHours(data.profile.officeHours);
    setShortHistory(data.profile.shortHistory);
    setVision(data.profile.vision);
    setMissionsText(data.profile.missions.join('\n'));
    setBoundNorth(data.profile.boundaries.north);
    setBoundSouth(data.profile.boundaries.south);
    setBoundWest(data.profile.boundaries.west);
    setBoundEast(data.profile.boundaries.east);
    setOfficeMapQuery(data.profile.maps.officeQuery);
    setMakamMapQuery(data.profile.maps.makamQuery);
    setOfficePhotoUrl(data.profile.officePhotoUrl);
    setStructureChartUrl(data.profile.structureChartUrl ?? '');

    setHeritageTitle(data.heritage.title);
    setHeritageSubtitle(data.heritage.subtitle);
    setHeritageHeroUrl(data.heritage.heroImageUrl);
    setHeritageHours(data.heritage.visitingHours);
    setHeritageDropCap(data.heritage.openingDropCap);
    setHeritageNarrativeText(data.heritage.narrativeParagraphs.join('\n\n'));
    setHeritageQuote(data.heritage.pullQuote);
    setHeritageQuoteSource(data.heritage.pullQuoteAttribution);
    setHeritageRevitalization(data.heritage.revitalizationNote);
    setHeritageEtiquetteText(data.heritage.etiquetteRules.join('\n'));
    setFigures(data.heritage.figures);
    setRoutes(data.heritage.routes);
  }, [data]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await adminLogin(username.trim(), password);
      localStorage.setItem(STORAGE_KEY, res.token);
      setToken(res.token);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Gagal masuk ke Portal Admin.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await adminLogout(token);
    localStorage.removeItem(STORAGE_KEY);
    setToken('');
  };

  const openCropEditor = (
    src: string,
    title: string,
    defaultAspect: CropAspectPreset,
    onApply: (dataUrl: string) => void,
  ) => {
    setCropJob({ src, title, defaultAspect, onApply });
  };

  const readImageFileAndCrop = (
    inputEl: HTMLInputElement,
    title: string,
    defaultAspect: CropAspectPreset,
    onDone: (dataUrl: string) => void,
  ) => {
    const file = inputEl.files?.[0];
    inputEl.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      notify('err', 'Ukuran file asli maksimal 10 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        openCropEditor(reader.result, title, defaultAspect, onDone);
      }
    };
    reader.readAsDataURL(file);
  };

  const readImageFileDirect = (inputEl: HTMLInputElement, onDone: (dataUrl: string) => void) => {
    const file = inputEl.files?.[0];
    inputEl.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      notify('err', 'Ukuran file maksimal 10 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onDone(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveHomeAndGreeting = async (e: FormEvent) => {
    e.preventDefault();
    setSavingHome(true);
    try {
      await adminUpdateProfile(token, {
        tagline: tagline.trim(),
        heroDescription: heroDescription.trim(),
        leaderName: leaderName.trim(),
        leaderTitle: leaderTitle.trim(),
        leaderGreeting: leaderGreeting.trim(),
        leaderPhotoUrl: leaderPhotoUrl.trim(),
      });
      await onRefresh();
      notify('ok', 'Teks Beranda dan Sambutan Kepala Desa berhasil diperbarui.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menyimpan Beranda & Sambutan.');
    } finally {
      setSavingHome(false);
    }
  };

  const updateDusunField = (id: string, field: keyof DusunItem, value: string | number | boolean) => {
    setDusunList((prev) => prev.map((d) => (d.id === id ? { ...d, [field]: value } : d)));
  };

  const updateDusunFacility = (id: string, key: 'sd' | 'tps' | 'pasar' | 'lainnya', text: string) => {
    const items = text.split('\n').map((x) => x.trim()).filter(Boolean);
    setDusunList((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, facilities: { sd: [], tps: [], pasar: [], lainnya: [], ...(d.facilities ?? {}), [key]: items } }
          : d,
      ),
    );
  };

  const handleAddDusun = () => {
    setDusunList((prev) => [
      ...prev,
      {
        id: `dusun-${Date.now()}`,
        name: 'Dusun Baru',
        rwCount: 1,
        rtCount: 4,
        estimatedKk: 200,
        notes: 'Wilayah permukiman desa.',
        isTemplate: false,
      },
    ]);
  };

  const handleSaveStats = async (e: FormEvent) => {
    e.preventDefault();
    setSavingStats(true);
    try {
      await adminUpdateStats(token, {
        totalDusun: dusunList.length,
        totalRw: dusunList.reduce((sum, d) => sum + (Number(d.rwCount) || 0), 0),
        totalRt: dusunList.reduce((sum, d) => sum + (Number(d.rtCount) || 0), 0),
        areaHectares: Number(areaHectares) || 171.95,
        populationEstimate: Number(populationEstimate) || 0,
        householdsEstimate: Number(householdsEstimate) || 0,
        statsStatusNote: statsStatusNote.trim(),
        isTemplate: false,
        neighborDesaCount: Number(nbDesa) || 0,
        neighborKelurahanCount: Number(nbKel) || 0,
        population: {
          periodLabel: popPeriod.trim(),
          updateCycle: popCycle.trim(),
          maleCount: popMale.trim() === '' ? null : Number(popMale),
          femaleCount: popFemale.trim() === '' ? null : Number(popFemale),
          note: popNote.trim(),
        },
        dusunList,
      });
      await onRefresh();
      notify('ok', 'Statistik wilayah dan rincian dusun berhasil diperbarui ke Beranda & Profil.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menyimpan statistik wilayah.');
    } finally {
      setSavingStats(false);
    }
  };

  const startEditOfficial = (off: VillageOfficial) => {
    setEditingOfficial(off);
    setOffName(off.name);
    setOffRole(off.role);
    setOffCategory(off.category);
    setOffRank(String(off.rankOrder));
    setOffNipOrSk(off.nipOrSk);
    setOffDuty(off.dutySummary);
    setOffPhoto(off.photoUrl ?? '');
  };

  const resetOfficialForm = () => {
    setEditingOfficial(null);
    setOffName('');
    setOffRole('');
    setOffCategory('Pelaksana Teknis');
    setOffRank(String(data.officials.length + 1));
    setOffNipOrSk('Perangkat Desa Sidokerto');
    setOffDuty('');
    setOffPhoto('');
  };

  const handleSaveOfficial = async (e: FormEvent) => {
    e.preventDefault();
    setSavingOfficial(true);
    try {
      const payload = {
        name: offName.trim(),
        role: offRole.trim(),
        category: offCategory,
        rankOrder: Number(offRank) || 99,
        nipOrSk: offNipOrSk.trim() || 'Perangkat Desa Sidokerto',
        dutySummary: offDuty.trim(),
        isTemplate: false,
        photoUrl: offPhoto.trim(),
      };
      if (editingOfficial) {
        await adminUpdateOfficial(token, editingOfficial.id, payload);
        notify('ok', `Data perangkat "${payload.name}" berhasil diperbarui.`);
      } else {
        await adminAddOfficial(token, payload);
        notify('ok', `Perangkat baru "${payload.name}" berhasil ditambahkan.`);
      }
      resetOfficialForm();
      await onRefresh();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menyimpan data perangkat desa.');
    } finally {
      setSavingOfficial(false);
    }
  };

  const handleDeleteOfficial = async (off: VillageOfficial) => {
    setDeletingId(off.id);
    try {
      await adminDeleteOfficial(token, off.id);
      if (editingOfficial?.id === off.id) resetOfficialForm();
      await onRefresh();
      notify('ok', `Data perangkat "${off.name}" dihapus.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menghapus perangkat.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleAiDraft = async () => {
    if (!aiNotes.trim()) {
      notify('err', 'Tuliskan poin catatan singkat terlebih dahulu.');
      return;
    }
    setAiDrafting(true);
    try {
      const draft = await adminDraftAnnouncementAi(token, aiNotes, annCategory);
      setAnnTitle(draft.title);
      setAnnCategory(draft.category);
      setAnnSummary(draft.summary);
      setAnnContent(draft.content);
      notify('ok', 'Draf pengumuman tersusun oleh AI. Silakan tinjau sebelum diterbitkan.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menyusun draf AI.');
    } finally {
      setAiDrafting(false);
    }
  };

  const startEditAnnouncement = (ann: AnnouncementItem) => {
    setEditingAnnouncement(ann);
    setAnnTitle(ann.title);
    setAnnCategory(ann.category);
    setAnnSummary(ann.summary);
    setAnnContent(ann.content);
    setAnnAuthor(ann.author);
  };

  const resetAnnouncementForm = () => {
    setEditingAnnouncement(null);
    setAnnTitle('');
    setAnnSummary('');
    setAnnContent('');
    setAnnAuthor('Pemerintah Desa Sidokerto');
    setAiNotes('');
  };

  const handleSaveAnnouncement = async (e: FormEvent) => {
    e.preventDefault();
    setSavingAnn(true);
    try {
      if (editingAnnouncement) {
        await adminUpdateAnnouncement(token, editingAnnouncement.id, {
          title: annTitle.trim(),
          category: annCategory,
          summary: annSummary.trim(),
          content: annContent.trim(),
          author: annAuthor.trim(),
        });
        notify('ok', 'Pengumuman berhasil diperbarui.');
      } else {
        await adminAddAnnouncement(token, {
          title: annTitle.trim(),
          category: annCategory,
          summary: annSummary.trim(),
          content: annContent.trim(),
          author: annAuthor.trim(),
          isFeatured: true,
        });
        notify('ok', 'Pengumuman baru berhasil diterbitkan ke Beranda.');
      }
      resetAnnouncementForm();
      await onRefresh();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menyimpan pengumuman.');
    } finally {
      setSavingAnn(false);
    }
  };

  const handleDeleteAnnouncement = async (ann: AnnouncementItem) => {
    setDeletingId(ann.id);
    try {
      await adminDeleteAnnouncement(token, ann.id);
      if (editingAnnouncement?.id === ann.id) resetAnnouncementForm();
      await onRefresh();
      notify('ok', `Pengumuman "${ann.title}" dihapus.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menghapus pengumuman.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaveProfileFull = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const missions = missionsText
        .split('\n')
        .map((m) => m.trim())
        .filter(Boolean);
      await adminUpdateProfile(token, {
        officeAddress: officeAddress.trim(),
        altOfficeAddress: altOfficeAddress.trim(),
        phone: phone.trim(),
        email: email.trim(),
        officeHours: officeHours.trim(),
        officePhotoUrl: officePhotoUrl.trim(),
        structureChartUrl: structureChartUrl.trim(),
        shortHistory: shortHistory.trim(),
        vision: vision.trim(),
        missions,
        boundaries: {
          north: boundNorth.trim(),
          south: boundSouth.trim(),
          west: boundWest.trim(),
          east: boundEast.trim(),
        },
        maps: {
          ...data.profile.maps,
          officeQuery: officeMapQuery.trim(),
          makamQuery: makamMapQuery.trim(),
        },
      });
      await onRefresh();
      notify('ok', 'Profil lengkap, foto balai desa, visi-misi, batas wilayah, dan kontak berhasil disimpan.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menyimpan profil desa.');
    } finally {
      setSavingProfile(false);
    }
  };

  const persistHeritage = async (nextFigures: HeritageFigure[] = figures, nextRoutes: PilgrimRoute[] = routes) => {
    const narrativeParagraphs = heritageNarrativeText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    const etiquetteRules = heritageEtiquetteText
      .split('\n')
      .map((r) => r.trim())
      .filter(Boolean);
    await adminUpdateHeritage(token, {
      title: heritageTitle.trim(),
      subtitle: heritageSubtitle.trim(),
      heroImageUrl: heritageHeroUrl.trim(),
      visitingHours: heritageHours.trim(),
      openingDropCap: heritageDropCap.trim(),
      narrativeParagraphs,
      pullQuote: heritageQuote.trim(),
      pullQuoteAttribution: heritageQuoteSource.trim(),
      revitalizationNote: heritageRevitalization.trim(),
      etiquetteRules,
      figures: nextFigures,
      routes: nextRoutes,
    });
    await onRefresh();
  };

  const handleSaveHeritageFull = async (e: FormEvent) => {
    e.preventDefault();
    setSavingHeritage(true);
    try {
      await persistHeritage();
      notify('ok', 'Seluruh konten halaman Jelajah Religi Makam Aulia Sono berhasil disimpan.');
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menyimpan konten Jelajah Religi.');
    } finally {
      setSavingHeritage(false);
    }
  };

  const startEditFigure = (fig: HeritageFigure) => {
    setEditingFigureId(fig.id);
    setFigName(fig.name);
    setFigRelation(fig.relation);
    setFigEra(fig.era);
    setFigDesc(fig.description);
  };

  const resetFigureForm = () => {
    setEditingFigureId(null);
    setFigName('');
    setFigRelation('');
    setFigEra('');
    setFigDesc('');
  };

  const handleSaveFigure = async () => {
    if (!figName.trim()) {
      notify('err', 'Nama tokoh wajib diisi.');
      return;
    }
    const nextFigures = editingFigureId
      ? figures.map((f) =>
          f.id === editingFigureId
            ? {
                ...f,
                name: figName.trim(),
                relation: figRelation.trim(),
                era: figEra.trim(),
                description: figDesc.trim(),
              }
            : f,
        )
      : [
          ...figures,
          {
            id: `fig-${Date.now()}`,
            name: figName.trim(),
            relation: figRelation.trim(),
            era: figEra.trim(),
            description: figDesc.trim(),
          },
        ];
    setFigures(nextFigures);
    setSavingHeritage(true);
    try {
      await persistHeritage(nextFigures, routes);
      notify('ok', editingFigureId ? 'Data tokoh berhasil diperbarui.' : 'Tokoh baru berhasil ditambahkan.');
      resetFigureForm();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menyimpan data tokoh.');
    } finally {
      setSavingHeritage(false);
    }
  };

  const handleDeleteFigure = async (fig: HeritageFigure) => {
    const nextFigures = figures.filter((f) => f.id !== fig.id);
    setFigures(nextFigures);
    setSavingHeritage(true);
    try {
      await persistHeritage(nextFigures, routes);
      if (editingFigureId === fig.id) resetFigureForm();
      notify('ok', `Tokoh "${fig.name}" dihapus.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menghapus tokoh.');
    } finally {
      setSavingHeritage(false);
    }
  };

  const startEditRoute = (r: PilgrimRoute) => {
    setEditingRouteId(r.id);
    setRouteOrigin(r.origin);
    setRouteDuration(r.duration);
    setRouteDistance(r.distance);
    setRouteStepsText(r.steps.join('\n'));
  };

  const resetRouteForm = () => {
    setEditingRouteId(null);
    setRouteOrigin('');
    setRouteDuration('');
    setRouteDistance('');
    setRouteStepsText('');
  };

  const handleSaveRoute = async () => {
    if (!routeOrigin.trim()) {
      notify('err', 'Titik asal rute wajib diisi.');
      return;
    }
    const steps = routeStepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const nextRoutes = editingRouteId
      ? routes.map((r) =>
          r.id === editingRouteId
            ? {
                ...r,
                origin: routeOrigin.trim(),
                duration: routeDuration.trim(),
                distance: routeDistance.trim(),
                steps,
              }
            : r,
        )
      : [
          ...routes,
          {
            id: `route-${Date.now()}`,
            origin: routeOrigin.trim(),
            duration: routeDuration.trim(),
            distance: routeDistance.trim(),
            steps,
          },
        ];
    setRoutes(nextRoutes);
    setSavingHeritage(true);
    try {
      await persistHeritage(figures, nextRoutes);
      notify('ok', editingRouteId ? 'Rute peziarah berhasil diperbarui.' : 'Rute peziarah baru ditambahkan.');
      resetRouteForm();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menyimpan rute peziarah.');
    } finally {
      setSavingHeritage(false);
    }
  };

  const handleDeleteRoute = async (r: PilgrimRoute) => {
    const nextRoutes = routes.filter((item) => item.id !== r.id);
    setRoutes(nextRoutes);
    setSavingHeritage(true);
    try {
      await persistHeritage(figures, nextRoutes);
      if (editingRouteId === r.id) resetRouteForm();
      notify('ok', `Rute "${r.origin}" dihapus.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menghapus rute.');
    } finally {
      setSavingHeritage(false);
    }
  };

  const startEditGallery = (g: GalleryItem) => {
    setEditingGallery(g);
    setGalTitle(g.title);
    setGalCategory(g.category);
    setGalDateLabel(g.dateLabel);
    setGalCaption(g.caption);
    setGalImageUrl(g.imageUrl);
  };

  const resetGalleryForm = () => {
    setEditingGallery(null);
    setGalTitle('');
    setGalCategory('Cagar Budaya');
    setGalDateLabel('Dokumentasi Desa 2026');
    setGalCaption('');
    setGalImageUrl('/assets/sidokerto/gerbang_makam_aulia_sono.jpg');
  };

  const handleSaveGallery = async (e: FormEvent) => {
    e.preventDefault();
    setSavingGallery(true);
    try {
      if (editingGallery) {
        await adminUpdateGallery(token, editingGallery.id, {
          title: galTitle.trim(),
          category: galCategory,
          dateLabel: galDateLabel.trim() || 'Dokumentasi Desa 2026',
          caption: galCaption.trim(),
          imageUrl: galImageUrl.trim(),
          isTemplate: false,
        });
        notify('ok', `Foto galeri "${galTitle.trim()}" berhasil diperbarui.`);
      } else {
        await adminAddGallery(token, {
          title: galTitle.trim(),
          category: galCategory,
          dateLabel: galDateLabel.trim() || 'Dokumentasi Desa 2026',
          caption: galCaption.trim(),
          imageUrl: galImageUrl.trim(),
          isTemplate: false,
        });
        notify('ok', 'Foto baru berhasil ditambahkan ke Galeri Jelajah Religi.');
      }
      resetGalleryForm();
      await onRefresh();
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menyimpan item galeri.');
    } finally {
      setSavingGallery(false);
    }
  };

  const handleDeleteGallery = async (id: string, title: string) => {
    setDeletingId(id);
    try {
      await adminDeleteGallery(token, id);
      if (editingGallery?.id === id) resetGalleryForm();
      await onRefresh();
      notify('ok', `Foto "${title}" dihapus dari galeri.`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Gagal menghapus item galeri.');
    } finally {
      setDeletingId(null);
    }
  };

  const totalRwPreview = dusunList.reduce((sum, d) => sum + (Number(d.rwCount) || 0), 0);
  const totalRtPreview = dusunList.reduce((sum, d) => sum + (Number(d.rtCount) || 0), 0);
  const totalKkPreview = dusunList.reduce((sum, d) => sum + (Number(d.estimatedKk) || 0), 0);

  if (!authChecked) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-20 text-center text-sm text-stone-600 inline-flex items-center justify-center gap-2 w-full">
        <Loader2 className="w-4 h-4 animate-spin text-[#1B3B2B]" />
        <span>Memeriksa sesi pengelola portal...</span>
      </div>
    );
  }

  if (!token) {
    return (
      <section className="max-w-md mx-auto px-4 py-14">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-widest text-[#8C4A27]">
              Manajemen Konten Desa
            </p>
            <h1 className="font-display text-2xl font-semibold text-[#1C1917]">
              Masuk Portal Admin Sidokerto
            </h1>
            <p className="text-xs text-stone-600 leading-relaxed">
              Kelola seluruh isi website desa: sambutan &amp; foto Kepala Desa, statistik dusun, struktur desa, berita AI, profil, wisata religi, hingga galeri foto.
            </p>
          </div>

          {loginError && (
            <div className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-md px-3 py-2 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="adm-user" className="block text-xs font-semibold text-stone-700">
                Nama Pengguna
              </label>
              <input
                id="adm-user"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full text-sm px-3 py-2.5 border border-stone-300 rounded-md bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="adm-pass" className="block text-xs font-semibold text-stone-700">
                Kata Sandi
              </label>
              <input
                id="adm-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi admin"
                className="w-full text-sm px-3 py-2.5 border border-stone-300 rounded-md bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-2.5 rounded-md bg-[#1B3B2B] text-[#FAF8F4] text-sm font-semibold hover:bg-[#142D20] disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {loggingIn && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loggingIn ? 'Memverifikasi...' : 'Masuk ke Panel Admin'}</span>
            </button>
          </form>

          <div className="pt-4 border-t border-stone-200 text-xs text-stone-600 space-y-1">
            <p className="font-semibold text-[#1C1917]">Akses Pengelola / Demo:</p>
            <p>
              Pengguna:{' '}
              <code className="font-mono bg-[#F2EFE9] px-1.5 py-0.5 rounded">admin.sidokerto</code> ·
              Sandi: <code className="font-mono bg-[#F2EFE9] px-1.5 py-0.5 rounded">sidokerto2026</code>
            </p>
          </div>
        </motion.div>
      </section>
    );
  }

  const TABS: Array<{ id: AdminTab; label: string; count?: number }> = [
    { id: 'beranda', label: 'Beranda & Sambutan' },
    { id: 'statistik', label: 'Statistik Wilayah', count: dusunList.length },
    { id: 'perangkat', label: 'Struktur Desa', count: data.officials.length },
    { id: 'pengumuman', label: 'Berita & Draf AI', count: data.announcements.length },
    { id: 'konten', label: 'Profil, Religi & Galeri', count: data.heritage.gallery.length },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Floating Animated Success / Error Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            aria-live="polite"
            className={`fixed bottom-5 right-5 z-50 max-w-md rounded-xl border px-4 py-3.5 text-sm shadow-xl flex items-center gap-3 ${
              toast.type === 'ok'
                ? 'bg-[#1B3B2B] border-[#142D20] text-[#FAF8F4]'
                : 'bg-red-900 border-red-950 text-white'
            }`}
          >
            {toast.type === 'ok' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-300" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 text-red-200" />
            )}
            <span className="leading-snug">{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Tutup notifikasi"
              className="p-1 rounded hover:bg-white/10 shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#8C4A27]">
            Panel Pengelola Konten Penuh (CMS) · Kode Desa {data.profile.kemendagriCode}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            Administrasi Portal Desa Sidokerto
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={downloadingZip}
            onClick={async () => {
              setDownloadingZip(true);
              try {
                await adminDownloadProjectZip(token);
                notify('ok', 'Arsip ZIP kode proyek berhasil diunduh.');
              } catch (err) {
                notify('err', err instanceof Error ? err.message : 'Gagal mengunduh ZIP.');
              } finally {
                setDownloadingZip(false);
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#1B3B2B] text-[#FAF8F4] text-xs font-semibold hover:bg-[#142D20] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {downloadingZip ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>{downloadingZip ? 'Menyiapkan ZIP...' : 'Unduh Proyek (.zip)'}</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* 5 Clean Responsive Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-[#F2EFE9] border border-stone-200 rounded-lg w-full lg:w-fit">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap inline-flex items-center gap-2 cursor-pointer ${
              activeTab === t.id
                ? 'bg-white text-[#1B3B2B] shadow-sm'
                : 'text-stone-600 hover:text-[#1C1917]'
            }`}
          >
            <span>{t.label}</span>
            {typeof t.count === 'number' && (
              <span className="font-mono text-[11px] text-stone-400 tabular-nums">({t.count})</span>
            )}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* TAB 1: BERANDA & SAMBUTAN KEPALA DESA */}
        {activeTab === 'beranda' && (
          <motion.form
            key="tab-beranda"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleSaveHomeAndGreeting}
            className="bg-white border border-stone-200 rounded-xl p-5 sm:p-6 space-y-6"
          >
            <div className="border-b border-stone-200 pb-4">
              <h2 className="font-display text-xl font-semibold text-[#1C1917]">
                Teks Utama Beranda &amp; Sambutan Kepala Desa
              </h2>
              <p className="text-xs text-stone-600 mt-0.5">
                Perubahan di halaman ini langsung memperbarui judul atas Beranda serta kartu sambutan dan foto resmi Kepala Desa.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">
                    Judul Besar Beranda (Hero Title)
                  </label>
                  <input
                    type="text"
                    required
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">
                    Deskripsi Pengantar Beranda
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={heroDescription}
                    onChange={(e) => setHeroDescription(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-stone-700">
                      Nama Kepala Desa
                    </label>
                    <input
                      type="text"
                      required
                      value={leaderName}
                      onChange={(e) => setLeaderName(e.target.value)}
                      className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-stone-700">
                      Jabatan Lengkap
                    </label>
                    <input
                      type="text"
                      required
                      value={leaderTitle}
                      onChange={(e) => setLeaderTitle(e.target.value)}
                      className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">
                    Teks Sambutan Kepala Desa
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={leaderGreeting}
                    onChange={(e) => setLeaderGreeting(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                  />
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#FAF8F4] border border-stone-200 rounded-xl p-5 space-y-4">
                <h3 className="font-display text-base font-semibold text-[#1C1917]">
                  Foto Resmi Kepala Desa (Opsional)
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Jika belum mengunggah foto Kepala Desa, Beranda menampilkan bingkai resmi Lambang Kabupaten Sidoarjo. Setelah memilih foto, editor crop otomatis terbuka agar posisi wajah pas 4:5.
                </p>

                {leaderPhotoUrl ? (
                  <div className="space-y-3">
                    <img
                      src={leaderPhotoUrl}
                      alt={leaderName}
                      className="w-40 aspect-[4/5] object-cover object-top rounded-lg border border-stone-300"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          openCropEditor(
                            leaderPhotoUrl,
                            'Crop & Sesuaikan Foto Kepala Desa',
                            '4:5',
                            setLeaderPhotoUrl,
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-stone-300 text-[#181A18] bg-white hover:bg-stone-100 cursor-pointer"
                      >
                        <Crop className="w-3.5 h-3.5 text-[#1B3B2B]" />
                        <span>Crop &amp; Sesuaikan</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setLeaderPhotoUrl('')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-red-200 text-red-700 bg-white hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus Foto</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-lg border border-dashed border-stone-300 bg-white text-xs text-stone-500">
                    Belum ada foto diunggah (menggunakan tampilan Lambang Kabupaten Sidoarjo).
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-stone-700">
                    Unggah &amp; Crop Foto Baru (JPG/PNG/WebP)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      readImageFileAndCrop(
                        e.currentTarget,
                        'Crop & Sesuaikan Foto Kepala Desa',
                        '4:5',
                        setLeaderPhotoUrl,
                      )
                    }
                    className="w-full text-xs text-stone-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-[#F2EFE9] file:text-[#1C1917] file:font-semibold"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-stone-200">
              <button
                type="submit"
                disabled={savingHome}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#1B3B2B] text-[#FAF8F4] text-sm font-semibold hover:bg-[#142D20] disabled:opacity-50 cursor-pointer"
              >
                {savingHome && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{savingHome ? 'Menyimpan...' : 'Simpan Beranda & Sambutan'}</span>
              </button>
            </div>
          </motion.form>
        )}

        {/* TAB 2: STATISTIK WILAYAH */}
        {activeTab === 'statistik' && (
          <motion.form
            key="tab-statistik"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleSaveStats}
            className="space-y-6 bg-white border border-stone-200 rounded-xl p-5 sm:p-6"
          >
            <div className="border-b border-stone-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1C1917]">
                  Statistik Wilayah (Dusun, RW, RT)
                </h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  Ringkasan di Beranda otomatis menghitung ulang total Dusun, RW, dan RT dari tabel di bawah.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddDusun}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-stone-300 bg-[#FAF8F4] hover:bg-[#F2EFE9] self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Dusun</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-stone-700">Luas Wilayah (Ha)</label>
                <input
                  type="number"
                  step="0.01"
                  value={areaHectares}
                  onChange={(e) => setAreaHectares(e.target.value)}
                  className="w-full text-sm font-mono px-3 py-2 border border-stone-300 rounded-md bg-[#FAF8F4] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-stone-700">Est. Penduduk (Jiwa)</label>
                <input
                  type="number"
                  value={populationEstimate}
                  onChange={(e) => setPopulationEstimate(e.target.value)}
                  className="w-full text-sm font-mono px-3 py-2 border border-stone-300 rounded-md bg-[#FAF8F4] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-stone-700">Est. Kepala Keluarga</label>
                  <button
                    type="button"
                    onClick={() => setHouseholdsEstimate(String(totalKkPreview))}
                    className="text-[11px] font-semibold text-[#1B3B2B] hover:underline cursor-pointer"
                  >
                    Ikuti Tabel ({totalKkPreview.toLocaleString('id-ID')})
                  </button>
                </div>
                <input
                  type="number"
                  value={householdsEstimate}
                  onChange={(e) => setHouseholdsEstimate(e.target.value)}
                  className="w-full text-sm font-mono px-3 py-2 border border-stone-300 rounded-md bg-[#FAF8F4] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-stone-700">
                Catatan Penjelasan Statistik di Beranda
              </label>
              <textarea
                rows={2}
                value={statsStatusNote}
                onChange={(e) => setStatsStatusNote(e.target.value)}
                className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md bg-[#FAF8F4] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
              />
            </div>

            {/* Responsive Table for Dusun Editing */}
            <div className="border border-stone-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F2EFE9] border-b border-stone-200 text-xs font-semibold text-stone-600">
                      <th className="py-3 px-4 w-56">Nama Dusun</th>
                      <th className="py-3 px-3 w-20 text-right">RW</th>
                      <th className="py-3 px-3 w-20 text-right">RT</th>
                      <th className="py-3 px-3 w-28 text-right">Est. KK</th>
                      <th className="py-3 px-4">Keterangan Wilayah</th>
                      <th className="py-3 px-3 w-16 text-center">Hapus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-sm">
                    {dusunList.map((d) => (
                      <tr key={d.id} className="hover:bg-[#FAF8F4]/80 transition-colors">
                        <td className="py-2.5 px-4">
                          <input
                            type="text"
                            aria-label={`Nama ${d.name}`}
                            value={d.name}
                            onChange={(e) => updateDusunField(d.id, 'name', e.target.value)}
                            className="w-full text-sm font-medium px-2.5 py-1.5 border border-stone-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min={0}
                            aria-label={`Jumlah RW ${d.name}`}
                            value={d.rwCount}
                            onChange={(e) => updateDusunField(d.id, 'rwCount', Number(e.target.value))}
                            className="w-full text-sm text-right font-mono px-2 py-1.5 border border-stone-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min={0}
                            aria-label={`Jumlah RT ${d.name}`}
                            value={d.rtCount}
                            onChange={(e) => updateDusunField(d.id, 'rtCount', Number(e.target.value))}
                            className="w-full text-sm text-right font-mono px-2 py-1.5 border border-stone-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                          />
                        </td>
                        <td className="py-2.5 px-3">
                          <input
                            type="number"
                            min={0}
                            aria-label={`Estimasi KK ${d.name}`}
                            value={d.estimatedKk}
                            onChange={(e) =>
                              updateDusunField(d.id, 'estimatedKk', Number(e.target.value))
                            }
                            className="w-full text-sm text-right font-mono px-2 py-1.5 border border-stone-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                          />
                        </td>
                        <td className="py-2.5 px-4">
                          <input
                            type="text"
                            aria-label={`Keterangan ${d.name}`}
                            value={d.notes}
                            onChange={(e) => updateDusunField(d.id, 'notes', e.target.value)}
                            className="w-full text-xs px-2.5 py-1.5 border border-stone-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            aria-label={`Hapus ${d.name}`}
                            onClick={() =>
                              setDusunList((prev) => prev.filter((item) => item.id !== d.id))
                            }
                            className="p-2 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#FAF8F4] border-t border-stone-200 text-xs font-semibold text-[#1B3B2B]">
                      <td className="py-3 px-4">Total Keseluruhan ({dusunList.length} Dusun)</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">{totalRwPreview}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">{totalRtPreview}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        {totalKkPreview.toLocaleString('id-ID')}
                      </td>
                      <td colSpan={2} className="py-3 px-4 text-stone-500 font-normal">
                        Otomatis disinkronkan ke Beranda saat disimpan
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div className="space-y-4 border-t border-stone-200 pt-5">
              <h3 className="font-display text-base font-semibold text-[#1C1917]">Statistik Kependudukan (perbarui tiap 3–5 bulan)</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <label className="text-xs font-medium text-stone-600 space-y-1 block">Periode data
                  <input value={popPeriod} onChange={(e) => setPopPeriod(e.target.value)} className="w-full text-sm px-2.5 py-2 border border-stone-300 rounded bg-white" />
                </label>
                <label className="text-xs font-medium text-stone-600 space-y-1 block">Siklus pembaruan
                  <input value={popCycle} onChange={(e) => setPopCycle(e.target.value)} className="w-full text-sm px-2.5 py-2 border border-stone-300 rounded bg-white" />
                </label>
                <label className="text-xs font-medium text-stone-600 space-y-1 block">Jumlah laki-laki
                  <input type="number" min={0} value={popMale} onChange={(e) => setPopMale(e.target.value)} className="w-full text-sm px-2.5 py-2 border border-stone-300 rounded bg-white font-mono" />
                </label>
                <label className="text-xs font-medium text-stone-600 space-y-1 block">Jumlah perempuan
                  <input type="number" min={0} value={popFemale} onChange={(e) => setPopFemale(e.target.value)} className="w-full text-sm px-2.5 py-2 border border-stone-300 rounded bg-white font-mono" />
                </label>
                <label className="text-xs font-medium text-stone-600 space-y-1 block">Berbatasan dengan (jumlah Desa)
                  <input type="number" min={0} value={nbDesa} onChange={(e) => setNbDesa(e.target.value)} className="w-full text-sm px-2.5 py-2 border border-stone-300 rounded bg-white font-mono" />
                </label>
                <label className="text-xs font-medium text-stone-600 space-y-1 block">Berbatasan dengan (jumlah Kelurahan)
                  <input type="number" min={0} value={nbKel} onChange={(e) => setNbKel(e.target.value)} className="w-full text-sm px-2.5 py-2 border border-stone-300 rounded bg-white font-mono" />
                </label>
                <label className="text-xs font-medium text-stone-600 space-y-1 block sm:col-span-2">Catatan
                  <input value={popNote} onChange={(e) => setPopNote(e.target.value)} className="w-full text-sm px-2.5 py-2 border border-stone-300 rounded bg-white" />
                </label>
              </div>
            </div>

            <div className="space-y-4 border-t border-stone-200 pt-5">
              <h3 className="font-display text-base font-semibold text-[#1C1917]">Informasi per Dusun: Jiwa, SD, TPS, Pasar, Lainnya</h3>
              <p className="text-xs text-stone-500">Untuk SD, TPS, dan Pasar tulis satu nama per baris. Kosongkan jika belum terdata.</p>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {dusunList.map((d) => (
                  <div key={d.id} className="border border-stone-200 rounded-lg p-4 space-y-2.5 bg-[#FAF8F4]">
                    <p className="text-sm font-semibold text-[#1B3B2B]">{d.name}</p>
                    <label className="text-xs font-medium text-stone-600 space-y-1 block">Jumlah jiwa
                      <input type="number" min={0} value={d.populationCount ?? ''} onChange={(e) => updateDusunField(d.id, 'populationCount', e.target.value === '' ? (null as unknown as number) : Number(e.target.value))} className="w-full text-sm px-2.5 py-1.5 border border-stone-300 rounded bg-white font-mono" />
                    </label>
                    {(['sd', 'tps', 'pasar', 'lainnya'] as const).map((k) => (
                      <label key={k} className="text-xs font-medium text-stone-600 space-y-1 block">
                        {k === 'sd' ? 'Sekolah Dasar (SD)' : k === 'tps' ? 'TPS' : k === 'pasar' ? 'Pasar' : 'Lainnya (TK/PAUD, masjid, balai, dll.)'}
                        <textarea rows={2} value={(d.facilities?.[k] ?? []).join('\n')} onChange={(e) => updateDusunFacility(d.id, k, e.target.value)} className="w-full text-xs px-2.5 py-1.5 border border-stone-300 rounded bg-white" />
                      </label>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingStats}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#1B3B2B] text-[#FAF8F4] text-sm font-semibold hover:bg-[#142D20] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {savingStats && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{savingStats ? 'Menyimpan Statistik...' : 'Simpan Statistik Wilayah'}</span>
              </button>
            </div>
          </motion.form>
        )}

        {/* TAB 3: STRUKTUR PEMERINTAHAN DESA */}
        {activeTab === 'perangkat' && (
          <motion.div
            key="tab-perangkat"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <form
              onSubmit={handleSaveOfficial}
              className="lg:col-span-4 bg-white border border-stone-200 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-[#1C1917]">
                  {editingOfficial ? 'Ubah Perangkat Desa' : 'Tambah Perangkat Desa'}
                </h2>
                {editingOfficial && (
                  <button
                    type="button"
                    onClick={resetOfficialForm}
                    className="text-xs text-stone-500 hover:underline cursor-pointer"
                  >
                    Batal Edit
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-stone-700">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={offName}
                  onChange={(e) => setOffName(e.target.value)}
                  placeholder="Nama perangkat desa"
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-stone-700">Jabatan</label>
                <input
                  type="text"
                  required
                  value={offRole}
                  onChange={(e) => setOffRole(e.target.value)}
                  placeholder="Contoh: Kepala Seksi Pelayanan"
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">Unsur</label>
                  <select
                    value={offCategory}
                    onChange={(e) => setOffCategory(e.target.value as OfficialCategory)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                  >
                    <option value="Pimpinan">Pimpinan</option>
                    <option value="Sekretariat">Sekretariat</option>
                    <option value="Pelaksana Teknis">Pelaksana Teknis</option>
                    <option value="Kewilayahan">Kewilayahan (Kasun)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">Urutan</label>
                  <input
                    type="number"
                    value={offRank}
                    onChange={(e) => setOffRank(e.target.value)}
                    className="w-full text-sm font-mono px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-stone-700">Foto Perangkat Desa</label>
                {offPhoto && (
                  <img src={offPhoto} alt={offName || 'Foto perangkat'} className="w-24 aspect-[4/5] object-cover object-top rounded-md border border-stone-300" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    readImageFileAndCrop(e.currentTarget, 'Crop & Sesuaikan Foto Perangkat Desa', '4:5', setOffPhoto)
                  }
                  className="w-full text-xs text-stone-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-[#F2EFE9] file:text-[#1C1917] file:font-semibold"
                />
                {offPhoto && (
                  <button type="button" onClick={() => setOffPhoto('')} className="text-xs font-semibold text-red-700 hover:underline cursor-pointer">
                    Hapus Foto
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-stone-700">Keterangan / Wilayah Tugas</label>
                <input
                  type="text"
                  value={offNipOrSk}
                  onChange={(e) => setOffNipOrSk(e.target.value)}
                  placeholder="Contoh: Sekretariat Desa Sidokerto"
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-stone-700">Ringkasan Tugas</label>
                <textarea
                  rows={3}
                  value={offDuty}
                  onChange={(e) => setOffDuty(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                />
              </div>

              <button
                type="submit"
                disabled={savingOfficial}
                className="w-full py-2.5 rounded-md bg-[#1B3B2B] text-[#FAF8F4] text-sm font-semibold hover:bg-[#142D20] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {savingOfficial && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {savingOfficial
                    ? 'Menyimpan...'
                    : editingOfficial
                    ? 'Simpan Perubahan'
                    : 'Tambah ke Database'}
                </span>
              </button>
            </form>

            <div className="lg:col-span-8 bg-white border border-stone-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                  Struktur Pemerintahan Desa ({data.officials.length})
                </h2>
                <span className="text-xs text-stone-500">Geser ke samping di layar kecil</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F2EFE9]/70 border-b border-stone-200 text-xs font-semibold text-stone-600">
                      <th className="py-3 px-4 w-14 text-center">No</th>
                      <th className="py-3 px-4">Nama Lengkap</th>
                      <th className="py-3 px-4">Jabatan &amp; Unsur</th>
                      <th className="py-3 px-4 w-28 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-sm">
                    {data.officials.map((off) => {
                      const isEditing = editingOfficial?.id === off.id;
                      const isDeleting = deletingId === off.id;
                      return (
                        <tr
                          key={off.id}
                          className={`transition-colors ${
                            isEditing ? 'bg-[#F2EFE9]' : 'hover:bg-[#FAF8F4]'
                          }`}
                        >
                          <td className="py-3.5 px-4 text-center font-mono text-xs text-stone-500 tabular-nums">
                            {off.rankOrder}
                          </td>
                          <td className="py-3.5 px-4">
                            <p
                              className={`font-semibold ${
                                off.name.trim() === '-' ? 'text-stone-500 italic' : 'text-[#1C1917]'
                              }`}
                            >
                              {off.name.trim() === '-' ? '— (Belum Terisi)' : off.name}
                            </p>
                            <p className="text-xs text-stone-500 line-clamp-1 mt-0.5">
                              {off.dutySummary}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="text-xs font-medium text-[#8C4A27]">{off.role}</p>
                            <p className="text-[11px] text-stone-500 mt-0.5">{off.category}</p>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={`Edit ${off.name}`}
                                onClick={() => startEditOfficial(off)}
                                className="p-2 rounded-md text-stone-600 hover:bg-stone-200/70 cursor-pointer"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                disabled={isDeleting}
                                aria-label={`Hapus ${off.name}`}
                                onClick={() => handleDeleteOfficial(off)}
                                className="p-2 rounded-md text-stone-600 hover:bg-red-50 hover:text-red-700 disabled:opacity-50 cursor-pointer"
                              >
                                {isDeleting ? (
                                  <Loader2 className="w-4 h-4 animate-spin text-red-700" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 4: BERITA & AI DRAFTER (CREATE + EDIT + DELETE) */}
        {activeTab === 'pengumuman' && (
          <motion.div
            key="tab-pengumuman"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-[#F2EFE9] border border-stone-300 rounded-xl p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#8C4A27]" />
                  <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                    Penyusun Draf Berita AI
                  </h2>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Ketik poin singkat kegiatan desa, lalu AI membantu menyusunnya menjadi pengumuman lengkap yang rapi, sopan, dan siap tayang.
                </p>
                <textarea
                  rows={3}
                  value={aiNotes}
                  onChange={(e) => setAiNotes(e.target.value)}
                  placeholder="Contoh: Kerja bakti bersih desa hari Minggu jam 07.00 di Dusun Sono dan Klanggri."
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#8C4A27]"
                />
                <button
                  type="button"
                  onClick={handleAiDraft}
                  disabled={aiDrafting}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#8C4A27] text-white text-xs font-semibold hover:bg-[#723B1E] disabled:opacity-50 cursor-pointer"
                >
                  {aiDrafting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>{aiDrafting ? 'Menyusun Draf AI...' : 'Susun Draf dengan AI'}</span>
                </button>
              </div>

              <form
                onSubmit={handleSaveAnnouncement}
                className="bg-white border border-stone-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-[#1C1917]">
                    {editingAnnouncement ? 'Ubah Pengumuman' : 'Terbitkan Pengumuman'}
                  </h3>
                  {editingAnnouncement && (
                    <button
                      type="button"
                      onClick={resetAnnouncementForm}
                      className="text-xs text-stone-500 hover:underline cursor-pointer"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">Judul</label>
                  <input
                    type="text"
                    required
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-stone-700">Kategori</label>
                    <select
                      value={annCategory}
                      onChange={(e) => setAnnCategory(e.target.value as AnnouncementItem['category'])}
                      className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                    >
                      <option value="Pemerintahan">Pemerintahan</option>
                      <option value="Wisata Religi">Wisata Religi</option>
                      <option value="Layanan Warga">Layanan Warga</option>
                      <option value="Statistik">Statistik</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-stone-700">Penerbit</label>
                    <input
                      type="text"
                      value={annAuthor}
                      onChange={(e) => setAnnAuthor(e.target.value)}
                      className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">Ringkasan</label>
                  <textarea
                    rows={2}
                    value={annSummary}
                    onChange={(e) => setAnnSummary(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">Isi Lengkap</label>
                  <textarea
                    rows={4}
                    required
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingAnn}
                  className="w-full py-2.5 rounded-md bg-[#1B3B2B] text-[#FAF8F4] text-sm font-semibold hover:bg-[#142D20] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {savingAnn && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {savingAnn
                      ? 'Menyimpan...'
                      : editingAnnouncement
                      ? 'Simpan Perubahan Pengumuman'
                      : 'Terbitkan ke Beranda'}
                  </span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-stone-200">
                <h2 className="font-display text-lg font-semibold text-[#1C1917]">
                  Tabel Pengumuman Aktif ({data.announcements.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F2EFE9]/70 border-b border-stone-200 text-xs font-semibold text-stone-600">
                      <th className="py-3 px-4 w-36">Kategori &amp; Tanggal</th>
                      <th className="py-3 px-4">Judul &amp; Ringkasan</th>
                      <th className="py-3 px-4 w-24 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-sm">
                    {data.announcements.map((ann) => {
                      const isEditing = editingAnnouncement?.id === ann.id;
                      const isDeleting = deletingId === ann.id;
                      return (
                        <tr
                          key={ann.id}
                          className={`transition-colors ${
                            isEditing ? 'bg-[#F2EFE9]' : 'hover:bg-[#FAF8F4]'
                          }`}
                        >
                          <td className="py-3.5 px-4 align-top">
                            <p className="text-xs font-medium text-[#8C4A27]">{ann.category}</p>
                            <p className="text-[11px] font-mono text-stone-500 mt-0.5">
                              {ann.publishedDate}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 align-top">
                            <p className="font-semibold text-[#1C1917] leading-snug">{ann.title}</p>
                            <p className="text-xs text-stone-600 line-clamp-2 mt-1">{ann.summary}</p>
                          </td>
                          <td className="py-3.5 px-4 align-top text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                aria-label={`Edit ${ann.title}`}
                                onClick={() => startEditAnnouncement(ann)}
                                className="p-2 rounded-md text-stone-600 hover:bg-stone-200/70 cursor-pointer"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                disabled={isDeleting}
                                aria-label={`Hapus ${ann.title}`}
                                onClick={() => handleDeleteAnnouncement(ann)}
                                className="p-2 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50 cursor-pointer"
                              >
                                {isDeleting ? (
                                  <Loader2 className="w-4 h-4 animate-spin text-red-700" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 5: PROFIL, VISI-MISI, JELAJAH RELIGI & GALERI */}
        {activeTab === 'konten' && (
          <motion.div
            key="tab-konten"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            {/* 5A. Profil, Kontak, Visi-Misi, Sejarah & Batas Wilayah */}
            <form
              onSubmit={handleSaveProfileFull}
              className="bg-white border border-stone-200 rounded-xl p-6 space-y-5"
            >
              <div className="border-b border-stone-200 pb-3">
                <h2 className="font-display text-xl font-semibold text-[#1C1917]">
                  Profil Desa, Kontak Kantor, Visi-Misi &amp; Batas Wilayah
                </h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  Mengatur isi halaman Profil Desa, Kontak &amp; Layanan, serta catatan peta di seluruh website.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">
                    Alamat Kantor Desa
                  </label>
                  <input
                    type="text"
                    value={officeAddress}
                    onChange={(e) => setOfficeAddress(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">
                    Keterangan Lokasi Kompleks
                  </label>
                  <input
                    type="text"
                    value={altOfficeAddress}
                    onChange={(e) => setAltOfficeAddress(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">Telepon Resmi</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">Email Resmi Desa</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">
                    Jam Layanan Kantor Desa
                  </label>
                  <input
                    type="text"
                    value={officeHours}
                    onChange={(e) => setOfficeHours(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">
                    Pencarian Peta Kantor Desa (Google Maps)
                  </label>
                  <input
                    type="text"
                    value={officeMapQuery}
                    onChange={(e) => setOfficeMapQuery(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-stone-700">
                  Ringkasan Sejarah &amp; Identitas Wilayah (Halaman Profil)
                </label>
                <textarea
                  rows={3}
                  value={shortHistory}
                  onChange={(e) => setShortHistory(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-stone-700">
                  Visi Pemerintah Desa
                </label>
                <textarea
                  rows={2}
                  value={vision}
                  onChange={(e) => setVision(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-stone-700">
                  Misi Pemerintah Desa (1 baris = 1 poin misi)
                </label>
                <textarea
                  rows={4}
                  value={missionsText}
                  onChange={(e) => setMissionsText(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">Batas Utara</label>
                  <input
                    type="text"
                    value={boundNorth}
                    onChange={(e) => setBoundNorth(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">Batas Selatan</label>
                  <input
                    type="text"
                    value={boundSouth}
                    onChange={(e) => setBoundSouth(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">Batas Barat</label>
                  <input
                    type="text"
                    value={boundWest}
                    onChange={(e) => setBoundWest(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">Batas Timur</label>
                  <input
                    type="text"
                    value={boundEast}
                    onChange={(e) => setBoundEast(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-md"
                  />
                </div>
              </div>

              <div className="bg-[#FAF8F4] border border-stone-200 rounded-lg p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <img
                    src={officePhotoUrl || '/assets/sidokerto/balai_desa_sidokerto.jpg'}
                    alt="Foto Balai Desa Sidokerto"
                    className="w-36 h-24 rounded-md object-cover border border-stone-300 shrink-0"
                  />
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="block text-xs font-semibold text-stone-700">
                        Foto Utama Halaman Profil (Balai Desa Sidokerto)
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          openCropEditor(
                            officePhotoUrl || '/assets/sidokerto/balai_desa_sidokerto.jpg',
                            'Crop & Sesuaikan Foto Balai Desa',
                            '16:10',
                            setOfficePhotoUrl,
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-stone-300 bg-white text-[#181A18] hover:bg-stone-100 cursor-pointer"
                      >
                        <Crop className="w-3.5 h-3.5 text-[#1B3B2B]" />
                        <span>Crop &amp; Sesuaikan Foto Ini</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-stone-500">
                      Pilih file foto baru dari komputer/HP Anda untuk membuka editor crop otomatis, atau sesuaikan posisi bingkai foto saat ini.
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        readImageFileAndCrop(
                          e.currentTarget,
                          'Crop & Sesuaikan Foto Balai Desa',
                          '16:10',
                          setOfficePhotoUrl,
                        )
                      }
                      className="w-full text-xs text-stone-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-white file:text-[#1C1917] file:font-semibold"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-[#FAF8F4] border border-stone-200 rounded-lg p-4 space-y-3">
                <label className="block text-xs font-semibold text-stone-700">
                  Foto Bagan Struktur Organisasi (tampil sebagai foto saja di halaman Profil)
                </label>
                {structureChartUrl ? (
                  <img src={structureChartUrl} alt="Bagan struktur organisasi" className="max-h-48 rounded-md border border-stone-300 object-contain bg-white" />
                ) : (
                  <p className="text-xs text-stone-500">Belum ada foto bagan diunggah.</p>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => readImageFileDirect(e.currentTarget, setStructureChartUrl)}
                    className="text-xs text-stone-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-white file:text-[#1C1917] file:font-semibold"
                  />
                  {structureChartUrl && (
                    <button type="button" onClick={() => setStructureChartUrl('')} className="text-xs font-semibold text-red-700 hover:underline cursor-pointer">
                      Hapus Foto
                    </button>
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#1B3B2B] text-[#FAF8F4] text-sm font-semibold hover:bg-[#142D20] disabled:opacity-50 cursor-pointer"
                >
                  {savingProfile && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{savingProfile ? 'Menyimpan...' : 'Simpan Profil, Visi-Misi & Kontak'}</span>
                </button>
              </div>
            </form>

            {/* 5B. Konten Lengkap Jelajah Religi Makam Aulia Sono */}
            <form
              onSubmit={handleSaveHeritageFull}
              className="bg-white border border-stone-200 rounded-xl p-6 space-y-5"
            >
              <div className="border-b border-stone-200 pb-3">
                <h2 className="font-display text-xl font-semibold text-[#1C1917]">
                  Konten Halaman Jelajah Religi (Makam Aulia Sono)
                </h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  Seluruh teks judul, narasi sejarah Pondok Sono, jam ziarah, catatan revitalisasi, dan tata tertib peziarah dapat disunting di sini.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">
                    Judul Halaman Jelajah Religi
                  </label>
                  <input
                    type="text"
                    value={heritageTitle}
                    onChange={(e) => setHeritageTitle(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">
                    Subjudul / Keterangan Lokasi
                  </label>
                  <input
                    type="text"
                    value={heritageSubtitle}
                    onChange={(e) => setHeritageSubtitle(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">
                    Jam Kunjungan Makam Aulia Sono
                  </label>
                  <input
                    type="text"
                    value={heritageHours}
                    onChange={(e) => setHeritageHours(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">
                    Pencarian Peta Makam (Google Maps)
                  </label>
                  <input
                    type="text"
                    value={makamMapQuery}
                    onChange={(e) => setMakamMapQuery(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-stone-700">
                  Paragraf Pembuka (Drop Cap)
                </label>
                <textarea
                  rows={3}
                  value={heritageDropCap}
                  onChange={(e) => setHeritageDropCap(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-stone-700">
                  Paragraf Narasi Sejarah (pisahkan antarparagraf dengan baris kosong)
                </label>
                <textarea
                  rows={6}
                  value={heritageNarrativeText}
                  onChange={(e) => setHeritageNarrativeText(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">Kutipan Utama</label>
                  <textarea
                    rows={2}
                    value={heritageQuote}
                    onChange={(e) => setHeritageQuote(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">Sumber Kutipan</label>
                  <input
                    type="text"
                    value={heritageQuoteSource}
                    onChange={(e) => setHeritageQuoteSource(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-stone-700">
                  Catatan Revitalisasi Cagar Budaya
                </label>
                <textarea
                  rows={3}
                  value={heritageRevitalization}
                  onChange={(e) => setHeritageRevitalization(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-stone-700">
                  Adab &amp; Tata Tertib Peziarah (1 baris = 1 poin)
                </label>
                <textarea
                  rows={4}
                  value={heritageEtiquetteText}
                  onChange={(e) => setHeritageEtiquetteText(e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                />
              </div>

              <div className="bg-[#FAF8F4] border border-stone-200 rounded-lg p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <img
                    src={heritageHeroUrl || '/assets/sidokerto/gerbang_makam_aulia_sono.jpg'}
                    alt="Foto Utama Makam Aulia Sono"
                    className="w-40 h-22 rounded-md object-cover border border-stone-300 shrink-0"
                  />
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="block text-xs font-semibold text-stone-700">
                        Foto Utama Kompleks Makam Aulia Sono (Beranda &amp; Jelajah Religi)
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          openCropEditor(
                            heritageHeroUrl || '/assets/sidokerto/gerbang_makam_aulia_sono.jpg',
                            'Crop & Sesuaikan Banner Makam Aulia Sono',
                            '21:9',
                            setHeritageHeroUrl,
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-stone-300 bg-white text-[#181A18] hover:bg-stone-100 cursor-pointer"
                      >
                        <Crop className="w-3.5 h-3.5 text-[#8C4A27]" />
                        <span>Crop &amp; Sesuaikan Foto Ini</span>
                      </button>
                    </div>
                    <p className="text-[11px] text-stone-500">
                      Unggah foto baru atau atur ulang bingkai/kecerahan foto banner Kompleks Makam Aulia Sono.
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        readImageFileAndCrop(
                          e.currentTarget,
                          'Crop & Sesuaikan Banner Makam Aulia Sono',
                          '21:9',
                          setHeritageHeroUrl,
                        )
                      }
                      className="w-full text-xs text-stone-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-white file:text-[#1C1917] file:font-semibold"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingHeritage}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#8C4A27] text-white text-sm font-semibold hover:bg-[#723B1E] disabled:opacity-50 cursor-pointer"
                >
                  {savingHeritage && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{savingHeritage ? 'Menyimpan...' : 'Simpan Konten Jelajah Religi'}</span>
                </button>
              </div>
            </form>

            {/* 5B-2. Editor Tokoh Ulama & Rute Peziarah (Bisa Edit / Tambah / Hapus) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              {/* Tokoh Ulama */}
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <h3 className="font-display text-lg font-semibold text-[#1C1917]">
                    Tokoh Ulama Makam Aulia Sono ({figures.length})
                  </h3>
                  {editingFigureId && (
                    <button
                      type="button"
                      onClick={resetFigureForm}
                      className="text-xs text-stone-500 hover:underline cursor-pointer"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <div className="space-y-2.5 bg-[#FAF8F4] border border-stone-200 rounded-lg p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={figName}
                      onChange={(e) => setFigName(e.target.value)}
                      placeholder="Nama Tokoh (mis. KH. Muhayyin)"
                      className="text-xs px-3 py-2 border border-stone-300 rounded-md bg-white"
                    />
                    <input
                      type="text"
                      value={figEra}
                      onChange={(e) => setFigEra(e.target.value)}
                      placeholder="Era / Periode"
                      className="text-xs px-3 py-2 border border-stone-300 rounded-md bg-white"
                    />
                  </div>
                  <input
                    type="text"
                    value={figRelation}
                    onChange={(e) => setFigRelation(e.target.value)}
                    placeholder="Peran / Silsilah (mis. Pendiri Pondok Sono)"
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-md bg-white"
                  />
                  <textarea
                    rows={2}
                    value={figDesc}
                    onChange={(e) => setFigDesc(e.target.value)}
                    placeholder="Deskripsi singkat tokoh ulama..."
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-md bg-white"
                  />
                  <button
                    type="button"
                    disabled={savingHeritage}
                    onClick={handleSaveFigure}
                    className="w-full py-2 rounded-md bg-[#1B3B2B] text-[#FAF8F4] text-xs font-semibold hover:bg-[#142D20] disabled:opacity-50 cursor-pointer"
                  >
                    {editingFigureId ? 'Simpan Perubahan Tokoh' : 'Tambah Tokoh Ulama'}
                  </button>
                </div>

                <div className="divide-y divide-stone-200 border border-stone-200 rounded-lg overflow-hidden">
                  {figures.map((fig) => (
                    <div
                      key={fig.id}
                      className={`p-3 flex items-start justify-between gap-3 ${
                        editingFigureId === fig.id ? 'bg-[#F2EFE9]' : 'bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1C1917]">{fig.name}</p>
                        <p className="text-[11px] text-[#8C4A27]">{fig.relation}</p>
                        <p className="text-xs text-stone-600 line-clamp-1 mt-0.5">{fig.description}</p>
                      </div>
                      <div className="inline-flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label={`Edit ${fig.name}`}
                          onClick={() => startEditFigure(fig)}
                          className="p-1.5 rounded-md text-stone-600 hover:bg-stone-200/70 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus ${fig.name}`}
                          onClick={() => handleDeleteFigure(fig)}
                          className="p-1.5 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rute Peziarah Luar Kota */}
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <h3 className="font-display text-lg font-semibold text-[#1C1917]">
                    Rute Peziarah Luar Kota ({routes.length})
                  </h3>
                  {editingRouteId && (
                    <button
                      type="button"
                      onClick={resetRouteForm}
                      className="text-xs text-stone-500 hover:underline cursor-pointer"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <div className="space-y-2.5 bg-[#FAF8F4] border border-stone-200 rounded-lg p-4">
                  <input
                    type="text"
                    value={routeOrigin}
                    onChange={(e) => setRouteOrigin(e.target.value)}
                    placeholder="Titik Asal (mis. Dari Gerbang Tol Sidoarjo)"
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-md bg-white"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={routeDuration}
                      onChange={(e) => setRouteDuration(e.target.value)}
                      placeholder="Estimasi (mis. ± 15–20 menit)"
                      className="text-xs px-3 py-2 border border-stone-300 rounded-md bg-white"
                    />
                    <input
                      type="text"
                      value={routeDistance}
                      onChange={(e) => setRouteDistance(e.target.value)}
                      placeholder="Jarak (mis. ± 6,5 km)"
                      className="text-xs px-3 py-2 border border-stone-300 rounded-md bg-white"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={routeStepsText}
                    onChange={(e) => setRouteStepsText(e.target.value)}
                    placeholder="Langkah rute (1 baris = 1 langkah petunjuk)..."
                    className="w-full text-xs px-3 py-2 border border-stone-300 rounded-md bg-white"
                  />
                  <button
                    type="button"
                    disabled={savingHeritage}
                    onClick={handleSaveRoute}
                    className="w-full py-2 rounded-md bg-[#8C4A27] text-white text-xs font-semibold hover:bg-[#723B1E] disabled:opacity-50 cursor-pointer"
                  >
                    {editingRouteId ? 'Simpan Perubahan Rute' : 'Tambah Rute Peziarah'}
                  </button>
                </div>

                <div className="divide-y divide-stone-200 border border-stone-200 rounded-lg overflow-hidden">
                  {routes.map((r) => (
                    <div
                      key={r.id}
                      className={`p-3 flex items-start justify-between gap-3 ${
                        editingRouteId === r.id ? 'bg-[#F2EFE9]' : 'bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1C1917]">{r.origin}</p>
                        <p className="text-[11px] text-stone-500">
                          {r.duration} · {r.distance} ({r.steps.length} langkah)
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label={`Edit ${r.origin}`}
                          onClick={() => startEditRoute(r)}
                          className="p-1.5 rounded-md text-stone-600 hover:bg-stone-200/70 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus ${r.origin}`}
                          onClick={() => handleDeleteRoute(r)}
                          className="p-1.5 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 5C. Galeri Foto & Arsip (Tambah + Edit + Hapus) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={handleSaveGallery}
                className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-[#1C1917]">
                    {editingGallery ? 'Edit Foto Galeri Desa' : 'Tambah Foto Galeri Desa'}
                  </h3>
                  {editingGallery && (
                    <button
                      type="button"
                      onClick={resetGalleryForm}
                      className="text-xs text-stone-500 hover:underline cursor-pointer"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-[#FAF8F4] border border-stone-200 rounded-lg p-3">
                  <img
                    src={galImageUrl}
                    alt={galTitle || 'Pratinjau foto galeri'}
                    className="w-24 h-18 rounded object-cover border border-stone-300 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="text-xs font-semibold text-[#1C1917]">Pratinjau Foto Galeri</p>
                    <p className="text-[11px] text-stone-500 leading-snug">
                      Bisa langsung dicrop atau disesuaikan pencahayaannya sebelum disimpan.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        openCropEditor(
                          galImageUrl,
                          'Crop & Sesuaikan Foto Galeri',
                          '4:3',
                          setGalImageUrl,
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border border-stone-300 bg-white text-[#181A18] hover:bg-stone-100 cursor-pointer"
                    >
                      <Crop className="w-3.5 h-3.5 text-[#8C4A27]" />
                      <span>Crop &amp; Sesuaikan Foto</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">Judul Foto</label>
                  <input
                    type="text"
                    required
                    value={galTitle}
                    onChange={(e) => setGalTitle(e.target.value)}
                    placeholder="Contoh: Dokumentasi Pendopo Makam Sono"
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-stone-700">Kategori</label>
                    <select
                      value={galCategory}
                      onChange={(e) => setGalCategory(e.target.value as typeof galCategory)}
                      className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                    >
                      <option value="Cagar Budaya">Cagar Budaya</option>
                      <option value="Fasilitas Peziarah">Fasilitas Peziarah</option>
                      <option value="Dokumentasi Kegiatan">Dokumentasi Kegiatan</option>
                      <option value="Arsip Sejarah">Arsip Sejarah</option>
                      <option value="Pemerintahan">Pemerintahan</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-stone-700">Label Tahun</label>
                    <input
                      type="text"
                      value={galDateLabel}
                      onChange={(e) => setGalDateLabel(e.target.value)}
                      placeholder="Dokumentasi 2026"
                      className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">
                    {editingGallery ? 'Ganti & Crop File Foto (Opsional)' : 'Pilih & Crop File Foto'}
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      readImageFileAndCrop(
                        e.currentTarget,
                        'Crop & Sesuaikan Foto Galeri',
                        '4:3',
                        setGalImageUrl,
                      )
                    }
                    className="w-full text-xs text-stone-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-[#F2EFE9] file:text-[#1C1917] file:font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-stone-700">
                    Keterangan Foto
                  </label>
                  <textarea
                    rows={2}
                    value={galCaption}
                    onChange={(e) => setGalCaption(e.target.value)}
                    className="w-full text-sm px-3 py-2 border border-stone-300 rounded-md"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingGallery}
                  className="w-full py-2.5 rounded-md bg-[#8C4A27] text-white text-sm font-semibold hover:bg-[#723B1E] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {savingGallery && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>
                    {savingGallery
                      ? 'Menyimpan...'
                      : editingGallery
                      ? 'Simpan Perubahan Foto'
                      : 'Tambahkan ke Galeri'}
                  </span>
                </button>
              </form>

              <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-stone-200">
                  <h3 className="font-display text-lg font-semibold text-[#1C1917]">
                    Tabel Galeri Aktif ({data.heritage.gallery.length})
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F2EFE9]/70 border-b border-stone-200 text-xs font-semibold text-stone-600">
                        <th className="py-3 px-4 w-24">Foto</th>
                        <th className="py-3 px-4">Kode &amp; Judul</th>
                        <th className="py-3 px-4 w-32">Kategori</th>
                        <th className="py-3 px-4 w-24 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200 text-sm">
                      {data.heritage.gallery.map((g) => {
                        const isEditing = editingGallery?.id === g.id;
                        const isDeleting = deletingId === g.id;
                        return (
                          <tr
                            key={g.id}
                            className={`transition-colors ${
                              isEditing ? 'bg-[#F2EFE9]' : 'hover:bg-[#FAF8F4]'
                            }`}
                          >
                            <td className="py-3 px-4">
                              <img
                                src={g.imageUrl}
                                alt={g.title}
                                className="w-16 h-11 rounded object-cover border border-stone-200"
                              />
                            </td>
                            <td className="py-3 px-4">
                              <p className="text-[11px] font-mono text-stone-500">
                                {g.accessionCode} · {g.dateLabel}
                              </p>
                              <p className="font-semibold text-[#1C1917] line-clamp-1">{g.title}</p>
                            </td>
                            <td className="py-3 px-4 text-xs text-stone-600">{g.category}</td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  aria-label={`Edit ${g.title}`}
                                  onClick={() => startEditGallery(g)}
                                  className="p-2 rounded-md text-stone-600 hover:bg-stone-200/70 cursor-pointer"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  aria-label={`Hapus ${g.title}`}
                                  onClick={() => handleDeleteGallery(g.id, g.title)}
                                  className="p-2 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50 cursor-pointer"
                                >
                                  {isDeleting ? (
                                    <Loader2 className="w-4 h-4 animate-spin text-red-700" />
                                  ) : (
                                    <Trash2 className="w-4 h-4" />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Crop & Brightness/Contrast Modal */}
      {cropJob && (
        <ImageCropModal
          isOpen={Boolean(cropJob)}
          imageSrc={cropJob.src}
          title={cropJob.title}
          defaultAspect={cropJob.defaultAspect}
          onClose={() => setCropJob(null)}
          onApply={(croppedDataUrl) => {
            cropJob.onApply(croppedDataUrl);
            setCropJob(null);
            notify('ok', 'Bingkai foto berhasil disesuaikan. Klik Simpan untuk menerbitkan ke halaman publik.');
          }}
        />
      )}
    </div>
  );
}
