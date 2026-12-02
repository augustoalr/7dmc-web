import type { Branch, Doctor, Offer, Service } from '@/lib/cms';

export type BookingStep = 1 | 2 | 3;

export interface BookingQueryParamsInput {
  readonly branch?: string | string[];
  readonly service?: string | string[];
  readonly doctor?: string | string[];
  readonly offer?: string | string[];
}

export interface NormalizedBookingIntent {
  readonly branchSlug: string;
  readonly serviceSlug: string;
  readonly doctorSlug: string;
  readonly offerSlug: string;
  readonly initialStep: BookingStep;
}

function readFirstNormalizedSlug(
  raw: string | string[] | undefined,
): string {
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  if (typeof candidate !== 'string') {
    return '';
  }

  return candidate.trim().toLowerCase();
}

function supportsBranch(
  restrictedBranches: readonly { readonly slug: string }[],
  branchSlug: string,
): boolean {
  if (!branchSlug || restrictedBranches.length === 0) {
    return true;
  }

  const normalized = branchSlug.trim().toLowerCase();
  return restrictedBranches.some(
    (entry) => entry.slug.trim().toLowerCase() === normalized,
  );
}

export function filterServicesForBranch(
  services: readonly Service[],
  branchSlug: string,
): readonly Service[] {
  const normalizedBranch = branchSlug.trim().toLowerCase();

  return [...services]
    .filter((service) =>
      normalizedBranch
        ? supportsBranch(service.branches, normalizedBranch)
        : true,
    )
    .sort((left, right) => left.order - right.order);
}

export function filterDoctorsForBranchAndService(
  doctors: readonly Doctor[],
  branchSlug: string,
  serviceSlug: string = '',
): readonly Doctor[] {
  const normalizedBranch = branchSlug.trim().toLowerCase();
  const normalizedService = serviceSlug.trim().toLowerCase();

  return [...doctors]
    .filter((doctor) => {
      if (!doctor.active) {
        return false;
      }

      if (normalizedBranch && !supportsBranch(doctor.branches, normalizedBranch)) {
        return false;
      }

      if (normalizedService) {
        return doctor.specialties.some(
          (specialty) =>
            specialty.slug.trim().toLowerCase() === normalizedService,
        );
      }

      return true;
    })
    .sort((left, right) => left.order - right.order);
}

export function filterOffersForBranch(
  offers: readonly Offer[],
  branchSlug: string,
): readonly Offer[] {
  const normalizedBranch = branchSlug.trim().toLowerCase();

  return offers.filter((offer) =>
    normalizedBranch ? supportsBranch(offer.branches, normalizedBranch) : true,
  );
}

export function resolveInitialBookingStep(intent: {
  readonly branchSlug: string;
  readonly serviceSlug: string;
  readonly doctorSlug: string;
  readonly offerSlug: string;
}): BookingStep {
  if (!intent.branchSlug) {
    return 1;
  }

  if (intent.serviceSlug || intent.doctorSlug || intent.offerSlug) {
    return 3;
  }

  return 2;
}

export function normalizeBookingSearchParams(input: {
  readonly params: BookingQueryParamsInput;
  readonly branches: readonly Branch[];
  readonly services: readonly Service[];
  readonly doctors: readonly Doctor[];
  readonly offers: readonly Offer[];
}): NormalizedBookingIntent {
  const activeBranches = input.branches.filter((branch) => branch.active);
  const activeBranchSlugs = new Set(
    activeBranches.map((branch) => branch.slug.trim().toLowerCase()),
  );

  const rawBranch = readFirstNormalizedSlug(input.params.branch);
  const rawService = readFirstNormalizedSlug(input.params.service);
  const rawDoctor = readFirstNormalizedSlug(input.params.doctor);
  const rawOffer = readFirstNormalizedSlug(input.params.offer);

  const matchedDoctor = rawDoctor
    ? input.doctors.find(
        (doctor) =>
          doctor.active && doctor.slug.trim().toLowerCase() === rawDoctor,
      )
    : undefined;

  const matchedOffer = rawOffer
    ? input.offers.find(
        (offer) => offer.slug.trim().toLowerCase() === rawOffer,
      )
    : undefined;

  const matchedService = rawService
    ? input.services.find(
        (service) => service.slug.trim().toLowerCase() === rawService,
      )
    : undefined;

  let resolvedBranchSlug =
    rawBranch && activeBranchSlugs.has(rawBranch) ? rawBranch : '';

  // Infer branch only when unambiguous (single active branch on doctor/offer/service)
  if (!resolvedBranchSlug && matchedDoctor) {
    const doctorActiveBranches = matchedDoctor.branches
      .map((branch) => branch.slug.trim().toLowerCase())
      .filter((slug) => activeBranchSlugs.has(slug));
    if (doctorActiveBranches.length === 1) {
      resolvedBranchSlug = doctorActiveBranches[0] ?? '';
    }
  }

  if (!resolvedBranchSlug && matchedOffer) {
    const offerActiveBranches = matchedOffer.branches
      .map((branch) => branch.slug.trim().toLowerCase())
      .filter((slug) => activeBranchSlugs.has(slug));
    if (offerActiveBranches.length === 1) {
      resolvedBranchSlug = offerActiveBranches[0] ?? '';
    }
  }

  if (!resolvedBranchSlug && matchedService) {
    const serviceActiveBranches = matchedService.branches
      .map((branch) => branch.slug.trim().toLowerCase())
      .filter((slug) => activeBranchSlugs.has(slug));
    if (serviceActiveBranches.length === 1) {
      resolvedBranchSlug = serviceActiveBranches[0] ?? '';
    }
  }

  const validOffer =
    matchedOffer &&
    (!resolvedBranchSlug ||
      supportsBranch(matchedOffer.branches, resolvedBranchSlug))
      ? matchedOffer
      : undefined;

  const validDoctor =
    matchedDoctor &&
    (!resolvedBranchSlug ||
      supportsBranch(matchedDoctor.branches, resolvedBranchSlug))
      ? matchedDoctor
      : undefined;

  let validService =
    matchedService &&
    (!resolvedBranchSlug ||
      supportsBranch(matchedService.branches, resolvedBranchSlug))
      ? matchedService
      : undefined;

  // Fill linked specialty from offer or doctor if none was explicitly specified
  if (!validService && validOffer?.service) {
    const offerServiceSlug = validOffer.service.slug.trim().toLowerCase();
    const linked = input.services.find(
      (service) =>
        service.slug.trim().toLowerCase() === offerServiceSlug &&
        (!resolvedBranchSlug ||
          supportsBranch(service.branches, resolvedBranchSlug)),
    );
    if (linked) {
      validService = linked;
    }
  }

  if (!validService && validDoctor && validDoctor.specialties.length === 1) {
    const docServiceSlug = validDoctor.specialties[0]?.slug.trim().toLowerCase();
    if (docServiceSlug) {
      const linked = input.services.find(
        (service) =>
          service.slug.trim().toLowerCase() === docServiceSlug &&
          (!resolvedBranchSlug ||
            supportsBranch(service.branches, resolvedBranchSlug)),
      );
      if (linked) {
        validService = linked;
      }
    }
  }

  const normalized = {
    branchSlug: resolvedBranchSlug,
    serviceSlug: validService?.slug ?? '',
    doctorSlug: validDoctor?.slug ?? '',
    offerSlug: validOffer?.slug ?? '',
  };

  return {
    ...normalized,
    initialStep: resolveInitialBookingStep(normalized),
  };
}
