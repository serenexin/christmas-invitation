import { LIMITS } from '../lib/menu.js';
import { json, sameSecret } from '../lib/secure.js';
import { getBought, listRsvps, saveBought } from '../lib/store.js';

const isHost = (request) => {
  const key = (request.headers.get('authorization') || '').replace(/^Bearer /, '');
  return Boolean(process.env.HOST_KEY && key && sameSecret(key, process.env.HOST_KEY));
};
const locked = () => json({ error: 'This page needs the host link.' }, 401);

export async function GET(request) {
  if (!isHost(request)) return locked();
  try {
    const [records, bought] = await Promise.all([listRsvps(), getBought()]);
    return json({ guests: records.map(({ tokenHash, ...guest }) => guest), bought });
  } catch (error) {
    console.error('host failed:', error.message);
    return json({ error: 'Could not load the guest list. Please try again.' }, 500);
  }
}

// The host ticks an item as bought, or unticks it.
export async function POST(request) {
  if (!isHost(request)) return locked();
  try {
    const body = await request.json().catch(() => null);
    const item = typeof body?.item === 'string' ? body.item.trim().toLowerCase().slice(0, LIMITS.item) : '';
    if (!item || typeof body.bought !== 'boolean') return json({ error: 'Say which item, and whether it is bought.' }, 400);
    const others = (await getBought()).filter((name) => name !== item);
    const bought = body.bought ? [...others, item] : others;
    await saveBought(bought);
    return json({ bought });
  } catch (error) {
    console.error('host tick failed:', error.message);
    return json({ error: 'Could not save that. Please try again.' }, 500);
  }
}
