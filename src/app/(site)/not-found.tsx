import { EditorialNotFound } from '@/components/layout/EditorialNotFound';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';

export default function SiteNotFound() {
  const copy = getDictionary(DEFAULT_LOCALE);

  return <EditorialNotFound copy={copy.notFoundPage} />;
}
