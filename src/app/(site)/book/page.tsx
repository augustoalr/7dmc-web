import type { Metadata } from 'next';
import Link from 'next/link';
import { BookingWizardClient } from '@/components/booking/BookingWizardClient';
import { normalizeBookingSearchParams } from '@/components/booking/booking.helpers';
import { hasSampleSource } from '@/components/home/home.helpers';
import { SampleDataBanner } from '@/components/home/SampleDataBanner';
import { StatePanel } from '@/components/ui/StatePanel';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import { getDubaiTodayIsoDate } from '@/lib/booking';
import {
  getActiveOffers,
  getBranches,
  getDoctors,
  getServices,
} from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { SITE_ROUTES } from '@/lib/navigation';

const defaultCopy = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: defaultCopy.bookingPage.metadata.title,
  description: defaultCopy.bookingPage.metadata.description,
};

export interface BookPageProps {
  readonly searchParams?: Promise<{
    readonly branch?: string | string[];
    readonly service?: string | string[];
    readonly doctor?: string | string[];
    readonly offer?: string | string[];
  }>;
}

export default async function BookPage({ searchParams }: BookPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const copy = getDictionary(DEFAULT_LOCALE);
  const { home, bookingPage, states } = copy;

  const [branchesSettled, servicesSettled, doctorsSettled, offersSettled] =
    await Promise.allSettled([
      getBranches(),
      getServices(),
      getDoctors(),
      getActiveOffers(),
    ]);

  const hasBranchesError = branchesSettled.status === 'rejected';
  const branches =
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.data.filter((branch) => branch.active)
      : [];
  const services =
    servicesSettled.status === 'fulfilled' ? servicesSettled.value.data : [];
  const doctors =
    doctorsSettled.status === 'fulfilled'
      ? doctorsSettled.value.data.filter((doctor) => doctor.active)
      : [];
  const offers =
    offersSettled.status === 'fulfilled' ? offersSettled.value.data : [];

  const isSampleMode = hasSampleSource([
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.source
      : null,
    servicesSettled.status === 'fulfilled'
      ? servicesSettled.value.source
      : null,
    doctorsSettled.status === 'fulfilled' ? doctorsSettled.value.source : null,
    offersSettled.status === 'fulfilled' ? offersSettled.value.source : null,
  ]);

  const todayDubai = getDubaiTodayIsoDate();
  const initialIntent = normalizeBookingSearchParams({
    params: resolvedSearchParams,
    branches,
    services,
    doctors,
    offers,
  });

  const whatsappFallbacks: WhatsAppEnvFallbacks = {
    arjan: process.env.NEXT_PUBLIC_WHATSAPP_ARJAN,
    jumeirah: process.env.NEXT_PUBLIC_WHATSAPP_JUMEIRAH,
  };

  return (
    <>
      {isSampleMode ? <SampleDataBanner copy={home.sampleBanner} /> : null}

      <section className="border-b border-border-subtle bg-surface-warm">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-gutter py-16 sm:py-24">
          <nav aria-label={bookingPage.breadcrumbAriaLabel}>
            <ol className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.16em] text-ink-muted uppercase">
              <li>
                <Link
                  href={SITE_ROUTES.home}
                  className="transition-colors hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {bookingPage.breadcrumbHome}
                </Link>
              </li>
              <li aria-hidden="true" className="text-border-strong">
                /
              </li>
              <li aria-current="page" className="text-ink-primary">
                {bookingPage.breadcrumbBook}
              </li>
            </ol>
          </nav>

          <div className="flex max-w-3xl flex-col gap-4">
            <p className="text-overflow-safe text-xs font-medium tracking-[0.22em] text-brand-accent uppercase">
              {bookingPage.eyebrow}
            </p>
            <h1 className="text-overflow-safe font-serif text-4xl font-normal leading-[1.08] tracking-tight text-ink-primary sm:text-6xl">
              {bookingPage.heading}
            </h1>
            <p className="text-overflow-safe text-base font-light leading-relaxed text-ink-secondary sm:text-lg">
              {bookingPage.intro}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-surface-primary">
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-gutter py-16 sm:py-24">
          {hasBranchesError ? (
            <StatePanel
              variant="error"
              headingAs="h2"
              badgeLabel={bookingPage.errorBadge}
              title={bookingPage.errorTitle}
              description={bookingPage.errorDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
              action={
                <Link
                  href={SITE_ROUTES.locations}
                  className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {bookingPage.fallbackLocationsCta}
                </Link>
              }
            />
          ) : branches.length === 0 ? (
            <StatePanel
              variant="empty"
              headingAs="h2"
              badgeLabel={bookingPage.emptyBadge}
              title={bookingPage.emptyTitle}
              description={bookingPage.emptyDescription}
              fallbackTitle={states.fallbackTitle}
              fallbackDescription={states.fallbackDescription}
              action={
                <Link
                  href={SITE_ROUTES.locations}
                  className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {bookingPage.fallbackLocationsCta}
                </Link>
              }
            />
          ) : (
            <BookingWizardClient
              key={`${initialIntent.branchSlug}:${initialIntent.serviceSlug}:${initialIntent.doctorSlug}:${initialIntent.offerSlug}`}
              branches={branches}
              services={services}
              doctors={doctors}
              offers={offers}
              initialIntent={initialIntent}
              todayDubai={todayDubai}
              copy={bookingPage}
              whatsappFallbacks={whatsappFallbacks}
            />
          )}
        </div>
      </section>
    </>
  );
}
