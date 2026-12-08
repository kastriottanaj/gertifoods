// Gerti Foods' official social profiles, as Kastriot gave them on 2026-12-09.
// Each one was opened and checked to be the company's own page.
//
// One list for both places that name them, so the two never disagree: the
// footer icons (components/Footer.astro) and the Organization's `sameAs` in
// the JSON-LD graph (lib/schema.js), which is how search engines tie these
// profiles to the company.
export const SOCIAL_PROFILES = [
  {
    network: 'facebook',
    name: 'Facebook',
    url: 'https://www.facebook.com/people/Gerti-Foods/61551732030548/',
  },
  {
    network: 'instagram',
    name: 'Instagram',
    url: 'https://www.instagram.com/gertifoods/',
  },
  {
    network: 'linkedin',
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/company/gerti-foods/',
  },
];
