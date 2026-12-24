import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const handlers = toNextJsHandler(await getAuth());
  return handlers.GET(request);
}

export async function POST(request: Request) {
  const handlers = toNextJsHandler(await getAuth());
  return handlers.POST(request);
}
