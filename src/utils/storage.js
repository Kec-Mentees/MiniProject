import { SAMPLE_USERS } from '../data/sampleUsers';
import {
  SAMPLE_PROBLEMS,
  SAMPLE_WORKS,
  SAMPLE_PROJECTS,
  SAMPLE_SUGGESTIONS,
  SAMPLE_COLLABORATIONS,
  SAMPLE_CHATS,
  SAMPLE_REVIEWS,
} from '../data/mockData';

export const STORAGE_KEYS = {
  USERS: 'civicsolve_users',
  PROBLEMS: 'civicsolve_problems',
  WORKS: 'civicsolve_works',
  PROJECTS: 'civicsolve_projects',
  SUGGESTIONS: 'civicsolve_suggestions',
  COLLABORATIONS: 'civicsolve_collaborations',
  CHATS: 'civicsolve_chats',
  INDUSTRY_REPORTS: 'civicsolve_industry_reports',
  INDUSTRY_REVIEWS: 'civicsolve_industry_reviews',
  SEEDED: 'civicsolve_seeded_v2',
  SESSION_USER: 'civicsolve_session_user',
};

export const DATA_UPDATED_EVENT = 'civicsolve:data-updated';

const ARRAY_KEYS = [
  STORAGE_KEYS.USERS,
  STORAGE_KEYS.PROBLEMS,
  STORAGE_KEYS.WORKS,
  STORAGE_KEYS.PROJECTS,
  STORAGE_KEYS.SUGGESTIONS,
  STORAGE_KEYS.COLLABORATIONS,
  STORAGE_KEYS.CHATS,
];

function safeParseArray(key) {
  const raw = localStorage.getItem(key);
  if (raw === null) {
    throw new Error(`Missing data key: ${key}`);
  }
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error(`Corrupted data structure for: ${key}`);
  }
  return parsed;
}

export function isStorageCorrupted() {
  try {
    for (const key of ARRAY_KEYS) {
      safeParseArray(key);
    }
    return false;
  } catch {
    return true;
  }
}

export function seedDatabaseIfEmpty() {
  const alreadySeeded = localStorage.getItem(STORAGE_KEYS.SEEDED);
  if (alreadySeeded && !isStorageCorrupted()) {
    return;
  }
  // Only seed when empty (or if never seeded yet)
  if (!alreadySeeded) {
    resetDemoData();
  }
}

export function resetDemoData() {
  try {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SAMPLE_USERS));
    localStorage.setItem(STORAGE_KEYS.PROBLEMS, JSON.stringify(SAMPLE_PROBLEMS));
    localStorage.setItem(STORAGE_KEYS.WORKS, JSON.stringify(SAMPLE_WORKS));
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(SAMPLE_PROJECTS));
    localStorage.setItem(STORAGE_KEYS.SUGGESTIONS, JSON.stringify(SAMPLE_SUGGESTIONS));
    localStorage.setItem(STORAGE_KEYS.COLLABORATIONS, JSON.stringify(SAMPLE_COLLABORATIONS));
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(SAMPLE_CHATS));
    localStorage.setItem(STORAGE_KEYS.INDUSTRY_REPORTS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.INDUSTRY_REVIEWS, JSON.stringify(SAMPLE_REVIEWS));
    localStorage.setItem(STORAGE_KEYS.SEEDED, 'true');
    window.dispatchEvent(new Event(DATA_UPDATED_EVENT));
    return { ok: true };
  } catch (err) {
    if (isQuotaExceeded(err)) {
      return {
        ok: false,
        error: 'Storage quota exceeded. Please clear some browser storage or reset demo data.',
      };
    }
    return { ok: false, error: err.message || 'Failed to reset demo data' };
  }
}

export function isQuotaExceeded(err) {
  return (
    err instanceof DOMException &&
    (err.code === 22 ||
      err.code === 1014 ||
      err.name === 'QuotaExceededError' ||
      err.name === 'NS_ERROR_DOM_QUOTA_REACHED')
  );
}

function readCollection(key) {
  return safeParseArray(key);
}

function writeCollection(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event(DATA_UPDATED_EVENT));
  } catch (err) {
    if (isQuotaExceeded(err)) {
      throw new Error(
        'Browser storage quota exceeded! Please remove large files or click "Reset demo data" to free space.'
      );
    }
    throw err;
  }
}

export function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// Users
export function getUsers() {
  return readCollection(STORAGE_KEYS.USERS);
}

export function saveUsers(users) {
  writeCollection(STORAGE_KEYS.USERS, users);
}

export function getUserById(id) {
  return getUsers().find((u) => u.id === id) || null;
}

// Public-safe user projection (never expose citizen phone/email to students or industry)
export function getDisplayUserName(user, fallback = 'Community Member') {
  if (!user) return fallback;
  if (user.removed) return 'Removed user';
  return user.name;
}

export function getDisplayIndustryName(user, fallback = 'Industry Partner') {
  if (!user) return fallback;
  if (user.removed) return 'Removed user';
  return user.companyName || user.name;
}

export function getPublicAuthorName(userId) {
  const user = getUserById(userId);
  return getDisplayUserName(user, 'Community Member');
}

export function removeUserById(userId) {
  const users = getUsers();
  const target = users.find((u) => u.id === userId);
  if (!target) {
    return { ok: false, error: 'User not found' };
  }
  if (target.role === 'admin') {
    return { ok: false, error: 'Admin accounts cannot be removed' };
  }
  const updated = users.map((u) =>
    u.id === userId ? { ...u, removed: true, removedAt: new Date().toISOString() } : u
  );
  saveUsers(updated);
  return { ok: true };
}

// Problems
export function getProblems() {
  return readCollection(STORAGE_KEYS.PROBLEMS);
}

export function saveProblems(problems) {
  writeCollection(STORAGE_KEYS.PROBLEMS, problems);
}

export function getProblemById(id) {
  return getProblems().find((p) => p.id === id) || null;
}

// Works
export function getWorks() {
  return readCollection(STORAGE_KEYS.WORKS);
}

export function saveWorks(works) {
  writeCollection(STORAGE_KEYS.WORKS, works);
}

export function getProblemCounts(problemId, worksList = null) {
  const works = worksList || getWorks();
  let working = 0;
  let completed = 0;
  for (const w of works) {
    if (w.problemId === problemId) {
      if (w.status === 'In Progress') working += 1;
      else if (w.status === 'Completed') completed += 1;
    }
  }
  return { working, completed };
}

// Projects
export function getProjects() {
  return readCollection(STORAGE_KEYS.PROJECTS);
}

export function saveProjects(projects) {
  writeCollection(STORAGE_KEYS.PROJECTS, projects);
}

// Suggestions
export function getSuggestions() {
  return readCollection(STORAGE_KEYS.SUGGESTIONS);
}

export function saveSuggestions(suggestions) {
  writeCollection(STORAGE_KEYS.SUGGESTIONS, suggestions);
}

// Collaborations
export function getCollaborations() {
  return readCollection(STORAGE_KEYS.COLLABORATIONS);
}

export function saveCollaborations(collaborations) {
  writeCollection(STORAGE_KEYS.COLLABORATIONS, collaborations);
}

// Chats
export function getChats() {
  return readCollection(STORAGE_KEYS.CHATS);
}

export function saveChats(chats) {
  writeCollection(STORAGE_KEYS.CHATS, chats);
}

// Industry Reports
export function getIndustryReports() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INDUSTRY_REPORTS);
    if (raw === null) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveIndustryReports(reports) {
  writeCollection(STORAGE_KEYS.INDUSTRY_REPORTS, reports);
}

// Industry Reviews
export function getIndustryReviews() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INDUSTRY_REVIEWS);
    if (raw === null) return SAMPLE_REVIEWS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SAMPLE_REVIEWS;
  } catch {
    return SAMPLE_REVIEWS;
  }
}

export function saveIndustryReviews(reviews) {
  writeCollection(STORAGE_KEYS.INDUSTRY_REVIEWS, reviews);
}

export function getIndustryRatingSummary(industryId, reviewsList = null) {
  const reviews = (reviewsList || getIndustryReviews()).filter(
    (r) => r.industryId === industryId
  );
  const count = reviews.length;
  if (count === 0) return { average: 0, count: 0 };
  const sum = reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
  return {
    average: Number((sum / count).toFixed(1)),
    count,
  };
}

// Session (stored in sessionStorage so two tabs can log in as different users)
export function getSessionUser() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.SESSION_USER);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Re-sync with latest user record in localStorage if available
    const latest = getUsers().find((u) => u.id === parsed.id);
    if (!latest || latest.removed) {
      sessionStorage.removeItem(STORAGE_KEYS.SESSION_USER);
      return null;
    }
    return latest;
  } catch {
    return null;
  }
}

export function setSessionUser(user) {
  if (!user) {
    sessionStorage.removeItem(STORAGE_KEYS.SESSION_USER);
  } else {
    sessionStorage.setItem(STORAGE_KEYS.SESSION_USER, JSON.stringify(user));
  }
}
