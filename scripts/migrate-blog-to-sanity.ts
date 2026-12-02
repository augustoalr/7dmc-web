import { parseMigrationCliArgs, runBlogMigration } from '../src/lib/migration/runner.ts';
import { formatSafeError } from '../src/lib/migration/security.ts';
import { getSanityWriteToken } from '../src/sanity/env.server.ts';

async function main(): Promise<void> {
  const args = parseMigrationCliArgs(process.argv.slice(2));
  const summary = await runBlogMigration({
    mode: args.mode,
    confirmBackup: args.confirmBackup,
    confirmRollback: args.confirmRollback,
    forceImages: args.forceImages,
    inputFilePath: args.inputFilePath,
    logger: {
      info: (message) => console.info(message),
      warn: (message) => console.warn(message),
    },
  });

  console.info(JSON.stringify(summary, null, 2));
}

main().catch((error: unknown) => {
  const safeMessage = formatSafeError(error, [getSanityWriteToken()]);
  console.error(`Migration failed: ${safeMessage}`);
  process.exitCode = 1;
});
