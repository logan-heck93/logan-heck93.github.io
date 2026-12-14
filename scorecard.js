// How I lead: two real snapshots (Q1 and October medians) and the changes the
// team made in between. Two separate bars, never a line joining them.
(function () {
  var root = document.getElementById('scorecard');
  if (!root) return;

  var SNAP = [
    { k: 'q1', when: 'Q1 2026', days: 72 },
    { k: 'oct', when: 'October 2026', days: 35 }
  ];
  var MOVES = [
    { h: 'We stopped waiting in line', p: 'The tool we needed wasn’t on engineering’s roadmap, so the team learned the admin tools and SQL and built its own importer.' },
    { h: 'We scoped before we promised', p: 'Sales and the team agreed on what was coming before the customer heard about it.' },
    { h: 'People became owners', p: 'One consultant built the hub the team runs migrations from. Another grew into owning our enterprise migrations.' }
  ];
  var MAX = 72;
  var step;

  var bars = root.querySelector('.ls-bars');
  var side = root.querySelector('.ls-side');
  var total = root.querySelector('.ls-total');
  var steps = root.querySelectorAll('.cl-steps li');

  function bar(s, shown) {
    return '<div class="ls-bar ' + s.k + (shown ? ' on' : '') + '">' +
      '<span class="ls-when">' + s.when + '</span>' +
      '<span class="ls-track"><span class="ls-fill" style="--w:' + (s.days / MAX * 100).toFixed(1) + '%"></span></span>' +
      '<span class="ls-n">' + (shown ? s.days + ' days' : '?') + '</span></div>';
  }

  function draw() {
    Array.prototype.forEach.call(steps, function (li) {
      var s = +li.getAttribute('data-s');
      li.className = step === 3 || s < step ? 'past' : s === step ? 'now' : '';
    });
    var oct = bars.querySelector('.oct');
    oct.classList.toggle('on', step === 3);
    oct.querySelector('.ls-n').textContent = step === 3 ? SNAP[1].days + ' days' : '?';
    total.hidden = step !== 3;

    if (step === 1) {
      side.innerHTML = '<p class="cl-h">Q1 2026</p>' +
        '<p class="cl-sub">The median migration took 72 days to close.</p>' +
        '<button type="button" data-go="2">See what the team changed</button>';
    } else if (step === 2) {
      side.innerHTML = '<p class="cl-h">Between Q1 and October</p>' +
        '<ul class="ls-moves">' + MOVES.map(function (m) { return '<li><b>' + m.h + '</b><p>' + m.p + '</p></li>'; }).join('') + '</ul>' +
        '<button type="button" data-go="3">Show October</button>';
    } else {
      side.innerHTML = '<p class="cl-h">October 2026</p>' +
        '<p class="cl-sub">Median time to close fell from 72 days to 35, while the team closed 342 migrations.</p>' +
        '<p class="cl-sub">No single fix did that. The team took ownership of more of the problem.</p>' +
        '<button type="button" class="ghost" data-go="1">Start over</button>';
    }
  }

  root.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b || !root.contains(b)) return;
    if (b.classList.contains('desk-reset')) { step = 1; draw(); return; }
    var go = b.getAttribute('data-go');
    if (go) { step = +go; draw(); }
  });

  bars.innerHTML = bar(SNAP[0], false) + bar(SNAP[1], false);
  bars.querySelector('.q1 .ls-n').textContent = SNAP[0].days + ' days';
  step = 1;
  draw();
  requestAnimationFrame(function () { requestAnimationFrame(function () { bars.querySelector('.q1').classList.add('on'); }); });
  root.classList.add('live');
})();
