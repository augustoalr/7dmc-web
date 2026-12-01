import type { StructureResolver } from 'sanity/structure';
import {
  SINGLETON_DOCUMENT_TYPES,
  SITE_SETTINGS_DOCUMENT_ID,
} from './schemaTypes';

export const structure: StructureResolver = (S) =>
  S.list()
    .title('7DMC Content')
    .items([
      S.listItem()
        .title('Site Settings')
        .id(SITE_SETTINGS_DOCUMENT_ID)
        .child(
          S.document()
            .schemaType(SITE_SETTINGS_DOCUMENT_ID)
            .documentId(SITE_SETTINGS_DOCUMENT_ID),
        ),
      S.divider(),
      ...S.documentTypeListItems().filter((listItem) => {
        const id = listItem.getId();
        return id !== undefined && !SINGLETON_DOCUMENT_TYPES.has(id);
      }),
    ]);
