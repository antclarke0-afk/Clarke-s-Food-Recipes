---
# HOW TO ADD A RECIPE
# 1. Copy this file into the same _recipes folder and give it a short name
#    with dashes, e.g. chicken-tikka-masala.md (the name becomes the web address).
#    Files starting with an underscore, like this one, are not shown on the site.
# 2. Fill in the details below. Lines starting with # are notes and can be deleted.
# 3. Save (commit) it. The site updates about a minute later.

title: Chicken tikka masala

# Must match a name in _data/categories.yml (a new name is added to the list automatically)
category: Dinner

# Upload the photo to images/recipes/ and put its path here, or paste a full web address.
# Leave it out to show a drawing for the category instead.
image: /images/recipes/chicken-tikka-masala.jpg

# Optional: which drawing to show when there's no photo. Defaults to the category's.
# Choices: breakfast, lunch, dinner, pasta, rice-bowl, one-pan, soups, salads, sides, baking,
# desserts, snacks, drinks, sauces
# illustration: rice-bowl

# Optional: background colour behind the drawing. Picked from the drawing if left out.
# Choices: sage, saffron, tomato, celadon, pistachio, rose
# tint: saffron

# One short sentence, shown under the title on the recipe page (optional)
description: A rich, mildly spiced curry that's even better the next day.

# The few ingredients that define the dish. Shown on the card and searchable.
main_ingredients: [Chicken thighs, Yoghurt, Garam masala, Cream]

servings: 4

# Estimated calories per serving
calories: 610

# Optional
prep_time: 20 min
cook_time: 40 min

# Optional extra search words
tags: [curry, freezer friendly]

# OPTIONAL: two or more versions of the same recipe, with a switch on the recipe page.
# Delete this whole "versions" block if the recipe has only one version.
# Each version needs a short id (no spaces). calories, description and
# main_ingredients are optional and replace the ones above for that version.
# In the recipe text below, wrap anything that belongs to one version like this
# (keep the blank lines):
#
#   <div markdown="1" data-version="mild">
#   - 1 tsp curry powder
#   </div>
#
# or, inside a sentence: <span data-version="hot">add the chillies</span>
# Anything not wrapped is shown for every version.
versions:
  - id: mild
    name: Mild
    calories: 600
  - id: hot
    name: Extra hot
    description: With fresh chillies and a lot more garam masala.
    calories: 610
---

## Ingredients

- 600 g chicken thighs, cut into chunks
- 150 g natural yoghurt
- 2 tsp garam masala

## Method

1. Mix the chicken with the yoghurt and spices and leave for at least an hour.
2. Next step.
3. Next step.

> Tips, swaps or notes go in a line starting with ">".
