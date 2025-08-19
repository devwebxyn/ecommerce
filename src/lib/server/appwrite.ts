
import { Client, Databases, Storage, Permission, Role } from "node-appwrite";
import { PUBLIC_APPWRITE_ENDPOINT, PUBLIC_APPWRITE_PROJECT_ID } from "$env/static/public";
import { APPWRITE_API_KEY } from "$env/static/private";

const client = new Client()
  .setEndpoint(PUBLIC_APPWRITE_ENDPOINT)
  .setProject(PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(APPWRITE_API_KEY);

export const sdb = new Databases(client);
export const sstorage = new Storage(client);
export { Permission, Role };
