export const RETENTION_DAYS = 30;
export const RETENTION_MS = RETENTION_DAYS * 24 * 60 * 60 * 1000;
export const HISTORY_FILE = 'asset-history.json';
export const PRODUCTION_ORIGIN = 'https://hairpinns.com';

// Vite writes hashed JS to assets/js/ and hashed CSS to assets/.
const HASHED_JS_PATH = /^assets\/js\/[A-Za-z0-9._-]+\.js$/;
const HASHED_CSS_PATH = /^assets\/[A-Za-z0-9._-]+\.css$/;

export function isSafeHashedJsCssPath(assetPath) {
  return typeof assetPath === 'string' && (HASHED_JS_PATH.test(assetPath) || HASHED_CSS_PATH.test(assetPath));
}

export function isHashedJsFileName(fileName) {
  return typeof fileName === 'string' && /^[A-Za-z0-9._-]+\.js$/.test(fileName);
}

export function isHashedCssFileName(fileName) {
  return typeof fileName === 'string' && /^[A-Za-z0-9._-]+\.css$/.test(fileName);
}

export function parseTimestamp(value) {
  if (typeof value !== 'string' || !value) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

export function isWithinRetention(lastCurrent, nowMs, retentionMs = RETENTION_MS) {
  const lastMs = typeof lastCurrent === 'number' ? lastCurrent : parseTimestamp(lastCurrent);
  if (lastMs == null || !Number.isFinite(nowMs)) return false;
  return nowMs - lastMs <= retentionMs;
}

function emptyHistory(nowIso) {
  return {
    updatedAt: nowIso,
    retentionDays: RETENTION_DAYS,
    assets: {},
  };
}

function readAssetRecord(value) {
  if (!value || typeof value !== 'object') return null;
  const firstSeen = typeof value.firstSeen === 'string' ? value.firstSeen : null;
  const lastCurrent = typeof value.lastCurrent === 'string' ? value.lastCurrent : null;
  if (!parseTimestamp(firstSeen) || !parseTimestamp(lastCurrent)) return null;
  return { firstSeen, lastCurrent };
}

export function normalizeHistory(raw, nowIso = new Date().toISOString()) {
  const history = emptyHistory(nowIso);
  if (!raw || typeof raw !== 'object') return history;

  const source = raw.assets;
  if (Array.isArray(source)) {
    for (const entry of source) {
      if (!entry || typeof entry !== 'object') continue;
      const assetPath = entry.path;
      const record = readAssetRecord(entry);
      if (!isSafeHashedJsCssPath(assetPath) || !record) continue;
      history.assets[assetPath] = record;
    }
  } else if (source && typeof source === 'object') {
    for (const [assetPath, value] of Object.entries(source)) {
      const record = readAssetRecord(value);
      if (!isSafeHashedJsCssPath(assetPath) || !record) continue;
      history.assets[assetPath] = record;
    }
  }

  if (typeof raw.updatedAt === 'string' && parseTimestamp(raw.updatedAt)) {
    history.updatedAt = raw.updatedAt;
  }
  return history;
}

export function pruneHistory(history, nowMs, retentionMs = RETENTION_MS) {
  const normalized = normalizeHistory(history, new Date(nowMs).toISOString());
  const assets = {};
  for (const [assetPath, record] of Object.entries(normalized.assets)) {
    if (isWithinRetention(record.lastCurrent, nowMs, retentionMs)) {
      assets[assetPath] = record;
    }
  }
  return {
    updatedAt: new Date(nowMs).toISOString(),
    retentionDays: RETENTION_DAYS,
    assets,
  };
}

export function mergeHistory({ previous, currentPaths, nowMs, retentionMs = RETENTION_MS }) {
  const nowIso = new Date(nowMs).toISOString();
  const prunedPrevious = pruneHistory(previous, nowMs, retentionMs);
  const assets = { ...prunedPrevious.assets };
  const current = new Set((currentPaths ?? []).filter(isSafeHashedJsCssPath));

  for (const assetPath of current) {
    const existing = assets[assetPath];
    assets[assetPath] = {
      firstSeen: existing?.firstSeen ?? nowIso,
      lastCurrent: nowIso,
    };
  }

  return {
    updatedAt: nowIso,
    retentionDays: RETENTION_DAYS,
    assets,
  };
}

export function pickFilesToRestore({ previous, currentPaths, nowMs, retentionMs = RETENTION_MS }) {
  const prunedPrevious = pruneHistory(previous, nowMs, retentionMs);
  const current = new Set((currentPaths ?? []).filter(isSafeHashedJsCssPath));
  return Object.keys(prunedPrevious.assets)
    .filter((assetPath) => isSafeHashedJsCssPath(assetPath) && !current.has(assetPath))
    .sort();
}

export function serializeHistory(history) {
  const normalized = normalizeHistory(history, history?.updatedAt);
  const assets = {};
  for (const assetPath of Object.keys(normalized.assets).sort()) {
    assets[assetPath] = normalized.assets[assetPath];
  }
  return `${JSON.stringify(
    {
      updatedAt: normalized.updatedAt,
      retentionDays: RETENTION_DAYS,
      assets,
    },
    null,
    2,
  )}\n`;
}
