// Din ki gadhna (day calculation) India time (IST = +330 min) ke hisaab se hoti hai.
// Apna timezone alag ho to .env mein TZ_OFFSET_MINUTES badal sakte hain.
const offsetMs = () => parseInt(process.env.TZ_OFFSET_MINUTES || '330', 10) * 60000;

const startOfDay = (date = new Date()) => {
  const t = date.getTime() + offsetMs();
  return new Date(Math.floor(t / 86400000) * 86400000 - offsetMs());
};

const addDays = (date, n) => new Date(date.getTime() + n * 86400000);

// "2026-11-28" jaisa key
const dayKey = (date) => new Date(new Date(date).getTime() + offsetMs()).toISOString().slice(0, 10);

module.exports = { startOfDay, addDays, dayKey };
