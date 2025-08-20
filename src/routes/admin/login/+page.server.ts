// src/routes/admin/login/+page.server.ts
import { fail, redirect, type Cookies } from "@sveltejs/kit";
import { sdb } from "$lib/server/appwrite";
import { PUBLIC_APPWRITE_DB_ID } from "$env/static/public";
import { APPWRITE_ADMINS_COL_ID, SESSION_SECRET } from "$env/static/private";
import bcrypt from "bcryptjs";
import { createHmac } from "crypto";
import { Query } from "node-appwrite";

// ⛔️ Penting: JANGAN ada baris seperti ini di mana pun:
// import type { Actions } from "./$types";
// /** @type {import('./$types').Actions} */
// ...atau anotasi lain yang menyebut './$types'

// APPWRITE_ADMINS_COL_ID dan SESSION_SECRET sekarang diambil dari $env/static/private

function sign(v: string) {
  return createHmac("sha256", SESSION_SECRET).update(v).digest("hex").slice(0, 16);
}

type AdminDoc = {
  email: string;
  role: string;
  passwordHash: string;
};

export const actions = {
  default: async ({ request, cookies }: { request: Request; cookies: Cookies }) => {
    // Debug log for environment variables
    console.log("APPWRITE_ADMINS_COL_ID:", APPWRITE_ADMINS_COL_ID);
    console.log("SESSION_SECRET:", SESSION_SECRET ? "[SET]" : "[NOT SET]");

    if (!APPWRITE_ADMINS_COL_ID) {
      console.error("APPWRITE_ADMINS_COL_ID is missing or empty!");
      return fail(500, { error: "Konfigurasi APPWRITE_ADMINS_COL_ID belum diatur." });
    }
    if (!SESSION_SECRET) {
      console.error("SESSION_SECRET is missing or empty!");
      return fail(500, { error: "Konfigurasi SESSION_SECRET belum diatur." });
    }

    const data = await request.formData();
    const email = String(data.get("email") ?? "").toLowerCase().trim();
    const password = String(data.get("password") ?? "");

    if (!email || !password) {
      return fail(400, { error: "Email dan password wajib diisi." });
    }

    try {
      console.log("Querying admin with email:", email);
      const res = await sdb.listDocuments(PUBLIC_APPWRITE_DB_ID, APPWRITE_ADMINS_COL_ID, [
        Query.equal("email", email)
      ]);
      console.log("Admin query result:", res);

      if (!res.total) {
        console.warn("Akun tidak ditemukan untuk email:", email);
        return fail(400, { error: "Akun tidak ditemukan." });
      }

      const admin = res.documents[0] as unknown as AdminDoc;

      const ok = await bcrypt.compare(password, admin.passwordHash);
      if (!ok) {
        return fail(400, { error: "Password salah." });
      }

      const payload = Buffer.from(JSON.stringify({ email, role: admin.role }), "utf-8").toString("base64url");
      const cookie = `${payload}.${sign(payload)}`;

      cookies.set("virello_admin", cookie, {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production" ? true : false,
        maxAge: 60 * 60 * 6 // 6 jam
      });

  throw redirect(303, "/dashboard");
    } catch (err: unknown) {
      // Biarkan Redirect dari SvelteKit lewat
      if ((err as any)?.status && (err as any)?.location) throw err;
      console.error("Login error:", err);
      return fail(500, { error: "Login gagal." });
    }
  }
};
