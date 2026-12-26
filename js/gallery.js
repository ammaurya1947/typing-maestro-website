// Complete Serial App Screenshot Viewer & Category Browser for Typing Maestro.
// Displays every screen from Home Dashboard to Review & History with top category filter,
// Left/Right arrows, keyboard & touch swipe support, optional auto-slide, and bottom serial thumbnail strip.

const GALLERY_CATEGORIES = [
  { id: 'all', label: 'All Screens' },
  { id: 'home', label: 'Home & Profile' },
  { id: 'sprint', label: 'Instant Sprint' },
  { id: 'test', label: 'Typing Test' },
  { id: 'learn', label: 'Learn Typing' },
  { id: 'exam', label: 'Exam Practice' },
  { id: 'custom', label: 'Custom & Notebook' },
  { id: 'online', label: 'Online Test' },
  { id: 'games', label: 'Games & Race' },
  { id: 'review', label: 'Review & History' },
];

const ALL_SCREENSHOTS = [
  // 1. Home & Profile
  {
    id: 'home_en',
    category: 'home',
    categoryLabel: 'Home & Profile',
    shortLabel: 'Home (English)',
    src: 'assets/screenshots/home_en.png',
    title: 'Home Dashboard — English Telemetry & Keymap',
    caption: 'Unified C++/SDL3 home screen with 6 training modes, WPM & Accuracy curve, live Keymap Deck heatmap, streak, hours, and recent tests.',
  },
  {
    id: 'home_hi',
    category: 'home',
    categoryLabel: 'Home & Profile',
    shortLabel: 'Home (Hindi)',
    src: 'assets/screenshots/home_hi.png',
    title: 'Home Dashboard — Hindi (Mangal Inscript)',
    caption: 'Dedicated Devanagari Hindi telemetry mode with HarfBuzz shaping and live Hindi keymap accuracy diagnostics.',
  },
  {
    id: 'profile_main',
    category: 'home',
    categoryLabel: 'Home & Profile',
    shortLabel: 'Profile',
    src: 'assets/screenshots/profile_main.png',
    title: 'User Profile, XP Level & Activity',
    caption: 'Displays your avatar, display name, XP progress bar, Best WPM, Accuracy, Day Streak, weekly minutes chart, and quick navigation rows.',
  },
  {
    id: 'profile_messages',
    category: 'home',
    categoryLabel: 'Home & Profile',
    shortLabel: 'Messages',
    src: 'assets/screenshots/profile_messages.png',
    title: 'In-App Messages & Live Reply Inbox',
    caption: 'Two-way announcements and feedback inbox synced in real time with the official website Message Box via Firebase RTDB.',
  },
  {
    id: 'profile_feedback',
    category: 'home',
    categoryLabel: 'Home & Profile',
    shortLabel: 'Feedback',
    src: 'assets/screenshots/profile_feedback.png',
    title: 'Feedback & 5-Star Rating Panel',
    caption: 'Choose Bug / Suggestion / Praise, pick a 1–5 star rating, select country code, and submit feedback directly to Firebase & the website.',
  },
  {
    id: 'profile_badges',
    category: 'home',
    categoryLabel: 'Home & Profile',
    shortLabel: '36 Badges',
    src: 'assets/screenshots/profile_badges.png',
    title: 'All 36 Unlockable Achievement Badges',
    caption: 'Filter All / Continue / Done badges across tests completed, WPM speed, precision accuracy, daily streaks, practice minutes, and XP levels.',
  },
  {
    id: 'profile_privacy',
    category: 'home',
    categoryLabel: 'Home & Profile',
    shortLabel: 'Privacy Policy',
    src: 'assets/screenshots/profile_privacy.png',
    title: 'In-App Official Privacy Policy',
    caption: 'Full 8-section scrollable privacy policy documenting local SDL storage, anonymous Firebase Auth, permissions, and zero-ads policy.',
  },

  // 2. Instant Sprint
  {
    id: 'instant_sprint',
    category: 'sprint',
    categoryLabel: 'Instant Sprint',
    shortLabel: 'Instant Sprint',
    src: 'assets/screenshots/instant_sprint.png',
    title: 'Instant Sprint — Rapid Speed Engine',
    caption: 'Zero-setup speed burst mode for jumping straight into fast typing rhythm and velocity benchmarks.',
  },

  // 3. Typing Test
  {
    id: 'typing_test_setup',
    category: 'test',
    categoryLabel: 'Typing Test',
    shortLabel: 'Test Setup (EN)',
    src: 'assets/screenshots/typing_test_setup.png',
    title: 'Typing Test Configuration — English',
    caption: 'Select duration, difficulty level, highlighting rules, and backspace preferences before starting a timed English typing benchmark.',
  },
  {
    id: 'typing_test_hi',
    category: 'test',
    categoryLabel: 'Typing Test',
    shortLabel: 'Test Setup (HI)',
    src: 'assets/screenshots/typing_test_hi.png',
    title: 'Typing Test Configuration — Hindi',
    caption: 'Configure timed Hindi Mangal Inscript typing tests with standard and advanced Devanagari paragraph banks.',
  },
  {
    id: 'typing_test_para',
    category: 'test',
    categoryLabel: 'Typing Test',
    shortLabel: 'Paragraph Picker',
    src: 'assets/screenshots/typing_test_para.png',
    title: 'Paragraph & Passage Selector',
    caption: 'Browse organized Easy, Standard, and Advanced typing passages with attempt history tracking before launching.',
  },
  {
    id: 'typing_test_session',
    category: 'test',
    categoryLabel: 'Typing Test',
    shortLabel: 'Live Test Run',
    src: 'assets/screenshots/typing_test_session.png',
    title: 'Standard Typing Test Active Session',
    caption: 'Clean distraction-free live typing engine with per-character coloring, running timer, WPM, and accuracy telemetry.',
  },

  // 4. Learn Typing
  {
    id: 'learn_typing',
    category: 'learn',
    categoryLabel: 'Learn Typing',
    shortLabel: 'Learn Typing',
    src: 'assets/screenshots/learn_typing.png',
    title: 'Learn Typing — Row-Wise Muscle Memory',
    caption: 'Guided structured drills for Home, Top, Bottom, and Number rows in English & Hindi using curated word databases.',
  },

  // 5. Exam Practice
  {
    id: 'exam_config',
    category: 'exam',
    categoryLabel: 'Exam Practice',
    shortLabel: 'Exam Presets',
    src: 'assets/screenshots/exam_config.png',
    title: 'Practice for Exam — 30+ Government Presets',
    caption: 'Strict exam simulation rules for SSC CGL DEST, SSC CHSL, RRB NTPC, AIIMS CRE/DEO, CBSE, DSSSB, UPSSSC, UKPSC, MP CPCT, MPSC, RSSB, Bihar BSSC & HCM.',
  },
  {
    id: 'exam_ar',
    category: 'exam',
    categoryLabel: 'Exam Practice',
    shortLabel: 'Daily AR Bank',
    src: 'assets/screenshots/exam_ar.png',
    title: 'Daily AR Typing Passage Sync',
    caption: 'Fresh daily English and Hindi Mangal Inscript exam passages fetched cleanly from Firebase RTDB for authentic daily practice.',
  },
  {
    id: 'exam_typing_en',
    category: 'exam',
    categoryLabel: 'Exam Practice',
    shortLabel: 'Exam Engine (EN)',
    src: 'assets/screenshots/exam_typing_en.png',
    title: 'Strict Exam Typing Engine — English',
    caption: 'Authentic exam interface matching official keystroke targets, backspace restrictions, and mistake penalty formulas.',
  },
  {
    id: 'exam_typing_hi',
    category: 'exam',
    categoryLabel: 'Exam Practice',
    shortLabel: 'Exam Engine (HI)',
    src: 'assets/screenshots/exam_typing_hi.png',
    title: 'Strict Exam Typing Engine — Hindi',
    caption: 'Native Devanagari HarfBuzz rendering built for strict Hindi government typing skill tests.',
  },

  // 6. Custom & Notebook
  {
    id: 'custom_config',
    category: 'custom',
    categoryLabel: 'Custom & Notebook',
    shortLabel: 'Custom Setup',
    src: 'assets/screenshots/custom_config.png',
    title: 'Custom Typing Test Setup',
    caption: 'Import or paste your own study notes, legal passages, or official notices to practice with full WPM and error analysis.',
  },
  {
    id: 'notebook_config',
    category: 'custom',
    categoryLabel: 'Custom & Notebook',
    shortLabel: 'Notebook Setup',
    src: 'assets/screenshots/notebook_config.png',
    title: 'Notebook Mode Configuration',
    caption: 'Configure word-target or duration-based freeform typing sessions tailored for physical paper-to-screen transcription.',
  },
  {
    id: 'notebook_session',
    category: 'custom',
    categoryLabel: 'Custom & Notebook',
    shortLabel: 'Notebook Run',
    src: 'assets/screenshots/notebook_session.png',
    title: 'Active Notebook Typing Session',
    caption: 'Copy from printed books or exam papers with clean live timer, keystroke counters, and final accuracy evaluation.',
  },

  // 7. Online Test
  {
    id: 'online_hub',
    category: 'online',
    categoryLabel: 'Online Test',
    shortLabel: 'Online Hub',
    src: 'assets/screenshots/online_hub.png',
    title: 'Online Test Hub — Anywhere & Lab Modes',
    caption: 'Discover public rooms, join live exams, or manage synchronized Computer Lab sessions using your Profile display name.',
  },
  {
    id: 'online_create',
    category: 'online',
    categoryLabel: 'Online Test',
    shortLabel: 'Create Room',
    src: 'assets/screenshots/online_create.png',
    title: 'Create Online Test Room',
    caption: 'Configure language, duration, custom or daily passage, session mode, and target cutoffs for live multiplayer typing tests.',
  },
  {
    id: 'online_room',
    category: 'online',
    categoryLabel: 'Online Test',
    shortLabel: 'Room Lobby',
    src: 'assets/screenshots/online_room.png',
    title: 'Live Online Test Room Lobby',
    caption: 'Host controls, candidate ready states, synchronized server clock countdown, and kick/cancel moderation tools.',
  },
  {
    id: 'online_split',
    category: 'online',
    categoryLabel: 'Online Test',
    shortLabel: 'Split View',
    src: 'assets/screenshots/online_split.png',
    title: 'Online Split-View Typing HUD',
    caption: 'Track your typing passage alongside real-time progress, WPM, accuracy, and live room participant status.',
  },
  {
    id: 'online_spectate',
    category: 'online',
    categoryLabel: 'Online Test',
    shortLabel: 'Spectate View',
    src: 'assets/screenshots/online_spectate.png',
    title: 'Live Spectator & Candidate Leaderboard',
    caption: 'Hosts and observers monitor live WPM, accuracy, completion % and immutable write-once finalized scores.',
  },
  {
    id: 'live_test_intro_2sessions',
    category: 'online',
    categoryLabel: 'Online Test',
    shortLabel: '2-Session Intro',
    src: 'assets/screenshots/live_test_intro_2sessions.png',
    title: 'Multi-Session Live Exam Overview',
    caption: 'Sequential bilingual or multi-round live exams with automatic scheduled breaks between sessions.',
  },
  {
    id: 'live_test_intro_2sessions_rules',
    category: 'online',
    categoryLabel: 'Online Test',
    shortLabel: 'Exam Rules',
    src: 'assets/screenshots/live_test_intro_2sessions_rules.png',
    title: 'Exam Scoring Rules Briefing Modal',
    caption: 'Clear summary of target WPM, KDPH, duration, and error caps shown to every candidate before starting.',
  },

  // 8. Games & Race
  {
    id: 'game_arcade',
    category: 'games',
    categoryLabel: 'Games & Race',
    shortLabel: 'Typing Arcade',
    src: 'assets/screenshots/game_arcade.png',
    title: 'Typing Arcade — 3 Built-In Reflex Games',
    caption: 'Play Typing Space (shoot down alien ships), Bubble Typer (pop letter bubbles with power-ups), and Type or Die (save the crowd from meteors).',
  },
  {
    id: 'typing_race',
    category: 'games',
    categoryLabel: 'Games & Race',
    shortLabel: 'Race Arena',
    src: 'assets/screenshots/typing_race.png',
    title: 'Typing Race Arena',
    caption: 'Competitive typing races where speed and precision push your racer to the finish line.',
  },

  // 9. Review & History
  {
    id: 'review_en',
    category: 'review',
    categoryLabel: 'Review & History',
    shortLabel: 'Review (EN)',
    src: 'assets/screenshots/review_en.png',
    title: 'Detailed Session Review & Heatmap — English',
    caption: 'Word-by-word error breakdown, per-key heatmap inspection, wrong-word list, retry button, and native PDF performance report export.',
  },
  {
    id: 'review_hi',
    category: 'review',
    categoryLabel: 'Review & History',
    shortLabel: 'Review (HI)',
    src: 'assets/screenshots/review_hi.png',
    title: 'Detailed Session Review — Hindi (Devanagari)',
    caption: 'Full post-session Devanagari error analysis, speed diagnostics, and keymap feedback tailored for Hindi typists.',
  },
  {
    id: 'test_history',
    category: 'review',
    categoryLabel: 'Review & History',
    shortLabel: 'Test History',
    src: 'assets/screenshots/test_history.png',
    title: 'Test History & Past Attempts Archive',
    caption: 'Browse every completed typing test, exam run, and custom session with WPM, accuracy, duration, date, and instant Review access.',
  },
];

function el(id) {
  return document.getElementById(id);
}

function resolveSrc(item) {
  if (typeof window !== 'undefined' && window.TM_ASSETS && window.TM_ASSETS[item.id]) {
    return window.TM_ASSETS[item.id];
  }
  return item.src;
}

function initGallery() {
  const tabsHost = el('galleryTabs');
  const mainImg = el('galleryMainImg');
  const thumbsHost = el('galleryThumbs');
  if (!tabsHost || !mainImg || !thumbsHost) return;

  const state = {
    category: 'all',
    index: 0,
    autoTimer: null,
    touchStartX: 0,
  };

  const getFiltered = () => (
    state.category === 'all'
      ? ALL_SCREENSHOTS
      : ALL_SCREENSHOTS.filter((s) => s.category === state.category)
  );

  const stopAuto = () => {
    if (state.autoTimer) {
      clearInterval(state.autoTimer);
      state.autoTimer = null;
    }
    const autoBtn = el('galleryAutoBtn');
    if (autoBtn) autoBtn.textContent = '▶ Auto Slide';
  };

  const toggleAuto = () => {
    if (state.autoTimer) {
      stopAuto();
      return;
    }
    const autoBtn = el('galleryAutoBtn');
    if (autoBtn) autoBtn.textContent = '⏸ Pause Slide';
    state.autoTimer = setInterval(() => {
      const list = getFiltered();
      if (list.length <= 1) return;
      state.index = (state.index + 1) % list.length;
      renderStage();
    }, 3400);
  };

  const renderTabs = () => {
    tabsHost.innerHTML = '';
    for (const cat of GALLERY_CATEGORIES) {
      const count = cat.id === 'all'
        ? ALL_SCREENSHOTS.length
        : ALL_SCREENSHOTS.filter((s) => s.category === cat.id).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `tab-btn${state.category === cat.id ? ' active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(state.category === cat.id));
      btn.textContent = `${cat.label} (${count})`;
      btn.addEventListener('click', () => {
        if (state.category === cat.id) return;
        state.category = cat.id;
        state.index = 0;
        renderTabs();
        renderThumbs();
        renderStage();
      });
      tabsHost.appendChild(btn);
    }
  };

  const renderThumbs = () => {
    thumbsHost.innerHTML = '';
    const list = getFiltered();
    list.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `gv-thumb${idx === state.index ? ' active' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === state.index));

      const img = document.createElement('img');
      img.src = resolveSrc(item);
      img.alt = item.shortLabel;
      img.loading = 'lazy';

      const num = document.createElement('span');
      num.className = 'gv-thumb-num';
      num.textContent = String(idx + 1);

      const lbl = document.createElement('span');
      lbl.className = 'gv-thumb-label';
      lbl.textContent = item.shortLabel;

      btn.append(img, num, lbl);
      btn.addEventListener('click', () => {
        stopAuto();
        state.index = idx;
        renderStage();
      });
      thumbsHost.appendChild(btn);
    });
  };

  const renderStage = () => {
    const list = getFiltered();
    if (!list.length) return;
    state.index = ((state.index % list.length) + list.length) % list.length;
    const item = list[state.index];
    const src = resolveSrc(item);

    mainImg.classList.add('is-switching');
    setTimeout(() => {
      mainImg.src = src;
      mainImg.alt = item.title;
      mainImg.classList.remove('is-switching');
    }, 90);

    if (el('galleryCounter')) el('galleryCounter').textContent = `${state.index + 1} / ${list.length}`;
    if (el('galleryCategoryPill')) el('galleryCategoryPill').textContent = item.categoryLabel;
    if (el('gallerySerialPill')) el('gallerySerialPill').textContent = `Screen #${state.index + 1}`;
    if (el('galleryTitle')) el('galleryTitle').textContent = item.title;
    if (el('galleryCaption')) el('galleryCaption').textContent = item.caption;

    const thumbNodes = thumbsHost.querySelectorAll('.gv-thumb');
    thumbNodes.forEach((node, i) => {
      const act = i === state.index;
      node.classList.toggle('active', act);
      node.setAttribute('aria-selected', String(act));
      if (act) {
        node.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });

    const single = list.length <= 1;
    if (el('galleryPrevBtn')) el('galleryPrevBtn').disabled = single;
    if (el('galleryNextBtn')) el('galleryNextBtn').disabled = single;
  };

  const step = (delta) => {
    const list = getFiltered();
    if (list.length <= 1) return;
    stopAuto();
    state.index = (state.index + delta + list.length) % list.length;
    renderStage();
  };

  const openLightbox = () => {
    const list = getFiltered();
    const item = list[state.index];
    if (!item) return;
    stopAuto();
    const lb = el('lightboxModal');
    const lbImg = el('lightboxImg');
    const lbTitle = el('lightboxTitle');
    if (lb && lbImg) {
      lbImg.src = resolveSrc(item);
      lbImg.alt = item.title;
      if (lbTitle) lbTitle.textContent = `${item.categoryLabel} · ${item.title}`;
      lb.classList.add('open');
    }
  };

  el('galleryPrevBtn')?.addEventListener('click', () => step(-1));
  el('galleryNextBtn')?.addEventListener('click', () => step(1));
  el('galleryAutoBtn')?.addEventListener('click', toggleAuto);
  el('galleryZoomBtn')?.addEventListener('click', openLightbox);
  mainImg.addEventListener('click', openLightbox);

  el('thumbPrevBtn')?.addEventListener('click', () => {
    thumbsHost.scrollBy({ left: -360, behavior: 'smooth' });
  });
  el('thumbNextBtn')?.addEventListener('click', () => {
    thumbsHost.scrollBy({ left: 360, behavior: 'smooth' });
  });

  // Swipe left / right on mobile stage
  const stage = mainImg.parentElement;
  if (stage) {
    stage.addEventListener('touchstart', (e) => {
      state.touchStartX = e.changedTouches[0]?.screenX || 0;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      const dx = (e.changedTouches[0]?.screenX || 0) - state.touchStartX;
      if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  // Keyboard Left / Right arrows when not typing inside an input/textarea
  document.addEventListener('keydown', (e) => {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
  });

  renderTabs();
  renderThumbs();
  renderStage();
}

initGallery();
