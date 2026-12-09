import type { PortableTextBlock, ServiceFaq, ServiceTreatmentItem } from './types.ts';

export interface ServiceRichContentEntry {
  readonly description: readonly PortableTextBlock[];
  readonly treatmentDetails: readonly ServiceTreatmentItem[];
  readonly treatments: readonly string[];
  readonly faqs: readonly ServiceFaq[];
}

function createServiceBlock(
  key: string,
  text: string,
  options?: {
    readonly style?: 'normal' | 'h2' | 'h3' | 'h4';
    readonly listItem?: 'bullet';
  },
): PortableTextBlock {
  return {
    _type: 'block',
    _key: key,
    style: options?.style ?? 'normal',
    ...(options?.listItem ? { listItem: options.listItem, level: 1 } : {}),
    markDefs: [],
    children: [
      {
        _type: 'span',
        _key: `${key}-span`,
        text,
        marks: [],
      },
    ],
  };
}

export const CLINIC_SERVICES_CONTENT: Readonly<
  Record<string, ServiceRichContentEntry>
> = {
  'dental-care': {
    description: [
      createServiceBlock('dental-care-block-1', 'A healthy smile adds volumes to your body language and is one of the first aspects anyone notices about you. Therefore, ensuring the appearance and health of your teeth with positive dental care is paramount. Our team of professional and certified dentists at our dental clinic in Dubai uses the latest medical technologies to deliver the best dental treatment results to give you optimal dental care.'),
      createServiceBlock('dental-care-block-2', 'We have assembled the best team of dentists in Dubai to ensure you get premium dental care in a myriad of fields for your positive oral health. From complex smile makeovers to full mouth rehabilitation, from gum disease treatment to dental implants, from preventative dentistry to cosmetic dentistry, we cover it all.'),
      createServiceBlock('dental-care-block-3', 'Our approach to providing you with the best dentistry treatments encompasses both cosmetic beauty as well as addressing dental issues at their roots. With years of experience, the dentists and orthodontists at our clinic operate on procedures that range from teeth polishing to applying dental prostheses. We are your go-to stop for family dental care, general dentistry, childrens’ dentistry, and everything in between because you deserve every reason to get a beautiful and healthy smile.'),
      createServiceBlock('dental-care-block-4', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('dental-care-block-5', 'Crooked or Misaligned Teeth', { listItem: 'bullet' }),
      createServiceBlock('dental-care-block-6', 'Discolored or Stained Teeth', { listItem: 'bullet' }),
      createServiceBlock('dental-care-block-7', 'Cracked or Chipped Teeth', { listItem: 'bullet' }),
      createServiceBlock('dental-care-block-8', 'Wisdom Tooth Pain', { listItem: 'bullet' }),
      createServiceBlock('dental-care-block-9', 'Tooth Decay', { listItem: 'bullet' }),
      createServiceBlock('dental-care-block-10', 'Oral Infections', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Teeth Cleaning (Scaling and Polishing)',
        description: 'Our teeth cleaning treatment is designed to brighten your teeth and lower the risks of gum diseases. It involves scaling that helps remove plaque, stains, and tartar from the crown and root surfaces of your teeth. On the other hand, polishing helps remove stains and plaque deposits from the teeth above the gum line and smoothes the surface of your teeth.',
      },
      {
        title: 'Extractions (Surgical and Non-Surgical)',
        description: 'Our skilled orthodontists specialize in both surgical as well as non-surgical tooth extractions in Dubai. While surgical extractions are done for difficult-to-remove teeth, making incisions in the gum to get better access to the concerned tooth while maintaining minimal discomfort, non-surgical processes are for teeth that are easily visible and don’t require any incision.',
      },
      {
        title: 'Dentures and Partial Prosthesis',
        description: 'We help get you the perfect smile with our custom-fitted dentures and partial prostheses that are designed to match your unique jaw structure and teeth alignment. With an improved ability to speak, eat, and smile, they help in replacing missing teeth and restoring bite function while enhancing your overall aesthetics and boosting your self-confidence.',
      },
      {
        title: 'Root Canal Treatment',
        description: 'Root canal treatment is an effective procedure to repair a damaged or infected tooth by replacing the pulp inside the concerned tooth with a root filling. Our professional endodontists are skilled at performing successful root canal treatment, relieving you from the pain and the need for extractions in the process, all while ensuring the natural structure of your tooth is thoroughly maintained.',
      },
      {
        title: 'Veneers and Lumineers (Hollywood Smile)',
        description: 'Give a makeover to your oral appearance and get a Hollywood Smile with Veneers and Lumineers at our dental clinic in Dubai. These cosmetic dental procedures involve custom-made shells that are meticulously designed to improve the appearance of your teeth by covering the front surface and correcting imperfections.\n\nWe use the best Veneers in Dubai which is essentially a thick material used to cover severe discoloration and stains. Lumineers are an advanced form of Veneer that involves minimal preparation while also being more durable and removable, giving you ample flexibility of choice.',
      },
      {
        title: 'Teeth Whitening (by Zoom Technology)',
        description: 'We offer efficient teeth whitening procedures using the non-invasive and medically advanced Zoom technology. This procedure uses a combination of LED light and hydrogen peroxide to bleach discolouration and stains in your teeth without affecting their structure. This is one of our most sought-after procedures for teeth whitening that brightens up your teeth to several shades in just one session.',
      },
      {
        title: 'Smile Makeover / Smile Design',
        description: 'With our smile makeover and design services, you get the best of cosmetic dentistry in Dubai as we combine the best of restorative treatments with cosmetic procedures to give you the smile of your dreams. We take into account your skin tone, facial appearance, and other allied personal preferences to give you a smile makeover that will inherently improve your aesthetics. If your gums show a lot when you smile, read how to overcome a gummy smile.',
      },
      {
        title: 'Aesthetic and Cosmetic Fillings',
        description: 'The aesthetic and cosmetic fillings at our dental clinic in Al Barsha are the latest alternative to the traditional amalgam fillings that help restore damaged teeth from wear and tear, trauma, and decay. We use tooth-coloured materials to respite cavities while helping you achieve a more nuanced and natural appearance.',
      },
      {
        title: 'Invisalign',
        description: 'We aid you in straightening your teeth using Invisalign, which is a removable and clear aligner made of plastics instead of metal wires or brackets. This orthodontic treatment helps in gradually shifting your teeth into your desired position with the help of custom-made aligners. They are less noticeable and can be removed during eating, giving you more liberty without making you conscious of wearing braces.',
      },
      {
        title: 'Dental Implants',
        description: 'With years of expertise, we have positioned ourselves to become the go-to dental implant clinic in Dubai as you get same day dental implants from us. Our tooth implant is the perfect and natural-looking solution for your missing tooth as we provide a permanent base for your replacement tooth, which inadvertently improves your oral health.\n\nFurthermore, they are also designed to lower the risks of caries and enhance bone maintenance, which positively contributes to better oral health.',
      },
      {
        title: 'Pediatric Dentistry',
        description: 'We have the best pediatric dentists in Dubai who specialize in keeping the oral health of your child in top shape, providing preventive, therapeutic, as well as corrective treatments in a child-friendly environment. With our comprehensive approach, our services help foster a positive attitude among your child towards dental visits.\n\nFurthermore, with the best children dentist in Dubai at our clinic, we help in giving your child early interventions to prevent more complex and extensive treatment later.',
      },
      {
        title: 'Wisdom Tooth Extraction',
        description: 'Wisdom tooth extraction can be a complicated process but with the expertise of our certified oral surgeons, you can rest assured that you will get a smooth procedure that helps you prevent infection while experiencing minimal discomfort and quick recovery time.',
      },
      {
        title: 'Gum Disease Treatment',
        description: 'The all-inclusive gum disease treatment at our dental clinic in Al Barsha encompasses a wide range of dental services, including root planning and scaling while also helping manage various types of periodontal diseases. In the process, it helps in preventing tooth damage and loss, leading to incredible and wholesome oral health.',
      },
      {
        title: 'TMJ Treatment',
        description: 'The TMJ (temporomandibular joint) treatment options we provide help address various disorders in your temporomandibular joint that affect the joints which connect your skull to the jaws. From physical therapy to medications, from mouth guards to bite adjustments, the TMJ treatment helps prevent dental complications for long-term positive oral health.',
      },
    ],
    treatments: [
      'Teeth Cleaning (Scaling and Polishing)',
      'Extractions (Surgical and Non-Surgical)',
      'Dentures and Partial Prosthesis',
      'Root Canal Treatment',
      'Veneers and Lumineers (Hollywood Smile)',
      'Teeth Whitening (by Zoom Technology)',
      'Smile Makeover / Smile Design',
      'Aesthetic and Cosmetic Fillings',
      'Invisalign',
      'Dental Implants',
      'Pediatric Dentistry',
      'Wisdom Tooth Extraction',
      'Gum Disease Treatment',
      'TMJ Treatment',
    ],
    faqs: [
      {
        question: 'How can I improve the appearance of my smile?',
        answer: 'We have the best cosmetic dentists in Dubai who help you improve the appearance of your smile through various cosmetic dental procedures such as Veneers and Lumineers to get the perfect Hollywood Smile. In addition, we offer teeth whitening with Zoom technology, smile makeover, and Invisalign, among others.',
      },
      {
        question: 'Can you replace missing teeth?',
        answer: 'We offer the best missing teeth replacement procedures in Dubai and ensure our patients have a diverse range of options to choose from based on their preferences and conditions. Dentures, partial prostheses, bridges, and dental implants are some of the many ways to get custom-fit replacement teeth.',
      },
      {
        question: 'What is the process for dental implants?',
        answer: 'Dental implants are multi-stage procedures that you can start with a consultation and evaluation from our dentists, followed by an anaesthesia and tooth extraction. After this, the implant is placed into the jawbones and the incision is closed with stitches, followed by a healing period.',
      },
      {
        question: 'How can I straighten my teeth without traditional braces?',
        answer: 'In stark contrast to traditional braces, you get Invisalign treatment at our clinic which are clear, discreet, and plastic aligners that are custom-made to perfectly align with your teeth structure and help you gradually straighten your teeth for the perfect smile.',
      },
      {
        question: 'What are the options for treating gum disease?',
        answer: 'At our dentist clinic in Dubai, we provide various surgical as well as non-surgical options to treat a wide range of gum diseases. From root planing to scaling, gum-disease treatments help manage periodontal diseases, which help in preventing tooth damage and loss.',
      },
      {
        question: 'How can I whiten my teeth effectively?',
        answer: 'Zoom technology is one of the most effective ways to whiten your teeth. It uses hydrogen peroxide gel and an LED light to lighten stains and tooth discolouration. It releases oxygen into the enamel of your teeth which efficiently helps in bleaching the stains in your teeth, visibly brightening them in the process.',
      },
      {
        question: 'What is involved in a smile makeover or smile design?',
        answer: 'A smile makeover is a smile design process that involves various restorative treatments including the best dental implants in Dubai that you can get. The treatments are designed to improve the appearance of your smile by taking into account your skin tone, facial features, and personal preferences.',
      },
      {
        question: 'What are Veneers and Lumineers?',
        answer: 'Veneers and Lumineers are thin, custom-made shells that help in covering the front surfaces of your teeth. They help in correcting the imperfections of your teeth while giving you a Hollywood Smile that is bright and healthy.',
      },
      {
        question: 'What types of fillings do you offer?',
        answer: 'In place of traditional amalgam fillings, we offer aesthetic and cosmetic fillings that use tooth-coloured materials to help you maintain a natural appearance. The materials we use restore cavities while contributing to overall positive oral health.',
      },
      {
        question: 'What is the procedure for root canal treatment?',
        answer: 'Root canal treatment is a complex process that our certified endodontists begin by studying the X-rays of the concerned area. Once the anaesthesia is given, the top of the tooth is exposed to remove the infected pulp. The canals are then cleaned and filled with a permanent material and the top of the teeth is sealed. A custom-made crown is then placed on the teeth to protect it further.',
      },
      {
        question: 'What are the benefits of Invisalign over traditional braces?',
        answer: 'There are many benefits of Invisalign over traditional braces, the primary of them being comfort since traditional braces can be quite painful. Invisalign aligners are more durable and since they are removable, you can easily remove them while eating. Not to mention, they are made of superior elastic material that helps move your teeth constantly.',
      },
      {
        question: 'Are dental implants a permanent solution for missing teeth?',
        answer: 'As long as you take care of them properly, dental implants can be a permanent solution for missing teeth. They provide a stable foundation for your teeth and not only do they look like but they also function like natural teeth.',
      },
      {
        question: 'What is the oldest age to see a pediatric dentist?',
        answer: 'The oldest age to see a pediatric dentist is around 17-18 years, after which, shifting to a general dentist is recommended.',
      },
      {
        question: 'Is a dental implant painful?',
        answer: 'Dental implants are not painful since patients are provided with local or general anaesthesia to numb the concerned area. There might be slight discomfort after the anaesthesia wears off.',
      },
      {
        question: 'How long do Veneers last?',
        answer: 'Composite Veneers can last for around five years, whereas porcelain Veneers can last more than 10 years. Please note that a lot of the longevity of Veneers depends on how well they are taken care of.',
      },
    ],
  },
  'dermatology-aesthetics': {
    description: [
      createServiceBlock('dermatology-aesthetics-block-1', 'Our dermatology doctors at 7 Dimensions Medical Center in Dubai specialize in diagnosing and treating a wide range of skin disorders. Our multidisciplinary team includes dermatologists, plastic surgeons and nurses who provide specialist care for complex skin care.'),
      createServiceBlock('dermatology-aesthetics-block-2', 'We offer skin damage treatments, as well as anti-ageing treatments using advanced techniques. We ensure you get the latest medical solutions such as laser and light therapies, body contouring, soft tissue fillers, skin and hair rejuvenation. Other treatments include: creams, medication, cryotherapy and surgery.'),
      createServiceBlock('dermatology-aesthetics-block-3', 'We also provide a comprehensive dermatology service to assess, diagnose and treat pre-malignant lesions, irregular or changing moles, warts, acne, eczema and other problems affecting the skin, hair or nails. In many cases, we can carry out diagnostic biopsies during the same appointment.'),
      createServiceBlock('dermatology-aesthetics-block-4', 'With us, you get not only state-of-the-art technologies and techniques to address your varying dermatological problems but a welcoming and supportive environment. Whether it’s the irregular mole that is troubling you or the stubborn acne, we can help you.'),
      createServiceBlock('dermatology-aesthetics-block-5', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('dermatology-aesthetics-block-6', 'Ageing, Wrinkles & Fine Lines', { listItem: 'bullet' }),
      createServiceBlock('dermatology-aesthetics-block-7', 'Acne & Scarring', { listItem: 'bullet' }),
      createServiceBlock('dermatology-aesthetics-block-8', 'Pigmentation Disorders', { listItem: 'bullet' }),
      createServiceBlock('dermatology-aesthetics-block-9', 'Hair Loss', { listItem: 'bullet' }),
      createServiceBlock('dermatology-aesthetics-block-10', 'Skin Growths', { listItem: 'bullet' }),
      createServiceBlock('dermatology-aesthetics-block-11', 'Eczema & Dermatitis', { listItem: 'bullet' }),
      createServiceBlock('dermatology-aesthetics-block-12', 'Skin Damage', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Skin Tag Removal',
        description: 'Achieve clear and smooth skin with our professional skin tag removal services. Using the latest techniques, we ensure minimal scarring, optimal results, and a quick recovery process for our patients.',
      },
      {
        title: 'Acne Treatment',
        description: 'Our dermatologists can help you treat acne, pimples, whiteheads, zits, and blackheads. Acne can also be treated with procedures such as laser treatment, light therapy, chemical peels or acne removal procedure.',
      },
      {
        title: 'Alopecia Treatment',
        description: 'Alopecia areata can’t be cured. But it can be treated and hair can grow back. If you have it, there are several things to try, please contact our dermatologist for more details.',
      },
      {
        title: 'Allergies & Patch Testing',
        description: 'What is patch testing? Allergic contact dermatitis occurs when your skin comes into contact with a substance that causes you to have a reaction. Patch testing can be done to identify specific allergens. Patch testing should be carried out in all cases in which a contact allergen can be suspected as a cause, particularly in hand eczema (occupational contacts!)',
      },
      {
        title: 'Eczema Treatment',
        description: 'We offer a wide range of eczema treatment plans based on age, symptoms, & current health state. Eczema treatment is designed to heal the rash and stop further symptoms. While eczema goes away for some, others must treat it as a lifelong condition.',
      },
      {
        title: 'Mole & Tag Removal',
        description: 'Trying to remove a mole or skin tag at home could cause a deep-seated infection. You could cause unstoppable blood loss. Let our dermatologist evaluate and provide you with effective ways to remove moles.',
      },
      {
        title: 'Birthmark Removal',
        description: 'Reduce the appearance of birthmarks safely and effectively with our advanced removal techniques. Offering solutions for various types of birthmarks, we ensure clearer, even-toned skin with minimal discomfort.',
      },
      {
        title: 'Scar Removal',
        description: 'Diminish the visibility of scars and restore your skin’s natural texture with our expert scar removal treatments. Using state-of-the-art techniques, we offer solutions that cater to different scar types and severities.',
      },
      {
        title: 'Hyperpigmentation Treatment',
        description: 'Combat dark spots, melasma, and skin discoloration with our targeted hyperpigmentation treatments. Tailored to individual needs, we ensure a brighter, more even complexion with lasting results.',
      },
      {
        title: 'Cryotherapy',
        description: 'Experience the benefits of cryotherapy for various skin conditions. From reducing inflammation to promoting overall skin health, our treatments provide a rejuvenated appearance and enhanced skin vitality.',
      },
      {
        title: 'Keratosis Removal',
        description: 'Treat and remove keratotic growths effectively with our expert keratosis removal services. Ensuring patient comfort, our treatments result in smooth, clear, and healthy skin with minimal downtime.',
      },
      {
        title: 'Rosacea Treatment',
        description: 'Manage and reduce the symptoms of rosacea with our specialized treatments. From redness to visible blood vessels, our therapies offer relief, restoring skin balance and enhancing natural beauty.',
      },
      {
        title: 'Blister Treatment',
        description: 'Receive comprehensive care for painful blisters with our treatments. Ensuring rapid healing, infection prevention, and minimal discomfort, we prioritize patient health and skin integrity.',
      },
    ],
    treatments: [
      'Skin Tag Removal',
      'Acne Treatment',
      'Alopecia Treatment',
      'Allergies & Patch Testing',
      'Eczema Treatment',
      'Mole & Tag Removal',
      'Birthmark Removal',
      'Scar Removal',
      'Hyperpigmentation Treatment',
      'Cryotherapy',
      'Keratosis Removal',
      'Rosacea Treatment',
      'Blister Treatment',
    ],
    faqs: [
      {
        question: 'Do you offer consultations for patients to discuss their concerns?',
        answer: 'Yes, we provide comprehensive consultations to understand your concerns, assess your skin, and recommend the best treatment plan.',
      },
      {
        question: 'How do I know which treatment is right for me?',
        answer: 'During your consultation, our dermatologists will assess your skin’s condition, discuss your goals, and recommend the most suitable treatment or combination of treatments.',
      },
      {
        question: 'Are the procedures painful?',
        answer: 'Most treatments are minimally invasive and cause little to no discomfort. We also offer numbing options for procedures that might cause slight discomfort.',
      },
      {
        question: 'Are the treatments offered at the Dermatology & Aesthetic Department covered by insurance?',
        answer: 'Coverage varies depending on the insurance provider and the specific treatment. We recommend checking with your insurance company. You can view our accepted UAE insurance networks on our Insurance page or confirm coverage with reception.',
      },
      {
        question: 'Do you offer treatments for skin conditions in children?',
        answer: 'Yes, our dermatologists are experienced in treating skin conditions in patients of all ages, including children.',
      },
      {
        question: 'Are there any non-invasive treatments available for skin rejuvenation?',
        answer: 'Yes, we offer a range of non-invasive treatments, such as laser and light therapies, PRP, and dermal fillers, to rejuvenate the skin without the need for surgery.',
      },
      {
        question: 'Do you offer treatments for men and women?',
        answer: 'Absolutely! Our Dermatology & Aesthetic Department provides treatments tailored to the unique skin concerns of both men and women.',
      },
      {
        question: 'Do you offer treatments for skin conditions related to medical disorders?',
        answer: 'Yes, our dermatologists are trained to diagnose and treat skin conditions that may arise due to underlying medical disorders. We take a holistic approach to ensure comprehensive care.',
      },
      {
        question: 'Are there any treatments available for sun-damaged skin?',
        answer: 'Absolutely! We offer a range of treatments, from chemical peels to laser therapies, specifically designed to address and reverse sun damage.',
      },
      {
        question: 'Can I combine dermatological treatments with other medical procedures?',
        answer: 'It’s possible to combine certain dermatological treatments with other medical procedures. However, it’s essential to discuss your plans with our dermatologists to ensure safety and effectiveness.',
      },
    ],
  },
  'family-medicine': {
    description: [
      createServiceBlock('family-medicine-block-1', 'Family medicine is the cornerstone of lifelong health, providing comprehensive care for individuals and families at every stage of life. At 7 Dimensions Medical Centre (7DMC) in Dubai, our family medicine department is dedicated to delivering high-quality, personalized healthcare to patients of all ages, from infants to seniors. Our board-certified family physicians are trained to address a wide range of health concerns, focusing on prevention, early diagnosis, and holistic treatment.'),
      createServiceBlock('family-medicine-block-2', 'At 7DMC, we believe in building lasting relationships with our patients to foster trust and continuity of care. Our family doctors serve as your primary point of contact for all healthcare needs, coordinating with specialists when necessary to ensure seamless care. Whether you need routine check-ups, treatment for acute illnesses, or management of chronic conditions, our Dubai clinic offers a welcoming, patient-centered environment to support your family’s health.'),
      createServiceBlock('family-medicine-block-3', 'Serving communities across Dubai, Sharjah, Ajman, and Abu Dhabi, 7DMC is committed to making primary care accessible and effective. With a focus on preventive care and health education, we empower you to take charge of your well-being. Discover why 7DMC is the leading choice for family medicine services in the UAE.'),
      createServiceBlock('family-medicine-block-4', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('family-medicine-block-5', 'Acute Illnesses — Colds, Flu, Infections', { listItem: 'bullet' }),
      createServiceBlock('family-medicine-block-6', 'Chronic Conditions — Diabetes, Hypertension, Asthma, Heart Disease', { listItem: 'bullet' }),
      createServiceBlock('family-medicine-block-7', 'Pediatric Conditions — Ear Infections, Allergies, Growth Concerns', { listItem: 'bullet' }),
      createServiceBlock('family-medicine-block-8', 'Women’s Health Issues — Menstrual Disorders, Menopause, PCOS', { listItem: 'bullet' }),
      createServiceBlock('family-medicine-block-9', 'Men’s Health Concerns — Prostate Issues, Erectile Dysfunction', { listItem: 'bullet' }),
      createServiceBlock('family-medicine-block-10', 'Geriatric Conditions — Arthritis, Osteoporosis, Dementia', { listItem: 'bullet' }),
      createServiceBlock('family-medicine-block-11', 'Mental Health Concerns — Anxiety, Depression, Stress', { listItem: 'bullet' }),
      createServiceBlock('family-medicine-block-12', 'Minor Injuries — Cuts, Sprains, Burns', { listItem: 'bullet' }),
      createServiceBlock('family-medicine-block-13', 'Respiratory Conditions — Bronchitis, Sinusitis', { listItem: 'bullet' }),
      createServiceBlock('family-medicine-block-14', 'Gastrointestinal Issues — Acid Reflux, IBS', { listItem: 'bullet' }),
      createServiceBlock('family-medicine-block-15', 'Skin Conditions — Eczema, Rashes', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Routine Health Check-Ups',
        description: 'Regular health check-ups are essential for maintaining optimal health. Our family physicians provide comprehensive physical exams, including blood pressure monitoring, cholesterol screening, and other vital assessments, to detect potential health issues early and promote wellness.',
      },
      {
        title: 'Preventive Care and Vaccinations',
        description: 'Prevention is key to long-term health. We offer a full range of vaccinations for children, adults, and seniors, including flu shots, travel vaccines, and pediatric immunizations. Our preventive care services also include health screenings and lifestyle counseling to reduce the risk of chronic diseases.',
      },
      {
        title: 'Chronic Disease Management',
        description: 'Our family doctors specialize in managing chronic conditions such as diabetes, hypertension, asthma, and heart disease. Through personalized treatment plans, regular monitoring, and patient education, we help you manage your condition effectively and improve your quality of life.',
      },
      {
        title: 'Acute Illness Treatment',
        description: 'From colds and flu to infections and minor injuries, our family medicine team provides prompt diagnosis and treatment for acute illnesses. We offer same-day appointments to ensure you receive timely care and recover quickly.',
      },
      {
        title: 'Pediatric Care',
        description: 'Our family physicians are experienced in caring for children, providing well-child visits, developmental screenings, and treatment for common pediatric conditions like ear infections, allergies, and respiratory issues. We create a child-friendly environment to make visits comfortable and stress-free.',
      },
      {
        title: 'Women’s Health Services',
        description: 'We offer comprehensive women’s health care, including gynecological exams, Pap smears, breast cancer screenings, and menopause management. Our family doctors provide personalized care to address women’s unique health needs at every stage of life.',
      },
      {
        title: 'Men’s Health Services',
        description: 'Our men’s health services focus on preventive care and early detection of conditions like prostate issues, cardiovascular disease, and testosterone imbalances. We provide tailored screenings and health advice to support men’s long-term wellness.',
      },
      {
        title: 'Geriatric Care',
        description: 'Aging comes with unique health challenges. Our family physicians offer specialized care for seniors, including management of age-related conditions like arthritis, osteoporosis, and cognitive decline, to enhance quality of life and promote independence.',
      },
      {
        title: 'Health Screenings and Diagnostics',
        description: 'Early detection saves lives. We provide a range of diagnostic tests, including blood work, ECGs, and imaging referrals, to identify health issues before they become serious. Our doctors interpret results and create tailored treatment plans based on your needs.',
      },
      {
        title: 'Mental Health Support',
        description: 'Mental health is a vital part of overall well-being. Our family physicians offer initial assessments and counseling for common mental health concerns like anxiety, depression, and stress, coordinating with our psychology or psychiatry departments for specialized care when needed.',
      },
      {
        title: 'Travel Medicine',
        description: 'Planning a trip? Our travel medicine services include pre-travel consultations, vaccinations, and advice on staying healthy abroad. We ensure you’re prepared for safe and worry-free travel, no matter the destination.',
      },
      {
        title: 'Minor Procedures',
        description: 'Our family medicine clinic is equipped to perform minor procedures, such as wound suturing, mole removal, and abscess drainage, in a safe and sterile environment, minimizing the need for hospital visits.',
      },
    ],
    treatments: [
      'Routine Health Check-Ups',
      'Preventive Care and Vaccinations',
      'Chronic Disease Management',
      'Acute Illness Treatment',
      'Pediatric Care',
      'Women’s Health Services',
      'Men’s Health Services',
      'Geriatric Care',
      'Health Screenings and Diagnostics',
      'Mental Health Support',
      'Travel Medicine',
      'Minor Procedures',
    ],
    faqs: [
      {
        question: 'What is Family Medicine?',
        answer: 'Family medicine provides comprehensive, ongoing care for individuals and families across all ages, focusing on prevention, diagnosis, and treatment of a wide range of conditions. Unlike specialists, family physicians address both acute and chronic health issues holistically.',
      },
      {
        question: 'How often should I have a health check-up?',
        answer: 'We recommend annual check-ups for adults and regular well-child visits for children. Your family physician will tailor the frequency based on your age, health status, and risk factors.',
      },
      {
        question: 'Can family doctors treat children?',
        answer: 'Yes, our family physicians are trained to care for children, offering pediatric services like vaccinations, developmental screenings, and treatment for common childhood illnesses.',
      },
      {
        question: 'What should I expect during a routine check-up?',
        answer: 'A routine check-up includes a physical exam, vital sign monitoring, health screenings, and discussions about your medical history and lifestyle. Your doctor may recommend tests or vaccinations based on your needs.',
      },
      {
        question: 'How do you manage chronic conditions like diabetes?',
        answer: 'Our family physicians create personalized management plans, including medication, lifestyle changes, and regular monitoring, to control chronic conditions and prevent complications.',
      },
      {
        question: 'Are vaccinations safe for my child?',
        answer: 'Yes, vaccinations are safe and essential for protecting children from serious diseases. Our doctors follow international guidelines to ensure safe and effective immunization schedules.',
      },
      {
        question: 'Can family medicine address mental health concerns?',
        answer: 'Yes, our family physicians provide initial assessments and counseling for mental health issues like anxiety and depression, referring to specialists if advanced care is needed.',
      },
      {
        question: 'What is included in women’s health services?',
        answer: 'Women’s health services include gynecological exams, Pap smears, breast screenings, and management of menopause or reproductive health issues, tailored to your specific needs.',
      },
      {
        question: 'How do I prepare for a travel medicine consultation?',
        answer: 'Bring your travel itinerary and medical history to your consultation. Our doctors will provide vaccinations, medications, and health advice tailored to your destination.',
      },
      {
        question: 'Can family doctors perform minor surgeries?',
        answer: 'Yes, our family physicians are trained to perform minor procedures like suturing, mole removal, and abscess drainage in a safe, outpatient setting.',
      },
    ],
  },
  'orthopedic-clinic': {
    description: [
      createServiceBlock('orthopedic-clinic-block-1', 'Our Orthopaedic Department, comprised of specialists in knee, hand, sports, and paediatric orthopaedic surgery, collaborates closely with our physiotherapy department to provide comprehensive treatment plans all in one place.'),
      createServiceBlock('orthopedic-clinic-block-2', 'They are also supported by our medical specialists in our chiropractic and acupuncture departments, providing you comprehensive care.'),
      createServiceBlock('orthopedic-clinic-block-3', 'Whether you’re dealing with a congenital condition, sudden neck, shoulder, or back pain, or a sports-related injury, our skilled orthopedic surgeons and sports medicine doctors are here to assist you in your recovery.'),
      createServiceBlock('orthopedic-clinic-block-4', 'Our specialist orthopedic surgeons and sports medicine doctors are here to assist you in recovering from any musculoskeletal injuries. They will identify your specific injury, alleviate pain and swelling, and create a personalized rehabilitation plan to expedite your recovery.'),
      createServiceBlock('orthopedic-clinic-block-5', 'In-House Imaging Department – At 7 Dimensions Medical Center in Dubai, our orthopaedic service is complemented by a top-notch imaging department, equipped with the latest technology including MRI, CT scans, digital x-rays, and ultrasound services.'),
      createServiceBlock('orthopedic-clinic-block-6', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('orthopedic-clinic-block-7', 'Joint Pain', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-8', 'ACL Injury', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-9', 'Meniscus Injury', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-10', 'Hand and Wrist Fractures', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-11', 'Acute and Chronic Injuries', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-12', 'Bursitis', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-13', 'Tendinitis', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-14', 'Tennis Elbow', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-15', 'Rotator Cuff Tears', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-16', 'Tendon Tears', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-17', 'Hip Labral Tears', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-18', 'Shin Splints', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-19', 'Plantar Fasciitis', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-20', 'Achilles Tendinitis', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-21', 'Achilles Tendon Rupture', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-22', 'Compartment Syndrome', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-23', 'Hamstring Tears', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-24', 'Sprains', { listItem: 'bullet' }),
      createServiceBlock('orthopedic-clinic-block-25', 'Tendinopathy in Ankle, Elbow, Knee or Shoulder', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Platelet-Rich Plasma (PRP) Therapy for Joints & Knees',
        description: 'PRP therapy is a revolutionary treatment that utilizes your own blood’s healing properties to treat joint and knee pain. This non-surgical procedure involves extracting platelet-rich plasma from your blood and injecting it into the affected area, promoting natural healing and pain relief.',
      },
      {
        title: 'Shockwave Therapy',
        description: 'Shockwave therapy is a cutting-edge treatment that uses acoustic waves to treat various musculoskeletal conditions. This non-invasive procedure stimulates the body’s natural healing process, providing relief from pain and improving mobility.',
      },
      {
        title: 'Rehabilitation',
        description: 'Our rehabilitation services are designed to help patients recover from injuries, surgeries, or chronic conditions. Our team of expert therapists will work with you to create a personalized rehabilitation plan that meets your specific needs and goals.',
      },
      {
        title: 'Hand & Wrist Treatments and Surgery',
        description: 'Our orthopedic specialists are experts in treating a range of hand and wrist conditions, from carpal tunnel syndrome to fractures. We offer both non-surgical and surgical options to provide the most effective treatment for your individual needs.',
      },
      {
        title: 'Foot & Ankle Injuries',
        description: 'Our clinic specializes in treating foot and ankle injuries, whether they are acute or chronic. Our team of experts will diagnose your condition and develop a tailored treatment plan to get you back on your feet as quickly as possible.',
      },
      {
        title: 'Sports Medicine',
        description: 'Our sports medicine department is dedicated to helping athletes of all levels recover from injuries and improve their performance. We offer a range of services, from physical therapy to surgery, to ensure you receive the best possible care.',
      },
      {
        title: 'Paediatric Orthopaedics',
        description: 'Our paediatric orthopaedics department specializes in treating musculoskeletal conditions in children. Our team of experts is trained to provide compassionate and effective care to help your child live a healthy, active life.',
      },
      {
        title: 'Spine Surgery',
        description: 'Our spine surgery department is equipped with the latest technology and staffed by experienced surgeons who specialize in treating a range of spinal conditions. We offer both minimally invasive and traditional surgical options to provide the best possible outcome for our patients.',
      },
      {
        title: 'Knee, Hip & Joint Replacement',
        description: 'We provide knee, hip, and joint replacement surgeries using the latest techniques and technology. Our skilled surgeons replace damaged joints with artificial ones, relieving pain and improving mobility. Post-surgery, we offer comprehensive rehabilitation to ensure a quick and successful recovery.',
      },
    ],
    treatments: [
      'Platelet-Rich Plasma (PRP) Therapy for Joints & Knees',
      'Shockwave Therapy',
      'Rehabilitation',
      'Hand & Wrist Treatments and Surgery',
      'Foot & Ankle Injuries',
      'Sports Medicine',
      'Paediatric Orthopaedics',
      'Spine Surgery',
      'Knee, Hip & Joint Replacement',
    ],
    faqs: [
      {
        question: 'What conditions can your orthopedic surgeons and sports medicine doctors treat?',
        answer: 'Our skilled orthopedic surgeons and sports medicine doctors can treat a variety of conditions including congenital conditions, sudden neck, shoulder, or back pain, and sports-related injuries.',
      },
      {
        question: 'What are the most common Orthopaedic disorders?',
        answer: 'The most common Orthopaedics disorders include Rheumatoid arthritis, osteoarthritis, and bursitis, which are chronic conditions that affect the bones and joints. Other conditions include joint dislocation and broken bones as a result of trauma.',
      },
      {
        question: 'What is paediatric orthopaedics?',
        answer: 'Paediatric orthopaedics is a specialized field that focuses on treating musculoskeletal conditions in children.',
      },
      {
        question: 'How do your orthopedic surgeons approach treatment?',
        answer: 'Our orthopedic surgeons develop a conservative non-operative plan before resorting to performing an operation.',
      },
      {
        question: 'What other medical specialists support your orthopedic and sports medicine departments?',
        answer: 'Our medical specialists in physiotherapy, rehabilitation, chiropractic, and acupuncture work together to provide comprehensive care for our patients.',
      },
      {
        question: 'What is the role of physiotherapy in treating orthopaedic conditions?',
        answer: 'Physiotherapy plays a crucial role in treating orthopaedic conditions, helping to improve mobility, reduce pain, and speed up recovery.',
      },
      {
        question: 'How do you treat chronic injuries?',
        answer: 'Our team of specialists will work with you to develop a comprehensive treatment plan that addresses the root cause of your chronic injury and helps you achieve long-term relief.',
      },
      {
        question: 'What conditions fall under sports medicine specialization?',
        answer: 'Our sports medicine doctors treat a variety of conditions including acute and chronic injuries, as well as providing specialized treatment plans for athletes.',
      },
      {
        question: 'What non-surgical procedures are available for sports injuries?',
        answer: 'We offer a suite of non-surgical procedures including the use of the latest sports medicine equipment such as the anti-gravity machine and Normatic.',
      },
      {
        question: 'What imaging services do you offer?',
        answer: 'Our imaging department is equipped with state-of-the-art technology including MRI, CT scans, digital x-rays, and ultrasound services.',
      },
      {
        question: 'What rehabilitation services do you offer?',
        answer: 'Our rehabilitation services are designed to help patients recover from injuries, surgeries, or chronic conditions. You can find out more by visiting our Physiotherapy & Rehabilitation department page.',
      },
      {
        question: 'What services does your sports medicine department offer?',
        answer: 'Our sports medicine department offers a range of services including physical therapy and surgery to help athletes recover from injuries and improve their performance.',
      },
    ],
  },
  'obstetrics-gynecology': {
    description: [
      createServiceBlock('obstetrics-gynecology-block-1', 'At 7 Dimensions Medical Centre, our Obstetrics and Gynecology Clinic in Dubai provides comprehensive women’s health services with a focus on preventive care, early diagnosis, and personalized treatment. Our team of experienced OB-GYN specialists supports women through every stage of life — from adolescence and reproductive years to pregnancy, childbirth, and menopause. We combine advanced diagnostic tools, modern medical expertise, and compassionate care to ensure women receive safe, reliable, and holistic healthcare tailored to their needs.'),
      createServiceBlock('obstetrics-gynecology-block-2', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('obstetrics-gynecology-block-3', 'Pregnancy-related complications', { listItem: 'bullet' }),
      createServiceBlock('obstetrics-gynecology-block-4', 'Infertility and subfertility', { listItem: 'bullet' }),
      createServiceBlock('obstetrics-gynecology-block-5', 'Menstrual irregularities — heavy, painful, or missed periods', { listItem: 'bullet' }),
      createServiceBlock('obstetrics-gynecology-block-6', 'Polycystic Ovary Syndrome — PCOS', { listItem: 'bullet' }),
      createServiceBlock('obstetrics-gynecology-block-7', 'Fibroids and ovarian cysts', { listItem: 'bullet' }),
      createServiceBlock('obstetrics-gynecology-block-8', 'Urinary tract infections — UTIs', { listItem: 'bullet' }),
      createServiceBlock('obstetrics-gynecology-block-9', 'Menopause and post-menopause concerns', { listItem: 'bullet' }),
      createServiceBlock('obstetrics-gynecology-block-10', 'Gynecological cancers — screening and early management', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Antenatal & Postnatal Care',
        description: 'Complete pregnancy care, from early stages through delivery, along with postnatal follow-up for both mother and baby.',
      },
      {
        title: 'Fertility Assessment & Counseling',
        description: 'Personalized fertility investigations, guidance, and treatment plans for couples planning to conceive.',
      },
      {
        title: 'Routine Gynecological Examinations',
        description: 'Pap smears, pelvic exams, and preventive screenings to maintain women’s reproductive health.',
      },
      {
        title: 'Menstrual & Hormonal Disorder Management',
        description: 'Evaluation and treatment for irregular periods, PCOS, PMS, and other hormone-related conditions.',
      },
      {
        title: 'Family Planning & Contraception',
        description: 'Advice and solutions on birth control tailored to individual needs and future planning.',
      },
      {
        title: 'Menopause Care',
        description: 'Supportive therapies to manage menopausal symptoms and protect long-term women’s health.',
      },
      {
        title: 'Gynecological Surgeries',
        description: 'Advanced surgical procedures, including minimally invasive options for fibroids, ovarian cysts, and endometriosis.',
      },
    ],
    treatments: [
      'Antenatal & Postnatal Care',
      'Fertility Assessment & Counseling',
      'Routine Gynecological Examinations',
      'Menstrual & Hormonal Disorder Management',
      'Family Planning & Contraception',
      'Menopause Care',
      'Gynecological Surgeries',
    ],
    faqs: [
      {
        question: 'What is obstetric follow-up, and why is it important when preparing for motherhood?',
        answer: 'Obstetric follow-up involves visits to a gynecologist before, during, and after pregnancy. It’s crucial for a healthy delivery journey, helping manage issues like morning sickness and ensuring safe childbirth.',
      },
      {
        question: 'What gynecological disorders can be treated at your clinic, and how are they addressed?',
        answer: 'We specialize in treating disorders like PCOS, fibroids, and endometriosis, offering personalized care plans tailored to each patient’s needs.',
      },
      {
        question: 'What is urogynaecology, and how can it help with pelvic floor issues?',
        answer: 'Urogynaecology addresses pelvic floor problems and urinary incontinence. Our experts provide effective treatments and therapies to enhance your quality of life.',
      },
      {
        question: 'How can you help with menstrual disorders and painful periods?',
        answer: 'Our experienced female gynecologists provide guidance and treatment options to alleviate symptoms related to irregular menstrual cycles.',
      },
      {
        question: 'Can you explain the importance of menopause management?',
        answer: 'Menopause can affect emotional, physical, and mental health. Our clinic offers comprehensive menopause management programs to maintain a high quality of life during this transition.',
      },
      {
        question: 'What specialized care is available for pediatric and adolescent gynaecology?',
        answer: 'We provide specialized care tailored to the unique gynecological needs of adolescents and children, ensuring their well-being.',
      },
      {
        question: 'Why is regular Pap smear screening important, and when should it be done?',
        answer: 'Regular Pap smears are crucial for early detection of cervical abnormalities. These screenings help identify issues early, allowing for timely intervention.',
      },
      {
        question: 'What is vaginismus, and how can it be treated at your clinic?',
        answer: 'Vaginismus, or painful intercourse, is treatable using minimally invasive techniques by our aesthetic gynecologists, ensuring faster results.',
      },
      {
        question: 'How do you address urinary incontinence at your clinic?',
        answer: 'We specialize in urinary incontinence treatment, helping patients regain control and confidence in their daily lives.',
      },
      {
        question: 'What are the key benefits of antenatal care or prenatal care?',
        answer: 'Antenatal care benefits both mother and baby, identifying risk factors for a healthy pregnancy, as recommended by WHO and doctors worldwide.',
      },
      {
        question: 'Can you explain the importance of prenatal testing, and when should it be done?',
        answer: 'Prenatal testing helps identify potential health conditions or chromosomal abnormalities in the fetus. Testing starts as early as 10 weeks of pregnancy.',
      },
      {
        question: 'What is involved in postpartum care, and why is it important?',
        answer: 'The postpartum period supports recovery after pregnancy and childbirth. Proper guidance by a doctor can significantly speed up recovery and promote optimal health.',
      },
      {
        question: 'What treatment options are available for ovarian cysts at your clinic?',
        answer: 'Ovarian cysts can be treated with medication or procedures like bariatric surgery and laparoscopic ovarian surgery, depending on the patient’s condition.',
      },
      {
        question: 'What is cervical dysplasia, and how is it treated at your clinic?',
        answer: 'Cervical dysplasia is characterized by abnormal cell growth on the cervix. We offer comprehensive treatment and surgical removal when necessary.',
      },
      {
        question: 'What is tubal ligation?',
        answer: 'Tubal ligation is a permanent contraception method. Our minimally invasive outpatient procedure involves tying the fallopian tubes to prevent pregnancy.',
      },
      {
        question: 'Who is the best Gynecologist in Dubai?',
        answer: 'Our clinic in Barsha South Dubai Has the best gynecologists in Dubai, many of whom have received training in Europe or the US. We prioritize your comfort and care, ensuring you receive the best possible treatment.',
      },
      {
        question: 'At what age should I have my first pap smear?',
        answer: 'It is generally recommended to have your first pap smear at the age of 21. However, specific guidelines may vary based on individual health factors. Consult with our gynaecologist to determine the most appropriate timing for your first pap smear.',
      },
      {
        question: 'How often should I see a gynecologist?',
        answer: 'Regular gynecologist visits are essential for women’s health. It is typically recommended to see a gynecologist annually for routine check-ups. However, the frequency of visits may vary based on your age, health, and specific concerns. Consult with our gynaecologist to determine the right schedule for you.',
      },
      {
        question: 'What are the common tests and procedures done by a gynecologist?',
        answer: 'Gynecologists perform a range of tests and procedures, including Pap smears, pelvic exams, mammograms, ultrasound scans, STD screenings, and more. These assessments help ensure your reproductive and overall health.',
      },
      {
        question: 'What does a routine pap smear show?',
        answer: 'A routine pap smear, also known as a pap test, is primarily used to detect cervical abnormalities, including precancerous or cancerous cells. It is a crucial screening tool for early detection and intervention.',
      },
      {
        question: 'What happens during my wellness checkup?',
        answer: 'During your wellness checkup with our gynecologist, you can expect a comprehensive assessment of your reproductive and overall health. This may include a pelvic exam, chest examination, Pap smear, and discussions about your health concerns and lifestyle.',
      },
    ],
  },
  'physiotherapy-rehabilitation': {
    description: [
      createServiceBlock('physiotherapy-rehabilitation-block-1', 'Whether you’re recovering from a sudden injury, managing a chronic condition, or aiming to enhance your physical performance, our Dubai medical center’s Physiotherapy & Rehabilitation Department is here to assist you.'),
      createServiceBlock('physiotherapy-rehabilitation-block-2', 'Our physiotherapists deliver evidence-based physiotherapy services to those dealing with acute or chronic musculoskeletal issues, including pelvic floor dysfunctions. Our goal is to improve, maintain, and restore optimal movement and functionality.'),
      createServiceBlock('physiotherapy-rehabilitation-block-3', 'Our physiotherapy department provides thorough assessments and treatments for spinal and peripheral musculoskeletal disorders, sports injuries, orthopedic conditions, and men’s and women’s pelvic floor problems. All services are administered by licensed therapists with the expertise to provide top-quality, evidence-based care.'),
      createServiceBlock('physiotherapy-rehabilitation-block-4', 'We also conveniently offer the following departments, to take care of all your holistic health needs under one roof at our multi-speciality medical center in Dubai:'),
      createServiceBlock('physiotherapy-rehabilitation-block-5', 'Chiropractic Treatment', { listItem: 'bullet' }),
      createServiceBlock('physiotherapy-rehabilitation-block-6', 'Non-Surgical Spinal Decompression Therapy', { listItem: 'bullet' }),
      createServiceBlock('physiotherapy-rehabilitation-block-7', 'Acupuncture & Traditional Chinese Medicine', { listItem: 'bullet' }),
      createServiceBlock('physiotherapy-rehabilitation-block-8', 'Nutrition', { listItem: 'bullet' }),
      createServiceBlock('physiotherapy-rehabilitation-block-9', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('physiotherapy-rehabilitation-block-10', 'Fracture Recovery', { listItem: 'bullet' }),
      createServiceBlock('physiotherapy-rehabilitation-block-11', 'Post-Surgery Rehabilitation', { listItem: 'bullet' }),
      createServiceBlock('physiotherapy-rehabilitation-block-12', 'Musculoskeletal Disorders', { listItem: 'bullet' }),
      createServiceBlock('physiotherapy-rehabilitation-block-13', 'Sports Injuries', { listItem: 'bullet' }),
      createServiceBlock('physiotherapy-rehabilitation-block-14', 'Pelvic Floor Dysfunctions', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Range of Motion Exercises (ROM)',
        description: 'People recovering from fractures or surgery with limited mobility can greatly benefit from range of motion exercises. These exercises promote joint movement and enhance circulation.',
      },
      {
        title: 'Electrotherapy',
        description: 'Electrotherapy is an energy-based physical therapy technique that employs electrical stimulation through skin-attached electrodes. It can help combat muscle atrophy by contracting muscles.',
      },
      {
        title: 'Soft Tissue Mobilization',
        description: 'Also referred to as therapeutic massage, soft tissue mobilization relaxes muscles, reducing swelling in specific areas of the body. It is particularly effective for individuals with athletic injuries.',
      },
      {
        title: 'Cryotherapy/Heat Therapy',
        description: 'This therapy involves the use of hot or cold packs to improve mobility in stiff muscles.',
      },
      {
        title: 'Low-Level Laser Therapy',
        description: 'Low-Level Laser Therapy (LLLT) is a non-invasive treatment that employs low-power lasers or light-emitting diodes to stimulate tissue repair, reduce inflammation, and alleviate pain. It is widely used in physiotherapy to accelerate healing and improve musculoskeletal conditions. Our experienced therapists utilize LLLT to target specific areas, promoting cellular repair and enhancing your overall recovery.',
      },
      {
        title: 'Shockwave Therapeutic Ultrasound',
        description: 'Shockwave Therapeutic Ultrasound is a progressive approach to treating musculoskeletal conditions and injuries. It uses high-energy sound waves to stimulate tissue repair, reduce pain, and improve mobility. Whether you’re dealing with chronic pain, sports-related injuries, or orthopedic issues, our specialized therapists employ Shockwave Therapeutic Ultrasound to enhance your healing process and help you regain optimal function.',
      },
      {
        title: 'Anti-Gravity Treadmill Gait Training',
        description: 'Our cutting-edge Anti-Gravity Treadmill Gait Training is designed to provide a unique rehabilitation experience. This technology allows patients to exercise with reduced impact and body weight support, making it ideal for post-operative recovery, injury rehabilitation, or improving gait patterns. Whether you’re recovering from surgery, managing an injury, or seeking to enhance your mobility, our Anti-Gravity Treadmill Gait Training offers a safe and effective solution tailored to your needs.',
      },
      {
        title: 'Pre & Post Surgery Rehabilitation',
        description: 'If you’re preparing for surgery, our pre- and post-operative physiotherapy programs are designed to assist you on your journey to recovery. For instance, if you’re facing severe knee osteoarthritis and are scheduled for Total Knee Replacement (TKR) surgery, our physiotherapists will ensure you’re well-prepared pre-op with exercises like squats, lunges, and step-ups to strengthen your quadriceps. After surgery, our protocols include manual therapies like joint mobilization and soft tissue mobilization to alleviate pain.',
      },
      {
        title: 'Sports Massage',
        description: 'Targeted deep-tissue and myofascial massage tailored for athletes and active individuals to relieve muscle tension, improve flexibility, accelerate post-training recovery, and reduce the risk of sports-related injuries.',
      },
    ],
    treatments: [
      'Range of Motion Exercises (ROM)',
      'Electrotherapy',
      'Soft Tissue Mobilization',
      'Cryotherapy/Heat Therapy',
      'Low-Level Laser Therapy',
      'Shockwave Therapeutic Ultrasound',
      'Anti-Gravity Treadmill Gait Training',
      'Pre & Post Surgery Rehabilitation',
      'Sports Massage',
    ],
    faqs: [
      {
        question: 'What is physiotherapy, and how can it benefit me?',
        answer: 'Physiotherapy is a specialized form of treatment that focuses on improving, maintaining, and restoring optimal movement and functionality. Whether you’re recovering from an injury, managing a chronic condition, or seeking performance enhancement, our physiotherapists can help you achieve your goals.',
      },
      {
        question: 'What types of musculoskeletal issues do you treat?',
        answer: 'Our physiotherapy department provides comprehensive assessments and treatments for a wide range of musculoskeletal issues, including fractures, sports injuries, post-surgery rehabilitation, muscle atrophy, and more. We address conditions affecting the spine, peripheral joints, and pelvic floor.',
      },
      {
        question: 'What conditions are typically treated during pre and post-surgery rehabilitation?',
        answer: 'Pre and post-surgery rehabilitation programs are tailored to each patient’s needs. They can address conditions like severe knee osteoarthritis before Total Knee Replacement (TKR) surgery and include exercises to strengthen specific muscle groups. Post-surgery, manual therapies like joint mobilization and soft tissue mobilization are used to alleviate pain and promote healing.',
      },
      {
        question: 'Can I benefit from physiotherapy even if I don’t have a specific injury or condition?',
        answer: 'Absolutely! Physiotherapy is not only for treating injuries or conditions but also for enhancing overall movement, functionality, and well-being. Our physiotherapists can help you improve your physical performance, posture, and coordination, even if you don’t have a specific injury or ailment.',
      },
      {
        question: 'Is physiotherapy suitable for individuals of all ages?',
        answer: 'Yes, physiotherapy is suitable for people of all ages, from children to seniors. Our treatments are tailored to meet the unique needs of each age group.',
      },
      {
        question: 'What should I expect during my first physiotherapy appointment?',
        answer: 'During your initial appointment, our physiotherapist will conduct a thorough assessment, discuss your medical history, and create a personalized treatment plan. You’ll also have the opportunity to ask questions and share your goals.',
      },
      {
        question: 'How long does a typical physiotherapy session last, and how many sessions will I need?',
        answer: 'The duration of a physiotherapy session varies but typically ranges from 30 to 60 minutes. The number of sessions required depends on your condition and treatment goals. Your physiotherapist will provide guidance on the recommended frequency and duration of sessions.',
      },
      {
        question: 'Is physiotherapy covered by insurance, and what payment options do you offer?',
        answer: 'Physiotherapy may be covered by various insurance plans. We accept a range of insurance providers. You can visit our Insurance page to find out which insurance we accept.',
      },
      {
        question: 'Can I continue my physiotherapy exercises at home, and will I receive guidance on this?',
        answer: 'Yes, our physiotherapists will provide you with exercises and instructions for at-home care to complement your in-clinic treatment. Consistent practice of prescribed exercises can significantly contribute to your recovery.',
      },
    ],
  },
  'radiology-department': {
    description: [
      createServiceBlock('radiology-department-block-1', 'At 7 Dimensions Medical Centre, our Radiology Department in Dubai provides advanced imaging services using state-of-the-art technology to support accurate diagnosis and treatment planning. Our team of experienced radiologists and technicians ensure patient safety, comfort, and precision in every procedure. With a wide range of diagnostic imaging options, we assist physicians across multiple specialties in detecting conditions early and monitoring ongoing treatments. From routine screenings to complex imaging, our radiology services play a vital role in comprehensive healthcare.'),
      createServiceBlock('radiology-department-block-2', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('radiology-department-block-3', 'Bone fractures and joint injuries', { listItem: 'bullet' }),
      createServiceBlock('radiology-department-block-4', 'Brain and spine conditions', { listItem: 'bullet' }),
      createServiceBlock('radiology-department-block-5', 'Cardiac and vascular diseases', { listItem: 'bullet' }),
      createServiceBlock('radiology-department-block-6', 'Lung infections and chronic respiratory conditions', { listItem: 'bullet' }),
      createServiceBlock('radiology-department-block-7', 'Abdominal disorders (liver, kidney, pancreas, gallbladder)', { listItem: 'bullet' }),
      createServiceBlock('radiology-department-block-8', 'Breast abnormalities and tumors', { listItem: 'bullet' }),
      createServiceBlock('radiology-department-block-9', 'Pregnancy monitoring and fetal health', { listItem: 'bullet' }),
      createServiceBlock('radiology-department-block-10', 'Osteoporosis and bone density loss', { listItem: 'bullet' }),
      createServiceBlock('radiology-department-block-11', 'Cancer detection and staging', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Digital X-Ray',
        description: 'High-resolution imaging for bones, joints, chest, and soft tissues with minimal radiation exposure.',
      },
      {
        title: 'Ultrasound (Sonography)',
        description: 'Safe, non-invasive imaging using sound waves for pregnancy scans, abdominal organs, and soft tissues.',
      },
      {
        title: '3D/4D Ultrasound',
        description: 'Advanced pregnancy imaging offering detailed visualization of fetal development.',
      },
      {
        title: 'Interventional Radiology',
        description: 'Minimally invasive image-guided procedures for diagnosis and treatment, such as biopsies and vascular procedures.',
      },
      {
        title: 'Preventive Screenings',
        description: 'Imaging programs for early detection of chronic diseases and cancers.',
      },
    ],
    treatments: [
      'Digital X-Ray',
      'Ultrasound (Sonography)',
      '3D/4D Ultrasound',
      'Interventional Radiology',
      'Preventive Screenings',
    ],
    faqs: [
      {
        question: 'Is radiology safe?',
        answer: 'Yes. All imaging procedures at 7DMC follow international safety standards. We use low-dose radiation techniques wherever possible, and non-radiation methods like ultrasound and MRI when appropriate.',
      },
      {
        question: 'Do I need a referral for imaging tests?',
        answer: 'In most cases, yes. Your physician will recommend the imaging test that suits your condition, and our radiology team will perform it.',
      },
      {
        question: 'How should I prepare for an imaging test?',
        answer: 'Preparation depends on the type of scan. Some tests may require fasting or avoiding certain foods. Our team provides clear instructions before your appointment.',
      },
      {
        question: 'Are radiology results available immediately?',
        answer: 'Basic imaging results are often available the same day. Complex scans like MRI or CT are reviewed by radiologists and shared with your doctor promptly.',
      },
      {
        question: 'Can pregnant women undergo radiology tests?',
        answer: 'Ultrasound is completely safe in pregnancy. Other imaging involving radiation is only performed if medically necessary and under strict precautions.',
      },
      {
        question: 'What is interventional radiology?',
        answer: 'It refers to image-guided procedures such as biopsies or vascular treatments, offering minimally invasive alternatives to traditional surgery.',
      },
    ],
  },
  'chiropractic-treatment': {
    description: [
      createServiceBlock('chiropractic-treatment-block-1', 'Managed by a team of US board-certified chiropractors, our chiropractic doctors offer advanced chiropractic adjustments, along with soft touch chiropractic techniques. Our specialists expedite your healing process by ensuring your spine, nervous system, and musculoskeletal system are harmoniously aligned.'),
      createServiceBlock('chiropractic-treatment-block-2', 'If you’re facing challenges such as a sports injury, back pain, upper back pain, headaches, cervical neck pain, disc herniation, leg pain, scoliosis, frozen shoulder, muscle tightness and tension, or any pain or discomfort, be rest assured that our proficient chiropractors can help you alleviate your pain.'),
      createServiceBlock('chiropractic-treatment-block-3', 'We also conveniently offer the following services, to take care of all your holistic health needs under one roof at our multi-speciality medical center in Dubai:'),
      createServiceBlock('chiropractic-treatment-block-4', 'Physiotherapy & Rehabilitation', { listItem: 'bullet' }),
      createServiceBlock('chiropractic-treatment-block-5', 'Massage', { listItem: 'bullet' }),
      createServiceBlock('chiropractic-treatment-block-6', 'Acupuncture & Traditional Chinese Medicine', { listItem: 'bullet' }),
      createServiceBlock('chiropractic-treatment-block-7', 'Nutrition', { listItem: 'bullet' }),
      createServiceBlock('chiropractic-treatment-block-8', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('chiropractic-treatment-block-9', 'Enhances posture and coordination', { listItem: 'bullet' }),
      createServiceBlock('chiropractic-treatment-block-10', 'Lubricates and rejuvenates joints', { listItem: 'bullet' }),
      createServiceBlock('chiropractic-treatment-block-11', 'Strengthens and boosts muscle flexibility', { listItem: 'bullet' }),
      createServiceBlock('chiropractic-treatment-block-12', 'Rapid, effective back pain relief', { listItem: 'bullet' }),
      createServiceBlock('chiropractic-treatment-block-13', 'Enhances nervous system performance', { listItem: 'bullet' }),
      createServiceBlock('chiropractic-treatment-block-14', 'Facilitates natural healing', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Neck Pain',
        description: 'Experience targeted relief from neck pain with our chiropractic treatments. We focus on restoring proper spinal alignment and relieving muscle tension, providing you with lasting comfort and improved mobility.',
      },
      {
        title: 'Low and Mid Back Pain',
        description: 'Our chiropractic care offers personalized solutions for low and mid-back pain. Through adjustments, we address the root causes of your discomfort, helping you regain a pain-free and active lifestyle.',
      },
      {
        title: 'Leg Pain',
        description: 'Chiropractic care can effectively treat leg pain by enhancing spinal health and nerve function. Our treatments aim to reduce pain, promote healing, and optimize leg function.',
      },
      {
        title: 'Arm Pain',
        description: 'Discover relief from arm pain through our chiropractic therapies. We use specific adjustments to alleviate pain and restore normal arm mobility, addressing the underlying issues.',
      },
      {
        title: 'Headaches and Migraines',
        description: 'Chiropractic treatments offer a natural approach to reducing headaches and migraines. By addressing spinal misalignments and tension, we work to minimize the frequency and severity of these conditions.',
      },
      {
        title: 'Dizziness, Vertigo, and Tinnitus',
        description: 'Experience relief from dizziness, vertigo, and tinnitus through chiropractic care. We focus on optimizing spinal and nervous system function, often resulting in reduced symptoms.',
      },
      {
        title: 'Chronic Fatigue',
        description: 'Chiropractic care can boost energy levels and alleviate chronic fatigue by enhancing overall body function. Our treatments aim to improve your quality of life by addressing spinal issues.',
      },
      {
        title: 'Scoliosis',
        description: 'We provide specialized chiropractic treatments for scoliosis. Our approach focuses on spinal alignment and muscular balance, aiming to reduce discomfort and enhance mobility.',
      },
      {
        title: 'Sciatica',
        description: 'Our chiropractic care targets sciatica at its source. Through spinal adjustments, we alleviate nerve compression, reduce pain, and improve your ability to move comfortably.',
      },
      {
        title: 'Sports Injuries',
        description: 'Trust our chiropractors to address sports injuries effectively. We offer tailored treatments to accelerate healing, reduce pain, and enhance your performance on the field.',
      },
      {
        title: 'Disc Pain, Compression, and Herniation',
        description: 'Chiropractic care can relieve disc pain, compression, and herniation. We use precise adjustments to alleviate pressure on the discs, promoting healing and improved disc health.',
      },
      {
        title: 'Pinched Nerves',
        description: 'Experience relief from pinched nerves with our chiropractic treatments. We focus on releasing nerve compression, allowing for normal nerve function and reduced discomfort.',
      },
      {
        title: 'Frozen Shoulder, Carpal Tunnel Syndrome, Tennis Elbow, Golfer Elbow',
        description: 'Discover relief from conditions like frozen shoulder, carpal tunnel syndrome, tennis elbow, and golfer elbow through our chiropractic care. We target the affected areas, often resulting in reduced pain and improved mobility.',
      },
      {
        title: 'Rotator Cuff and Shoulder Impairment',
        description: 'Our chiropractic adjustments and therapies effectively address rotator cuff and shoulder impairments. We aim to restore proper shoulder alignment and function, minimizing pain and discomfort.',
      },
      {
        title: 'Numbness or Tingling',
        description: 'Chiropractic care can alleviate numbness or tingling sensations. By addressing nerve compression, we restore normal nerve function and reduce these discomforting symptoms.',
      },
      {
        title: 'Whiplash Injury',
        description: 'Trust our chiropractors to provide comprehensive care for whiplash injuries. We focus on restoring proper spinal alignment, reducing pain, and promoting healing.',
      },
      {
        title: 'Chest Pains',
        description: 'We offer chiropractic solutions for chest pains related to spinal misalignments or nerve compression. Our treatments aim to alleviate discomfort and improve overall well-being.',
      },
      {
        title: 'Tinnitus, or Ringing in the Ears',
        description: 'Experience relief from tinnitus through chiropractic care. By addressing the connections between the spine, nervous system, and inner ear, we work to reduce the ringing in your ears.',
      },
      {
        title: 'Asthma',
        description: 'Chiropractic care can support respiratory health and reduce asthma symptoms by optimizing nervous system function and spinal health. Our treatments aim to improve your overall well-being.',
      },
      {
        title: 'Digestive Complaints',
        description: 'Discover the benefits of chiropractic care for digestive complaints. By focusing on the spine’s connection to the digestive system, we work to enhance your overall digestive health and comfort.',
      },
    ],
    treatments: [
      'Neck Pain',
      'Low and Mid Back Pain',
      'Leg Pain',
      'Arm Pain',
      'Headaches and Migraines',
      'Dizziness, Vertigo, and Tinnitus',
      'Chronic Fatigue',
      'Scoliosis',
      'Sciatica',
      'Sports Injuries',
      'Disc Pain, Compression, and Herniation',
      'Pinched Nerves',
      'Frozen Shoulder, Carpal Tunnel Syndrome, Tennis Elbow, Golfer Elbow',
      'Rotator Cuff and Shoulder Impairment',
      'Numbness or Tingling',
      'Whiplash Injury',
      'Chest Pains',
      'Tinnitus, or Ringing in the Ears',
      'Asthma',
      'Digestive Complaints',
    ],
    faqs: [
      {
        question: 'What is chiropractic care, and how does it work?',
        answer: 'Chiropractic care is a holistic approach to healthcare that focuses on restoring proper spinal alignment and optimizing nervous system function. It utilizes precise adjustments and soft touch techniques to alleviate pain, enhance mobility, and promote overall well-being.',
      },
      {
        question: 'Is chiropractic treatment safe?',
        answer: 'Yes, chiropractic treatment is generally safe when performed by licensed and trained chiropractors. Our team includes US board-certified chiropractors with extensive experience in delivering safe and effective care.',
      },
      {
        question: 'What conditions can chiropractic care address?',
        answer: 'Chiropractic care can effectively address a wide range of conditions, including neck pain, back pain, leg pain, headaches, migraines, sports injuries, sciatica, and more. It focuses on treating the root causes of discomfort and optimizing the body’s natural healing processes.',
      },
      {
        question: 'How can chiropractic care help with chronic fatigue?',
        answer: 'Chiropractic care aims to enhance overall body function, which can help alleviate chronic fatigue. By addressing spinal issues and optimizing nervous system performance, it can boost energy levels and improve your quality of life.',
      },
      {
        question: 'What are the benefits of chiropractic treatment?',
        answer: 'Chiropractic treatment offers numerous benefits, including enhanced posture and coordination, joint lubrication, increased muscle flexibility, rapid and effective back pain relief, improved nervous system performance, and the facilitation of natural healing processes.',
      },
      {
        question: 'Is chiropractic care suitable for children and seniors?',
        answer: 'Yes, chiropractic care is suitable for individuals of all ages. Our team includes specialists experienced in providing care to both children and seniors. Chiropractic treatment can help improve mobility, reduce pain, and enhance overall well-being in patients of all age groups.',
      },
      {
        question: 'How many chiropractic sessions will I need?',
        answer: 'The number of chiropractic sessions required varies depending on your specific condition and individual response to treatment. Our chiropractors will evaluate your progress and customize a treatment plan tailored to your needs.',
      },
      {
        question: 'What should I expect during a chiropractic session?',
        answer: 'During a chiropractic session, you can expect a thorough evaluation of your condition, followed by precise adjustments and soft touch techniques to target the areas of concern. The goal is to alleviate pain, improve mobility, and promote healing.',
      },
      {
        question: 'Can chiropractic care help with digestive complaints?',
        answer: 'Yes, chiropractic care can support digestive health by focusing on the spine’s connection to the digestive system. By optimizing nervous system function and spinal health, it aims to enhance overall digestive well-being and comfort.',
      },
      {
        question: 'Is chiropractic care an alternative to surgery or medication?',
        answer: 'Chiropractic care offers a non-surgical and med-free approach to health management. It is often considered as an alternative or complementary option to traditional treatments, and many patients find relief without the need for surgery or medication.',
      },
    ],
  },
  'speech-language-therapy': {
    description: [
      createServiceBlock('speech-language-therapy-block-1', 'Our speech and language therapy clinic in Dubai is a specialized healthcare facility wherein our in-house speech and language therapists assess, diagnose, treat, and offer rehabilitation services to individuals who suffer from communication difficulties such as language comprehension issues and speech impediments along with swallowing disorders and autism spectrum disorders. Our comprehensive and high-quality therapy services are designed to cater to both inpatient and outpatient settings.'),
      createServiceBlock('speech-language-therapy-block-2', 'We offer speech therapy services in both English and Arabic to help develop your child’s speech and language skills. Our dedicated and specialised approach aids your child in communicating seamlessly and living a wholesome life irrespective of their neurological conditions. With advanced technology and skilled guidance, we assist our patients to break social and psychological barriers and function to their fullest capacity.'),
      createServiceBlock('speech-language-therapy-block-3', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('speech-language-therapy-block-4', 'Speech and Language Screenings & Assessments', { listItem: 'bullet' }),
      createServiceBlock('speech-language-therapy-block-5', 'Oral Placement Therapy (OPT) by TalkTools©', { listItem: 'bullet' }),
      createServiceBlock('speech-language-therapy-block-6', 'LIDCOMBE© Program Assessment and Implementation', { listItem: 'bullet' }),
      createServiceBlock('speech-language-therapy-block-7', 'DIRFloortime© Therapy', { listItem: 'bullet' }),
      createServiceBlock('speech-language-therapy-block-8', 'MAKATON© Language Program Assessment and Implementation', { listItem: 'bullet' }),
      createServiceBlock('speech-language-therapy-block-9', 'Pictures Exchange Communication System (PECS©) Assessment and Implementation', { listItem: 'bullet' }),
      createServiceBlock('speech-language-therapy-block-10', 'Intensive language Development Group Programmes', { listItem: 'bullet' }),
      createServiceBlock('speech-language-therapy-block-11', 'Prompts for Restructuring Oral Muscular Phonetics Targets (PROMPT©) Assessment and Therapy', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Speech Delay',
        description: 'Speech delay refers to a condition where an individual is comparatively behind their peers in developing the ability to produce speech sounds or words. It can significantly affect a child’s confidence by showing its results in both academic performance and social interactions. With our speech therapy in Dubai, our therapists offer evidence-based methods to improve your child’s speech and language skills.',
      },
      {
        title: 'Speech Disorder',
        description: 'A speech disorder refers to a condition wherein it is difficult for an individual to form or create speech sounds. This includes everything from difficulties of articulation to stuttering. At our speech therapy clinic in Dubai, we provide a wide range of techniques to treat speech disorders, thereby boosting the self-esteem of an individual and aiding them in improving their overall communication.',
      },
      {
        title: 'Stuttering',
        description: 'A speech disorder that causes interruptions in the flow of speech, stuttering or stammering can be challenging for both children and adults. At our speech and language therapy clinic in Dubai, we offer specialized stuttering therapy sessions that are designed to significantly reduce the frequency of stuttering and improve the fluency of speech.',
      },
      {
        title: 'Voice Disorder',
        description: 'Voice disorder denotes a condition that directly or indirectly affects your larynx (voice box), which, in turn, can alter or change the way your voice sounds while also causing throat discomfort. Croakiness, hoarseness, breathiness, or strain in voices are some of the regular symptoms you may notice in this case. The personalized treatment we offer helps in restoring normal voice quality and function.',
      },
      {
        title: 'Language Disorder',
        description: 'Language disorders severely affect one’s ability to communicate efficiently. It is a condition where someone finds it extremely difficult to understand and comprehend spoken, written, or sign language. It is often characterized by issues of poor sentence construction, lack of vocabulary, inappropriate use of language in social settings, etc. Our language therapy services help take care of this disorder and contribute to cognitive development and enhanced communication.',
      },
      {
        title: 'Cochlear Implant and Hearing Aid Rehabilitation',
        description: 'Cochlear implants and hearing aids can vastly transform the lives of individuals who suffer from hearing impairment. The rehabilitation program that we offer at our speech clinic in Dubai aids such individuals in learning how to use cochlear implants and hearing aids to understand sounds and speech better. As such, they get to make the most out of these devices and improve their auditory communication skills.',
      },
      {
        title: 'Auditory Verbal Therapy (AVT)',
        description: 'Auditory Verbal Therapy (AVT) denotes a specialized therapy program that is designed to teach individuals with hearing impairment to understand how to communicate through spoken language and improve their listening skills. Through this therapy, individuals learn to use their residual hearing without depending on visual cues. Our speech therapist in Dubai is trained in AVT, which makes them skilled in aiding individuals to enhance their communication levels.',
      },
      {
        title: 'Articulation Difficulties',
        description: 'Articulation difficulties hinder one’s ability to make clear speeches and accurately produce speech sounds due to issues with the movement of their tongues, lips, or jaws. As such, people suffering from it struggle to form certain specific sounds properly. By using targeted and customized exercises, our therapists help these individuals enhance the clarity of their speech and improve their articulation skills.',
      },
      {
        title: 'Pragmatic Disorders',
        description: 'Pragmatic disorders refer to a condition where individuals struggle to use the appropriate language in social settings, affecting their social communication skills. With the language therapy in Dubai that we offer at our clinic, this issue is addressed at the grassroots level, thereby aiding in fostering better social interactions and relationships.',
      },
      {
        title: 'Genetic Syndromes',
        description: 'In the context of speech and language, genetic syndromes refer to the condition wherein a person experiences abnormalities that affect their speech and language development due to their genes or chromosomes. At our speech and language therapy clinic in Dubai, skilled professionals help treat individuals with genetic syndromes through customized therapy that directly addresses specific communication challenges.',
      },
      {
        title: 'Cleft Lip and Palate',
        description: 'Cleft lip and palate is a birth defect wherein the upper lip and/or the roof of the mouth (referred to as palate) of a child do not completely fuse together during foetal development, leading to a visible gap in the lip and/or palate area. We offer comprehensive therapy to children with this condition to help improve their speech and feeding abilities.',
      },
      {
        title: 'Childhood Apraxia of Speech (CAS)',
        description: 'Childhood Apraxia of Speech (CAS) refers to a rare motor speech disorder in children wherein they struggle to plan and coordinate the movements of the mouth muscles to produce speech sounds. This results in difficulty in pronouncing words consistently and clearly. Our speech therapy services help your child to produce coordinated and clear speech patterns.',
      },
      {
        title: 'Orofacial Myofunctional Disorders (OMDs)',
        description: 'Orofacial Myofunctional Disorders (OMDs) are the abnormal positioning of the lips, tongue, or jaws while speaking, eating, or resting. These can severely impact the normal development and functioning of the mouth and face. With targeted therapy at our clinic, we aid individuals with this disorder in improving their overall oral function.',
      },
      {
        title: 'Autism Spectrum Disorder (ASD)',
        description: 'Autism Spectrum Disorder (ASD) is a neurological and developmental disorder that acts as a major hindrance to the communication development of a child, severely limiting their social interactions. Our skilled medical professionals adopt evidence-based and tailored approaches to enhance the communication skills of these children, leading to effective cognitive and social development.',
      },
      {
        title: 'Learning Difficulties',
        description: 'Learning difficulties in an individual can directly impact their speech and language as they may experience how they understand and speak language. It can also manifest into challenges associated with vocabulary, articulation, grammar, and overall communication skills. Our clinic provides advanced support in dealing with and treating learning difficulties and improving literacy and language skills.',
      },
      {
        title: 'Receptive/Expressive Language Disorders',
        description: 'While receptive language disorder refers to the difficulty in understanding spoken language, expressive language disorder denotes the difficulty in expressing ideas and thoughts through speech. Both situations essentially revolve around the difficulty in comprehending communication. At our language therapy clinic in Dubai, we provide targeted interventions to address these disorders at their core, enhancing communication skills in the process.',
      },
      {
        title: 'Eating, Swallowing, and Food Aversion (Dysphagia)',
        description: 'Dysphagia denotes difficulty in eating and swallowing food that leads to food aversion. Individuals suffering from it struggle to process and/or move food and/or liquid through the oral cavity, oesophagus, pharynx, or gastroesophageal junction. Our medically advanced approaches help in enhancing eating and swallowing functions.',
      },
      {
        title: 'Oral Motor Skills',
        description: 'Oral motor skills play a pivotal role in coordinated muscle movements in the mouth, including the lips, palate, jaws, and tongue. This is important for eating, drinking, swallowing, and speaking. With a broad range of activities and exercises, our skilled professionals help enhance oral motor function, which, in turn, helps produce clearer speech and more efficient feeding.',
      },
      {
        title: 'Cognitive Disorders',
        description: 'Cognitive disorders signify the mental health conditions that inhibit the abilities of an individual to learn, think, remember, speak, and solve. The personalized cognitive rehabilitation program and therapy that we provide at our speech and language clinic in Dubai helps in addressing these challenges, vastly improving memory, communication, and problem-solving skills in the process.',
      },
      {
        title: 'Fluency Disorders',
        description: 'Fluency disorder hinders an individual’s speech condition inhibiting their ability to speak fluently or smoothly. It can include a variety of conditions including stuttering, awkward pauses between words, repeating words, etc. Our therapists provide guided programs that are specifically designed to enhance fluency, thereby resulting in a smoother, more confident delivery of speech.',
      },
      {
        title: 'Apraxia of Speech',
        description: 'Apraxia of Speech is a neurological speech disorder wherein an individual struggles with planning and coordinating their muscle movements, which, in turn, affects their ability to produce speech sounds. We have the best speech therapist in Dubai who offers tailored therapy sessions for apraxia of speech that help affected individuals improve their speech effectively.',
      },
      {
        title: 'Articulation and Phonology',
        description: 'The skilled medical professionals and advanced technology at our clinic are equipped to address articulation and phonological disorders. While articulation disorder involves errors in producing sounds, phonological disorders concern errors in putting sounds together correctly. Designed to improve speech clarity, affected individuals are given all the assistance, guidance, and treatment they need to clearly produce and understand speeches.',
      },
      {
        title: 'Memory Disorders',
        description: 'A condition that hinders a person from remembering things, memory disorders can severely affect daily living. The memory rehabilitation program that we offer at our medical clinic in Dubai is built to support individuals who are suffering from this condition. With the goal of improving cognitive function, our therapy significantly enhances the daily lifestyle of a person suffering from memory disorder.',
      },
      {
        title: 'Auditory Processing Disorders (APD)',
        description: 'Auditory Processing Disorders (APD) affect the ability of the brain to process auditory information. People suffering from APD find it difficult to follow directions, discriminate between similar-speech sounds and understand speeches in noisy environments, among others. Our services aid in improving listening and comprehension skills.',
      },
      {
        title: 'Reading and Writing Difficulties',
        description: 'Reading and writing difficulties can majorly affect the academic performance and self-esteem of an individual. The cognitive-linguistic aspect of such difficulties can hinder a person’s ability to express themselves freely. The curated program that we offer at our clinic in Dubai helps in providing literacy support to address these difficulties that help in promoting academic success.',
      },
    ],
    treatments: [
      'Speech Delay',
      'Speech Disorder',
      'Stuttering',
      'Voice Disorder',
      'Language Disorder',
      'Cochlear Implant and Hearing Aid Rehabilitation',
      'Auditory Verbal Therapy (AVT)',
      'Articulation Difficulties',
      'Pragmatic Disorders',
      'Genetic Syndromes',
      'Cleft Lip and Palate',
      'Childhood Apraxia of Speech (CAS)',
      'Orofacial Myofunctional Disorders (OMDs)',
      'Autism Spectrum Disorder (ASD)',
      'Learning Difficulties',
      'Receptive/Expressive Language Disorders',
      'Eating, Swallowing, and Food Aversion (Dysphagia)',
      'Oral Motor Skills',
      'Cognitive Disorders',
      'Fluency Disorders',
      'Apraxia of Speech',
      'Articulation and Phonology',
      'Memory Disorders',
      'Auditory Processing Disorders (APD)',
      'Reading and Writing Difficulties',
    ],
    faqs: [
      {
        question: 'What is speech and language therapy?',
        answer: 'Speech and language therapy helps in providing assessment, diagnosis, treatment, and rehabilitation of speech, voice, language, eating, and swallowing disorders in children and adults. With personalized therapy programs, this therapy can help bridge communication gaps as well as aid in improving feeding skills.',
      },
      {
        question: 'What conditions can speech and language therapy treat?',
        answer: 'Speech and language therapy can treat varied conditions including speech delay, fluency disorder, articulation disorder, language comprehension issues, slurred speech, cleft palate, autism spectrum disorder, etc. Our clinic, 7DMC has been consistently ranked among the best speech therapy centers in Dubai that offer wholesome speech and language therapy programs.',
      },
      {
        question: 'How do speech therapists help children with autism spectrum disorders?',
        answer: 'Being the centre of the best speech therapy for kids in Dubai, our programs help children with autism spectrum disorders improve their communication skills, respond to social cues appropriately, and develop strategies to navigate social interactions.',
      },
      {
        question: 'Can speech and language therapy help with reading and writing difficulties?',
        answer: 'Yes, speech and language therapy can help with reading and writing difficulties by testing, speech, language, and literacy skills and scouting for pragmatic ways to improve the condition. It significantly improves their academic performance and boosts their self-esteem.',
      },
      {
        question: 'What services do you offer for children with hearing loss?',
        answer: 'We offer various comprehensive services for children with hearing loss and impairment, including the highly efficient cochlear implants and hearing aids rehabilitation program and Auditory Verbal Therapy (AVT). These are designed to improve the auditory communication skills of a child by making the most out of the devices.',
      },
      {
        question: 'What languages do your speech therapists speak?',
        answer: 'The speech therapists in Dubai are well-versed in both English and Arabic, thereby ensuring they cater to a wide pool of patients. Their friendly demeanour and personalized approaches make it a healthy environment for patients, especially kids, to adapt to therapy programs.',
      },
      {
        question: 'Do you offer services for adults with speech and language disorders?',
        answer: 'Yes, our services are available for both children and adults who are suffering from any form of speech and language disorders. We offer customized therapy programs tailored to the needs and requirements of each patient to give them the best odds to improve their situations.',
      },
      {
        question: 'How can speech and language therapy help with memory disorders?',
        answer: 'Speech and language therapy can help with memory disorders by improving memory recall capabilities, utilizing cognitive exercises, maintaining cognitive function, and providing memory aids. The memory rehabilitation programs are designed to support individuals with memory disorders.',
      },
      {
        question: 'What is the LIDCOMBE© Program Assessment and Implementation?',
        answer: 'The LIDCOMBE© Program Assessment and Implementation refers to the process of assessing and evaluating the stuttering severity in an individual using a rating scale and then providing them with an apt training method to improve the situation.',
      },
      {
        question: 'What is PROMPT© Assessment and Therapy?',
        answer: 'PROMPT© (Prompts for Restructuring Oral Muscular Phonetic Targets) assessment and therapy denote a hands-on, specialized approach to speech therapy that utilizes tactile-kinaesthetic cues (touch) to guide an individual’s mouth movement, thereby enhancing speech clarity.',
      },
      {
        question: 'What is DIRFloortime© Therapy?',
        answer: 'The DIRFloortime© Therapy denotes the Developmental, Individual-differences, Relationship-Based model (DIR) used for providing a play-based, child-centred therapy approach to promote the cognitive, social, and emotional development of a child. It is often used for children suffering from Autism Spectrum Disorder (ASD).',
      },
      {
        question: 'What is the MAKATON© Language Program?',
        answer: 'The Makaton Language Program refers to a communication system in which an extensive range of speech programs, signs, and symbols are used to improve the communication skills of those who find it difficult to express themselves, especially those with unclear or limited speech.',
      },
      {
        question: 'How can speech therapy help with fluency disorders?',
        answer: 'Speech therapy can help someone with a fluency disorder by helping them to control their breathing, identifying and managing their triggers for disfluencies, slowing down their speech rate, developing coping mechanisms to reduce stuttering, and practising relaxation strategies.',
      },
      {
        question: 'What is the Pictures Exchange Communication System (PECS©)?',
        answer: 'In a Pictures Exchange Communication System (PECS©), pictures are used to encourage individuals with limited verbal abilities to express their thoughts, needs, and ideas. As they exchange pictures with a communication partner, it opens up a clear path of communication for them.',
      },
      {
        question: 'What is Oral Placement Therapy (OPT) by TalkTools©?',
        answer: 'Oral Placement Therapy (OPT) by TalkTools© refers to a speech therapy program used to improve speech clarity using a combination of visual, auditory, and tactile stimulation. It relies on teaching proper placement of oral structures.',
      },
      {
        question: 'What are the benefits of intensive language development group programs?',
        answer: 'Intensive language development group programs have many notable benefits including increased vocabulary, enhanced written and oral comprehension, rapid language acquisition, improved confidence in speaking, and the ability to seamlessly practise communication skills in a focused ambience.',
      },
    ],
  },
  'diet-nutrition': {
    description: [
      createServiceBlock('diet-nutrition-block-1', 'At 7 Dimensions Medical Centre, our Diet & Nutrition Clinic in Dubai provides personalized dietary guidance and evidence-based nutrition plans to help you achieve optimal health. Nutrition plays a vital role in preventing disease, managing chronic conditions, and maintaining overall wellness. Our certified dietitians and nutrition specialists work closely with patients to design practical, sustainable, and tailored programs that fit individual needs and lifestyles. Whether your goal is weight management, medical nutrition therapy, or general wellbeing, our team ensures you receive expert support every step of the way.'),
      createServiceBlock('diet-nutrition-block-2', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('diet-nutrition-block-3', 'Obesity and overweight', { listItem: 'bullet' }),
      createServiceBlock('diet-nutrition-block-4', 'Underweight and malnutrition', { listItem: 'bullet' }),
      createServiceBlock('diet-nutrition-block-5', 'Diabetes and prediabetes — Ear Infections, Allergies, Growth Concerns', { listItem: 'bullet' }),
      createServiceBlock('diet-nutrition-block-6', 'Hypertension and cardiovascular risk — Menstrual Disorders, Menopause, PCOS', { listItem: 'bullet' }),
      createServiceBlock('diet-nutrition-block-7', 'High cholesterol and lipid disorders — Prostate Issues, Erectile Dysfunction', { listItem: 'bullet' }),
      createServiceBlock('diet-nutrition-block-8', 'Digestive issues (IBS, celiac disease, food intolerances) — Arthritis, Osteoporosis, Dementia', { listItem: 'bullet' }),
      createServiceBlock('diet-nutrition-block-9', 'Pediatric nutrition concerns — Anxiety, Depression, Stress', { listItem: 'bullet' }),
      createServiceBlock('diet-nutrition-block-10', 'Pregnancy and postpartum nutritional needs — Cuts, Sprains, Burns', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Clinical Nutrition Counseling',
        description: 'Specialized dietary programs for managing medical conditions such as diabetes, hypertension, and high cholesterol.',
      },
      {
        title: 'Weight Management Programs',
        description: 'Safe and sustainable plans for weight loss, weight gain, or maintaining a healthy weight.',
      },
      {
        title: 'Sports Nutrition',
        description: 'Performance-focused nutrition plans for athletes and active individuals to boost stamina and recovery.',
      },
      {
        title: 'Pediatric Nutrition',
        description: 'Guidance for children’s dietary needs, addressing picky eating, obesity, and growth concerns.',
      },
      {
        title: 'Maternal & Prenatal Nutrition',
        description: 'Nutritional care for expectant and breastfeeding mothers to support maternal and infant health.',
      },
      {
        title: 'Corporate Wellness & Lifestyle Programs',
        description: 'Customized plans for busy professionals to maintain energy and long-term wellness.',
      },
    ],
    treatments: [
      'Clinical Nutrition Counseling',
      'Weight Management Programs',
      'Sports Nutrition',
      'Pediatric Nutrition',
      'Maternal & Prenatal Nutrition',
      'Corporate Wellness & Lifestyle Programs',
    ],
    faqs: [
      {
        question: 'Can you provide personalized meal plans for specific health conditions?',
        answer: 'Yes, our clinical dietitians can create individualized meal plans tailored to various health conditions such as diabetes, heart disease, obesity, renal issues, gastrointestinal problems, and cardiac concerns.',
      },
      {
        question: 'Do you offer services for pediatric patients?',
        answer: 'Yes, we have diet and nutrition plans specifically designed for pediatric patients to support their growth and development.',
      },
      {
        question: 'What is included in your dietitian consultation and packages?',
        answer: 'Our dietitian consultation and packages include one-on-one consultations, customized meal plans, and ongoing support to help you achieve your health and wellness goals.',
      },
      {
        question: 'How does the DNA test for diet work?',
        answer: 'The DNA test for diet analyzes your genetic makeup to provide personalized nutrition advice. This helps identify the most effective diet and exercise strategies based on your unique genetic profile.',
      },
      {
        question: 'What is the purpose of the food intolerance test?',
        answer: 'The food intolerance test identifies specific foods that may be causing adverse reactions in your body. Based on the results, our dietitians will provide personalized advice to help you modify your diet and alleviate symptoms.',
      },
      {
        question: 'Do you offer support for prenatal diet and nutrition?',
        answer: 'Yes, our prenatal diet services provide expert nutrition advice and support for expectant mothers. Our dietitians work with clients to develop balanced meal plans that meet the increased nutritional needs during pregnancy.',
      },
      {
        question: 'How often will I need to meet with the dietitian during my weight loss program?',
        answer: 'The frequency of meetings with the dietitian depends on your specific weight loss plan. Some clients may meet with the dietitian weekly, while others may have appointments every other week or monthly.',
      },
      {
        question: 'What makes your clinic different from other diet and nutrition centers in Dubai?',
        answer: 'Our clinic stands out because we offer a comprehensive range of services tailored to meet the unique needs of each individual. Our expert dietitians and nutritionists work closely with clients to develop personalized plans that are not only effective but also sustainable in the long term.',
      },
    ],
  },
  'acupuncture-clinic': {
    description: [
      createServiceBlock('acupuncture-clinic-block-1', 'Our acupuncture therapies rebalance your body’s energy and address various symptoms. This integral part of traditional Chinese medicine involves the insertion of needles into specific body points or meridians to alleviate various health-related issues.'),
      createServiceBlock('acupuncture-clinic-block-2', '7 Dimensions Medical Center has incorporated acupuncture into our wellness treatment plans. Our board-certified acupuncturists are carefully chosen based on their extensive expertise, credentials, trustworthiness, positive outcomes, and holistic understanding of the body.'),
      createServiceBlock('acupuncture-clinic-block-3', 'Our acupuncture clinic in Dubai seamlessly blends tradition with modern technology. As a leading provider of Traditional Chinese Medicine (TCM), our goal is to offer safe and effective integrative therapies that complement contemporary medical treatments. Our patients looking for holistic ways to live healthily have booked sessions in acupuncture, craniosacral massage, moxibustion and energy work.'),
      createServiceBlock('acupuncture-clinic-block-4', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('acupuncture-clinic-block-5', 'Chronic back, neck, and joint pain', { listItem: 'bullet' }),
      createServiceBlock('acupuncture-clinic-block-6', 'Migraines and tension headaches', { listItem: 'bullet' }),
      createServiceBlock('acupuncture-clinic-block-7', 'Stress, anxiety, and depression', { listItem: 'bullet' }),
      createServiceBlock('acupuncture-clinic-block-8', 'Digestive disorders — IBS, bloating, gastritis', { listItem: 'bullet' }),
      createServiceBlock('acupuncture-clinic-block-9', 'Insomnia and sleep disturbances', { listItem: 'bullet' }),
      createServiceBlock('acupuncture-clinic-block-10', 'Fertility issues and menstrual irregularities', { listItem: 'bullet' }),
      createServiceBlock('acupuncture-clinic-block-11', 'Allergies and sinusitis', { listItem: 'bullet' }),
      createServiceBlock('acupuncture-clinic-block-12', 'Post-stroke rehabilitation support', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Traditional Acupuncture',
        description: 'Fine sterile needles are inserted at specific points to balance energy flow, reduce pain, and enhance overall health.',
      },
      {
        title: 'Electro-Acupuncture',
        description: 'A gentle electrical current is applied through acupuncture needles to boost effectiveness, often used for pain management and nerve conditions.',
      },
      {
        title: 'Auricular Acupuncture (Ear Acupuncture)',
        description: 'Targeted treatment of ear points to support addiction therapy, weight management, stress relief, and insomnia.',
      },
      {
        title: 'Facial Acupuncture',
        description: 'A natural alternative to cosmetic procedures, promoting youthful skin, reducing wrinkles, and improving facial circulation.',
      },
      {
        title: 'Acupuncture for Women’s Health',
        description: 'Specialized therapy for menstrual disorders, fertility support, menopause symptoms, and hormonal balance.',
      },
    ],
    treatments: [
      'Traditional Acupuncture',
      'Electro-Acupuncture',
      'Auricular Acupuncture (Ear Acupuncture)',
      'Facial Acupuncture',
      'Acupuncture for Women’s Health',
    ],
    faqs: [
      {
        question: 'What is acupuncture, and how does it work?',
        answer: 'Acupuncture is a traditional Chinese medicine practice that involves inserting fine needles into specific points on the body or meridians to address various health concerns. It is believed to rebalance the body’s energy and promote natural healing processes.',
      },
      {
        question: 'Is acupuncture safe?',
        answer: 'Yes, acupuncture is generally considered safe when performed by trained and licensed acupuncturists. At 7 Dimensions Medical Center, we prioritize your safety and ensure our acupuncturists are board-certified experts.',
      },
      {
        question: 'What conditions can acupuncture treat?',
        answer: 'Acupuncture can be effective in treating various conditions, including tension headaches, migraines, lower back pain, neck pain, sciatica, sprains, fibromyalgia, and more. It can also help with issues like insomnia and tinnitus.',
      },
      {
        question: 'How long does an acupuncture session take?',
        answer: 'The duration of an acupuncture session can vary but typically lasts around 30 to 60 minutes. Your acupuncturist will determine the appropriate session length based on your specific needs.',
      },
      {
        question: 'Does acupuncture hurt?',
        answer: 'Acupuncture needles are extremely thin, so most people experience little to no pain during the treatment. You may feel a slight sensation when the needles are inserted, but it is usually not painful.',
      },
      {
        question: 'How many acupuncture sessions do I need to see results?',
        answer: 'The number of sessions needed depends on your individual condition and goals. Acupuncturists will create a personalized treatment plan and discuss the expected duration during your initial consultation.',
      },
      {
        question: 'Can acupuncture be combined with other treatments?',
        answer: 'Yes, acupuncture can complement other medical treatments and therapies. It is often used in integrative healthcare approaches to enhance overall well-being.',
      },
      {
        question: 'Are the acupuncture needles sterile and safe?',
        answer: 'Yes, acupuncture needles used at our clinic are sterile, single-use needles to ensure safety and hygiene.',
      },
      {
        question: 'Can I receive acupuncture if I’m pregnant?',
        answer: 'Acupuncture is considered safe during pregnancy when administered by a trained and experienced acupuncturist. It can help manage pregnancy-related discomfort and issues.',
      },
      {
        question: 'Are there any potential side effects of acupuncture?',
        answer: 'Acupuncture typically has minimal side effects, but some people may experience temporary soreness, bruising, or mild fatigue. Serious side effects are rare.',
      },
      {
        question: 'What can I expect during my first acupuncture session?',
        answer: 'During your initial session, your acupuncturist will conduct a thorough assessment, discuss your medical history, and create a personalized treatment plan. The actual acupuncture procedure will be explained, and you can ask any questions you may have.',
      },
      {
        question: 'Will acupuncture interfere with my existing medications or treatments?',
        answer: 'Acupuncture is generally considered safe when used in conjunction with other medical treatments or medications. However, it’s essential to inform your acupuncturist about any medications or treatments you are currently undergoing.',
      },
      {
        question: 'How many acupuncture sessions will I need to see results?',
        answer: 'The number of sessions needed varies based on your condition and health goals. Your acupuncturist will provide a recommended treatment plan and discuss progress along the way.',
      },
      {
        question: 'Can acupuncture help with stress and anxiety?',
        answer: 'Yes, acupuncture is known to reduce stress and anxiety by promoting relaxation and balancing the body’s energy. Many individuals find it helpful for managing these issues.',
      },
    ],
  },
  'hijama-therapy': {
    description: [
      createServiceBlock('hijama-therapy-block-1', 'At 7 Dimensions Medical Centre, our Hijama (Cupping Therapy) Clinic in Dubai offers safe, professional, and holistic cupping therapy to support your overall health and wellbeing. What Is Hijama or Cupping? In Arabic, “Hijama” translates to “suck” and restoring the body to its natural equilibrium. It helps the body achieve a balanced, healthy alkaline environment by eliminating acidity.'),
      createServiceBlock('hijama-therapy-block-2', 'This process restores the body to its normal state and acts as a powerful detox, removing stagnant and toxic blood. It purges harmful elements from the body, allowing it to rejuvenate.'),
      createServiceBlock('hijama-therapy-block-3', 'Cupping therapy stimulates the lymphatic system, promotes blood vessel clearance, and activates and stretches the skin.'),
      createServiceBlock('hijama-therapy-block-4', 'What Are the Different Types of Cupping?'),
      createServiceBlock('hijama-therapy-block-5', 'Cupping falls into two main categories:'),
      createServiceBlock('hijama-therapy-block-6', 'Dry Cupping: This method utilizes suction alone.'),
      createServiceBlock('hijama-therapy-block-7', 'Wet Cupping: It combines suction with controlled medicinal bleeding.'),
      createServiceBlock('hijama-therapy-block-8', 'We proudly offer Hijama Cupping Therapy, a traditional Arab medicinal technique, also known as wet cupping treatment, making us one of the few medical centers in Dubai to do so. Our center also offers dry cupping.'),
      createServiceBlock('hijama-therapy-block-9', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('hijama-therapy-block-10', 'Chronic headaches and migraines', { listItem: 'bullet' }),
      createServiceBlock('hijama-therapy-block-11', 'Neck, back, and shoulder pain', { listItem: 'bullet' }),
      createServiceBlock('hijama-therapy-block-12', 'Joint pain and arthritis — heavy, painful, or missed periods', { listItem: 'bullet' }),
      createServiceBlock('hijama-therapy-block-13', 'Digestive issues and bloating — PCOS', { listItem: 'bullet' }),
      createServiceBlock('hijama-therapy-block-14', 'Stress, anxiety, and fatigue', { listItem: 'bullet' }),
      createServiceBlock('hijama-therapy-block-15', 'High blood pressure support', { listItem: 'bullet' }),
      createServiceBlock('hijama-therapy-block-16', 'Poor blood circulation', { listItem: 'bullet' }),
      createServiceBlock('hijama-therapy-block-17', 'Sports injuries and muscle tension', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Wet Cupping (Hijama)',
        description: 'A therapeutic method involving controlled suction with small, safe incisions to remove stagnant blood and toxins, enhancing circulation and promoting healing.',
      },
      {
        title: 'Dry Cupping',
        description: 'Suction cups are applied to specific areas of the body without incisions to relieve muscle tension, improve blood flow, and support relaxation.',
      },
      {
        title: 'Fire Cupping',
        description: 'Traditional method using heated cups to create suction, helping in muscle relaxation and reducing inflammation.',
      },
      {
        title: 'Facial & Cosmetic Cupping',
        description: 'Gentle suction therapy designed to improve skin health, increase blood flow, and rejuvenate the face naturally.',
      },
      {
        title: 'Preventive & Wellness Sessions',
        description: 'Customized cupping plans to strengthen the immune system, reduce stress, and support long-term wellbeing.',
      },
    ],
    treatments: [
      'Wet Cupping (Hijama)',
      'Dry Cupping',
      'Fire Cupping',
      'Facial & Cosmetic Cupping',
      'Preventive & Wellness Sessions',
    ],
    faqs: [
      {
        question: 'What is Hijama therapy?',
        answer: 'Hijama, also known as cupping therapy, is a safe and natural treatment where suction cups are placed on specific areas of the body to improve circulation, remove toxins, and promote healing.',
      },
      {
        question: 'Is Hijama safe?',
        answer: 'Yes. At 7DMC, all Hijama procedures are carried out by trained professionals under strict hygiene and safety protocols.',
      },
      {
        question: 'How many sessions will I need?',
        answer: 'The number of sessions depends on your condition and health goals. Some patients feel relief after just one session, while others benefit from regular therapy.',
      },
      {
        question: 'Does Hijama hurt?',
        answer: 'Most patients report only mild discomfort during wet cupping. The sensation is often described as pressure or tightness, not pain.',
      },
      {
        question: 'Can anyone undergo Hijama?',
        answer: 'Hijama is generally safe for adults, but it may not be suitable for people with certain medical conditions, bleeding disorders, or for pregnant women. Our doctors will assess your suitability before treatment.',
      },
      {
        question: 'How should I prepare for a Hijama session?',
        answer: 'It’s recommended to come on an empty stomach (2–3 hours fasting) and stay hydrated. Our team will guide you through all pre- and post-treatment care instructions.',
      },
    ],
  },
  'iv-therapy': {
    description: [
      createServiceBlock('iv-therapy-block-1', 'At 7 Dimensions Medical Centre, our IV Therapy Clinic in Dubai offers customized intravenous treatments designed to deliver essential vitamins, minerals, and nutrients directly into your bloodstream for maximum absorption. IV therapy is a safe and effective way to boost energy, strengthen immunity, support recovery, and enhance overall wellness. Administered by our experienced medical team, each infusion is tailored to your individual health needs, ensuring fast results in a comfortable clinical environment. Whether you need rehydration, detoxification, or anti-aging support, our IV treatments provide a holistic boost to your health and vitality.'),
      createServiceBlock('iv-therapy-block-2', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('iv-therapy-block-3', 'Dehydration and fatigue', { listItem: 'bullet' }),
      createServiceBlock('iv-therapy-block-4', 'Low immunity and frequent infections', { listItem: 'bullet' }),
      createServiceBlock('iv-therapy-block-5', 'Vitamin and mineral deficiencies', { listItem: 'bullet' }),
      createServiceBlock('iv-therapy-block-6', 'Stress and burnout', { listItem: 'bullet' }),
      createServiceBlock('iv-therapy-block-7', 'Skin dullness and premature aging', { listItem: 'bullet' }),
      createServiceBlock('iv-therapy-block-8', 'Chronic migraines and headaches', { listItem: 'bullet' }),
      createServiceBlock('iv-therapy-block-9', 'Recovery from illness or surgery', { listItem: 'bullet' }),
      createServiceBlock('iv-therapy-block-10', 'Hangovers and jet lag', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Hydration IV Drip',
        description: 'Replenishes lost fluids and electrolytes to restore energy and combat dehydration.',
      },
      {
        title: 'Immune Booster IV',
        description: 'A blend of vitamins and antioxidants to strengthen the immune system and protect against illness.',
      },
      {
        title: 'Energy & Performance IV',
        description: 'Packed with essential nutrients to enhance stamina, fight fatigue, and support active lifestyles.',
      },
      {
        title: 'Detox & Cleanse IV',
        description: 'Helps eliminate toxins, improve liver function, and promote overall body detoxification.',
      },
      {
        title: 'Anti-Aging & Skin Glow IV',
        description: 'Rich in antioxidants and vitamins that promote skin rejuvenation, improve complexion, and slow signs of aging.',
      },
      {
        title: 'Recovery & Hangover IV',
        description: 'Relieves headaches, nausea, and fatigue while restoring hydration and essential nutrients after overexertion or alcohol intake.',
      },
      {
        title: 'Weight Management IV',
        description: 'Supports metabolism and fat-burning processes with carefully selected nutrients.',
      },
    ],
    treatments: [
      'Hydration IV Drip',
      'Immune Booster IV',
      'Energy & Performance IV',
      'Detox & Cleanse IV',
      'Anti-Aging & Skin Glow IV',
      'Recovery & Hangover IV',
      'Weight Management IV',
    ],
    faqs: [
      {
        question: 'What is IV therapy?',
        answer: 'IV therapy is a medical treatment that delivers fluids, vitamins, and nutrients directly into the bloodstream for immediate absorption and faster results.',
      },
      {
        question: 'Is IV therapy safe?',
        answer: 'Yes. At 7DMC, IV therapy is administered by licensed medical professionals under strict safety and hygiene standards.',
      },
      {
        question: 'How long does an IV therapy session take?',
        answer: 'Most IV drips take between 30 to 60 minutes, depending on the type of infusion.',
      },
      {
        question: 'How often should I get IV therapy?',
        answer: 'Frequency depends on your health goals. Some patients benefit from weekly sessions, while others come in as needed for recovery or wellness.',
      },
      {
        question: 'Can IV therapy help with skin and beauty?',
        answer: 'Yes. Our Anti-Aging & Skin Glow IV is specially formulated to promote skin radiance, elasticity, and hydration.',
      },
      {
        question: 'Who should avoid IV therapy?',
        answer: 'Patients with certain medical conditions, such as severe kidney disease or heart failure, may not be suitable. Our doctors assess each patient before recommending treatment.',
      },
    ],
  },
  'aesthetic-clinic': {
    description: [
      createServiceBlock('aesthetic-clinic-block-1', 'At 7DMC Aesthetics Clinic, we are revolutionizing the beauty treatments as the premier destination for non-surgical beauty treatments in Dubai. Our aesthetic clinic in Dubai serves as a source to cater to your unique aesthetic needs. By employing state-of-the-art technology, modern innovation, and a highly personalized approach, we provide an unparalleled client experience.'),
      createServiceBlock('aesthetic-clinic-block-2', 'Our team of aesthetic experts, combined with our luxurious environment and personalized approach, ensures an unparalleled client experience. Our state-of-the-art technology allows our doctors to take a holistic approach to your facial care, creating a tailored plan that addresses your unique needs. This has made us the premier destination for non-surgical beauty treatments in Dubai and the UAE.'),
      createServiceBlock('aesthetic-clinic-block-3', 'New to aesthetic treatments? Read how to choose safe and effective aesthetic treatments and the questions to ask before your treatment.'),
      createServiceBlock('aesthetic-clinic-block-4', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('aesthetic-clinic-block-5', 'Fine Lines & Wrinkles', { listItem: 'bullet' }),
      createServiceBlock('aesthetic-clinic-block-6', 'Sagging Skin', { listItem: 'bullet' }),
      createServiceBlock('aesthetic-clinic-block-7', 'Hair Loss', { listItem: 'bullet' }),
      createServiceBlock('aesthetic-clinic-block-8', 'Loss of Facial Volume', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Derma Fillers',
        description: 'Our derma filler treatments help you smoothen the wrinkles, restore facial volume, and enhance the features of your face using hyaluronic acid. With our customized approach, you get treatments that show immediate results that are long-lasting and effective. From lip fillers to nose fillers, under-eye fillers to cheek fillers, and even jawline fillers, we cover it all.',
      },
      {
        title: 'Botox Treatments',
        description: 'The minimally invasive Botox treatments we provide are effective and safe procedures to address your wrinkles and fine lines. Our services include hand Botox, feet Botox, neck Botox, underarm Botox, face Botox, and masseter Botox. Extremely popular, these non-surgical cosmetic procedures in Dubai are the go-to treatments to get a youthful appearance.',
      },
      {
        title: 'Filler Treatments',
        description: 'Filler treatments involve the injection of a gel-based substance under the skin to give it a plump, smooth, and fuller appearance. They also help in enhancing facial features and minimizing scars. We provide cheeks filler, chin filler, lips filler, jawline filler, body filler, and vaginal filler along with filler dissolving services.',
      },
      {
        title: 'Skin Booster Treatments',
        description: 'The skin booster treatments at our aesthetic clinic in Dubai aid in stimulating collagen production and help in providing a visible radiance to your skin. They are also designed to improve the skin’s elasticity, suppleness, and firmness. We offer skin boosters for the face and neck, Karisma, Profhilo, and Sculptra treatments.',
      },
      {
        title: 'HydraFacial',
        description: 'Our HydraFacial treatment is a multi-purpose beauty therapy that cleanses, exfoliates, and hydrates the skin. This medical-grade facial procedure uses a specialized wand to peel off the dead skin helping newly rejuvenated skin to resurface. It reduces redness and provides a glow by removing the debris from the pores and moisturizing the skin.',
      },
      {
        title: 'Laser Hair Removal',
        description: 'Chemical peels are cosmetic procedures that help enhance the appearance of your skin by targeting the top dead skin layer. Using a chemical solution, it helps in accelerating the regeneration of skin underneath. This results in brighter and smoother skin resurfacing that is devoid of wrinkles and fine lines.',
      },
      {
        title: 'Hair Restoration Therapy',
        description: 'Hair restoration therapy is a medical procedure that helps fill in the bald spots or thinning areas on your scalp. Our bespoke technology and professional care meticulously address your hair concern at the grassroots level and give you the best possible result scientifically.',
      },
      {
        title: 'Exfoliation of Dead Skin Cells',
        description: 'Get the dead skin cells exfoliated at the hands of skilled professionals with personalized treatment at our beauty clinic in Dubai. The exfoliation process effectively removes the dead skin cells from the outer layers and improves your appearance. With increased blood circulation, you get youthful and bright skin.',
      },
      {
        title: 'Non-surgical Blepharoplasty',
        description: 'The non-surgical blepharoplasty is a minimally invasive procedure that helps in tightening the skin around your eyes. This non-surgical eye lift can help address the wrinkles and lines around your eyes and can help treat saggy eyes and hooded eyelids. With long-lasting effects, it is one of the most preferred beauty treatments for your eyes to get a renewed and youthful look.',
      },
      {
        title: 'Mesotherapy',
        description: 'With our Mesotherapy, you can tighten your skin and minimize the appearance of wrinkles in your face, neck, and other parts of your body. It also aids in reducing cellulite and fat, and in turn, reshaping your body. This non-invasive medical procedure is an optimal method to rejuvenate your skin and appearance.',
      },
      {
        title: 'IV Drip',
        description: 'With the IV drip skin treatment, our dermatologists help deliver pivotal minerals, vitamins, and other nutrients directly into your bloodstream. It is designed to promote collagen production and improve the complexion of your skin. By detoxifying and hydrating your body, it helps in giving you a healthy glow.',
      },
      {
        title: 'Maxxi PRP',
        description: 'Maxxi PRP is a highly revered aesthetic treatment that is used to treat a wide range of conditions. This state-of-the-art form of treatment helps treat acne scars, sun spots, dark circles, and fine lines and aids in hair regeneration. It essentially uses PRP (Platelet-Rich Plasma) and since it relies on the plasma platelets of the patients, it is deemed a safe process.',
      },
      {
        title: 'Under Eye Correction',
        description: 'The under eye correction procedures at our aesthetic clinic in Dubai help in enhancing the appearance of your under eye area. We employ specialized treatments to fix under eye hollows and bags. From fillers to lasers, we use advanced medical technology to restore your youthful look by giving you a refreshed appearance.',
      },
      {
        title: 'Dark Circles',
        description: 'Dark circles are one of the most prevalent skin issues that people face as they age and deal with stress. We utilize a wide array of medical treatments that involve laser therapy, fillers, and topical creams to rejuvenate and brighten your under eye area to get rid of dark circles.',
      },
      {
        title: 'Hollywood Cheeks',
        description: 'Our esteemed panel of skilled aesthetic doctors can help you achieve the coveted Hollywood cheeks using non-invasive cheek enhancement procedures. By using top-quality fillers, we give volume to your cheeks and provide a lift to your cheekbones so that your cheeks get the noted definition they need for a visible change.',
      },
      {
        title: 'Face Lifting',
        description: 'We use an eclectic range of non-surgical methods at our beauty clinic to give you a face lift using laser therapy, threads, and fillers. Designed to lift and tighten your skin, you end up with a revitalized appearance and a youthful look that is long-lasting from a visibly effective procedure.',
      },
      {
        title: 'Non-Surgical Face and Neck Lift with Threads',
        description: 'For those of you who want to opt for face and neck lifts but are not interested in going under the knife, you can resort to our thread lift treatments. Our doctors employ specialized medical-grade threads in lifting and tightening the skin of your face and neck. As it stimulates the production of collagen, you are left with a healthier, firmer, and more rejuvenated appearance.',
      },
      {
        title: 'Neck Lifting',
        description: 'The neck lifting treatments at our skin clinic in Dubai involve the use of a combination of threads, laser therapy, and fillers to lift and tighten the skin in and around your neck. With the intention to provide a more defined, contoured, and youthful appearance, this procedure produces long-lasting and effective results.',
      },
      {
        title: 'Double Chin Treatments',
        description: 'Our scientifically-advanced double chin treatment at our aesthetics clinic in Dubai helps in carefully removing excess fat from under your chin and tightens the skin in and around the area. We use a combination of fat-dissolving injections, laser therapy, and fillers to address your double chin issues and provide curated results.',
      },
      {
        title: 'Treatment of Stretch Marks',
        description: 'Stretch marks are among the most universally common skin issues that people have to deal with on a regular basis. This is why we offer pragmatic and scientific treatments for it including topical creams, micro-needling, and laser therapy to minimize their appearance significantly and improve the overall texture of your skin.',
      },
      {
        title: 'Skin Rejuvenation',
        description: 'Skin rejuvenation is a customized medical procedure that helps enhance the appearance of your skin by giving it a smoother and more youthful look. From acne scars to wrinkles, from cellulite to aging skin, it meticulously addresses multiple skin issues with the help of laser therapy, micro-needling, and topical creams.',
      },
      {
        title: 'Skin Tightening',
        description: 'At our  clinic in Dubai, we provide a wide range of skin tightening treatments with the help of ultrasound, laser therapy, and radiofrequency. It improves the condition of sagging and loose skin by stimulating collagen and elastin production in the skin. Its long-lasting effects result in a visibly improved skin tone and texture.',
      },
      {
        title: 'Hyperhidrosis',
        description: 'Hyperhidrosis is a medical condition that results in excessive and severe sweating. At our skin clinic in Dubai, we offer safe and effective treatments for hyperhidrosis with the help of laser therapy and Botox injections. It helps you sweat less and feel less discomfort in your daily life.',
      },
      {
        title: 'Non-Surgical Rhinoplasty',
        description: 'Non-surgical rhinoplasty is a non-invasive medical aesthetic treatment that helps in improving the shape of your nose by using top-quality nose fillers. This procedure is extremely popular and safe as it helps you achieve the desired appearance of your nose by altering its shape without having to go under a knife.',
      },
      {
        title: 'Non-Surgical Thread Lifts',
        description: 'If you want to experience the benefits of lifting and an improved skin texture and appearance without relying on surgeries, then you need to opt for our non-surgical thread lifts at our aesthetics clinic in Dubai. We use medical-grade threads to give you the desired lift for a youthful appearance.',
      },
      {
        title: 'Derma Pen Micro-needling',
        description: 'The Derma Pen Micro-needling procedure helps in stimulating the production of collagen and in the process, improves the texture and tone of your skin with the help of a pen-like device. This medically-advanced technology is a minimally invasive process and helps in reducing the appearance of wrinkles and fine lines.',
      },
      {
        title: 'Platelet Rich Plasma (PRP) with Derma Pen',
        description: 'The Platelet Rich Plasma (PRP) treatment that we provide at our beauty clinic with the help of a Derma Pen helps improve the texture of your skin and stimulates the growth of natural hair. It combines the benefits of two methods – micro-needling and PRP – to give you the desired long-lasting result.',
      },
      {
        title: 'Injection Lipolysis',
        description: 'Injection Lipolysis is a non-invasive and non-surgical medical aesthetic procedure that relies on fat-dissolving injection to eliminate the fat deposits from your body. The process involves the injection of a special solution that breaks down the fat cells in targeted areas to get the desired result.',
      },
      {
        title: 'Threads Face Lift',
        description: 'At our aesthetics clinic, we offer a thread face lift that uses special medical-grade threads to tighten and lift skin, which, in turn, results in you achieving a more contoured and youthful appearance. By stimulating the production of collagen, it gives you supple and firm skin with age-defying, long-lasting, and effective results.',
      },
      {
        title: 'Butt Fillers',
        description: 'Our butt filler treatments help in adding volume to your buttocks, giving them a more contoured and youthful appearance. We use top-quality fillers for correcting traumatic effects or deformities on the buttocks. Addressing the gluteal region, we reshape your butts with a customized and effective approach.',
      },
    ],
    treatments: [
      'Derma Fillers',
      'Botox Treatments',
      'Filler Treatments',
      'Skin Booster Treatments',
      'HydraFacial',
      'Laser Hair Removal',
      'Hair Restoration Therapy',
      'Exfoliation of Dead Skin Cells',
      'Non-surgical Blepharoplasty',
      'Mesotherapy',
      'IV Drip',
      'Maxxi PRP',
      'Under Eye Correction',
      'Dark Circles',
      'Hollywood Cheeks',
      'Face Lifting',
      'Non-Surgical Face and Neck Lift with Threads',
      'Neck Lifting',
      'Double Chin Treatments',
      'Treatment of Stretch Marks',
      'Skin Rejuvenation',
      'Skin Tightening',
      'Hyperhidrosis',
      'Non-Surgical Rhinoplasty',
      'Non-Surgical Thread Lifts',
      'Derma Pen Micro-needling',
      'Platelet Rich Plasma (PRP) with Derma Pen',
      'Injection Lipolysis',
      'Threads Face Lift',
      'Butt Fillers',
    ],
    faqs: [
      {
        question: 'What are non-surgical beauty treatments?',
        answer: 'Non-surgical beauty treatments refer to aesthetic treatments that can be performed without going under the knife. These involve a wide range of options such as thread lift, laser therapy, and fillers. They are designed to give you a youthful appearance without undergoing a surgical process.',
      },
      {
        question: 'What is the recovery time for non-surgical treatments?',
        answer: 'The recovery time for non-surgical treatments is extremely subjective. It heavily depends on the type of treatment you are opting for and the severity of your condition. However, almost all the non-surgical treatments we offer at our aesthetic clinic have minimal downtime that allows you to quickly return to your daily activities.',
      },
      {
        question: 'What is HydraFacial treatment?',
        answer: 'HydraFacial treatment is a medical-grade aesthetic procedure that uses a specialized wand to cleanse, exfoliate, and hydrate your skin to give it a firm, supple, and rejuvenated look that is both effective and long-lasting.',
      },
      {
        question: 'How do I know which treatment is right for me?',
        answer: 'Before undergoing any treatment at our beauty & cosmetic clinic, you can have a consultation session with our team of dermatologists. They will pragmatically assess your needs and based on it, will recommend you the best treatment to address your condition in the most optimal manner.',
      },
      {
        question: 'How long does Botox last?',
        answer: 'The effects of Botox usually last for anywhere between two-six months. It is extremely subjective and depends on the individual response of one’s body and the type and dose of Botox you are opting for.',
      },
      {
        question: 'Can I combine different treatments for better results?',
        answer: 'Yes, you can combine different treatments for better results. At our consultation session, our dermatologists will assess your condition and your requirements. Based on it, they will recommend you the best combination of treatments that you can go for.',
      },
      {
        question: 'Are the treatments painful?',
        answer: 'Most of the treatments we offer at our beauty clinic in Dubai have minimal discomfort. We use numbing creams and other allied methods to make sure you are comfortable during the procedure and feel minimal to no pain.',
      },
      {
        question: 'How long does each treatment session take?',
        answer: 'The duration of your treatment session is highly subjective as it depends on your condition and what you want to achieve from the treatment. While some procedures can be done in as little as 30 minutes, others might take multiple sessions.',
      },
      {
        question: 'How do I maintain the results of my treatment?',
        answer: 'After the treatment, our dermatologists will give you detailed post-treatment care instructions that you need to follow to help maintain the results and increase its longevity.',
      },
      {
        question: 'Do you offer treatments for men?',
        answer: 'Yes, our treatments extend to men as well. At our skin clinic in Dubai, our wide variety of non-surgical aesthetic procedures applies to both women and men.',
      },
    ],
  },
  'laser-hair-removal': {
    description: [
      createServiceBlock('laser-hair-removal-block-1', 'At 7 Dimensions Medical Centre, our Laser Hair Removal Clinic in Dubai offers advanced, safe, and long-lasting solutions for unwanted hair. Using the latest FDA-approved laser technology, we provide highly effective treatments suitable for all skin types with minimal discomfort. Our experienced dermatologists and laser technicians ensure that every session is personalized, safe, and results-driven. Whether you are looking for full-body treatment or targeted areas, our clinic offers professional care in a comfortable, hygienic environment.'),
      createServiceBlock('laser-hair-removal-block-2', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('laser-hair-removal-block-3', 'Excessive facial and body hair (hirsutism)', { listItem: 'bullet' }),
      createServiceBlock('laser-hair-removal-block-4', 'Ingrown hairs and folliculitis', { listItem: 'bullet' }),
      createServiceBlock('laser-hair-removal-block-5', 'Skin irritation from shaving or waxing', { listItem: 'bullet' }),
      createServiceBlock('laser-hair-removal-block-6', 'Unwanted hair due to hormonal changes (e.g., PCOS)', { listItem: 'bullet' }),
      createServiceBlock('laser-hair-removal-block-7', 'Hair reduction for cosmetic and hygiene purposes', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Full Body Laser Hair Removal',
        description: 'Comprehensive treatment for long-term reduction of unwanted hair across the entire body.',
      },
      {
        title: 'Facial Hair Removal',
        description: 'Gentle laser treatment for sensitive areas such as upper lip, chin, and sideburns.',
      },
      {
        title: 'Underarm Laser Hair Removal',
        description: 'Effective solution for smoother underarms, reducing irritation caused by shaving or waxing.',
      },
      {
        title: 'Bikini & Brazilian Laser',
        description: 'Safe and precise hair reduction for intimate areas, ensuring comfort and hygiene.',
      },
      {
        title: 'Leg & Arm Laser Hair Removal',
        description: 'Smooth, hair-free skin for larger areas with lasting results.',
      },
      {
        title: 'Men\'s Laser Hair Removal',
        description: 'We cater to men’s hair removal needs, targeting areas such as the back, chest, and shoulders, ensuring a sharp and clean look with our effective laser treatments.',
      },
      {
        title: 'Customized Sessions',
        description: 'Personalized treatment plans tailored to individual hair growth, skin type, and desired results.',
      },
    ],
    treatments: [
      'Full Body Laser Hair Removal',
      'Facial Hair Removal',
      'Underarm Laser Hair Removal',
      'Bikini & Brazilian Laser',
      'Leg & Arm Laser Hair Removal',
      'Men\'s Laser Hair Removal',
      'Customized Sessions',
    ],
    faqs: [
      {
        question: 'Is laser hair removal safe?',
        answer: 'Yes. At 7DMC, we use FDA-approved lasers operated by trained professionals, ensuring maximum safety and effectiveness.',
      },
      {
        question: 'Does laser hair removal hurt?',
        answer: 'Most patients describe the sensation as a mild snap or tingling. Our advanced technology ensures minimal discomfort.',
      },
      {
        question: 'How many sessions will I need?',
        answer: 'Typically, 6–8 sessions are recommended for optimal results, depending on hair growth cycles and skin type.',
      },
      {
        question: 'Is it suitable for all skin types?',
        answer: 'Yes. We offer advanced laser systems designed to safely and effectively treat all skin tones.',
      },
      {
        question: 'Are the results permanent?',
        answer: 'Laser hair removal provides long-term hair reduction. Maintenance sessions may be needed depending on hormonal factors and individual response.',
      },
      {
        question: 'Can men also undergo laser hair removal?',
        answer: 'Absolutely. Many men opt for laser treatments for chest, back, beard line, and other areas.',
      },
    ],
  },
  'skin-care-treatments': {
    description: [
      createServiceBlock('skin-care-treatments-block-1', '7 Dimensions Medical Center stands out as a top skincare clinic in Dubai, utilizing US FDA and European CE approved technology for our skincare treatments.'),
      createServiceBlock('skin-care-treatments-block-2', 'Our commitment to innovation positions us as a leading provider of skin and hair treatments. Our expert dermatologists specialize in addressing acne, scars, pigmentation, hair fall, skin rejuvenation, and anti-aging, ensuring high standards in all procedures.'),
      createServiceBlock('skin-care-treatments-block-3', 'Leveraging facial 3D imaging, we analyze and tailor treatments to deliver optimal results. Our approach is far from one-size-fits-all, with bespoke personalized procedures crafted for your needs by our skin doctors in Dubai.'),
      createServiceBlock('skin-care-treatments-block-4', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('skin-care-treatments-block-5', 'Pigmentation', { listItem: 'bullet' }),
      createServiceBlock('skin-care-treatments-block-6', 'Dull Skin', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'HydraFacial',
        description: 'Our HydraFacial treatment cleanses, exfoliates, and hydrates your skin, providing a clear, radiant complexion. This popular facial is perfect for all skin types and addresses a range of concerns, including large pores, wrinkles, breakouts, and thinning skin.',
      },
      {
        title: 'Orbital Microdermabrasion',
        description: 'Our Orbital Microdermabrasion service uses advanced technology to exfoliate the skin, reducing the appearance of fine lines, wrinkles, and acne scars, leaving your skin smooth and rejuvenated.',
      },
      {
        title: 'Wrinkle Comb',
        description: 'Our Wrinkle Comb treatment targets fine lines and wrinkles, stimulating collagen production to give you a more youthful appearance. This non-invasive procedure is a popular alternative to B0T0X.',
      },
      {
        title: 'Microcurrent',
        description: 'Our Microcurrent treatment uses low-level electrical currents to stimulate facial muscles, improving tone and reducing the appearance of fine lines and wrinkles. This non-surgical lifting treatment is perfect for those seeking a natural anti-aging solution.',
      },
      {
        title: 'Hydratone',
        description: 'Our Hydratone treatment combines active microcurrent rollers with a unique, electrically conductive gel mask to infuse the skin with hydrating ingredients, leaving your skin plump, hydrated, and youthful.',
      },
      {
        title: 'DermaPen',
        description: 'Our DermaPen treatment uses microneedling to stimulate collagen production, improving the appearance of scars, wrinkles, and stretch marks. This minimally invasive procedure is perfect for those seeking smoother, clearer skin.',
      },
      {
        title: 'Facial Toning',
        description: 'Our Facial Toning service uses advanced technology to lift and tone facial muscles, reducing the appearance of fine lines and wrinkles. This non-surgical facelift is perfect for those seeking a natural anti-aging solution.',
      },
      {
        title: 'Skin Hydration Facial',
        description: 'Our Skin Hydration service provides intense moisturization, leaving your skin plump, smooth, and radiant. This treatment is perfect for those with dry or dehydrated skin.',
      },
      {
        title: 'Body Toning & Hand Treatments',
        description: 'Our Body Toning & Hand Treatments use advanced technology to firm and tone the skin, reducing the appearance of cellulite and wrinkles. This treatment is perfect for those seeking a more youthful appearance from head to toe.',
      },
      {
        title: 'Express Facial',
        description: 'Our Express Facial is perfect for those on the go, providing a quick and effective way to cleanse, exfoliate, and hydrate the skin, leaving you looking refreshed and revitalized.',
      },
      {
        title: 'Deep Cleansing Facial',
        description: 'Our Deep Cleansing Facial goes beyond the surface to cleanse and purify the skin, reducing the appearance of acne, blackheads, and other impurities.',
      },
      {
        title: 'Anti Aging Facial',
        description: 'Our Anti Aging Facial uses advanced technology and high-quality products to reduce the appearance of fine lines and wrinkles, leaving you with a more youthful appearance.',
      },
      {
        title: 'Anti Acne Facial',
        description: 'Our Anti Acne Facial is designed to target acne and blemishes, reducing inflammation and preventing future breakouts.',
      },
      {
        title: 'Facial for Sensitive Skin',
        description: 'Our Facial for Sensitive Skin is specifically formulated for those with sensitive skin, using gentle products and techniques to cleanse and hydrate the skin without causing irritation.',
      },
      {
        title: 'Whitening and Brightening Facial',
        description: 'Our Whitening and Brightening Facial uses advanced technology and high-quality products to reduce the appearance of dark spots and uneven skin tone, leaving you with a brighter, more even complexion.',
      },
      {
        title: 'Eye Rescue Treatment',
        description: 'Our Eye Rescue Treatment is designed to reduce eye bags, puffiness, dark circles, and fine lines, leaving you looking refreshed and revitalized.',
      },
      {
        title: 'Back Acne Treatment for Pimples/Blackheads',
        description: 'Our Back Treatment for Pimples/Blackheads is designed to target acne and blackheads on the back, leaving you with clear, smooth skin.',
      },
      {
        title: 'Skin Peeling',
        description: 'Our Skin Peeling service uses advanced technology to exfoliate the skin, reducing the appearance of fine lines, wrinkles, and acne scars, leaving your skin smooth and rejuvenated.',
      },
      {
        title: 'Cellulite Reduction Massage',
        description: 'Our Stretch Marks and Electro Cellulite Massage treatment uses advanced technology to reduce the appearance of stretch marks and cellulite, leaving you with smoother, firmer skin.',
      },
      {
        title: 'Maderotherapy',
        description: 'Maderotherapy utilizes specially crafted wooden instruments for body contouring and cellulite reduction, promoting circulation, breaking down fat cells, and enhancing lymphatic drainage for smoother, firmer skin.',
      },
      {
        title: 'Lymphatic Drainage Massage',
        description: 'Our Lymphatic Drainage Massage stimulates the lymphatic system, enhancing the removal of toxins and excess fluids, and boosting immune function, resulting in reduced swelling and improved overall health.',
      },
    ],
    treatments: [
      'HydraFacial',
      'Orbital Microdermabrasion',
      'Wrinkle Comb',
      'Microcurrent',
      'Hydratone',
      'DermaPen',
      'Facial Toning',
      'Skin Hydration Facial',
      'Body Toning & Hand Treatments',
      'Express Facial',
      'Deep Cleansing Facial',
      'Anti Aging Facial',
      'Anti Acne Facial',
      'Facial for Sensitive Skin',
      'Whitening and Brightening Facial',
      'Eye Rescue Treatment',
      'Back Acne Treatment for Pimples/Blackheads',
      'Skin Peeling',
      'Cellulite Reduction Massage',
      'Maderotherapy',
      'Lymphatic Drainage Massage',
    ],
    faqs: [
      {
        question: 'Are your skincare treatments suitable for all skin types?',
        answer: 'Yes, our skincare treatments are suitable for all skin types. We personalize each treatment to meet the unique needs of our clients, ensuring optimal results for everyone.',
      },
      {
        question: 'How do you personalize skincare treatments for each client?',
        answer: 'Our expert dermatologists analyze each client’s skin using facial 3D imaging and tailor treatments to address their specific concerns and needs, ensuring optimal results.',
      },
      {
        question: 'What is the importance of using FDA and European CE approved technology in skincare treatments?',
        answer: 'Using FDA and European CE approved technology ensures that our treatments meet the highest standards of safety and effectiveness, providing our clients with the best possible results.',
      },
      {
        question: 'What are the benefits of HydraFacial?',
        answer: 'HydraFacial cleanses, exfoliates, and hydrates the skin, providing a clear, radiant complexion. It addresses a range of concerns including acne, wrinkles, and dryness, making it suitable for all skin types.',
      },
      {
        question: 'How does microdermabrasion improve the skin?',
        answer: 'Microdermabrasion exfoliates the skin, reducing the appearance of fine lines, wrinkles, and acne scars. This leaves the skin smooth and rejuvenated.',
      },
      {
        question: 'What is the difference between a facial and a deep cleansing facial?',
        answer: 'A facial is a general skincare treatment that cleanses, exfoliates, and hydrates the skin. A deep cleansing facial goes beyond the surface to purify the skin, reducing the appearance of acne, blackheads, and other impurities.',
      },
      {
        question: 'How do you address pigmentation concerns?',
        answer: 'Our expert dermatologists use a range of treatments to address pigmentation concerns, including specialized facials, peels, and more. We also offer personalized procedures to meet the unique needs of each client.',
      },
      {
        question: 'How do you treat sensitive skin?',
        answer: 'Our Facial for Sensitive Skin is specifically formulated for those with sensitive skin, using gentle products and techniques to cleanse and hydrate the skin without causing irritation.',
      },
      {
        question: 'What are the benefits of a facial?',
        answer: 'A facial cleanses, exfoliates, and hydrates the skin, providing a clear, radiant complexion. It also addresses a range of concerns including acne, wrinkles, and dryness, making it suitable for all skin types.',
      },
      {
        question: 'How do you address dark spots and uneven skin tone?',
        answer: 'Our Whitening and Brightening Facial uses advanced technology and high-quality products to reduce the appearance of dark spots and uneven skin tone, leaving you with a brighter, more even complexion.',
      },
    ],
  },
  'plastic-facial-surgery': {
    description: [
      createServiceBlock('plastic-facial-surgery-block-1', 'Our Plastic Surgery Department at Seven Dimensions in Dubai provides a comprehensive range of facial, breast, and body procedures designed around each patient’s individual anatomy, goals, and expectations. Led by an experienced specialist plastic surgeon, our team provides advanced surgical and aesthetic care tailored to your unique needs.'),
      createServiceBlock('plastic-facial-surgery-block-2', 'Every surgical journey begins with a detailed specialist consultation and personalized treatment plan. Built upon our core values of Safety, Quality, and On-Time Performance, our approach focuses on surgical precision, thorough pre-operative evaluation, and structured post-operative follow-up.'),
      createServiceBlock('plastic-facial-surgery-block-3', 'We offer a full spectrum of specialized services including facial plastic surgery (facelifts, rhinoplasty, blepharoplasty), breast surgery (augmentation, lifts, reductions), body contouring (liposuction, abdominoplasty, fat transfer), male plastic surgery, and intimate procedures.'),
      createServiceBlock('plastic-facial-surgery-block-4', 'Our goal is not to change who you are, but to help create a refined result that respects your natural features and proportions. With us, you receive expert surgical care within a welcoming and supportive environment—whether you are seeking subtle facial rejuvenation or comprehensive body contouring, we are here to guide you.'),
      createServiceBlock('plastic-facial-surgery-block-5', 'Conditions We Treat', { style: 'h2' }),
      createServiceBlock('plastic-facial-surgery-block-6', 'Facial Sagging & Jowls', { listItem: 'bullet' }),
      createServiceBlock('plastic-facial-surgery-block-7', 'Hooded Eyelids & Eye Bags', { listItem: 'bullet' }),
      createServiceBlock('plastic-facial-surgery-block-8', 'Nasal & Profile Asymmetry', { listItem: 'bullet' }),
      createServiceBlock('plastic-facial-surgery-block-9', 'Loss of Breast Volume', { listItem: 'bullet' }),
      createServiceBlock('plastic-facial-surgery-block-10', 'Localized Fat Deposits', { listItem: 'bullet' }),
      createServiceBlock('plastic-facial-surgery-block-11', 'Loose Neck Skin & Bands', { listItem: 'bullet' }),
    ],
    treatmentDetails: [
      {
        title: 'Facelift',
        description: 'Addresses visible signs of facial aging, skin laxity, deeper folds, and loss of jawline definition by repositioning and supporting underlying facial tissues for a natural, refreshed appearance.',
      },
      {
        title: 'Neck Lift',
        description: 'Improves loose skin, tissue laxity, and neck bands to restore definition around the jawline and neck, either as a standalone procedure or combined with a facelift.',
      },
      {
        title: 'Rhinoplasty',
        description: 'Reshapes the nose to enhance proportion, balance, and facial symmetry while carefully evaluating nasal anatomy and functional considerations.',
      },
      {
        title: 'Blepharoplasty (Eyelid Surgery)',
        description: 'Targets excess skin and prominent fat around the upper and lower eyelids to correct hooded lids, reduce under-eye bags, and refresh tired-looking eyes.',
      },
      {
        title: 'Brow / Forehead Lift',
        description: 'Repositions a lowered brow line and reduces heavy signs of aging across the forehead to open up the upper eye area while preserving natural facial features.',
      },
      {
        title: 'Breast Augmentation',
        description: 'Increases or restores breast volume and improves overall shape using tailored implant choices and precise positioning based on individual anatomy.',
      },
      {
        title: 'Mastopexy (Breast Lift)',
        description: 'Reshapes and elevates breasts affected by skin laxity due to pregnancy, breastfeeding, weight fluctuations, or natural aging.',
      },
      {
        title: 'Breast Reduction',
        description: 'Removes excess glandular tissue and skin to reduce breast size, refine proportions, and relieve physical discomfort associated with heavy breasts.',
      },
      {
        title: 'Liposuction',
        description: 'Removes targeted, localized subcutaneous fat from areas such as the abdomen, flanks, thighs, arms, and neck to sculpt and refine body contours.',
      },
      {
        title: 'Abdominoplasty (Tummy Tuck)',
        description: 'Removes excess abdominal skin, tightens the waistline, and repairs separated abdominal muscles following pregnancy or significant weight loss.',
      },
      {
        title: 'Brazilian Butt Lift (BBL)',
        description: 'Uses the patient’s own fat collected via liposuction and carefully transferred to enhance buttock shape, volume, and overall contour.',
      },
      {
        title: 'Gynecomastia Surgery',
        description: 'Treats enlarged male breast tissue using liposuction, tissue excision, or combined surgical techniques to achieve a flatter, more masculine chest profile.',
      },
    ],
    treatments: [
      'Facelift',
      'Neck Lift',
      'Rhinoplasty',
      'Blepharoplasty (Eyelid Surgery)',
      'Brow / Forehead Lift',
      'Breast Augmentation',
      'Mastopexy (Breast Lift)',
      'Breast Reduction',
      'Liposuction',
      'Abdominoplasty (Tummy Tuck)',
      'Brazilian Butt Lift (BBL)',
      'Gynecomastia Surgery',
    ],
    faqs: [
      {
        question: 'How do I know if I am a suitable candidate for plastic surgery?',
        answer: 'Suitability is determined during a detailed specialist consultation where your surgeon assesses your anatomy, medical history, and desired outcomes to recommend the most appropriate surgical or non-surgical approach.',
      },
      {
        question: 'Is plastic surgery safe at Seven Dimensions Medical Center?',
        answer: 'Safety is one of our core values. Every procedure includes thorough pre-operative evaluation, individualized surgical planning, clear informed consent, and structured post-operative follow-up to ensure optimal safety and care.',
      },
      {
        question: 'What areas of the body can plastic surgery address?',
        answer: 'Our department offers comprehensive procedures across facial plastic surgery, breast surgery, body contouring, male plastic surgery (such as gynecomastia), and intimate reconstructive procedures.',
      },
      {
        question: 'What should I expect during my initial consultation?',
        answer: 'During your consultation, your specialist plastic surgeon will evaluate your physical anatomy, discuss your aesthetic goals, review your medical history, and build a personalized treatment plan tailored to your needs.',
      },
      {
        question: 'What is the expected recovery time after surgery?',
        answer: 'Recovery varies according to the specific procedure and individual healing. Initial swelling and bruising are expected, and you will receive structured post-operative instructions and follow-up care to monitor your healing.',
      },
      {
        question: 'Will my plastic surgery results look natural?',
        answer: 'Yes. Our surgical goal is not to change who you are, but to create a refined result that respects your natural features and proportions while avoiding an excessively tight or operated look.',
      },
      {
        question: 'Can multiple plastic surgery procedures be combined?',
        answer: 'Depending on your clinical assessment and goals, certain procedures—such as a facelift with a neck lift or a breast lift with augmentation—may be safely combined within a single personalized surgical plan.',
      },
      {
        question: 'Is liposuction a weight-loss treatment?',
        answer: 'No, liposuction is primarily a body-contouring procedure designed to target localized areas of subcutaneous fat rather than serve as an overall weight-loss treatment.',
      },
      {
        question: 'What options are available for breast implant revision?',
        answer: 'Revision surgery is highly individualized and involves evaluating existing implants and surrounding tissues. Options may include implant exchange, implant removal, capsulectomy, or breast reshaping.',
      },
    ],
  },
};
