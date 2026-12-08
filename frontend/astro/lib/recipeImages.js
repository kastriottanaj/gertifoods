// The photos of the recipe pages (/recetat), 2026-12-08: the index banner,
// and for each recipe a wide banner (1672x941) and a card (840x560), both
// cropped from the same photo.
//
// Licensed stock photos from Pexels (Pexels licence: free for commercial
// use, no attribution required) until Gerti has its own; Kastriot chose
// stock for now. Not every photo shows its recipe exactly (the imageAlt in
// each recipe file describes what it does show):
//
//   index banner   "Top view of Mexican food", mirrored,
//                  https://www.pexels.com/photo/6400016/
//   sweet cake     "Sliced cake", a crêpe cake, not tortillas,
//                  https://www.pexels.com/photo/998238/
//   pinwheels      "Wraps on wooden board",
//                  https://www.pexels.com/photo/5112578/
//   wrap           "Healthy chicken wrap with fresh vegetables",
//                  https://www.pexels.com/photo/29535635/
//   quesadilla     "Quesadilla on a white plate", mirrored,
//                  https://www.pexels.com/photo/13243944/
//   savoury cake   "Baked food on a glass tray", a rectangular dish where
//                  the recipe uses a round one,
//                  https://www.pexels.com/photo/6163259/
import recipesHero from '../../src/assets/recipes/recipes-hero.webp';
import sweetCake from '../../src/assets/recipes/recipe-torte-e-embel-me-tortilla.webp';
import sweetCakeCard from '../../src/assets/recipes/recipe-torte-e-embel-me-tortilla-card.webp';
import pinwheels from '../../src/assets/recipes/recipe-rolat-me-tortilla.webp';
import pinwheelsCard from '../../src/assets/recipes/recipe-rolat-me-tortilla-card.webp';
import wrap from '../../src/assets/recipes/recipe-wrap-me-pule-dhe-perime.webp';
import wrapCard from '../../src/assets/recipes/recipe-wrap-me-pule-dhe-perime-card.webp';
import quesadilla from '../../src/assets/recipes/recipe-quesadilla-me-djathe.webp';
import quesadillaCard from '../../src/assets/recipes/recipe-quesadilla-me-djathe-card.webp';
import savouryCake from '../../src/assets/recipes/recipe-torte-e-kripur-me-tortilla.webp';
import savouryCakeCard from '../../src/assets/recipes/recipe-torte-e-kripur-me-tortilla-card.webp';

export { recipesHero };

export const recipeImages = {
  'torte-e-embel-me-tortilla': { banner: sweetCake, card: sweetCakeCard },
  'rolat-me-tortilla': { banner: pinwheels, card: pinwheelsCard },
  'wrap-me-pule-dhe-perime': { banner: wrap, card: wrapCard },
  'quesadilla-me-djathe': { banner: quesadilla, card: quesadillaCard },
  'torte-e-kripur-me-tortilla': { banner: savouryCake, card: savouryCakeCard },
};
