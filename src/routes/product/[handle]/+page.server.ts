import type { PageServerLoad, Actions } from "./$types";
import { error, fail } from "@sveltejs/kit";
import { sdb, sstorage } from "$lib/server/appwrite";
import { ID, Permission, Role, Query } from "node-appwrite";
import {
  PUBLIC_APPWRITE_DB_ID,
  PUBLIC_APPWRITE_PRODUCTS_COL_ID,
  PUBLIC_APPWRITE_BUCKET_ID,
  PUBLIC_APPWRITE_ENDPOINT,
  PUBLIC_APPWRITE_PROJECT_ID,
  PUBLIC_APPWRITE_REVIEWS_COL_ID,
  PUBLIC_APPWRITE_REVIEWS_BUCKET_ID
} from "$env/static/public";

const DB  = PUBLIC_APPWRITE_DB_ID;
const COL_PRODUCTS = PUBLIC_APPWRITE_PRODUCTS_COL_ID;
const COL_REVIEWS  = PUBLIC_APPWRITE_REVIEWS_COL_ID;
const BUCKET_PRODUCT = PUBLIC_APPWRITE_BUCKET_ID;
const BUCKET_REVIEWS = PUBLIC_APPWRITE_REVIEWS_BUCKET_ID;

const EP = PUBLIC_APPWRITE_ENDPOINT.replace(/\/$/, "");
const imgPreview = (bucket: string, fileId?: string, w=1600, h=1200, q=90) =>
  fileId ? `${EP}/storage/buckets/${bucket}/files/${fileId}/preview?project=${PUBLIC_APPWRITE_PROJECT_ID}&width=${w}&height=${h}&quality=${q}&gravity=center` : undefined;
const fileView = (bucket: string, fileId: string) =>
  `${EP}/storage/buckets/${bucket}/files/${fileId}/view?project=${PUBLIC_APPWRITE_PROJECT_ID}`;

export const load: PageServerLoad = async ({ params }) => {
  const handle = params.handle;

  // cari produk by slug lalu fallback ke $id
  let doc: any | null = null;
  try {
    const r = await sdb.listDocuments(DB, COL_PRODUCTS, [Query.equal("slug", handle), Query.limit(1)]);
    if (r.total) doc = r.documents[0];
  } catch {}
  if (!doc) { try { doc = await sdb.getDocument(DB, COL_PRODUCTS, handle); } catch {} }
  if (!doc || doc.isPublished === false) throw error(404, "Produk tidak ditemukan");

  // ambil ulasan yg approved
  const rr = await sdb.listDocuments(DB, COL_REVIEWS, [
    Query.equal("productId", doc.$id),
    Query.equal("isApproved", true),
    Query.orderDesc("$createdAt"),
    Query.limit(100)
  ]);

  const reviews = rr.documents.map((d: any) => ({
    id: d.$id,
    name: d.name,
    rating: Number(d.rating) || 0,
    comment: d.comment,
    createdAt: d.$createdAt,
    images: Array.isArray(d.images) ? d.images : [],
    videos: Array.isArray(d.videos) ? d.videos : []
  }));

  const count = reviews.length;
  const avg = count ? (reviews.reduce((a, r) => a + r.rating, 0) / count) : 0;

  return {
    product: {
      $id: doc.$id,
      name: doc.name ?? doc.title ?? "Produk",
      price: Number(doc.price) || 0,
      stock: Number(doc.stock) || 0,
      description: doc.description ?? "",
      freeShipping: !!doc.freeShipping,
      sold: Number(doc.sold) || 0,
      rating: avg,
      imageUrl: imgPreview(BUCKET_PRODUCT, doc.imageFileId ?? doc.imageId)
    },
    reviews: {
      items: reviews.map((r) => ({
        ...r,
        imageUrls: r.images.map((id: string) => imgPreview(BUCKET_REVIEWS, id, 900, 900, 85)!),
        videoUrls: r.videos.map((id: string) => fileView(BUCKET_REVIEWS, id))
      })),
      count,
      average: avg
    }
  };
};

export const actions: Actions = {
  review: async ({ request }) => {
    const fd = await request.formData();
    const productId = String(fd.get("productId") || "");
    const name = (String(fd.get("name") || "")).trim().slice(0, 80);
    const rating = Number(fd.get("rating") || 0);
    const comment = (String(fd.get("comment") || "")).trim().slice(0, 5000);

    if (!productId || !name || !comment || !Number.isFinite(rating) || rating < 1 || rating > 5) {
      return fail(400, { message: "Data ulasan tidak valid." });
    }

    // upload file lampiran (gambar/video)
    const images: string[] = [];
    const videos: string[] = [];
    const files = fd.getAll("files") as File[];
    for (const file of files) {
      if (!file || !file.size) continue;
      if (file.size > 10 * 1024 * 1024) return fail(400, { message: "Ukuran tiap file maks 10MB." });

      const up = await sstorage.createFile(BUCKET_REVIEWS, ID.unique(), file, [
        Permission.read(Role.any())
      ]);

      const mime = file.type.toLowerCase();
      if (mime.startsWith("image/")) images.push(up.$id);
      else if (mime.startsWith("video/")) videos.push(up.$id);
      else {
        const ext = file.name.split(".").pop()?.toLowerCase() || "";
        if (["jpg", "jpeg", "png", "webp"].includes(ext)) images.push(up.$id);
        else videos.push(up.$id);
      }
    }

    await sdb.createDocument(
      DB,
      COL_REVIEWS,
      ID.unique(),
      { productId, name, rating, comment, isApproved: true, images, videos },
      [Permission.read(Role.any())]
    );

    return { ok: true };
  }
};
