import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  HISTORY_FILE,
  PRODUCTION_ORIGIN,
  isHashedCssFileName,
  isHashedJsFileName,
  mergeHistory,
  normalizeHistory,
  pickFilesToRestore,
  serializeHistory,
} from './history.mjs';

const FETCH_TIMEOUT_MS = 15_000;
const MAX_ASSET_BYTES = 8 * 1024 * 1024;

function log(logger, message) {
  if (typeof logger === 'function') logger(message);
  else console.log(message);
}

async function fetchWithTimeout(fetchImpl, url, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: { Accept: '*/*' },
    });
  } finally {
    clearTimeout(timer);
  }
}

function listHashedFiles(directory, predicate, prefix) {
  if (!fs.existsSync(directory)) return [];
  return fs
    .readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && predicate(entry.name))
    .map((entry) => `${prefix}/${entry.name}`);
}

export function listCurrentHashedAssets(publishDir) {
  const assetsDir = path.join(publishDir, 'assets');
  return [
    ...listHashedFiles(path.join(assetsDir, 'js'), isHashedJsFileName, 'assets/js'),
    ...listHashedFiles(assetsDir, isHashedCssFileName, 'assets'),
  ].sort();
}

function writeHistory(publishDir, history) {
  fs.writeFileSync(path.join(publishDir, HISTORY_FILE), serializeHistory(history));
}

async function readLiveHistory(fetchImpl, origin, logger) {
  const historyUrl = `${origin.replace(/\/$/, '')}/${HISTORY_FILE}?retain=${Date.now()}`;
  const response = await fetchWithTimeout(fetchImpl, historyUrl);
  if (!response.ok) {
    throw new Error(`history HTTP ${response.status}`);
  }
  const raw = await response.json();
  log(logger, `retain-assets: fetched live ${HISTORY_FILE}`);
  return normalizeHistory(raw);
}

async function downloadAsset(fetchImpl, origin, assetPath, publishDir) {
  const response = await fetchWithTimeout(fetchImpl, `${origin.replace(/\/$/, '')}/${assetPath}`);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength === 0) {
    throw new Error('empty body');
  }
  if (buffer.byteLength > MAX_ASSET_BYTES) {
    throw new Error(`asset exceeds ${MAX_ASSET_BYTES} bytes`);
  }
  const destination = path.join(publishDir, assetPath);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, buffer);
}

export async function retainAssets({
  publishDir,
  context,
  fetchImpl = globalThis.fetch,
  nowMs = Date.now(),
  origin = PRODUCTION_ORIGIN,
  logger = console.log,
} = {}) {
  if (!publishDir) {
    throw new Error('retain-assets: publishDir is required');
  }

  const currentPaths = listCurrentHashedAssets(publishDir);
  const isProduction = context === 'production';
  let previous = normalizeHistory(null, new Date(nowMs).toISOString());
  let restored = 0;
  let skipped = 0;
  let failed = 0;
  let restoreAttempted = false;

  if (!isProduction) {
    log(logger, `retain-assets: CONTEXT=${context ?? 'unset'}; writing current history only`);
  } else {
    restoreAttempted = true;
    try {
      previous = await readLiveHistory(fetchImpl, origin, logger);
      const toRestore = pickFilesToRestore({
        previous,
        currentPaths,
        nowMs,
      });
      skipped = Object.keys(previous.assets).filter((assetPath) => currentPaths.includes(assetPath)).length;
      log(
        logger,
        `retain-assets: ${toRestore.length} previous hashed JS/CSS files to restore, ${currentPaths.length} in current build`,
      );

      for (const assetPath of toRestore) {
        try {
          await downloadAsset(fetchImpl, origin, assetPath, publishDir);
          restored += 1;
        } catch (error) {
          failed += 1;
          log(logger, `retain-assets: failed to restore ${assetPath}: ${error.message}`);
        }
      }
    } catch (error) {
      previous = normalizeHistory(null, new Date(nowMs).toISOString());
      log(logger, `retain-assets: skipped restore without failing the build (${error.message})`);
    }
  }

  const history = mergeHistory({
    previous,
    currentPaths,
    nowMs,
  });
  writeHistory(publishDir, history);

  log(
    logger,
    `retain-assets: restored=${restored} alreadyPresent=${skipped} failed=${failed} historyEntries=${Object.keys(history.assets).length} productionRestore=${restoreAttempted}`,
  );

  return { currentPaths, restored, skipped, failed, history, productionRestore: restoreAttempted };
}

const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (invokedDirectly) {
  await retainAssets({
    publishDir: process.env.PUBLISH_DIR || path.resolve('dist'),
    context: process.env.CONTEXT,
  });
}
