// Shared by the recipe pages (/recetat): a recipe's copy in the reader's
// language, the times its page prints, the same times as ISO 8601 durations
// for its Recipe schema, and the text the index's search box matches.
import { DEFAULT_LANG } from './i18n.js';

/** The recipe's copy in `lang`, falling back to Albanian like t() does. */
export function recipeContent(recipe, lang) {
  return recipe.translations[lang] ?? recipe.translations[DEFAULT_LANG];
}

export function totalMinutes({ prep = 0, cook = 0, chill = 0 }) {
  return prep + cook + chill;
}

/**
 * "25 min", "1 orë", "4 orë 25 min" (en "4 h 25 min", de "4 Std. 25 Min.").
 * A no-break space keeps each number with its unit.
 */
export function formatMinutes(minutes, t) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const parts = [];
  if (hours) parts.push(`${hours}\u00a0${t('recipe_unit_hour')}`);
  if (rest || !hours) parts.push(`${rest}\u00a0${t('recipe_unit_min')}`);
  return parts.join(' ');
}

/** The rows of a recipe's time line: each time that is not 0, then the total. */
export function recipeTimes(recipe, t) {
  const { prep = 0, cook = 0, chill = 0 } = recipe.minutes;
  return [
    ['recipe_prep', prep],
    ['recipe_cook', cook],
    ['recipe_chill', chill],
  ]
    .filter(([, minutes]) => minutes > 0)
    .map(([key, minutes]) => ({ label: t(key), value: formatMinutes(minutes, t) }))
    .concat({ label: t('recipe_total'), value: formatMinutes(totalMinutes(recipe.minutes), t) });
}

/** ISO 8601 duration, as schema.org wants it: 25 -> PT25M, 265 -> PT4H25M. */
export function isoDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `PT${hours ? `${hours}H` : ''}${rest || !hours ? `${rest}M` : ''}`;
}

/**
 * Lower case without accents, so a search typed without ë, ç or ä still
 * matches ("djathe" finds "djathë", "kase" finds "Käse"). The index's
 * script folds the query the same way.
 */
export function foldForSearch(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}
