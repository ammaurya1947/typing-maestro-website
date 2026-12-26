import { APP_CONFIG } from './config.js';

const BASE = APP_CONFIG.firebaseRtdbUrl.replace(/\/+$/, '');

const CATEGORY_LABELS = {
  bug: 'Bug',
  suggestion: 'Suggestion',
  praise: 'Praise',
};

const RATING_LABELS = [
  'Tap a star to rate',
  'Poor',
  'Fair',
  'Good',
  'Great',
  'Excellent',
];

export function ratingLabel(stars) {
  const n = Number(stars) || 0;
  return RATING_LABELS[n >= 1 && n <= 5 ? n : 0];
}

export function categoryLabel(cat) {
  const key = String(cat || 'feedback').toLowerCase();
  return CATEGORY_LABELS[key] || (key.charAt(0).toUpperCase() + key.slice(1));
}

function parseReplies(rawReplies) {
  if (!rawReplies || typeof rawReplies !== 'object') return [];
  return Object.entries(rawReplies)
    .map(([key, val]) => {
      if (!val || typeof val !== 'object' || !val.text) return null;
      return {
        key,
        author: String(val.author || 'User'),
        text: String(val.text),
        time: String(val.time || ''),
        timestamp: Number(val.timestamp || 0),
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.timestamp - b.timestamp);
}

async function rtdbRequest(path, options = {}) {
  const clean = path.replace(/^\/+/, '');
  const res = await fetch(`${BASE}/${clean}.json`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const errBody = await res.json();
      if (errBody && errBody.error) detail = errBody.error;
    } catch {
      // ignore non-json error bodies
    }
    throw new Error(detail);
  }
  return res.json();
}

/**
 * Fetch public feedback & ratings from Firebase RTDB.
 * Deliberately strips phone / countryCode fields so user phone numbers are NEVER exposed on the public web.
 */
export async function fetchFeedbackThreads() {
  const raw = await rtdbRequest('feedback');
  if (!raw || typeof raw !== 'object') return [];

  return Object.entries(raw)
    .map(([key, item]) => {
      if (!item || typeof item !== 'object' || !item.text) return null;
      const ratingNum = Number(item.rating);
      const validRating = Number.isFinite(ratingNum) && ratingNum >= 1 && ratingNum <= 5
        ? Math.round(ratingNum)
        : 0;
      const cat = String(item.category || 'suggestion').toLowerCase();
      return {
        id: key,
        collection: 'feedback',
        senderName: String(item.senderName || 'Anonymous'),
        category: cat,
        categoryLabel: categoryLabel(cat),
        rating: validRating,
        text: String(item.text),
        timestamp: Number(item.timestamp || 0),
        source: String(item.source || 'app'),
        read: Boolean(item.read),
        replies: parseReplies(item.replies),
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.timestamp - a.timestamp);
}

/**
 * Fetch official announcements from Firebase RTDB (/messages).
 */
export async function fetchAnnouncementMessages() {
  const raw = await rtdbRequest('messages');
  if (!raw || typeof raw !== 'object') return [];

  return Object.entries(raw)
    .map(([key, item]) => {
      if (!item || typeof item !== 'object' || (!item.title && !item.body)) return null;
      return {
        id: key,
        collection: 'messages',
        from: String(item.from || 'Typing Maestro'),
        title: String(item.title || 'Announcement'),
        body: String(item.body || ''),
        time: String(item.time || ''),
        timestamp: Number(item.timestamp || 0),
        read: Boolean(item.read),
        replies: parseReplies(item.replies),
      };
    })
    .filter(Boolean)
    .reverse();
}

/**
 * Push new feedback & optional rating to Firebase RTDB (/feedback).
 * Matches online_test/firebase/database.rules.json and common/profile_page.cpp schema.
 */
export async function submitFeedback({ senderName, category, rating, text, phone }) {
  const cleanName = String(senderName || '').trim().slice(0, 80) || 'Web Visitor';
  const cleanCat = ['bug', 'suggestion', 'praise'].includes(category) ? category : 'suggestion';
  const cleanText = String(text || '').trim();
  const numericRating = Number(rating);
  const validRating = Number.isInteger(numericRating) && numericRating >= 1 && numericRating <= 5
    ? numericRating
    : null;

  if (cleanText.length < 10 || cleanText.length > 4000) {
    throw new Error('Feedback must be between 10 and 4000 characters.');
  }

  const payload = {
    senderName: cleanName,
    category: cleanCat,
    rating: validRating,
    text: cleanText,
    timestamp: Date.now(),
    read: false,
    status: 'new',
    source: 'website',
  };

  const cleanPhone = String(phone || '').trim();
  if (cleanPhone) {
    payload.phone = cleanPhone.slice(0, 24);
  }

  const created = await rtdbRequest('feedback', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  return {
    id: created && created.name ? created.name : `web_${Date.now()}`,
    collection: 'feedback',
    senderName: payload.senderName,
    category: payload.category,
    categoryLabel: categoryLabel(payload.category),
    rating: validRating || 0,
    text: payload.text,
    timestamp: payload.timestamp,
    source: 'website',
    read: false,
    replies: [],
  };
}

/**
 * Post a reply to a feedback item or announcement thread in Firebase RTDB.
 * Matches database.rules.json: requires author, text (1..2000), timestamp.
 */
export async function submitReply(collection, key, { author, text }) {
  if (collection !== 'feedback' && collection !== 'messages') {
    throw new Error('Invalid thread collection.');
  }
  if (!key) throw new Error('Missing thread key.');

  const cleanAuthor = String(author || '').trim().slice(0, 80) || 'Visitor';
  const cleanText = String(text || '').trim();
  if (!cleanText || cleanText.length > 2000) {
    throw new Error('Reply must be between 1 and 2000 characters.');
  }

  const payload = {
    author: cleanAuthor,
    text: cleanText,
    time: 'Just now',
    timestamp: Date.now(),
  };

  const created = await rtdbRequest(`${collection}/${encodeURIComponent(key)}/replies`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  return {
    key: created && created.name ? created.name : `r_${Date.now()}`,
    ...payload,
  };
}

export function computeRatingSummary(threads) {
  const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;
  let ratedCount = 0;

  for (const t of threads) {
    if (t.rating >= 1 && t.rating <= 5) {
      dist[t.rating] += 1;
      sum += t.rating;
      ratedCount += 1;
    }
  }

  return {
    average: ratedCount > 0 ? sum / ratedCount : 0,
    ratedCount,
    totalFeedbacks: threads.length,
    dist,
  };
}

export function formatRelativeTime(ts) {
  if (!ts) return 'Recent';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 86400 * 30) return `${Math.floor(diffSec / 86400)}d ago`;
  return new Date(ts).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Subscribe to real-time updates on /feedback and /messages via Firebase RTDB SSE (EventSource),
 * with automatic silent polling fallback if streaming is unavailable.
 */
export function subscribeToLiveUpdates(onUpdate, onStatus) {
  let closed = false;
  let debounceTimer = null;
  let pollTimer = null;
  const sources = [];
  const seenInitial = { feedback: false, messages: false };
  const connected = { feedback: false, messages: false };

  const triggerUpdate = () => {
    if (closed) return;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (!closed) onUpdate();
    }, 350);
  };

  const stopPolling = () => {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  };

  const startPolling = () => {
    if (closed || pollTimer) return;
    pollTimer = setInterval(() => {
      if (!closed && document.visibilityState === 'visible') {
        onUpdate();
      }
    }, 20000);
  };

  const reportState = () => {
    if (closed || typeof onStatus !== 'function') return;
    if (connected.feedback || connected.messages) {
      stopPolling();
      onStatus('live');
    } else {
      startPolling();
      onStatus('poll');
    }
  };

  if (typeof EventSource === 'function') {
    for (const node of ['feedback', 'messages']) {
      try {
        const es = new EventSource(`${BASE}/${node}.json`);
        es.onopen = () => {
          connected[node] = true;
          reportState();
        };
        const handleEvent = () => {
          if (!seenInitial[node]) {
            seenInitial[node] = true;
            return;
          }
          triggerUpdate();
        };
        es.addEventListener('put', handleEvent);
        es.addEventListener('patch', handleEvent);
        es.onerror = () => {
          connected[node] = false;
          reportState();
        };
        sources.push(es);
      } catch {
        connected[node] = false;
      }
    }
  } else {
    startPolling();
  }

  return () => {
    closed = true;
    if (debounceTimer) clearTimeout(debounceTimer);
    stopPolling();
    for (const es of sources) es.close();
  };
}
