import type { Dictionary } from '../types';

export const enDictionary: Dictionary = {
  brand: {
    officialName: '7 Dimensions Medical Centre',
    shortName: '7DMC',
    region: 'Dubai, UAE',
    tagline:
      'Multi-specialty medical, dental, and aesthetic care across Arjan and Jumeirah.',
  },
  metadata: {
    title: '7 Dimensions Medical Centre | Dubai — Arjan & Jumeirah',
    description:
      'Modern multi-specialty medical, dental, and aesthetic clinic in Arjan and Jumeirah, Dubai.',
  },
  states: {
    fallbackTitle: 'Information unavailable',
    fallbackDescription:
      'We could not display the details right now. Please try again shortly.',
    loading: {
      badge: 'Loading',
      title: 'Preparing clinic information',
      description:
        'Retrieving verified branch schedules, specialties, and medical specialists.',
    },
    error: {
      badge: 'Attention',
      title: 'Unable to load this section',
      description:
        'Please refresh the page or contact our reception team directly if the issue persists.',
    },
    empty: {
      badge: 'No items',
      title: 'No entries available yet',
      description:
        'New clinic updates and published content will appear here once added.',
    },
    ready: {
      badge: 'Ready',
      title: 'Foundation active for English and Arabic layouts',
      description:
        'Semantic design tokens, accessible contrast ratios, and text overflow safeguards are verified.',
    },
  },
  navigation: {
    skipToMain: 'Skip to main content',
    homeAriaLabel: '7 Dimensions Medical Centre — Home',
    primaryNavAriaLabel: 'Primary navigation',
    mobileMenuOpenLabel: 'Open navigation menu',
    mobileMenuCloseLabel: 'Close navigation menu',
    mobileNavAriaLabel: 'Mobile navigation',
    items: {
      locations: 'Locations',
      services: 'Specialties',
      doctors: 'Doctors',
      insurance: 'Insurance',
    },
    bookAppointmentCta: 'Book Appointment',
    whatsappCta: 'WhatsApp',
  },
  footer: {
    taglineFallback:
      'Multi-specialty medical, dental, and aesthetic care in Arjan and Jumeirah, Dubai.',
    locationsHeading: 'Dubai Clinics',
    navigationHeading: 'Explore',
    coverageHeading: 'Insurance & Payments',
    licensesHeading: 'Licensing & Compliance',
    socialHeading: 'Connect',
    dhaLabel: 'DHA Licensed',
    mohLabel: 'MOH Licensed',
    tabbyTitle: 'Split in 4 interest-free payments with Tabby',
    tabbyAction: 'Learn about Tabby',
    insuranceSummary:
      'Direct billing across 15+ major UAE insurance networks. Contact our reception to confirm your plan.',
    callLabel: 'Call',
    whatsappLabel: 'WhatsApp',
    directionsLabel: 'Google Maps',
    hoursFallback: 'Daily · Please call for consultation hours',
    branchesUnavailable:
      'Clinic details are temporarily unavailable. Please check back shortly.',
    languageNote: 'English · Arabic RTL ready',
    copyrightSuffix: 'All rights reserved.',
    socialLabels: {
      instagram: 'Instagram',
      facebook: 'Facebook',
      linkedin: 'LinkedIn',
      youtube: 'YouTube',
      tiktok: 'TikTok',
      x: 'X',
    },
  },
  home: {
    sampleBanner: {
      badge: 'Sample data',
      message:
        'Previewing sample clinic details until Sanity CMS is connected.',
    },
    loading: {
      srLabel: 'Loading 7 Dimensions Medical Centre homepage',
    },
    hero: {
      eyebrow: 'Arjan & Jumeirah · Dubai',
      headline: 'Seven Dimensions of Modern Care',
      subheadline:
        'DHA & MOH licensed multi-specialty medical, dental, and aesthetic care across Arjan and Jumeirah.',
      imageAlt:
        'Sunlit travertine reception lounge at 7 Dimensions Medical Centre in Dubai',
      trustSignals: [
        'DHA & MOH Licensed',
        'Arjan & Jumeirah',
        '15+ Insurance Partners',
        'Tabby Available',
      ],
      branchSelectorLabel: 'Select clinic',
      branchSelectorAriaLabel: 'Select clinic branch',
      activeClinicLabel: 'Selected clinic',
      addressLabel: 'Address',
      hoursLabel: 'Clinic hours',
      phoneLabel: 'Reception',
      bookCta: 'Book Appointment',
      whatsappCta: 'WhatsApp',
      whatsappUnavailable: 'WhatsApp unavailable',
      whatsappMessageTemplate:
        'Hello 7DMC, I would like to book an appointment at the {branch} branch.',
      playFilmCta: 'Play Clinic Film',
      filmModalTitle: '7 Dimensions Medical Centre — Clinic Film',
      filmModalCloseLabel: 'Close clinic film',
      filmIframeTitle: '7 Dimensions Medical Centre official clinic film',
      filmUnavailable: 'Clinic film unavailable',
      hoursFallback: 'Daily · 09:00 AM – 09:00 PM',
      phoneFallback: 'Call reception for consultation hours',
      branchEmptyTitle: 'Clinic details coming soon',
      branchEmptyDescription:
        'Branch addresses and direct booking lines for Arjan and Jumeirah will appear here once published.',
      branchErrorTitle: 'Unable to load clinic selector',
      branchErrorDescription:
        'We could not retrieve live branch schedules right now. Please refresh shortly.',
    },
    locations: {
      eyebrow: '03 — Dubai Clinics',
      heading: 'Arjan & Jumeirah',
      intro:
        'Two sunlit private clinics offering punctual appointments, unhurried consultations, and direct WhatsApp reception.',
      addressLabel: 'Address',
      hoursLabel: 'Hours',
      phoneLabel: 'Telephone',
      callCta: 'Call clinic',
      whatsappCta: 'WhatsApp',
      directionsCta: 'Google Maps',
      exploreBranchCta: 'Explore branch',
      whatsappUnavailable: 'WhatsApp unavailable',
      hoursFallback: 'Please contact reception for current hours',
      openDailyBadge: 'Dubai, UAE',
      errorBadge: 'Unavailable',
      errorTitle: 'Unable to load clinic locations',
      errorDescription:
        'Branch details could not be loaded right now. Please refresh or try again shortly.',
      emptyBadge: 'No clinics',
      emptyTitle: 'No clinic branches published yet',
      emptyDescription:
        'Verified details for our Arjan and Jumeirah clinics will appear here once published.',
    },
    services: {
      eyebrow: '01 — Our Disciplines',
      heading: 'Curated Specialties',
      intro:
        'Evidence-based medical, dental, and aesthetic care tailored with calm precision across Dubai.',
      featuredBadge: 'Featured',
      treatmentsLabel: 'Key treatments',
      availableAtLabel: 'Available at',
      allBranchesLabel: 'Arjan & Jumeirah',
      bookCta: 'Request consultation',
      exploreServiceCta: 'View specialty',
      exploreAllCta: 'Explore all specialties',
      exploreAllTemplate: 'Explore all {count} specialties',
      placeholderCaption: 'Clinical Care · 7DMC',
      categoryLabels: {
        medical: 'Medical',
        dental: 'Dental',
        aesthetics: 'Aesthetics',
      },
      errorBadge: 'Unavailable',
      errorTitle: 'Unable to load specialties',
      errorDescription:
        'Our specialties directory is temporarily unavailable. Please refresh or message reception.',
      emptyBadge: 'No specialties',
      emptyTitle: 'No specialties published yet',
      emptyDescription:
        'Medical, dental, and aesthetic specialties will appear here once published.',
    },
    doctors: {
      eyebrow: '02 — Medical Team',
      heading: 'Leading Specialists',
      intro:
        'DHA & MOH licensed physicians, dentists, and dermatologists dedicated to unhurried clinical care.',
      specialtiesLabel: 'Specialty',
      branchesLabel: 'Clinics',
      languagesLabel: 'Languages',
      allBranchesLabel: 'Arjan & Jumeirah',
      portraitAltPrefix: 'Clinical portrait of',
      meetAllCta: 'Meet all specialists',
      meetAllTemplate: 'Meet all {count} specialists',
      errorBadge: 'Unavailable',
      errorTitle: 'Unable to load medical team',
      errorDescription:
        'Doctor profiles could not be retrieved right now. Please refresh or contact reception.',
      emptyBadge: 'No profiles',
      emptyTitle: 'Medical team profiles coming soon',
      emptyDescription:
        'Specialist profiles for Arjan and Jumeirah will appear here once published.',
    },
    offers: {
      eyebrow: 'Seasonal Packages',
      heading: 'Curated Clinical Offers',
      intro:
        'Transparent clinical packages available at our Arjan and Jumeirah branches.',
      availableAtLabel: 'Valid at',
      allBranchesLabel: 'Arjan & Jumeirah',
      bookCta: 'Enquire now',
      errorBadge: 'Unavailable',
      errorTitle: 'Unable to load active offers',
      errorDescription:
        'Promotional packages are temporarily unavailable. Please check again shortly.',
    },
    insurance: {
      eyebrow: '04 — Insurance & Flexible Care',
      heading: 'Direct Billing & Tabby',
      intro:
        'Direct billing across major UAE medical insurance networks, alongside 4 interest-free payments for eligible treatments.',
      partnerCoverageFallback: 'Direct Billing Network',
      partnersStripAlt:
        'Selected UAE medical insurance partners including NextCare, Almadallah, and MSH',
      viewAllCta: 'View all insurance partners',
      viewAllWithCountTemplate: 'View all {count} insurance partners',
      tabbyBadge: '4 interest-free payments',
      tabbyLogoAlt: 'Tabby',
      tabbyTitle: 'Split in 4 interest-free payments',
      tabbyDescription:
        'Divide eligible dental, dermatology, and aesthetic treatments into 4 transparent monthly installments with zero interest.',
      tabbyCta: 'Learn about Tabby',
      trustQuote:
        'Calm, minimalist atmosphere that feels nothing like a crowded hospital. Transparent advice and thoughtful follow-up from reception to consultation.',
      trustQuoteAuthor: 'Elena R. · Jumeirah Branch',
      trustQuoteIllustrative: 'Illustrative patient note (sample mode)',
      errorBadge: 'Unavailable',
      errorTitle: 'Unable to load insurance partners',
      errorDescription:
        'Our insurance directory is temporarily unavailable. Please confirm your coverage with reception.',
      emptyBadge: 'No partners listed',
      emptyTitle: 'Insurance directory updating',
      emptyDescription:
        'Accepted UAE insurance networks will appear here once published.',
    },
    testimonials: {
      eyebrow: 'Patient Experience',
      heading: 'Trusted by families across Dubai',
      intro:
        'Patients choose 7DMC for punctual appointments, clear clinical explanations, and a spotless, reassuring environment.',
      illustrativeBadge: 'Illustrative feedback (sample mode)',
      items: [
        {
          id: 'punctuality',
          quote:
            'Booking via WhatsApp took less than two minutes and I was seen right on time. The doctor explained every step clearly without rushing.',
          patientName: 'Nadia K.',
          visitContext: 'Family Medicine Consultation',
          branchLabel: 'Arjan Branch',
        },
        {
          id: 'dental-care',
          quote:
            'Spotless clinic and genuinely gentle dental care. Insurance approval was handled smoothly at reception before my appointment.',
          patientName: 'Tariq M.',
          visitContext: 'Preventive Dental Care',
          branchLabel: 'Jumeirah Branch',
        },
        {
          id: 'dermatology',
          quote:
            'Calm, minimalist atmosphere that feels nothing like a crowded hospital. Transparent advice and thoughtful follow-up after my skin consultation.',
          patientName: 'Elena R.',
          visitContext: 'Dermatology & Aesthetics',
          branchLabel: 'Jumeirah Branch',
        },
      ],
    },
    finalCta: {
      eyebrow: 'Private Consultations',
      heading: 'Begin your care in Arjan or Jumeirah',
      description:
        'Reserve your preferred consultation slot or message our clinic reception directly on WhatsApp.',
      selectBranchLabel: 'Direct branch reception',
      bookCta: 'Book Appointment',
      callCta: 'Call',
      whatsappCta: 'WhatsApp',
      whatsappUnavailable: 'WhatsApp unavailable',
      hoursFallback: 'Daily · 09:00 AM – 09:00 PM',
      fallbackReceptionNote:
        'Branch contact lines will appear here as soon as clinic details are published.',
    },
  },
  locations: {
    metadata: {
      title: 'Dubai Clinics — Arjan & Jumeirah | 7 Dimensions Medical Centre',
      description:
        'Visit 7 Dimensions Medical Centre in Arjan or Jumeirah, Dubai. Verified addresses, clinic hours, direct reception lines, interactive maps, and WhatsApp booking.',
      branchTitleTemplate:
        '{branch} Clinic, Dubai | 7 Dimensions Medical Centre',
      branchDescriptionTemplate:
        'Explore 7 Dimensions Medical Centre in {branch}, Dubai — clinic address, hours, available specialties, medical specialists, directions, and direct WhatsApp reception.',
    },
    breadcrumbHome: 'Home',
    breadcrumbLocations: 'Locations',
    breadcrumbAriaLabel: 'Breadcrumb',
    index: {
      eyebrow: 'Dubai Clinics',
      heading: 'Arjan & Jumeirah',
      intro:
        'Two calm private clinics in Dubai designed for unhurried consultations, punctual care, and direct reception support.',
      jumpToPrefix: 'Explore',
      exploreBranchCta: 'Explore branch',
      insuranceCrossLinkEyebrow: 'Insurance & Flexible Care',
      insuranceCrossLinkTitle: 'Direct billing across 15+ UAE networks & Tabby',
      insuranceCrossLinkDescription:
        'Confirm your accepted medical insurance network or split eligible treatments into 4 interest-free payments before your visit.',
      insuranceCrossLinkCta: 'View insurance directory',
    },
    detail: {
      eyebrowPrefix: 'Dubai Clinic',
      addressLabel: 'Address',
      hoursLabel: 'Clinic Hours',
      phonesLabel: 'Reception Telephone',
      phoneFallback: 'Contact WhatsApp reception for direct assistance',
      hoursFallback: 'Daily · Please contact reception for current hours',
      whatsappCta: 'WhatsApp Reception',
      whatsappUnavailable: 'WhatsApp unavailable',
      directionsCta: 'Google Maps',
      bookCta: 'Book Appointment',
      specialtiesEyebrow: '01 — Specialties',
      specialtiesHeadingTemplate: 'Disciplines at {branch}',
      specialtiesIntro:
        'Evidence-based medical, dental, and aesthetic care available at this clinic.',
      specialtiesMoreHeading: 'Additional Specialties at This Clinic',
      specialtiesViewServiceCta: 'View specialty',
      specialtiesExploreAllTemplate: 'Explore all specialties in {branch}',
      specialtiesEmptyBadge: 'Updating',
      specialtiesEmptyTitle: 'Specialties list updating',
      specialtiesEmptyDescription:
        'Clinical specialties assigned to this branch will appear here once published.',
      specialtiesErrorBadge: 'Unavailable',
      specialtiesErrorTitle: 'Unable to load branch specialties',
      specialtiesErrorDescription:
        'We could not retrieve the specialties for this clinic right now. Please refresh or contact reception.',
      doctorsEyebrow: '02 — Medical Team',
      doctorsHeadingTemplate: 'Specialists at {branch}',
      doctorsIntro:
        'DHA & MOH licensed clinicians consulting at this Dubai location.',
      doctorsViewAllTemplate: 'View all specialists in {branch}',
      doctorsEmptyBadge: 'Updating',
      doctorsEmptyTitle: 'Specialist roster updating',
      doctorsEmptyDescription:
        'Doctor profiles assigned to this branch will appear here once published.',
      doctorsErrorBadge: 'Unavailable',
      doctorsErrorTitle: 'Unable to load branch specialists',
      doctorsErrorDescription:
        'Doctor profiles for this clinic are temporarily unavailable. Please refresh shortly.',
      otherBranchEyebrow: 'Also in Dubai',
      otherBranchHeading: 'Visit our sister clinic',
      otherBranchCtaTemplate: 'Explore {branch}',
      allLocationsCta: 'Compare both clinics',
      branchErrorBadge: 'Unavailable',
      branchErrorTitle: 'Unable to load clinic details',
      branchErrorDescription:
        'We could not retrieve this clinic location right now. Please refresh or view all locations shortly.',
    },
    map: {
      eyebrow: 'Interactive Map',
      placeholderNote:
        'Loaded on demand to keep mobile browsing fast and private.',
      loadMapCta: 'Load interactive map',
      openDirectionsCta: 'Open in Google Maps',
      iframeTitleTemplate: 'Google Maps location for 7DMC {branch} clinic',
      mapUnavailableNote:
        'Interactive preview unavailable — use Google Maps for turn-by-turn directions.',
    },
  },
  insurancePage: {
    metadata: {
      title:
        'Insurance Partners & Tabby | 7 Dimensions Medical Centre Dubai',
      description:
        'Search accepted UAE medical insurance networks at 7 Dimensions Medical Centre in Arjan and Jumeirah, and learn about 4 interest-free payments with Tabby.',
    },
    breadcrumbHome: 'Home',
    breadcrumbInsurance: 'Insurance & Tabby',
    breadcrumbAriaLabel: 'Breadcrumb',
    eyebrow: 'Insurance & Flexible Care',
    heading: 'Insurance Partners & Tabby',
    intro:
      'Direct billing across leading UAE medical insurance networks, paired with transparent 4-installment payment plans via Tabby.',
    directory: {
      eyebrow: '01 — Accepted Networks',
      heading: 'Insurance Directory',
      searchLabel: 'Search insurance partner',
      searchPlaceholder: 'Search by insurer or network (e.g. Daman, NextCare, Cigna)',
      clearSearchCta: 'Clear search',
      countTemplate: 'Showing {count} of {total} insurance partners',
      partnersStripAlt:
        'Selected UAE medical insurance partners accepted at 7 Dimensions Medical Centre',
      coverageFallback: 'Direct Billing — Selected Networks',
      noMatchesBadge: 'No matches',
      noMatchesTitle: 'No matching insurance partner found',
      noMatchesDescriptionTemplate:
        'No listed network matches "{query}". Clear your search or message our reception team to verify your specific policy.',
      errorBadge: 'Unavailable',
      errorTitle: 'Unable to load insurance directory',
      errorDescription:
        'Our accepted insurance list is temporarily unavailable. Please message reception directly to confirm your coverage.',
      emptyBadge: 'Updating',
      emptyTitle: 'Insurance directory updating',
      emptyDescription:
        'Accepted UAE insurance networks will appear here once published.',
    },
    tabby: {
      eyebrow: '02 — Flexible Payments',
      heading: 'Split in 4 interest-free payments',
      description:
        'Divide eligible dental, dermatology, and aesthetic treatments into 4 transparent monthly installments with zero interest and no hidden fees.',
      cta: 'Learn about Tabby',
      logoAlt: 'Tabby',
    },
    verification: {
      eyebrow: '03 — Policy Verification',
      heading: 'Confirm your coverage before your visit',
      description:
        'Coverage varies by network tier and treatment. Share your Emirates ID or insurance card details with our Arjan or Jumeirah reception for quick pre-visit confirmation.',
      callCta: 'Call',
      whatsappCta: 'Verify via WhatsApp',
      whatsappUnavailable: 'WhatsApp unavailable',
      whatsappMessageTemplate:
        'Hello 7DMC, I would like to verify my medical insurance coverage at the {branch} branch.',
      branchesUnavailable:
        'Direct branch contacts are temporarily unavailable. Please try again shortly.',
      exploreLocationsCta: 'View clinic locations',
    },
  },
  servicesPage: {
    metadata: {
      title:
        'Medical, Dental & Aesthetic Specialties | 7 Dimensions Medical Centre Dubai',
      description:
        'Explore 17 medical, dental, and aesthetic specialties at 7 Dimensions Medical Centre in Arjan and Jumeirah, Dubai. Filter by discipline or clinic and book online or via WhatsApp.',
      detailTitleTemplate: '{service} in Dubai | 7 Dimensions Medical Centre',
      detailDescriptionFallbackTemplate:
        'Explore {service} at 7 Dimensions Medical Centre in Arjan and Jumeirah, Dubai — treatments, clinical approach, specialists, and direct WhatsApp booking.',
    },
    breadcrumbHome: 'Home',
    breadcrumbServices: 'Specialties',
    breadcrumbAriaLabel: 'Breadcrumb',
    index: {
      eyebrow: 'Clinical Disciplines · Dubai',
      heading: 'Medical, Dental & Aesthetic Specialties',
      intro:
        'Seventeen integrated clinical disciplines across Arjan and Jumeirah — delivered by DHA & MOH licensed specialists in a calm, unhurried setting.',
      directoryEyebrow: '01 — Complete Directory',
      directoryHeading: 'Browse by Discipline or Clinic',
      categoryFilterLabel: 'Discipline',
      branchFilterLabel: 'Clinic Branch',
      allCategoriesLabel: 'All',
      allBranchesLabel: 'All Branches',
      searchLabel: 'Search specialty or treatment',
      searchPlaceholder: 'Search by specialty or treatment (e.g. Dental, Radiology, Hijama)',
      clearSearchCta: 'Clear search',
      countTemplate: 'Showing {count} of {total} specialties',
      featuredEyebrow: 'Featured Disciplines',
      indexEyebrow: 'Specialties Index',
      viewSpecialtyCta: 'View specialty',
      treatmentsCountTemplate: '{count} key treatments',
      availableAtFallback: 'Arjan & Jumeirah',
      noMatchesBadge: 'No matches',
      noMatchesTitle: 'No specialties match your current filters',
      noMatchesDescription:
        'Adjust your discipline, branch, or search term to explore all clinical services available at 7 Dimensions Medical Centre.',
      resetFiltersCta: 'Reset filters',
      errorBadge: 'Unavailable',
      errorTitle: 'Unable to load specialties directory',
      errorDescription:
        'Our clinical specialties list is temporarily unavailable. Please refresh the page or message reception directly.',
      emptyBadge: 'Updating',
      emptyTitle: 'Specialties directory updating',
      emptyDescription:
        'Published medical, dental, and aesthetic disciplines will appear here shortly.',
    },
    detail: {
      overviewEyebrow: '01 — Clinical Approach',
      overviewHeading: 'Overview & Care Philosophy',
      treatmentsEyebrow: '02 — Included Care',
      treatmentsHeading: 'Key Treatments & Procedures',
      treatmentsIntro:
        'Every care plan is tailored following an individual consultation with your specialist.',
      faqsEyebrow: '03 — Patient Guidance',
      faqsHeading: 'Frequently Asked Questions',
      faqsIntro:
        'Clear answers to help you prepare for your consultation in Arjan or Jumeirah.',
      branchesEyebrow: '04 — Available Clinics',
      branchesHeading: 'Where This Specialty Is Offered',
      branchesIntro:
        'Visit either clinic for punctual consultations, transparent care, and direct reception support.',
      viewClinicCta: 'View clinic details',
      branchesEmptyNote:
        'Please contact our Arjan or Jumeirah reception team to confirm clinic availability for this specialty.',
      doctorsEyebrow: '05 — Medical Team',
      doctorsHeading: 'Consulting Specialists',
      doctorsIntro:
        'DHA & MOH licensed clinicians dedicated to thoughtful, unhurried patient care.',
      doctorsEmptyBadge: 'Reception Matching',
      doctorsEmptyTitle: 'Specialist roster updating for this discipline',
      doctorsEmptyDescription:
        'Message our Arjan or Jumeirah reception on WhatsApp and our care coordinator will pair you with the right DHA-licensed clinician.',
      doctorsErrorBadge: 'Unavailable',
      doctorsErrorTitle: 'Unable to load consulting specialists',
      doctorsErrorDescription:
        'Specialist profiles could not be retrieved right now. Please refresh shortly or contact reception.',
      bookingEyebrow: 'Private Consultation',
      bookingHeadingTemplate: 'Book your {service} consultation',
      bookingDescription:
        'Select your preferred Dubai clinic to request an appointment or open a pre-filled WhatsApp message directly with reception.',
      selectBranchLabel: 'Preferred clinic',
      selectBranchAriaLabel: 'Select clinic branch for this specialty',
      bookAppointmentCta: 'Book Appointment',
      whatsappCta: 'WhatsApp Reception',
      whatsappUnavailable: 'WhatsApp unavailable',
      whatsappMessageTemplate:
        'Hello 7DMC, I would like to book a {service} consultation at the {branch} branch.',
      relatedEyebrow: 'Continue Exploring',
      relatedHeading: 'Related Specialties',
      allSpecialtiesCta: 'Explore all specialties',
      serviceErrorBadge: 'Unavailable',
      serviceErrorTitle: 'Unable to load this specialty',
      serviceErrorDescription:
        'We could not retrieve details for this clinical specialty right now. Please return to the full directory or try again shortly.',
    },
  },
  doctorsPage: {
    metadata: {
      title: 'Medical Team & Specialists in Dubai | 7 Dimensions Medical Centre',
      description:
        'Meet the DHA & MOH licensed physicians, dentists, dermatologists, and clinical therapists at 7 Dimensions Medical Centre in Arjan and Jumeirah, Dubai. Filter by clinic or specialty and book directly.',
      detailTitleTemplate:
        '{doctor} — {role} | 7 Dimensions Medical Centre Dubai',
      detailDescriptionFallbackTemplate:
        'Book a consultation with {doctor}, {role} at 7 Dimensions Medical Centre in Dubai.',
    },
    breadcrumbHome: 'Home',
    breadcrumbDoctors: 'Doctors',
    breadcrumbAriaLabel: 'Breadcrumb',
    index: {
      eyebrow: 'Medical Team · Dubai',
      heading: 'Leading Specialists',
      intro:
        'DHA & MOH licensed physicians, dentists, dermatologists, and clinical therapists across Arjan and Jumeirah — dedicated to calm, unhurried care.',
      directoryEyebrow: '01 — Specialist Directory',
      directoryHeading: 'Browse by Clinic or Specialty',
      branchFilterLabel: 'Clinic Branch',
      allBranchesLabel: 'All Branches',
      specialtyFilterLabel: 'Specialty',
      allSpecialtiesLabel: 'All Specialties',
      searchLabel: 'Search specialist, specialty, or language',
      searchPlaceholder:
        'Search by name, specialty, or language (e.g. Dr. Jamil, Dental, Arabic)',
      clearSearchCta: 'Clear search',
      countTemplate: 'Showing {count} of {total} specialists',
      viewProfileCta: 'View profile',
      availableAtFallback: 'Arjan & Jumeirah',
      noMatchesBadge: 'No matches',
      noMatchesTitle: 'No specialists match your current filters',
      noMatchesDescription:
        'Adjust your clinic branch, specialty, or search term to explore all medical specialists at 7 Dimensions Medical Centre.',
      resetFiltersCta: 'Reset filters',
      errorBadge: 'Unavailable',
      errorTitle: 'Unable to load medical team directory',
      errorDescription:
        'Our specialist directory is temporarily unavailable. Please refresh the page or message reception directly.',
      emptyBadge: 'Updating',
      emptyTitle: 'Specialist directory updating',
      emptyDescription:
        'Published doctor profiles for Arjan and Jumeirah will appear here shortly.',
    },
    detail: {
      specialtiesLabel: 'Specialties',
      branchesLabel: 'Consulting Clinics',
      languagesLabel: 'Languages Spoken',
      biographyEyebrow: 'Clinical Profile',
      biographyFallback:
        'DHA-licensed specialist dedicated to attentive, evidence-based patient care at 7 Dimensions Medical Centre in Dubai.',
      bookingEyebrow: 'Direct Consultation',
      bookingHeadingTemplate: 'Book with {doctor}',
      bookingDescription:
        'Select your preferred Dubai clinic to request an appointment with this specialist or open a pre-filled WhatsApp message directly with reception.',
      selectBranchLabel: 'Preferred clinic',
      selectBranchAriaLabel: 'Select clinic branch for this specialist',
      bookWithDoctorTemplate: 'Book with {doctor}',
      whatsappCta: 'WhatsApp',
      whatsappUnavailable: 'WhatsApp unavailable',
      whatsappMessageTemplate:
        'Hello 7DMC, I would like to book an appointment with {doctor} at the {branch} branch.',
      colleaguesEyebrow: 'Related Specialists',
      colleaguesHeading: 'Colleagues in Related Specialties',
      viewProfileCta: 'View profile',
      allDoctorsCta: 'Meet all specialists',
      doctorErrorBadge: 'Unavailable',
      doctorErrorTitle: 'Unable to load specialist profile',
      doctorErrorDescription:
        'We could not retrieve this doctor profile right now. Please return to the medical team directory or try again shortly.',
    },
  },
  homePreview: {
    statusBadge: 'Clinical Platform Foundation',
    headline: '7 Dimensions Medical Centre',
    subheadline:
      'Minimalist, mobile-first healthcare experience crafted for patients visiting our Arjan and Jumeirah clinics in Dubai.',
    locationsHeading: 'Our Dubai Clinics',
    locationsIntro:
      'Two dedicated medical centres designed for calm, accessible multi-specialty care.',
    branches: [
      {
        id: 'arjan',
        name: 'Arjan',
        cityLabel: 'Dubai, UAE',
        focus:
          'Comprehensive family medicine, dental care, dermatology, and specialist consultations in Arjan.',
      },
      {
        id: 'jumeirah',
        name: 'Jumeirah',
        cityLabel: 'Dubai, UAE',
        focus:
          'Patient-centred medical, dental, and aesthetic treatments in the heart of Jumeirah.',
      },
    ],
    foundationHeading: 'Design System & Interface Readiness',
    foundationIntro:
      'Provisional launch surface confirming our semantic palette, typography, resilient UI states, and multilingual architecture before connecting live clinic content.',
    paletteHeading: 'Semantic Palette Tokens',
    resilienceHeading: 'Visual Resilience States',
    localeReadinessLabel: 'Language & Direction Support',
    localeReadinessValue: 'English (LTR) active · Arabic (RTL) structure ready',
    swatches: [
      {
        id: 'surfacePrimary',
        label: 'Primary Surface',
        role: 'Clean clinical canvas',
      },
      {
        id: 'surfaceSecondary',
        label: 'Pearl Surface',
        role: 'Subtle section contrast',
      },
      {
        id: 'inkPrimary',
        label: 'Deep Charcoal',
        role: 'High-contrast body ink',
      },
      {
        id: 'brandPrimary',
        label: '7DMC Charcoal',
        role: 'Primary brand authority',
      },
      {
        id: 'brandAccent',
        label: 'Warm Bronze',
        role: 'Refined editorial accents',
      },
    ],
    footerNote:
      '7 Dimensions Medical Centre — Arjan & Jumeirah, Dubai. Full public experience coming in subsequent milestones.',
  },
  cms: {
    sampleDataBadge: 'Sample data',
    sampleDataTitle: 'Showing sample clinic data',
    sampleDataDescription:
      'Sanity CMS is not configured in this environment yet. Displaying verified sample clinic records until live credentials are added.',
    branchesEmptyBadge: 'No clinics published',
    branchesEmptyTitle: 'No clinic branches published yet',
    branchesEmptyDescription:
      'Clinic details for Arjan and Jumeirah will appear here once published in the Content Studio.',
    branchesErrorBadge: 'Content unavailable',
    branchesErrorTitle: 'Unable to load clinic branches',
    branchesErrorDescription:
      'We could not retrieve live clinic information right now. Please refresh shortly or contact reception directly.',
  },
  studio: {
    metadataTitle: '7DMC Content Studio',
    metadataDescription:
      'Authorized editorial workspace for 7 Dimensions Medical Centre.',
    unconfiguredBadge: 'Setup required',
    unconfiguredTitle: 'Content Studio is not configured yet',
    unconfiguredDescription:
      'Set the public Sanity project identifiers to launch the embedded Content Studio.',
    requiredVariablesHeading: 'Required public environment variables',
    requiredVariablesHint:
      'Add these public identifiers to .env.local for local development or to your deployment settings, then restart the server.',
  },
} as const;
