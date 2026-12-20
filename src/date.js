// Sanani telefonning mahalliy vaqti bo'yicha "YYYY-MM-DD" ko'rinishida beradi.
// (toISOString() UTC beradi va Toshkentda ertalab 5 gacha oldingi kunni ko'rsatadi.)
export function dayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}
