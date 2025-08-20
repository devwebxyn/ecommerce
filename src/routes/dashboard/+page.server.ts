import type { PageServerLoad } from "./$types";
import { redirect } from "@sveltejs/kit";
import { Query } from "node-appwrite";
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

const EP = PUBLIC_APPWRITE_ENDPOINT.replace(/\/$/, "");
const previewUrl = (fileId?: string, w=600, h=400, q=90) =>
  fileId
    ? `${EP}/storage/buckets/${BUCKET}/files/${fileId}/preview?project=${PUBLIC_APPWRITE_PROJECT_ID}&width=${w}&height=${h}&quality=${q}&gravity=center`
    : undefined;

export const load: PageServerLoad = async ({ locals }) => {
  if (!locals.admin) throw redirect(303, "/admin/login");

  const list = await sdb.listDocuments(DB, COL, [Query.limit(1000)]);
  const docs = list.documents as any[];

  const total = list.total;
  const active = docs.filter((d) => !!d.isPublished).length;
  const drafts = total - active;
  const totalStock = docs.reduce((a, d) => a + (Number(d.stock) || 0), 0);
  const totalValue = docs.reduce((a, d) => a + (Number(d.price) || 0) * (Number(d.stock) || 0), 0);

  const latest = docs
    .toSorted((a, b) => new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime())
    .slice(0, 5)
    .map((d) => ({
      $id: d.$id,
      name: d.name ?? d.title ?? d.slug ?? d.$id,
      price: Number(d.price) || 0,
      stock: Number(d.stock) || 0,
      isPublished: !!d.isPublished,
      imageUrl: previewUrl(d.imageFileId)
    }));

  return { stats: { total, active, drafts, totalStock, totalValue }, latest };
};
