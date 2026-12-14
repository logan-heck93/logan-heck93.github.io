// Ask 01: five invented asks from one sales call. Check each against a small
// ledger and watch it land in a lane, with what the rep can safely say.
(function () {
  var root = document.getElementById('sorter');
  if (!root) return;

  // lane: where the ledger routes it. row: the ledger line shown as evidence.
  // If "then" is set, the ask starts in Confirming and the check resolves it.
  var ASKS = [
    { q: 'Can candidates get a text when they move to interview?', lane: 'product', row: 'Does this today. Tested on a test account.' },
    { q: 'We need our old placement history brought over.', lane: 'assisted', row: 'Our onboarding team brings it over.' },
    { q: 'Can we tag people by security clearance and search on it?', lane: 'assisted', row: 'Customer sets up a field with our guide.' },
    { q: 'Can timesheets sync both ways with our payroll system?', lane: 'engineering', row: 'Nothing in the product does this. New work, so product decides.' },
    { q: 'Will our job board posts keep our own tracking codes?', lane: 'confirming', row: 'Not in the ledger yet. Nobody has tested it.', then: 'product', thenRow: 'Tested just now: it works. Added to the ledger.' }
  ];
  var SAFE = { product: 1, assisted: 1 };
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var asks, timers = [];

  var inbox = root.querySelector('.sr-inbox');
  var done = root.querySelector('.sr-done');
  var allBtn = root.querySelector('.sr-all');
  var left = root.querySelector('#sr-left');
  var safeEl = root.querySelector('#sr-safe');
  var meter = root.querySelector('.sr-meter');
  var lanes = {};
  Array.prototype.forEach.call(root.querySelectorAll('.sr-lane'), function (l) { lanes[l.getAttribute('data-lane')] = l.querySelector('ul'); });

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); };

  function reset() {
    timers.forEach(clearTimeout);
    timers = [];
    asks = ASKS.map(function (a, i) { return { id: i, q: a.q, lane: null, row: a.row, fresh: false }; });
  }

  function check(i) {
    var a = asks[i];
    if (a.lane) return;
    a.lane = ASKS[i].lane;
    a.fresh = true;
    draw();
  }

  function resolve(i) {
    var a = asks[i], src = ASKS[i];
    if (a.lane !== 'confirming' || !src.then) return;
    a.lane = src.then;
    a.row = src.thenRow;
    a.fresh = true;
    draw();
  }

  function draw() {
    var waiting = asks.filter(function (a) { return !a.lane; });
    inbox.innerHTML = waiting.map(function (a) {
      return '<li class="sr-ask"><q>' + esc(a.q) + '</q><button type="button" class="ghost" data-c="' + a.id + '">Check</button></li>';
    }).join('');
    left.textContent = waiting.length ? waiting.length + ' to check' : '';
    allBtn.hidden = waiting.length < 2;

    Object.keys(lanes).forEach(function (k) {
      lanes[k].innerHTML = asks.filter(function (a) { return a.lane === k; }).map(function (a) {
        var btn = k === 'confirming' && ASKS[a.id].then ? '<button type="button" data-r="' + a.id + '">Test it now</button>' : '';
        return '<li class="sr-card' + (a.fresh && !calm ? ' in' : '') + (a.row === ASKS[a.id].thenRow ? ' new' : '') + '"><q>' + esc(a.q) + '</q><small>' + esc(a.row) + '</small>' + btn + '</li>';
      }).join('');
    });
    asks.forEach(function (a) { a.fresh = false; });

    var sorted = asks.filter(function (a) { return a.lane; });
    var safe = sorted.filter(function (a) { return SAFE[a.lane]; }).length;
    safeEl.textContent = safe + ' of ' + asks.length;
    meter.innerHTML = asks.map(function (a, i) { return '<span class="' + (sorted[i] ? sorted[i].lane : '') + '"></span>'; }).join('');

    var open = asks.some(function (a) { return a.lane === 'confirming'; });
    done.hidden = waiting.length > 0;
    if (!waiting.length) {
      done.innerHTML = open
        ? '<p><b>All five checked.</b> One answer isn\'t known yet, so the rep doesn\'t guess. Click <b>Test it now</b> in Confirming to find out.</p>'
        : '<p><b>Sorted before anything was promised.</b> The rep can say yes to ' + safe + ', and the payroll sync goes to product as a question, not a commitment.</p>';
    }
  }

  root.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b || !root.contains(b)) return;
    if (b.hasAttribute('data-c')) check(+b.getAttribute('data-c'));
    else if (b.hasAttribute('data-r')) resolve(+b.getAttribute('data-r'));
    else if (b === allBtn) {
      asks.filter(function (a) { return !a.lane; }).forEach(function (a, n) {
        if (calm) check(a.id);
        else timers.push(setTimeout(function () { check(a.id); }, n * 320));
      });
    } else if (b.classList.contains('desk-reset')) { reset(); draw(); }
  });

  reset();
  draw();
  root.classList.add('live');
})();
