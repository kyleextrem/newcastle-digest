export const FEATURED_EVENT_URL = 'https://events.newcastledigest.com/feature';
export const FEATURED_JOB_URL = 'https://jobs.newcastledigest.com/jobs/submit';
export const DIRECTORY_FEATURED_URL = 'https://directory.newcastledigest.com/get-featured';
export const DIRECTORY_ADD_BUSINESS_URL = 'https://directory.newcastledigest.com/add-business';
export const EXPERIENCES_URL = 'https://experiences.newcastledigest.com';
export const ADVERTISING_PIPELINE_LABEL = 'Newcastle Digest Sponsorships';

/** Audience stats shown on /work. Keep these as the single public source. */
export const ADVERTISING_AUDIENCE = {
  newsletterSubscribers: '7,500+',
  instagramFollowers: '8,000+',
  averageOpenRate: '60%',
} as const;

export const ADVERTISING_PACKAGES = [
  'newsletter-feature',
  'sponsored-article',
  'launch-package',
  'category-sponsorship',
  'monthly-partner',
  'guide-sponsorship',
  'guide-partner',
  'seasonal-campaign-partner',
  'annual-guide-partner',
  'getaways',
  'getaways-partnership',
  'experiences-collaboration',
  'experience-sponsorship',
  'community-mailer',
  'ongoing',
  'campaigns',
  'partnership',
  'unsure',
] as const;

export type AdvertisingPackage = (typeof ADVERTISING_PACKAGES)[number];

export const PROMOTION_GOALS = ['opening', 'offer', 'visibility', 'event', 'other'] as const;

export type PromotionGoal = (typeof PROMOTION_GOALS)[number];

export const ADVERTISING_ENQUIRY_SOURCES = ['work', 'contact', 'advertise'] as const;

export type AdvertisingEnquirySource = (typeof ADVERTISING_ENQUIRY_SOURCES)[number];

export type AdvertisingEnquiryAttribution = {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  landingPage: string;
  referrer: string;
};

export type AdvertisingEnquiryInput = {
  name: string;
  email: string;
  businessName: string;
  goal: PromotionGoal;
  packageId: AdvertisingPackage;
  socialPlus: boolean;
  additionalInterests: AdvertisingPackage[];
  guideInterest: string;
  details: string;
  source: AdvertisingEnquirySource;
  attribution: AdvertisingEnquiryAttribution;
};

/** Flip to false when the three founding Getaways partners are confirmed. */
export const GETAWAYS_FOUNDING_OFFER_ACTIVE = true;

/** Grouped options shown in the enquiry form product selector. */
export const ENQUIRY_PRODUCT_GROUPS = [
  {
    id: 'core',
    label: 'Core advertising',
    options: [
      { id: 'newsletter-feature' as const, formLabel: 'Newsletter Feature – $250' },
      { id: 'sponsored-article' as const, formLabel: 'Sponsored Article – $400' },
      { id: 'launch-package' as const, formLabel: 'Launch Package – $600' },
    ],
  },
  {
    id: 'partnerships',
    label: 'Ongoing partnerships',
    options: [
      { id: 'category-sponsorship' as const, formLabel: 'Category Sponsorship – $300/month' },
      { id: 'monthly-partner' as const, formLabel: 'Monthly Partner – $500/month' },
      { id: 'partnership' as const, formLabel: 'Longer-term Partnership' },
    ],
  },
  {
    id: 'guides',
    label: 'Guide sponsorships',
    options: [
      { id: 'guide-partner' as const, formLabel: 'Guide Partner – $500 / 3 months' },
      { id: 'seasonal-campaign-partner' as const, formLabel: 'Seasonal Campaign Partner – $1,000' },
      { id: 'annual-guide-partner' as const, formLabel: 'Annual Guide Partner – $1,500 / 12 months' },
      { id: 'guide-sponsorship' as const, formLabel: 'General Guide Sponsorship enquiry' },
    ],
  },
  {
    id: 'getaways',
    label: 'Getaways',
    options: [
      {
        id: 'getaways' as const,
        formLabel: GETAWAYS_FOUNDING_OFFER_ACTIVE
          ? 'Founding Getaways Package – $350'
          : 'Getaways Package – From $500',
      },
      {
        id: 'getaways-partnership' as const,
        formLabel: 'Custom Tourism or Destination Partnership',
      },
    ],
  },
  {
    id: 'experiences',
    label: 'Experiences',
    options: [
      { id: 'experiences-collaboration' as const, formLabel: 'Experience Collaboration' },
      { id: 'experience-sponsorship' as const, formLabel: 'Experience and Event Sponsorship' },
    ],
  },
  {
    id: 'print',
    label: 'Print',
    options: [
      { id: 'community-mailer' as const, formLabel: 'Community Mailer Expression of Interest' },
    ],
  },
  {
    id: 'other',
    label: 'Other',
    options: [
      { id: 'campaigns' as const, formLabel: 'Custom Campaign' },
      { id: 'unsure' as const, formLabel: 'Not Sure Yet' },
    ],
  },
] as const;

export type EnquiryProductOptionId =
  (typeof ENQUIRY_PRODUCT_GROUPS)[number]['options'][number]['id'];

export function enquiryProductFormLabel(packageId: AdvertisingPackage): string {
  for (const group of ENQUIRY_PRODUCT_GROUPS) {
    for (const option of group.options) {
      if (option.id === packageId) return option.formLabel;
    }
  }
  return packageLabel(packageId);
}

export function isGuideSponsorshipPackage(packageId: AdvertisingPackage): boolean {
  switch (packageId) {
    case 'guide-sponsorship':
    case 'guide-partner':
    case 'seasonal-campaign-partner':
    case 'annual-guide-partner':
      return true;
    case 'newsletter-feature':
    case 'sponsored-article':
    case 'launch-package':
    case 'category-sponsorship':
    case 'monthly-partner':
    case 'getaways':
    case 'getaways-partnership':
    case 'experiences-collaboration':
    case 'experience-sponsorship':
    case 'community-mailer':
    case 'ongoing':
    case 'campaigns':
    case 'partnership':
    case 'unsure':
      return false;
    default: {
      const unreachable: never = packageId;
      return unreachable;
    }
  }
}

export function formatAdditionalInterests(interests: readonly AdvertisingPackage[]): string {
  if (interests.length === 0) return 'None';
  return interests.map((id) => packageLabel(id)).join('; ');
}

export type ProductAvailability =
  | 'available'
  | 'founding-offer'
  | 'register-interest'
  | 'coming-soon'
  | 'hidden';

export const LAUNCH_PACKAGE_POINTS = [
  'One dedicated newsletter feature',
  'Supporter recognition across four to five newsletter editions',
  'One dedicated sponsored article on the Newcastle Digest website',
  'Priority scheduling',
  'Post-campaign performance summary',
] as const;

export const SOCIAL_PLUS = {
  name: 'Social+',
  priceLabel: '+$150',
  combinedLaunchPriceLabel: '$750',
  description:
    'Add a dedicated Instagram feed post or carousel to your campaign for an additional $150.',
  inclusions: [
    'One dedicated Instagram feed post or carousel',
    'Caption written by Newcastle Digest',
    'Business tagged in the published post',
    'Relevant link shared through Instagram Stories where practical',
    'Advertiser-supplied photography or graphics',
  ],
} as const;

export const CORE_ONE_OFF_PACKAGES = [
  {
    id: 'newsletter-feature' as const,
    name: 'Newsletter Feature',
    priceLabel: '$250',
    priceSuffix: '',
    suits: 'Promote an offer, announcement, event, product or local business.',
    summary: 'One dedicated feature in the Wednesday newsletter.',
    points: [
      'Approximately 80–120 words prepared by Newcastle Digest',
      'Relevant imagery and business branding',
      'Direct website or promotional link',
      'Post-campaign performance summary',
    ],
  },
  {
    id: 'sponsored-article' as const,
    name: 'Sponsored Article',
    priceLabel: '$400',
    priceSuffix: '',
    suits: 'Tell your story or explain your offering in greater depth.',
    summary: 'A dedicated sponsored article on the Newcastle Digest website, promoted in one newsletter.',
    points: [
      'Dedicated 400–600-word sponsored article',
      'Promotion in one Wednesday newsletter',
      'Relevant business imagery and direct links',
      'Post-campaign performance summary',
    ],
  },
  {
    id: 'launch-package' as const,
    name: 'Launch Package',
    priceLabel: '$600',
    priceSuffix: '',
    suits: 'New openings, launches, major announcements and multi-week exposure.',
    summary: 'Four weeks of sustained presence across the newsletter and website.',
    points: LAUNCH_PACKAGE_POINTS,
  },
] as const;

export const PARTNERSHIP_PACKAGES = [
  {
    id: 'category-sponsorship' as const,
    name: 'Category Sponsorship',
    priceLabel: '$300',
    priceSuffix: '/month',
    summary:
      'Exclusive sponsorship of an agreed editorial category for a calendar month, not a single individual guide.',
    points: [
      'Business logo and a one-line description on relevant Journal articles',
      'Sponsorship recognition in the corresponding weekly newsletter section',
      'Category exclusivity during the sponsorship period, subject to availability',
    ],
  },
  {
    id: 'monthly-partner' as const,
    name: 'Monthly Partner',
    priceLabel: '$500',
    priceSuffix: '/month',
    summary: 'Consistent newsletter visibility throughout the month.',
    points: [
      'One dedicated newsletter feature in an edition chosen by the advertiser',
      'Supporter recognition in every edition during that month',
      'Priority scheduling',
    ],
  },
] as const;

export const GUIDE_SPONSORSHIP_TIERS = [
  {
    id: 'guide-partner' as const,
    name: 'Guide Partner',
    priceLabel: '$500',
    duration: 'Three months',
    points: [
      'Exclusive sponsorship placement on one agreed editorial guide',
      'Sponsor recognition and linked promotional placement',
      'One dedicated newsletter promotion of the guide during the period',
      'Campaign performance summary',
    ],
  },
  {
    id: 'seasonal-campaign-partner' as const,
    name: 'Seasonal Campaign Partner',
    priceLabel: '$1,000',
    duration: 'Up to three months, aligned with the seasonal campaign',
    points: [
      'Presenting partner recognition on an agreed seasonal guide',
      'Sponsor branding and linked promotional placement',
      'Two newsletter promotions of the guide',
      'Instagram Stories promotion',
      'Campaign performance summary',
    ],
  },
  {
    id: 'annual-guide-partner' as const,
    name: 'Annual Guide Partner',
    priceLabel: '$1,500',
    duration: 'Twelve months',
    points: [
      'Exclusive sponsorship placement on one agreed evergreen guide',
      'Ongoing sponsor branding and linked promotional placement',
      'Four newsletter promotions throughout the year',
      'Two Instagram Stories promotions',
      'Quarterly performance summaries',
    ],
  },
] as const;

export const SPECIALIST_OPPORTUNITIES = [
  {
    id: 'guide-sponsorship',
    productParam: 'guide-sponsorship',
    packageId: 'guide-sponsorship' as AdvertisingPackage,
    name: 'Guide Sponsorships',
    priceLabel: 'From $500',
    availability: 'available' as ProductAvailability,
    description:
      "Partner with Newcastle's go-to guides for markets, live music, school holidays, food and local discovery.",
    ctaLabel: 'Explore guide sponsorships',
    sectionId: 'guide-sponsorships',
  },
  {
    id: 'getaways',
    productParam: 'getaways',
    packageId: 'getaways' as AdvertisingPackage,
    name: 'Getaways',
    priceLabel: GETAWAYS_FOUNDING_OFFER_ACTIVE ? 'Founding partner package – $350' : 'From $500',
    availability: (GETAWAYS_FOUNDING_OFFER_ACTIVE
      ? 'founding-offer'
      : 'available') as ProductAvailability,
    description:
      'Introduce your accommodation, destination or tourism experience to Newcastle locals planning their next escape.',
    ctaLabel: 'Explore Getaways partnerships',
    sectionId: 'getaways-advertising',
  },
  {
    id: 'experiences',
    productParam: 'experiences',
    packageId: 'experiences-collaboration' as AdvertisingPackage,
    name: 'Experiences & Events',
    priceLabel: 'Tailored partnerships',
    availability: 'available' as ProductAvailability,
    description:
      'Collaborate on unique local experiences or bring your brand into real-world community events.',
    ctaLabel: 'Explore collaborations',
    sectionId: 'experiences-advertising',
  },
  {
    id: 'community-mailer',
    productParam: 'community-mailer',
    packageId: 'community-mailer' as AdvertisingPackage,
    name: 'Print Advertising',
    priceLabel: 'In development for 2027',
    availability: 'register-interest' as ProductAvailability,
    description:
      "We're developing new ways for local businesses to reach households through Newcastle Digest's community mailer.",
    ctaLabel: 'Register your interest',
    sectionId: 'print-advertising',
  },
] as const;

export const GETAWAYS_FOUNDING_POINTS = [
  'Dedicated editorial-style accommodation, tourism or destination feature within Getaways',
  'Ongoing article availability on the website, subject to normal editorial and website policies',
  'Promotion in one Wednesday newsletter',
  'Instagram Stories promotion',
  'Direct website or accommodation booking links',
  'Campaign performance summary',
] as const;

export const PRODUCT_QUERY_MAP: Record<string, AdvertisingPackage> = {
  'newsletter-feature': 'newsletter-feature',
  'sponsored-article': 'sponsored-article',
  'launch-package': 'launch-package',
  'category-sponsorship': 'category-sponsorship',
  'monthly-partner': 'monthly-partner',
  'guide-sponsorship': 'guide-sponsorship',
  'guide-partner': 'guide-partner',
  'seasonal-campaign-partner': 'seasonal-campaign-partner',
  'annual-guide-partner': 'annual-guide-partner',
  getaways: 'getaways',
  'getaways-partnership': 'getaways-partnership',
  tourism: 'getaways-partnership',
  experiences: 'experiences-collaboration',
  'experiences-collaboration': 'experiences-collaboration',
  'experience-sponsorship': 'experience-sponsorship',
  'community-mailer': 'community-mailer',
  print: 'community-mailer',
  campaigns: 'campaigns',
  partnership: 'partnership',
  'social-plus': 'unsure',
};

export function resolveProductQuery(value: string | null | undefined): AdvertisingPackage | null {
  if (!value) return null;
  const mapped = PRODUCT_QUERY_MAP[value.trim().toLowerCase()];
  return mapped ?? null;
}

const LIMITS = {
  name: 100,
  email: 254,
  businessName: 120,
  details: 2000,
  guideInterest: 200,
  additionalInterests: 8,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isAdvertisingPackage(value: string): value is AdvertisingPackage {
  return (ADVERTISING_PACKAGES as readonly string[]).includes(value);
}

export function isPromotionGoal(value: string): value is PromotionGoal {
  return (PROMOTION_GOALS as readonly string[]).includes(value);
}

/** Legacy rate-card summaries retained for internal reference and older copy paths. */
export const ADVERTISING_OFFERS = [
  {
    id: 'newsletter-feature',
    name: 'Newsletter Feature',
    priceLabel: '$250 one-off',
    suits: 'For a business with one thing to put in front of readers.',
    summary: [
      'One feature in a Wednesday newsletter.',
      '80–120 words, an image, and your logo.',
      'A button linking to your business.',
    ],
    inclusions: [
      'One sponsored feature in a Wednesday newsletter.',
      'Copy of 80–120 words, written in our voice.',
      'An image you supply, or one we source.',
      'Your logo and a “Brought to you by” line.',
      'A button linking to your business.',
    ],
  },
  {
    id: 'sponsored-article',
    name: 'Sponsored Article',
    priceLabel: '$400 one-off',
    suits: 'For a business that wants a story people can find again.',
    summary: [
      'A Journal article of 400–600 words.',
      'On the site, and mentioned in that week’s newsletter.',
      'One link back to your website.',
    ],
    inclusions: [
      'A dedicated article in the Newcastle Digest Journal.',
      '400–600 words, written by Newcastle Digest.',
      'Published on the site, and promoted in that week’s newsletter.',
      'Written with your business name and location.',
      'One link back to your website.',
    ],
  },
  {
    id: 'ongoing',
    name: 'Ongoing Advertising',
    priceLabel: 'From $300/month',
    suits: 'For a business that wants regular visibility, not a single appearance.',
    summary: [
      'A place in the newsletter beyond one edition.',
      'Category, monthly, quarterly and yearly options, priced separately.',
      'We’ll reply with the option and the price.',
    ],
    inclusions: [
      'Category Sponsorship, $300/month. Logo and a one-line description on Journal articles in one category, plus a sponsor line in the matching newsletter section each week. Categories: Food, Markets, Events, Gigs. One sponsor per category, for a calendar month.',
      'Monthly Partner, $500/month. One feature in an edition you choose, a supporter line in every edition that month, and priority scheduling.',
      'Quarterly Partner, price on enquiry. Three features, one a month, a supporter line in every edition that quarter, priority scheduling, and a report at the end.',
      'Yearly Anchor, price on enquiry. A feature each month, a supporter line all year, one sponsored Journal article, quarterly reports, and no competitor in your category while you hold it.',
    ],
  },
  {
    id: 'campaigns',
    name: 'Campaigns & Partnerships',
    priceLabel: 'Tailored pricing',
    suits: 'For a launch, a few weeks of promotion, or a partnership across more than one channel.',
    summary: [
      'A four-week launch, or a custom plan.',
      'Newsletter and Journal in one engagement.',
      'We’ll reply with a plan and a price.',
    ],
    inclusions: [
      'Launch Package, $600 over four weeks. One sponsored feature in a Wednesday newsletter, supporter mentions across 4–5 newsletter editions, one sponsored Journal article, and priority scheduling. Instagram feed promotion is available separately as Social+.',
      'Custom Engagement, tailored quote. A bigger launch, a series, or a mix of newsletter, Journal, guides, Getaways and experiences. We reply with a plan and a price.',
    ],
  },
] as const;

export function packageLabel(packageId: AdvertisingPackage): string {
  switch (packageId) {
    case 'newsletter-feature':
      return 'Newsletter Feature';
    case 'sponsored-article':
      return 'Sponsored Article';
    case 'launch-package':
      return 'Launch Package';
    case 'category-sponsorship':
      return 'Category Sponsorship';
    case 'monthly-partner':
      return 'Monthly Partner';
    case 'guide-sponsorship':
      return 'Guide Sponsorship';
    case 'guide-partner':
      return 'Guide Partner';
    case 'seasonal-campaign-partner':
      return 'Seasonal Campaign Partner';
    case 'annual-guide-partner':
      return 'Annual Guide Partner';
    case 'getaways':
      return GETAWAYS_FOUNDING_OFFER_ACTIVE ? 'Getaways Founding Partner' : 'Getaways Partnership';
    case 'getaways-partnership':
      return 'Custom Tourism or Destination Partnership';
    case 'experiences-collaboration':
      return 'Experience Collaboration';
    case 'experience-sponsorship':
      return 'Experience or Event Sponsorship';
    case 'community-mailer':
      return 'Community Mailer Interest';
    case 'ongoing':
      return 'Ongoing Advertising';
    case 'campaigns':
      return 'Custom Campaign';
    case 'partnership':
      return 'Longer-term Partnership';
    case 'unsure':
      return 'Not sure yet';
    default: {
      const unreachable: never = packageId;
      return unreachable;
    }
  }
}

export type SocialPlusAvailability = 'addon' | 'included' | 'bespoke';

export function socialPlusAvailability(packageId: AdvertisingPackage): SocialPlusAvailability {
  switch (packageId) {
    case 'newsletter-feature':
    case 'sponsored-article':
    case 'launch-package':
    case 'category-sponsorship':
    case 'monthly-partner':
    case 'ongoing':
    case 'unsure':
      return 'addon';
    case 'guide-sponsorship':
    case 'guide-partner':
    case 'seasonal-campaign-partner':
    case 'annual-guide-partner':
    case 'getaways':
    case 'getaways-partnership':
    case 'experiences-collaboration':
    case 'experience-sponsorship':
    case 'community-mailer':
    case 'partnership':
    case 'campaigns':
      return 'bespoke';
    default: {
      const unreachable: never = packageId;
      return unreachable;
    }
  }
}

export function socialPlusRecord(packageId: AdvertisingPackage, requested: boolean): string {
  const availability = socialPlusAvailability(packageId);
  switch (availability) {
    case 'included':
      return 'Included with the selected package';
    case 'bespoke':
      return 'Not part of Social+. Instagram for this option is priced individually.';
    case 'addon':
      return requested ? 'Requested (+$150)' : 'Not requested';
    default: {
      const unreachable: never = availability;
      return unreachable;
    }
  }
}

export function goalLabel(goal: PromotionGoal): string {
  switch (goal) {
    case 'opening':
      return 'A new opening or launch';
    case 'offer':
      return 'A product, service or offer';
    case 'visibility':
      return 'Ongoing brand awareness';
    case 'event':
      return 'An upcoming event';
    case 'other':
      return 'Something else';
    default: {
      const unreachable: never = goal;
      return unreachable;
    }
  }
}

export function isAdvertisingEnquirySource(value: string): value is AdvertisingEnquirySource {
  return (ADVERTISING_ENQUIRY_SOURCES as readonly string[]).includes(value);
}

export function emptyAdvertisingEnquiryAttribution(): AdvertisingEnquiryAttribution {
  return {
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
    utmContent: '',
    utmTerm: '',
    landingPage: '',
    referrer: '',
  };
}

export function firstNameFrom(name: string): string {
  const first = name.trim().split(/\s+/)[0] ?? '';
  return first;
}

export function validateAdvertisingEnquiry(
  value: unknown,
): { ok: true; enquiry: AdvertisingEnquiryInput } | { ok: false; error: string } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, error: 'Check the form and try again.' };
  }

  const body = value as Record<string, unknown>;
  const name = readString(body.name);
  const email = readString(body.email).toLowerCase();
  const businessName = readString(body.businessName);
  const goal = readString(body.goal);
  const packageId = readString(body.packageId);
  const details = readString(body.details);
  const guideInterest = readString(body.guideInterest);
  const source = readString(body.source);
  const socialPlus = readSocialPlus(body.socialPlus);
  const additionalInterests = readAdditionalInterests(body.additionalInterests);
  const attribution = readAttribution(body.attribution);

  if (!name || !email || !businessName || !goal || !packageId) {
    return { ok: false, error: 'Name, email, business name and what you want to promote are required.' };
  }

  if (
    name.length > LIMITS.name ||
    email.length > LIMITS.email ||
    businessName.length > LIMITS.businessName ||
    details.length > LIMITS.details ||
    guideInterest.length > LIMITS.guideInterest
  ) {
    return { ok: false, error: 'One of the fields is too long.' };
  }

  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: 'Enter a valid email address.' };
  }

  if (!isPromotionGoal(goal)) {
    return { ok: false, error: 'Choose what you would like to promote.' };
  }

  if (!isAdvertisingPackage(packageId)) {
    return { ok: false, error: 'Choose an advertising option.' };
  }

  if (additionalInterests === null) {
    return { ok: false, error: 'Check the additional interests and try again.' };
  }

  if (additionalInterests.includes(packageId)) {
    return { ok: false, error: 'Additional interests should not repeat the selected advertising option.' };
  }

  if (!isAdvertisingEnquirySource(source)) {
    return { ok: false, error: 'Check the form and try again.' };
  }

  if (socialPlus === null) {
    return { ok: false, error: 'Check the form and try again.' };
  }

  if (socialPlus && socialPlusAvailability(packageId) !== 'addon') {
    return {
      ok: false,
      error:
        'Social+ can be added to a Newsletter Feature, a Sponsored Article, the Launch Package, or an ongoing arrangement.',
    };
  }

  return {
    ok: true,
    enquiry: {
      name,
      email,
      businessName,
      goal,
      packageId,
      socialPlus,
      additionalInterests,
      guideInterest: isGuideSponsorshipPackage(packageId) ? guideInterest : '',
      details,
      source,
      attribution,
    },
  };
}

function readString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function readSocialPlus(value: unknown): boolean | null {
  if (value === undefined || value === null || value === false) return false;
  if (value === true) return true;
  return null;
}

function readAdditionalInterests(value: unknown): AdvertisingPackage[] | null {
  if (value === undefined || value === null) return [];
  const raw = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',').map((item) => item.trim()).filter(Boolean)
      : null;
  if (!raw) return null;
  if (raw.length > LIMITS.additionalInterests) return null;

  const interests: AdvertisingPackage[] = [];
  for (const item of raw) {
    if (typeof item !== 'string' || !isAdvertisingPackage(item)) return null;
    if (!interests.includes(item)) interests.push(item);
  }
  return interests;
}

function readAttribution(value: unknown): AdvertisingEnquiryAttribution {
  const empty = emptyAdvertisingEnquiryAttribution();
  if (value === undefined || value === null) return empty;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return empty;
  const body = value as Record<string, unknown>;
  return {
    utmSource: readAttributionField(body.utmSource, 200),
    utmMedium: readAttributionField(body.utmMedium, 200),
    utmCampaign: readAttributionField(body.utmCampaign, 200),
    utmContent: readAttributionField(body.utmContent, 200),
    utmTerm: readAttributionField(body.utmTerm, 200),
    landingPage: readAttributionField(body.landingPage, 500),
    referrer: readAttributionField(body.referrer, 500),
  };
}

function readAttributionField(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
