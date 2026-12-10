// Click-through galleries: numbered steps, a "2 / 5" counter, arrow keys and swipe,
// and a full-size viewer (Esc or click outside to close).
(function () {
  var viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-label', 'Screenshot, full size');
  viewer.innerHTML =
    '<figure><img alt=""><figcaption></figcaption></figure>' +
    '<div class="viewer-bar"><button type="button" class="v-prev" aria-label="Previous screenshot">←</button>' +
    '<span class="v-count"></span>' +
    '<button type="button" class="v-next" aria-label="Next screenshot">→</button>' +
    '<button type="button" class="v-close" aria-label="Close">Close <kbd>Esc</kbd></button></div>';
  document.body.appendChild(viewer);
  var vImg = viewer.querySelector('img');
  var vCap = viewer.querySelector('figcaption');
  var vCount = viewer.querySelector('.v-count');
  var active = null; // gallery currently shown in the viewer

  function paintViewer() {
    if (!active) return;
    var img = active.imgs[active.i];
    vImg.src = img.getAttribute('src');
    vImg.alt = img.alt;
    vCap.textContent = img.getAttribute('data-cap');
    vCount.textContent = (active.i + 1) + ' / ' + active.imgs.length;
  }
  viewer.querySelector('.v-prev').addEventListener('click', function () { active.step(-1); paintViewer(); });
  viewer.querySelector('.v-next').addEventListener('click', function () { active.step(1); paintViewer(); });
  viewer.querySelector('.v-close').addEventListener('click', function () { viewer.close(); });
  viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { active.step(1); paintViewer(); }
    if (e.key === 'ArrowLeft') { active.step(-1); paintViewer(); }
  });
  viewer.addEventListener('close', function () { if (active) active.expand.focus(); });

  document.querySelectorAll('[data-gallery]').forEach(function (g) {
    var imgs = Array.prototype.slice.call(g.querySelectorAll('.frames img'));
    var cap = g.querySelector('figcaption');
    var ctl = g.querySelector('.controls');
    var frames = g.querySelector('.frames');
    var state = { imgs: imgs, i: 0 };
    g.setAttribute('tabindex', '-1');

    var dots = imgs.map(function (img, n) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = n + 1;
      b.setAttribute('aria-label', 'Show step ' + (n + 1) + ' of ' + imgs.length);
      b.addEventListener('click', function () { show(n); });
      ctl.appendChild(b);
      return b;
    });
    var count = document.createElement('span');
    count.className = 'count';
    count.setAttribute('aria-hidden', 'true');
    ctl.appendChild(count);

    var expand = document.createElement('button');
    expand.type = 'button';
    expand.className = 'expand';
    expand.innerHTML = 'Expand <span aria-hidden="true">⤢</span>';
    expand.addEventListener('click', open);
    ctl.appendChild(expand);
    state.expand = expand;

    var prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'nav prev';
    prev.setAttribute('aria-label', 'Previous step');
    prev.textContent = '←';
    prev.addEventListener('click', function () { state.step(-1); });
    ctl.appendChild(prev);

    var next = document.createElement('button');
    next.type = 'button';
    next.className = 'nav';
    next.innerHTML = 'Next <span aria-hidden="true">→</span>';
    next.addEventListener('click', function () { state.step(1); });
    ctl.appendChild(next);

    var hint = document.createElement('p');
    hint.className = 'hint';
    hint.innerHTML = '<kbd>←</kbd> <kbd>→</kbd> to step · click a screenshot to enlarge';
    g.appendChild(hint);

    cap.setAttribute('aria-live', 'polite');

    function show(n) {
      imgs[state.i].hidden = true;
      dots[state.i].removeAttribute('aria-current');
      state.i = n;
      imgs[n].hidden = false;
      dots[n].setAttribute('aria-current', 'true');
      cap.textContent = imgs[n].getAttribute('data-cap');
      count.textContent = (n + 1) + ' / ' + imgs.length;
      prev.disabled = n === 0;
      next.disabled = n === imgs.length - 1;
      frames.scrollTop = 0;
    }
    state.step = function (d) {
      var n = state.i + d;
      if (n < 0 || n >= imgs.length) return;
      show(n);
    };
    function open() {
      active = state;
      paintViewer();
      viewer.showModal();
    }

    imgs.forEach(function (img) { img.addEventListener('click', open); });
    g.addEventListener('keydown', function (e) {
      if (e.target.closest && e.target.closest('dialog')) return;
      if (e.key === 'ArrowRight') { state.step(1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { state.step(-1); e.preventDefault(); }
    });

    // Swipe on touch screens.
    var x0 = null;
    frames.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    frames.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) state.step(dx < 0 ? 1 : -1);
      x0 = null;
    });

    show(0);
  });
})();
