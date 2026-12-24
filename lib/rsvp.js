// Turns whatever arrives into a clean RSVP, and a list of RSVPs into the public summary.
import { LIMITS, SOUPS } from './menu.js';

const text = (value, max) =>
  typeof value === 'string'
    ? Array.from(value.replace(/[\p{Cc}\u202A-\u202E\u2066-\u2069]/gu, ' ').replace(/\s+/g, ' ').trim())
        .slice(0, max)
        .join('')
    : '';

export function cleanRsvp(body) {
  const name = text(body.name, LIMITS.name);
  if (!name) return { error: 'Please tell us your name.' };
  if (typeof body.coming !== 'boolean') return { error: 'Please tell us if you are coming.' };
  if (!body.coming) {
    return { value: { name, coming: false, pax: 0, soup: null, picks: [], avoid: '' } };
  }
  if (!Object.hasOwn(SOUPS, String(body.soup))) return { error: 'Please pick your soup team.' };

  const pax = Math.min(LIMITS.pax, Math.max(1, Math.round(Number(body.pax)) || 1));
  const seen = new Set();
  const picks = (Array.isArray(body.picks) ? body.picks : [])
    .map((item) => text(item, LIMITS.item))
    .filter((item) => item && !seen.has(item.toLowerCase()) && seen.add(item.toLowerCase()))
    .slice(0, LIMITS.items);
  return {
    value: {
      name,
      coming: true,
      pax,
      soup: body.soup,
      picks,
      avoid: text(body.avoid, LIMITS.avoid),
    },
  };
}

// Everything guests added, same item spelled in any case counted once, most wanted first.
export function tally(guests) {
  const items = new Map();
  for (const guest of guests) {
    for (const pick of guest.picks || []) {
      const key = pick.toLowerCase();
      if (!items.has(key)) items.set(key, { name: pick, count: 0, by: [] });
      const item = items.get(key);
      item.count += 1;
      item.by.push(guest.name.split(' ')[0]);
    }
  }
  return [...items.values()].sort((a, b) => b.count - a.count);
}

export function summarise(records, bought = []) {
  const guests = records.filter((r) => r.coming);
  const soups = { mushroom: 0, vegetable: 0, both: 0 };
  for (const guest of guests) soups[guest.soup] += 1;
  return {
    count: guests.length,
    pax: guests.reduce((sum, g) => sum + g.pax, 0),
    // Items and counts only: who asked for what stays on the host page.
    picks: tally(guests).map(({ name, count }) => ({ name, count, bought: bought.includes(name.toLowerCase()) })),
    soups,
  };
}
