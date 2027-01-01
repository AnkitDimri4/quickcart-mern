// Finds things while you type. It works on a short list of everything in the shop (GET /api/v1/finds), so it answers at
// once. A word may be the beginning of a name, a brand, a kind or a tag, and a slip of the finger is forgiven.
import { CATEGORIES, categoryLabel } from "./catalog";

const ROWS = 6;
// Made from text, because the build would spell out every letter there is: 11 KB more for every visitor
const ACCENTS = new RegExp("\\p{M}", "gu");
const BETWEEN = new RegExp("[^\\p{L}\\p{N}]+", "u");
const plain = (text = "") => text.toLowerCase().normalize("NFKD").replace(ACCENTS, "");
const APOSTROPHE = /['\u2019]/g; // "captain's" is one word
const wordsIn = (text) => plain(text).replace(APOSTROPHE, "").split(BETWEEN).filter(Boolean);

// How many slips there are between what was typed and the beginning of a word: a letter too many, one missing, a wrong
// one, or two that changed places
const slips = (typed, word) => {
  let before = [];
  let last = Array.from({ length: word.length + 1 }, (_, j) => j);
  for (let i = 1; i <= typed.length; i++) {
    const row = [i];
    for (let j = 1; j <= word.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (typed[i - 1] === word[j - 1] ? 0 : 1));
      if (typed[i - 1] === word[j - 2] && typed[i - 2] === word[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = last;
    last = row;
  }
  return Math.min(...last);
};
const heard = (word) => word.replace(/ph/g, "f"); // people write what they hear: "hedfones"
const forgiven = ({ length }) => (length < 4 ? 0 : length < 7 ? 1 : 2);

// How well a word fits: 0 is best, and nothing under SLIPPED needed forgiveness
const SLIPPED = 20;
const fit = (typed, word) => {
  if (word.startsWith(typed)) return word === typed ? 0 : 1;
  if (typed.length > 2 && word.includes(typed)) return 4;
  const wrong = slips(heard(typed), heard(word));
  return wrong <= forgiven(typed) ? SLIPPED + wrong : Infinity;
};
const best = (typed, words) => Math.min(...words.map((word) => fit(typed, word)));
// Every word that was typed has to fit somewhere
const fits = (typed, groups) =>
  typed.reduce((sum, word) => sum + Math.min(...groups.map(([words, behind]) => behind + best(word, words))), 0);

// What somebody meant, when a word only fits with a slip: "hedfones" becomes "headphones"
const meant = (typed, groups) =>
  typed
    .map((word) => {
      const all = groups.flatMap(([words, behind]) => words.map((one) => ({ one, score: behind + fit(word, one) })));
      const { one, score } = all.reduce((a, b) => (b.score < a.score ? b : a));
      return score < SLIPPED ? word : one;
    })
    .join(" ");

// The list with its words taken apart once, and not again for every letter
export const ready = ({ products, collections = [] }) => ({
  products: products.map((product) => ({
    product,
    // A name counts more than a brand, and a brand more than a tag
    groups: [
      [wordsIn(product.name), 0],
      [wordsIn(product.brand), 3],
      [wordsIn(`${categoryLabel(product.category)} ${product.category}`), 5],
      [wordsIn((product.tags || []).join(" ")), 6],
    ],
  })),
  kinds: CATEGORIES.map(({ value, label }) => ({
    to: `/products?category=${value}`,
    name: label,
    count: products.filter(({ category }) => category === value).length,
    groups: [[wordsIn(`${label} ${value}`), 0]],
  })).filter(({ count }) => count),
  collections: collections.map(({ slug, name }) => ({ to: `/collections/${slug}`, name, groups: [[wordsIn(name), 0]] })),
});

const sorted = (list, typed) => {
  const all = list.map((one, i) => ({ one, i, score: fits(typed, one.groups) })).filter(({ score }) => score < Infinity);
  // Guesses are only shown when nothing fits as it was typed
  const sure = all.filter(({ score }) => score < SLIPPED);
  return (sure.length ? sure : all).sort((a, b) => a.score - b.score || a.i - b.i);
};

export const find = (list, text) => {
  const typed = wordsIn(text);
  if (!typed.length) return null;
  const products = sorted(list.products, typed);
  const places = [...sorted(list.kinds, typed), ...sorted(list.collections, typed)];
  const sure = products.some(({ score }) => score < SLIPPED);
  return {
    count: products.length,
    meant: products.length && !sure ? meant(typed, products[0].one.groups) : "",
    products: products.slice(0, ROWS).map(({ one }) => one.product),
    // Beside sure products, no guessed places
    places: places.filter(({ score }) => !sure || score < SLIPPED).slice(0, 3).map(({ one }) => one),
  };
};

// A name in pieces, so the typed letters can be marked: [["Halo ", false], ["Head", true], ["phones", false]]
export const pieces = (name, text) => {
  const letters = [...name];
  const flat = letters.map((letter) => plain(letter)[0] || letter);
  const on = flat.map(() => false);
  const at = (word, i) => flat.slice(i, i + word.length).join("") === word;
  wordsIn(text).forEach((word) => {
    const begins = flat.findIndex((_, i) => at(word, i) && (!i || BETWEEN.test(flat[i - 1].replace(APOSTROPHE, "s"))));
    const start = begins < 0 ? flat.findIndex((_, i) => at(word, i)) : begins;
    if (start >= 0) on.fill(true, start, start + word.length);
  });
  return letters.reduce((parts, letter, i) => {
    const last = parts[parts.length - 1];
    if (last?.[1] === on[i]) last[0] += letter;
    else parts.push([letter, on[i]]);
    return parts;
  }, []);
};
