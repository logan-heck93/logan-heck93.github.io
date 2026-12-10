// Section nav with reading progress, and the body-of-work filter.
(function () {
  // Sticky nav: appears once the hero is scrolled past, tracks the current section.
  var nav = document.querySelector('.sitenav');
  var hero = document.querySelector('.hero');
  if (nav && hero) {
    var bar = nav.querySelector('.bar');
    var links = Array.prototype.slice.call(nav.querySelectorAll('a[data-s]'));
    var groups = links.map(function (a) {
      return a.getAttribute('data-s').split(' ').map(function (id) { return document.getElementById(id); }).filter(Boolean);
    });
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
      var on = y > hero.offsetTop + hero.offsetHeight - 80;
      nav.classList.toggle('on', on);
      nav.setAttribute('aria-hidden', on ? 'false' : 'true');
      links.forEach(function (a) { a.tabIndex = on ? 0 : -1; });
      var line = y + window.innerHeight * 0.3;
      var current = -1;
      groups.forEach(function (els, n) {
        els.forEach(function (el) { if (el.offsetTop <= line) current = n; });
      });
      if (max > 0 && y >= max - 4) current = links.length - 1;
      links.forEach(function (a, n) {
        if (n === current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // Body-of-work filter: All / Customer / Internal.
  var filter = document.querySelector('.filter');
  if (filter) {
    var cards = Array.prototype.slice.call(document.querySelectorAll('#range .card'));
    var cols = Array.prototype.slice.call(document.querySelectorAll('#range .stage-col'));
    var status = filter.querySelector('.shown');
    cards.forEach(function (c) { c.setAttribute('data-kind', c.querySelector('.tag.int') ? 'int' : 'cust'); });
    filter.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var f = b.getAttribute('data-f');
      filter.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var shown = 0;
      cards.forEach(function (c) {
        var hit = f === 'all' || c.getAttribute('data-kind') === f;
        c.hidden = !hit;
        if (hit) shown++;
      });
      cols.forEach(function (col) {
        col.classList.toggle('empty', !col.querySelector('.card:not([hidden])'));
      });
      status.textContent = f === 'all' ? 'Showing all ' + cards.length + ' builds' :
        'Showing ' + shown + ' of ' + cards.length + (f === 'cust' ? ' · built for customers' : ' · built for my team');
    });
  }
})();
