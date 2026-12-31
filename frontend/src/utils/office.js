// Small helpers for the back office. Days and times are the shop's, so India's, wherever the page is opened.
const DAY = 24 * 60 * 60 * 1000;
export const INDIA = 5.5 * 60 * 60 * 1000;

const inIndia = (options) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...options });
const day = inIndia({ weekday: "short", day: "numeric", month: "short" });
const moment = inIndia({ day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
const hour = inIndia({ hour: "numeric", hourCycle: "h23" });

export const dayText = (time) => day.format(new Date(time));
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
