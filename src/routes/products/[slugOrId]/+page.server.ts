import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { Query } from 'node-appwrite';
import { sdb } from '$lib/server/appwrite';

const DB  = process.env.PUBLIC_APPWRITE_DB_ID!;
const COL = process.env.PUBLIC_APPWRITE_PRODUCTS_COL_ID!;

export const load: PageServerLoad = async ({ params }) => {
  const key = params.slugOrId;

  // 1) coba sebagai ID langsung
  try {
    const byId = await sdb.getDocument(DB, COL, key);
    return { product: byId };
  } catch {}

  // 2) coba sebagai slug
  const q = await sdb.listDocuments(DB, COL, [Query.equal('slug', key), Query.limit(1)]);
  if (q.total > 0) return { product: q.documents[0] };

  throw error(404, 'Product not found');
};
