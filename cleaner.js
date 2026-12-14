// Ask 03: a messy company list, an assistant that previews its merges, and an
// approve step. Nothing changes until the visitor approves.
(function () {
  var root = document.getElementById('cleaner');
  if (!root) return;

  var ROWS = [
    { n: 'Kestrel Freight', w: 'kestrelfreight.com', c: '', t: '3 days ago' },
    { n: 'KESTREL FREIGHT INC', w: 'kestrelfreight.com', c: 'Charlotte', t: '2 years ago' },
    { n: 'Kestrel Freight, Inc.', w: 'kestrelfreight.com', c: 'Charlotte', t: '8 months ago' },
    { n: 'Alder Bank', w: 'alderbank.com', c: 'Raleigh', t: '1 week ago' },
    { n: 'Alder Bank (old)', w: 'alderbank.com', c: 'Raleigh', t: '3 years ago' },
    { n: 'Harbor Health', w: 'harborhealth.org', c: 'Durham', t: '2 days ago' },
    { n: 'Harbor Health Partners', w: 'harborpartners.com', c: 'Durham', t: '1 month ago' },
    { n: 'Northfield Energy', w: 'northfield.energy', c: 'Atlanta', t: '5 days ago' }
  ];
  // Each merge keeps the most recently used record and folds the others into it.
  var GROUPS = [
    { keep: 0, drop: [1, 2], fill: 'Charlotte', note: '3 become 1. Keeps the one used 3 days ago and picks up its city from an older copy.' },
    { keep: 3, drop: [4], note: '2 become 1. Keeps the one used last week.' }
  ];
  var TRAP = { rows: [5, 6], note: 'Harbor Health and Harbor Health Partners look alike, but the websites differ. Left alone.' };
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var step, on, merged, timer, staging = false;

  var body = root.querySelector('.cl-body');
  var side = root.querySelector('.cl-side');
  var count = root.querySelector('.cl-count');
  var steps = root.querySelectorAll('.cl-steps li');
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); };

  function reset() { clearTimeout(timer); step = 1; on = GROUPS.map(function () { return true; }); merged = null; }

  function roleOf(i) {
    for (var g = 0; g < GROUPS.length; g++) {
      if (!on[g]) continue;
      if (GROUPS[g].keep === i) return { r: 'keep', g: g };
      if (GROUPS[g].drop.indexOf(i) > -1) return { r: 'drop', g: g };
    }
    if (TRAP.rows.indexOf(i) > -1) return { r: 'trap' };
    return null;
  }

  function draw() {
    Array.prototype.forEach.call(steps, function (li) {
      var s = +li.getAttribute('data-s');
      li.className = step === 3 || s < step ? 'past' : s === step ? 'now' : '';
    });

    var live = ROWS.map(function (r, i) { return i; }).filter(function (i) { return !merged || merged.gone.indexOf(i) < 0; });
    body.innerHTML = ROWS.map(function (r, i) {
      var role = step === 2 ? roleOf(i) : null;
      var gone = merged && merged.gone.indexOf(i) > -1;
      var filled = merged && merged.filled[i];
      var cls = 'cl-row' + (role ? ' ' + role.r + (role.g != null ? ' g' + role.g : '') : '') + (gone && !staging ? ' gone' : '') + (merged && merged.kept.indexOf(i) > -1 ? ' kept' : '');
      var tag = role && role.r === 'drop' ? '<em>merges in</em>' : role && role.r === 'keep' ? '<em>keeps</em>' : role && role.r === 'trap' ? '<em>left alone</em>' : merged && merged.kept.indexOf(i) > -1 ? '<em>merged</em>' : '';
      var city = filled || r.c;
      return '<div class="' + cls + '" role="row"' + (gone ? ' aria-hidden="true" data-gone' : '') + '><span role="cell"><b>' + esc(r.n) + '</b>' + tag + '</span>' +
        '<span role="cell" class="w">' + esc(r.w) + '</span>' +
        '<span role="cell"' + (filled ? ' class="fill"' : '') + '>' + (city ? esc(city) : '<i>blank</i>') + '</span>' +
        '<span role="cell" class="t">' + esc(r.t) + '</span></div>';
    }).join('');
    count.textContent = live.length + ' companies' + (merged ? ', down from ' + ROWS.length : '');

    var n = on.filter(Boolean).length;
    if (step === 1) {
      side.innerHTML = '<p class="cl-h">Ask the assistant</p>' +
        '<p class="cl-sub">A few years of busy recruiters left this list with copies of the same company.</p>' +
        '<button type="button" class="cl-ask" data-go="2">“Merge the duplicate companies in my account.”</button>';
    } else if (step === 2) {
      side.innerHTML = '<p class="cl-banner">Preview. Nothing has changed yet.</p>' +
        '<ul class="cl-plan">' + GROUPS.map(function (g, k) {
          return '<li class="g' + k + '"><label><input type="checkbox" data-g="' + k + '"' + (on[k] ? ' checked' : '') + '> <b>' + esc(ROWS[g.keep].n) + '</b></label><p>' + esc(g.note) + '</p></li>';
        }).join('') + '<li class="trap"><p>' + esc(TRAP.note) + '</p></li></ul>' +
        '<p class="cl-sub">Untick anything you want to leave as is.</p>' +
        '<span class="cl-btns"><button type="button" data-go="3"' + (n ? '' : ' disabled') + '>' + (n ? 'Approve ' + n + (n === 1 ? ' merge' : ' merges') : 'Nothing selected') + '</button>' +
        '<button type="button" class="ghost" data-go="1">Stop</button></span>';
    } else {
      var kept = merged.kept.length;
      side.innerHTML = '<p class="cl-h">Done</p>' +
        '<p class="cl-sub">' + (kept ? ROWS.length + ' companies became ' + live.length + '. Each merge kept the most recently used record' + (merged.filled[0] ? ', and Kestrel Freight picked up its missing city' : '') + '.' : 'Nothing was merged.') + ' Harbor Health was left alone on purpose.</p>' +
        '<p class="cl-sub">Every change was in the preview before it happened.</p>';
    }
  }

  function approve() {
    merged = { gone: [], kept: [], filled: {} };
    GROUPS.forEach(function (g, k) {
      if (!on[k]) return;
      merged.gone = merged.gone.concat(g.drop);
      merged.kept.push(g.keep);
      if (g.fill) merged.filled[g.keep] = g.fill;
    });
    step = 3;
    if (calm) { draw(); return; }
    staging = true;
    draw();
    staging = false;
    void body.offsetHeight;
    timer = setTimeout(function () {
      Array.prototype.forEach.call(body.querySelectorAll('[data-gone]'), function (r) { r.classList.add('gone'); });
    }, 450);
  }

  root.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b || !root.contains(b)) return;
    if (b.classList.contains('desk-reset')) { reset(); draw(); return; }
    var go = b.getAttribute('data-go');
    if (go === '1') { reset(); draw(); }
    if (go === '2') { step = 2; draw(); }
    if (go === '3') approve();
  });
  root.addEventListener('change', function (ev) {
    var g = ev.target.getAttribute('data-g');
    if (g == null) return;
    on[+g] = ev.target.checked;
    draw();
  });

  reset();
  draw();
  root.classList.add('live');
})();
