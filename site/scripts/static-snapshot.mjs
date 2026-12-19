import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { checkShape, COLLECTIONS, CONTENT_SHAPE } from '../../content-worker/src/schema.js';

export const SNAPSHOT_FILE = fileURLToPath(new URL('../.snapshot/static.json', import.meta.url));
const youtubeID = /^[a-zA-Z0-9_-]{11}$/;
const email = /^[^\s@?&#%]+@[^\s@?&#%]+\.[^\s@?&#%]+$/;
const https = (value) => {
  if (typeof value !== 'string' || !URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password;
};

// Reuse the public CMS field definitions without running either Worker.
const types = {
  text: (v) => typeof v === 'string' && v.trim().length > 0,
  int: Number.isSafeInteger,
  bool: (v) => typeof v === 'boolean',
  media: https,
};

function checkRecord(collection, record) {
  for (const [field, [, type]] of Object.entries(COLLECTIONS[collection])) {
    const value = record?.[field];
    if (type.endsWith('?') && (value == null || value === '')) continue;
    assert(types[type.replace('?', '')](value), `Invalid ${collection}.${field}`);
  }
  if ('published' in record) assert(record.published, `Unpublished ${collection} entry`);
  if ('slug' in record) assert.match(record.slug, /^[a-z0-9-]+$/);
}

function validate({ content, contacts, settings }, hot) {
  for (const lang of ['en', 'ru']) {
    checkShape(content?.[lang], CONTENT_SHAPE, `content.${lang}`);
    for (const { href } of content[lang].footer.links) {
      assert(
        https(href) || (href.startsWith('mailto:') && email.test(href.slice(7))),
        'Invalid footer link',
      );
    }
  }

  assert(Array.isArray(contacts?.items) && contacts.items.length, 'No contacts');
  for (const contact of contacts.items) {
    checkRecord('contacts', contact);
    if (contact.kind === 'email') {
      assert.match(contact.value, email);
      assert.match(contact.value_en, email);
    }
  }

  checkRecord('settings', settings);
  assert(https(settings.contact_url) && https(settings.contact_url_en), 'Invalid contact URL');
  assert.match(settings.showreel_id, youtubeID);
  assert.equal(typeof settings.before_after_enabled, 'boolean');
  if (settings.before_after_enabled || settings.beforeAfter) {
    for (const key of ['before', 'after']) {
      const clip = settings.beforeAfter?.[key];
      assert(https(clip?.url), `Invalid ${key} clip URL`);
      for (const field of ['width', 'height', 'duration_ms']) {
        assert(Number.isFinite(clip[field]) && clip[field] > 0, `Invalid ${key} clip ${field}`);
      }
    }
  }

  assert(Array.isArray(hot?.stats?.items) && hot.stats.items.length === 4, 'Expected four stats');
  for (const item of hot.stats.items) checkRecord('stats', item);
  assert(Array.isArray(hot.categories) && hot.categories.length, 'No work categories');
  for (const category of hot.categories) {
    checkRecord('categories', category);
    assert(['16:9', '9:12', '1:1', '4:5'].includes(category.aspect), 'Unknown aspect ratio');
    assert(Array.isArray(category.works) && category.works.length, 'Empty work category');
    for (const work of category.works) {
      checkRecord('works', work);
      assert.equal(work.category, category.slug);
      assert.match(work.youtube_id, youtubeID);
    }
  }
  assert(Array.isArray(hot.testimonials), 'Missing testimonials array');
  for (const item of hot.testimonials) checkRecord('testimonials', item);
  assert(Array.isArray(hot.metricTypes), 'Missing metric types');
  for (const item of hot.metricTypes) checkRecord('metric_types', item);
  return { content, contacts, settings, hot };
}

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

export async function fetchSnapshot() {
  let sources;
  if (process.env.FARE_OFFLINE !== '1') {
    try {
      sources = await Promise.all([
        download(process.env.STATIC_DATA_URL || 'https://fareeditor.com/data/static.json'),
        download(process.env.HOT_DATA_URL || 'https://fareeditor.com/data/hot.json'),
      ]);
    } catch (error) {
      console.warn(`CMS unavailable (${error.message}). Using both checked-in snapshots.`);
    }
  }

  // Never mix live and fallback versions. Invalid JSON or schema errors fail the build.
  sources ??= ['static', 'hot'].map((name) =>
    readFileSync(new URL(`../content/${name}.json`, import.meta.url), 'utf8'),
  );
  const [site, hot] = sources.map((source) => JSON.parse(source));
  const snapshot = validate(site, hot);
  console.log(`Content versions: static ${site.version}, hot ${hot.version}`);
  return snapshot;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const snapshot = await fetchSnapshot();
  mkdirSync(new URL('../.snapshot/', import.meta.url), { recursive: true });
  writeFileSync(SNAPSHOT_FILE, JSON.stringify(snapshot));
}
