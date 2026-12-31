// Small helpers for the back office. Days and times are the shop's, so India's, wherever the page is opened.
const DAY = 24 * 60 * 60 * 1000;
export const INDIA = 5.5 * 60 * 60 * 1000;

const inIndia = (options) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...options });
const day = inIndia({ weekday: "short", day: "numeric", month: "short" });
const date = inIndia({ day: "numeric", month: "short", year: "numeric" });
const moment = inIndia({ day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
const hour = inIndia({ hour: "numeric", hourCycle: "h23" });

export const dayText = (time) => day.format(new Date(time));
export const dateText = (time) => date.format(new Date(time));
export const momentText = (time) => moment.format(new Date(time));
export const hourNow = () => Number(hour.format(new Date()));

const dayNumber = (time) => Math.floor((new Date(time).getTime() + INDIA) / DAY);
export const daysSince = (time) => dayNumber(Date.now()) - dayNumber(time);

// Such as "Waiting 3 days"
export const waitText = (time) => {
  const days = daysSince(time);
  if (days < 1) return "Came in today";
  return days === 1 ? "Came in yesterday" : `Waiting ${days} days`;
};

// The end of the long order number, which is what people read out and scan
export const shortNumber = (id) => id.slice(-8).toUpperCase();

export const count = (number, one, more = `${one}s`) => `${number} ${number === 1 ? one : more}`;

// The steps of an order: the list it's under, and what comes next. There's no way back.
export const STEPS = {
  Processing: { list: "pack", next: "Shipped", button: "Mark as sent", ask: "Yes, it's sent", news: "is on its way" },
  Shipped: { list: "way", next: "Delivered", button: "Mark as delivered", ask: "Yes, it arrived", news: "has arrived" },
  Delivered: { list: "there" },
};

// How long something is still there if people go on buying it like in the last 30 days
export const lastsText = (stock, sold) => {
  if (!stock) return "Sold out";
  const days = Math.max(1, Math.round((stock / sold) * 30));
  if (!sold || days > 60) return `${stock} left`;
  return `${stock} left, for about ${days < 14 ? count(days, "day") : `${Math.round(days / 7)} weeks`}`;
};

export const things = ({ orderItems }) => orderItems.reduce((sum, { quantity }) => sum + quantity, 0);
export const customer = ({ user }) => user?.name || "A closed account";
