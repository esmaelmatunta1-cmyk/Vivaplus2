import test from 'node:test';
import assert from 'node:assert/strict';
import {
  loadSeenNewsTitles,
  mergeSeenNewsTitles,
  normalizeNewsTitle,
  pickUnseenNews,
} from './newsFeed.ts';

test('normalizeNewsTitle strips accents, punctuation, and extra spaces', () => {
  assert.equal(normalizeNewsTitle('  Angola: Novidades de Hoje!  '), 'angola novidades de hoje');
  assert.equal(normalizeNewsTitle('Educação — África 2026'), 'educacao africa 2026');
});

test('loadSeenNewsTitles safely parses JSON and deduplicates', () => {
  assert.deepEqual(loadSeenNewsTitles(null), []);
  assert.deepEqual(loadSeenNewsTitles('invalid-json'), []);
  const loaded = loadSeenNewsTitles(JSON.stringify(['Notícia A', 'noticia a', '  Notícia B!  ', 42]));
  assert.deepEqual(loaded, ['noticia a', 'noticia b']);
});

test('mergeSeenNewsTitles preserves uniqueness and respects max cap', () => {
  const merged = mergeSeenNewsTitles(['A', 'B'], ['b', 'C', 'D'], 3);
  assert.deepEqual(merged, ['b', 'c', 'd']);
});

test('pickUnseenNews skips seen titles and tracks remaining unseen count', () => {
  const items = [
    { title: 'Notícia 1' },
    { title: 'Notícia 2' },
    { title: 'Notícia 3' },
    { title: 'Notícia 4' },
  ];
  const first = pickUnseenNews(items, [], 2, false);
  assert.deepEqual(first.visible.map((i) => i.title), ['Notícia 1', 'Notícia 2']);
  assert.equal(first.unseenRemaining, 2);
  assert.equal(first.allSeen, false);

  const second = pickUnseenNews(items, first.newlySeen, 2, false);
  assert.deepEqual(second.visible.map((i) => i.title), ['Notícia 3', 'Notícia 4']);
  assert.equal(second.unseenRemaining, 0);
  assert.equal(second.allSeen, false);

  const allSeenTitles = mergeSeenNewsTitles(first.newlySeen, second.newlySeen);
  const third = pickUnseenNews(items, allSeenTitles, 2, false);
  assert.equal(third.visible.length, 0);
  assert.equal(third.allSeen, true);
});

test('pickUnseenNews allows repeats when searching', () => {
  const items = [{ title: 'Angola economia' }, { title: 'Luanda tech' }];
  const res = pickUnseenNews(items, ['angola economia', 'luanda tech'], 6, true);
  assert.equal(res.visible.length, 2);
  assert.equal(res.allSeen, false);
  assert.equal(res.newlySeen.length, 0);
});
