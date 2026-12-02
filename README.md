# Clarke's Food Recipes

A number of my chosen food recipes, published at
**https://antclarke0-afk.github.io/Clarke-s-Food-Recipes/**

## Adding a recipe

1. Open the [`_recipes`](_recipes) folder and copy [`_TEMPLATE.md`](_recipes/_TEMPLATE.md)
   into a new file named after the dish, e.g. `chicken-tikka-masala.md`.
2. Fill in the details at the top (title, category, servings, calories…) and write the
   ingredients and method underneath.
3. Upload the photo to [`images/recipes`](images/recipes) and put its path in `image:`.
   Photos around 1500 px wide look sharp and keep the site quick.
4. Commit. GitHub rebuilds the site in about a minute.

All of this works on github.com or in the GitHub mobile app.

## Recipes with more than one version

A recipe can have versions (for example two different marinades), with a switch on the
recipe page to flip between them. List them under `versions:` at the top of the file,
then wrap the parts that differ in `<div markdown="1" data-version="id">…</div>` or
`<span data-version="id">…</span>`. The template explains it, and
[`paprika-chicken-spring-onion-rice.md`](_recipes/paprika-chicken-spring-onion-rice.md)
is a working example.

## Changing categories

Edit [`_data/categories.yml`](_data/categories.yml). The sidebar shows them in that order.

## Where things live

| Path | What it is |
| --- | --- |
| `_recipes/` | One Markdown file per recipe |
| `images/recipes/` | Recipe photos |
| `_data/categories.yml` | Sidebar categories |
| `index.html` | Home page with search and category filter |
| `_layouts/` | Page templates (site frame and recipe page) |
| `assets/css/style.css` | Colours, fonts and layout |
| `assets/js/site.js` | Search, filtering and the collapsible sidebar |
