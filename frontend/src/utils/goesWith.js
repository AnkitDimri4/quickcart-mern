// Things that go with the chosen ones, because they share search words with them. A rare word says more than one that
// half the shop has.
export const goesWith = (chosen, others, most = 6) => {
  const times = new Map();
  [...chosen, ...others].forEach(({ tags = [] }) => tags.forEach((word) => times.set(word, (times.get(word) || 0) + 1)));
  const words = new Set(chosen.flatMap(({ tags = [] }) => tags));
  const shared = ({ tags = [] }) => tags.reduce((sum, word) => sum + (words.has(word) ? 1 / times.get(word) : 0), 0);

  return others
    .map((one) => [one, shared(one)])
    .filter(([, much]) => much > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, most)
    .map(([one]) => one);
};
