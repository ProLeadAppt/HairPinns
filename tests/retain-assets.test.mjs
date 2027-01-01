import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  RETENTION_MS,
  mergeHistory,
  normalizeHistory,
  pickFilesToRestore,
  pruneHistory,
} from '../netlify/plugins/retain-assets/history.mjs';
import { listCurrentHashedAssets, retainAssets } from '../netlify/plugins/retain-assets/run.mjs';
import missingAsset from '../netlify/functions/missing-asset.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NOW = Date.parse('2027-01-15T00:00:00.000Z');
const DAY = 24 * 60 * 60 * 1000;

function iso(ms) {
  return new Date(ms).toISOString();
}

function historyWith(assets) {
  return normalizeHistory({
    updatedAt: iso(NOW),
    retentionDays: 30,
    assets,
  });
}

describe('retain assets', () => {
  it('lists hashed JS under assets/js and hashed CSS under assets', () => {
    const publishDir = fs.mkdtempSync(path.join(os.tmpdir(), 'retain-assets-list-'));
    fs.mkdirSync(path.join(publishDir, 'assets/js'), { recursive: true });
    fs.mkdirSync(path.join(publishDir, 'assets/images'), { recursive: true });
    fs.writeFileSync(path.join(publishDir, 'assets/js/index-new.js'), 'js');
    fs.writeFileSync(path.join(publishDir, 'assets/index-new.css'), 'css');
    fs.writeFileSync(path.join(publishDir, 'assets/images/logo-hash.webp'), 'img');
    fs.writeFileSync(path.join(publishDir, 'assets/logo.js'), 'ignored');

    expect(listCurrentHashedAssets(publishDir)).toEqual([
      'assets/index-new.css',
      'assets/js/index-new.js',
    ]);
  });

  it('merge history keeps firstSeen, refreshes lastCurrent, and adds new files', () => {
    const previous = historyWith({
      'assets/js/index-old.js': { firstSeen: iso(NOW - 10 * DAY), lastCurrent: iso(NOW - 2 * DAY) },
      'assets/js/index-keep.js': { firstSeen: iso(NOW - 8 * DAY), lastCurrent: iso(NOW - 8 * DAY) },
    });

    const merged = mergeHistory({
      previous,
      currentPaths: ['assets/js/index-keep.js', 'assets/js/index-new.js', 'assets/index-new.css', 'assets/logo.png'],
      nowMs: NOW,
    });

    expect(merged.assets['assets/js/index-keep.js'].firstSeen).toBe(iso(NOW - 8 * DAY));
    expect(merged.assets['assets/js/index-keep.js'].lastCurrent).toBe(iso(NOW));
    expect(merged.assets['assets/js/index-new.js'].firstSeen).toBe(iso(NOW));
    expect(merged.assets['assets/js/index-new.js'].lastCurrent).toBe(iso(NOW));
    expect(merged.assets['assets/index-new.css'].firstSeen).toBe(iso(NOW));
    expect(merged.assets['assets/js/index-old.js'].lastCurrent).toBe(iso(NOW - 2 * DAY));
    expect(merged.assets['assets/logo.png']).toBeUndefined();
  });

  it('pick files to restore returns retained hashed JS/CSS missing from the current build', () => {
    const previous = historyWith({
      'assets/js/index-old.js': { firstSeen: iso(NOW - 5 * DAY), lastCurrent: iso(NOW - 1 * DAY) },
      'assets/index-old.css': { firstSeen: iso(NOW - 5 * DAY), lastCurrent: iso(NOW - 1 * DAY) },
      'assets/js/index-current.js': { firstSeen: iso(NOW - 5 * DAY), lastCurrent: iso(NOW - 1 * DAY) },
      'assets/js/stale.js': { firstSeen: iso(NOW - 40 * DAY), lastCurrent: iso(NOW - 31 * DAY) },
      'assets/photo.webp': { firstSeen: iso(NOW - 2 * DAY), lastCurrent: iso(NOW - 2 * DAY) },
    });

    expect(
      pickFilesToRestore({
        previous,
        currentPaths: ['assets/js/index-current.js'],
        nowMs: NOW,
      }),
    ).toEqual(['assets/index-old.css', 'assets/js/index-old.js']);
  });

  it('prune drops assets whose lastCurrent is older than 30 days', () => {
    const previous = historyWith({
      'assets/js/fresh.js': { firstSeen: iso(NOW - 40 * DAY), lastCurrent: iso(NOW - 29 * DAY) },
      'assets/js/edge.js': { firstSeen: iso(NOW - 40 * DAY), lastCurrent: iso(NOW - RETENTION_MS) },
      'assets/stale.css': { firstSeen: iso(NOW - 40 * DAY), lastCurrent: iso(NOW - 31 * DAY) },
    });

    const pruned = pruneHistory(previous, NOW);
    expect(Object.keys(pruned.assets).sort()).toEqual(['assets/js/edge.js', 'assets/js/fresh.js']);
  });

  it('unsafe or non hashed paths are ignored during merge and restore', () => {
    const previous = normalizeHistory({
      assets: {
        'assets/js/../secret.js': { firstSeen: iso(NOW), lastCurrent: iso(NOW) },
        'assets/js/ok.js': { firstSeen: iso(NOW - DAY), lastCurrent: iso(NOW - DAY) },
        '/assets/js/abs.js': { firstSeen: iso(NOW), lastCurrent: iso(NOW) },
        'assets/ok.js': { firstSeen: iso(NOW), lastCurrent: iso(NOW) },
      },
    });

    expect(Object.keys(previous.assets)).toEqual(['assets/js/ok.js']);
    expect(
      pickFilesToRestore({
        previous,
        currentPaths: ['assets/js/../secret.js'],
        nowMs: NOW,
      }),
    ).toEqual(['assets/js/ok.js']);
  });

  it('production retain copies missing live assets and writes merged history', async () => {
    const publishDir = fs.mkdtempSync(path.join(os.tmpdir(), 'retain-assets-'));
    fs.mkdirSync(path.join(publishDir, 'assets/js'), { recursive: true });
    fs.writeFileSync(path.join(publishDir, 'assets/js/index-new.js'), 'new');
    fs.writeFileSync(path.join(publishDir, 'assets/index-new.css'), 'new-css');

    const liveHistory = {
      updatedAt: iso(NOW - DAY),
      retentionDays: 30,
      assets: {
        'assets/js/index-old.js': { firstSeen: iso(NOW - 4 * DAY), lastCurrent: iso(NOW - DAY) },
        'assets/js/index-new.js': { firstSeen: iso(NOW - 4 * DAY), lastCurrent: iso(NOW - DAY) },
      },
    };

    const fetchImpl = async (url) => {
      const href = String(url);
      if (href.includes('/asset-history.json')) {
        return new Response(JSON.stringify(liveHistory), { status: 200, headers: { 'content-type': 'application/json' } });
      }
      if (href.endsWith('/assets/js/index-old.js')) {
        return new Response('old-js', { status: 200 });
      }
      return new Response('missing', { status: 404 });
    };

    const logs = [];
    const result = await retainAssets({
      publishDir,
      context: 'production',
      fetchImpl,
      nowMs: NOW,
      logger: (message) => logs.push(message),
    });

    expect(result.restored).toBe(1);
    expect(fs.readFileSync(path.join(publishDir, 'assets/js/index-old.js'), 'utf8')).toBe('old-js');
    const written = JSON.parse(fs.readFileSync(path.join(publishDir, 'asset-history.json'), 'utf8'));
    expect(written.assets['assets/js/index-old.js'].lastCurrent).toBe(iso(NOW - DAY));
    expect(written.assets['assets/js/index-new.js'].lastCurrent).toBe(iso(NOW));
    expect(written.assets['assets/index-new.css'].firstSeen).toBe(iso(NOW));
    expect(logs.some((line) => line.includes('restored=1'))).toBe(true);
  });

  it('history fetch failure skips restore, still writes current history, and does not throw', async () => {
    const publishDir = fs.mkdtempSync(path.join(os.tmpdir(), 'retain-assets-'));
    fs.mkdirSync(path.join(publishDir, 'assets/js'), { recursive: true });
    fs.writeFileSync(path.join(publishDir, 'assets/js/index-new.js'), 'new');

    const result = await retainAssets({
      publishDir,
      context: 'production',
      fetchImpl: async () => {
        throw new Error('network down');
      },
      nowMs: NOW,
      logger: () => {},
    });

    expect(result.restored).toBe(0);
    expect(fs.existsSync(path.join(publishDir, 'assets/js/index-old.js'))).toBe(false);
    const written = JSON.parse(fs.readFileSync(path.join(publishDir, 'asset-history.json'), 'utf8'));
    expect(Object.keys(written.assets)).toEqual(['assets/js/index-new.js']);
  });

  it('deploy previews write current history and do not fetch production assets', async () => {
    const publishDir = fs.mkdtempSync(path.join(os.tmpdir(), 'retain-assets-'));
    fs.mkdirSync(path.join(publishDir, 'assets/js'), { recursive: true });
    fs.writeFileSync(path.join(publishDir, 'assets/js/index-preview.js'), 'preview');

    let fetches = 0;
    const result = await retainAssets({
      publishDir,
      context: 'deploy-preview',
      fetchImpl: async () => {
        fetches += 1;
        throw new Error('preview must not fetch production');
      },
      nowMs: NOW,
      logger: () => {},
    });

    expect(fetches).toBe(0);
    expect(result.productionRestore).toBe(false);
    const written = JSON.parse(fs.readFileSync(path.join(publishDir, 'asset-history.json'), 'utf8'));
    expect(Object.keys(written.assets)).toEqual(['assets/js/index-preview.js']);
  });

  it('Netlify registers the local retain-assets plugin and keeps the missing-asset 404 rule', () => {
    const config = fs.readFileSync(path.join(root, 'netlify.toml'), 'utf8');
    expect(config).toMatch(/\[\[plugins\]\]\n  package = "\.\/netlify\/plugins\/retain-assets"/);
    expect(config).toMatch(
      /from = "\/assets\/\*"\n  to = "\/\.netlify\/functions\/missing-asset"\n  status = 404\n  force = false/,
    );
    expect(config.indexOf('from = "/assets/*"')).toBeLessThan(config.indexOf('from = "/*"'));
    expect(config).toContain('for = "/assets/images/trio/*.svg"');
    expect(fs.existsSync(path.join(root, 'netlify/plugins/retain-assets/index.mjs'))).toBe(true);
    expect(fs.existsSync(path.join(root, 'netlify/plugins/retain-assets/manifest.yml'))).toBe(true);
  });

  it('missing hashed assets return an uncached plain text 404', async () => {
    const response = await missingAsset();
    expect(response.status).toBe(404);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
    expect(await response.text()).toBe('Not Found');
  });
});
