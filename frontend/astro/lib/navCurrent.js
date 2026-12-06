// Which header link belongs to the page being built, so the header can show
// it in bold. The old Karrota site did this; Kastriot asked for it back on
// 2026-12-06. Used by NavItems.astro and Navbar.astro (site header) and
// LandingHeader.astro (the /furnizim pages).
import { normalizePath, stripLocale } from './i18n.js';

/**
 * The aria-current value for a header link: screen readers announce it, and
 * the stylesheets key the bold weight off the attribute.
 *
 *   'page'    the link points at this very page       (/about on /about)
 *   'true'    this page sits inside the link's section (/blog on a blog post,
 *             /areas on /en/areas/kosovo)
 *   undefined everything else. The home, thank-you and 404 pages mark
 *             nothing: the header has no link of their own (the logo is the
 *             home link).
 *
 * `linkPath` is language-neutral ('/products'); the page's locale prefix is
 * stripped before comparing, so one call works for sq, en and de.
 *
 * Pass `{ exact: true }` for the entries of a dropdown list, where only the
 * page itself counts: the /furnizim hub entry must not light up on every
 * page below it.
 *
 * @param {URL} pageUrl  Astro.url of the page being built
 * @param {string} linkPath
 * @param {{ exact?: boolean }} [options]
 * @returns {'page' | 'true' | undefined}
 */
export function navCurrent(pageUrl, linkPath, { exact = false } = {}) {
  const here = stripLocale(normalizePath(pageUrl.pathname));
  if (here === linkPath) return 'page';
  if (!exact && linkPath !== '/' && here.startsWith(`${linkPath}/`)) return 'true';
  return undefined;
}
