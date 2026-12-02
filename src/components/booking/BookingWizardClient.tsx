'use client';

import { useState, type FormEvent } from 'react';
import { formatPrimaryHours } from '@/components/home/home.helpers';
import type { Dictionary } from '@/i18n';
import {
  APPOINTMENT_TIME_SLOTS,
  BOOKING_MAX_ADVANCE_DAYS,
  BOOKING_MAX_NAME_LENGTH,
  BOOKING_MAX_NOTES_LENGTH,
  BOOKING_MAX_PHONE_LENGTH,
  addDaysToIsoDate,
  buildBookingWhatsAppUrl,
  parseAppointmentRequest,
  type AppointmentApiResponse,
  type AppointmentFieldErrors,
  type AppointmentTimeSlot,
} from '@/lib/booking';
import type { Branch, Doctor, Offer, Service } from '@/lib/cms';
import type { WhatsAppEnvFallbacks } from '@/lib/contact/links';
import {
  filterDoctorsForBranchAndService,
  filterServicesForBranch,
  type BookingStep,
  type NormalizedBookingIntent,
} from './booking.helpers';
import { BookingStepIndicator } from './BookingStepIndicator';
import { BookingSuccessPanel } from './BookingSuccessPanel';
import { BookingSummaryAside } from './BookingSummaryAside';

export interface BookingWizardClientProps {
  readonly branches: readonly Branch[];
  readonly services: readonly Service[];
  readonly doctors: readonly Doctor[];
  readonly offers: readonly Offer[];
  readonly initialIntent: NormalizedBookingIntent;
  readonly todayDubai: string;
  readonly copy: Dictionary['bookingPage'];
  readonly whatsappFallbacks?: WhatsAppEnvFallbacks;
}

interface SubmissionErrorBanner {
  readonly tone: 'danger' | 'warning';
  readonly heading: string;
  readonly message: string;
}

export function BookingWizardClient({
  branches,
  services,
  doctors,
  offers,
  initialIntent,
  todayDubai,
  copy,
  whatsappFallbacks,
}: BookingWizardClientProps) {
  const maxDateDubai = addDaysToIsoDate(todayDubai, BOOKING_MAX_ADVANCE_DAYS);

  const [currentStep, setCurrentStep] = useState<BookingStep>(
    initialIntent.initialStep,
  );
  const [branchSlug, setBranchSlug] = useState<string>(
    initialIntent.branchSlug,
  );
  const [serviceSlug, setServiceSlug] = useState<string>(
    initialIntent.serviceSlug,
  );
  const [doctorSlug, setDoctorSlug] = useState<string>(
    initialIntent.doctorSlug,
  );
  const [offerSlug, setOfferSlug] = useState<string>(initialIntent.offerSlug);

  const [preferredDate, setPreferredDate] = useState<string>(todayDubai);
  const [timeSlot, setTimeSlot] = useState<AppointmentTimeSlot>('morning');
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [website, setWebsite] = useState<string>('');

  const [fieldErrors, setFieldErrors] = useState<AppointmentFieldErrors>({});
  const [stepError, setStepError] = useState<string | null>(null);
  const [submissionError, setSubmissionError] =
    useState<SubmissionErrorBanner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successReferenceId, setSuccessReferenceId] = useState<string | null>(
    null,
  );

  const selectedBranch =
    branches.find(
      (branch) => branch.slug.trim().toLowerCase() === branchSlug.toLowerCase(),
    ) ?? null;

  const availableServices = filterServicesForBranch(services, branchSlug);
  const availableDoctors = filterDoctorsForBranchAndService(
    doctors,
    branchSlug,
    serviceSlug,
  );

  const selectedService =
    availableServices.find(
      (service) =>
        service.slug.trim().toLowerCase() === serviceSlug.toLowerCase(),
    ) ?? null;

  const selectedDoctor =
    doctors.find(
      (doctor) =>
        doctor.active &&
        doctor.slug.trim().toLowerCase() === doctorSlug.toLowerCase(),
    ) ?? null;

  const selectedOffer =
    offers.find(
      (offer) => offer.slug.trim().toLowerCase() === offerSlug.toLowerCase(),
    ) ?? null;

  const hasCareSelection = Boolean(serviceSlug || doctorSlug || offerSlug);

  const activeTimeSlotCopy = copy.step3.timeSlots[timeSlot];
  const timeSlotSummary = `${activeTimeSlotCopy.label} (${activeTimeSlotCopy.range})`;

  const fallbackBranch = selectedBranch ?? branches[0] ?? null;
  const whatsAppUrl = buildBookingWhatsAppUrl({
    branch: fallbackBranch,
    offerTitle: selectedOffer?.title ?? null,
    serviceTitle: selectedService?.title ?? null,
    doctorName: selectedDoctor?.name ?? null,
    preferredDate,
    timeSlotLabel: timeSlotSummary,
    fullName,
    notes,
    messageTemplate: copy.summary.whatsappMessageTemplate,
    fallbacks: whatsappFallbacks,
  });

  function handleSelectBranch(nextBranchSlug: string) {
    setBranchSlug(nextBranchSlug);
    setStepError(null);
    setSubmissionError(null);

    const nextServices = filterServicesForBranch(services, nextBranchSlug);
    const keepService = nextServices.some(
      (service) => service.slug === serviceSlug,
    );
    const resolvedServiceSlug = keepService ? serviceSlug : '';
    if (!keepService) {
      setServiceSlug('');
    }

    const nextDoctors = filterDoctorsForBranchAndService(
      doctors,
      nextBranchSlug,
      resolvedServiceSlug,
    );
    if (doctorSlug && !nextDoctors.some((doctor) => doctor.slug === doctorSlug)) {
      setDoctorSlug('');
    }

    if (offerSlug) {
      const matchingOffer = offers.find((offer) => offer.slug === offerSlug);
      const validAtBranch =
        matchingOffer &&
        (matchingOffer.branches.length === 0 ||
          matchingOffer.branches.some(
            (branch) =>
              branch.slug.trim().toLowerCase() === nextBranchSlug.toLowerCase(),
          ));
      if (!validAtBranch) {
        setOfferSlug('');
      }
    }
  }

  function handleSelectService(nextServiceSlug: string) {
    setServiceSlug(nextServiceSlug);
    setStepError(null);
    if (doctorSlug && nextServiceSlug) {
      const matchingDoctors = filterDoctorsForBranchAndService(
        doctors,
        branchSlug,
        nextServiceSlug,
      );
      if (!matchingDoctors.some((doctor) => doctor.slug === doctorSlug)) {
        setDoctorSlug('');
      }
    }
  }

  function handleGoToStep(step: BookingStep) {
    setStepError(null);
    setSubmissionError(null);
    if (step === 2 && !branchSlug) {
      return;
    }
    if (step === 3 && (!branchSlug || !hasCareSelection)) {
      return;
    }
    setCurrentStep(step);
  }

  function handleContinueFromStep1() {
    if (!branchSlug) {
      setStepError(copy.step1.heading);
      return;
    }
    setStepError(null);
    setCurrentStep(2);
  }

  function handleContinueFromStep2() {
    if (!hasCareSelection) {
      setStepError(copy.step2.requirementNote);
      return;
    }
    setStepError(null);
    setCurrentStep(3);
  }

  function handleResetWizard() {
    setSuccessReferenceId(null);
    setSubmissionError(null);
    setFieldErrors({});
    setStepError(null);
    setFullName('');
    setPhone('');
    setEmail('');
    setNotes('');
    setWebsite('');
    setPreferredDate(todayDubai);
    setTimeSlot('morning');
    setCurrentStep(1);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    setSubmissionError(null);
    setFieldErrors({});

    const payload = {
      branchSlug,
      ...(serviceSlug ? { serviceSlug } : {}),
      ...(doctorSlug ? { doctorSlug } : {}),
      ...(offerSlug ? { offerSlug } : {}),
      preferredDate,
      timeSlot,
      fullName,
      phone,
      ...(email.trim() ? { email } : {}),
      ...(notes.trim() ? { notes } : {}),
      ...(website ? { website } : {}),
    };

    const clientValidation = parseAppointmentRequest(payload, todayDubai);
    if (!clientValidation.ok) {
      setFieldErrors(clientValidation.fieldErrors);
      setSubmissionError({
        tone: 'danger',
        heading: copy.feedback.validationHeading,
        message:
          clientValidation.formErrors[0] ??
          Object.values(clientValidation.fieldErrors)[0]?.[0] ??
          copy.feedback.validationHeading,
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = (await response
        .json()
        .catch(() => null)) as AppointmentApiResponse | null;

      if (response.ok && data?.ok) {
        setSuccessReferenceId(data.referenceId);
        return;
      }

      if (data && !data.ok) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }

        if (data.code === 'validation_error') {
          setSubmissionError({
            tone: 'danger',
            heading: copy.feedback.validationHeading,
            message: data.error,
          });
          return;
        }

        if (data.code === 'rate_limited') {
          setSubmissionError({
            tone: 'warning',
            heading: copy.feedback.rateLimitedHeading,
            message: copy.feedback.rateLimitedMessage,
          });
          return;
        }

        if (data.code === 'email_provider_unconfigured') {
          setSubmissionError({
            tone: 'warning',
            heading: copy.feedback.unconfiguredHeading,
            message: copy.feedback.unconfiguredMessage,
          });
          return;
        }

        setSubmissionError({
          tone: 'danger',
          heading: copy.feedback.providerErrorHeading,
          message: copy.feedback.providerErrorMessage,
        });
        return;
      }

      setSubmissionError({
        tone: 'danger',
        heading: copy.feedback.providerErrorHeading,
        message: copy.feedback.providerErrorMessage,
      });
    } catch {
      setSubmissionError({
        tone: 'danger',
        heading: copy.feedback.networkErrorHeading,
        message: copy.feedback.networkErrorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (successReferenceId && selectedBranch) {
    return (
      <BookingSuccessPanel
        referenceId={successReferenceId}
        branchName={selectedBranch.name}
        whatsAppUrl={whatsAppUrl}
        onReset={handleResetWizard}
        copy={copy.feedback}
      />
    );
  }

  const notesCounter = copy.step3.notesCounterTemplate
    .replace('{count}', String(notes.length))
    .replace('{max}', String(BOOKING_MAX_NOTES_LENGTH));

  return (
    <div className="flex min-w-0 flex-col gap-10">
      <BookingStepIndicator
        currentStep={currentStep}
        canVisitStep2={Boolean(branchSlug)}
        canVisitStep3={hasCareSelection}
        onSelectStep={handleGoToStep}
        copy={copy.steps}
      />

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          {currentStep === 1 ? (
            <section className="flex flex-col gap-8">
              <div className="flex flex-col gap-3">
                <p className="text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
                  {copy.step1.eyebrow}
                </p>
                <h2 className="text-overflow-safe font-serif text-3xl font-normal text-ink-primary sm:text-4xl">
                  {copy.step1.heading}
                </h2>
                <p className="text-overflow-safe max-w-2xl text-sm font-light leading-relaxed text-ink-secondary">
                  {copy.step1.intro}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {branches.map((branch) => {
                  const isSelected = branch.slug === branchSlug;
                  const hoursSummary = formatPrimaryHours(
                    branch.hours,
                    copy.step1.hoursFallback,
                  );

                  return (
                    <button
                      key={branch.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectBranch(branch.slug)}
                      className={`flex min-w-0 flex-col justify-between gap-5 border p-6 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                        isSelected
                          ? 'border-brand-primary bg-surface-warm'
                          : 'border-border-subtle bg-surface-primary hover:border-border-strong'
                      }`}
                    >
                      <div className="flex flex-col gap-2">
                        <span className="text-xs font-medium tracking-[0.18em] text-brand-accent uppercase">
                          {isSelected
                            ? copy.step1.selectedLabel
                            : copy.step1.selectLabel}
                        </span>
                        <span className="text-overflow-safe font-serif text-2xl font-normal text-ink-primary">
                          {branch.name}
                        </span>
                        <span className="text-overflow-safe text-sm font-light leading-relaxed text-ink-secondary">
                          {branch.address}
                        </span>
                      </div>

                      <div className="flex flex-col gap-1 border-t border-border-subtle pt-4 text-xs text-ink-muted">
                        <span className="text-overflow-safe">{hoursSummary}</span>
                        {branch.phones[0] ? (
                          <span className="font-medium text-ink-secondary">
                            {branch.phones[0]}
                          </span>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>

              {stepError ? (
                <p
                  role="alert"
                  className="border border-status-danger-border bg-status-danger-surface px-4 py-3 text-sm text-status-danger"
                >
                  {stepError}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border-subtle pt-6">
                <button
                  type="button"
                  disabled={!branchSlug}
                  onClick={handleContinueFromStep1}
                  className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-8 py-3 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {copy.step1.continueCta}
                </button>
              </div>
            </section>
          ) : null}

          {currentStep === 2 ? (
            <section className="flex flex-col gap-8">
              <div className="flex flex-col gap-3">
                <p className="text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
                  {copy.step2.eyebrow}
                </p>
                <h2 className="text-overflow-safe font-serif text-3xl font-normal text-ink-primary sm:text-4xl">
                  {copy.step2.heading}
                </h2>
                <p className="text-overflow-safe max-w-2xl text-sm font-light leading-relaxed text-ink-secondary">
                  {copy.step2.intro}
                </p>
              </div>

              {selectedOffer ? (
                <div className="flex flex-wrap items-center justify-between gap-4 border border-border-strong bg-surface-warm p-5">
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-xs font-medium tracking-[0.18em] text-brand-accent uppercase">
                      {copy.step2.offerBannerLabel}
                    </span>
                    <span className="text-overflow-safe font-serif text-xl font-normal text-ink-primary">
                      {selectedOffer.title}
                    </span>
                    {selectedOffer.priceBadge ? (
                      <span className="text-xs font-medium text-ink-secondary">
                        {selectedOffer.priceBadge}
                      </span>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => setOfferSlug('')}
                    className="inline-flex min-h-10 items-center justify-center rounded-pill border border-border-strong px-4 py-1.5 text-xs font-medium tracking-[0.14em] text-ink-secondary uppercase transition-colors hover:border-brand-primary hover:text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                  >
                    {copy.step2.clearOfferCta}
                  </button>
                </div>
              ) : null}

              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="booking-specialty"
                    className="text-xs font-medium tracking-[0.16em] text-ink-primary uppercase"
                  >
                    {copy.step2.specialtyLabel}
                  </label>
                  {availableServices.length > 0 ? (
                    <select
                      id="booking-specialty"
                      value={serviceSlug}
                      onChange={(event) =>
                        handleSelectService(event.target.value)
                      }
                      className="min-h-12 w-full rounded-control border border-border-strong bg-surface-primary px-4 py-3 text-sm text-ink-primary transition-colors focus:border-brand-primary focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                    >
                      <option value="">{copy.step2.specialtyPlaceholder}</option>
                      {availableServices.map((service) => (
                        <option key={service.id} value={service.slug}>
                          {service.title}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-sm font-light text-ink-muted">
                      {copy.step2.noSpecialtiesNote}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="booking-doctor"
                    className="text-xs font-medium tracking-[0.16em] text-ink-primary uppercase"
                  >
                    {copy.step2.doctorLabel}
                  </label>
                  <select
                    id="booking-doctor"
                    value={doctorSlug}
                    onChange={(event) => {
                      setDoctorSlug(event.target.value);
                      setStepError(null);
                    }}
                    className="min-h-12 w-full rounded-control border border-border-strong bg-surface-primary px-4 py-3 text-sm text-ink-primary transition-colors focus:border-brand-primary focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                  >
                    <option value="">{copy.step2.doctorAnyOption}</option>
                    {availableDoctors.map((doctor) => (
                      <option key={doctor.id} value={doctor.slug}>
                        {doctor.name} — {doctor.role}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs font-light text-ink-muted">
                    {availableDoctors.length > 0
                      ? copy.step2.doctorHint
                      : copy.step2.noDoctorsNote}
                  </p>
                </div>
              </div>

              {stepError ? (
                <p
                  role="alert"
                  className="border border-status-danger-border bg-status-danger-surface px-4 py-3 text-sm text-status-danger"
                >
                  {stepError}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-6">
                <button
                  type="button"
                  onClick={() => handleGoToStep(1)}
                  className="inline-flex min-h-11 items-center justify-center rounded-pill border border-border-strong px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:border-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {copy.step2.backCta}
                </button>

                <button
                  type="button"
                  onClick={handleContinueFromStep2}
                  className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-8 py-3 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  {copy.step2.continueCta}
                </button>
              </div>
            </section>
          ) : null}

          {currentStep === 3 ? (
            <form
              noValidate
              onSubmit={handleSubmit}
              className="flex flex-col gap-8"
            >
              <div className="flex flex-col gap-3">
                <p className="text-xs font-medium tracking-[0.2em] text-brand-accent uppercase">
                  {copy.step3.eyebrow}
                </p>
                <h2 className="text-overflow-safe font-serif text-3xl font-normal text-ink-primary sm:text-4xl">
                  {copy.step3.heading}
                </h2>
                <p className="text-overflow-safe max-w-2xl text-sm font-light leading-relaxed text-ink-secondary">
                  {copy.step3.intro}
                </p>
              </div>

              {submissionError ? (
                <div
                  role="alert"
                  aria-live="polite"
                  className={`flex flex-col gap-4 border p-6 ${
                    submissionError.tone === 'warning'
                      ? 'border-status-warning-border bg-status-warning-surface text-status-warning'
                      : 'border-status-danger-border bg-status-danger-surface text-status-danger'
                  }`}
                >
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-semibold">
                      {submissionError.heading}
                    </p>
                    <p className="text-overflow-safe text-sm leading-relaxed">
                      {submissionError.message}
                    </p>
                  </div>

                  {whatsAppUrl ? (
                    <div>
                      <a
                        href={whatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-primary px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                      >
                        {copy.feedback.continueOnWhatsAppCta}
                      </a>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="booking-date"
                    className="text-xs font-medium tracking-[0.16em] text-ink-primary uppercase"
                  >
                    {copy.step3.dateLabel}
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    required
                    min={todayDubai}
                    max={maxDateDubai}
                    value={preferredDate}
                    aria-invalid={Boolean(fieldErrors.preferredDate)}
                    aria-describedby={
                      fieldErrors.preferredDate
                        ? 'booking-date-error'
                        : 'booking-date-hint'
                    }
                    onChange={(event) => {
                      setPreferredDate(event.target.value);
                      setFieldErrors((prev) => ({
                        ...prev,
                        preferredDate: undefined,
                      }));
                    }}
                    className={`min-h-12 w-full rounded-control border bg-surface-primary px-4 py-3 text-sm text-ink-primary focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                      fieldErrors.preferredDate
                        ? 'border-status-danger'
                        : 'border-border-strong focus:border-brand-primary'
                    }`}
                  />
                  {fieldErrors.preferredDate?.[0] ? (
                    <p
                      id="booking-date-error"
                      className="text-xs text-status-danger"
                    >
                      {fieldErrors.preferredDate[0]}
                    </p>
                  ) : (
                    <p
                      id="booking-date-hint"
                      className="text-xs font-light text-ink-muted"
                    >
                      {copy.step3.dateHint}
                    </p>
                  )}
                </div>

                <fieldset className="flex flex-col gap-2">
                  <legend className="text-xs font-medium tracking-[0.16em] text-ink-primary uppercase">
                    {copy.step3.timeSlotLabel}
                  </legend>
                  <div className="grid grid-cols-3 gap-2 pt-0.5">
                    {APPOINTMENT_TIME_SLOTS.map((slot) => {
                      const isSelected = timeSlot === slot;
                      const slotCopy = copy.step3.timeSlots[slot];

                      return (
                        <button
                          key={slot}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setTimeSlot(slot)}
                          className={`flex min-h-12 flex-col items-center justify-center rounded-control border px-2 py-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                            isSelected
                              ? 'border-brand-primary bg-brand-primary text-ink-inverse'
                              : 'border-border-strong bg-surface-primary text-ink-primary hover:border-brand-primary'
                          }`}
                        >
                          <span className="text-xs font-medium">
                            {slotCopy.label}
                          </span>
                          <span
                            className={`text-xs ${
                              isSelected
                                ? 'text-ink-inverse-muted'
                                : 'text-ink-muted'
                            }`}
                          >
                            {slotCopy.range}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="booking-full-name"
                    className="text-xs font-medium tracking-[0.16em] text-ink-primary uppercase"
                  >
                    {copy.step3.fullNameLabel}
                  </label>
                  <input
                    id="booking-full-name"
                    type="text"
                    required
                    autoComplete="name"
                    maxLength={BOOKING_MAX_NAME_LENGTH}
                    placeholder={copy.step3.fullNamePlaceholder}
                    value={fullName}
                    aria-invalid={Boolean(fieldErrors.fullName)}
                    aria-describedby={
                      fieldErrors.fullName ? 'booking-name-error' : undefined
                    }
                    onChange={(event) => {
                      setFullName(event.target.value);
                      setFieldErrors((prev) => ({
                        ...prev,
                        fullName: undefined,
                      }));
                    }}
                    className={`min-h-12 w-full rounded-control border bg-surface-primary px-4 py-3 text-sm text-ink-primary placeholder:text-ink-muted/70 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                      fieldErrors.fullName
                        ? 'border-status-danger'
                        : 'border-border-strong focus:border-brand-primary'
                    }`}
                  />
                  {fieldErrors.fullName?.[0] ? (
                    <p
                      id="booking-name-error"
                      className="text-xs text-status-danger"
                    >
                      {fieldErrors.fullName[0]}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="booking-phone"
                    className="text-xs font-medium tracking-[0.16em] text-ink-primary uppercase"
                  >
                    {copy.step3.phoneLabel}
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    maxLength={BOOKING_MAX_PHONE_LENGTH}
                    placeholder={copy.step3.phonePlaceholder}
                    value={phone}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={
                      fieldErrors.phone ? 'booking-phone-error' : undefined
                    }
                    onChange={(event) => {
                      setPhone(event.target.value);
                      setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    className={`min-h-12 w-full rounded-control border bg-surface-primary px-4 py-3 text-sm text-ink-primary placeholder:text-ink-muted/70 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                      fieldErrors.phone
                        ? 'border-status-danger'
                        : 'border-border-strong focus:border-brand-primary'
                    }`}
                  />
                  {fieldErrors.phone?.[0] ? (
                    <p
                      id="booking-phone-error"
                      className="text-xs text-status-danger"
                    >
                      {fieldErrors.phone[0]}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="booking-email"
                    className="text-xs font-medium tracking-[0.16em] text-ink-primary uppercase"
                  >
                    {copy.step3.emailLabel}
                  </label>
                  <span className="text-xs font-light text-ink-muted">
                    {copy.step3.emailOptionalTag}
                  </span>
                </div>
                <input
                  id="booking-email"
                  type="email"
                  autoComplete="email"
                  placeholder={copy.step3.emailPlaceholder}
                  value={email}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? 'booking-email-error' : undefined
                  }
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  className={`min-h-12 w-full rounded-control border bg-surface-primary px-4 py-3 text-sm text-ink-primary placeholder:text-ink-muted/70 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                    fieldErrors.email
                      ? 'border-status-danger'
                      : 'border-border-strong focus:border-brand-primary'
                  }`}
                />
                {fieldErrors.email?.[0] ? (
                  <p
                    id="booking-email-error"
                    className="text-xs text-status-danger"
                  >
                    {fieldErrors.email[0]}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="booking-notes"
                    className="text-xs font-medium tracking-[0.16em] text-ink-primary uppercase"
                  >
                    {copy.step3.notesLabel}
                  </label>
                  <span className="text-xs font-light text-ink-muted">
                    {copy.step3.notesOptionalTag} · {notesCounter}
                  </span>
                </div>
                <textarea
                  id="booking-notes"
                  rows={3}
                  maxLength={BOOKING_MAX_NOTES_LENGTH}
                  placeholder={copy.step3.notesPlaceholder}
                  value={notes}
                  aria-invalid={Boolean(fieldErrors.notes)}
                  aria-describedby={
                    fieldErrors.notes ? 'booking-notes-error' : undefined
                  }
                  onChange={(event) => {
                    setNotes(event.target.value);
                    setFieldErrors((prev) => ({ ...prev, notes: undefined }));
                  }}
                  className={`w-full rounded-control border bg-surface-primary px-4 py-3 text-sm text-ink-primary placeholder:text-ink-muted/70 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent ${
                    fieldErrors.notes
                      ? 'border-status-danger'
                      : 'border-border-strong focus:border-brand-primary'
                  }`}
                />
                {fieldErrors.notes?.[0] ? (
                  <p
                    id="booking-notes-error"
                    className="text-xs text-status-danger"
                  >
                    {fieldErrors.notes[0]}
                  </p>
                ) : null}
              </div>

              {/* Hidden honeypot field for automated bot trapping */}
              <div aria-hidden="true" className="sr-only">
                <label htmlFor="booking-website">
                  {copy.step3.websiteHoneypotLabel}
                </label>
                <input
                  id="booking-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </div>

              <p className="text-overflow-safe text-xs font-light leading-relaxed text-ink-muted">
                {copy.step3.privacyNote}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-6">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleGoToStep(2)}
                  className="inline-flex min-h-11 items-center justify-center rounded-pill border border-border-strong px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-ink-primary uppercase transition-colors hover:border-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent disabled:opacity-45"
                >
                  {copy.step3.backCta}
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                  className="inline-flex min-h-12 items-center justify-center rounded-pill bg-brand-primary px-9 py-3 text-xs font-medium tracking-[0.16em] text-ink-inverse uppercase transition-colors hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent disabled:cursor-wait disabled:opacity-60"
                >
                  {isSubmitting
                    ? copy.step3.submittingCta
                    : copy.step3.submitCta}
                </button>
              </div>
            </form>
          ) : null}
        </div>

        <div className="min-w-0 lg:col-span-4">
          <BookingSummaryAside
            branchName={selectedBranch?.name ?? null}
            offerTitle={selectedOffer?.title ?? null}
            serviceTitle={selectedService?.title ?? null}
            doctorName={selectedDoctor?.name ?? null}
            preferredDate={preferredDate}
            timeSlotLabel={activeTimeSlotCopy.label}
            whatsAppUrl={whatsAppUrl}
            copy={copy.summary}
          />
        </div>
      </div>
    </div>
  );
}
