// Top bar (reading progress + current section), highlighter on "the catch",
// and folded pages that open from a link and print open.
(function () {
  var nav = document.querySelector('.top');
  if (nav) {
    var bar = nav.querySelector('.bar');
    var links = Array.prototype.slice.call(nav.querySelectorAll('a[data-s]'));
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('data-s')); });
    var ticking = false;
    var update = function () {
      ticking = false;
      var y = window.scrollY;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
      nav.classList.toggle('scrolled', y > 8);
      var line = y + window.innerHeight * 0.3;
      var current = -1;
      targets.forEach(function (el, n) { if (el && el.offsetTop <= line) current = n; });
      if (max > 0 && y >= max - 4) current = links.length - 1;
      links.forEach(function (a, n) {
        if (n === current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // Highlighter sweeps across "the catch" the first time it scrolls into view.
  var asks = document.querySelectorAll('.ask');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('lit'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -30% 0px' });
    Array.prototype.forEach.call(document.querySelectorAll('.steps .catch'), function (c) { io.observe(c.closest('.ask')); });
  } else {
    Array.prototype.forEach.call(asks, function (a) { a.classList.add('lit'); });
  }

  // A link to a folded page (#scope-desk, #ai-skills...) opens it.
  function openFromHash() {
    var id = location.hash.slice(1);
    if (!id) return;
    var el = document.getElementById(id);
    if (el && el.tagName === 'DETAILS') {
      el.open = true;
      el.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();

  // Print everything, folded pages included.
  var pages = Array.prototype.slice.call(document.querySelectorAll('details.page'));
  var was = [];
  window.addEventListener('beforeprint', function () {
    was = pages.map(function (d) { return d.open; });
    pages.forEach(function (d) { d.open = true; });
    Array.prototype.forEach.call(asks, function (a) { a.classList.add('lit'); });
  });
  window.addEventListener('afterprint', function () {
    pages.forEach(function (d, n) { d.open = was[n]; });
  });
})();
