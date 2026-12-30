import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { copy } from './copy';
import { cities, placeKey, suggest } from './places';
import { tipsFor } from '@/features/learn/Kenal';

const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));

describe('copy', () => {
  const all = Object.entries(copy);
  it('has both languages with the same placeholders', () => {
    const vars = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const [k, [id, en]] of all) { expect(id && en, k).toBeTruthy(); expect(vars(id), k).toEqual(vars(en)); }
  });
  it('never uses the same key in two files', () => {
    const seen = files('src/data/copy').flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/(?:^|[\s,{])'?([\w.]+)'?: \['/g)].map((m) => m[1]));
    expect(seen.filter((k, i) => seen.indexOf(k) !== i)).toEqual([]);
  });
  it('makes no claims, names no amounts and uses no internal words', () => {
    const bad = /\bRp\b|\bIDR\b|terbaik|nomor satu|\bbest\b(?! discussed)|number one|pillar|\bgaps?\b|framework|pilar/i;
    for (const [k, v] of all) for (const s of v) expect(bad.test(s), `${k}: ${s}`).toBe(false);
  });
  it('keeps internal names out of the source', () => {
    const bad = new RegExp(['SA' + 'PA', 'PAS' + 'TI', 'JA' + 'GA', 'H[1-3]\\.\\d'].map((x) => `\\b${x}\\b`).join('|'));
    for (const f of files('src')) expect(bad.test(readFileSync(f, 'utf8')), f).toBe(false);
  });
});

describe('content rules', () => {
  it('gives the agreed place for each city', () => {
    expect(Object.fromEntries(cities.map((c) => [c.id, placeKey[suggest(c)]]))).toEqual({ bogor: 'l.network', sukabumi: 'l.network', lampung: 'l.partner', semarang: 'l.capable', palembang: 'l.capable' });
  });
  it('gives two or three tips for every set of answers', () => {
    for (const q1 of 'abc') for (const q3 of 'abc') for (const q4 of 'abc') for (const q5 of 'abc') {
      const n = tipsFor({ q1, q3, q4, q5 }).length;
      expect(n >= 2 && n <= 3).toBe(true);
    }
  });
});
