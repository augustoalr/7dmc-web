import { parseSeedCliArgs, runClinicSeed } from '../src/lib/migration/seed-clinic.ts';
import { formatSafeError } from '../src/lib/migration/security.ts';
import { getSanityWriteToken } from '../src/sanity/env.server.ts';

async function main(): Promise<void> {
  const args = parseSeedCliArgs(process.argv.slice(2));
  const summary = await runClinicSeed({
    mode: args.mode,
    confirmBackup: args.confirmBackup,
    confirmRollback: args.confirmRollback,
    onlyDoctors: args.onlyDoctors,
    onlyServices: args.onlyServices,
    logger: {
      info: (message) => console.info(message),
      warn: (message) => console.warn(message),
    },
  });

  console.info(JSON.stringify(summary, null, 2));
}

main().catch((error: unknown) => {
  const safeMessage = formatSafeError(error, [getSanityWriteToken()]);
  console.error(`Clinic seed failed: ${safeMessage}`);
  process.exitCode = 1;
});
