// The recipes behind /recetat (2026-12-08), in the order the index shows
// them. Kastriot chose the five, all made with Gerti tortillas: a sweet and
// a savoury tortilla cake, pinwheels, a chicken wrap and a quesadilla. Each
// gets its own page, /recetat/<slug> in sq, en and de.
//
// One file per recipe, so the sitemap dates each recipe page by the last
// commit to its own file (config/sitemaps.py, RECIPE_SLUGS). A new recipe
// needs its file imported here, its slug in RECIPE_SLUGS and its photos in
// astro/lib/recipeImages.js; config/tests.py checks the first two agree.
//
// A recipe file holds:
//   slug        the URL segment, Albanian like the site's other slugs.
//   category    'torte', 'wrap' or 'meze' (RECIPE_CATEGORIES below); the
//               index filters by it and shows recipes_category_<key>.
//   minutes     { prep, cook, chill }: the page shows each one that is not
//               0 and their total, and the Recipe schema reports them.
//   translations, per language:
//     title, description          the <h1> and the line under it.
//     seoTitle, seoDescription    the <title> and meta description only
//                                 (60 / 160 characters at most).
//     imageAlt                    describes the photo as it is: the photos
//                                 are licensed stock until Gerti has its
//                                 own, so not every one shows this recipe
//                                 exactly.
//     yield, ingredients, steps   the recipe itself.
//     tip                         the "for your menu" box, with one
//                                 [text](/products/tortilla) link (see
//                                 astro/lib/copyLinks.js).
//     modalProducts               written into the quote form's products
//                                 field by the page's quote button.
import torteEEmbel from './torte-e-embel-me-tortilla.js';
import rolat from './rolat-me-tortilla.js';
import wrapMePule from './wrap-me-pule-dhe-perime.js';
import quesadilla from './quesadilla-me-djathe.js';
import torteEKripur from './torte-e-kripur-me-tortilla.js';

export const RECIPE_CATEGORIES = ['torte', 'wrap', 'meze'];

export const recipes = [torteEEmbel, rolat, wrapMePule, quesadilla, torteEKripur];

export const getRecipe = (slug) => recipes.find((recipe) => recipe.slug === slug);
