// Counts tries, so nobody can go through passwords one by one or fill somebody's mailbox.
// The counts are kept in memory: the shop runs on one server, and starting over after a restart does no harm.
const WINDOW = 15 * 60 * 1000;
const tries = new Map();

const tooMany = (key, most) => {
  const found = tries.get(key);
  return Boolean(found) && found.until > Date.now() && found.count >= most;
};

const countTry = (key) => {
  const now = Date.now();
  if (tries.size > 5000) for (const [old, { until }] of tries) if (until < now) tries.delete(old);
  const found = tries.get(key);
  if (found?.until > now) found.count++;
  else tries.set(key, { count: 1, until: now + WINDOW });
};

const forgetTries = (key) => tries.delete(key);

module.exports = { tooMany, countTry, forgetTries };
