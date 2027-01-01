// Counts tries, so nobody can go through passwords one by one, fill somebody's mailbox or make accounts without end.
// The counts are kept in memory: the shop runs on one server, and starting over after a restart does no harm.
const WINDOW = 15 * 60 * 1000;
const tries = new Map();
const short = (key) => key.slice(0, 300); // an email can be up to 254 letters, and nobody gets to store a book here

const tooMany = (key, most) => {
  const found = tries.get(short(key));
  return Boolean(found) && found.until > Date.now() && found.count >= most;
};

const countTry = (who) => {
  const key = short(who);
  const now = Date.now();
  if (tries.size > 5000) for (const [old, { until }] of tries) if (until < now) tries.delete(old);
  const found = tries.get(key);
  if (found?.until > now) found.count++;
  else tries.set(key, { count: 1, until: now + WINDOW });
};

const forgetTries = (key) => tries.delete(short(key));

module.exports = { tooMany, countTry, forgetTries };
