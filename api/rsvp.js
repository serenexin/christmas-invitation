import { randomBytes, randomUUID } from 'node:crypto';
import { cleanRsvp, summarise } from '../lib/rsvp.js';
import { json, sameSecret, sha256 } from '../lib/secure.js';
import { countRsvps, getBought, getRsvp, listRsvps, saveRsvp } from '../lib/store.js';

const MAX_BODY = 4096;
const MAX_RECORDS = 150;
// New records stay tight. Edits get more room, because every note on the board is one edit.
const WRITES_PER_MINUTE = { new: 10, edit: 40 };
const SUMMARY_TTL = 5000;
const writes = new Map();
let wall = { at: 0, body: null };

// Every reader inside the window shares one read of the store, whatever address they used.
async function summary({ fresh = false } = {}) {
  if (fresh || !wall.body || Date.now() - wall.at > SUMMARY_TTL) {
    wall = { at: Date.now(), body: summarise(...(await Promise.all([listRsvps(), getBought()]))) };
  }
  return wall.body;
}

// Best effort: each warm server instance keeps its own count.
function tooFast(request, kind) {
  const ip = `${kind} ${request.headers.get('x-real-ip') || 'local'}`;
  const now = Date.now();
  for (const [key, times] of writes) {
    if (now - times.at(-1) > 60_000) writes.delete(key);
  }
  const recent = (writes.get(ip) || []).filter((time) => now - time < 60_000);
  if (recent.length >= WRITES_PER_MINUTE[kind]) return true;
  writes.set(ip, [...recent, now]);
  return false;
}

async function readBody(request) {
  if (Number(request.headers.get('content-length')) > MAX_BODY) return { status: 413 };
  const raw = await request.text();
  if (Buffer.byteLength(raw) > MAX_BODY) return { status: 413 };
  try {
    const body = JSON.parse(raw);
    return body && typeof body === 'object' && !Array.isArray(body) ? { body } : { status: 400 };
  } catch {
    return { status: 400 };
  }
}

const failed = (error) => {
  console.error('rsvp failed:', error.message);
  return json({ error: 'The kitchen is a little busy. Please try again.' }, 500);
};

export async function GET() {
  try {
    return json(await summary(), 200, { 'Cache-Control': 's-maxage=5' });
  } catch (error) {
    return failed(error);
  }
}

export async function POST(request) {
  try {
    const { body, status } = await readBody(request);
    if (!body) return json({ error: 'That did not come through properly. Please try again.' }, status);
    if (body.website) return json({ ok: true });
    if (tooFast(request, body.id ? 'edit' : 'new')) return json({ error: 'Slow down a little, then try again in a minute.' }, 429);

    const now = new Date().toISOString();
    if (body.id) {
      const existing = await getRsvp(body.id);
      if (!existing || !sameSecret(sha256(body.editToken), existing.tokenHash)) {
        return json({ error: 'We could not match this to your earlier answers.' }, 403);
      }
      // An edit keeps what it does not mention, so the board cannot wipe earlier answers.
      const { pax, soup, avoid } = existing;
      const { value, error } = cleanRsvp({ pax, soup, avoid, ...body });
      if (error) return json({ error }, 400);
      await saveRsvp({ ...existing, ...value, updatedAt: now });
      return json({ id: existing.id, editToken: body.editToken, summary: await summary({ fresh: true }) });
    }

    const { value, error } = cleanRsvp(body);
    if (error) return json({ error }, 400);
    if ((await countRsvps()) >= MAX_RECORDS) {
      return json({ error: 'The guest list is full. Please message the host directly.' }, 429);
    }
    const id = randomUUID();
    const editToken = randomBytes(32).toString('hex');
    await saveRsvp({ id, tokenHash: sha256(editToken), ...value, createdAt: now, updatedAt: now });
    return json({ id, editToken, summary: await summary({ fresh: true }) }, 201);
  } catch (error) {
    return failed(error);
  }
}
