import { auth, ensureAuthDbConnection } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

const handlers = toNextJsHandler(auth);

function withAuthDb(handler) {
  return async (request, context) => {
    await ensureAuthDbConnection();
    return handler(request, context);
  };
}

export const GET = withAuthDb(handlers.GET);
export const POST = withAuthDb(handlers.POST);
