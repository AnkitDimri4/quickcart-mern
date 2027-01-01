// A look around without an account. Meanwhile the whole shop runs in this browser tab: desk.js answers every request in the
// server's place, with orders and people that are made up. Nothing is sent anywhere, so nobody can see or change
// anything real. A reload starts it from the beginning.
const KEY = "looking-around";

// When they came in, or 0
export const lookingSince = () => Number(sessionStorage.getItem(KEY)) || 0;
export const startLooking = () => sessionStorage.setItem(KEY, Date.now());
export const stopLooking = () => sessionStorage.removeItem(KEY);

export const askTheDesk = async (request) => (await import("./desk")).default(request);
