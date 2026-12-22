/** Fills a new, empty database with the sample content from src/content. Run once after `npm run db:migrate`. */
import { getDb } from "../src/lib/db";
import { importSampleContent } from "../src/lib/db/sample";

async function main() {
  const db = await getDb();
  console.log((await importSampleContent(db)) ? "Sample content added. Edit it in /admin." : "Nothing to do: this database already has content.");
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
