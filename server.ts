import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import {
  addAnnouncement,
  addGalleryItem,
  addOfficial,
  createInquiry,
  deleteAnnouncement,
  deleteGalleryItem,
  deleteInquiry,
  deleteOfficial,
  getPublicPortalData,
  listInquiries,
  updateAnnouncement,
  updateGalleryItem,
  updateHeritage,
  updateInquiryStatus,
  updateOfficial,
  updateProfile,
  updateStats,
} from './server/db';
import { askVillageAssistant, draftVillageAnnouncement } from './server/ai';
import { buildProjectZipBuffer } from './server/zip';

const app = express();
const PORT = Number(process.env.PORT || 3000);

const ADMIN_USERNAME = process.env.PORTAL_ADMIN_USER || 'admin.sidokerto';
const ADMIN_PASSWORD = process.env.PORTAL_ADMIN_PASS || 'sidokerto2026';

// In-memory token store (valid for current server lifecycle; clean & fast)
const activeTokens = new Map<string, { username: string; createdAt: number }>();

app.use(express.json({ limit: '8mb' }));

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token || !activeTokens.has(token)) {
    res.status(401).json({ error: 'Sesi admin tidak valid atau telah berakhir. Silakan masuk kembali.' });
    return;
  }
  next();
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'Portal Informasi Desa Sidokerto Buduran Sidoarjo' });
});

// Public portal aggregated data
app.get('/api/portal', (_req, res) => {
  try {
    res.json(getPublicPortalData());
  } catch (err) {
    console.error('Error reading portal data:', err);
    res.status(500).json({ error: 'Gagal memuat data portal desa.' });
  }
});

// Citizen / Pilgrim public inquiry submission
app.post('/api/inquiries', (req, res) => {
  const { name, phoneOrEmail, topic, originCity, message } = req.body ?? {};
  if (!name?.trim() || !phoneOrEmail?.trim() || !message?.trim()) {
    res.status(400).json({ error: 'Nama lengkap, kontak (WhatsApp/Email), dan isi pesan wajib diisi.' });
    return;
  }
  try {
    const created = createInquiry({
      name: String(name).trim(),
      phoneOrEmail: String(phoneOrEmail).trim(),
      topic: topic || 'Informasi Administrasi',
      originCity: String(originCity || 'Sidoarjo').trim(),
      message: String(message).trim(),
    });
    res.status(201).json(created);
  } catch (err) {
    console.error('Error saving inquiry:', err);
    res.status(500).json({ error: 'Gagal menyimpan pesan layanan informasi.' });
  }
});

// Admin authentication
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body ?? {};
  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    const token = crypto.randomBytes(24).toString('hex');
    activeTokens.set(token, { username, createdAt: Date.now() });
    res.json({ token, username });
    return;
  }
  res.status(401).json({ error: 'Nama pengguna atau kata sandi admin tidak sesuai.' });
});

app.get('/api/auth/me', requireAdmin, (_req, res) => {
  res.json({ authenticated: true, username: ADMIN_USERNAME });
});

app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (token) activeTokens.delete(token);
  res.json({ ok: true });
});

// Admin CMS routes
app.put('/api/admin/profile', requireAdmin, (req, res) => {
  try {
    const updated = updateProfile(req.body ?? {});
    res.json(updated);
  } catch (err) {
    console.error('Error updating profile:', err);
    res.status(500).json({ error: 'Gagal memperbarui profil desa.' });
  }
});

app.put('/api/admin/stats', requireAdmin, (req, res) => {
  try {
    const updated = updateStats(req.body ?? {});
    res.json(updated);
  } catch (err) {
    console.error('Error updating stats:', err);
    res.status(500).json({ error: 'Gagal memperbarui statistik wilayah.' });
  }
});

app.post('/api/admin/officials', requireAdmin, (req, res) => {
  const { name, role, category, rankOrder, nipOrSk, dutySummary, isTemplate, photoUrl } = req.body ?? {};
  if (!name?.trim() || !role?.trim()) {
    res.status(400).json({ error: 'Nama dan jabatan perangkat desa wajib diisi.' });
    return;
  }
  try {
    const created = addOfficial({
      name: String(name).trim(),
      role: String(role).trim(),
      category: category || 'Pelaksana Teknis',
      rankOrder: Number(rankOrder || 99),
      nipOrSk: String(nipOrSk || 'Perangkat Desa Sidokerto').trim(),
      dutySummary: String(dutySummary || '').trim(),
      isTemplate: Boolean(isTemplate),
      photoUrl: String(photoUrl || '').trim(),
    });
    res.status(201).json(created);
  } catch (err) {
    console.error('Error adding official:', err);
    res.status(500).json({ error: 'Gagal menambah data perangkat desa.' });
  }
});

app.put('/api/admin/officials/:id', requireAdmin, (req, res) => {
  try {
    const updated = updateOfficial(String(req.params.id), req.body ?? {});
    if (!updated) {
      res.status(404).json({ error: 'Data perangkat desa tidak ditemukan.' });
      return;
    }
    res.json(updated);
  } catch (err) {
    console.error('Error updating official:', err);
    res.status(500).json({ error: 'Gagal memperbarui perangkat desa.' });
  }
});

app.delete('/api/admin/officials/:id', requireAdmin, (req, res) => {
  const deleted = deleteOfficial(String(req.params.id));
  if (!deleted) {
    res.status(404).json({ error: 'Data perangkat desa tidak ditemukan.' });
    return;
  }
  res.json({ ok: true });
});

app.put('/api/admin/heritage', requireAdmin, (req, res) => {
  try {
    const updated = updateHeritage(req.body ?? {});
    res.json(updated);
  } catch (err) {
    console.error('Error updating heritage content:', err);
    res.status(500).json({ error: 'Gagal memperbarui konten Jelajah Religi.' });
  }
});

app.post('/api/admin/gallery', requireAdmin, (req, res) => {
  const { title, caption, category, imageUrl, dateLabel, isTemplate } = req.body ?? {};
  if (!title?.trim() || !imageUrl?.trim()) {
    res.status(400).json({ error: 'Judul dan gambar arsip wajib diisi.' });
    return;
  }
  try {
    const existingCount = getPublicPortalData().heritage.gallery.length + 1;
    const created = addGalleryItem({
      accessionCode: `ARSIP ${String(existingCount).padStart(2, '0')} · ${String(category || 'GALERI').toUpperCase()}`,
      title: String(title).trim(),
      caption: String(caption || '').trim(),
      category: category || 'Cagar Budaya',
      imageUrl: String(imageUrl).trim(),
      dateLabel: String(dateLabel || 'Dokumentasi 2026').trim(),
      isTemplate: Boolean(isTemplate),
    });
    res.status(201).json(created);
  } catch (err) {
    console.error('Error adding gallery item:', err);
    res.status(500).json({ error: 'Gagal menambahkan item galeri.' });
  }
});

app.put('/api/admin/gallery/:id', requireAdmin, (req, res) => {
  try {
    const updated = updateGalleryItem(String(req.params.id), req.body ?? {});
    if (!updated) {
      res.status(404).json({ error: 'Item galeri tidak ditemukan.' });
      return;
    }
    res.json(updated);
  } catch (err) {
    console.error('Error updating gallery item:', err);
    res.status(500).json({ error: 'Gagal memperbarui item galeri.' });
  }
});

app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
  const deleted = deleteGalleryItem(String(req.params.id));
  if (!deleted) {
    res.status(404).json({ error: 'Item galeri tidak ditemukan.' });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/admin/announcements', requireAdmin, (req, res) => {
  const { title, category, summary, content, author, isFeatured } = req.body ?? {};
  if (!title?.trim() || !content?.trim()) {
    res.status(400).json({ error: 'Judul dan isi pengumuman wajib diisi.' });
    return;
  }
  try {
    const created = addAnnouncement({
      title: String(title).trim(),
      category: category || 'Pemerintahan',
      publishedDate: new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
      summary: String(summary || content.slice(0, 160)).trim(),
      content: String(content).trim(),
      author: String(author || 'Admin Pemerintah Desa Sidokerto').trim(),
      isFeatured: Boolean(isFeatured),
    });
    res.status(201).json(created);
  } catch (err) {
    console.error('Error creating announcement:', err);
    res.status(500).json({ error: 'Gagal menambahkan pengumuman.' });
  }
});

app.put('/api/admin/announcements/:id', requireAdmin, (req, res) => {
  try {
    const updated = updateAnnouncement(String(req.params.id), req.body ?? {});
    if (!updated) {
      res.status(404).json({ error: 'Pengumuman tidak ditemukan.' });
      return;
    }
    res.json(updated);
  } catch (err) {
    console.error('Error updating announcement:', err);
    res.status(500).json({ error: 'Gagal memperbarui pengumuman.' });
  }
});

app.delete('/api/admin/announcements/:id', requireAdmin, (req, res) => {
  const deleted = deleteAnnouncement(String(req.params.id));
  if (!deleted) {
    res.status(404).json({ error: 'Pengumuman tidak ditemukan.' });
    return;
  }
  res.json({ ok: true });
});

app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
  res.json(listInquiries());
});

app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
  const { status } = req.body ?? {};
  if (!['Baru', 'Diproses', 'Selesai'].includes(status)) {
    res.status(400).json({ error: 'Status layanan tidak valid.' });
    return;
  }
  const updated = updateInquiryStatus(String(req.params.id), status);
  if (!updated) {
    res.status(404).json({ error: 'Pesan tidak ditemukan.' });
    return;
  }
  res.json(updated);
});

app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
  const deleted = deleteInquiry(String(req.params.id));
  if (!deleted) {
    res.status(404).json({ error: 'Pesan tidak ditemukan.' });
    return;
  }
  res.json({ ok: true });
});

app.get('/api/admin/export-zip', requireAdmin, (_req, res) => {
  try {
    const zipBuffer = buildProjectZipBuffer(process.cwd());
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="portal-desa-sidokerto-buduran.zip"');
    res.setHeader('Content-Length', String(zipBuffer.length));
    res.setHeader('Cache-Control', 'no-store');
    res.send(zipBuffer);
  } catch (err) {
    console.error('Error generating ZIP:', err);
    res.status(500).json({ error: 'Gagal membuat arsip ZIP proyek.' });
  }
});

// AI Endpoints (Server-Side @google/genai)
app.post('/api/ai/assistant', async (req, res) => {
  const { question, history } = req.body ?? {};
  if (!question || typeof question !== 'string' || !question.trim()) {
    res.status(400).json({ error: 'Pertanyaan tidak boleh kosong.' });
    return;
  }
  try {
    const answer = await askVillageAssistant(question.trim(), Array.isArray(history) ? history : []);
    res.json({ answer });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kendala pada layanan AI.';
    console.error('AI assistant error:', err);
    res.status(502).json({ error: `Asisten AI belum dapat merespons: ${message}` });
  }
});

app.post('/api/ai/draft-content', requireAdmin, async (req, res) => {
  const { notes, topicHint } = req.body ?? {};
  if (!notes || typeof notes !== 'string' || !notes.trim()) {
    res.status(400).json({ error: 'Masukkan poin catatan terlebih dahulu.' });
    return;
  }
  try {
    const draft = await draftVillageAnnouncement(notes.trim(), topicHint);
    res.json(draft);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Terjadi kendala pada layanan AI.';
    console.error('AI draft error:', err);
    res.status(502).json({ error: `Gagal menyusun draf AI: ${message}` });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portal Informasi Desa Sidokerto (Buduran, Sidoarjo) berjalan di http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
