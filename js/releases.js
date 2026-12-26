import { APP_CONFIG, PLATFORM_META } from './config.js';

export function detectClientPlatform() {
  const ua = (navigator.userAgent || '').toLowerCase();
  const plat = (navigator.userAgentData?.platform || navigator.platform || '').toLowerCase();
  if (/android/.test(ua)) return 'android';
  if (/mac|darwin/.test(plat) || /macintosh|mac os x/.test(ua)) {
    if (/iphone|ipad|ipod/.test(ua)) return null;
    return 'macos';
  }
  if (/win/.test(plat) || /windows/.test(ua)) return 'windows';
  return null;
}

export function formatBytes(bytes) {
  const b = Number(bytes || 0);
  if (!b) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let val = b;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  return `${val >= 10 || idx === 0 ? val.toFixed(1) : val.toFixed(2)} ${units[idx]}`;
}

export function classifyAssetPlatform(name = '') {
  const lower = String(name).toLowerCase();
  if (/\.(apk|aab)$/i.test(lower)) return 'android';
  if (/\.(exe|msi|msix)$/i.test(lower) || /win(dows|64|32)?/i.test(lower) && /\.zip$/i.test(lower)) return 'windows';
  if (/\.(dmg|pkg)$/i.test(lower) || /(mac|macos|darwin|osx)/i.test(lower) && /\.zip$/i.test(lower)) return 'macos';
  if (/android/i.test(lower)) return 'android';
  if (/windows/i.test(lower)) return 'windows';
  if (/mac/i.test(lower)) return 'macos';
  return null;
}

function normalizeUrl(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  return new URL(url.replace(/^\/+/, ''), APP_CONFIG.siteUrl).toString();
}

export async function fetchManifest() {
  try {
    const res = await fetch(`data/releases.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    return {
      appName: APP_CONFIG.appName,
      latestVersion: 'v1.0.0',
      platforms: {},
      history: [],
    };
  }
}

export async function fetchGitHubReleases() {
  const api = `https://api.github.com/repos/${APP_CONFIG.websiteRepoOwner}/${APP_CONFIG.websiteRepoName}/releases?per_page=10`;
  try {
    const res = await fetch(api, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data.filter((r) => !r.draft) : [];
  } catch {
    return [];
  }
}

/**
 * Resolves the active downloadable build for Android, Windows, and macOS
 * by merging live GitHub Releases assets and data/releases.json.
 */
export async function resolvePlatformDownloads() {
  const [manifest, ghReleases] = await Promise.all([
    fetchManifest(),
    fetchGitHubReleases(),
  ]);

  const resolved = {
    android: null,
    windows: null,
    macos: null,
  };

  const history = [];

  // 1. Seed from data/releases.json manifest (updated via Upload Studio browser flow)
  const manifestPlatforms = manifest?.platforms || {};
  for (const pid of ['android', 'windows', 'macos']) {
    const entry = manifestPlatforms[pid];
    if (entry && entry.url) {
      resolved[pid] = {
        platform: pid,
        version: entry.version || manifest.latestVersion || 'v1.0.0',
        fileName: entry.fileName || `TypingMaestro-${pid}`,
        url: normalizeUrl(entry.url),
        sizeBytes: Number(entry.sizeBytes || 0),
        sha256: entry.sha256 || '',
        minOs: entry.minOs || PLATFORM_META[pid].defaultMinOs,
        notes: entry.notes || '',
        updatedAt: entry.updatedAt || manifest.updatedAt || '',
        downloads: null,
        source: entry.source || 'Website Storage',
      };
    }
  }

  // 2. Overlay / fill from live GitHub Releases API (supports builds up to 2 GB)
  for (const rel of ghReleases) {
    const releaseBuilds = [];
    for (const asset of rel.assets || []) {
      const pid = classifyAssetPlatform(asset.name);
      if (!pid) continue;

      const buildObj = {
        platform: pid,
        version: rel.tag_name || rel.name || 'Release',
        fileName: asset.name,
        url: asset.browser_download_url,
        sizeBytes: Number(asset.size || 0),
        sha256: '',
        minOs: PLATFORM_META[pid].defaultMinOs,
        notes: rel.body || '',
        updatedAt: asset.updated_at || rel.published_at || rel.created_at || '',
        downloads: Number(asset.download_count || 0),
        source: 'GitHub Releases',
        releaseUrl: rel.html_url,
      };
      releaseBuilds.push(buildObj);

      const cur = resolved[pid];
      const curTime = cur?.updatedAt ? Date.parse(cur.updatedAt) || 0 : 0;
      const ghTime = buildObj.updatedAt ? Date.parse(buildObj.updatedAt) || 0 : 0;
      if (!cur || ghTime >= curTime) {
        // Preserve SHA-256 if manifest recorded the exact same filename & version
        if (cur && cur.fileName === buildObj.fileName && cur.sha256) {
          buildObj.sha256 = cur.sha256;
        }
        resolved[pid] = buildObj;
      }
    }

    if (releaseBuilds.length > 0) {
      history.push({
        version: rel.tag_name || rel.name,
        title: rel.name || rel.tag_name,
        publishedAt: rel.published_at || rel.created_at,
        notes: rel.body || '',
        url: rel.html_url,
        builds: releaseBuilds,
      });
    }
  }

  // Merge manifest history items not already represented
  for (const h of manifest?.history || []) {
    if (!history.some((x) => x.version === h.version && x.fileName === h.fileName)) {
      history.push(h);
    }
  }

  return {
    manifest,
    platforms: resolved,
    history,
  };
}
