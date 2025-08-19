import type { Actions } from "./$types";
import { fail } from "@sveltejs/kit";
import { sdb, sstorage, Permission, Role } from "$lib/server/appwrite";
// Removed InputFile import; not needed for Appwrite SDK
import {
  PUBLIC_APPWRITE_DB_ID,
  PUBLIC_APPWRITE_PRODUCTS_COL_ID,
  PUBLIC_APPWRITE_BUCKET_ID
} from "$env/static/public";

export const actions: Actions = {
  default: async ({ request }) => {
    const fd = await request.formData();
    const name = String(fd.get("name") || "");
    const price = Number(fd.get("price") || 0);
    const discount = Number(fd.get("discount") || 0);
    const rating = Number(fd.get("rating") || 5);
    const sold = Number(fd.get("sold") || 0);
    const freeShipping = Boolean(fd.get("freeShipping"));
    const isPublished = Boolean(fd.get("isPublished"));
    const file = fd.get("image") as File | null;

    if (!name || !Number.isFinite(price)) return fail(400, { error: "Data tidak valid" });

    let imageId: string | undefined;
    if (file && file.size > 0 && PUBLIC_APPWRITE_BUCKET_ID) {
      const res = await sstorage.createFile(
        PUBLIC_APPWRITE_BUCKET_ID,
        "unique()",
        file,
        [Permission.read(Role.any())] // publik bisa preview
      );
      imageId = (res as any).$id;
    }

    await sdb.createDocument(PUBLIC_APPWRITE_DB_ID, PUBLIC_APPWRITE_PRODUCTS_COL_ID, "unique()", {
      name, price, discount, rating, sold, freeShipping, isPublished, imageId
    });

    return { ok: true };
  }
};
