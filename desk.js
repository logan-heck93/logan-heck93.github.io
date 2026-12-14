// Ask 02: a small contract desk on invented data. Drag "today" forward and
// watch contracts end, the weekly billing fall, and the desk ask what's next.
(function () {
  var root = document.getElementById('desk');
  if (!root) return;

  // Days are counted from the demo's "today" (0). Weekly bill in dollars.
  var START = [
    { n: 'Priya S.', c: 'Harbor Health', s: -40, e: 10, r: 2400 },
    { n: 'Marcus T.', c: 'Kestrel Freight', s: -20, e: 19, r: 1900 },
    { n: 'Dana R.', c: 'Alder Bank', s: -60, e: 26, r: 3100 },
    { n: 'Owen K.', c: 'Harbor Health', s: -10, e: 33, r: 2200 },
    { n: 'Lena M.', c: 'Northfield Energy', s: -30, e: 45, r: 2800 },
    { n: 'Sam W.', c: 'Kestrel Freight', s: -5, e: 52, r: 1800 },
    { n: 'Ivy C.', c: 'Alder Bank', s: -50, e: 61, r: 2600 },
    { n: 'Theo B.', c: 'Northfield Energy', s: 5, e: 75, r: 2100 }
  ];
  var SPAN = 84;      // the timeline shows 12 weeks
  var WARN = 14;      // red inside two weeks of the end
  var EXTEND = 42;    // an extension adds six weeks
  var people, today;

  var slider = root.querySelector('#desk-day');
  var out = root.querySelector('#desk-day-out');
  var rowsEl = root.querySelector('.desk-rows');
  var axis = root.querySelector('.desk-axis');
  var revEl = root.querySelector('#desk-rev');
  var revD = root.querySelector('#desk-rev-d');
  var cliff = root.querySelector('.desk-cliff');
  var acts = root.querySelector('.desk-acts');

  var money = function (v) { return '$' + v.toLocaleString('en-US'); };
  var pct = function (d) { return Math.max(0, Math.min(100, d / SPAN * 100)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }); };

  function reset() {
    people = START.map(function (p, i) { return { id: i, n: p.n, c: p.c, s: p.s, e: p.e, r: p.r, ext: 0, done: null }; });
    today = 0;
    slider.value = 0;
  }

  function state(p, t) {
    if (t < p.s) return 'soon';
    if (t > p.e) return 'ended';
    if (p.e - t <= WARN) return 'ending';
    return 'on';
  }

  function billingAt(t) {
    return people.reduce(function (sum, p) { return sum + (t >= p.s && t <= p.e ? p.r : 0); }, 0);
  }

  // Week ticks along the top, plus the "today" marker.
  function drawAxis() {
    var h = '';
    for (var w = 0; w <= 12; w += 2) h += '<span style="left:' + pct(w * 7) + '%">' + (w === 0 ? 'Now' : 'Wk ' + w) + '</span>';
    axis.innerHTML = h;
  }

  function draw() {
    var t = today;
    out.textContent = t === 0 ? 'Today' : 'Today + ' + t + (t === 1 ? ' day' : ' days') + ' (week ' + (Math.floor(t / 7) + 1) + ')';
    slider.setAttribute('aria-valuetext', out.textContent);
    root.style.setProperty('--today', pct(t) + '%');

    // Timeline rows
    rowsEl.innerHTML = people.map(function (p) {
      var st = state(p, t);
      var left = pct(p.s), right = pct(p.e);
      var label = { on: 'on contract', ending: 'ends in ' + (p.e - t) + (p.e - t === 1 ? ' day' : ' days'), ended: 'free', soon: 'starts in ' + (p.s - t) + ' days' }[st];
      return '<li class="dr ' + st + (p.ext ? ' ext' : '') + '">' +
        '<span class="who"><b>' + esc(p.n) + '</b><i>' + esc(p.c) + '</i></span>' +
        '<span class="track"><span class="bar' + (p.s < 0 ? ' cut' : '') + '" style="left:' + left + '%;width:' + Math.max(1.5, right - left) + '%"></span>' +
        (p.ext ? '<span class="extmark" style="left:' + pct(p.e - p.ext) + '%;width:' + (right - pct(p.e - p.ext)) + '%"></span>' : '') +
        '</span><span class="st">' + label + '</span></li>';
    }).join('');

    // Billing now vs. the start, and the cliff over the next 8 weeks
    var base = billingAt(0), now = billingAt(t);
    revEl.textContent = money(now) + ' / wk';
    var diff = now - base;
    revD.textContent = diff === 0 ? '' : (diff < 0 ? '−' : '+') + money(Math.abs(diff)) + ' vs. the start';
    revD.className = diff < 0 ? 'down' : 'up';
    var max = Math.max(base, 1), bars = '';
    for (var w = 0; w < 8; w++) {
      var v = billingAt(t + w * 7);
      bars += '<span class="cb' + (v < base * 0.6 ? ' low' : '') + '" style="height:' + Math.max(2, v / max * 100) + '%"><em>' + (w === 0 ? 'now' : '+' + w) + '</em></span>';
    }
    cliff.innerHTML = bars;

    // Nudges: ending contracts ask about extending, ended ones ask about redeploying
    var items = [];
    people.forEach(function (p) {
      var st = state(p, t);
      if (st === 'ending' && !p.done) {
        items.push('<li class="nudge warn"><p><b>' + esc(p.n) + '</b> finishes at ' + esc(p.c) + ' in ' + (p.e - t) + ' days. Extend?</p>' +
          '<span><button type="button" data-a="extend" data-i="' + p.id + '">Extend 6 weeks</button><button type="button" class="ghost" data-a="end" data-i="' + p.id + '">Let it end</button></span></li>');
      } else if (st === 'ended' && p.done !== 'put') {
        items.push('<li class="nudge free"><p><b>' + esc(p.n) + '</b> finished at ' + esc(p.c) + ' and is free. Put them forward for the next role?</p>' +
          '<span><button type="button" data-a="put" data-i="' + p.id + '">Put forward</button></span></li>');
      }
    });
    acts.innerHTML = items.length ? items.join('') : '<li class="nudge calm"><p>Nothing needs you today. Drag today forward.</p></li>';
  }

  acts.addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-a]');
    if (!b) return;
    var p = people[+b.getAttribute('data-i')];
    var a = b.getAttribute('data-a');
    if (a === 'extend') { p.e += EXTEND; p.ext += EXTEND; p.done = null; }
    if (a === 'end') p.done = 'end';
    if (a === 'put') p.done = 'put';
    draw();
  });
  slider.addEventListener('input', function () { today = +slider.value; draw(); });
  root.querySelector('.desk-reset').addEventListener('click', function () { reset(); draw(); });

  reset();
  drawAxis();
  draw();
  root.classList.add('live');
})();
