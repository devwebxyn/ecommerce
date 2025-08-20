
import type { Actions, PageServerLoad } from "./$types";
import { redirect, fail } from "@sveltejs/kit";
import { ID, Query, Permission, Role } from "node-appwrite";
import { sdb, sstorage } from "$lib/server/appwrite";
import {
  PUBLIC_APPWRITE_DB_ID,
  PUBLIC_APPWRITE_PRODUCTS_COL_ID,
  PUBLIC_APPWRITE_BUCKET_ID,
  PUBLIC_APPWRITE_ENDPOINT,
  PUBLIC_APPWRITE_PROJECT_ID
} from "$env/static/public";

const DB  = PUBLIC_APPWRITE_DB_ID;
const COL = PUBLIC_APPWRITE_PRODUCTS_COL_ID;
const BUCKET = PUBLIC_APPWRITE_BUCKET_ID;

// 👉 bentuk URL preview absolut (tanpa lewat /api)
const EP = PUBLIC_APPWRITE_ENDPOINT.replace(/\/$/, ""); // pastikan tanpa trailing slash
const previewUrl = (fileId?: string, w=800, h=600, q=90) =>
  fileId
    ? `${EP}/storage/buckets/${BUCKET}/files/${fileId}/preview?project=${PUBLIC_APPWRITE_PROJECT_ID}&width=${w}&height=${h}&quality=${q}&gravity=center`
    : undefined;

const mapDoc = (d: any) => ({
  $id: d.$id,
  name: d.name ?? d.title ?? d.slug ?? d.$id,
  price: Number(d.price) || 0,
  stock: Number(d.stock) || 0,
  description: d.description ?? "",
  isPublished: !!d.isPublished,
  imageFileId: d.imageFileId ?? "",
  imageUrl: previewUrl(d.imageFileId)   // ✅ gunakan URL absolut
});

export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.admin) throw redirect(303, "/admin/login");
  const res = await sdb.listDocuments(DB, COL, [Query.orderDesc("$createdAt"), Query.limit(1000)]);
  return { products: res.documents.map(mapDoc) };
};

export const actions: Actions = {
  create: async ({ locals, request }) => {
    if (!locals.admin) return fail(401, { message: "Unauthorized" });
    const fd = await request.formData();

    const name = String(fd.get("name") ?? "");
    const price = Number(fd.get("price") ?? 0);
    const stock = Number(fd.get("stock") ?? 0);
    const description = String(fd.get("description") ?? "");
    const isPublished = fd.get("isPublished") === "on";
    const file = fd.get("image") as File | null;

    // Auto-slug
    const toSlug = (s: string) => s.toLowerCase().trim().replace(/[^\w\s-]/g,"").replace(/\s+/g,"-").replace(/-+/g,"-");

    let imageFileId: string | undefined;
    if (file && file.size > 0) {
      const upload = await sstorage.createFile(BUCKET, ID.unique(), file);
      imageFileId = upload.$id;
    }

    // ⬇️ tambahkan permissions read:any supaya bisa dibaca di frontend tanpa login
    const created = await sdb.createDocument(
      DB, COL, ID.unique(),
      { name, price, stock, description, isPublished, imageFileId },
      [ Permission.read(Role.any()) ]
    );
    try {
      await sdb.updateDocument(DB, COL, created.$id, { slug: `${toSlug(name)}-${created.$id.slice(-6)}` });
    } catch {}
    return { ok: true };
  },

  update: async ({ locals, request }) => {
    if (!locals.admin) return fail(401, { message: "Unauthorized" });
    const fd = await request.formData();

    const id = String(fd.get("id")!);
    const name = String(fd.get("name") ?? "");
    const price = Number(fd.get("price") ?? 0);
    const stock = Number(fd.get("stock") ?? 0);
    const description = String(fd.get("description") ?? "");
    const isPublished = fd.get("isPublished") === "on";
    const file = fd.get("image") as File | null;
    const oldImage = String(fd.get("oldImage") ?? "");

    let imageFileId = oldImage || undefined;
    if (file && file.size > 0) {
      const up = await sstorage.createFile(BUCKET, ID.unique(), file);
      imageFileId = up.$id;
      if (oldImage) { try { await sstorage.deleteFile(BUCKET, oldImage); } catch {} }
    }

    await sdb.updateDocument(DB, COL, id, { name, price, stock, description, isPublished, imageFileId });
    return { ok: true };
  },

  delete: async ({ locals, request }) => {
    if (!locals.admin) return fail(401, { message: "Unauthorized" });
    const fd = await request.formData();
    const id = String(fd.get("id") ?? "");
    const imageFileId = String(fd.get("imageFileId") ?? "");
    if (!id) return fail(400, { message: "Missing id" });

    await sdb.deleteDocument(DB, COL, id);
    if (imageFileId) { try { await sstorage.deleteFile(BUCKET, imageFileId); } catch {} }
    return { ok: true };
  }
};
