import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fetchSnapshot } from '../scripts/static-snapshot.mjs';
import { portfolio } from '../src/portfolio.js';

process.env.FARE_OFFLINE = '1';
const fixture = await fetchSnapshot();
const base = '/portfolio-astra/';

for (const language of ['ru', 'en']) {
  test(language + ' resolves all curated preview frames under the Pages base', () => {
    const { works, contacts, stats, terms } = portfolio(fixture, language, base);
    assert.equal(works.length, 5);
    assert.equal(stats.length, 4);
    assert.equal(terms.length, 3);
    assert.match(contacts.email, /@/);
    assert.equal(works.find((w) => w.id === 'MV98o7WQR8s').end, 40);
    for (const work of works) {
      assert.equal(work.frames.length, 4);
      for (const src of work.frames) {
        assert.ok(src.startsWith(base));
        assert.ok(existsSync(new URL('../public/' + src.slice(base.length), import.meta.url)), src);
      }
    }
  });

  test(language + ' replacement videos use CMS artwork, notes and duration', () => {
    const snapshot = structuredClone(fixture);
    const work = snapshot.hot.categories
      .flatMap((c) => c.works)
      .find((w) => w.slug === 'ganzha-pre-roll');
    work.youtube_id = 'abcdefghijk';
    snapshot.hot.testimonials = [];
    snapshot.settings.before_after_enabled = false;
    const view = portfolio(snapshot, language, base);
    const changed = view.works.find((w) => w.slug === work.slug);
    assert.deepEqual(changed.frames, [work.thumbnail]);
    assert.equal(changed.note, work['body_' + language]);
    assert.equal(changed.duration, language === 'en' ? work.duration_en : work.duration);
    assert.equal(changed.end, undefined);
    assert.equal(view.clips, null);
    assert.deepEqual(view.reviews, []);
  });
}
