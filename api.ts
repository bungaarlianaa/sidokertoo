import type {
  AnnouncementItem,
  GalleryItem,
  HeritageContent,
  InquiryItem,
  PortalPublicData,
  TerritoryStats,
  VillageOfficial,
  VillageProfile,
} from '../types';

async function handleJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Permintaan gagal (${res.status})`);
  }
  return data as T;
}

export async function fetchPortalData(): Promise<PortalPublicData> {
  const res = await fetch('/api/portal', { cache: 'no-store' });
  return handleJson<PortalPublicData>(res);
}

export async function submitInquiry(payload: {
  name: string;
  phoneOrEmail: string;
  topic: InquiryItem['topic'];
  originCity: string;
  message: string;
}): Promise<InquiryItem> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleJson<InquiryItem>(res);
}

export async function askAiAssistant(
  question: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
): Promise<{ answer: string }> {
  const res = await fetch('/api/ai/assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, history }),
  });
  return handleJson<{ answer: string }>(res);
}

export async function adminLogin(username: string, password: string): Promise<{ token: string; username: string }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  return handleJson<{ token: string; username: string }>(res);
}

export async function verifyAdminToken(token: string): Promise<boolean> {
  try {
    const res = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function adminLogout(token: string): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => undefined);
}

export async function adminUpdateProfile(token: string, patch: Partial<VillageProfile>): Promise<VillageProfile> {
  const res = await fetch('/api/admin/profile', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  return handleJson<VillageProfile>(res);
}

export async function adminUpdateStats(token: string, patch: Partial<TerritoryStats>): Promise<TerritoryStats> {
  const res = await fetch('/api/admin/stats', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  return handleJson<TerritoryStats>(res);
}

export async function adminAddOfficial(
  token: string,
  payload: Omit<VillageOfficial, 'id'>,
): Promise<VillageOfficial> {
  const res = await fetch('/api/admin/officials', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return handleJson<VillageOfficial>(res);
}

export async function adminUpdateOfficial(
  token: string,
  id: string,
  patch: Partial<VillageOfficial>,
): Promise<VillageOfficial> {
  const res = await fetch(`/api/admin/officials/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  return handleJson<VillageOfficial>(res);
}

export async function adminDeleteOfficial(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/officials/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await handleJson<{ ok: boolean }>(res);
}

export async function adminUpdateHeritage(
  token: string,
  patch: Partial<HeritageContent>,
): Promise<HeritageContent> {
  const res = await fetch('/api/admin/heritage', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  return handleJson<HeritageContent>(res);
}

export async function adminAddGallery(
  token: string,
  payload: Omit<GalleryItem, 'id' | 'accessionCode'>,
): Promise<GalleryItem> {
  const res = await fetch('/api/admin/gallery', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return handleJson<GalleryItem>(res);
}

export async function adminUpdateGallery(
  token: string,
  id: string,
  patch: Partial<GalleryItem>,
): Promise<GalleryItem> {
  const res = await fetch(`/api/admin/gallery/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  return handleJson<GalleryItem>(res);
}

export async function adminDeleteGallery(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/gallery/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await handleJson<{ ok: boolean }>(res);
}

export async function adminAddAnnouncement(
  token: string,
  payload: Omit<AnnouncementItem, 'id' | 'publishedDate'>,
): Promise<AnnouncementItem> {
  const res = await fetch('/api/admin/announcements', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return handleJson<AnnouncementItem>(res);
}

export async function adminUpdateAnnouncement(
  token: string,
  id: string,
  patch: Partial<AnnouncementItem>,
): Promise<AnnouncementItem> {
  const res = await fetch(`/api/admin/announcements/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  return handleJson<AnnouncementItem>(res);
}

export async function adminDeleteAnnouncement(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/announcements/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await handleJson<{ ok: boolean }>(res);
}

export async function adminFetchInquiries(token: string): Promise<InquiryItem[]> {
  const res = await fetch('/api/admin/inquiries', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleJson<InquiryItem[]>(res);
}

export async function adminUpdateInquiryStatus(
  token: string,
  id: string,
  status: InquiryItem['status'],
): Promise<InquiryItem> {
  const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  return handleJson<InquiryItem>(res);
}

export async function adminDeleteInquiry(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await handleJson<{ ok: boolean }>(res);
}

export async function adminDraftAnnouncementAi(
  token: string,
  notes: string,
  topicHint?: string,
): Promise<{
  title: string;
  category: AnnouncementItem['category'];
  summary: string;
  content: string;
}> {
  const res = await fetch('/api/ai/draft-content', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ notes, topicHint }),
  });
  return handleJson(res);
}

export async function adminDownloadProjectZip(token: string): Promise<void> {
  const res = await fetch('/api/admin/export-zip', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error || 'Gagal mengunduh arsip ZIP.');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'portal-desa-sidokerto-buduran.zip';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  window.setTimeout(() => {
    link.remove();
    URL.revokeObjectURL(url);
  }, 15000);
}
