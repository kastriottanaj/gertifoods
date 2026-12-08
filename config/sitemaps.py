from django.contrib.sitemaps import Sitemap
from django.utils.functional import cached_property

from config.source_lastmod import last_commit
from products.models import Product

# Languages the frontend is built in. Albanian is the default edition and stays
# unprefixed, so every URL that existed before the Astro migration keeps its
# exact address; English and German live under /en/ and /de/.
#
# Keep in sync with frontend/astro/lib/i18n.js.
SUPPORTED_LANGS = ['sq', 'en', 'de']
DEFAULT_LANG = 'sq'


def locale_path(lang, path):
    """Mirror of localePath() in frontend/astro/lib/i18n.js."""
    if lang == DEFAULT_LANG:
        return path
    return f'/{lang}' if path == '/' else f'/{lang}{path}'


ASTRO = 'frontend/astro'


def page_sources(name, view):
    """
    The files that decide what a static route renders: its view, and the two
    thin page templates that mount that view at the unprefixed and the /<lang>
    address. Shared machinery (BaseLayout, i18n.js) is deliberately left out —
    a change there does touch the HTML of every page, but lastmod is meant to
    report a change to *this page's content*, and a sitemap where all dates
    move together tells a crawler nothing.
    """
    return (
        f'{ASTRO}/views/{view}',
        f'{ASTRO}/pages/{name}.astro',
        f'{ASTRO}/pages/[lang]/{name}.astro',
    )


# Files every landing page built to Kastriot's mockups shares (the /furnizim
# hub and the seven segment pages): a change there touches all of them.
LANDING_SHARED = (
    f'{ASTRO}/components/LandingHeader.astro',
    f'{ASTRO}/styles/landing.css',
)

# The recipes (2026-12-08) are defined in frontend/src/data/recipes/, one file
# per recipe named after its slug; keep this list in sync (config/tests.py
# checks it).
RECIPE_SLUGS = [
    'torte-e-embel-me-tortilla',
    'rolat-me-tortilla',
    'wrap-me-pule-dhe-perime',
    'quesadilla-me-djathe',
    'torte-e-kripur-me-tortilla',
]
RECIPE_DATA = 'frontend/src/data/recipes'

# What the recipe index and every recipe page share: the card, the helpers,
# the photos and the stylesheet.
RECIPE_SHARED = (
    f'{ASTRO}/components/RecipeCard.astro',
    f'{ASTRO}/lib/recipes.js',
    f'{ASTRO}/lib/recipeImages.js',
    f'{ASTRO}/styles/recipes.css',
    'frontend/src/assets/recipes',
)

# Frontend (Astro) routes that aren't backed by a DB model. 'keys' is the
# prefix this page's copy carries in frontend/src/i18n/translations.js, so an
# edit to the text alone still dates the page (see config/source_lastmod.py).
PAGE_ROUTES = {
    '/': {
        'changefreq': 'weekly',
        'priority': 1.0,
        'sources': page_sources('index', 'Home.astro'),
        'keys': 'home',
    },
    '/products': {
        'changefreq': 'weekly',
        'priority': 0.9,
        'sources': page_sources('products', 'Products.astro'),
        'keys': 'products',
    },
    # A hand-built landing page, not a catalogue row: the tortilla line has no
    # Product in the database yet (see products/management/commands/
    # populate_products.py), so ProductSitemap below cannot emit this URL and
    # it is declared here instead. Move it to ProductSitemap if the line is
    # ever seeded, so the two don't both claim it.
    '/products/tortilla': {
        'changefreq': 'monthly',
        'priority': 0.8,
        'sources': page_sources('products/tortilla', 'TortillaDetail.astro'),
        'keys': 'tt',
    },
    '/about': {
        'changefreq': 'monthly',
        'priority': 0.7,
        'sources': page_sources('about', 'About.astro'),
        'keys': 'about',
    },
    '/areas': {
        'changefreq': 'monthly',
        'priority': 0.8,
        'sources': page_sources('areas', 'Areas.astro'),
        'keys': 'areas',
    },
    # Hub for the /furnizim/<slug> landing pages (SupplySitemap below).
    '/furnizim': {
        'changefreq': 'monthly',
        'priority': 0.8,
        'sources': page_sources('furnizim', 'Supply.astro')
        + (f'{ASTRO}/styles/supply-index.css',)
        + LANDING_SHARED,
        'keys': 'supply_index',
    },
    # Tortillas under the buyer's own brand (2026-12-07). Its view has its
    # own stylesheet, which dates the page too.
    '/private-label': {
        'changefreq': 'monthly',
        'priority': 0.8,
        'sources': page_sources('private-label', 'PrivateLabel.astro')
        + (f'{ASTRO}/styles/private-label.css',),
        'keys': 'pl',
    },
    '/imprint': {
        'changefreq': 'yearly',
        'priority': 0.3,
        'sources': page_sources('imprint', 'Imprint.astro'),
        'keys': 'imprint',
    },
    '/blog': {
        'changefreq': 'weekly',
        'priority': 0.8,
        'sources': page_sources('blog', 'Blog.astro'),
        'keys': 'blog',
    },
    # The recipe index (2026-12-08). It prints a card for every recipe and
    # searches their text, so all the recipe files date it.
    '/recetat': {
        'changefreq': 'monthly',
        'priority': 0.7,
        'sources': page_sources('recetat', 'Recipes.astro')
        + RECIPE_SHARED
        + (RECIPE_DATA,),
        'keys': 'recipes',
    },
}

# Areas are defined in the frontend (src/data/areas.js); keep this list in sync.
AREA_SLUGS = ['kosovo', 'albania', 'hungary', 'croatia', 'slovakia', 'germany', 'france', 'uk']

# One template renders all eight area pages, so they share these sources and are
# told apart only by their translation keys (kosovo_*, albania_*, ...).
AREA_SOURCES = (
    f'{ASTRO}/views/AreaDetail.astro',
    f'{ASTRO}/pages/areas/[slug].astro',
    f'{ASTRO}/pages/[lang]/areas/[slug].astro',
    'frontend/src/data/areas.js',
)

# Countries redesigned to Kastriot's mockups render from AreaLanding (see
# VIEWS in pages/areas/[slug].astro); its view and stylesheet date those
# pages only. Their copy is <slug>_* plus the shared area_lp_* keys.
AREA_LANDING_SOURCES = (
    f'{ASTRO}/views/AreaLanding.astro',
    f'{ASTRO}/styles/area-landing.css',
)
AREA_EXTRA_SOURCES = {
    'uk': AREA_LANDING_SOURCES,
    'france': AREA_LANDING_SOURCES,
}
AREA_LANDING_KEYS = 'area_lp'

# Buyer-segment landing pages (/furnizim/<slug>) are defined in
# frontend/src/data/supply.js; keep this list in sync.
SUPPLY_SLUGS = [
    'byrektore',
    'furra-buke',
    'lokale-restorante',
    'markete',
    'tirane',
    'prishtine',
    'lakror',
]

# One template renders every segment page, told apart by its translation keys
# (supply_byrektore_*), the same arrangement as the area pages above.
SUPPLY_SOURCES = (
    f'{ASTRO}/views/SupplyLanding.astro',
    f'{ASTRO}/pages/furnizim/[slug].astro',
    f'{ASTRO}/pages/[lang]/furnizim/[slug].astro',
    'frontend/src/data/supply.js',
)

# Pages redesigned to their own mockup render from their own view and
# stylesheet as well; those files date that page only.
SUPPLY_EXTRA_SOURCES = {
    'byrektore': (
        f'{ASTRO}/views/SupplyByrektore.astro',
        f'{ASTRO}/styles/supply-byrektore.css',
    ) + LANDING_SHARED,
    'furra-buke': (
        f'{ASTRO}/views/SupplyFurraBuke.astro',
        f'{ASTRO}/styles/supply-furra-buke.css',
    ) + LANDING_SHARED,
    'lokale-restorante': (
        f'{ASTRO}/views/SupplyLokaleRestorante.astro',
        f'{ASTRO}/styles/supply-lokale-restorante.css',
    ) + LANDING_SHARED,
    'markete': (
        f'{ASTRO}/views/SupplyMarkete.astro',
        f'{ASTRO}/styles/supply-markete.css',
    ) + LANDING_SHARED,
    'tirane': (
        f'{ASTRO}/views/SupplyTirane.astro',
        f'{ASTRO}/styles/supply-tirane.css',
    ) + LANDING_SHARED,
    'prishtine': (
        f'{ASTRO}/views/SupplyPrishtine.astro',
        f'{ASTRO}/styles/supply-prishtine.css',
    ) + LANDING_SHARED,
    'lakror': (
        f'{ASTRO}/views/SupplyLakror.astro',
        f'{ASTRO}/styles/supply-lakror.css',
    ) + LANDING_SHARED,
}

# Published posts are stored in frontend/src/data/blogPosts.js; keep slugs and
# dates synchronized until blog content moves to a shared CMS/API. `updated` is
# the date a post's body was last reworked, or None if it hasn't been since
# publication — the same `updated ?? published` the page itself reports as
# Article.dateModified (frontend/astro/views/BlogPost.astro), so the sitemap
# and the schema never disagree about when a post last changed.
BLOG_POSTS = {
    'how-half-baked-products-help-businesses': {
        'published': '2026-08-04',
        'updated': '2026-11-25',
    },
    'choosing-reliable-food-supplier': {
        'published': '2026-07-22',
        'updated': '2026-11-25',
    },
    'reduce-food-waste-with-bake-on-demand': {
        'published': '2026-07-08',
        'updated': '2026-11-25',
    },
}


class LocalizedSitemap(Sitemap):
    """
    Emits one <url> per language edition of a page: /about, /en/about, /de/about.

    The reciprocal hreflang set for those editions is declared once, in each
    page's own <head> (frontend/astro/layouts/BaseLayout.astro). It used to be
    repeated here as xhtml:link alternates, which Google accepts equally, but
    the duplicate cost more than it bought: a sitemap containing elements in
    the XHTML namespace switches off Chrome's XML viewer — the browser assumes
    it may be renderable markup and renders it, collapsing the whole file into
    one unreadable line of text. One declaration in the <head> is the signal;
    this file stays inspectable.

    Django's built-in i18n sitemap support is deliberately not used either. It
    derives URLs by activating a language around reverse(), which assumes
    i18n_patterns. These are static frontend paths, and Albanian is served
    unprefixed at the root, so the addresses are built here instead.
    """

    protocol = 'https'

    def paths(self):
        """Language-neutral paths, e.g. ['/about']. Subclasses provide these."""
        raise NotImplementedError

    def items(self):
        return [(path, lang) for path in self.paths() for lang in SUPPORTED_LANGS]

    def location(self, item):
        path, lang = item
        return locale_path(lang, path)


class PageSitemap(LocalizedSitemap):
    def paths(self):
        # Django's sitemap paginator slices this collection, so return a list
        # rather than dict_keys (which is iterable but not subscriptable).
        return list(PAGE_ROUTES)

    def priority(self, item):
        path, _lang = item
        return PAGE_ROUTES[path]['priority']

    def changefreq(self, item):
        path, _lang = item
        return PAGE_ROUTES[path]['changefreq']

    def lastmod(self, item):
        path, _lang = item
        route = PAGE_ROUTES[path]
        return last_commit(route['sources'], route['keys'])


class AreaSitemap(LocalizedSitemap):
    changefreq = 'monthly'
    priority = 0.7

    def paths(self):
        return [f'/areas/{slug}' for slug in AREA_SLUGS]

    def lastmod(self, item):
        path, _lang = item
        slug = path.rsplit('/', 1)[1]
        sources = AREA_SOURCES + AREA_EXTRA_SOURCES.get(slug, ())
        dates = [last_commit(sources, slug)]
        if slug in AREA_EXTRA_SOURCES:
            # These pages also print the shared area_lp_* strings.
            dates.append(last_commit(sources, AREA_LANDING_KEYS))
        dates = [date for date in dates if date is not None]
        return max(dates) if dates else None


class SupplySitemap(LocalizedSitemap):
    changefreq = 'monthly'
    priority = 0.8

    def paths(self):
        return [f'/furnizim/{slug}' for slug in SUPPLY_SLUGS]

    def lastmod(self, item):
        path, _lang = item
        # Keys cannot carry a hyphen, so /furnizim/furra-buke's copy lives
        # under supply_furra_buke_ (see SupplyLanding.astro).
        slug = path.rsplit('/', 1)[1]
        sources = SUPPLY_SOURCES + SUPPLY_EXTRA_SOURCES.get(slug, ())
        return last_commit(sources, f"supply_{slug.replace('-', '_')}")


class BlogSitemap(LocalizedSitemap):
    changefreq = 'monthly'
    priority = 0.7

    def paths(self):
        return [f'/blog/{slug}' for slug in BLOG_POSTS]

    def lastmod(self, item):
        from datetime import date

        path, _lang = item
        post = BLOG_POSTS[path.rsplit('/', 1)[1]]
        return date.fromisoformat(post['updated'] or post['published'])


# One template renders every recipe page. Each page is also dated by its own
# recipe file, so an edit to one recipe dates that recipe alone; the three
# "more recipes" cards at the bottom are left out, as shared machinery is in
# page_sources(). The copy is the recipe_* labels (prep, ingredients, ...).
RECIPE_SOURCES = (
    f'{ASTRO}/views/RecipeDetail.astro',
    f'{ASTRO}/pages/recetat/[slug].astro',
    f'{ASTRO}/pages/[lang]/recetat/[slug].astro',
) + RECIPE_SHARED


class RecipeSitemap(LocalizedSitemap):
    changefreq = 'monthly'
    priority = 0.6

    def paths(self):
        return [f'/recetat/{slug}' for slug in RECIPE_SLUGS]

    def lastmod(self, item):
        path, _lang = item
        slug = path.rsplit('/', 1)[1]
        return last_commit(RECIPE_SOURCES + (f'{RECIPE_DATA}/{slug}.js',), 'recipe')


class ProductSitemap(LocalizedSitemap):
    changefreq = 'weekly'
    priority = 0.8

    @cached_property
    def _products(self):
        # Cached per instance so expanding each product across three languages
        # doesn't re-query per URL, but lazy rather than done in __init__: the
        # sitemap index view instantiates every sitemap class just to read
        # get_latest_lastmod(), and querying from a constructor would make
        # merely building the index hit the database.
        return {
            f'/products/{product.slug}': product
            for product in Product.objects.filter(is_available=True)
        }

    def paths(self):
        return list(self._products)

    def lastmod(self, item):
        path, _lang = item
        return self._products[path].updated_at


# The section name -> sitemap mapping behind /sitemap.xml. It lives here rather
# than in config/urls.py so `manage.py ping_indexnow` can submit exactly the
# URLs the sitemap advertises without importing the URLConf (and without a
# second copy of this list that would quietly drift out of sync).
SITEMAPS = {
    'pages': PageSitemap,
    'areas-we-serve': AreaSitemap,
    'supply': SupplySitemap,
    'products': ProductSitemap,
    'blog': BlogSitemap,
    'recipes': RecipeSitemap,
}
