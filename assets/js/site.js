(function () {
  var root = document.documentElement;
  var header = document.querySelector('.site-header');
  var search = document.getElementById('search');

  // Keep the sticky sidebar tucked under the header, whatever its height.
  function syncHeaderHeight() {
    if (header) root.style.setProperty('--header-h', header.offsetHeight + 'px');
  }
  syncHeaderHeight();
  window.addEventListener('resize', syncHeaderHeight);

  // "/" jumps to the search box from anywhere on the site.
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    var typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if (e.key === '/' && !typing && search) {
      e.preventDefault();
      search.focus();
    }
  });

  // ---------- Recipe version switch (recipe pages) ----------
  var recipe = document.querySelector('.recipe[data-current]');
  if (recipe) {
    var versionButtons = Array.prototype.slice.call(recipe.querySelectorAll('[data-version-button]'));
    var ids = versionButtons.map(function (b) { return b.dataset.versionButton; });

    var showVersion = function (id, remember) {
      if (ids.indexOf(id) === -1) return;
      recipe.dataset.current = id;
      versionButtons.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.versionButton === id));
      });
      if (remember) {
        var p = new URLSearchParams(window.location.search);
        if (id === ids[0]) p.delete('version'); else p.set('version', id);
        var qs = p.toString();
        history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
      }
    };

    versionButtons.forEach(function (b) {
      b.addEventListener('click', function () { showVersion(b.dataset.versionButton, true); });
    });
    var wanted = new URLSearchParams(window.location.search).get('version');
    if (wanted) showVersion(wanted, false);
  }

  // ---------- Kitchen helpers (recipe pages) ----------
  // Tick off ingredients as you gather them.
  Array.prototype.slice.call(document.querySelectorAll('.recipe-ingredients ul li, .recipe-body ul li')).forEach(function (li) {
    var label = document.createElement('label');
    label.className = 'tick';
    var box = document.createElement('input');
    box.type = 'checkbox';
    var text = document.createElement('span');
    while (li.firstChild) text.appendChild(li.firstChild);
    label.appendChild(box);
    label.appendChild(text);
    li.appendChild(label);
    li.classList.add('has-tick');
  });

  // Servings slider: scale the amounts in the ingredient lists.
  var servingsRange = document.getElementById('servings-range');
  if (servingsRange) {
    var baseServes = Number(servingsRange.dataset.base);
    var baseLabel = servingsRange.dataset.label;
    var servesLabels = Array.prototype.slice.call(document.querySelectorAll('[data-serves-label]'));
    var servingsNote = document.getElementById('servings-note');
    var servingsReset = document.getElementById('servings-reset');

    var FRACTIONS = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };
    var NUM = '(?:\\d+(?:[.,]\\d+)?(?:\\s?[½¼¾⅓⅔])?|[½¼¾⅓⅔])';
    var QTY = new RegExp('(' + NUM + ')(?:\\s?[–-]\\s?(' + NUM + '))?', 'g');

    var parseQty = function (str) {
      var m = str.replace(',', '.').match(/^(\d+(?:\.\d+)?)?\s?([½¼¾⅓⅔])?$/);
      if (!m) return NaN;
      return (m[1] ? parseFloat(m[1]) : 0) + (m[2] ? FRACTIONS[m[2]] : 0);
    };

    var formatQty = function (v, unit) {
      if (unit && /^(g|ml)$/i.test(unit)) {
        var step = v < 20 ? 1 : v < 100 ? 5 : 10;
        return String(Math.max(step, Math.round(v / step) * step));
      }
      if (unit && /^(kg|l)$/i.test(unit)) return String(Math.round(v * 10) / 10);
      // Spoons can go down to quarters; things you count (cloves, onions, tins) to halves.
      var s = unit === 'spoon' ? (v < 3 ? 0.25 : v < 10 ? 0.5 : 1) : (v < 10 ? 0.5 : 1);
      var r = Math.round(v / s) * s || s;
      var whole = Math.floor(r);
      var frac = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[r - whole] || '';
      return (whole ? String(whole) : '') + frac;
    };

    var scaleText = function (text, factor) {
      return text.replace(QTY, function (match, a, b, offset) {
        var before = text.slice(0, offset);
        var after = text.slice(offset + match.length);
        // Leave sizes, percentages and temperatures alone: "1 cm", "15–20% fat", "210°C".
        if (/^\s?(%|°|cm\b|mm\b|inch|-inch)/i.test(after)) return match;
        // "2 × 400 g tins": only the number of tins changes.
        if (/[×x]\s?$/.test(before)) return match;
        // Amounts in brackets that say "each" or "per" stay as they are: "(about 200 g each)".
        var open = before.lastIndexOf('(');
        if (open > before.lastIndexOf(')')) {
          var close = text.indexOf(')', offset);
          var inside = text.slice(open, close === -1 ? text.length : close);
          if (/\b(each|per)\b/i.test(inside)) return match;
        }
        var unit = (after.match(/^\s?(kg|g|ml|l)\b/i) || [])[1] ||
          (/^\s?(tsp|tbsp|teaspoons?|tablespoons?|cups?|packs?|bags?)\b/i.test(after) ? 'spoon' : '');
        var x = formatQty(parseQty(a) * factor, unit);
        if (!b) return x;
        var y = formatQty(parseQty(b) * factor, unit);
        return x === y ? x : x + '–' + y;
      });
    };

    // Every bit of text inside the ingredient lists, with its original wording.
    var textNodes = [];
    Array.prototype.slice.call(document.querySelectorAll('.recipe-ingredients li')).forEach(function (li) {
      var walker = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        if (/\d|[½¼¾⅓⅔]/.test(walker.currentNode.nodeValue)) {
          textNodes.push({ node: walker.currentNode, original: walker.currentNode.nodeValue });
        }
      }
    });

    var setServings = function (n) {
      var factor = n / baseServes;
      var scaled = n !== baseServes;
      textNodes.forEach(function (t) {
        t.node.nodeValue = scaled ? scaleText(t.original, factor) : t.original;
        var label = t.node.parentNode;
        if (label) label.classList.toggle('is-scaled', scaled && t.node.nodeValue !== t.original);
      });
      servesLabels.forEach(function (el) { el.textContent = scaled ? String(n) : baseLabel; });
      if (servingsNote) servingsNote.hidden = !scaled;
      if (servingsReset) servingsReset.hidden = !scaled;
    };

    servingsRange.addEventListener('input', function () { setServings(Number(servingsRange.value)); });
    if (servingsReset) {
      servingsReset.addEventListener('click', function () {
        servingsRange.value = baseServes;
        setServings(baseServes);
      });
    }
  }

  // Tap a method step to mark it done.
  Array.prototype.slice.call(document.querySelectorAll('.recipe .prose ol > li')).forEach(function (li) {
    li.tabIndex = 0;
    li.setAttribute('role', 'button');
    li.setAttribute('aria-pressed', 'false');
    var toggleDone = function () {
      var done = li.classList.toggle('is-done');
      li.setAttribute('aria-pressed', String(done));
    };
    li.addEventListener('click', function (e) {
      if (window.getSelection && String(window.getSelection())) return; // let people select text
      if (e.target.closest('a')) return;
      toggleDone();
    });
    li.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleDone(); }
    });
  });

  // Keep the screen from dimming while cooking.
  var wakeButton = document.getElementById('wake-toggle');
  if (wakeButton && 'wakeLock' in navigator) {
    var lock = null;
    var wanted = false;
    var setWake = function (on) {
      wakeButton.setAttribute('aria-pressed', String(on));
      wakeButton.querySelector('span').textContent = on ? 'Screen stays on' : 'Keep screen on';
    };
    var requestLock = function () {
      return navigator.wakeLock.request('screen').then(function (l) {
        lock = l;
        setWake(true);
        lock.addEventListener('release', function () { if (!wanted) setWake(false); });
      }).catch(function () { wanted = false; setWake(false); });
    };
    wakeButton.hidden = false;
    wakeButton.addEventListener('click', function () {
      wanted = !wanted;
      if (wanted) requestLock();
      else if (lock) { lock.release(); lock = null; setWake(false); }
    });
    document.addEventListener('visibilitychange', function () {
      if (wanted && document.visibilityState === 'visible') requestLock();
    });
  }

  var printButton = document.getElementById('print-recipe');
  if (printButton) printButton.addEventListener('click', function () { window.print(); });

  // ---------- Collapsible category sidebar ----------
  var toggle = document.getElementById('sidebar-toggle');
  var KEY = 'cfr-sidebar-collapsed';
  var small = window.matchMedia('(max-width: 760px)');

  function savedCollapsed() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }

  function setCollapsed(collapsed, remember) {
    root.classList.toggle('sb-collapsed', collapsed);
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggle.setAttribute('aria-label', collapsed ? 'Show categories' : 'Hide categories');
    }
    if (remember && !small.matches) {
      try { localStorage.setItem(KEY, collapsed ? '1' : '0'); } catch (e) {}
    }
  }

  if (toggle) {
    setCollapsed(small.matches || savedCollapsed(), false);
    toggle.addEventListener('click', function () {
      setCollapsed(!root.classList.contains('sb-collapsed'), true);
    });
    var onSizeChange = function (e) { setCollapsed(e.matches || savedCollapsed(), false); };
    if (small.addEventListener) small.addEventListener('change', onSizeChange);
    else small.addListener(onSizeChange);
  }

  // ---------- Search and category filter (home page only) ----------
  var grid = document.getElementById('card-grid');
  var catButtons = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  if (!grid && !catButtons.length) return;

  var cards = grid ? Array.prototype.slice.call(grid.querySelectorAll('.card')) : [];
  var intro = document.getElementById('intro');
  var title = document.getElementById('results-title');
  var count = document.getElementById('results-count');
  var noResults = document.getElementById('no-results');
  var noResultsText = document.getElementById('no-results-text');
  var clearBtn = document.getElementById('clear-filters');
  var form = search && search.form;

  var params = new URLSearchParams(window.location.search);
  var sortSelect = document.getElementById('sort');
  var state = {
    category: params.get('category') || 'all',
    query: params.get('q') || '',
    sort: params.get('sort') || 'name'
  };
  if (sortSelect) {
    if (!Array.prototype.some.call(sortSelect.options, function (o) { return o.value === state.sort; })) state.sort = 'name';
    sortSelect.value = state.sort;
  } else {
    state.sort = 'name';
  }

  // Cards arrive in name order; remember it so "Name" can put them back.
  cards.forEach(function (card, i) {
    card.dataset.order = i;
    var nums = (card.dataset.kcal || '').match(/\d+/g);
    card.dataset.kcalValue = nums
      ? nums.reduce(function (a, b) { return a + Number(b); }, 0) / nums.length
      : '';
  });

  function sortCards() {
    var sorted = cards.slice().sort(function (a, b) {
      if (state.sort === 'name') return a.dataset.order - b.dataset.order;
      var ka = a.dataset.kcalValue, kb = b.dataset.kcalValue;
      if (ka === '' && kb === '') return a.dataset.order - b.dataset.order;
      if (ka === '') return 1;  // recipes without calories go last
      if (kb === '') return -1;
      var diff = state.sort === 'kcal-asc' ? ka - kb : kb - ka;
      return diff || a.dataset.order - b.dataset.order;
    });
    sorted.forEach(function (card) { grid.appendChild(card); });
  }
  if (!catButtons.some(function (b) { return b.dataset.filter === state.category; })) {
    state.category = 'all';
  }
  if (search) search.value = state.query;

  function categoryName(slug) {
    var b = catButtons.filter(function (x) { return x.dataset.filter === slug; })[0];
    return b ? b.dataset.name : 'All recipes';
  }

  function updateUrl() {
    var p = new URLSearchParams();
    if (state.query.trim()) p.set('q', state.query.trim());
    if (state.category !== 'all') p.set('category', state.category);
    if (state.sort !== 'name') p.set('sort', state.sort);
    var qs = p.toString();
    history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
  }

  function apply() {
    var terms = state.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    var shown = 0;
    if (grid) sortCards();

    cards.forEach(function (card) {
      var inCategory = state.category === 'all' || card.dataset.category === state.category;
      var haystack = card.dataset.search || '';
      var matches = terms.every(function (t) { return haystack.indexOf(t) !== -1; });
      var visible = inCategory && matches;
      card.hidden = !visible;
      if (visible) shown++;
    });

    catButtons.forEach(function (b) {
      var active = b.dataset.filter === state.category;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    if (intro) intro.hidden = !!(state.query.trim() || state.category !== 'all');
    if (title) title.textContent = categoryName(state.category);
    if (count && cards.length) {
      var q0 = state.query.trim();
      count.textContent = shown + (shown === 1 ? ' recipe' : ' recipes') + (q0 ? ' matching “' + q0 + '”' : '');
    }

    if (noResults) {
      noResults.hidden = shown > 0 || !cards.length;
      if (noResultsText) {
        var q = state.query.trim();
        var where = state.category === 'all' ? '' : ' in ' + categoryName(state.category);
        noResultsText.textContent = q
          ? 'No recipes match “' + q + '”' + where + '.'
          : 'No recipes' + where + ' yet.';
      }
    }
    updateUrl();
  }

  catButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      state.category = b.dataset.filter;
      apply();
      if (small.matches) setCollapsed(true, false);
    });
  });

  if (search) {
    search.addEventListener('input', function () {
      state.query = search.value;
      apply();
    });
    search.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        search.value = '';
        state.query = '';
        apply();
      }
    });
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (grid) grid.scrollIntoView({ block: 'nearest' });
    });
  }
  if (sortSelect) {
    sortSelect.addEventListener('change', function () {
      state.sort = sortSelect.value;
      apply();
    });
  }
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      state.query = '';
      state.category = 'all';
      if (search) search.value = '';
      apply();
    });
  }

  apply();
})();
