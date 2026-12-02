import SiteLayout from '@/app/(site)/layout';
import { EditorialNotFound } from '@/components/layout/EditorialNotFound';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';

export default function RootNotFound() {
  const copy = getDictionary(DEFAULT_LOCALE);

  return (
    <SiteLayout>
      <EditorialNotFound copy={copy.notFoundPage} />
    </SiteLayout>
  );
}
