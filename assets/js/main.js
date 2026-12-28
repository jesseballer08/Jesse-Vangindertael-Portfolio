// Mobile nav toggle
document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');

  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var isOpen = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Close menu when a link is clicked (useful on mobile)
    links.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Scramble-in text effect, used for headings/eyebrows marked [data-scramble]
  var scrambleChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function scrambleReveal(el) {
    var finalText = el.textContent;
    var length = finalText.length;
    var totalFrames = 100; // fixed duration so short and long strings settle at the same speed
    var queue = finalText.split('').map(function (ch, i) {
      var progress = length > 1 ? i / (length - 1) : 0;
      var end = totalFrames * 0.3 + progress * totalFrames * 0.5 + Math.random() * (totalFrames * 0.2);
      return { to: ch, end: end };
    });
    var frame = 0;
    function update() {
      var output = '';
      var done = 0;
      queue.forEach(function (q) {
        if (frame >= q.end) {
          done++;
          output += q.to;
        } else {
          output += q.to === ' ' ? ' ' : scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
        }
      });
      el.textContent = output;
      frame++;
      if (done < queue.length) {
        requestAnimationFrame(update);
      }
    }
    update();
  }

  // Scroll-triggered entrance: fade/slide for [.reveal], scramble for [data-scramble]
  var revealEls = document.querySelectorAll('.reveal');
  var scrambleEls = document.querySelectorAll('[data-scramble]');
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('is-visible');
        if (el.hasAttribute('data-scramble')) {
          scrambleReveal(el);
        }
        obs.unobserve(el);
      });
    }, { threshold: 0.3, rootMargin: '0px 0px -10% 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
    scrambleEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Subtle cursor-follow tilt on the about-page portrait
  var photo = document.querySelector('.about-photo');
  var photoImg = photo && photo.querySelector('img');
  if (photo && photoImg && !prefersReducedMotion && window.matchMedia('(hover: hover)').matches) {
    photo.addEventListener('mousemove', function (e) {
      var rect = photo.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      var maxTilt = 7;
      photoImg.style.transform =
        'rotateY(' + (x * maxTilt).toFixed(2) + 'deg) rotateX(' + (-y * maxTilt).toFixed(2) + 'deg) scale3d(1.02, 1.02, 1.02)';
    });
    photo.addEventListener('mouseleave', function () {
      photoImg.style.transform = '';
    });
  }
});
