# Fonts

Both fonts are **self-hosted deliberately**. The production CSP sets
`font-src 'self' data:` (deploy/nginx.conf), so a `fonts.gstatic.com` URL is
blocked outright and the text would silently fall back to another font.

## DM Sans (the site font, since 2026-12-06)

The brandbook's typeface is Axiforma, which needs a paid web licence that we
don't have. DM Sans is the brandbook's own web fallback for it. Until
2026-12-06 `src/index.css` named DM Sans without ever loading it, so every
visitor saw their system font (San Francisco, Segoe UI, Roboto...).

- `dm-sans-latin-wght400-900.woff2` (36 KB): Latin-1, punctuation and €. This
  covers all the Albanian, English and German text on the site. It is
  preloaded on every page (BaseLayout.astro).
- `dm-sans-latin-ext-wght400-900.woff2` (18 KB): Latin Extended (š, ž, č, ő...).
  No page uses these characters today. The browser only downloads this file
  when a page does, because of its `unicode-range`.

Both are DM Sans 4.004, Google Fonts' variable build (`DM Sans:opsz,wght`),
upright only. The site has almost no italic text, and the browser slants the
few spots that do.

The weight axis is cut to 400–900 because the site uses 400–850, which halves
the file (61 KB to 36 KB). The optical-size axis (9–40) is kept. The browser
sets it from the font size, which gives big headings their tighter display
cut. That cut already tightens the spacing, so headings carry no negative
`letter-spacing`. The values tuned for the system font made DM Sans letters
touch, and they were removed when DM Sans arrived. Only the 144px 404 numeral
keeps its own.

The `@font-face` rules are in `src/index.css`, next to two "DM Sans Fallback"
faces. Those are Arial scaled to DM Sans's widths, so lines don't re-wrap
when the font arrives. The numbers are measured on the site's own text (all
of dist/, sq/en/de):

- regular: `size-adjust` 103.25%. DM Sans 400 at 16px is 3.25% wider than
  Arial.
- bold: `size-adjust` 98%, a compromise between 102% (700 at 16px) and 94%
  (800 at 44px), weighted toward headings.
- `ascent-override` / `descent-override` = the font's 992 / 310 per 1000 em
  divided by `size-adjust`.

### Regenerating

```
# CSS from fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,100..1000
# (sent with a Chrome user agent) lists one woff2 per subset; download both, then:
python -m fontTools.varLib.instancer dmsans-latin.woff2 wght=400:900 \
  -o dm-sans-latin-wght400-900.ttf
# then re-save as woff2 (fontTools with brotli: TTFont(path).flavor = "woff2")
```

If a file changes, its hashed URL changes with it, and so does the preload in
BaseLayout.astro, because it is an import of the same file. Re-measure the
fallback numbers if the font version changes.

Licensed under the SIL Open Font License 1.1. See `OFL-DMSans.txt`.

## Caveat (subset)

`caveat-600-accent.woff2` is the Google Fonts **Caveat** SemiBold (600) face,
latin subset, subsetted further with `pyftsubset` to the 34 glyphs used by the
handwritten accent on the tortilla landing page (51 KB down to 5 KB).

If the accent copy changes, the subset must be rebuilt or missing characters
render as blanks. The `--text` argument is the concatenation of the three
`tt_hero_accent` strings in `src/i18n/translations.js`:

```
pyftsubset caveat-latin.woff2 \
  --text="<sq string><en string><de string>" \
  --flavor=woff2 --layout-features='' --no-hinting --desubroutinize \
  --output-file=caveat-600-accent.woff2
```

Licensed under the SIL Open Font License 1.1. See `OFL.txt`.
