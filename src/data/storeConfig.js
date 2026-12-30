/**
 * Central Store Configuration & Map URL Helpers
 * ---------------------------------------------
 * Store owners can edit defaults here OR manage everything live via the
 * protected Admin Portal (#/admin) synced with Supabase.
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
    embedQuery: 'Austin, TX 78701',
    mapLatitude: '',
    mapLongitude: '',
    mapZoom: 14,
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

export function parseGoogleMapsInput(raw) {
  const value = String(raw || '').trim();
  if (!value) return null;

  let target = value;
  const srcMatch = value.match(/src=["']([^"']+)["']/i);
  if (srcMatch?.[1]) {
    target = srcMatch[1];
  }

  const atMatch = target.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?:,(\d+(?:\.\d+)?)z)?/);
  if (atMatch) {
    return {
      lat: atMatch[1],
      lng: atMatch[2],
      zoom: atMatch[3] ? Math.min(19, Math.max(8, Math.round(Number(atMatch[3])))) : undefined,
      linkUrl: target.startsWith('http')
        ? target
        : `https://maps.google.com/?q=${atMatch[1]},${atMatch[2]}`,
    };
  }

  const pbMatch = target.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (pbMatch) {
    return {
      lat: pbMatch[1],
      lng: pbMatch[2],
      linkUrl: target.startsWith('http')
        ? target
        : `https://maps.google.com/?q=${pbMatch[1]},${pbMatch[2]}`,
    };
  }

  const coordMatch = target.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
  if (coordMatch) {
    return {
      lat: coordMatch[1],
      lng: coordMatch[2],
      linkUrl: `https://maps.google.com/?q=${coordMatch[1]},${coordMatch[2]}`,
    };
  }

  try {
    if (target.startsWith('http')) {
      const url = new URL(target);
      const q = url.searchParams.get('q') || url.searchParams.get('query');
      if (q) {
        const qCoords = q.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
        if (qCoords) {
          return {
            lat: qCoords[1],
            lng: qCoords[2],
            linkUrl: `https://maps.google.com/?q=${qCoords[1]},${qCoords[2]}`,
          };
        }
        return {
          query: q,
          linkUrl: `https://maps.google.com/?q=${encodeURIComponent(q)}`,
        };
      }
      const placeMatch = url.pathname.match(/\/maps\/place\/([^/]+)/i);
      if (placeMatch?.[1]) {
        const decoded = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
        return {
          query: decoded,
          linkUrl: target,
        };
      }
    }
  } catch {
    // Treat plain text as search query
  }

  return {
    query: target,
    linkUrl: `https://maps.google.com/?q=${encodeURIComponent(target)}`,
  };
}

export function buildMapUrls(contact) {
  const latStr = String(contact?.mapLatitude ?? '').trim();
  const lngStr = String(contact?.mapLongitude ?? '').trim();
  const hasValidCoords =
    latStr !== '' &&
    lngStr !== '' &&
    Number.isFinite(Number(latStr)) &&
    Number.isFinite(Number(lngStr));

  const zoomNum = Number(contact?.mapZoom);
  const zoom = Number.isFinite(zoomNum) ? Math.min(19, Math.max(8, Math.round(zoomNum))) : 14;

  const queryTerm = hasValidCoords
    ? `${latStr},${lngStr}`
    : String(contact?.embedQuery || contact?.addressLine2 || 'Austin, TX 78701').trim();

  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    queryTerm,
  )}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;

  const linkUrl =
    String(contact?.directionsUrl || '').trim() ||
    `https://maps.google.com/?q=${encodeURIComponent(queryTerm)}`;

  return { embedUrl, linkUrl, queryTerm, hasValidCoords, zoom };
}
