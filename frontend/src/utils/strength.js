export const LEAST = 8; // the server asks for this many characters

const KNOWN = /pass(word)?|qwerty|asdf|letmein|welcome|iloveyou|admin|login|secret|quickcart|india|dragon|monkey|cricket|football|love|test/g;
const LOOKS_LIKE = { "@": "a", 4: "a", 0: "o", 1: "i", "!": "i", 3: "e", $: "s", 5: "s", 7: "t" };
const KINDS = [[/[a-z]/, 26], [/[A-Z]/, 26], [/\d/, 10], [/[^a-zA-Z\d]/, 33]];
const WORDS = ["", "Easy to guess", "Fine", "Strong", "Very strong"];

// How hard a password is to guess, from 0 to 4. Well-known words, and steps like 1234 or aaaa, hardly count.
export const strength = (password) => {
  const missing = LEAST - password.length;
  if (missing > 0) return { score: 0, word: password ? `${missing} more to go` : `${LEAST} characters or more` };

  let rest = password.toLowerCase();
  const letters = rest.replace(/[@4013!$57]/g, (sign) => LOOKS_LIKE[sign]);
  for (const { 0: word, index } of letters.matchAll(KNOWN)) {
    rest = rest.slice(0, index) + " ".repeat(word.length) + rest.slice(index + word.length);
  }

  let count = 0;
  let last;
  for (let i = 0; i < rest.length; i++) {
    const step = i ? rest.charCodeAt(i) - rest.charCodeAt(i - 1) : null;
    if (step !== last || Math.abs(step) > 1) count++;
    last = step;
  }

  const signs = KINDS.reduce((sum, [kind, many]) => sum + (kind.test(password) ? many : 0), 0);
  const bits = count * Math.log2(signs);
  const score = 1 + [38, 58, 80].filter((limit) => bits >= limit).length;
  return { score, word: WORDS[score] };
};
