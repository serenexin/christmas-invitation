// Where RSVPs live: a private Vercel Blob store when connected, a local folder otherwise.
import { mkdir, readFile, readdir, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

const PREFIX = 'rsvps/';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const isId = (id) => typeof id === 'string' && UUID.test(id);

// What the host has already bought: one small list beside the RSVPs.
const BOUGHT = 'state/bought.json';

const blobStore = {
  async bought() {
    const { get } = await import('@vercel/blob');
    try {
      const found = await get(BOUGHT, { access: 'private', useCache: false });
      return found?.statusCode === 200 ? new Response(found.stream).json() : [];
    } catch (error) {
      if (error?.name === 'BlobNotFoundError') return [];
      throw error;
    }
  },
  async setBought(names) {
    const { put } = await import('@vercel/blob');
    await put(BOUGHT, JSON.stringify(names), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
  },
  async save(record) {
    const { put } = await import('@vercel/blob');
    await put(`${PREFIX}${record.id}.json`, JSON.stringify(record), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
    });
  },
  async get(id) {
    const { get } = await import('@vercel/blob');
    // Skip the CDN copy so an edit is visible straight away.
    const found = await get(`${PREFIX}${id}.json`, { access: 'private', useCache: false });
    return found?.statusCode === 200 ? new Response(found.stream).json() : null;
  },
  async ids() {
    const { list } = await import('@vercel/blob');
    const { blobs } = await list({ prefix: PREFIX, limit: 1000 });
    return blobs.map((blob) => blob.pathname.slice(PREFIX.length, -'.json'.length));
  },
};

const DATA_DIR = path.resolve(process.env.DATA_DIR || '.data');
const BOUGHT_FILE = path.join(DATA_DIR, 'state', 'bought.json');

const fileStore = {
  async bought() {
    try {
      return JSON.parse(await readFile(BOUGHT_FILE, 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw error;
    }
  },
  async setBought(names) {
    await mkdir(path.dirname(BOUGHT_FILE), { recursive: true });
    await writeFile(BOUGHT_FILE, JSON.stringify(names));
  },
  async save(record) {
    await mkdir(DATA_DIR, { recursive: true });
    const file = path.join(DATA_DIR, `${record.id}.json`);
    await writeFile(`${file}.tmp`, JSON.stringify(record, null, 2));
    await rename(`${file}.tmp`, file);
  },
  async get(id) {
    try {
      return JSON.parse(await readFile(path.join(DATA_DIR, `${id}.json`), 'utf8'));
    } catch (error) {
      if (error.code === 'ENOENT') return null;
      throw error;
    }
  },
  async ids() {
    try {
      const files = await readdir(DATA_DIR);
      return files.filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -'.json'.length));
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw error;
    }
  },
};

function store() {
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) return blobStore;
  if (process.env.VERCEL) throw new Error('Connect a private Vercel Blob store to this project.');
  return fileStore;
}

export const getBought = () => store().bought();

export const saveBought = (names) => store().setBought(names);

export const saveRsvp = (record) => store().save(record);

export const getRsvp = async (id) => (isId(id) ? store().get(id) : null);

export const countRsvps = async () => (await store().ids()).length;

export async function listRsvps() {
  const ids = (await store().ids()).filter(isId);
  const records = await Promise.all(ids.map((id) => store().get(id)));
  return records.filter(Boolean).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
