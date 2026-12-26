import { APP_CONFIG, PLATFORM_META } from './config.js';
import {
  fetchFeedbackThreads,
  fetchAnnouncementMessages,
  submitFeedback,
  submitReply,
  computeRatingSummary,
  ratingLabel,
  formatRelativeTime,
  subscribeToLiveUpdates,
} from './firebase.js';
import {
  detectClientPlatform,
  formatBytes,
  resolvePlatformDownloads,
} from './releases.js';

const FEATURES = [
  {
    category: 'engines',
    badge: '6 Core Modes',
    pillClass: 'pill',
    title: 'Instant Sprint & Timed Typing Tests',
    desc: 'Jump straight into fast velocity runs or standard speed benchmarks with curated Easy, Standard, and Advanced passages plus difficulty controls.',
    tags: ['Instant Sprint', 'Typing Test', 'Net & Gross WPM'],
  },
  {
    category: 'engines',
    badge: 'Muscle Memory',
    pillClass: 'pill-gold',
    title: 'Learn Typing (Row-Wise Drills)',
    desc: 'Progressive Home, Top, Bottom, and Number row mastery lessons with animated finger guidance and bundled Latin & Devanagari fonts.',
    tags: ['Home/Top/Bottom Rows', 'Finger Guidance', 'English & Hindi'],
  },
  {
    category: 'exams',
    badge: '30+ Presets',
    pillClass: 'pill-cyan',
    title: 'Strict Government Exam Simulator',
    desc: 'Authentic scoring rules for SSC CGL (DEST), SSC CHSL, RRB NTPC, AIIMS CRE/DEO, CBSE, DSSSB, UPSSSC, UKPSC/UKSSSC, Rajasthan RSSB, MP CPCT, MPSC, Bihar BSSC/Beltron, and HCM (CRPF/BSF/CISF/SSB/ITBP/Delhi Police).',
    tags: ['KDPH & Error %', 'Half-Mistake Rules', 'Category Cutoffs'],
  },
  {
    category: 'engines',
    badge: 'Custom Practice',
    pillClass: 'pill-violet',
    title: 'Custom Typing Test & Notebook',
    desc: 'Paste or load your own study material, official notices, or legal/technical paragraphs and run live WPM and error analysis against custom text.',
    tags: ['Custom Passages', 'Notebook Engine', 'Offline Ready'],
  },
  {
    category: 'arcade',
    badge: 'Typing Arcade',
    pillClass: 'pill-violet',
    title: '3 Reflex Games + Typing Race Arena',
    desc: 'Train reflexes through Typing Space (7 enemy ship classes & fever combos), Bubble Typer (shift & power-ups), Type or Die, and competitive Typing Race Arena.',
    tags: ['Typing Space', 'Bubble Typer', 'Type or Die', 'Race Arena'],
  },
  {
    category: 'online',
    badge: 'Live Multiplayer',
    pillClass: 'pill-cyan',
    title: 'Online Test Hub: Anywhere & Lab Modes',
    desc: 'Host or join real-time rooms with Firebase server-clock sync, multi-session exam breaks, host controls, live spectator leaderboard, and write-once tamper-resistant result submission.',
    tags: ['Anywhere Rooms', 'Computer Lab Mode', 'Spectator View'],
  },
  {
    category: 'analytics',
    badge: 'Diagnostics',
    pillClass: 'pill',
    title: 'Interactive Per-Key Keymap Heatmap',
    desc: 'Inspect per-key accuracy, keystroke latency, error hotspots, and most-mistyped words across unshifted and shifted layers.',
    tags: ['Key Heatmap', 'Mistyped Words', 'Latency Metrics'],
  },
  {
    category: 'analytics',
    badge: 'Reports & Badges',
    pillClass: 'pill-gold',
    title: '50-Day Calendar, 36 Badges & PDF Export',
    desc: 'Track daily streaks, XP levels, 36 unlockable badges, test history timelines, and export shareable native PDF performance reports.',
    tags: ['50-Day Calendar', '36 Badges', 'Native PDF Export'],
  },
  {
    category: 'bilingual',
    badge: 'Native C++ / SDL3',
    pillClass: 'pill',
    title: 'English QWERTY & Hindi Mangal Inscript',
    desc: 'Built in C++17 + SDL3 + HarfBuzz for smooth Devanagari conjunct shaping, 10,000-word English & Hindi banks, and portrait/landscape phone + desktop ergonomics.',
    tags: ['HarfBuzz Devanagari', '10k Word Banks', 'Android/Win/Mac'],
  },
];

const state = {
  downloads: null,
  recommendedPlatform: detectClientPlatform(),
  feedbacks: [],
  announcements: [],
  activeFeatureFilter: 'all',
  activeInboxTab: 'all',
  selectedRating: 0,
  hoverRating: 0,
  selectedCategory: 'praise',
  expandedThreadKey: null,
  replyingKey: null,
  submittingFeedback: false,
};

function el(id) {
  return document.getElementById(id);
}

function showToast(title, message, isError = false) {
  const container = el('toastContainer');
  if (!container) return;
  const item = document.createElement('div');
  item.className = `toast${isError ? ' is-error' : ''}`;
  const strong = document.createElement('strong');
  strong.textContent = title;
  const span = document.createElement('span');
  span.textContent = message;
  item.append(strong, span);
  container.appendChild(item);
  setTimeout(() => {
    item.style.opacity = '0';
    item.style.transition = 'opacity 0.25s ease';
    setTimeout(() => item.remove(), 260);
  }, 4200);
}

function platformSvg(pid) {
  if (pid === 'android') {
    return `<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.6 9.48l1.84-3.18a.52.52 0 0 0-.19-.71.52.52 0 0 0-.71.19l-1.87 3.23A11.43 11.43 0 0 0 12 8c-1.7 0-3.3.37-4.67 1.01L5.46 5.78a.52.52 0 0 0-.71-.19.52.52 0 0 0-.19.71L6.4 9.48C3.78 10.97 2 13.68 2 16.8h20c0-3.12-1.78-5.83-4.4-7.32zM7.5 14a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm9 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"/></svg>`;
  }
  if (pid === 'windows') {
    return `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5.5L10.5 4.4v7.1H3V5.5zm8.6-1.2L21 3v8.5h-9.4V4.3zM3 12.5h7.5v7.1L3 18.5v-6zm8.6 0H21V21l-9.4-1.3v-7.2z"/></svg>`;
  }
  return `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.08-.52 2.72-1.3z"/></svg>`;
}

function renderDownloads() {
  const grid = el('platformGrid');
  if (!grid || !state.downloads) return;
  grid.innerHTML = '';

  const rec = state.recommendedPlatform;
  const heroPrimaryBtn = el('heroDownloadBtn');
  if (heroPrimaryBtn) {
    if (rec && state.downloads.platforms[rec]) {
      heroPrimaryBtn.href = state.downloads.platforms[rec].url;
      heroPrimaryBtn.setAttribute('download', state.downloads.platforms[rec].fileName);
      heroPrimaryBtn.textContent = `Download for ${PLATFORM_META[rec].name}`;
    } else if (rec) {
      heroPrimaryBtn.href = '#downloads';
      heroPrimaryBtn.textContent = `Get ${PLATFORM_META[rec].name} Build`;
    }
  }

  for (const pid of ['android', 'windows', 'macos']) {
    const meta = PLATFORM_META[pid];
    const build = state.downloads.platforms[pid];
    const isRec = rec === pid;

    const card = document.createElement('article');
    card.className = `card platform-card${isRec ? ' is-recommended' : ''}`;

    const head = document.createElement('div');
    head.className = 'platform-head';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'platform-title-wrap';
    titleWrap.innerHTML = `
      <div class="platform-icon ${pid}">${platformSvg(pid)}</div>
      <div>
        <h3>${meta.name}</h3>
        <span class="platform-sub">${meta.badge}</span>
      </div>
    `;

    const badge = document.createElement('span');
    if (isRec) {
      badge.className = 'pill';
      badge.textContent = 'Recommended';
    } else if (build) {
      badge.className = 'pill pill-cyan';
      badge.textContent = build.version || 'Ready';
    } else {
      badge.className = 'pill pill-muted';
      badge.textContent = 'Pending Upload';
    }

    head.append(titleWrap, badge);
    card.appendChild(head);

    const desc = document.createElement('p');
    desc.style.margin = '0';
    desc.style.color = 'var(--ink-2)';
    desc.style.fontSize = '0.91rem';
    desc.textContent = build
      ? (build.notes || `Official ${meta.name} package ready for installation.`)
      : `No ${meta.name} installer has been uploaded yet. Upload a ${meta.extensions.join(' / ')} build via Upload Studio.`;
    card.appendChild(desc);

    const metaBox = document.createElement('div');
    metaBox.className = 'build-meta';

    const cells = build
      ? [
          ['Version', build.version || 'v1.0.0'],
          ['File Size', formatBytes(build.sizeBytes)],
          ['Target OS', build.minOs || meta.defaultMinOs],
          ['Channel', build.downloads != null ? `${build.downloads} downloads` : (build.source || 'Direct CDN')],
        ]
      : [
          ['Formats', meta.extensions.join(', ')],
          ['Status', 'Ready to upload'],
          ['Target OS', meta.defaultMinOs],
          ['Publisher', APP_CONFIG.publisher],
        ];

    for (const [label, val] of cells) {
      const cell = document.createElement('div');
      const sp = document.createElement('span');
      sp.textContent = label;
      const st = document.createElement('strong');
      st.textContent = val;
      cell.append(sp, st);
      metaBox.appendChild(cell);
    }
    card.appendChild(metaBox);

    if (build && build.sha256) {
      const shaRow = document.createElement('div');
      shaRow.className = 'sha-row';
      const code = document.createElement('span');
      code.className = 'sha-code';
      code.textContent = `SHA-256: ${build.sha256}`;
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn-ghost btn-sm';
      copyBtn.textContent = 'Copy';
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(build.sha256);
          showToast('Checksum copied', `${meta.name} SHA-256 copied to clipboard.`);
        } catch {
          showToast('Copy failed', 'Select and copy the checksum manually.', true);
        }
      });
      shaRow.append(code, copyBtn);
      card.appendChild(shaRow);
    }

    const actions = document.createElement('div');
    actions.className = 'platform-actions';

    if (build && build.url) {
      const dl = document.createElement('a');
      dl.className = 'btn btn-primary';
      dl.href = build.url;
      dl.setAttribute('download', build.fileName || '');
      dl.rel = 'noopener';
      dl.textContent = `Download ${build.fileName || meta.name}`;
      actions.appendChild(dl);
    } else {
      const up = document.createElement('a');
      up.className = 'btn btn-secondary';
      up.href = `upload.html?platform=${pid}`;
      up.textContent = `Upload ${meta.name} Build`;
      actions.appendChild(up);
    }

    card.appendChild(actions);

    const details = document.createElement('details');
    details.className = 'install-details';
    const summary = document.createElement('summary');
    summary.textContent = `${meta.name} installation guide`;
    const ol = document.createElement('ol');
    for (const step of meta.installSteps) {
      const li = document.createElement('li');
      li.textContent = step;
      ol.appendChild(li);
    }
    details.append(summary, ol);
    card.appendChild(details);

    grid.appendChild(card);
  }

  const countBadge = el('releaseStatusText');
  if (countBadge) {
    const liveCount = ['android', 'windows', 'macos'].filter((p) => Boolean(state.downloads.platforms[p])).length;
    countBadge.textContent = liveCount > 0
      ? `${liveCount}/3 platform installers live · Latest ${state.downloads.manifest?.latestVersion || 'v1.0.0'}`
      : 'Waiting for first build upload · Use Upload Studio to publish Android, Windows & macOS installers';
  }
}

function renderFeatures() {
  const grid = el('featuresGrid');
  if (!grid) return;
  grid.innerHTML = '';

  const list = state.activeFeatureFilter === 'all'
    ? FEATURES
    : FEATURES.filter((f) => f.category === state.activeFeatureFilter);

  for (const item of list) {
    const card = document.createElement('article');
    card.className = 'card feature-card';

    const pill = document.createElement('span');
    pill.className = item.pillClass;
    pill.style.alignSelf = 'flex-start';
    pill.textContent = item.badge;

    const h3 = document.createElement('h3');
    h3.textContent = item.title;

    const p = document.createElement('p');
    p.textContent = item.desc;

    const tags = document.createElement('div');
    tags.className = 'feature-tags';
    for (const t of item.tags) {
      const span = document.createElement('span');
      span.className = 'mini-tag';
      span.textContent = t;
      tags.appendChild(span);
    }

    card.append(pill, h3, p, tags);
    grid.appendChild(card);
  }
}

function renderStarButtons() {
  const stars = document.querySelectorAll('#starPicker .star-btn');
  const activeVal = state.hoverRating || state.selectedRating;
  stars.forEach((btn) => {
    const val = Number(btn.dataset.value);
    btn.classList.toggle('lit', val <= activeVal);
    btn.setAttribute('aria-checked', String(val === state.selectedRating));
  });
  const cap = el('starCaption');
  if (cap) cap.textContent = ratingLabel(activeVal);
}

function renderRatingSummary() {
  const summary = computeRatingSummary(state.feedbacks);
  const avgText = summary.ratedCount > 0 ? summary.average.toFixed(1) : '—';
  if (el('ratingScoreBig')) el('ratingScoreBig').textContent = avgText;
  if (el('heroRatingPill')) {
    el('heroRatingPill').textContent = summary.ratedCount > 0
      ? `★ ${avgText} (${summary.ratedCount} rating${summary.ratedCount === 1 ? '' : 's'})`
      : '★ Rate Typing Maestro';
  }
  if (el('ratingCountLabel')) {
    el('ratingCountLabel').textContent = `${summary.ratedCount} rating${summary.ratedCount === 1 ? '' : 's'} · ${summary.totalFeedbacks} feedback note${summary.totalFeedbacks === 1 ? '' : 's'}`;
  }

  const staticStars = el('ratingStarsStatic');
  if (staticStars) {
    const filled = Math.round(summary.average);
    staticStars.textContent = summary.ratedCount > 0
      ? '★'.repeat(filled) + '☆'.repeat(5 - filled)
      : '☆☆☆☆☆';
  }

  const bars = el('ratingBars');
  if (!bars) return;
  bars.innerHTML = '';
  for (let s = 5; s >= 1; s -= 1) {
    const count = summary.dist[s] || 0;
    const pct = summary.ratedCount > 0 ? Math.round((count / summary.ratedCount) * 100) : 0;
    const row = document.createElement('div');
    row.className = 'rbar-row';
    row.innerHTML = `
      <span>${s} ★</span>
      <div class="rbar-track"><div class="rbar-fill" style="width:${pct}%"></div></div>
      <span style="text-align:right">${count}</span>
    `;
    bars.appendChild(row);
  }
}

function buildThreadElement(item) {
  const isAnnouncement = item.collection === 'messages';
  const keyId = `${item.collection}:${item.id}`;
  const isExpanded = state.expandedThreadKey === keyId;
  const isReplying = state.replyingKey === keyId;

  const card = document.createElement('article');
  card.className = `thread-card${isAnnouncement ? ' is-announcement' : ''}`;

  const top = document.createElement('div');
  top.className = 'thread-top';

  const authorBox = document.createElement('div');
  authorBox.className = 'thread-author';
  const authorName = isAnnouncement ? item.from : item.senderName;

  const avatar = document.createElement('div');
  avatar.className = 'avatar-dot';
  avatar.textContent = (authorName || 'T').charAt(0).toUpperCase();

  const metaWrap = document.createElement('div');
  const titleEl = document.createElement('strong');
  titleEl.style.display = 'block';
  titleEl.textContent = isAnnouncement ? item.title : authorName;

  const metaRow = document.createElement('div');
  metaRow.className = 'thread-meta';

  const typeBadge = document.createElement('span');
  typeBadge.className = isAnnouncement
    ? 'pill pill-cyan'
    : (item.category === 'bug' ? 'pill pill-muted' : item.category === 'praise' ? 'pill' : 'pill pill-violet');
  typeBadge.style.padding = '2px 8px';
  typeBadge.style.fontSize = '0.72rem';
  typeBadge.textContent = isAnnouncement ? 'Announcement' : item.categoryLabel;
  metaRow.appendChild(typeBadge);

  if (!isAnnouncement && item.rating > 0) {
    const stars = document.createElement('span');
    stars.style.color = 'var(--gold)';
    stars.style.fontWeight = '700';
    stars.textContent = `${'★'.repeat(item.rating)}${'☆'.repeat(5 - item.rating)} (${item.rating}/5)`;
    metaRow.appendChild(stars);
  }

  const timeSpan = document.createElement('span');
  timeSpan.textContent = item.timestamp ? formatRelativeTime(item.timestamp) : (item.time || 'Recent');
  metaRow.appendChild(timeSpan);

  if (!isAnnouncement && item.source) {
    const srcSpan = document.createElement('span');
    srcSpan.textContent = `via ${item.source === 'website' ? 'Website' : 'App'}`;
    metaRow.appendChild(srcSpan);
  }

  metaWrap.append(titleEl, metaRow);
  authorBox.append(avatar, metaWrap);

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'btn btn-ghost btn-sm';
  const replyCount = item.replies?.length || 0;
  toggleBtn.textContent = isExpanded
    ? 'Hide'
    : (replyCount > 0 ? `Replies (${replyCount})` : 'Reply');
  toggleBtn.addEventListener('click', () => {
    state.expandedThreadKey = isExpanded ? null : keyId;
    if (state.expandedThreadKey === keyId && replyCount === 0) {
      state.replyingKey = keyId;
    } else if (state.expandedThreadKey !== keyId) {
      state.replyingKey = null;
    }
    renderInbox();
  });

  top.append(authorBox, toggleBtn);
  card.appendChild(top);

  const body = document.createElement('p');
  body.className = 'thread-body';
  body.textContent = isAnnouncement ? item.body : item.text;
  card.appendChild(body);

  if (isExpanded || replyCount > 0) {
    if (replyCount > 0) {
      const rlist = document.createElement('div');
      rlist.className = 'replies-list';
      const visibleReplies = isExpanded ? item.replies : item.replies.slice(-2);
      for (const rp of visibleReplies) {
        const rItem = document.createElement('div');
        rItem.className = 'reply-item';
        const rHead = document.createElement('div');
        rHead.className = 'reply-head';
        const rAuth = document.createElement('strong');
        rAuth.textContent = rp.author;
        const rTime = document.createElement('span');
        rTime.textContent = rp.timestamp ? formatRelativeTime(rp.timestamp) : (rp.time || '');
        rHead.append(rAuth, rTime);
        const rTxt = document.createElement('div');
        rTxt.textContent = rp.text;
        rItem.append(rHead, rTxt);
        rlist.appendChild(rItem);
      }
      card.appendChild(rlist);
    }
  }

  if (isExpanded) {
    if (isReplying) {
      const form = document.createElement('form');
      form.className = 'reply-form';

      const row = document.createElement('div');
      row.className = 'reply-form-row';

      const nameIn = document.createElement('input');
      nameIn.className = 'input';
      nameIn.placeholder = 'Your name (e.g. Alex)';
      nameIn.maxLength = 60;
      nameIn.style.maxWidth = '190px';
      nameIn.value = localStorage.getItem('tm_display_name') || '';

      const msgIn = document.createElement('input');
      msgIn.className = 'input';
      msgIn.placeholder = 'Write a reply (syncs with Typing Maestro app inbox)...';
      msgIn.maxLength = 2000;
      msgIn.required = true;

      row.append(nameIn, msgIn);

      const btnRow = document.createElement('div');
      btnRow.style.display = 'flex';
      btnRow.style.gap = '8px';
      btnRow.style.justifyContent = 'flex-end';

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-ghost btn-sm';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.addEventListener('click', () => {
        state.replyingKey = null;
        renderInbox();
      });

      const sendBtn = document.createElement('button');
      sendBtn.type = 'submit';
      sendBtn.className = 'btn btn-primary btn-sm';
      sendBtn.textContent = 'Post Reply';

      btnRow.append(cancelBtn, sendBtn);
      form.append(row, btnRow);

      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const author = nameIn.value.trim() || 'Web Visitor';
        const text = msgIn.value.trim();
        if (!text) return;
        sendBtn.disabled = true;
        sendBtn.textContent = 'Posting...';
        try {
          if (nameIn.value.trim()) localStorage.setItem('tm_display_name', nameIn.value.trim());
          const saved = await submitReply(item.collection, item.id, { author, text });
          item.replies = [...(item.replies || []), saved];
          state.replyingKey = null;
          renderInbox();
          showToast('Reply posted', 'Your reply is now live in both Web & App Message Box.');
        } catch (err) {
          showToast('Could not post reply', err.message || 'Check your connection.', true);
          sendBtn.disabled = false;
          sendBtn.textContent = 'Post Reply';
        }
      });

      card.appendChild(form);
    } else {
      const openReplyBtn = document.createElement('button');
      openReplyBtn.type = 'button';
      openReplyBtn.className = 'btn btn-secondary btn-sm';
      openReplyBtn.style.marginTop = '10px';
      openReplyBtn.textContent = 'Write a Reply';
      openReplyBtn.addEventListener('click', () => {
        state.replyingKey = keyId;
        renderInbox();
      });
      card.appendChild(openReplyBtn);
    }
  }

  return card;
}

function renderInbox() {
  const list = el('inboxThreadList');
  if (!list) return;
  list.innerHTML = '';

  let items = [];
  if (state.activeInboxTab === 'announcements') {
    items = [...state.announcements];
  } else if (state.activeInboxTab === 'feedback') {
    items = [...state.feedbacks];
  } else {
    items = [...state.feedbacks, ...state.announcements].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }

  if (items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'thread-card';
    empty.innerHTML = `
      <strong>No messages yet</strong>
      <p class="thread-body" style="margin-bottom:0">
        Be the first to rate Typing Maestro or leave feedback on the left — your message immediately syncs with the in-app Profile Message Box.
      </p>
    `;
    list.appendChild(empty);
    return;
  }

  for (const item of items) {
    list.appendChild(buildThreadElement(item));
  }
}

async function syncCommunity(silent = false) {
  const statusEl = el('inboxSyncStatus');
  if (statusEl) statusEl.textContent = 'Syncing with Firebase...';
  try {
    const [fbs, msgs] = await Promise.all([
      fetchFeedbackThreads(),
      fetchAnnouncementMessages(),
    ]);
    state.feedbacks = fbs;
    state.announcements = msgs;
    renderRatingSummary();
    renderInbox();
    if (statusEl) statusEl.textContent = 'Live Synced · App & Web';
    if (!silent) showToast('Message Box synced', 'Loaded latest ratings, feedback & announcements.');
  } catch (err) {
    if (statusEl) statusEl.textContent = 'Offline / Retry';
    if (!silent) showToast('Sync issue', err.message || 'Could not reach Firebase RTDB.', true);
  }
}

function bindFeedbackForm() {
  const form = el('feedbackForm');
  if (!form) return;

  const savedName = localStorage.getItem('tm_display_name');
  if (savedName && el('fbName') && !el('fbName').value) {
    el('fbName').value = savedName;
  }

  document.querySelectorAll('.cat-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.selectedCategory = chip.dataset.category;
      document.querySelectorAll('.cat-chip').forEach((c) => {
        c.classList.toggle('active', c === chip);
      });
    });
  });

  document.querySelectorAll('#starPicker .star-btn').forEach((star) => {
    const val = Number(star.dataset.value);
    star.addEventListener('mouseenter', () => {
      state.hoverRating = val;
      renderStarButtons();
    });
    star.addEventListener('mouseleave', () => {
      state.hoverRating = 0;
      renderStarButtons();
    });
    star.addEventListener('click', () => {
      state.selectedRating = state.selectedRating === val ? 0 : val;
      renderStarButtons();
    });
  });

  const textEl = el('fbText');
  const countEl = el('fbCharCount');
  if (textEl && countEl) {
    textEl.addEventListener('input', () => {
      countEl.textContent = `${textEl.value.length} / 4000`;
    });
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (state.submittingFeedback) return;

    const name = (el('fbName')?.value || '').trim();
    const text = (el('fbText')?.value || '').trim();
    const phone = (el('fbPhone')?.value || '').trim();

    if (text.length < 10) {
      showToast('More detail needed', 'Please write at least 10 characters in your message.', true);
      el('fbText')?.focus();
      return;
    }

    const submitBtn = el('fbSubmitBtn');
    state.submittingFeedback = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }

    try {
      if (name) localStorage.setItem('tm_display_name', name);
      const created = await submitFeedback({
        senderName: name || 'Web Visitor',
        category: state.selectedCategory,
        rating: state.selectedRating,
        text,
        phone,
      });
      state.feedbacks = [created, ...state.feedbacks];
      state.expandedThreadKey = `feedback:${created.id}`;
      renderRatingSummary();
      renderInbox();
      if (el('fbText')) el('fbText').value = '';
      if (el('fbPhone')) el('fbPhone').value = '';
      if (countEl) countEl.textContent = '0 / 4000';
      state.selectedRating = 0;
      renderStarButtons();
      showToast('Thank you!', 'Your rating & message are live in the Message Box and app inbox.');
    } catch (err) {
      showToast('Submission failed', err.message || 'Please try again.', true);
    } finally {
      state.submittingFeedback = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Rating & Message';
      }
    }
  });
}

function bindModalsAndGalleries() {
  const lightbox = el('lightboxModal');
  const lightboxImg = el('lightboxImg');
  const lightboxTitle = el('lightboxTitle');
  const lightboxClose = el('lightboxClose');

  document.querySelectorAll('.shot-card').forEach((card) => {
    card.addEventListener('click', () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = card.dataset.src;
      lightboxImg.alt = card.dataset.title || 'Typing Maestro Screenshot';
      if (lightboxTitle) lightboxTitle.textContent = card.dataset.title || 'App Preview';
      lightbox.classList.add('open');
    });
  });

  if (lightboxClose && lightbox) {
    lightboxClose.addEventListener('click', () => lightbox.classList.remove('open'));
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.classList.remove('open');
    });
  }

  const histModal = el('historyModal');
  const histBtn = el('openHistoryBtn');
  const histClose = el('historyClose');
  const histBody = el('historyBody');

  if (histBtn && histModal && histBody) {
    histBtn.addEventListener('click', () => {
      histBody.innerHTML = '';
      const history = state.downloads?.history || [];
      if (history.length === 0) {
        const p = document.createElement('p');
        p.style.color = 'var(--ink-2)';
        p.append('No published releases in history yet. Upload Android, Windows, or macOS builds in ');
        const link = document.createElement('a');
        link.href = 'upload.html';
        link.textContent = 'Upload Studio';
        p.append(link, '.');
        histBody.appendChild(p);
      } else {
        for (const rel of history) {
          const block = document.createElement('div');
          block.className = 'thread-card';
          block.style.marginBottom = '12px';

          const head = document.createElement('div');
          head.style.cssText = 'display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:8px;';
          const title = document.createElement('strong');
          title.textContent = rel.title || rel.version || 'Release';
          const verPill = document.createElement('span');
          verPill.className = 'pill pill-cyan';
          verPill.textContent = rel.version || '';
          head.append(title, verPill);

          const notes = document.createElement('p');
          notes.style.cssText = 'color:var(--ink-2);margin:0 0 12px;';
          notes.textContent = rel.notes || 'Release assets ready for download.';

          const btnRow = document.createElement('div');
          btnRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;';
          for (const b of rel.builds || []) {
            const a = document.createElement('a');
            a.className = 'btn btn-secondary btn-sm';
            a.href = b.url;
            a.setAttribute('download', b.fileName || '');
            a.textContent = `${String(b.platform || '').toUpperCase()} · ${b.fileName || 'Installer'} (${formatBytes(b.sizeBytes)})`;
            btnRow.appendChild(a);
          }

          block.append(head, notes, btnRow);
          histBody.appendChild(block);
        }
      }
      histModal.classList.add('open');
    });
  }

  if (histClose && histModal) {
    histClose.addEventListener('click', () => histModal.classList.remove('open'));
    histModal.addEventListener('click', (e) => {
      if (e.target === histModal) histModal.classList.remove('open');
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      lightbox?.classList.remove('open');
      histModal?.classList.remove('open');
    }
  });
}

function bindNavigation() {
  const toggle = el('navToggle');
  const links = el('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
    links.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => links.classList.remove('open'));
    });
  }

  document.querySelectorAll('#featureTabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeFeatureFilter = btn.dataset.filter;
      document.querySelectorAll('#featureTabs .tab-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderFeatures();
    });
  });

  document.querySelectorAll('#inboxTabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeInboxTab = btn.dataset.inbox;
      document.querySelectorAll('#inboxTabs .tab-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderInbox();
    });
  });

  const refreshBtn = el('refreshInboxBtn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => syncCommunity(false));
  }
}

async function init() {
  bindNavigation();
  renderFeatures();
  renderStarButtons();
  bindFeedbackForm();
  bindModalsAndGalleries();

  const [dl] = await Promise.all([
    resolvePlatformDownloads(),
    syncCommunity(true),
  ]);
  state.downloads = dl;
  renderDownloads();

  subscribeToLiveUpdates(
    () => {
      const list = el('inboxThreadList');
      if (list && list.contains(document.activeElement)) return;
      syncCommunity(true);
    },
    (mode) => {
      const statusEl = el('inboxSyncStatus');
      if (!statusEl) return;
      statusEl.textContent = mode === 'live'
        ? '● Live Synced · App & Web'
        : 'Auto-refreshing · App & Web';
    }
  );
}

init();
