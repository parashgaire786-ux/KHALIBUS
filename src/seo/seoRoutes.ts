export type PublicSeoPath =
  | '/'
  | '/find-ride'
  | '/offer-ride'
  | '/login'
  | '/about'
  | '/contact';

export interface SeoRouteMeta {
  path: PublicSeoPath;
  navLabelEn: string;
  navLabelNe: string;
  title: string;
  description: string;
  canonicalUrl: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

export const SITE_ORIGIN = 'https://khalibus.pages.dev';
export const OG_IMAGE_URL = `${SITE_ORIGIN}/og-cover.jpg`;

export const SEO_ROUTES: Record<PublicSeoPath, SeoRouteMeta> = {
  '/': {
    path: '/',
    navLabelEn: 'Home',
    navLabelNe: 'गृहपृष्ठ',
    title: "KHĀLI BUS – Nepal's Ride Sharing & Vehicle Booking Platform",
    description:
      'Share empty car, SUV, van, or two-wheeler seats across Nepal highways with KHĀLI BUS. Book affordable intercity rides and return trips across Nepal.',
    canonicalUrl: `${SITE_ORIGIN}/`,
    changefreq: 'daily',
    priority: '1.0',
  },
  '/find-ride': {
    path: '/find-ride',
    navLabelEn: 'Find a Ride',
    navLabelNe: 'यात्रा खोज्नुहोस्',
    title: 'Find a Ride | KHĀLI BUS – Nepal Ride Sharing & Vehicle Booking',
    description:
      'Search verified car, SUV, van, and two-wheeler rides across Nepal highways on KHĀLI BUS. Compare seats, routes, and fares between Kathmandu, Pokhara, Butwal, and Chitwan.',
    canonicalUrl: `${SITE_ORIGIN}/find-ride`,
    changefreq: 'daily',
    priority: '0.9',
  },
  '/offer-ride': {
    path: '/offer-ride',
    navLabelEn: 'Offer a Ride',
    navLabelNe: 'खाली सिट राख्नुहोस्',
    title: 'Offer a Ride & Share Empty Seats | KHĀLI BUS Nepal',
    description:
      'Driving across Nepal with empty seats? Post your car, jeep, van, or two-wheeler trip on KHĀLI BUS to share travel costs with verified passengers along your route.',
    canonicalUrl: `${SITE_ORIGIN}/offer-ride`,
    changefreq: 'daily',
    priority: '0.9',
  },
  '/login': {
    path: '/login',
    navLabelEn: 'Login / Register',
    navLabelNe: 'लगइन / दर्ता',
    title: 'Login & Register | KHĀLI BUS Nepal Ride Sharing',
    description:
      'Sign in or register your verified KHĀLI BUS Nepal passenger or driver account with Google or Facebook and mobile OTP verification.',
    canonicalUrl: `${SITE_ORIGIN}/login`,
    changefreq: 'monthly',
    priority: '0.7',
  },
  '/about': {
    path: '/about',
    navLabelEn: 'About Us',
    navLabelNe: 'हाम्रो बारेमा',
    title: "About Us | KHĀLI BUS – Nepal's Ride Sharing & Vehicle Booking Platform",
    description:
      "Learn about KHĀLI BUS, Nepal's community-first ride sharing and return-trip vehicle matching platform connecting verified drivers and passengers safely.",
    canonicalUrl: `${SITE_ORIGIN}/about`,
    changefreq: 'weekly',
    priority: '0.8',
  },
  '/contact': {
    path: '/contact',
    navLabelEn: 'Contact Us',
    navLabelNe: 'सम्पर्क',
    title: 'Contact Us & Support | KHĀLI BUS Nepal',
    description:
      'Get help with ride booking, driver verification, and trip safety on KHĀLI BUS Nepal. Access online support and safety guidelines.',
    canonicalUrl: `${SITE_ORIGIN}/contact`,
    changefreq: 'weekly',
    priority: '0.8',
  },
};

export function normalizePublicSeoPath(pathname: string): PublicSeoPath {
  const clean = pathname.replace(/\.html$/i, '').replace(/\/+$/, '') || '/';
  if (
    clean === '/find-ride' ||
    clean === '/offer-ride' ||
    clean === '/login' ||
    clean === '/about' ||
    clean === '/contact'
  ) {
    return clean;
  }
  return '/';
}

function upsertMetaTag(
  attrName: 'name' | 'property',
  attrValue: string,
  content: string,
): void {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`,
  );
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(url: string): void {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

export function applySeoMetadataToDocument(pathname: string): SeoRouteMeta {
  const normalized = normalizePublicSeoPath(pathname);
  const meta = SEO_ROUTES[normalized];

  if (typeof document !== 'undefined') {
    document.title = meta.title;
    upsertCanonicalLink(meta.canonicalUrl);
    upsertMetaTag('name', 'description', meta.description);
    upsertMetaTag('property', 'og:title', meta.title);
    upsertMetaTag('property', 'og:description', meta.description);
    upsertMetaTag('property', 'og:url', meta.canonicalUrl);
    upsertMetaTag('name', 'twitter:title', meta.title);
    upsertMetaTag('name', 'twitter:description', meta.description);
    upsertMetaTag('name', 'twitter:url', meta.canonicalUrl);
  }

  return meta;
}
