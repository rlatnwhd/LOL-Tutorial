const initial = 'r R s e E f a q Q t T d w W c z x v g'.split(' ');
const medial = 'k o i O j p u P h hk ho hl y n nj np nl b m ml l'.split(' ');
const final = '- r R rt s sw sg e f fr fa fq ft fx fv fg a q qt t T d w c z x v g'.split(' ');
const compact = (text) => text.normalize('NFC').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();

export function koreanKeys(text) {
  return Array.from(text.normalize('NFC'), (letter) => {
    const code = letter.codePointAt(0) - 0xac00;
    if (code < 0 || code >= 11172) return letter;
    return initial[Math.floor(code / 588)] + medial[Math.floor(code / 28) % 21]
      + (code % 28 ? final[code % 28] : '');
  }).join('');
}

function oneEditAway(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) return oneEditAway(b, a);
  let index = 0;
  while (index < a.length && a[index] === b[index]) index++;
  if (a.length < b.length) return a.slice(index) === b.slice(index + 1);
  return a.slice(index + 1) === b.slice(index + 1)
    || (a[index] === b[index + 1] && a[index + 1] === b[index]
      && a.slice(index + 2) === b.slice(index + 2));
}

function matchScore(query, value, minLength) {
  if (value === query) return 0;
  if (value.startsWith(query)) return 1;
  if (value.includes(query)) return 2;
  if (query.length >= minLength && oneEditAway(query, value)) return 3;
  return Infinity;
}

export function searchChampions(champions, input) {
  const query = compact(input);
  const latin = /^[a-z0-9]+$/.test(query);
  const matches = [];
  for (const champion of champions) {
    const name = compact(champion.name);
    const score = !query ? 0 : latin
      ? Math.min(matchScore(query, compact(champion.id), 4), matchScore(query, compact(koreanKeys(name)), 5))
      : matchScore(query, name, 3);
    if (Number.isFinite(score)) matches.push({ champion, score });
  }
  const best = Math.min(...matches.map(({ score }) => score));
  return matches.filter(({ score }) => score < 3 || best === 3)
    .sort((a, b) => a.score - b.score).map(({ champion }) => champion);
}
