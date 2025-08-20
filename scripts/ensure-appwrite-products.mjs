import 'dotenv/config';
import { Client, Databases } from 'node-appwrite';

const need = [
  'PUBLIC_APPWRITE_ENDPOINT',
  'PUBLIC_APPWRITE_PROJECT_ID',
  'APPWRITE_API_KEY',
  'PUBLIC_APPWRITE_DB_ID',
  'PUBLIC_APPWRITE_PRODUCTS_COL_ID'
];
for (const k of need) {
  if (!process.env[k]) {
    console.error(`Missing env: ${k}`);
    process.exit(1);
  }
}

const client = new Client()
  .setEndpoint(process.env.PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);
const DB = process.env.PUBLIC_APPWRITE_DB_ID;
const COL = process.env.PUBLIC_APPWRITE_PRODUCTS_COL_ID;

// helper ignore 409
async function tryCreate(promise) {
  try { return await promise; } catch (e) { if (e?.code !== 409) throw e; }
}

async function ensureAttributes() {
  // name: string(150), price: integer >= 0, stock: integer >= 0
  await tryCreate(databases.createStringAttribute(DB, COL, 'name', 150, true));
  await tryCreate(databases.createIntegerAttribute(DB, COL, 'price', true, 0)); // kalau mau desimal, ganti ke createFloatAttribute
  await tryCreate(databases.createIntegerAttribute(DB, COL, 'stock', true, 0));
  await tryCreate(databases.createStringAttribute(DB, COL, 'description', 5000, false));
  await tryCreate(databases.createBooleanAttribute(DB, COL, 'isPublished', true));
  await tryCreate(databases.createStringAttribute(DB, COL, 'imageFileId', 128, false));
}

async function waitAvailable(maxTries = 30) {
  for (let i = 0; i < maxTries; i++) {
    const col = await databases.getCollection(DB, COL);
    const pending = (col.attributes ?? []).filter(a => a.status && a.status !== 'available');
    if (pending.length === 0) return;
    await new Promise(r => setTimeout(r, 1000)); // 1s
  }
  console.warn('Attributes may still be building; try again shortly.');
}

async function ensureIndexes() {
  await tryCreate(databases.createIndex(DB, COL, 'idx_products_name', 'fulltext', ['name']));
  await tryCreate(databases.createIndex(DB, COL, 'idx_products_published', 'key', ['isPublished'], ['asc']));
}

(async () => {
  console.log('Ensuring attributes…');
  await ensureAttributes();
  console.log('Waiting for attributes to become available…');
  await waitAvailable();
  console.log('Ensuring indexes…');
  await ensureIndexes();
  console.log('✓ Products collection is ready.');
})();
