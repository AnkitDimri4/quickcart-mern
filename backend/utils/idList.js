// Is this a list of ids, the way a request sends them? Up to 500 of them, and only real ones.
module.exports = (list) =>
  Array.isArray(list) &&
  list.length > 0 &&
  list.length <= 500 &&
  list.every((id) => typeof id === "string" && /^[0-9a-f]{24}$/i.test(id));
