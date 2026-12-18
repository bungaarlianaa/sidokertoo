import { GoogleGenAI, ThinkingLevel, Type, type Content } from '@google/genai';
import { getPublicPortalData } from './db';

export interface DraftedAnnouncement {
  title: string;
  category: 'Pemerintahan' | 'Wisata Religi' | 'Layanan Warga' | 'Statistik';
  summary: string;
  content: string;
}

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY belum tersedia di environment server. Pastikan Secrets AI Studio aktif atau isi GEMINI_API_KEY di file .env.',
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /(503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded|timeout|ECONNRESET|fetch failed)/i.test(
    msg,
  );
}

function formatReadableError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/GEMINI_API_KEY/i.test(msg)) return msg;
  if (/API_KEY_INVALID|PERMISSION_DENIED|403|400/i.test(msg)) {
    return 'Kunci API Gemini pada konfigurasi server tidak valid atau belum memiliki izin.';
  }
  if (/503|UNAVAILABLE|high demand/i.test(msg)) {
    return 'Server AI Gemini sedang mengalami antrean tinggi (503). Silakan kirim ulang beberapa detik lagi.';
  }
  if (/429|RESOURCE_EXHAUSTED/i.test(msg)) {
    return 'Batas permintaan layanan AI Gemini sementara tercapai. Silakan coba beberapa saat lagi.';
  }
  return 'Layanan AI Gemini sedang mengalami gangguan sementara. Silakan coba beberapa saat lagi.';
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function runWithRetryAndFallback<T>(
  runner: (model: string) => Promise<T>,
): Promise<T> {
  const attempts: Array<{ model: string; delayMs: number }> = [
    { model: PRIMARY_MODEL, delayMs: 0 },
    { model: FALLBACK_MODEL, delayMs: 150 },
    { model: PRIMARY_MODEL, delayMs: 500 },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await sleep(attempt.delayMs);
    }
    try {
      return await runner(attempt.model);
    } catch (err) {
      lastError = err;
      if (!isTransientError(err)) {
        break;
      }
    }
  }

  throw new Error(formatReadableError(lastError));
}

function buildVillageContextSnapshot(): string {
  const portal = getPublicPortalData();
  const { profile, stats, officials, heritage, announcements } = portal;

  const dusunLines = stats.dusunList
    .map(
      (d) =>
        `- ${d.name}: ${d.rwCount} RW, ${d.rtCount} RT, estimasi ${d.estimatedKk.toLocaleString('id-ID')} KK${
          d.populationCount != null ? `, ${d.populationCount.toLocaleString('id-ID')} jiwa` : ''
        }. Catatan: ${d.notes}`,
    )
    .join('\n');

  const officialLines = officials
    .filter((o) => {
      const clean = o.name.trim();
      return Boolean(clean) && clean !== '-';
    })
    .map((o) => {
      const statusNote = o.isTemplate ? ' [BELUM DIISI OPERATOR DESA / MASIH TEMPLAT]' : '';
      return `- ${o.role}: ${o.name}${statusNote} (${o.category}) — ${o.dutySummary}`;
    })
    .join('\n');

  const listOrBelum = (items?: string[]) => (items && items.length > 0 ? items.join('; ') : 'belum terdata');
  const facilityLines = stats.dusunList
    .map(
      (d) =>
        `- ${d.name}: SD: ${listOrBelum(d.facilities?.sd)} | TPS: ${listOrBelum(d.facilities?.tps)} | Pasar: ${listOrBelum(d.facilities?.pasar)} | Lainnya: ${listOrBelum(d.facilities?.lainnya)}`,
    )
    .join('\n');

  const pop = stats.population;
  const populationLines = [
    `Periode data: ${pop?.periodLabel ?? stats.lastValidatedAt} (${pop?.updateCycle ?? 'diperbarui setiap 3–5 bulan'})`,
    `Total penduduk: ${stats.populationEstimate.toLocaleString('id-ID')} jiwa; ${stats.householdsEstimate.toLocaleString('id-ID')} KK`,
    pop?.maleCount != null && pop?.femaleCount != null
      ? `Laki-laki: ${pop.maleCount.toLocaleString('id-ID')} jiwa; Perempuan: ${pop.femaleCount.toLocaleString('id-ID')} jiwa`
      : 'Rincian laki-laki/perempuan: belum diisi oleh Pemdes',
    pop?.note ? `Catatan: ${pop.note}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const figureLines = heritage.figures
    .map((f) => `- ${f.name} (${f.relation}, ${f.era}): ${f.description}`)
    .join('\n');

  const routeLines = heritage.routes
    .map((r) => `- Dari ${r.origin} (${r.duration}, ${r.distance}): ${r.steps.join(' -> ')}`)
    .join('\n');

  const announcementLines = announcements
    .slice(0, 6)
    .map((a) => `- [${a.category}] ${a.title} (${a.publishedDate}): ${a.summary}`)
    .join('\n');

  return [
    '=== DATA RESMI PORTAL DESA SIDOKERTO (KEC. BUDURAN, KAB. SIDOARJO) ===',
    `Nama Desa: ${profile.name}, ${profile.subdistrict}, ${profile.regency}, ${profile.province}`,
    `Kode Kemendagri: ${profile.kemendagriCode} | Kode Pos: ${profile.postalCode}`,
    `Alamat Balai Desa: ${profile.officeAddress}`,
    `Lokasi Tambahan: ${profile.altOfficeAddress}`,
    `Telepon: ${profile.phone} | Email: ${profile.email}`,
    `Jam Layanan Kantor Desa: ${profile.officeHours}`,
    `Kepala Desa / Sambutan (${profile.leaderName} — ${profile.leaderTitle}): ${profile.leaderGreeting}`,
    `Sejarah Singkat: ${profile.shortHistory}`,
    `Visi Kepala Desa (${profile.leaderName}): ${profile.vision}`,
    `Misi Kepala Desa:\n${profile.missions.map((m) => `- ${m}`).join('\n')}`,
    `Batas Wilayah:`,
    `- Utara: ${profile.boundaries.north}`,
    `- Selatan: ${profile.boundaries.south}`,
    `- Barat: ${profile.boundaries.west}`,
    `- Timur: ${profile.boundaries.east}`,
    '',
    '=== STATISTIK WILAYAH AKTIF ===',
    `Total: ${stats.totalDusun} Dusun, ${stats.totalRw} RW, ${stats.totalRt} RT`,
    `Luas Wilayah: ${stats.areaHectares} Ha | Estimasi Penduduk: ±${stats.populationEstimate.toLocaleString('id-ID')} jiwa | Estimasi KK: ±${stats.householdsEstimate.toLocaleString('id-ID')} KK`,
    `Berbatasan dengan ${stats.neighborDesaCount ?? 7} desa dan ${stats.neighborKelurahanCount ?? 1} kelurahan.`,
    `Rincian Dusun:\n${dusunLines}`,
    '',
    '=== STATISTIK KEPENDUDUKAN (DIPERBARUI BERKALA 3–5 BULAN) ===',
    populationLines,
    '',
    '=== INFORMASI PER DUSUN: SD, TPS, PASAR ===',
    facilityLines,
    '',
    'Catatan: Museum Negeri Mpu Tantular berada di perbatasan; sebagian wilayahnya masuk Desa Sidokerto dan sebagian lainnya masuk desa tetangga.',
    '',
    '=== PERANGKAT DESA ===',
    officialLines,
    '',
    '=== LAYANAN ADMINISTRASI & PENGAJUAN SURAT WARGA ===',
    '- Pengajuan Surat Desa (Domisili, SKTM, Pengantar Nikah, Keterangan Usaha, dll): Siapkan surat pengantar RT/RW setempat, fotokopi KK, dan KTP asli ke loket Balai Desa Sidokerto (Jl. Sono Indah No. 17) pada jam operasional, atau ajukan secara daring melalui sistem resmi Pemkab Sidoarjo SIPRAJA (sipraja.sidoarjokab.go.id).',
    '- Dokumen Kependudukan Disdukcapil (KTP-el, Kartu Keluarga, KIA, Akta Kelahiran/Kematian, Pindah): Dapat diajukan melalui layanan daring resmi PLAVON Dukcapil Kabupaten Sidoarjo (plavon.sidoarjokab.go.id) atau koordinasi lewat Balai Desa/Kecamatan Buduran.',
    '',
    '=== KOMPLEKS MAKAM AULIA SONO (CAGAR BUDAYA & WISATA RELIGI) ===',
    `Lokasi: ${heritage.subtitle} (Jl. Kesatrian, Dusun Sono, RT 01/RW 05, area sekitar Gupusjat Optronik II TNI AD)`,
    `Jam Kunjungan: ${heritage.visitingHours}`,
    `Tiket: Gratis / terbuka untuk umum (tidak dipungut tiket masuk resmi).`,
    `Sejarah Utama: ${heritage.openingDropCap}\n${heritage.narrativeParagraphs.join('\n')}`,
    `Revitalisasi 2023: ${heritage.revitalizationNote}`,
    `Tokoh Utama:\n${figureLines}`,
    `Panduan Rute Peziarah:\n${routeLines}`,
    `Adab Peziarah:\n${heritage.etiquetteRules.map((e) => `- ${e}`).join('\n')}`,
    '',
    '=== PENGUMUMAN & BERITA TERKINI ===',
    announcementLines || '(Belum ada pengumuman aktif)',
  ].join('\n');
}

export async function askVillageAssistant(
  question: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }> = [],
): Promise<string> {
  const ai = getGeminiClient();
  const contextSnapshot = buildVillageContextSnapshot();

  const systemInstruction = [
    'Anda adalah Asisten AI resmi Portal Informasi Desa Sidokerto, Kecamatan Buduran, Kabupaten Sidoarjo, Provinsi Jawa Timur.',
    'Tugas Anda adalah membantu warga, peziarah Kompleks Makam Aulia Sono, mahasiswa/tamu, dan perangkat desa dengan ramah, akurat, dan natural.',
    '',
    'ATURAN PENTING CARA MENJAWAB:',
    '1. Pahami bahasa Indonesia sehari-hari, bahasa non-baku, singkatan, typo ringan, maupun logat Jawa/Sidoarjo (misalnya: "laiya", "lah iya", "emg", "gmn", "knp", "bkn", "yg", "trs", "rek", "nang endi", "suwun", dll).',
    '2. JANGAN pernah memaksakan topik acak (seperti menjawab soal layanan surat/KTP) jika pesan pengguna bukan menanyakan hal itu! Jika pengguna hanya menimpali singkat atau ambigu (misalnya "laiya", "iya kan", "bukan itu maksudnya", "kok gitu?"), pahami maksudnya dari riwayat obrolan sebelumnya, akui dengan luwes, atau tanyakan klarifikasi dengan ramah.',
    '3. Gunakan HANYA fakta Desa Sidokerto (Kec. Buduran, Kab. Sidoarjo) dari data resmi di bawah ini. JANGAN pernah mencampur dengan Desa Sidokerto di Kecamatan Mojowarno, Kabupaten Jombang.',
    '4. Jika ada data perangkat desa atau bidang lain yang masih bertanda [BELUM DIISI OPERATOR DESA / MASIH TEMPLAT], sampaikan dengan jujur bahwa data tersebut memang belum dilengkapi oleh pihak desa melalui Portal Admin (CMS), jangan mengarang nama orang.',
    '5. Jika pengguna bertanya di luar topik desa (misal sapaan, keluhan ringan, atau pertanyaan umum seputar cara pakai portal), jawab singkat dengan sopan lalu arahkan kembali ke bantuan informasi Desa Sidokerto.',
    '6. Tulis jawaban dengan rapi, ringkas, mudah dipahami lintas generasi (tidak kaku seperti robot template, tidak terlalu bertele-tele).',
    '7a. Gunakan jam layanan persis seperti pada data "Jam Layanan Kantor Desa". Jika data menyebut "belum terdata", sampaikan apa adanya tanpa mengarang. Desa memiliki 3 dusun (Sono, Klanggri, Tlogo).',
    '7. Gunakan teks polos biasa tanpa format Markdown (JANGAN memakai tanda bintang **teks**, *miring*, atau # judul). Gunakan poin (•) atau penomoran (1. 2. 3.) saja.',
    '',
    contextSnapshot,
  ].join('\n');

  const trimmedHistory = history.slice(-10);
  const contents: Content[] = trimmedHistory.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));
  contents.push({
    role: 'user',
    parts: [{ text: question }],
  });

  return runWithRetryAndFallback(async (model) => {
    const config: Record<string, unknown> = {
      systemInstruction,
    };
    if (model === PRIMARY_MODEL) {
      config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
    }

    const response = await ai.models.generateContent({
      model,
      contents,
      config,
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new Error('Model AI tidak mengembalikan teks jawaban.');
    }
    return rawText.replace(/\*\*([^*]+)\*\*/g, '$1');
  });
}

export async function draftVillageAnnouncement(
  notes: string,
  topicHint?: string,
): Promise<DraftedAnnouncement> {
  const ai = getGeminiClient();
  const portal = getPublicPortalData();

  const prompt = [
    'Susunlah draf pengumuman resmi Pemerintah Desa Sidokerto, Kecamatan Buduran, Kabupaten Sidoarjo berdasarkan catatan singkat berikut.',
    topicHint ? `Petunjuk kategori dari admin: ${topicHint}` : '',
    `Catatan admin: ${notes}`,
    '',
    'Konteks referensi desa:',
    `- Balai Desa: ${portal.profile.officeAddress}`,
    `- Jam Layanan: ${portal.profile.officeHours}`,
    `- Telepon: ${portal.profile.phone}`,
    '- Tiga dusun resmi: Dusun Sono, Dusun Klanggri, dan Dusun Tlogo.',
    '',
    'Ketentuan penulisan:',
    '- Pilih kategori paling tepat dari: "Pemerintahan", "Wisata Religi", "Layanan Warga", atau "Statistik".',
    '- Judul jelas, informatif, maksimal 90 karakter.',
    '- Ringkasan 1-2 kalimat padat (maksimal 200 karakter).',
    '- Isi lengkap menggunakan bahasa Indonesia resmi namun hangat, mudah dibaca warga semua usia, tanpa mengarang nama pejabat/tanggal yang tidak ada di catatan.',
  ]
    .filter(Boolean)
    .join('\n');

  return runWithRetryAndFallback(async (model) => {
    const config: Record<string, unknown> = {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: {
            type: Type.STRING,
            description: 'Judul pengumuman desa yang jelas dan informatif.',
          },
          category: {
            type: Type.STRING,
            description: 'Salah satu dari: Pemerintahan, Wisata Religi, Layanan Warga, Statistik.',
          },
          summary: {
            type: Type.STRING,
            description: 'Ringkasan singkat 1-2 kalimat.',
          },
          content: {
            type: Type.STRING,
            description: 'Isi pengumuman lengkap siap terbit untuk warga.',
          },
        },
        required: ['title', 'category', 'summary', 'content'],
      },
    };
    if (model === PRIMARY_MODEL) {
      config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
    }

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config,
    });

    const rawJson = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawJson) as Partial<DraftedAnnouncement>;
    const validCategories: DraftedAnnouncement['category'][] = [
      'Pemerintahan',
      'Wisata Religi',
      'Layanan Warga',
      'Statistik',
    ];
    const category = validCategories.includes(parsed.category as DraftedAnnouncement['category'])
      ? (parsed.category as DraftedAnnouncement['category'])
      : 'Pemerintahan';

    return {
      title: (parsed.title || 'Pengumuman Resmi Desa Sidokerto').trim().slice(0, 100),
      category,
      summary: (parsed.summary || notes.trim()).trim().slice(0, 220),
      content: (parsed.content || notes.trim()).trim(),
    };
  });
}
