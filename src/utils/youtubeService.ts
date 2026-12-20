import { LyricLine, MusicTrack } from '../types';
import { getEffectiveYoutubeApiKey } from './appSettingsStorage';

export interface YoutubeSearchResult {
  tracks: MusicTrack[];
  error?: string;
}

function parseIsoDuration(iso: string): number {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 210;
  const h = Number(m[1] || 0);
  const min = Number(m[2] || 0);
  const sec = Number(m[3] || 0);
  return Math.max(1, h * 3600 + min * 60 + sec);
}

function decodeHtmlEntities(input: string): string {
  const map: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
  };
  return input.replace(/&amp;|&lt;|&gt;|&quot;|&#39;/g, (m) => map[m] || m);
}

export function mapYoutubeApiError(status: number, rawMessage?: string): string {
  const lower = (rawMessage || '').toLowerCase();
  if (lower.includes('quota') || status === 429) {
    return 'Kuota API Key YouTube harian sudah habis. Coba ganti API Key atau tunggu reset kuota.';
  }
  if (
    status === 400 ||
    status === 401 ||
    status === 403 ||
    lower.includes('key invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('forbidden')
  ) {
    return 'API Key YouTube salah atau belum mengaktifkan YouTube Data API v3. Periksa di Pengaturan API Key.';
  }
  return rawMessage || 'Gagal menghubungi YouTube. Periksa koneksi internet dan coba lagi.';
}

export async function testYoutubeApiKey(apiKey: string): Promise<{ ok: boolean; message: string }> {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    return { ok: false, message: 'Masukkan API Key YouTube dulu sebelum dites.' };
  }
  try {
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=1&q=lofi&key=${encodeURIComponent(trimmed)}`;
    const res = await fetch(url);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        message: mapYoutubeApiError(res.status, data?.error?.message),
      };
    }
    return {
      ok: true,
      message: 'API Key YouTube valid dan siap dipakai untuk mencari lagu!',
    };
  } catch {
    return {
      ok: false,
      message: 'Tidak dapat terhubung ke server YouTube. Cek koneksi internet Anda.',
    };
  }
}

export async function searchYoutubeSongs(
  query: string,
  options: { manualOffline: boolean; isOnline: boolean }
): Promise<YoutubeSearchResult> {
  if (options.manualOffline) {
    return {
      tracks: [],
      error: 'Mode Offline aktif, matikan Mode Offline untuk mencari lagu',
    };
  }
  if (!options.isOnline) {
    return {
      tracks: [],
      error: 'Tidak Ada Internet. Sambungkan internet untuk mencari lagu di YouTube.',
    };
  }
  const apiKey = getEffectiveYoutubeApiKey();
  if (!apiKey) {
    return {
      tracks: [],
      error: 'Masukkan API Key YouTube dulu di Pengaturan API Key',
    };
  }

  const cleanQuery = query.trim();
  if (!cleanQuery) return { tracks: [] };

  try {
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoCategoryId=10&maxResults=15&q=${encodeURIComponent(cleanQuery)}&key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(searchUrl);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        tracks: [],
        error: mapYoutubeApiError(res.status, data?.error?.message),
      };
    }

    const items = Array.isArray(data?.items) ? data.items : [];
    const videoIds = items
      .map((item: { id?: { videoId?: string } }) => item?.id?.videoId)
      .filter(Boolean) as string[];
    const channelIds = Array.from(
      new Set(
        items
          .map((item: { snippet?: { channelId?: string } }) => item?.snippet?.channelId)
          .filter(Boolean) as string[]
      )
    );

    const durationMap = new Map<string, number>();
    const avatarMap = new Map<string, string>();

    await Promise.all([
      videoIds.length > 0
        ? fetch(
            `https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${encodeURIComponent(videoIds.join(','))}&key=${encodeURIComponent(apiKey)}`
          )
            .then((r) => r.json())
            .then((d) => {
              (d?.items || []).forEach((v: { id: string; contentDetails?: { duration?: string } }) => {
                if (v?.id && v?.contentDetails?.duration) {
                  durationMap.set(v.id, parseIsoDuration(v.contentDetails.duration));
                }
              });
            })
            .catch(() => undefined)
        : Promise.resolve(),
      channelIds.length > 0
        ? fetch(
            `https://www.googleapis.com/youtube/v3/channels?part=snippet&id=${encodeURIComponent(channelIds.join(','))}&key=${encodeURIComponent(apiKey)}`
          )
            .then((r) => r.json())
            .then((d) => {
              (d?.items || []).forEach((c: { id: string; snippet?: { thumbnails?: { default?: { url?: string } } } }) => {
                const thumb = c?.snippet?.thumbnails?.default?.url;
                if (c?.id && thumb) avatarMap.set(c.id, thumb);
              });
            })
            .catch(() => undefined)
        : Promise.resolve(),
    ]);

    const tracks: MusicTrack[] = items
      .filter((item: { id?: { videoId?: string } }) => Boolean(item?.id?.videoId))
      .map((item: {
        id: { videoId: string };
        snippet: {
          title: string;
          channelTitle: string;
          channelId: string;
          thumbnails?: {
            high?: { url?: string };
            medium?: { url?: string };
            default?: { url?: string };
          };
        };
      }) => {
        const videoId = item.id.videoId;
        const sn = item.snippet;
        const thumb =
          sn.thumbnails?.medium?.url ||
          sn.thumbnails?.high?.url ||
          sn.thumbnails?.default?.url ||
          '';
        return {
          id: `yt-${videoId}`,
          youtubeVideoId: videoId,
          title: decodeHtmlEntities(sn.title || 'Lagu YouTube'),
          artist: decodeHtmlEntities(sn.channelTitle || 'YouTube Music'),
          album: 'YouTube',
          durationSec: durationMap.get(videoId) || 210,
          coverUrl: thumb,
          channelAvatarUrl: avatarMap.get(sn.channelId) || undefined,
          genre: 'YouTube',
          source: 'youtube' as const,
        };
      });

    return { tracks };
  } catch {
    return {
      tracks: [],
      error: 'Gagal mencari lagu. Periksa koneksi internet dan coba lagi.',
    };
  }
}

/**
 * Fetches lyrics via public LRCLIB API when online; gracefully falls back to
 * built-in lyrics or informative message when offline or unavailable.
 */
export async function fetchTrackLyrics(
  track: MusicTrack,
  options: { manualOffline: boolean; isOnline: boolean }
): Promise<{ lines: LyricLine[]; plain?: string; error?: string }> {
  if (track.lyrics && track.lyrics.length > 0) {
    return { lines: track.lyrics };
  }
  if (options.manualOffline) {
    return {
      lines: [],
      error: 'Mode Offline aktif, matikan Mode Offline untuk mencari lirik lagu.',
    };
  }
  if (!options.isOnline) {
    return {
      lines: [],
      error: 'Tidak Ada Internet. Lirik online belum bisa dimuat saat ini.',
    };
  }

  try {
    const cleanTitle = track.title
      .replace(/\(.*?\)|\[.*?\]|official|music video|lyric|lyrics|hd|mv|4k/gi, '')
      .replace(/-/g, ' ')
      .trim();
    const q = encodeURIComponent(cleanTitle || track.title);
    const res = await fetch(`https://lrclib.net/api/search?q=${q}`);
    if (!res.ok) {
      return { lines: [], error: 'Lirik belum ditemukan untuk lagu ini.' };
    }
    const list = (await res.json()) as Array<{
      syncedLyrics?: string;
      plainLyrics?: string;
    }>;
    const hit = list?.find((item) => item.syncedLyrics || item.plainLyrics);
    if (!hit) {
      return { lines: [], error: 'Lirik untuk lagu ini belum tersedia di database publik.' };
    }
    if (hit.syncedLyrics) {
      const parsed: LyricLine[] = [];
      for (const rawLine of hit.syncedLyrics.split('\n')) {
        const m = rawLine.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/);
        if (m && m[3].trim()) {
          parsed.push({
            timeSec: Number(m[1]) * 60 + Math.floor(Number(m[2])),
            text: m[3].trim(),
          });
        }
      }
      if (parsed.length > 0) return { lines: parsed };
    }
    return { lines: [], plain: hit.plainLyrics || '' };
  } catch {
    return { lines: [], error: 'Gagal memuat lirik. Coba lagi saat koneksi stabil.' };
  }
}
