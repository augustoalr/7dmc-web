import type { SchemaTypeDefinition } from 'sanity';
import { blogCategoryType } from './blogCategory';
import { branchType } from './branch';
import { doctorType } from './doctor';
import { insurancePartnerType } from './insurancePartner';
import { offerType } from './offer';
import { postType } from './post';
import { serviceType } from './service';
import { siteSettingsType } from './siteSettings';

export {
  SCHEMA_DOCUMENT_TYPES,
  SINGLETON_DOCUMENT_TYPES,
  SITE_SETTINGS_DOCUMENT_ID,
  type SanityDocumentType,
} from './constants';

export const schemaTypes: SchemaTypeDefinition[] = [
  siteSettingsType,
  branchType,
  serviceType,
  doctorType,
  offerType,
  insurancePartnerType,
  blogCategoryType,
  postType,
];
