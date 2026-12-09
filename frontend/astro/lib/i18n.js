// Build-time translation lookup for Astro pages.
//
// Reads the same src/i18n/translations.js the React app uses, so there is one
// source of copy for both stacks during the migration. This resolves at build
// time, which is the whole point: the translated text ends up in the HTML
// instead of being assembled in the browser after the JS bundle loads.
//
// React components rendered as islands keep using useLanguage() from
// src/i18n/LanguageContext.jsx and are unaffected by this.
import translations from '../../src/i18n/translations.js';
import { THANK_YOU_PATHS } from '../../src/lib/conversion.js';

export const DEFAULT_LANG = 'sq';
export const SUPPORTED_LANGS = ['sq', 'en', 'de'];

// Languages that carry a URL prefix. Albanian is the default locale and stays
// unprefixed, so every URL the site serves today keeps its exact address.
export const PREFIXED_LANGS = SUPPORTED_LANGS.filter((l) => l !== DEFAULT_LANG);

/**
 * getStaticPaths() body for every page under pages/[lang]/ — builds the English
 * and German variants. The Albanian variant is the sibling route at the root.
 */
export function localeStaticPaths() {
  return PREFIXED_LANGS.map((lang) => ({ params: { lang } }));
}

// og:locale values, mirroring SEO.jsx.
export const OG_LOCALES = {
  sq: 'sq_AL',
  en: 'en_US',
  de: 'de_DE',
};

// Switcher labels, copied from LanguageContext.jsx so both stacks agree.
export const LANG_LABELS = {
  sq: 'Shqip',
  en: 'English',
  de: 'Deutsch',
};

/**
 * Returns a `t(key)` function for the given language.
 *
 * The fallback chain mirrors LanguageContext.jsx exactly — requested language,
 * then Albanian, then the key itself — so a key missing from a translation
 * renders identically in both stacks.
 */
export function useTranslations(lang = DEFAULT_LANG) {
  return function t(key) {
    return translations[lang]?.[key] ?? translations[DEFAULT_LANG]?.[key] ?? key;
  };
}

/**
 * The one WhatsApp chat link every WhatsApp button on the site uses: the
 * number, plus a greeting already typed into the chat in the page's language,
 * so the team sees at once that the message came from the website. Kastriot
 * asked for the greeting on every button (2026-12-09); until then only the
 * floating button and the thank-you page sent it, and the buttons inside the
 * pages opened an empty chat.
 *
 * It lives here rather than in a module of its own because every view already
 * imports this file: a new module in the views moved the order of the product
 * and /furnizim pages' stylesheets in the build. Keep the https://wa.me/
 * prefix, which is how the contact tracker in BaseLayout counts WhatsApp clicks.
 */
export const WHATSAPP_PHONE = '38349111150';

// Pages whose WhatsApp buttons say what the visitor was looking at
// (whatsapp_greeting_* in translations.js; Kastriot, 2026-12-09). Paths are
// the unprefixed ones; every page not listed sends the general greeting.
// Tortilla-only markets get tortilla greetings: byrek is sold only in Kosovo
// and Albania.
const WHATSAPP_GREETING_KEYS = {
  '/products/pite-me-djathe': 'cheese_byrek',
  '/products/pite-me-mish': 'meat_byrek',
  '/products/pite-me-spinaq': 'spinach_byrek',
  '/products/tortilla': 'tortilla',
  '/recetat': 'tortilla',
  '/private-label': 'private_label',
  '/areas/kosovo': 'area_kosovo',
  '/areas/albania': 'area_albania',
  '/areas/hungary': 'area_hungary',
  '/areas/croatia': 'area_croatia',
  '/areas/slovakia': 'area_slovakia',
  '/areas/germany': 'area_germany',
  '/areas/france': 'area_france',
  '/areas/uk': 'area_uk',
  '/furnizim': 'supply',
  '/furnizim/byrektore': 'supply_byrektore',
  '/furnizim/furra-buke': 'supply_furra_buke',
  '/furnizim/lokale-restorante': 'supply_lokale_restorante',
  '/furnizim/markete': 'supply_markete',
  '/furnizim/tirane': 'supply_tirane',
  '/furnizim/prishtine': 'supply_prishtine',
  '/furnizim/lakror': 'supply_lakror',
};

/** The translation key of the greeting for the page at `pathname`. */
export function whatsappGreetingKey(pathname) {
  const path = normalizePath(pathname);
  // The thank-you slugs differ per language, so match them whole.
  if (Object.values(THANK_YOU_PATHS).includes(path)) return 'whatsapp_greeting_thank_you';
  const page = stripLocale(path);
  // Every recipe is a tortilla recipe.
  const suffix = WHATSAPP_GREETING_KEYS[page] ?? (page.startsWith('/recetat/') ? 'tortilla' : null);
  return suffix ? `whatsapp_greeting_${suffix}` : 'whatsapp_greeting';
}

/**
 * Pass the page's Astro.url.pathname to get that page's greeting; without it,
 * the general one. The floating button and the in-page buttons of a page must
 * pass the same path, so they send the same message.
 */
export function whatsappLink(t, pathname) {
  const key = pathname ? whatsappGreetingKey(pathname) : 'whatsapp_greeting';
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(t(key))}`;
}

/**
 * Turns a build-time pathname into the URL the site actually serves.
 *
 * With build.format: 'file' the pathname carries the on-disk extension
 * (/imprint.html), but nginx serves it at /imprint via `try_files $uri
 * $uri.html`. In `astro dev` the pathname is already extensionless, so this is
 * a no-op there and both modes agree.
 */
export function normalizePath(pathname) {
  return (
    pathname
      .replace(/index\.html$/, '') // /index.html -> /
      .replace(/\.html$/, '') // /imprint.html -> /imprint
      .replace(/(.+)\/$/, '$1') || '/' // drop trailing slash except on the root
  );
}

/**
 * Maps a language-neutral path onto its localised URL.
 *
 * Albanian is the default locale and stays unprefixed, so every URL that exists
 * today keeps its exact address and no current ranking is disturbed. English
 * and German get a prefix:
 *
 *   localePath('sq', '/about') -> '/about'
 *   localePath('de', '/about') -> '/de/about'
 *   localePath('de', '/')      -> '/de'
 */
export function localePath(lang, path = '/') {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (lang === DEFAULT_LANG) return clean;
  return clean === '/' ? `/${lang}` : `/${lang}${clean}`;
}

/**
 * Inverse of localePath: removes any locale prefix, so the language switcher
 * can rebuild the current page's address in another language rather than
 * dumping the visitor back on the home page.
 */
export function stripLocale(pathname) {
  const match = pathname.match(/^\/(en|de)(?=\/|$)/);
  return match ? pathname.slice(match[0].length) || '/' : pathname;
}

// Routes whose slug is translated per language rather than only prefixed.
//
// Every other page on the site shares one slug across the three editions
// (/about, /en/about, /de/about), which is why localePath() alone was enough
// until now. The thank-you page does not: its whole point is a distinct,
// readable URL per language, so /en/thank-you's German sibling is /de/danke —
// a path localePath() could never derive, since the slug itself changes.
//
// Each entry is a complete lang -> full path map. Add future translated routes
// here and every caller below picks them up.
const TRANSLATED_ROUTES = [THANK_YOU_PATHS];

export { THANK_YOU_PATHS };

/**
 * The address of the *current* page in another language.
 *
 * Takes the full pathname (prefix included) rather than a stripped base path,
 * because a translated slug can only be recognised in its complete form.
 *
 *   alternatePath('de', '/en/about')      -> '/de/about'   (prefix swap)
 *   alternatePath('de', '/en/thank-you')  -> '/de/danke'   (translated slug)
 *
 * For every non-translated route this is exactly what
 * `localePath(lang, stripLocale(path))` already produced, so existing pages
 * are unaffected.
 */
export function alternatePath(lang, pathname) {
  for (const route of TRANSLATED_ROUTES) {
    if (Object.values(route).includes(pathname)) return route[lang];
  }
  return localePath(lang, stripLocale(pathname));
}
