
import type { Actions, PageServerLoad } from './$types';
import { redirect, fail } from '@sveltejs/kit';
import { Query } from 'node-appwrite';
import { sdb } from '$lib/server/appwrite';

import { PUBLIC_APPWRITE_DB_ID, PUBLIC_APPWRITE_PRODUCTS_COL_ID } from "$env/static/public";
const DB  = PUBLIC_APPWRITE_DB_ID;
const COL = PUBLIC_APPWRITE_PRODUCTS_COL_ID;

export const load: PageServerLoad = async ({ locals, url }) => {
  if (!locals.admin) throw redirect(303, '/admin/login');

  const page  = Number(url.searchParams.get('page') ?? '1');
  const limit = 20;
  const offset = (page - 1) * limit;

  const list = await sdb.listDocuments(DB, COL, [
    Query.orderDesc('$createdAt'),
    Query.limit(limit),
    Query.offset(offset)
  ]);

  return {
    page, limit,
    total: list.total,
    items: list.documents
  };
};

export const actions: Actions = {
  delete: async ({ locals, request }) => {
    if (!locals.admin) return fail(401, { message: 'Unauthorized' });
    const fd = await request.formData();
    const id = String(fd.get('id') ?? '');
    if (!id) return fail(400, { message: 'Missing id' });

    await sdb.deleteDocument(DB, COL, id);
    throw redirect(303, '/dashboard/products?deleted=1');
  }
};
