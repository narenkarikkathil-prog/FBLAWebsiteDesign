import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { runEventSync } from "../src/lib/ingestion/sync";

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const { events, report } = await runEventSync({ dryRun });

  const snapshotPath = path.join(process.cwd(), "src", "data", "events.snapshot.json");
  mkdirSync(path.dirname(snapshotPath), { recursive: true });
  writeFileSync(snapshotPath, JSON.stringify({ syncedAt: report.syncedAt, events }, null, 2));

  console.log("=== Sunroom Nightly Event Sync ===");
  console.log(`Snapshot written: ${snapshotPath}`);
  console.log(`Total events: ${report.totalEvents} (Curated: ${report.curatedCount}, iCal: ${report.icalCount}, Ticketmaster: ${report.ticketmasterCount})`);
  console.log(`Supabase synced: ${report.supabaseSynced}`);
  if (report.warnings.length > 0) {
    console.log("Notes:", report.warnings.join(" | "));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
