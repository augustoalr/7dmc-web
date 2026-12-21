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
    mobileSpecialtiesExpandLabel: 'Expand specialties menu',
    mobileSpecialtiesCollapseLabel: 'Collapse specialties menu',
    mobileSpecialtiesViewAllTemplate: 'View All Specialties ({count})',
    mobileSpecialtiesViewAllCta: 'View All Specialties',
    items: {
      about: 'About',
      locations: 'Locations',
      services: 'Specialties',
      doctors: 'Doctors',
      insurance: 'Insurance',
      offers: 'Offers',
      blog: 'Blog',
      careers: 'Careers',
    },
    bookAppointmentCta: 'Book Appointment',
    floatingBookShortCta: 'Book',
    whatsappCta: 'WhatsApp',
    floatingActionsAriaLabel: 'Quick clinic actions',
    floatingWhatsappAriaLabel: 'Chat with clinic reception on WhatsApp',
    floatingChooseBranchHeading: 'WhatsApp Reception',
    floatingChooseBranchPrompt: 'Select your Dubai clinic',
    floatingCloseSelectorLabel: 'Close clinic selector',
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
      carouselAriaLabel: 'Medical specialists carousel',
      previousAriaLabel: 'Previous specialist',
      nextAriaLabel: 'Next specialist',
      pauseLabel: 'Pause',
      resumeLabel: 'Resume',
      pauseAriaLabel: 'Pause automatic specialist carousel',
      resumeAriaLabel: 'Resume automatic specialist carousel',
      slideStatusTemplate: 'Showing specialist {current} of {total}',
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
      featuredBadge: 'Featured Offer',
      availableAtLabel: 'Valid at',
      allBranchesLabel: 'Arjan & Jumeirah',
      bookCta: 'Book This Offer',
      exploreAllCta: 'Explore all offers',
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
      eyebrow: '05 — Patient Reviews',
      heading: 'What Our Patients Say',
      intro:
        'Verified patient experiences across our medical, dental, and aesthetic departments in Dubai.',
      verifiedSourceLabel: 'Verified Google Reviews · Dubai',
      fiveStarsAriaLabel: 'Rated 5 out of 5 stars',
      readMoreGoogleCta: 'Read more reviews on Google',
      googleReviewsUrl:
        'https://www.google.com/search?q=7+Dimensions+Medical+Centre+Dubai+Reviews',
      items: [
        {
          id: 'francisco-lin',
          quote:
            'The medical centre is very clean, tidy, and modern. I came in for a dental cleaning, and Dr. Roaa was on another level — kind, professional, and charming. She explained everything clearly, including how to care for my teeth properly. Truly unique experience.',
          patientName: 'Francisco Lin',
          visitContext: 'Dental Care',
          branchLabel: 'Dr. Roaa Talal',
        },
        {
          id: 'rachel-braidy',
          quote:
            'From the moment you walk in, the entire team makes you feel comfortable, welcomed, and at home. Dr. Angel is such a gentle, caring, and highly professional dentist — she pays attention to every detail and makes every appointment feel calm and stress-free.',
          patientName: 'Rachel Braidy',
          visitContext: 'Dental Care',
          branchLabel: 'Dr. Angel Mansoor',
        },
        {
          id: 'siofradh-colleran',
          quote:
            'Dr. Juliana is a fantastic dentist with a lovely calming approach. She was always attuned to me throughout my fillings and porcelain crowns, pacing every step and keeping me fully informed. The reception staff were friendly and efficient.',
          patientName: 'Siofradh Colleran',
          visitContext: 'Dental Care',
          branchLabel: 'Dr. Juliana',
        },
        {
          id: 'noele-beauty',
          quote:
            'I had an amazing experience with my laser hair removal session. The clinic was super clean, professional, and welcoming. The specialist explained every step clearly and made sure I was comfortable throughout — quick and almost painless.',
          patientName: 'Noele Beauty',
          visitContext: 'Laser Hair Removal',
          branchLabel: '7DMC Aesthetics',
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
  aboutPage: {
    metadata: {
      title: 'About Us | 7 Dimensions Medical Centre Dubai',
      description:
        'Discover 7 Dimensions Medical Centre in Arjan and Jumeirah, Dubai — our purpose, core values of Safety, Quality, and On-Time Performance, and our vision and mission.',
    },
    breadcrumbHome: 'Home',
    breadcrumbAbout: 'About Us',
    breadcrumbAriaLabel: 'Breadcrumb',
    hero: {
      eyebrow: 'About 7 Dimensions Medical Centre',
      heading: 'A Healthier You. In Every Dimension.',
      story:
        'At Seven Dimensions, our commitment is built around three fundamental values: Safety, Quality, and On-Time Performance. Safety is at the heart of every decision we make, ensuring that every patient receives care in a secure, professional, and trusted environment. Quality defines the standard of our medical services, from our clinical expertise and advanced technologies to every detail of the patient experience. On-Time Performance reflects our respect for our patients and their time, with a commitment to efficient, well-organized, and punctual care. Together, these principles shape the Seven Dimensions experience and support one clear purpose: A Healthier You. In Every Dimension.',
      imageAlt:
        'Sunlit travertine reception lounge at 7 Dimensions Medical Centre in Dubai',
      purposeLabel: 'Our Purpose',
      purposeQuote: 'A Healthier You. In Every Dimension.',
    },
    values: {
      eyebrow: '01 — Core Values',
      heading: 'Three Fundamental Principles',
      intro:
        'Every clinical decision, consultation, and patient touchpoint across our Dubai clinics is guided by three uncompromising pillars.',
      items: [
        {
          id: 'safety',
          index: '01',
          title: 'Safety',
          description:
            'Safety is at the heart of every decision we make, ensuring that every patient receives care in a secure, professional, and trusted environment.',
        },
        {
          id: 'quality',
          index: '02',
          title: 'Quality',
          description:
            'Quality defines the standard of our medical services, from our clinical expertise and advanced technologies to every detail of the patient experience.',
        },
        {
          id: 'on-time-performance',
          index: '03',
          title: 'On-Time Performance',
          description:
            'On-Time Performance reflects our respect for our patients and their time, with a commitment to efficient, well-organized, and punctual care.',
        },
      ],
    },
    visionMission: {
      eyebrow: '02 — Vision & Mission',
      heading: 'Clinical Excellence Meets Exceptional Service',
      visionLabel: 'Our Vision',
      visionText:
        'Our vision is to redefine the healthcare experience by becoming a trusted destination where clinical excellence meets exceptional service. We aspire to set a new standard of healthcare, one where every patient feels safe, valued, respected, and cared for, while continuously advancing quality, innovation, and efficiency across every dimension of health.',
      missionLabel: 'Our Mission',
      missionText:
        'Our mission at Seven Dimensions is to deliver exceptional, patient-centered healthcare through an unwavering commitment to Safety, Quality, and On-Time Performance. We bring together clinical excellence, advanced technology, compassionate care, and a seamless patient experience to support every individual on their journey toward better health and well-being.',
    },
    snapshot: {
      eyebrow: '03 — Dubai Presence',
      heading: 'Seven Dimensions at a Glance',
      intro:
        'Multidisciplinary medical, dental, and aesthetic care anchored in Arjan and Jumeirah, backed by UAE health authority licensing.',
      branchesLabel: 'Dubai Clinics',
      branchesFallback: 'Arjan & Jumeirah',
      specialtiesLabel: 'Clinical Specialties',
      specialtiesNote: 'Medical, dental & aesthetic disciplines',
      doctorsLabel: 'Medical Specialists',
      doctorsNote: 'DHA & MOH licensed clinicians',
      licensingLabel: 'Licensing & Compliance',
      licensingBadge: 'DHA · MOH',
      licensingFallback: 'DHA & MOH Licensed',
      exploreServicesCta: 'Explore Our Medical Services',
      meetDoctorsCta: 'Meet Our Doctors',
      bookAppointmentCta: 'Book Appointment',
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
      searchPlaceholder:
        'Search by specialty or treatment (e.g. Invisalign, X-Ray, Laser, Hijama)',
      clearSearchCta: 'Clear search',
      countTemplate: 'Showing {count} of {total} specialties',
      featuredEyebrow: 'Featured Disciplines',
      indexEyebrow: 'Specialties Index',
      quickJumpLabel: 'Jump to discipline',
      quickJumpAriaLabel: 'Jump to clinical discipline',
      disciplineCountTemplate: '{count} specialties',
      disciplineSingularCountTemplate: '{count} specialty',
      viewSpecialtyCta: 'View specialty',
      bookSpecialtyCta: 'Book',
      moreTreatmentsTemplate: '+{count} more',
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
        'Select any treatment below to read what it involves. Every care plan is tailored following an individual consultation with your specialist.',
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
      searchLabel: 'Search specialist, specialty, procedure, or language',
      searchPlaceholder:
        'Search by specialty, procedure, or language (e.g. Invisalign, Dermatology, Arabic)',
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
      specialtiesLabel: 'Department',
      branchesLabel: 'Consulting Clinics',
      languagesLabel: 'Languages Spoken',
      biographyEyebrow: 'Clinical Profile',
      biographyFallback:
        'DHA-licensed specialist dedicated to attentive, evidence-based patient care at 7 Dimensions Medical Centre in Dubai.',
      expertiseEyebrow: 'Specialized In',
      expertiseSingularCountTemplate: '{count} clinical focus area',
      expertiseCountTemplate: '{count} clinical focus areas',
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
  offersPage: {
    metadata: {
      title: 'Clinical Offers & Packages in Dubai | 7 Dimensions Medical Centre',
      description:
        'Explore current medical, dental, dermatology, and preventive care packages at 7 Dimensions Medical Centre in Arjan and Jumeirah, Dubai. Filter by clinic and book directly or via WhatsApp.',
    },
    breadcrumbHome: 'Home',
    breadcrumbOffers: 'Offers',
    breadcrumbAriaLabel: 'Breadcrumb',
    eyebrow: 'Seasonal Packages · Dubai',
    heading: 'Clinical Offers & Packages',
    intro:
      'Curated, transparent packages across our medical, dental, and dermatology departments in Arjan and Jumeirah — updated directly by our clinic team.',
    countdown: {
      limitedTimeLabel: 'Limited-Time Offer',
      endingSoonLabel: 'Ending Soon',
      endsInLabel: 'Offer ends in',
      expiredLabel: 'Offer ended',
      daysUnit: 'Days',
      hoursUnit: 'Hrs',
      minutesUnit: 'Min',
      secondsUnit: 'Sec',
    },
    directory: {
      eyebrow: '01 — Current Promotions',
      heading: 'Active Clinical Packages',
      featuredBadge: 'Featured Offer',
      branchFilterLabel: 'Clinic Branch',
      allBranchesLabel: 'All Branches',
      countTemplate: 'Showing {count} of {total} active offers',
      availableAtLabel: 'Valid at',
      allBranchesFallback: 'Arjan & Jumeirah',
      validUntilTemplate: 'Valid until {date}',
      relatedSpecialtyLabel: 'Explore specialty',
      bookCta: 'Book this offer',
      whatsappCta: 'WhatsApp',
      whatsappUnavailable: 'WhatsApp unavailable',
      whatsappMessageTemplate:
        'Hello 7DMC, I would like to enquire about the "{offer}" offer at the {branch} branch.',
      noBranchMatchesBadge: 'No offers at this clinic',
      noBranchMatchesTitle: 'No active packages at this clinic right now',
      noBranchMatchesDescription:
        'View active packages available across both Dubai clinics, or contact our reception team for upcoming seasonal offers.',
      showAllBranchesCta: 'Show all branches',
      errorBadge: 'Unavailable',
      errorTitle: 'Unable to load current offers',
      errorDescription:
        'Active promotional packages could not be loaded right now. Please refresh shortly or message reception directly.',
      emptyBadge: 'Seasonal Updates',
      emptyTitle: 'No promotional offers active right now',
      emptyDescription:
        'New clinical packages will appear here as soon as they are published. Meanwhile, explore our 17 specialties or contact our Arjan and Jumeirah clinics.',
      exploreServicesCta: 'Explore specialties',
      exploreLocationsCta: 'View Dubai clinics',
    },
  },
  careersPage: {
    metadata: {
      title: 'Careers at 7DMC Dubai | 7 Dimensions Medical Centre',
      description:
        'Join the DHA & MOH licensed medical, dental, dermatology, nursing, and patient experience team at 7 Dimensions Medical Centre in Arjan and Jumeirah, Dubai.',
    },
    breadcrumbHome: 'Home',
    breadcrumbCareers: 'Careers',
    breadcrumbAriaLabel: 'Breadcrumb',
    eyebrow: 'Careers · Dubai',
    heading: 'Build Your Clinical Career With Us',
    intro:
      '7 Dimensions Medical Centre brings together DHA & MOH licensed physicians, dentists, dermatologists, nurses, and patient care coordinators in calm, unhurried private clinics across Arjan and Jumeirah.',
    clinicsLabel: 'Dubai Clinics',
    clinicsFallback: 'Arjan & Jumeirah',
    licensingLabel: 'Clinical Standards',
    licensingFallback: 'DHA & MOH Licensed Multidisciplinary Practice',
    areas: {
      eyebrow: '01 — Clinical & Operational Disciplines',
      heading: 'Where Talent Thrives at 7DMC',
      intro:
        'We welcome expressions of interest year-round from clinicians and clinic professionals who value ethical medicine, attentive patient communication, and modern clinical standards.',
      items: [
        {
          id: 'medical-specialists',
          index: '01',
          title: 'Medical Specialists',
          description:
            'Family Medicine, Obstetrics & Gynecology, Orthopedic Surgery, Radiology, Physiotherapy, Chiropractic, Diet & Nutrition, Speech Therapy, and Integrative Medicine practitioners.',
          requirementNote: 'Active DHA or MOH license / eligibility required',
        },
        {
          id: 'dental-orthodontics',
          index: '02',
          title: 'Dental & Orthodontics',
          description:
            'General, restorative, aesthetic, and implant dentists, alongside orthodontic clinicians committed to conservative, patient-first dental care.',
          requirementNote: 'Active DHA or MOH dental license / eligibility required',
        },
        {
          id: 'dermatology-aesthetics',
          index: '03',
          title: 'Dermatology & Aesthetics',
          description:
            'Specialist dermatologists, plastic & facial surgeons, and clinical laser or skincare practitioners focused on evidence-based skin health and subtle natural results.',
          requirementNote: 'Active DHA or MOH specialist / therapist license required',
        },
        {
          id: 'nursing-clinical-support',
          index: '04',
          title: 'Nursing & Clinical Support',
          description:
            'Registered nurses, dental assistants, and clinical coordinators ensuring seamless preparation, infection control, and reassuring chairside patient comfort.',
          requirementNote: 'Active DHA or MOH nursing / allied health license required',
        },
        {
          id: 'patient-experience-reception',
          index: '05',
          title: 'Patient Experience & Reception',
          description:
            'Warm, organised receptionists, insurance billing coordinators, and clinic operations professionals delivering clear, attentive service in English and Arabic.',
          requirementNote: 'UAE clinic reception or insurance coordination experience valued',
        },
      ],
    },
    apply: {
      eyebrow: '02 — Direct Application',
      heading: 'How to Apply',
      intro:
        'To protect your privacy and review applications directly with our medical directors and HR team, we accept CVs straight by email without third-party portals.',
      checklistHeading: 'Please include in your email',
      checklistItems: [
        'Your specialty or role of interest',
        'Current DHA or MOH license or eligibility status',
        'Preferred Dubai branch (Arjan, Jumeirah, or flexible)',
        'Your updated CV attached in PDF format',
      ],
      sendCvCta: 'Send Your CV',
      directEmailLabel: 'Direct recruitment inbox',
      emailSubject: 'Career Application — 7 Dimensions Medical Centre Dubai',
      emailBody:
        'Dear 7DMC Recruitment Team,\n\nI would like to express my interest in joining 7 Dimensions Medical Centre in Dubai.\n\n- Specialty / Role:\n- DHA / MOH License Status:\n- Preferred Branch (Arjan / Jumeirah / Either):\n\nPlease find my updated CV attached in PDF format.\n\nKind regards,',
      emailFallbackNote: 'Please send your updated CV directly to info@7dmc.ae.',
    },
  },
  blogPage: {
    metadata: {
      title: 'Medical Journal & Health Guides in Dubai | 7 Dimensions Medical Centre',
      description:
        'Read evidence-based medical, dental, dermatology, and family wellness articles authored by DHA & MOH licensed specialists at 7 Dimensions Medical Centre in Arjan and Jumeirah, Dubai.',
      detailTitleTemplate: '{title} | 7DMC Medical Journal',
      detailDescriptionFallbackTemplate:
        'Read {title} — clinical guidance from 7 Dimensions Medical Centre in Arjan and Jumeirah, Dubai.',
    },
    breadcrumbHome: 'Home',
    breadcrumbBlog: 'Blog',
    breadcrumbAriaLabel: 'Breadcrumb',
    coverFallback: {
      eyebrow: '7DMC Medical Journal',
      subtitle: 'Clinical Notes · Dubai',
    },
    card: {
      readTimeTemplate: '{minutes} min read',
      readArticleCta: 'Read article',
      allBranchesLabel: 'Arjan & Jumeirah',
      uncategorizedLabel: 'Clinical Notes',
    },
    index: {
      eyebrow: 'Medical Journal · Dubai',
      heading: 'Clinical Notes & Patient Guides',
      intro:
        'Evidence-based articles from our DHA & MOH licensed physicians, dentists, and dermatologists across Arjan and Jumeirah.',
      directoryEyebrow: '01 — Editorial Archive',
      directoryHeading: 'Explore Articles',
      categoryFilterLabel: 'Topic',
      allCategoriesLabel: 'All Topics',
      branchFilterLabel: 'Clinic Branch',
      allBranchesLabel: 'All Branches',
      searchLabel: 'Search articles',
      searchPlaceholder:
        'Search by topic, title, or specialist (e.g. check-up, Invisalign, skin)',
      clearSearchCta: 'Clear search',
      countTemplate: 'Showing {count} of {total} articles',
      pageIndicatorTemplate: 'Page {current} of {total}',
      previousPageCta: 'Previous',
      nextPageCta: 'Next',
      paginationAriaLabel: 'Blog pagination',
      noMatchesBadge: 'No matches',
      noMatchesTitle: 'No articles match your current filters',
      noMatchesDescription:
        'Adjust your topic, clinic branch, or search term to explore all published patient guides from 7 Dimensions Medical Centre.',
      resetFiltersCta: 'Reset filters',
      errorBadge: 'Unavailable',
      errorTitle: 'Unable to load blog articles',
      errorDescription:
        'Our medical journal is temporarily unavailable. Please refresh shortly or contact reception directly.',
      emptyBadge: 'Journal Updating',
      emptyTitle: 'No articles published yet',
      emptyDescription:
        'Clinical articles and preventive guides from our Dubai specialists will appear here once published.',
    },
    detail: {
      readTimeTemplate: '{minutes} min read',
      publishedLabel: 'Published',
      branchesLabel: 'Clinics',
      allBranchesLabel: 'Arjan & Jumeirah',
      uncategorizedLabel: 'Clinical Notes',
      authorEyebrow: 'Written & Reviewed By',
      viewDoctorProfileCta: 'View specialist profile',
      bookingEyebrow: 'Private Consultation',
      bookingHeadingWithDoctorTemplate: 'Consult with {doctor}',
      bookingHeadingDefault: 'Speak with our clinical team',
      bookingDescription:
        'Have questions related to this article? Request a private consultation at our Arjan or Jumeirah clinic, or message reception directly on WhatsApp.',
      selectBranchLabel: 'Preferred clinic',
      selectBranchAriaLabel: 'Select clinic branch for consultation',
      bookWithDoctorTemplate: 'Book with {doctor}',
      bookAppointmentCta: 'Book Appointment',
      whatsappCta: 'WhatsApp Reception',
      whatsappUnavailable: 'WhatsApp unavailable',
      whatsappMessageWithAuthorTemplate:
        'Hello 7DMC, I read "{title}" and would like to book a consultation with {doctor} at the {branch} branch.',
      whatsappMessageDefaultTemplate:
        'Hello 7DMC, I read "{title}" and would like to book a consultation at the {branch} branch.',
      relatedEyebrow: 'Continue Reading',
      relatedHeading: 'Related Articles',
      backToBlogCta: 'Back to all articles',
      postErrorBadge: 'Unavailable',
      postErrorTitle: 'Unable to load this article',
      postErrorDescription:
        'We could not retrieve this article right now. Please return to the blog archive or try again shortly.',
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
  bookingPage: {
    metadata: {
      title: 'Book an Appointment in Dubai | 7 Dimensions Medical Centre',
      description:
        'Request an appointment at 7 Dimensions Medical Centre in Arjan or Jumeirah, Dubai. Select your clinic, specialty or specialist, and preferred consultation window, or continue directly on WhatsApp.',
    },
    breadcrumbHome: 'Home',
    breadcrumbBook: 'Book Appointment',
    breadcrumbAriaLabel: 'Breadcrumb',
    eyebrow: 'Private Consultations · Dubai',
    heading: 'Request an Appointment',
    intro:
      'Choose your Dubai clinic, specialty or specialist, and preferred time window. Our reception team confirms every request personally by phone or WhatsApp.',
    loadingSrLabel: 'Loading appointment booking page',
    errorBadge: 'Unavailable',
    errorTitle: 'Unable to load booking directory',
    errorDescription:
      'We could not retrieve live clinic schedules right now. Please contact our Arjan or Jumeirah reception directly.',
    emptyBadge: 'Updating',
    emptyTitle: 'Clinic booking details updating',
    emptyDescription:
      'Active clinic branches will appear here once published. Visit our locations page for direct reception numbers.',
    fallbackLocationsCta: 'View Dubai clinics',
    steps: {
      navAriaLabel: 'Appointment request steps',
      branchNumber: '01',
      branchLabel: 'Branch',
      careNumber: '02',
      careLabel: 'Care & Specialist',
      scheduleNumber: '03',
      scheduleLabel: 'Schedule & Contact',
    },
    step1: {
      eyebrow: 'Step 01 — Clinic Location',
      heading: 'Select your Dubai branch',
      intro:
        'Both clinics offer punctual appointments, direct insurance billing, and dedicated WhatsApp reception.',
      hoursFallback: 'Daily · 09:00 AM – 09:00 PM',
      selectedLabel: 'Selected clinic',
      selectLabel: 'Select clinic',
      continueCta: 'Continue to Care & Specialist',
    },
    step2: {
      eyebrow: 'Step 02 — Clinical Focus',
      heading: 'Choose a specialty or specialist',
      intro:
        'Select a clinical specialty, choose a specific doctor consulting at this clinic, or keep your selected package.',
      offerBannerLabel: 'Selected clinical offer',
      clearOfferCta: 'Remove offer',
      specialtyLabel: 'Clinical Specialty',
      specialtyPlaceholder: 'Choose a specialty (or pick a doctor below)',
      noSpecialtiesNote:
        'All specialties can be coordinated directly by our reception desk.',
      doctorLabel: 'Preferred Specialist (optional if specialty selected)',
      doctorAnyOption: 'First available specialist at this branch',
      doctorHint:
        'Doctors shown below are currently consulting at your selected clinic.',
      noDoctorsNote:
        'No individual doctor matches that filter at this clinic — our care coordinator will assign the right specialist.',
      requirementNote:
        'Please select at least a specialty, a specialist, or an active offer to proceed.',
      backCta: 'Back to Branch',
      continueCta: 'Continue to Schedule',
    },
    step3: {
      eyebrow: 'Step 03 — Schedule & Contact',
      heading: 'Preferred time and contact details',
      intro:
        'Share your preferred date and contact details. Reception will confirm your exact consultation time.',
      dateLabel: 'Preferred Date',
      dateHint: 'Available from today up to 180 days ahead (Dubai time).',
      timeSlotLabel: 'Preferred Time of Day',
      timeSlots: {
        morning: {
          label: 'Morning',
          range: '09:00 AM – 01:00 PM',
        },
        afternoon: {
          label: 'Afternoon',
          range: '01:00 PM – 05:00 PM',
        },
        evening: {
          label: 'Evening',
          range: '05:00 PM – 09:00 PM',
        },
      },
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'e.g. Nadia Al Mansoori',
      phoneLabel: 'Phone / WhatsApp Number',
      phonePlaceholder: 'e.g. +971 50 123 4567',
      emailLabel: 'Email Address',
      emailOptionalTag: 'Optional',
      emailPlaceholder: 'name@example.com',
      notesLabel: 'Notes or Insurance Details',
      notesOptionalTag: 'Optional',
      notesPlaceholder:
        'Share symptoms, preferred language, or insurance network if helpful (optional).',
      notesCounterTemplate: '{count} / {max}',
      websiteHoneypotLabel: 'Website',
      privacyNote:
        'Your contact details are used solely by 7DMC reception to coordinate your consultation.',
      backCta: 'Back to Care & Specialist',
      submitCta: 'Request Appointment',
      submittingCta: 'Sending Request…',
    },
    summary: {
      eyebrow: 'Appointment Summary',
      heading: 'Your selected details',
      branchLabel: 'Clinic Branch',
      offerLabel: 'Clinical Offer',
      specialtyLabel: 'Specialty',
      doctorLabel: 'Specialist',
      scheduleLabel: 'Preferred Window',
      notSelectedYet: 'Not selected yet',
      anySpecialist: 'First available specialist',
      whatsappPrompt: 'Prefer WhatsApp? Send these details directly',
      whatsappCta: 'Continue on WhatsApp',
      whatsappUnavailable: 'WhatsApp unavailable for this clinic',
      whatsappMessageTemplate:
        'Hello 7DMC, I would like to request an appointment at the {branch} branch.',
    },
    feedback: {
      validationHeading: 'Please check the highlighted details',
      rateLimitedHeading: 'Too many requests right now',
      rateLimitedMessage:
        'You have sent several requests in a short period. Please wait a few minutes or message reception directly on WhatsApp.',
      unconfiguredHeading: 'Online email booking is being finalized',
      unconfiguredMessage:
        'Online email delivery is not active in this preview environment yet. Continue on WhatsApp with all your selected details already filled in.',
      providerErrorHeading: 'We could not deliver your request by email',
      providerErrorMessage:
        'Please try submitting again in a moment, or continue directly on WhatsApp without re-entering your details.',
      networkErrorHeading: 'Connection interrupted',
      networkErrorMessage:
        'Please check your internet connection and try again, or continue directly on WhatsApp.',
      continueOnWhatsAppCta: 'Continue on WhatsApp',
      successBadge: 'Request Received',
      successHeading: 'Your appointment request has been sent',
      successDescription:
        'Our reception team has received your details and will reach out shortly to confirm your exact consultation slot.',
      referenceLabel: 'Reference Number',
      successWhatsAppCta: 'Follow up on WhatsApp',
      bookAnotherCta: 'Request another appointment',
    },
  },
  notFoundPage: {
    eyebrow: '404 · Page Not Found',
    heading: 'We could not find the page you were looking for',
    description:
      'The link may have moved or is no longer available. Use the quick links below to return home, explore our Dubai clinics, specialties, and medical team, or request an appointment.',
    quickLinksHeading: 'Continue exploring',
    quickLinksAriaLabel: 'Quick clinic navigation',
    homeCta: 'Home',
    bookCta: 'Book Appointment',
    servicesCta: 'Specialties',
    doctorsCta: 'Doctors',
    locationsCta: 'Locations',
  },
  previewAccess: {
    metadata: {
      title: 'Private Preview Access | 7 Dimensions Medical Centre',
      description:
        'Authorized private preview access for the 7 Dimensions Medical Centre web redesign in Dubai.',
    },
    eyebrow: 'Private Preview · Dubai',
    heading: 'Authorized Preview Access',
    description:
      'This pre-launch edition of 7 Dimensions Medical Centre is reserved for internal review. Enter your preview access password to continue.',
    passwordLabel: 'Access Password',
    passwordPlaceholder: 'Enter preview password',
    submitCta: 'Enter Preview',
    submittingCta: 'Verifying Access…',
    invalidPasswordError:
      'The access password you entered is incorrect. Please check the code provided for this preview and try again.',
    rateLimitedError:
      'Too many access attempts in a short period. Please wait a few minutes before trying again.',
    genericError:
      'We could not verify your access right now. Please check your connection and try again.',
    confidentialityNote:
      'Confidential pre-launch review environment. Please do not share this link or access password publicly.',
    logoAlt: '7 Dimensions Medical Centre',
  },
} as const;
