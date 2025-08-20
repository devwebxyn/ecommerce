// scripts/ensure-appwrite-reviews.mjs
import 'dotenv/config';
import { Client, Databases, Storage, Permission, Role } from 'node-appwrite';

const need = [
  'PUBLIC_APPWRITE_ENDPOINT',
  'PUBLIC_APPWRITE_PROJECT_ID',
  'APPWRITE_API_KEY',
  'PUBLIC_APPWRITE_DB_ID',
  'PUBLIC_APPWRITE_REVIEWS_COL_ID',
  'PUBLIC_APPWRITE_REVIEWS_BUCKET_ID'
];
for (const k of need) if (!process.env[k]) { console.error('Missing env:', k); process.exit(1); }

const client = new Client()
  .setEndpoint(process.env.PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const db = new Databases(client);
const st = new Storage(client);

const DB     = process.env.PUBLIC_APPWRITE_DB_ID;
const COL    = process.env.PUBLIC_APPWRITE_REVIEWS_COL_ID;   // e.g. "reviews"
const BUCKET = process.env.PUBLIC_APPWRITE_REVIEWS_BUCKET_ID; // e.g. "reviews_media"

// setting bucket
const PERMS = [ Permission.read(Role.any()), Permission.create(Role.any()) ];
const FILE_SECURITY   = true;        // pakai permissions per file
const ENABLED         = true;        // bucket aktif
const MAX_FILE_SIZE   = 10 * 1024 * 1024; // 10MB
const ALLOWED_EXTS    = ['jpg','jpeg','png','webp','mp4','mov','avi'];
const COMPRESSION     = 'none';      // 'none' | 'gzip'
const ENCRYPTION      = true;        // aktifkan encryption
const ANTIVIRUS       = false;       // set true hanya jika service antivirus di server aktif

async function tryRun(p){ try { return await p; } catch(e){ if (e?.code !== 409) throw e; } }

(async () => {
  // 1) Collection "reviews" (document-level permissions enabled)
  await tryRun(db.createCollection(DB, COL, COL, [
    Permission.read(Role.any()),
    Permission.create(Role.any())
  ], true)); // documentSecurity = true

  // attributes
  await tryRun(db.createStringAttribute (DB, COL, 'productId', 64, true));
  await tryRun(db.createStringAttribute (DB, COL, 'name', 80, true));
  await tryRun(db.createIntegerAttribute(DB, COL, 'rating', true, 1, 5));
  await tryRun(db.createStringAttribute (DB, COL, 'comment', 5000, true));
  await tryRun(db.createBooleanAttribute(DB, COL, 'isApproved', true));
  await tryRun(db.createStringAttribute (DB, COL, 'images', 256, false, undefined, true)); // array
  await tryRun(db.createStringAttribute (DB, COL, 'videos', 256, false, undefined, true)); // array

  await tryRun(db.createIndex(DB, COL, 'by_product',  'key', ['productId'], ['asc']));
  await tryRun(db.createIndex(DB, COL, 'by_approved', 'key', ['isApproved'], ['asc']));

  // 2) Bucket "reviews_media"
  try {
    await st.createBucket(
      BUCKET,
      BUCKET,
      PERMS,
      FILE_SECURITY,
      ENABLED,
      MAX_FILE_SIZE,
      ALLOWED_EXTS,
      COMPRESSION,
      ENCRYPTION,
      ANTIVIRUS
    );
  } catch (e) {
    if (e?.code !== 409) throw e; // kalau bukan "sudah ada", teruskan error
    // sudah ada -> sinkronkan setting
    await st.updateBucket(
      BUCKET,
      BUCKET,
      PERMS,
      FILE_SECURITY,
      ENABLED,
      MAX_FILE_SIZE,
      ALLOWED_EXTS,
      COMPRESSION,
      ENCRYPTION,
      ANTIVIRUS
    );
  }

  console.log('✓ reviews collection & bucket ready');
})();
