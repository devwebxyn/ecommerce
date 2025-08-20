import type { Actions, PageServerLoad } from './$types';
import { redirect, error, fail } from '@sveltejs/kit';
import { sdb } from '$lib/server/appwrite';

const DB  = process.env.PUBLIC_APPWRITE_DB_ID!;
const COL = process.env.PUBLIC_APPWRITE_PRODUCTS_COL_ID!;

export const load: PageServerLoad = async ({ locals, params }) => {
  if (!locals.admin) throw redirect(303, '/admin/login');
  try {
    const doc = await sdb.getDocument(DB, COL, params.id);
    return { doc };
  } catch {
    throw error(404, 'Product not found');
  }
};

export const actions: Actions = {
  save: async ({ locals, request, params }) => {
    if (!locals.admin) return fail(401, { message: 'Unauthorized' });
    const fd = await request.formData();

    const payload: Record<string, any> = {
      name: fd.get('name'),
      price: Number(fd.get('price') ?? 0),
      stock: Number(fd.get('stock') ?? 0),
      slug: String(fd.get('slug') ?? ''),
      description: fd.get('description')
    };

    // bersihkan undefined/empty optional
    for (const k of Object.keys(payload)) {
      const v = payload[k];
      if (v === null || v === undefined || (typeof v === 'string' && v.trim() === '')) delete payload[k];
    }

    await sdb.updateDocument(DB, COL, params.id, payload);
    throw redirect(303, '/dashboard/products?updated=1');
  }
};
