// scripts/migrate.ts
// Jalankan: npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/migrate.ts
import 'dotenv/config';
import {
  Client,
  Databases,
  Storage,
  Permission,
  Role,
  Query
} from 'node-appwrite';
import bcrypt from 'bcryptjs';

// ===== ENV =====
const endpoint    = process.env.PUBLIC_APPWRITE_ENDPOINT!;
const project     = process.env.PUBLIC_APPWRITE_PROJECT_ID!;
const apiKey      = process.env.APPWRITE_API_KEY!;
const dbId        = process.env.PUBLIC_APPWRITE_DB_ID!;
const colProducts = process.env.PUBLIC_APPWRITE_PRODUCTS_COL_ID!;
const colAdmins   = process.env.APPWRITE_ADMINS_COL_ID!;
const bucketId    = process.env.PUBLIC_APPWRITE_BUCKET_ID!;

if (!endpoint || !project || !apiKey || !dbId || !colProducts || !colAdmins || !bucketId) {
  throw new Error('Missing one or more required ENV vars');
}

// ===== INIT =====
const client  = new Client().setEndpoint(endpoint).setProject(project).setKey(apiKey);
const db      = new Databases(client);
const storage = new Storage(client);

// ===== HELPERS =====
async function ensureDatabase(databaseId: string, name: string) {
  try { await db.get(databaseId); }
  catch { await db.create(databaseId, name); }
}

async function ensureCollection(
  databaseId: string,
  collectionId: string,
  name: string,
  documentSecurity = true
) {
  try { await db.getCollection(databaseId, collectionId); }
  catch {
    await db.createCollection(
      databaseId,
      collectionId,
      name,
      [Permission.read(Role.any())], // katalog publik: read:any
      documentSecurity
    );
  }
}

type Attr =
  | { kind: 'string';  key: string; size: number; required?: boolean }
  | { kind: 'integer'; key: string; required?: boolean }
  | { kind: 'float';   key: string; required?: boolean }
  | { kind: 'boolean'; key: string; required?: boolean };

async function ensureAttributes(databaseId: string, collectionId: string, attrs: Attr[]) {
  const existing = await db.listAttributes(databaseId, collectionId);
  const have = new Set(existing.attributes.map((a: any) => a.key as string));

  for (const a of attrs) {
    if (have.has(a.key)) continue;
    if (a.kind === 'string') {
      await db.createStringAttribute(databaseId, collectionId, a.key, a.size, !!a.required);
    } else if (a.kind === 'integer') {
      await db.createIntegerAttribute(databaseId, collectionId, a.key, !!a.required);
    } else if (a.kind === 'float') {
      await db.createFloatAttribute(databaseId, collectionId, a.key, !!a.required);
    } else if (a.kind === 'boolean') {
      await db.createBooleanAttribute(databaseId, collectionId, a.key, !!a.required);
    }
  }

  // tunggu siap (status = 'available')
  let ready = false, tries = 0;
  while (!ready && tries < 30) {
    const cur = await db.listAttributes(databaseId, collectionId);
    ready = cur.attributes.every((x: any) => x.status === 'available');
    if (!ready) { await new Promise(r => setTimeout(r, 500)); tries++; }
  }
}

// NB: sebagian versi SDK mendeklarasikan type IndexType internal.
// Supaya kompatibel lintas versi, kita pakai literal + cast ke any saat createIndex.
type IndexKind = 'key' | 'fulltext' | 'unique' | 'spatial';

async function ensureIndex(
  databaseId: string,
  collectionId: string,
  key: string,
  type: IndexKind,
  attributes: string[],
  orders?: ('ASC' | 'DESC')[]
) {
  const list = await db.listIndexes(databaseId, collectionId);
  const exists = list.indexes.some((i: any) => i.key === key);
  if (!exists) {
    await db.createIndex(databaseId, collectionId, key, type as any, attributes, orders as any);
  }
}

async function ensureBucket(bucket: string, name: string) {
  try { await storage.getBucket(bucket); }
  catch {
    await storage.createBucket(
      bucket,
      name,
      [Permission.read(Role.any())], // file publik
      true,  // fileSecurity
      true   // enabled
      // biarkan parameter lain default agar kompatibel
    );
  }
}

async function upsertAdmin(email: string, password: string) {
  const res = await db.listDocuments(dbId, colAdmins, [Query.equal('email', email)]);
  if (res.total === 0) {
    const passwordHash = await bcrypt.hash(password, 10);
    await db.createDocument(
      dbId,
      colAdmins,
      email.replace(/[^a-z0-9]/gi, '-'),
      { email, passwordHash, role: 'superadmin' },
      [Permission.read(Role.any())]
    );
  }
}

// ===== RUN MIGRATION =====
async function main() {
  console.log('> Ensuring Database...');
  await ensureDatabase(dbId, 'Virello DB');

  console.log('> Ensuring Collections...');
  await ensureCollection(dbId, colProducts, 'products', true);
  await ensureCollection(dbId, colAdmins,   'admins',   true);

  console.log('> Ensuring Attributes (products)...');
  await ensureAttributes(dbId, colProducts, [
    { kind:'string',  key:'name',         size:256, required:true },
    { kind:'integer', key:'price',                     required:true },
    { kind:'string',  key:'image',        size:1024 },
    { kind:'string',  key:'imageId',      size:64 },
    { kind:'integer', key:'discount' },
    { kind:'float',   key:'rating' },
    { kind:'integer', key:'sold' },
    { kind:'boolean', key:'freeShipping' },
    { kind:'boolean', key:'isPublished',              required:true },
  ]);

  console.log('> Ensuring Attributes (admins)...');
  await ensureAttributes(dbId, colAdmins, [
    { kind:'string', key:'email',        size:190, required:true },
    { kind:'string', key:'passwordHash', size:120, required:true },
    { kind:'string', key:'role',         size:32,  required:true },
  ]);

  console.log('> Ensuring Indexes...');
  await ensureIndex(dbId, colProducts, 'idx_products_search_name', 'fulltext', ['name']);
  await ensureIndex(
    dbId,
    colProducts,
    'idx_products_published_created',
    'key',
    ['isPublished', '$createdAt'],
    ['DESC', 'DESC']
  );
  await ensureIndex(dbId, colAdmins, 'idx_admins_email_unique', 'unique', ['email']);

  console.log('> Ensuring Bucket...');
  await ensureBucket(bucketId, 'virello-assets');

  console.log('> Seeding admin (if missing)...');
  await upsertAdmin('samuelindrabastian@gmail.com', 'samuelindra123');

  // --- Summary
  const pAttrs = await db.listAttributes(dbId, colProducts);
  const aAttrs = await db.listAttributes(dbId, colAdmins);
  const admins = await db.listDocuments(dbId, colAdmins);

  console.log('\n--- MIGRATION CHECK ---');
  console.log('Product attributes:', pAttrs.attributes.map((a:any)=>a.key));
  console.log('Admin attributes  :', aAttrs.attributes.map((a:any)=>a.key));
  console.log('Admins            :', admins.documents.map((d:any)=>d.email));
  console.log('All done ✔');
}

main().catch((err) => {
  console.error('Migration failed:', err?.message || err);
  process.exit(1);
});
