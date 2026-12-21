import type { Metadata } from 'next';
import { DoctorsSection } from '@/components/home/DoctorsSection';
import { FinalCtaSection } from '@/components/home/FinalCtaSection';
import { HeroSection } from '@/components/home/HeroSection';
import { hasSampleSource } from '@/components/home/home.helpers';
import { InsuranceSection } from '@/components/home/InsuranceSection';
import { LocationsSection } from '@/components/home/LocationsSection';
import { OffersSection } from '@/components/home/OffersSection';
import { SampleDataBanner } from '@/components/home/SampleDataBanner';
import { ServicesSection } from '@/components/home/ServicesSection';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';
import { DEFAULT_LOCALE, getDictionary } from '@/i18n';
import {
  anonymizeTestimonialsCopy,
  getActiveOffers,
  getBranches,
  getDoctors,
  getInsurancePartners,
  getServices,
  getSiteSettings,
  isDoctorAnonymizationEnabled,
} from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import { SITE_ROUTES } from '@/lib/navigation';

export const dynamic = 'force-dynamic';

const defaultCopy = getDictionary(DEFAULT_LOCALE);

export const metadata: Metadata = {
  title: defaultCopy.metadata.title,
  description: defaultCopy.metadata.description,
  alternates: {
    canonical: SITE_ROUTES.home,
  },
};

export default async function HomePage() {
  const copy = getDictionary(DEFAULT_LOCALE);
  const { brand, home, offersPage, states } = copy;

  const [
    settingsSettled,
    branchesSettled,
    servicesSettled,
    doctorsSettled,
    offersSettled,
    insuranceSettled,
  ] = await Promise.allSettled([
    getSiteSettings(),
    getBranches(),
    getServices(),
    getDoctors(),
    getActiveOffers(),
    getInsurancePartners(),
  ]);

  const settings =
    settingsSettled.status === 'fulfilled' ? settingsSettled.value.data : null;
  const branches =
    branchesSettled.status === 'fulfilled' ? branchesSettled.value.data : [];
  const hasBranchesError = branchesSettled.status === 'rejected';

  const services =
    servicesSettled.status === 'fulfilled' ? servicesSettled.value.data : [];
  const hasServicesError = servicesSettled.status === 'rejected';

  const doctors =
    doctorsSettled.status === 'fulfilled' ? doctorsSettled.value.data : [];
  const hasDoctorsError = doctorsSettled.status === 'rejected';

  const offers =
    offersSettled.status === 'fulfilled' ? offersSettled.value.data : [];
  const hasOffersError = offersSettled.status === 'rejected';

  const insurancePartners =
    insuranceSettled.status === 'fulfilled' ? insuranceSettled.value.data : [];
  const hasInsuranceError = insuranceSettled.status === 'rejected';

  const isSampleMode = hasSampleSource([
    settingsSettled.status === 'fulfilled'
      ? settingsSettled.value.source
      : null,
    branchesSettled.status === 'fulfilled'
      ? branchesSettled.value.source
      : null,
    servicesSettled.status === 'fulfilled'
      ? servicesSettled.value.source
      : null,
    doctorsSettled.status === 'fulfilled' ? doctorsSettled.value.source : null,
    offersSettled.status === 'fulfilled' ? offersSettled.value.source : null,
    insuranceSettled.status === 'fulfilled'
      ? insuranceSettled.value.source
      : null,
  ]);

  const whatsappFallbacks: WhatsAppEnvFallbacks = {
    arjan: process.env.NEXT_PUBLIC_WHATSAPP_ARJAN,
    jumeirah: process.env.NEXT_PUBLIC_WHATSAPP_JUMEIRAH,
  };

  const officialName = settings?.officialName ?? brand.officialName;

  return (
    <>
      {isSampleMode ? <SampleDataBanner copy={home.sampleBanner} /> : null}

      <HeroSection
        branches={branches}
        hasBranchesError={hasBranchesError}
        copy={home.hero}
        statesCopy={states}
        whatsappFallbacks={whatsappFallbacks}
      />

      <ServicesSection
        services={services}
        hasError={hasServicesError}
        copy={home.services}
        statesCopy={states}
      />

      <DoctorsSection
        doctors={doctors}
        hasError={hasDoctorsError}
        copy={home.doctors}
        statesCopy={states}
      />

      <OffersSection
        offers={offers}
        hasError={hasOffersError}
        copy={home.offers}
        countdownCopy={offersPage.countdown}
        validUntilTemplate={offersPage.directory.validUntilTemplate}
        statesCopy={states}
      />

      <LocationsSection
        branches={branches}
        hasError={hasBranchesError}
        officialName={officialName}
        whatsappMessageTemplate={home.hero.whatsappMessageTemplate}
        copy={home.locations}
        statesCopy={states}
        whatsappFallbacks={whatsappFallbacks}
      />

      <InsuranceSection
        partners={insurancePartners}
        hasError={hasInsuranceError}
        tabbyUrl={settings?.tabbyUrl ?? null}
        isSampleMode={isSampleMode}
        copy={home.insurance}
        statesCopy={states}
      />

      <TestimonialsSection
        copy={
          isDoctorAnonymizationEnabled()
            ? anonymizeTestimonialsCopy(home.testimonials)
            : home.testimonials
        }
      />

      <FinalCtaSection
        branches={branches}
        whatsappMessageTemplate={home.hero.whatsappMessageTemplate}
        copy={home.finalCta}
        whatsappFallbacks={whatsappFallbacks}
      />
    </>
  );
}
