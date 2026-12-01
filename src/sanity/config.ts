import { visionTool } from '@sanity/vision';
import { defineConfig, type Config } from 'sanity';
import { structureTool } from 'sanity/structure';
import { getSanityPublicEnv, isSanityConfigured } from './env';
import { SINGLETON_DOCUMENT_TYPES, schemaTypes } from './schemaTypes';
import { structure } from './structure';

const BLOCKED_SINGLETON_ACTIONS: ReadonlySet<string> = new Set([
  'delete',
  'duplicate',
]);

/**
 * Lazy Sanity Studio config factory.
 * Never calls defineConfig at module evaluation time so CI/local builds succeed
 * cleanly when Sanity public environment variables are not configured.
 */
export function createSanityConfig(): Config | null {
  if (!isSanityConfigured()) {
    return null;
  }

  const { projectId, dataset, apiVersion } = getSanityPublicEnv();

  return defineConfig({
    name: '7dmc-studio',
    title: '7DMC Content Studio',
    projectId,
    dataset,
    basePath: '/studio',
    schema: {
      types: schemaTypes,
    },
    plugins: [
      structureTool({ structure }),
      visionTool({ defaultApiVersion: apiVersion }),
    ],
    document: {
      newDocumentOptions: (prev) =>
        prev.filter(
          (templateItem) => !SINGLETON_DOCUMENT_TYPES.has(templateItem.templateId),
        ),
      actions: (prev, context) => {
        if (!SINGLETON_DOCUMENT_TYPES.has(context.schemaType)) {
          return prev;
        }

        return prev.filter(
          (actionItem) =>
            actionItem.action === undefined ||
            !BLOCKED_SINGLETON_ACTIONS.has(actionItem.action),
        );
      },
    },
  });
}
