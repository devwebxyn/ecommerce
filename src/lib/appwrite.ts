import { Client, Databases, Storage, Query } from "appwrite";
import { PUBLIC_APPWRITE_ENDPOINT, PUBLIC_APPWRITE_PROJECT_ID } from "$env/static/public";

const client = new Client()
  .setEndpoint(PUBLIC_APPWRITE_ENDPOINT)
  .setProject(PUBLIC_APPWRITE_PROJECT_ID);

export const db = new Databases(client);
export const storage = new Storage(client);
export { Query };

/** Safe URL builder for previews */
export function previewUrl(bucketId: string, fileId: string, w = 500, h = 500) {
  // SDK mengembalikan URL (string) – normalize ke string
  // center crop, quality 90
  const u = storage.getFilePreview(bucketId, fileId, w, h, "center" as any, 90);
  return typeof u === "string" ? u : (u as unknown as URL).toString();
}
