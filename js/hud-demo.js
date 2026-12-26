// Interactive Typing Maestro HUD Demo — pure client-side simulation matching the native C++/SDL3 app.
// Never sends demo submissions to production Firebase; all buttons & games run locally in the browser.

const ROOT_ID = 'interactiveHudRoot';

const MODES = [
  { id: 'sprint', title: 'Instant Sprint', sub: 'Jump straight into fast typing', accent: '#38d6f5', bgTop: '#0d4e66', bgBot: '#072230', icon: '⚡' },
  { id: 'test', title: 'Typing Test', sub: 'Standard speed benchmark', accent: '#34d399', bgTop: '#065f46', bgBot: '#04271e', icon: '⏱' },
  { id: 'learn', title: 'Learn Typing', sub: 'Row-wise muscle memory', accent: '#fbbf24', bgTop: '#92400e', bgBot: '#381905', icon: '⌨' },
  { id: 'exam', title: 'Practice for Exam', sub: 'Strict exam simulation', accent: '#fb7185', bgTop: '#881337', bgBot: '#330815', icon: '📋' },
  { id: 'custom', title: 'Custom Typing Test', sub: 'Practice your own text', accent: '#818cf8', bgTop: '#312e81', bgBot: '#131138', icon: '✎' },
  { id: 'arcade', title: 'Typing Game', sub: 'Reflex & burst arcade', accent: '#c084fc', bgTop: '#581c87', bgBot: '#210a36', icon: '🎮' },
];

const EXAM_PRESETS = [
  { id: 'ssc_cgl', org: 'SSC', name: 'CGL (DEST)', wpm: '27 WPM eq.', gross: '2000 strokes / 15m', rule: 'Half mistake = 0.5 · Error cap 20% UR / 25% OBC / 30% SC-ST', sample: 'Digital infrastructure and disciplined public administration improve citizen services across every district with transparent records and timely delivery.' },
  { id: 'ssc_chsl', org: 'SSC', name: 'CHSL (LDC/JSA)', wpm: '35 EN / 30 HI', gross: '1750 EN / 1500 HI strokes', rule: 'Full mistake = 1, half = 0.5 · Error cap 7% UR / 10% others', sample: 'Consistent accuracy and balanced hand posture allow candidates to complete clerical typing assessments calmly within the allotted ten minute duration.' },
  { id: 'rrb_ntpc', org: 'RRB', name: 'NTPC', wpm: '30 EN / 25 HI', gross: '300 EN / 250 HI words', rule: '5% of typed words ignored, then -10 words per extra mistake', sample: 'Railway operations coordinate scheduling safety signals passenger comfort and freight logistics across thousands of stations every single day.' },
  { id: 'cpct', org: 'MP', name: 'CPCT', wpm: '30 EN / 20 HI', gross: 'NWPM slab score / 100', rule: 'Only correct words (NWPM) count · Scaled score 50 to 100', sample: 'Modern office workflows rely on clear formatting clean keyboard speed and steady focus when preparing official reports and correspondence.' },
  { id: 'upsssc', org: 'UP', name: 'UPSSSC Junior Asst', wpm: '30 EN / 25 HI', gross: '5 min strict test', rule: 'First 5 errors free, then -5 words per mistake (half = 0.5)', sample: 'Effective local governance depends on accurate data entry punctual documentation and cooperative teamwork across municipal offices.' },
  { id: 'aiims', org: 'AIIMS', name: 'CRE / DEO Gr A', wpm: '35 WPM / 8000 KDPH', gross: '2625 / 2000 min strokes', rule: '-50 keystrokes per mistake (half mistake = 0.5)', sample: 'Hospital records require careful verification precision typing and respectful attention to patient confidentiality during daily administrative tasks.' },
];

const PASSAGES = {
  en: {
    standard: [
      'Speed grows naturally when your fingers return smoothly to the home row after every word. Keep your shoulders relaxed, read two words ahead, and let rhythm carry your typing accuracy above ninety five percent.',
      'Consistent daily practice beats long irregular sessions. Focusing for fifteen calm minutes on tricky letter pairs builds dependable muscle memory for exams, coding, and everyday communication.',
    ],
    advanced: [
      'Extraordinary keyboard fluency emerges from deliberate biomechanical efficiency: minimizing lateral wrist deviation, synchronizing bilateral alternation, and recognizing common morphemes without sub-vocalizing individual characters.',
    ],
  },
  hi: {
    standard: [
      'नियमित अभ्यास से हिंदी टाइपिंग की गति और शुद्धता दोनों तेजी से बढ़ती हैं। अपनी उंगलियों को हमेशा सही पंक्ति पर वापस लाएं और शांत मन से प्रत्येक शब्द को स्पष्ट रूप में टाइप करें।',
    ],
    advanced: [
      'सरकारी परीक्षाओं में सफलता केवल गति पर नहीं बल्कि उच्च सटीकता, स्थिर लय और समय प्रबंधन पर निर्भर करती है। प्रतिदिन पंद्रह मिनट का केंद्रित अभ्यास आत्मविश्वास को मजबूत बनाता है।',
    ],
  },
};

const LEARN_ROWS = {
  en: [
    { id: 'home', label: 'Home Row (ASDF JKL;)', text: 'asdf jkl; sad dad lad fall ask flask salads glass dash half' },
    { id: 'top', label: 'Top Row (QWER UIOP)', text: 'qwer uiop power quite write quote type port pier wire rope' },
    { id: 'bottom', label: 'Bottom Row (ZXCV NM)', text: 'zxcv bnm zoom calm cave move van mix box next zinc menu' },
  ],
  hi: [
    { id: 'home', label: 'Home Row (ोे्ि ुाक)', text: 'कर पर मन रस कल हर सर जल फल मत चल नल' },
    { id: 'top', label: 'Top Row (Matra Drill)', text: 'देश मेला सेवा खेल रेल काम नाम राम धाम' },
    { id: 'bottom', label: 'Mixed Words', text: 'अभ्यास प्रगति सफलता नियम समय ज्ञान सरल' },
  ],
};

const EN_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
];

const HI_MAP = {
  q: 'ौ', w: 'ै', e: 'ा', r: 'ी', t: 'ू', y: 'ब', u: 'ह', i: 'ग', o: 'द', p: 'ज',
  a: 'ो', s: 'े', d: '्', f: 'ि', g: 'ु', h: 'प', j: 'र', k: 'क', l: 'त', ';': 'च',
  z: '़', x: 'ं', c: 'म', v: 'न', b: 'व', n: 'ल', m: 'स', ',': ',', '.': '.', '/': 'य',
};

const ARCADE_WORDS = {
  space: ['orbit', 'laser', 'swift', 'nova', 'pulse', 'comet', 'craft', 'prism', 'hyper', 'vector', 'spark', 'zenith', 'focus', 'pilot', 'boost'],
  bubble: ['A', 'S', 'D', 'F', 'J', 'K', 'L', 'R', 'E', 'T', 'flow', 'calm', 'key', 'pop', 'zip', 'win', 'fast', 'neat'],
  meteor: ['shield', 'guard', 'crowd', 'ember', 'flash', 'brace', 'combo', 'tempo', 'storm', 'quick', 'brace', 'vigor', 'dodge', 'score'],
};

const DEFAULT_KEY_STATS = {
  q: [91, 148, ['quck']], w: [95, 128, ['wrld']], e: [98, 96, ['evry']], r: [94, 118, ['rhyhm']], t: [97, 102, ['tset']],
  y: [89, 156, ['typng']], u: [96, 114, ['uique']], i: [98, 99, ['inpt']], o: [95, 112, ['ofice']], p: [90, 142, ['prctice']],
  a: [99, 92, ['acurate']], s: [97, 98, ['sped']], d: [96, 104, ['dril']], f: [98, 94, ['fastr']], g: [92, 134, ['gmae']],
  h: [96, 108, ['hud']], j: [98, 96, ['jump']], k: [94, 120, ['keymp']], l: [97, 101, ['lvel']], ';': [86, 174, ['end;']],
  z: [84, 182, ['zoon']], x: [88, 165, ['exma']], c: [95, 115, ['clck']], v: [90, 144, ['vlocity']], b: [89, 152, ['buble']],
  n: [97, 103, ['netw']], m: [96, 110, ['mode']], ',': [91, 138, ['a,b']], '.': [96, 118, ['done.']], '/': [87, 170, ['w/s']],
};

const RANGE_SERIES = {
  today: { wpm: 58, acc: 97, cons: 92, tests: 4, curve: [42, 46, 51, 55, 52, 57, 61, 58], accCurve: [92, 94, 95, 96, 95, 97, 98, 97] },
  '7d': { wpm: 62, acc: 96, cons: 90, tests: 19, curve: [45, 49, 53, 56, 58, 60, 63, 62], accCurve: [91, 93, 94, 95, 95, 96, 97, 96] },
  '30d': { wpm: 66, acc: 97, cons: 93, tests: 74, curve: [40, 46, 50, 54, 59, 62, 65, 66], accCurve: [89, 92, 93, 95, 96, 96, 97, 97] },
  all: { wpm: 68, acc: 97, cons: 94, tests: 162, curve: [34, 42, 48, 53, 58, 62, 66, 68], accCurve: [86, 90, 92, 94, 95, 96, 97, 97] },
};

function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function heatClass(acc) {
  if (acc >= 97) return 'hk-great';
  if (acc >= 93) return 'hk-good';
  if (acc >= 89) return 'hk-mid';
  return 'hk-low';
}

function createHudDemo() {
  const root = document.getElementById(ROOT_ID);
  if (!root) return;

  const state = {
    view: 'home',       // home | test-setup | learn-setup | exam-setup | custom-setup | session | arcade | race | online | profile
    lang: 'en',         // en | hi
    range: '7d',        // today | 7d | 30d | all
    shift: false,
    showCal: false,
    inspectedKey: 'e',
    profileTab: 'messages', // messages | feedback | privacy
    selectedExam: EXAM_PRESETS[0].id,
    selectedRow: 'home',
    testDuration: 60,
    testDiff: 'standard',
    customText: 'Typing Maestro lets you practice your own notes, legal paragraphs, and exam passages with live WPM and keymap feedback.',
    profile: {
      name: localStorage.getItem('tm_demo_name') || 'Guest Typist',
      bestWpm: 62,
      acc: 97,
      streak: 12,
      tests: 19,
      level: 5,
      xp: 280,
      xpNext: 500,
      unread: 3,
      week: [22, 35, 18, 42, 30, 48, 25],
      messages: [
        { from: 'Coach Nova', title: 'Welcome to Interactive HUD Demo', time: 'Live', body: 'Click any mode on the left to test Typing Maestro directly in your browser. Completed runs update your Demo Profile stats and XP!', read: false },
        { from: 'Exam Engine', title: '30+ Official Presets Included', time: 'Tip', body: 'Try Practice for Exam to preview SSC CGL DEST, SSC CHSL, RRB NTPC, MP CPCT, UPSSSC, and AIIMS CRE rules.', read: false },
        { from: 'Arena', title: 'Online Rooms & Race Track Ready', time: 'Demo', body: 'Open Online Test or Typing Race Arena to preview synchronized lobbies and live racing.', read: false },
      ],
    },
    keyStats: JSON.parse(JSON.stringify(DEFAULT_KEY_STATS)),
    // active typing session
    session: null,
    // arcade game
    arcadeGame: 'space',
    arcadeState: null,
    // typing race
    raceState: null,
    // online test simulation
    onlineState: {
      ready: false,
      running: false,
      spectate: false,
      countdown: 0,
      candidates: [
        { name: 'You (Demo)', wpm: 0, acc: 100, pct: 0, status: 'Waiting', isMe: true, speed: 56 },
        { name: 'Ananya S.', wpm: 0, acc: 98, pct: 0, status: 'Ready', isMe: false, speed: 62 },
        { name: 'Vikram K.', wpm: 0, acc: 96, pct: 0, status: 'Ready', isMe: false, speed: 48 },
        { name: 'Riya M.', wpm: 0, acc: 99, pct: 0, status: 'Ready', isMe: false, speed: 54 },
      ],
    },
    timers: [],
    hudToast: null,
  };

  function clearTimers() {
    while (state.timers.length) {
      const t = state.timers.pop();
      clearInterval(t);
      clearTimeout(t);
    }
  }

  function showHudToast(msg) {
    state.hudToast = msg;
    const bar = root.querySelector('.tm-hud-toast');
    if (bar) {
      bar.textContent = msg;
      bar.classList.add('show');
      setTimeout(() => bar.classList.remove('show'), 2600);
    }
  }

  function navigate(nextView) {
    clearTimers();
    state.showCal = false;
    state.view = nextView;
    render();
  }

  function buildSparkSvg(wpmPts, accPts) {
    const W = 520;
    const H = 128;
    const padX = 16;
    const padY = 14;
    const maxW = Math.max(80, ...wpmPts) + 6;
    const minW = Math.max(0, Math.min(...wpmPts) - 10);

    const toXY = (arr, minV, maxV) => arr.map((v, i) => {
      const x = padX + (i / (arr.length - 1)) * (W - padX * 2);
      const y = H - padY - ((v - minV) / Math.max(1, maxV - minV)) * (H - padY * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const wLine = toXY(wpmPts, minW, maxW);
    const aLine = toXY(accPts, 75, 100);
    const areaD = `M ${padX},${H - padY} L ${wLine.join(' L ')} L ${W - padX},${H - padY} Z`;

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('class', 'tm-spark-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Velocity and accuracy curve');

    for (let g = 0; g <= 3; g += 1) {
      const y = padY + (g / 3) * (H - padY * 2);
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', String(padX));
      line.setAttribute('x2', String(W - padX));
      line.setAttribute('y1', y.toFixed(1));
      line.setAttribute('y2', y.toFixed(1));
      line.setAttribute('stroke', 'rgba(148,163,184,0.14)');
      line.setAttribute('stroke-dasharray', '4 4');
      svg.appendChild(line);
    }

    const area = document.createElementNS(svgNS, 'path');
    area.setAttribute('d', areaD);
    area.setAttribute('fill', 'rgba(0, 242, 254, 0.14)');
    svg.appendChild(area);

    const pW = document.createElementNS(svgNS, 'polyline');
    pW.setAttribute('points', wLine.join(' '));
    pW.setAttribute('fill', 'none');
    pW.setAttribute('stroke', '#00f2fe');
    pW.setAttribute('stroke-width', '2.8');
    pW.setAttribute('stroke-linecap', 'round');
    pW.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(pW);

    const pA = document.createElementNS(svgNS, 'polyline');
    pA.setAttribute('points', aLine.join(' '));
    pA.setAttribute('fill', 'none');
    pA.setAttribute('stroke', '#2ee59d');
    pA.setAttribute('stroke-width', '2');
    pA.setAttribute('stroke-dasharray', '5 4');
    svg.appendChild(pA);

    wLine.forEach((pt) => {
      const [cx, cy] = pt.split(',');
      const dot = document.createElementNS(svgNS, 'circle');
      dot.setAttribute('cx', cx);
      dot.setAttribute('cy', cy);
      dot.setAttribute('r', '3.6');
      dot.setAttribute('fill', '#00f2fe');
      svg.appendChild(dot);
    });

    return svg;
  }

  function startTypingSession({ title, badge, text, durationSec, backspaceAllowed = true, isLearn = false, ruleNote = '' }) {
    clearTimers();
    const cleanText = String(text || '').replace(/\s+/g, ' ').trim();
    if (!cleanText) return;

    state.session = {
      title,
      badge,
      text: cleanText,
      typed: '',
      durationSec: Math.max(15, durationSec),
      timeLeft: Math.max(15, durationSec),
      startedAt: null,
      finished: false,
      backspaceAllowed,
      isLearn,
      ruleNote,
      errors: 0,
      wpm: 0,
      acc: 100,
    };
    state.view = 'session';
    render();
  }

  function recordDemoResult(wpm, acc, modeLabel) {
    const p = state.profile;
    p.tests += 1;
    if (wpm > p.bestWpm) p.bestWpm = wpm;
    p.acc = Math.round((p.acc * 0.7) + (acc * 0.3));
    p.xp += Math.max(25, Math.round(wpm * 1.6));
    while (p.xp >= p.xpNext) {
      p.xp -= p.xpNext;
      p.level += 1;
      p.xpNext = 500 + (p.level - 1) * 100;
    }
    p.week[6] = Math.min(120, p.week[6] + 3);
    showHudToast(`${modeLabel} complete — ${wpm} WPM · ${acc}% accuracy (+XP saved in demo profile)`);
  }

  function renderSidebar() {
    const aside = makeEl('aside', 'tm-sidebar');

    // Profile chip
    const profBtn = makeEl('button', `tm-profile-chip${state.view === 'profile' ? ' active' : ''}`);
    profBtn.type = 'button';
    const av = makeEl('span', 'tm-avatar', state.profile.name.charAt(0).toUpperCase());
    const pinfo = makeEl('span', 'tm-profile-meta');
    pinfo.append(
      makeEl('strong', '', `Hi ${state.profile.name.split(' ')[0]}`),
      makeEl('small', '', `Lv ${state.profile.level} · ${state.profile.bestWpm} WPM`)
    );
    profBtn.append(av, pinfo);
    if (state.profile.unread > 0) {
      profBtn.appendChild(makeEl('span', 'tm-unread-pill', String(state.profile.unread)));
    }
    profBtn.addEventListener('click', () => navigate('profile'));
    aside.appendChild(profBtn);

    const lbl = makeEl('div', 'tm-side-label', '◆ TRAINING MODES');
    aside.appendChild(lbl);

    const modeList = makeEl('div', 'tm-mode-list');
    for (const m of MODES) {
      const btn = makeEl('button', 'tm-mode-btn');
      const isAct = (m.id === 'sprint' && state.view === 'session' && state.session?.badge === 'Instant Sprint') ||
        (m.id === 'test' && state.view === 'test-setup') ||
        (m.id === 'learn' && state.view === 'learn-setup') ||
        (m.id === 'exam' && state.view === 'exam-setup') ||
        (m.id === 'custom' && state.view === 'custom-setup') ||
        (m.id === 'arcade' && state.view === 'arcade');
      if (isAct) btn.classList.add('active');
      btn.type = 'button';
      btn.style.setProperty('--tm-accent', m.accent);

      const tile = makeEl('span', 'tm-mode-tile', m.icon);
      tile.style.background = `linear-gradient(155deg, ${m.bgTop}, ${m.bgBot})`;
      tile.style.borderColor = `${m.accent}88`;

      const txt = makeEl('span', 'tm-mode-txt');
      txt.append(makeEl('strong', '', m.title), makeEl('small', '', m.sub));

      const chev = makeEl('span', 'tm-mode-chev', '›');
      btn.append(tile, txt, chev);

      btn.addEventListener('click', () => {
        if (m.id === 'sprint') {
          const pool = PASSAGES[state.lang].standard;
          startTypingSession({
            title: 'Instant Sprint (30s Demo)',
            badge: 'Instant Sprint',
            text: pool[0],
            durationSec: 30,
          });
        } else if (m.id === 'test') navigate('test-setup');
        else if (m.id === 'learn') navigate('learn-setup');
        else if (m.id === 'exam') navigate('exam-setup');
        else if (m.id === 'custom') navigate('custom-setup');
        else if (m.id === 'arcade') startArcade(state.arcadeGame);
      });
      modeList.appendChild(btn);
    }
    aside.appendChild(modeList);

    // Bottom dual cards matching real HUD
    const dual = makeEl('div', 'tm-dual-row');

    const onlineBtn = makeEl('button', `tm-dual-card tm-dual-gold${state.view === 'online' ? ' active' : ''}`);
    onlineBtn.type = 'button';
    onlineBtn.append(makeEl('span', 'tm-dual-icon', '🌐'), makeEl('strong', '', 'Online Test'));
    onlineBtn.addEventListener('click', () => navigate('online'));

    const raceBtn = makeEl('button', `tm-dual-card tm-dual-rose${state.view === 'race' ? ' active' : ''}`);
    raceBtn.type = 'button';
    raceBtn.append(makeEl('span', 'tm-dual-icon', '🏎'), makeEl('strong', '', 'Typing Race'));
    raceBtn.addEventListener('click', () => startRace());

    dual.append(onlineBtn, raceBtn);
    aside.appendChild(dual);

    return aside;
  }

  function renderHomeStage(stage) {
    const data = RANGE_SERIES[state.range];
    const langBonus = state.lang === 'hi' ? -8 : 0;
    const dispWpm = Math.max(data.wpm + langBonus, state.profile.tests > 19 ? state.profile.bestWpm : 0);

    const head = makeEl('div', 'tm-stage-head');
    const titleBox = makeEl('div', '');
    titleBox.append(
      makeEl('h3', '', 'Typing Maestro Home'),
      makeEl('p', '', state.lang === 'hi'
        ? 'Hindi (Mangal Inscript) velocity, rhythm & keymap diagnostics'
        : 'English typing velocity, rhythm & keymap diagnostics')
    );

    const rangeBar = makeEl('div', 'tm-pill-group');
    [['today', 'Today'], ['7d', '7D'], ['30d', '30D'], ['all', 'All']].forEach(([id, lbl]) => {
      const b = makeEl('button', `tm-seg-btn${state.range === id ? ' active' : ''}`, lbl);
      b.type = 'button';
      b.addEventListener('click', () => { state.range = id; render(); });
      rangeBar.appendChild(b);
    });
    head.append(titleBox, rangeBar);
    stage.appendChild(head);

    if (state.showCal) {
      const calCard = makeEl('div', 'tm-sub-card');
      const calHead = makeEl('div', 'tm-inline-between');
      calHead.append(makeEl('strong', '', '50-Day Practice Calendar (Demo Activity)'), (() => {
        const cb = makeEl('button', 'btn btn-ghost btn-sm', 'Close');
        cb.type = 'button';
        cb.addEventListener('click', () => { state.showCal = false; render(); });
        return cb;
      })());
      const grid = makeEl('div', 'tm-cal-grid');
      for (let i = 0; i < 50; i += 1) {
        const lvl = (i * 7 + (state.lang === 'hi' ? 3 : 1)) % 5;
        const cell = makeEl('span', `tm-cal-cell lvl-${lvl}`);
        cell.title = `Day ${i + 1}: ${lvl * 12} min practice`;
        grid.appendChild(cell);
      }
      calCard.append(calHead, grid);
      stage.appendChild(calCard);
    }

    // KPI row
    const kpis = makeEl('div', 'tm-kpi-grid');
    [
      ['NET WPM', `${dispWpm}`, '#00f2fe', 'Peak velocity'],
      ['ACCURACY', `${state.profile.acc}%`, '#2ee59d', 'Clean keystrokes'],
      ['STREAK', `${state.profile.streak}d`, '#fbbf24', 'Daily consistency'],
      ['TESTS', `${state.profile.tests}`, '#c084fc', `Cons. ${data.cons}%`],
    ].forEach(([lbl, val, col, sub]) => {
      const c = makeEl('div', 'tm-kpi-card');
      const l = makeEl('span', 'tm-kpi-lbl', lbl);
      const v = makeEl('strong', 'tm-kpi-val', val);
      v.style.color = col;
      c.append(l, v, makeEl('small', '', sub));
      kpis.appendChild(c);
    });
    stage.appendChild(kpis);

    // Curve Card
    const curveCard = makeEl('div', 'tm-sub-card');
    const cHead = makeEl('div', 'tm-inline-between');
    cHead.append(
      makeEl('strong', '', 'Velocity & Accuracy Trend'),
      makeEl('span', 'tm-legend', '● WPM (cyan)   --- Accuracy % (emerald)')
    );
    const shifted = data.curve.map((v) => Math.max(18, v + langBonus));
    curveCard.append(cHead, buildSparkSvg(shifted, data.accCurve));
    stage.appendChild(curveCard);

    // Keymap Heatmap
    const mapCard = makeEl('div', 'tm-sub-card');
    const mHead = makeEl('div', 'tm-inline-between');
    const mLeft = makeEl('div', '');
    mLeft.appendChild(makeEl('strong', '', state.lang === 'hi' ? 'Keymap Heatmap — Mangal Inscript' : 'Interactive Keymap Heatmap'));
    const mRight = makeEl('div', 'tm-btn-row');
    const shiftBtn = makeEl('button', `tm-seg-btn${state.shift ? ' active' : ''}`, state.shift ? 'SHIFT ON' : 'SHIFT');
    shiftBtn.type = 'button';
    shiftBtn.addEventListener('click', () => { state.shift = !state.shift; render(); });
    const tryBtn = makeEl('button', 'btn btn-primary btn-sm', '▶ Quick Sprint');
    tryBtn.type = 'button';
    tryBtn.addEventListener('click', () => {
      startTypingSession({
        title: 'Instant Sprint (30s Demo)',
        badge: 'Instant Sprint',
        text: PASSAGES[state.lang].standard[0],
        durationSec: 30,
      });
    });
    mRight.append(shiftBtn, tryBtn);
    mHead.append(mLeft, mRight);
    mapCard.appendChild(mHead);

    const kbd = makeEl('div', 'tm-kbd');
    EN_ROWS.forEach((row) => {
      const rDiv = makeEl('div', 'tm-kbd-row');
      row.forEach((k) => {
        const st = state.keyStats[k] || [95, 115, []];
        const label = state.lang === 'hi'
          ? (HI_MAP[k] || k)
          : (state.shift ? k.toUpperCase() : k);
        const kb = makeEl('button', `tm-key ${heatClass(st[0])}${state.inspectedKey === k ? ' selected' : ''}`, label);
        kb.type = 'button';
        kb.addEventListener('click', () => {
          state.inspectedKey = k;
          render();
        });
        rDiv.appendChild(kb);
      });
      kbd.appendChild(rDiv);
    });
    mapCard.appendChild(kbd);

    const inspSt = state.keyStats[state.inspectedKey] || [95, 115, []];
    const inspDisp = state.lang === 'hi' ? (HI_MAP[state.inspectedKey] || state.inspectedKey) : state.inspectedKey.toUpperCase();
    const insp = makeEl('div', 'tm-inspector');
    insp.append(
      makeEl('span', 'tm-insp-key', inspDisp),
      makeEl('span', '', `Accuracy: ${inspSt[0]}% · Avg Latency: ${inspSt[1]} ms`),
      makeEl('span', 'tm-insp-muted', inspSt[2].length ? `Mistyped: ${inspSt[2].join(', ')}` : 'Clean key!')
    );
    mapCard.appendChild(insp);
    stage.appendChild(mapCard);
  }

  function renderTestSetup(stage) {
    stage.appendChild(makeStageHeader('Typing Test Setup', 'Configure language, difficulty, and duration — then type live.', true));
    const card = makeEl('div', 'tm-sub-card');

    const durLbl = makeEl('div', 'tm-field-lbl', 'TEST DURATION');
    const durRow = makeEl('div', 'tm-pill-group');
    [30, 60, 120].forEach((sec) => {
      const b = makeEl('button', `tm-seg-btn${state.testDuration === sec ? ' active' : ''}`, sec < 60 ? `${sec}s` : `${sec / 60} min`);
      b.type = 'button';
      b.addEventListener('click', () => { state.testDuration = sec; render(); });
      durRow.appendChild(b);
    });

    const diffLbl = makeEl('div', 'tm-field-lbl', 'DIFFICULTY');
    diffLbl.style.marginTop = '14px';
    const diffRow = makeEl('div', 'tm-pill-group');
    [['standard', 'Standard'], ['advanced', 'Advanced']].forEach(([id, lbl]) => {
      const b = makeEl('button', `tm-seg-btn${state.testDiff === id ? ' active' : ''}`, lbl);
      b.type = 'button';
      b.addEventListener('click', () => { state.testDiff = id; render(); });
      diffRow.appendChild(b);
    });

    const preview = makeEl('p', 'tm-preview-text', PASSAGES[state.lang][state.testDiff][0]);
    const launch = makeEl('button', 'btn btn-primary', 'Start Typing Test Demo');
    launch.type = 'button';
    launch.addEventListener('click', () => {
      startTypingSession({
        title: `Typing Test · ${state.lang === 'hi' ? 'Hindi' : 'English'} (${state.testDiff})`,
        badge: 'Typing Test',
        text: PASSAGES[state.lang][state.testDiff][0],
        durationSec: state.testDuration,
      });
    });

    card.append(durLbl, durRow, diffLbl, diffRow, preview, launch);
    stage.appendChild(card);
  }

  function renderLearnSetup(stage) {
    stage.appendChild(makeStageHeader('Learn Typing — Row Drills', 'Pick a keyboard row to practice muscle memory with live next-key highlights.', true));
    const rows = LEARN_ROWS[state.lang];
    const grid = makeEl('div', 'tm-preset-grid');
    rows.forEach((r) => {
      const c = makeEl('div', `tm-preset-card${state.selectedRow === r.id ? ' active' : ''}`);
      c.append(makeEl('strong', '', r.label), makeEl('p', '', r.text));
      const b = makeEl('button', 'btn btn-primary btn-sm', 'Practice This Row');
      b.type = 'button';
      b.addEventListener('click', () => {
        state.selectedRow = r.id;
        startTypingSession({
          title: `Learn Typing · ${r.label}`,
          badge: 'Learn Typing',
          text: r.text,
          durationSec: 60,
          isLearn: true,
        });
      });
      c.appendChild(b);
      grid.appendChild(c);
    });
    stage.appendChild(grid);
  }

  function renderExamSetup(stage) {
    stage.appendChild(makeStageHeader('Practice for Exam (Strict Rules)', 'Select an official government exam preset to inspect scoring rules and launch a live demo.', true));
    const grid = makeEl('div', 'tm-preset-grid');
    EXAM_PRESETS.forEach((ex) => {
      const c = makeEl('div', `tm-preset-card${state.selectedExam === ex.id ? ' active' : ''}`);
      const badge = makeEl('span', 'pill pill-cyan', ex.org);
      badge.style.alignSelf = 'flex-start';
      c.append(
        badge,
        makeEl('strong', '', ex.name),
        makeEl('small', '', `Target: ${ex.wpm} · ${ex.gross}`),
        makeEl('p', '', ex.rule)
      );
      const b = makeEl('button', 'btn btn-primary btn-sm', 'Launch Exam Demo');
      b.type = 'button';
      b.addEventListener('click', () => {
        state.selectedExam = ex.id;
        startTypingSession({
          title: `${ex.org} ${ex.name} — Exam Mode`,
          badge: 'Exam Simulator',
          text: ex.sample,
          durationSec: 60,
          backspaceAllowed: false,
          ruleNote: ex.rule,
        });
      });
      c.appendChild(b);
      grid.appendChild(c);
    });
    stage.appendChild(grid);
  }

  function renderCustomSetup(stage) {
    stage.appendChild(makeStageHeader('Custom Typing Test', 'Paste or edit your own paragraph below and test your live WPM and accuracy.', true));
    const card = makeEl('div', 'tm-sub-card');
    const ta = makeEl('textarea', 'textarea');
    ta.rows = 5;
    ta.value = state.customText;
    ta.placeholder = 'Paste your custom English or Hindi practice passage...';
    ta.addEventListener('input', () => { state.customText = ta.value; });

    const btn = makeEl('button', 'btn btn-primary', 'Start Custom Demo');
    btn.type = 'button';
    btn.style.marginTop = '12px';
    btn.addEventListener('click', () => {
      if (state.customText.trim().length < 10) {
        showHudToast('Enter at least 10 characters to start.');
        return;
      }
      startTypingSession({
        title: 'Custom Typing Test',
        badge: 'Custom Test',
        text: state.customText,
        durationSec: 60,
      });
    });

    card.append(ta, btn);
    stage.appendChild(card);
  }

  function renderSession(stage) {
    const s = state.session;
    if (!s) { navigate('home'); return; }
    stage.appendChild(makeStageHeader(s.title, s.ruleNote || (s.backspaceAllowed ? 'Click the box below and start typing!' : 'Strict exam mode: Backspace disabled.'), true));

    const statsBar = makeEl('div', 'tm-session-stats');
    const timeEl = makeEl('strong', '', `${s.timeLeft}s`);
    const wpmEl = makeEl('strong', '', `${s.wpm}`);
    const accEl = makeEl('strong', '', `${s.acc}%`);
    const errEl = makeEl('strong', '', `${s.errors}`);
    [
      ['TIME', timeEl, '#fbbf24'],
      ['NET WPM', wpmEl, '#00f2fe'],
      ['ACCURACY', accEl, '#2ee59d'],
      ['ERRORS', errEl, '#fb7185'],
    ].forEach(([lbl, valNode, col]) => {
      const box = makeEl('div', 'tm-stat-mini');
      valNode.style.color = col;
      box.append(makeEl('span', '', lbl), valNode);
      statsBar.appendChild(box);
    });
    stage.appendChild(statsBar);

    const box = makeEl('div', 'tm-typing-box');
    const passageEl = makeEl('div', 'tm-passage-view');
    const chars = Array.from(s.text);
    const charSpans = chars.map((ch) => {
      const sp = makeEl('span', 'tm-ch', ch);
      passageEl.appendChild(sp);
      return sp;
    });

    const input = makeEl('input', 'tm-typing-input');
    input.type = 'text';
    input.autocomplete = 'off';
    input.autocapitalize = 'off';
    input.spellcheck = false;
    input.placeholder = 'Click here & start typing (keyboard or phone)...';
    input.value = s.typed;

    let kbdHighlightNodes = {};
    if (s.isLearn) {
      const kbd = makeEl('div', 'tm-kbd tm-kbd-compact');
      EN_ROWS.forEach((row) => {
        const rd = makeEl('div', 'tm-kbd-row');
        row.forEach((k) => {
          const kb = makeEl('span', 'tm-key hk-mid', state.lang === 'hi' ? (HI_MAP[k] || k) : k.toUpperCase());
          kbdHighlightNodes[k] = kb;
          if (state.lang === 'hi' && HI_MAP[k]) kbdHighlightNodes[HI_MAP[k]] = kb;
          rd.appendChild(kb);
        });
        kbd.appendChild(rd);
      });
      box.append(passageEl, input, kbd);
    } else {
      box.append(passageEl, input);
    }

    const resultHost = makeEl('div', '');

    const refreshChars = () => {
      const typedChars = Array.from(s.typed);
      let errs = 0;
      charSpans.forEach((sp, i) => {
        sp.className = 'tm-ch';
        if (i < typedChars.length) {
          if (typedChars[i] === chars[i]) sp.classList.add('ok');
          else { sp.classList.add('bad'); errs += 1; }
        } else if (i === typedChars.length && !s.finished) {
          sp.classList.add('cur');
        }
      });
      s.errors = errs;
      const elapsedSec = s.startedAt ? Math.max(1, (Date.now() - s.startedAt) / 1000) : 1;
      const correct = Math.max(0, typedChars.length - errs);
      s.wpm = s.startedAt ? Math.max(0, Math.round((correct / 5) / (elapsedSec / 60))) : 0;
      s.acc = typedChars.length > 0 ? Math.round((correct / typedChars.length) * 100) : 100;
      wpmEl.textContent = String(s.wpm);
      accEl.textContent = `${s.acc}%`;
      errEl.textContent = String(s.errors);

      if (s.isLearn) {
        Object.values(kbdHighlightNodes).forEach((n) => n.classList.remove('next-target'));
        const nextCh = chars[typedChars.length];
        if (nextCh) {
          const targetNode = kbdHighlightNodes[nextCh.toLowerCase()] || kbdHighlightNodes[nextCh];
          if (targetNode) targetNode.classList.add('next-target');
        }
      }
    };

    const finishSession = () => {
      if (s.finished) return;
      s.finished = true;
      clearTimers();
      input.disabled = true;
      refreshChars();
      recordDemoResult(s.wpm, s.acc, s.badge);

      const resCard = makeEl('div', 'tm-result-banner');
      resCard.append(
        makeEl('strong', '', `Run Complete · ${s.wpm} WPM · ${s.acc}% Accuracy`),
        makeEl('span', '', `Errors: ${s.errors} · Updated your Demo Profile XP & Best WPM!`)
      );
      const retryBtn = makeEl('button', 'btn btn-primary btn-sm', 'Retry');
      retryBtn.type = 'button';
      retryBtn.addEventListener('click', () => startTypingSession({ ...s }));
      resCard.appendChild(retryBtn);
      resultHost.innerHTML = '';
      resultHost.appendChild(resCard);
    };

    const startClockIfNeeded = () => {
      if (s.startedAt || s.finished) return;
      s.startedAt = Date.now();
      const iv = setInterval(() => {
        s.timeLeft -= 1;
        timeEl.textContent = `${Math.max(0, s.timeLeft)}s`;
        refreshChars();
        if (s.timeLeft <= 0) finishSession();
      }, 1000);
      state.timers.push(iv);
    };

    input.addEventListener('keydown', (e) => {
      if (!s.backspaceAllowed && e.key === 'Backspace') {
        e.preventDefault();
        showHudToast('Backspace disabled in strict Exam Mode!');
      }
    });

    input.addEventListener('input', () => {
      if (s.finished) return;
      if (!s.backspaceAllowed && input.value.length < s.typed.length) {
        input.value = s.typed;
        return;
      }
      startClockIfNeeded();
      s.typed = input.value.slice(0, chars.length);
      if (input.value !== s.typed) input.value = s.typed;
      refreshChars();
      if (Array.from(s.typed).length >= chars.length) finishSession();
    });

    const controls = makeEl('div', 'tm-btn-row');
    controls.style.marginTop = '12px';
    const restartBtn = makeEl('button', 'btn btn-secondary btn-sm', '↻ Restart');
    restartBtn.type = 'button';
    restartBtn.addEventListener('click', () => startTypingSession({ ...s }));
    const bsBtn = makeEl('button', 'btn btn-ghost btn-sm', `Backspace: ${s.backspaceAllowed ? 'ON' : 'OFF'}`);
    bsBtn.type = 'button';
    bsBtn.addEventListener('click', () => {
      s.backspaceAllowed = !s.backspaceAllowed;
      bsBtn.textContent = `Backspace: ${s.backspaceAllowed ? 'ON' : 'OFF'}`;
    });
    controls.append(restartBtn, bsBtn);

    stage.append(box, controls, resultHost);
    refreshChars();
    setTimeout(() => input.focus(), 40);
  }

  function startArcade(gameId) {
    clearTimers();
    state.arcadeGame = gameId;
    state.view = 'arcade';
    state.arcadeState = {
      running: true,
      score: 0,
      lives: 3,
      combo: 0,
      targets: [],
      nextId: 1,
    };
    render();
  }

  function renderArcade(stage) {
    stage.appendChild(makeStageHeader('Typing Arcade', 'Type each target word before it escapes or lands! Choose any of the 3 arcade modes.', true));

    const tabs = makeEl('div', 'tm-pill-group');
    tabs.style.marginBottom = '12px';
    [
      ['space', 'Typing Space'],
      ['bubble', 'Bubble Typer'],
      ['meteor', 'Type or Die'],
    ].forEach(([id, lbl]) => {
      const b = makeEl('button', `tm-seg-btn${state.arcadeGame === id ? ' active' : ''}`, lbl);
      b.type = 'button';
      b.addEventListener('click', () => startArcade(id));
      tabs.appendChild(b);
    });
    stage.appendChild(tabs);

    const a = state.arcadeState;
    const stats = makeEl('div', 'tm-session-stats');
    const scNode = makeEl('strong', '', String(a.score));
    const lvNode = makeEl('strong', '', '♥'.repeat(Math.max(0, a.lives)) || '0');
    const cbNode = makeEl('strong', '', `${a.combo}x`);
    [['SCORE', scNode, '#00f2fe'], ['LIVES', lvNode, '#fb7185'], ['COMBO', cbNode, '#fbbf24']].forEach(([l, n, c]) => {
      const bx = makeEl('div', 'tm-stat-mini');
      n.style.color = c;
      bx.append(makeEl('span', '', l), n);
      stats.appendChild(bx);
    });
    stage.appendChild(stats);

    const arena = makeEl('div', `tm-arcade-arena mode-${state.arcadeGame}`);
    const input = makeEl('input', 'tm-typing-input');
    input.placeholder = 'Type a matching target word to blast/pop it...';
    input.autocomplete = 'off';

    const spawnTarget = () => {
      const pool = ARCADE_WORDS[state.arcadeGame];
      const word = pool[Math.floor(Math.random() * pool.length)];
      const x = 8 + Math.random() * 72;
      a.targets.push({ id: a.nextId++, word, x, y: state.arcadeGame === 'bubble' ? 88 : 6, speed: 0.7 + Math.random() * 0.55 });
    };

    const drawArena = () => {
      arena.innerHTML = '';
      if (!a.running && a.lives <= 0) {
        const over = makeEl('div', 'tm-arcade-over');
        over.append(makeEl('strong', '', `Game Over · Score ${a.score}`));
        const rb = makeEl('button', 'btn btn-primary btn-sm', 'Play Again');
        rb.type = 'button';
        rb.addEventListener('click', () => startArcade(state.arcadeGame));
        over.appendChild(rb);
        arena.appendChild(over);
        return;
      }
      a.targets.forEach((t) => {
        const chip = makeEl('span', `tm-target tgt-${state.arcadeGame}`, t.word);
        chip.style.left = `${t.x}%`;
        chip.style.top = `${t.y}%`;
        arena.appendChild(chip);
      });
    };

    spawnTarget();
    spawnTarget();
    drawArena();

    input.addEventListener('input', () => {
      const val = input.value.trim();
      if (!val) return;
      const idx = a.targets.findIndex((t) => t.word.toLowerCase() === val.toLowerCase());
      if (idx >= 0) {
        a.targets.splice(idx, 1);
        a.combo += 1;
        a.score += 10 * Math.min(5, a.combo);
        scNode.textContent = String(a.score);
        cbNode.textContent = `${a.combo}x`;
        input.value = '';
        spawnTarget();
        drawArena();
      }
    });

    const tick = setInterval(() => {
      if (!a.running) return;
      if (a.targets.length < 4 && Math.random() < 0.14) spawnTarget();
      for (let i = a.targets.length - 1; i >= 0; i -= 1) {
        const t = a.targets[i];
        t.y += state.arcadeGame === 'bubble' ? -t.speed : t.speed;
        const missed = state.arcadeGame === 'bubble' ? t.y < 2 : t.y > 88;
        if (missed) {
          a.targets.splice(i, 1);
          a.lives -= 1;
          a.combo = 0;
          lvNode.textContent = '♥'.repeat(Math.max(0, a.lives)) || '0';
          cbNode.textContent = '0x';
          if (a.lives <= 0) {
            a.running = false;
            clearInterval(tick);
            input.disabled = true;
            showHudToast(`Arcade run finished — Score ${a.score}`);
          }
        }
      }
      drawArena();
    }, 120);
    state.timers.push(tick);

    stage.append(arena, input);
    setTimeout(() => input.focus(), 40);
  }

  function startRace() {
    clearTimers();
    state.view = 'race';
    state.raceState = {
      text: 'Fast hands win the race when every keystroke stays sharp and calm until the checkered flag.',
      typed: '',
      startedAt: null,
      finished: false,
      bots: [
        { name: 'Rohan (35 WPM)', pct: 0, speed: 1.9, col: '#38bdf8' },
        { name: 'Nova (55 WPM)', pct: 0, speed: 2.8, col: '#fbbf24' },
      ],
    };
    render();
  }

  function renderRace(stage) {
    const r = state.raceState;
    stage.appendChild(makeStageHeader('Typing Race Arena', 'Type the sentence below to push your car ahead of live pace bots!', true));

    const track = makeEl('div', 'tm-race-track');
    const mkLane = (name, col, pct) => {
      const lane = makeEl('div', 'tm-race-lane');
      lane.appendChild(makeEl('span', 'tm-race-name', name));
      const road = makeEl('div', 'tm-race-road');
      const car = makeEl('span', 'tm-race-car', '🏎');
      car.style.left = `calc(${Math.min(92, pct)}% - 4px)`;
      car.style.borderColor = col;
      road.appendChild(car);
      lane.append(road, makeEl('span', 'tm-race-pct', `${Math.round(pct)}%`));
      return { lane, car, pctNode: lane.lastChild };
    };

    const me = mkLane('You', '#ff2a85', 0);
    const botNodes = r.bots.map((b) => mkLane(b.name, b.col, 0));
    track.append(me.lane, ...botNodes.map((b) => b.lane));

    const passage = makeEl('p', 'tm-preview-text', r.text);
    const input = makeEl('input', 'tm-typing-input');
    input.placeholder = 'Type the sentence above to race!';
    input.autocomplete = 'off';

    const status = makeEl('div', 'tm-inline-between');
    const posEl = makeEl('strong', '', 'Ready at starting line...');
    const reBtn = makeEl('button', 'btn btn-secondary btn-sm', '↻ New Race');
    reBtn.type = 'button';
    reBtn.addEventListener('click', () => startRace());
    status.append(posEl, reBtn);

    const updatePositions = () => {
      const len = r.text.length;
      let matched = 0;
      while (matched < r.typed.length && matched < len && r.typed[matched] === r.text[matched]) matched += 1;
      const myPct = (matched / len) * 100;
      me.car.style.left = `calc(${Math.min(92, myPct)}% - 4px)`;
      me.pctNode.textContent = `${Math.round(myPct)}%`;
      if (matched >= len && !r.finished) {
        r.finished = true;
        clearTimers();
        const elapsed = Math.max(1, (Date.now() - r.startedAt) / 1000);
        const wpm = Math.round((len / 5) / (elapsed / 60));
        const rank = 1 + r.bots.filter((b) => b.pct >= 100).length;
        posEl.textContent = `Finished #${rank}! Speed: ${wpm} WPM`;
        recordDemoResult(wpm, 100, 'Typing Race');
        input.disabled = true;
      }
    };

    input.addEventListener('input', () => {
      if (r.finished) return;
      if (!r.startedAt) {
        r.startedAt = Date.now();
        posEl.textContent = 'Race in progress!';
        const iv = setInterval(() => {
          r.bots.forEach((b, i) => {
            b.pct = Math.min(100, b.pct + b.speed * (0.7 + Math.random() * 0.6));
            botNodes[i].car.style.left = `calc(${Math.min(92, b.pct)}% - 4px)`;
            botNodes[i].pctNode.textContent = `${Math.round(b.pct)}%`;
          });
        }, 420);
        state.timers.push(iv);
      }
      r.typed = input.value;
      updatePositions();
    });

    stage.append(track, passage, input, status);
    setTimeout(() => input.focus(), 40);
  }

  function renderOnline(stage) {
    const o = state.onlineState;
    stage.appendChild(makeStageHeader('Anywhere Online Test · Room #TM-2048', 'Interactive simulation of Typing Maestro’s real-time multiplayer room & spectator console.', true));

    const ctrl = makeEl('div', 'tm-btn-row');
    ctrl.style.marginBottom = '14px';

    const readyBtn = makeEl('button', `btn ${o.ready ? 'btn-primary' : 'btn-secondary'} btn-sm`, o.ready ? '✓ Ready' : 'Toggle Ready');
    readyBtn.type = 'button';
    readyBtn.addEventListener('click', () => {
      o.ready = !o.ready;
      o.candidates[0].status = o.ready ? 'Ready' : 'Waiting';
      render();
    });

    const startBtn = makeEl('button', 'btn btn-primary btn-sm', o.running ? 'Exam Running...' : 'Simulate Start');
    startBtn.type = 'button';
    startBtn.disabled = o.running;
    startBtn.addEventListener('click', () => {
      o.running = true;
      o.candidates.forEach((c) => { c.pct = 0; c.wpm = 0; c.status = 'Typing'; });
      const iv = setInterval(() => {
        let allDone = true;
        o.candidates.forEach((c) => {
          if (c.pct < 100) {
            allDone = false;
            c.pct = Math.min(100, c.pct + 4 + Math.random() * (c.speed / 10));
            c.wpm = Math.round(c.speed * (0.85 + Math.random() * 0.25));
            if (c.pct >= 100) c.status = 'Completed';
          }
        });
        if (allDone) {
          o.running = false;
          clearInterval(iv);
          showHudToast('Simulated online exam completed!');
        }
        render();
      }, 600);
      state.timers.push(iv);
      render();
    });

    const specBtn = makeEl('button', `btn btn-ghost btn-sm`, o.spectate ? 'Exit Spectate' : 'Spectate View');
    specBtn.type = 'button';
    specBtn.addEventListener('click', () => { o.spectate = !o.spectate; render(); });

    const resetBtn = makeEl('button', 'btn btn-ghost btn-sm', 'Reset Room');
    resetBtn.type = 'button';
    resetBtn.addEventListener('click', () => {
      clearTimers();
      o.running = false;
      o.ready = false;
      o.candidates.forEach((c, idx) => { c.pct = 0; c.wpm = 0; c.status = idx === 0 ? 'Waiting' : 'Ready'; });
      render();
    });

    ctrl.append(readyBtn, startBtn, specBtn, resetBtn);
    stage.appendChild(ctrl);

    const card = makeEl('div', 'tm-sub-card');
    card.appendChild(makeEl('strong', '', o.spectate ? 'Live Spectator Monitor (4 Candidates)' : 'Room Candidates Lobby'));

    const list = makeEl('div', 'tm-online-list');
    o.candidates.forEach((c) => {
      const row = makeEl('div', `tm-online-row${c.isMe ? ' is-me' : ''}`);
      const top = makeEl('div', 'tm-inline-between');
      top.append(makeEl('strong', '', c.name), makeEl('span', 'tm-insp-muted', `${c.status} · ${c.wpm} WPM · ${c.acc}%`));
      const track = makeEl('div', 'rbar-track');
      const fill = makeEl('div', 'rbar-fill');
      fill.style.width = `${Math.round(c.pct)}%`;
      fill.style.background = c.isMe ? 'linear-gradient(90deg, #00f2fe, #2ee59d)' : 'linear-gradient(90deg, #9d4edd, #38bdf8)';
      track.appendChild(fill);
      row.append(top, track);
      list.appendChild(row);
    });
    card.appendChild(list);
    stage.appendChild(card);
  }

  function renderProfile(stage) {
    const p = state.profile;
    stage.appendChild(makeStageHeader('Profile & Inbox (Demo)', 'Edit your demo display name, check XP & weekly bars, or switch tabs.', true));

    const top = makeEl('div', 'tm-sub-card');
    const nameRow = makeEl('div', 'tm-inline-between');
    const nameIn = makeEl('input', 'input');
    nameIn.value = p.name;
    nameIn.maxLength = 24;
    nameIn.style.maxWidth = '240px';
    const saveBtn = makeEl('button', 'btn btn-primary btn-sm', 'Save Name');
    saveBtn.type = 'button';
    saveBtn.addEventListener('click', () => {
      const clean = nameIn.value.trim();
      if (!clean) return;
      p.name = clean;
      localStorage.setItem('tm_demo_name', clean);
      showHudToast(`Demo profile name updated to ${clean}`);
      render();
    });
    nameRow.append(nameIn, saveBtn);

    const xpTrack = makeEl('div', 'rbar-track');
    xpTrack.style.marginTop = '12px';
    const xpFill = makeEl('div', 'rbar-fill');
    xpFill.style.width = `${Math.min(100, Math.round((p.xp / p.xpNext) * 100))}%`;
    xpFill.style.background = 'linear-gradient(90deg, #2ee59d, #00f2fe)';
    xpTrack.appendChild(xpFill);

    top.append(nameRow, makeEl('small', '', `Level ${p.level} · ${p.xp} / ${p.xpNext} XP · Best ${p.bestWpm} WPM · ${p.tests} Tests`), xpTrack);
    stage.appendChild(top);

    const tabs = makeEl('div', 'tm-pill-group');
    tabs.style.margin = '12px 0';
    [['messages', `Messages (${p.unread})`], ['feedback', 'Send Feedback'], ['privacy', 'Privacy Policy']].forEach(([id, lbl]) => {
      const b = makeEl('button', `tm-seg-btn${state.profileTab === id ? ' active' : ''}`, lbl);
      b.type = 'button';
      b.addEventListener('click', () => {
        state.profileTab = id;
        if (id === 'messages') p.unread = 0;
        render();
      });
      tabs.appendChild(b);
    });
    stage.appendChild(tabs);

    const body = makeEl('div', 'tm-sub-card');
    if (state.profileTab === 'messages') {
      p.messages.forEach((m) => {
        const item = makeEl('div', 'tm-msg-row');
        item.append(
          makeEl('strong', '', `${m.title}`),
          makeEl('small', '', `${m.from} · ${m.time}`),
          makeEl('p', '', m.body)
        );
        body.appendChild(item);
      });
    } else if (state.profileTab === 'feedback') {
      body.appendChild(makeEl('p', '', 'Demo preview: use the real Feedback & Rating section below on the website to post directly to Typing Maestro’s live Firebase inbox!'));
      const go = makeEl('a', 'btn btn-primary btn-sm', 'Go to Live Feedback Box ↓');
      go.href = '#community';
      body.appendChild(go);
    } else {
      body.append(
        makeEl('strong', '', 'Effective Dec 26, 2026 — Typing Maestro'),
        makeEl('p', '', 'Practice statistics, keymap heatmaps, and custom texts stay locally on your device. Online rooms use anonymous Firebase UIDs. Optional phone numbers in Feedback are never shown publicly on the website. Zero ads or data selling.')
      );
      const pv = makeEl('a', 'btn btn-secondary btn-sm', 'Read Full Privacy Policy →');
      pv.href = 'privacy.html';
      body.appendChild(pv);
    }
    stage.appendChild(body);
  }

  function makeStageHeader(title, sub, showBack) {
    const head = makeEl('div', 'tm-stage-head');
    const left = makeEl('div', '');
    left.append(makeEl('h3', '', title), makeEl('p', '', sub));
    head.appendChild(left);
    if (showBack) {
      const back = makeEl('button', 'btn btn-ghost btn-sm', '← Home');
      back.type = 'button';
      back.addEventListener('click', () => navigate('home'));
      head.appendChild(back);
    }
    return head;
  }

  function render() {
    root.innerHTML = '';
    const shell = makeEl('div', 'card card-glow tm-hud-shell');

    // Window chrome header
    const bar = makeEl('div', 'tm-window-bar');
    const left = makeEl('div', 'tm-window-title');
    left.append(makeEl('span', 'tm-dots', '● ● ●'), makeEl('strong', '', 'Typing Maestro HUD — Interactive Demo'));

    const right = makeEl('div', 'tm-btn-row');
    const langBtn = makeEl('button', `tm-seg-btn${state.lang === 'hi' ? ' active' : ''}`, state.lang === 'hi' ? 'हिंदी Mangal' : 'EN / हिंदी');
    langBtn.type = 'button';
    langBtn.addEventListener('click', () => {
      state.lang = state.lang === 'en' ? 'hi' : 'en';
      if (state.view === 'session') navigate('home');
      else render();
    });

    const calBtn = makeEl('button', `tm-seg-btn${state.showCal ? ' active' : ''}`, '50-Day Calendar');
    calBtn.type = 'button';
    calBtn.addEventListener('click', () => {
      state.view = 'home';
      state.showCal = !state.showCal;
      render();
    });

    right.append(langBtn, calBtn);
    bar.append(left, right);

    const body = makeEl('div', 'tm-hud-body');
    const stage = makeEl('div', 'tm-stage');

    if (state.view === 'home') renderHomeStage(stage);
    else if (state.view === 'test-setup') renderTestSetup(stage);
    else if (state.view === 'learn-setup') renderLearnSetup(stage);
    else if (state.view === 'exam-setup') renderExamSetup(stage);
    else if (state.view === 'custom-setup') renderCustomSetup(stage);
    else if (state.view === 'session') renderSession(stage);
    else if (state.view === 'arcade') renderArcade(stage);
    else if (state.view === 'race') renderRace(stage);
    else if (state.view === 'online') renderOnline(stage);
    else if (state.view === 'profile') renderProfile(stage);

    body.append(renderSidebar(), stage);
    const toast = makeEl('div', 'tm-hud-toast', state.hudToast || '');
    shell.append(bar, body, toast);
    root.appendChild(shell);
  }

  render();
}

createHudDemo();
