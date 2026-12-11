import { IS_DEMO } from "@/lib/demo";
import { isValidCronAuth } from "@/lib/cron-auth";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Nightly reset of the public demo, called by Vercel Cron (vercel.json).
 *
 *  DESTRUCTIVE, hence the two locks: it doesn't exist outside demo mode, and it
 *  fails closed without CRON_SECRET. The seed is imported lazily because it
 *  opens its own DB client on load. */
export async function GET(request: Request): Promise<Response> {
  if (!IS_DEMO) return Response.json({ error: "not found" }, { status: 404 });
  if (!isValidCronAuth(request.headers.get("authorization"))) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const [{ seedDummyData }, { DEMO_SEED_OPTIONS }] = await Promise.all([
    import("../../../../../prisma/seed-dummy"),
    import("../../../../../prisma/demo-options"),
  ]);
  try {
    await seedDummyData(DEMO_SEED_OPTIONS);
  } catch (e) {
    console.error("demo_reset_failed", e);
    return Response.json({ error: "reset failed" }, { status: 500 });
  }
  return Response.json({ status: "ok" });
}
