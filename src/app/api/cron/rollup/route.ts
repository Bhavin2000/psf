import { rollup } from "@/lib/analytics/rollup";
import { hasSecret } from "@/lib/secret";

/** Call once a night: curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/rollup */
export async function POST(req: Request) {
  if (!hasSecret(req, process.env.CRON_SECRET)) return Response.json({ error: "Wrong or missing secret" }, { status: 401 });
  return Response.json(await rollup());
}
