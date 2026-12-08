// Click-through galleries: numbered steps, prev/next, click image to advance, arrow keys when focused.
document.querySelectorAll('[data-gallery]').forEach(function (g) {
  var imgs = Array.prototype.slice.call(g.querySelectorAll('.frames img'));
  var cap = g.querySelector('figcaption');
  var ctl = g.querySelector('.controls');
  var frames = g.querySelector('.frames');
  var i = 0;
  var dots = imgs.map(function (img, n) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = n + 1;
    b.setAttribute('aria-label', 'Show step ' + (n + 1));
    b.addEventListener('click', function () { show(n); });
    ctl.appendChild(b);
    return b;
  });
  var next = document.createElement('button');
  next.type = 'button';
  next.className = 'nav';
  next.textContent = 'Next →';
  next.addEventListener('click', function () { show((i + 1) % imgs.length); });
  ctl.appendChild(next);
  var full = document.createElement('a');
  full.className = 'full';
  full.target = '_blank';
  full.rel = 'noopener';
  full.textContent = 'View full size';
  ctl.insertBefore(full, next);
  cap.setAttribute('aria-live', 'polite');

  function show(n) {
    imgs[i].hidden = true;
    dots[i].removeAttribute('aria-current');
    i = n;
    imgs[i].hidden = false;
    dots[i].setAttribute('aria-current', 'true');
    cap.textContent = imgs[i].getAttribute('data-cap');
    full.href = imgs[i].getAttribute('src');
    frames.scrollTop = 0;
  }
  imgs.forEach(function (img) { img.addEventListener('click', function () { show((i + 1) % imgs.length); }); });
  g.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') show((i + 1) % imgs.length);
    if (e.key === 'ArrowLeft') show((i - 1 + imgs.length) % imgs.length);
  });
  show(0);
});
