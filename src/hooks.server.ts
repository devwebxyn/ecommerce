import type { Handle } from "@sveltejs/kit";
import { createHmac } from "crypto";
import { SESSION_SECRET } from "$env/static/private";

function sign(v: string) {
  return createHmac("sha256", SESSION_SECRET).update(v).digest("hex").slice(0, 16);
}


declare global {
  namespace App {
    interface Locals {
      admin?: any;
    }
  }
}

export const handle: Handle = async ({ event, resolve }) => {
  const raw = event.cookies.get("virello_admin");
  if (raw) {
    const [payload, sig] = raw.split(".");
    if (sig === sign(payload)) {
      event.locals.admin = JSON.parse(Buffer.from(payload, "base64url").toString());
      console.log("Session valid, admin:", event.locals.admin);
    } else {
      console.warn("Session signature invalid!", { payload, sig, expected: sign(payload) });
    }
  } else {
    console.warn("No virello_admin cookie found.");
  }

  // protect /dashboard
  if (event.url.pathname.startsWith("/dashboard") && !event.locals.admin) {
    console.warn("Redirecting to /admin/login because admin session not found.");
    return Response.redirect(new URL("/admin/login", event.url), 303);
  }

  return resolve(event);
};
