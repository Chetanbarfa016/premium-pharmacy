/**
 * Central Store Configuration
 * ---------------------------
 * Store owners can update their business details, WhatsApp business number,
 * location, opening hours, and social links here in one place.
 */

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hello, I would like to enquire about your medical store products and services.';

export const STORE_CONFIG = {
  brandName: 'VitalCare',
  brandSuffix: 'Pharmacy',
  fullName: 'VitalCare Pharmacy',
  tagline: 'Your Health, Our Priority.',
  subtitle: 'Your Trusted Partner for Quality Medicines & Healthcare Products.',
  shortBio:
    'A modern neighborhood pharmacy and wellness destination committed to genuine healthcare essentials, attentive pharmacist guidance, and dependable community care.',

  // Update with the store owner's actual WhatsApp business number (country code + digits, no '+' or spaces)
  whatsappBusinessNumber: '15550194820',
  displayPhone: '+1 (555) 019-4820',
  email: 'care@vitalcarepharmacy.example',

  address: {
    line1: '420 Wellness Boulevard, Suite 102',
    line2: 'Oakridge Medical District, Austin, TX 78701',
    full: '420 Wellness Boulevard, Suite 102, Oakridge Medical District, Austin, TX 78701',
    directionsUrl: 'https://maps.google.com/?q=420+Wellness+Boulevard+Austin+TX+78701',
    embedQuery: 'Austin+TX+78701',
  },

  hours: [
    { day: 'Monday – Friday', time: '8:00 AM – 9:30 PM' },
    { day: 'Saturday', time: '9:00 AM – 8:30 PM' },
    { day: 'Sunday & Holidays', time: '9:30 AM – 6:00 PM' },
  ],

  social: [
    { name: 'Instagram', href: 'https://instagram.com', handle: '@vitalcarepharmacy' },
    { name: 'Facebook', href: 'https://facebook.com', handle: 'VitalCare Pharmacy' },
    { name: 'LinkedIn', href: 'https://linkedin.com', handle: 'vitalcare-pharmacy' },
  ],

  copyrightYear: new Date().getFullYear(),
};

/**
 * Builds a properly encoded WhatsApp click-to-chat URL.
 * @param {string} [customMessage] Optional custom enquiry text
 * @param {string} [overrideNumber] Optional override WhatsApp business number
 */
export function buildWhatsAppUrl(
  customMessage = DEFAULT_WHATSAPP_MESSAGE,
  overrideNumber = STORE_CONFIG.whatsappBusinessNumber,
) {
  const cleanNumber = String(overrideNumber || '').replace(/\D/g, '');
  const encodedText = encodeURIComponent(customMessage || DEFAULT_WHATSAPP_MESSAGE);
  return `https://wa.me/${cleanNumber}?text=${encodedText}`;
}
