/**
 * Editable Product Showcase & Promotional Offers
 * ----------------------------------------------
 * Store owners can edit these arrays directly OR update them live via the
 * "Store Owner Editor" modal in the footer (persisted in localStorage).
 *
 * Guidelines honored:
 * - No fabricated medicine prices
 * - No unverified medical claims
 * - No fabricated live inventory/availability figures
 */

export const DEFAULT_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Prescription Care & Organizer Pack',
    category: 'Prescription Care',
    badge: 'Pharmacy Care',
    shortDescription:
      'Dedicated prescription dispensing support paired with weekly home pill organization essentials for structured daily routines.',
    imageKey: 'prescription',
    enquiryPrompt:
      'Hello, I would like to enquire about Prescription Care & Organizer services at VitalCare Pharmacy.',
  },
  {
    id: 'prod-2',
    name: 'Everyday Relief & First-Aid Kit',
    category: 'OTC & First Aid',
    badge: 'Household Essential',
    shortDescription:
      'Curated over-the-counter family readiness kit featuring sterile dressings, soothing topical care, and everyday home care basics.',
    imageKey: 'otc',
    enquiryPrompt:
      'Hello, I would like to enquire about the Everyday Relief & First-Aid Kit.',
  },
  {
    id: 'prod-3',
    name: 'Daily Multivitamin & Wellness Range',
    category: 'Vitamins & Supplements',
    badge: 'Popular Category',
    shortDescription:
      'Balanced daily vitamins, mineral blends, and seasonal nutritional supplements sourced from trusted healthcare manufacturers.',
    imageKey: 'vitamins',
    enquiryPrompt:
      'Hello, I would like to enquire about your Daily Multivitamin & Wellness Range.',
  },
  {
    id: 'prod-4',
    name: 'Gentle Derma & Sensitive Skincare Set',
    category: 'Personal Care',
    badge: 'Dermatology Pick',
    shortDescription:
      'Fragrance-conscious cleansers, barrier-support moisturizers, and daily sun care formulated for delicate and dry skin.',
    imageKey: 'personalCare',
    enquiryPrompt:
      'Hello, I would like to enquire about the Gentle Derma & Sensitive Skincare Set.',
  },
  {
    id: 'prod-5',
    name: 'Pure Comfort Baby Care Essentials',
    category: 'Baby Care',
    badge: 'Family Favorite',
    shortDescription:
      'Soft, mild infant bath washes, soothing moisturizing lotions, and organic cotton care items crafted for delicate baby skin.',
    imageKey: 'babyCare',
    enquiryPrompt:
      'Hello, I would like to enquire about Pure Comfort Baby Care Essentials.',
  },
  {
    id: 'prod-6',
    name: 'Home Vitals Monitoring Kit',
    category: 'Healthcare Equipment',
    badge: 'Home Diagnostics',
    shortDescription:
      'Easy-to-read upper-arm blood pressure monitor, digital thermometer, and fingertip pulse oximeter for routine home tracking.',
    imageKey: 'equipment',
    enquiryPrompt:
      'Hello, I would like to enquire about the Home Vitals Monitoring Kit.',
  },
];

export const DEFAULT_OFFERS = {
  banner: {
    eyebrow: 'Seasonal Wellness Campaign',
    headline: 'Family Health & Preventive Care Season',
    subtext:
      'Explore seasonal savings on selected vitamins, personal care, baby essentials, and home monitoring devices. Message our pharmacy desk for current in-store offers.',
    badgeText: 'Store-Wide Seasonal Offers',
    ctaLabel: 'Ask About Current Offers on WhatsApp',
    enquiryPrompt:
      'Hello, I would like to know about the current seasonal healthcare offers at VitalCare Pharmacy.',
  },
  campaigns: [
    {
      id: 'offer-1',
      tag: 'Seasonal Offer',
      highlight: 'Special Bundle Savings',
      title: 'Immunity & Daily Nutrition Spotlight',
      description:
        'Refresh your daily routine with seasonal promotions across selected multivitamins, Vitamin D3, and family nutrition packs.',
      category: 'Vitamins & Supplements',
      enquiryPrompt:
        'Hello, I would like to enquire about your Immunity & Daily Nutrition promotional offer.',
    },
    {
      id: 'offer-2',
      tag: 'Featured Campaign',
      highlight: 'New Parent Care',
      title: 'Gentle Baby & Mother Care Week',
      description:
        'Discover promotional care bundles on mild infant lotions, baby hygiene essentials, and gentle maternity skincare.',
      category: 'Baby & Personal Care',
      enquiryPrompt:
        'Hello, I would like to enquire about the Gentle Baby & Mother Care Week promotion.',
    },
    {
      id: 'offer-3',
      tag: 'Home Care Drive',
      highlight: 'Senior Care Support',
      title: 'Home Monitoring & Wellness Check Essentials',
      description:
        'Ask our team about current offers on digital blood pressure monitors, thermometers, and convenient local delivery options.',
      category: 'Healthcare Equipment',
      enquiryPrompt:
        'Hello, I would like to enquire about current offers on Home Monitoring & Wellness Check Essentials.',
    },
  ],
};
