import { APP_CONFIG, PLATFORM_META } from './config.js';
import { formatBytes, resolvePlatformDownloads } from './releases.js';
import { fetchFeedbackThreads, submitReply, formatRelativeTime, subscribeToLiveUpdates } from './firebase.js';

const OWNER = APP_CONFIG.websiteRepoOwner;
const REPO = APP_CONFIG.websiteRepoName;
const BRANCH = APP_CONFIG.websiteRepoBranch;

const state = {
  token: '',
  user: null,
  manifest: null,
  manifestSha: null,
  files: {
    android: null,
    windows: null,
    macos: null,
  },
  feedbacks: [],
};

function el(id) {
  return document.getElementById(id);
}

function showToast(title, message, isError = false) {
  const box = el('toastContainer');
  if (!box) return;
  const item = document.createElement('div');
  item.className = `toast${isError ? ' is-error' : ''}`;
  const st = document.createElement('strong');
  st.textContent = title;
  const sp = document.createElement('span');
  sp.textContent = message;
  item.append(st, sp);
  box.appendChild(item);
  setTimeout(() => item.remove(), 4500);
}

async function sha256Hex(file) {
  const buf = await file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, chunk);
  }
  return btoa(binary);
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  return arrayBufferToBase64(bytes.buffer);
}

async function ghApi(path, options = {}) {
  const headers = {
    Accept: 'application/vnd.github+json',
    ...(options.headers || {}),
  };
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }
  const res = await fetch(`https://api.github.com${path}`, {
    ...options,
    headers,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { message: text };
  }
  if (!res.ok) {
    throw new Error(json?.message || `GitHub API error (${res.status})`);
  }
  return json;
}

async function getRepoFileSha(repoPath) {
  try {
    const data = await ghApi(`/repos/${OWNER}/${REPO}/contents/${repoPath}?ref=${BRANCH}`);
    return data?.sha || null;
  } catch {
    return null;
  }
}

async function putRepoFile(repoPath, contentBase64, commitMsg) {
  const sha = await getRepoFileSha(repoPath);
  const body = {
    message: commitMsg,
    content: contentBase64,
    branch: BRANCH,
  };
  if (sha) body.sha = sha;
  return ghApi(`/repos/${OWNER}/${REPO}/contents/${repoPath}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function renderPlatformSlots() {
  for (const pid of ['android', 'windows', 'macos']) {
    const meta = PLATFORM_META[pid];
    const current = state.manifest?.platforms?.[pid];
    const currentEl = el(`current-${pid}`);
    if (currentEl) {
      currentEl.innerHTML = '';
      if (current && current.url) {
        const d1 = document.createElement('div');
        const b1 = document.createElement('strong');
        b1.textContent = 'Live: ';
        d1.append(b1, `${current.fileName || meta.name} (${current.version || 'v1.0'})`);
        const d2 = document.createElement('div');
        const b2 = document.createElement('strong');
        b2.textContent = 'Size: ';
        const b3 = document.createElement('strong');
        b3.textContent = 'Updated: ';
        d2.append(b2, `${formatBytes(current.sizeBytes)} · `, b3, (current.updatedAt || '').slice(0, 10) || 'Recent');
        currentEl.append(d1, d2);
      } else {
        const sp = document.createElement('span');
        sp.style.color = 'var(--muted)';
        sp.textContent = `No build uploaded for ${meta.name} yet.`;
        currentEl.appendChild(sp);
      }
    }

    const urlInput = el(`url-${pid}`);
    const minOsInput = el(`minos-${pid}`);
    if (urlInput && current?.url && !urlInput.value) urlInput.value = current.url;
    if (minOsInput && !minOsInput.value) minOsInput.value = current?.minOs || meta.defaultMinOs;
  }
}

function updateCliPreview() {
  const version = (el('releaseVersion')?.value || 'v1.0.0').trim() || 'v1.0.0';
  const notes = (el('releaseNotes')?.value || 'Typing Maestro cross-platform release').trim();
  const cmdEl = el('cliCommandPreview');
  if (!cmdEl) return;

  const args = [`./scripts/upload-release.sh`, version];
  for (const pid of ['android', 'windows', 'macos']) {
    const picked = state.files[pid];
    const fname = picked ? picked.file.name : `<path-to-${pid}-installer>`;
    args.push(`--${pid} "${fname}"`);
  }
  cmdEl.textContent = `${args.join(' \\\n  ')} \\\n  --notes "${notes.replace(/"/g, '\\"')}"`;
}

async function handleFileSelection(pid, file) {
  if (!file) return;
  const infoEl = el(`picked-${pid}`);
  if (infoEl) {
    infoEl.textContent = `Computing SHA-256 for ${file.name} (${formatBytes(file.size)})...`;
  }
  const sha = await sha256Hex(file);
  const overBrowserLimit = file.size > APP_CONFIG.maxBrowserUploadBytes;

  state.files[pid] = {
    file,
    sha256: sha,
    sizeBytes: file.size,
    overBrowserLimit,
  };

  if (infoEl) {
    infoEl.innerHTML = '';
    const title = document.createElement('strong');
    title.style.color = overBrowserLimit ? 'var(--gold)' : 'var(--emerald)';
    title.textContent = `${overBrowserLimit ? '' : 'Ready: '}${file.name} (${formatBytes(file.size)})`;
    infoEl.appendChild(title);
    if (overBrowserLimit) {
      infoEl.appendChild(document.createElement('br'));
      const warn = document.createElement('span');
      warn.textContent = 'Exceeds 45 MB browser direct-commit limit. Upload via ./scripts/upload-release.sh (up to 2 GB) or paste a direct download URL below.';
      infoEl.appendChild(warn);
    }
    infoEl.appendChild(document.createElement('br'));
    const shaEl = document.createElement('span');
    shaEl.style.cssText = 'font-family:var(--font-mono);font-size:0.74rem;word-break:break-all;';
    shaEl.textContent = `SHA-256: ${sha}`;
    infoEl.appendChild(shaEl);
  }

  updateCliPreview();
}

async function publishPlatform(pid) {
  if (!state.token) {
    showToast('Connect GitHub Token first', 'Enter your GitHub Personal Access Token above to publish changes.', true);
    el('ghTokenInput')?.focus();
    return;
  }

  const meta = PLATFORM_META[pid];
  const version = (el('releaseVersion')?.value || 'v1.0.0').trim() || 'v1.0.0';
  const notes = (el('releaseNotes')?.value || '').trim();
  const minOs = (el(`minos-${pid}`)?.value || meta.defaultMinOs).trim();
  const customUrl = (el(`url-${pid}`)?.value || '').trim();
  const picked = state.files[pid];

  if (!picked && !customUrl) {
    showToast('Nothing selected', `Choose a ${meta.name} build file or paste a direct download URL.`, true);
    return;
  }

  if (picked && picked.overBrowserLimit && !customUrl) {
    showToast(
      'Use CLI script for >45 MB files',
      'GitHub browser Contents API caps around 45 MB. Run the generated upload-release.sh command or paste the Release URL.',
      true
    );
    return;
  }

  const btn = el(`publish-${pid}`);
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Publishing...';
  }

  try {
    let finalUrl = customUrl;
    let fileName = '';
    let sizeBytes = 0;
    let sha256 = '';
    let source = 'Direct URL';

    if (picked && !picked.overBrowserLimit) {
      fileName = picked.file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      sizeBytes = picked.sizeBytes;
      sha256 = picked.sha256;
      const safeVer = version.replace(/[^a-zA-Z0-9._-]/g, '_');
      const repoPath = `downloads/${safeVer}/${pid}/${fileName}`;

      if (btn) btn.textContent = 'Uploading binary...';
      const buf = await picked.file.arrayBuffer();
      const b64 = arrayBufferToBase64(buf);
      await putRepoFile(repoPath, b64, `Upload ${meta.name} build ${fileName} (${version})`);

      finalUrl = `${APP_CONFIG.siteUrl}${repoPath}`;
      source = 'GitHub Pages CDN';
    } else {
      const urlObj = new URL(customUrl);
      fileName = decodeURIComponent(urlObj.pathname.split('/').pop() || `TypingMaestro-${pid}`);
      if (picked) {
        sizeBytes = picked.sizeBytes;
        sha256 = picked.sha256;
      }
    }

    if (btn) btn.textContent = 'Updating manifest...';
    const currentManifest = await ghApi(`/repos/${OWNER}/${REPO}/contents/data/releases.json?ref=${BRANCH}`);
    const decoded = new TextDecoder().decode(Uint8Array.from(atob(currentManifest.content.replace(/\n/g, '')), (c) => c.charCodeAt(0)));
    const manifestObj = JSON.parse(decoded);

    manifestObj.latestVersion = version;
    manifestObj.updatedAt = new Date().toISOString();
    manifestObj.platforms = manifestObj.platforms || {};
    manifestObj.platforms[pid] = {
      version,
      fileName,
      url: finalUrl,
      sizeBytes,
      sha256,
      minOs,
      notes,
      updatedAt: manifestObj.updatedAt,
      source,
    };

    manifestObj.history = Array.isArray(manifestObj.history) ? manifestObj.history : [];
    manifestObj.history.unshift({
      version,
      title: `${meta.name} ${version}`,
      publishedAt: manifestObj.updatedAt,
      notes,
      builds: [{
        platform: pid,
        fileName,
        url: finalUrl,
        sizeBytes,
      }],
    });
    manifestObj.history = manifestObj.history.slice(0, 20);

    await putRepoFile(
      'data/releases.json',
      utf8ToBase64(JSON.stringify(manifestObj, null, 2) + '\n'),
      `Update release manifest for ${meta.name} ${version}`
    );

    state.manifest = manifestObj;
    state.files[pid] = null;
    if (el(`url-${pid}`)) el(`url-${pid}`).value = finalUrl;
    if (el(`picked-${pid}`)) el(`picked-${pid}`).textContent = 'Published successfully!';
    renderPlatformSlots();
    showToast(`${meta.name} build published!`, `${fileName} (${version}) will be live on GitHub Pages in ~30 seconds.`);
  } catch (err) {
    showToast('Publish failed', err.message || 'Check token permissions (needs repo scope).', true);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = `Publish ${meta.name} Build`;
    }
  }
}

async function connectGitHub() {
  const token = (el('ghTokenInput')?.value || '').trim();
  if (!token) {
    showToast('Token required', 'Paste a GitHub Personal Access Token with repo write access.', true);
    return;
  }

  state.token = token;
  const statusEl = el('authStatus');
  if (statusEl) statusEl.textContent = 'Verifying token...';

  try {
    const [user, repoInfo] = await Promise.all([
      ghApi('/user'),
      ghApi(`/repos/${OWNER}/${REPO}`),
    ]);
    if (!repoInfo.permissions?.push) {
      throw new Error(`Account @${user.login} does not have push permission to ${OWNER}/${REPO}.`);
    }
    state.user = user;
    if (el('rememberToken')?.checked) {
      localStorage.setItem('tm_admin_gh_pat', token);
    } else {
      localStorage.removeItem('tm_admin_gh_pat');
    }
    if (statusEl) {
      statusEl.innerHTML = `<span class="pill">Connected as @${user.login} · Push Access Ready</span>`;
    }
    showToast('GitHub connected', `Signed in as @${user.login}. You can now publish builds.`);
  } catch (err) {
    state.token = '';
    if (statusEl) {
      statusEl.innerHTML = `<span class="pill pill-muted">Not connected</span>`;
    }
    showToast('Authentication failed', err.message || 'Invalid token.', true);
  }
}

async function loadModerationInbox() {
  const box = el('adminInboxList');
  if (!box) return;
  box.innerHTML = '<p style="color:var(--muted)">Loading Firebase feedback inbox...</p>';

  try {
    const threads = await fetchFeedbackThreads();
    state.feedbacks = threads;
    box.innerHTML = '';

    if (threads.length === 0) {
      box.innerHTML = '<p style="color:var(--muted)">No feedback submissions yet.</p>';
      return;
    }

    for (const item of threads.slice(0, 25)) {
      const card = document.createElement('div');
      card.className = 'thread-card';

      const top = document.createElement('div');
      top.className = 'thread-top';
      const left = document.createElement('div');
      const nameEl = document.createElement('strong');
      nameEl.textContent = item.senderName;
      const meta = document.createElement('div');
      meta.className = 'thread-meta';
      const cat = document.createElement('span');
      cat.className = 'pill pill-cyan';
      cat.style.cssText = 'padding:2px 8px;font-size:0.72rem;';
      cat.textContent = item.categoryLabel;
      meta.appendChild(cat);
      if (item.rating) {
        const st = document.createElement('span');
        st.style.color = 'var(--gold)';
        st.textContent = `${'★'.repeat(item.rating)} (${item.rating}/5)`;
        meta.appendChild(st);
      }
      const tm = document.createElement('span');
      tm.textContent = formatRelativeTime(item.timestamp);
      meta.appendChild(tm);
      left.append(nameEl, meta);

      const repTag = document.createElement('span');
      repTag.className = 'mini-tag';
      repTag.textContent = `${item.replies.length} replies`;
      top.append(left, repTag);

      const body = document.createElement('p');
      body.className = 'thread-body';
      body.textContent = item.text;

      const form = document.createElement('form');
      form.className = 'reply-form';
      form.style.marginTop = '8px';
      const row = document.createElement('div');
      row.className = 'reply-form-row';
      const input = document.createElement('input');
      input.className = 'input';
      input.placeholder = 'Reply as Typing Maestro Team...';
      input.required = true;
      input.maxLength = 2000;
      const btn = document.createElement('button');
      btn.className = 'btn btn-primary btn-sm';
      btn.type = 'submit';
      btn.textContent = 'Send Official Reply';
      row.append(input, btn);
      form.appendChild(row);

      card.append(top, body, form);
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const txt = input.value.trim();
        if (!txt) return;
        btn.disabled = true;
        btn.textContent = 'Sending...';
        try {
          await submitReply('feedback', item.id, { author: 'Typing Maestro Team', text: txt });
          input.value = '';
          showToast('Reply sent', 'Synced to Website Message Box & App Profile Inbox.');
          loadModerationInbox();
        } catch (err) {
          showToast('Reply failed', err.message, true);
          btn.disabled = false;
          btn.textContent = 'Send Official Reply';
        }
      });
      box.appendChild(card);
    }
  } catch (err) {
    box.innerHTML = `<p style="color:var(--danger)">Could not load inbox: ${err.message}</p>`;
  }
}

async function init() {
  const navToggle = el('navToggle');
  const navLinks = el('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  }

  const remembered = localStorage.getItem('tm_admin_gh_pat');
  if (remembered && el('ghTokenInput')) {
    el('ghTokenInput').value = remembered;
    if (el('rememberToken')) el('rememberToken').checked = true;
  }

  el('connectGhBtn')?.addEventListener('click', connectGitHub);
  el('logoutGhBtn')?.addEventListener('click', () => {
    state.token = '';
    state.user = null;
    localStorage.removeItem('tm_admin_gh_pat');
    if (el('ghTokenInput')) el('ghTokenInput').value = '';
    if (el('authStatus')) el('authStatus').innerHTML = `<span class="pill pill-muted">Not connected</span>`;
    showToast('Token cleared', 'Removed token from memory and browser storage.');
  });

  el('releaseVersion')?.addEventListener('input', updateCliPreview);
  el('releaseNotes')?.addEventListener('input', updateCliPreview);

  el('copyCliBtn')?.addEventListener('click', async () => {
    const text = el('cliCommandPreview')?.textContent || '';
    try {
      await navigator.clipboard.writeText(text);
      showToast('CLI command copied', 'Paste into your terminal inside typing-maestro-website.');
    } catch {
      showToast('Copy failed', 'Select and copy the command manually.', true);
    }
  });

  for (const pid of ['android', 'windows', 'macos']) {
    const zone = el(`drop-${pid}`);
    const fileIn = el(`file-${pid}`);
    const pubBtn = el(`publish-${pid}`);

    if (zone && fileIn) {
      zone.addEventListener('click', () => fileIn.click());
      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('dragover');
      });
      zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('dragover');
        if (e.dataTransfer?.files?.[0]) handleFileSelection(pid, e.dataTransfer.files[0]);
      });
      fileIn.addEventListener('change', () => {
        if (fileIn.files?.[0]) handleFileSelection(pid, fileIn.files[0]);
      });
    }

    if (pubBtn) {
      pubBtn.addEventListener('click', () => publishPlatform(pid));
    }
  }

  const dl = await resolvePlatformDownloads();
  state.manifest = dl.manifest;
  if (el('releaseVersion') && dl.manifest?.latestVersion) {
    el('releaseVersion').value = dl.manifest.latestVersion;
  }
  renderPlatformSlots();
  updateCliPreview();
  loadModerationInbox();
  subscribeToLiveUpdates(() => {
    const box = el('adminInboxList');
    if (box && box.contains(document.activeElement)) return;
    loadModerationInbox();
  });
}

init();
