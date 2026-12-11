// Night and seasons from the real clock and calendar (local time).

/**
 * How dark it is, 0 (day) .. 1 (night). Dusk from 18:00 to 21:00, night until
 * 05:00, dawn until 07:00. Changes smoothly, minute by minute.
 */
export function nightness(date = new Date()) {
  const h = date.getHours() + date.getMinutes() / 60;
  if (h >= 21 || h < 5) return 1;
  if (h >= 18) return (h - 18) / 3; // dusk
  if (h < 7) return 1 - (h - 5) / 2; // dawn
  return 0;
}

/** 'winter' | 'spring' | 'summer' | 'autumn' by month (northern hemisphere). */
export function seasonOf(date = new Date()) {
  const m = date.getMonth(); // 0 = January
  if (m === 11 || m <= 1) return 'winter';
  if (m <= 4) return 'spring';
  if (m <= 7) return 'summer';
  return 'autumn';
}
