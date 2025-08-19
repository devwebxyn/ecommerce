import type { RequestHandler } from "./$types";
export const POST: RequestHandler = async ({ cookies }) => {
  cookies.delete("virello_admin", { path: "/" });
  return new Response(null, { status: 204 });
};
