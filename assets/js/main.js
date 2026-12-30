// Mobile nav toggle
document.addEventListener('DOMContentLoaded', function () {
  // Contact page form is a visual demo only — no backend to send it to
  // yet, so just stop the default page-reloading GET submit instead of
  // pretending it went anywhere.
  var contactForm = document.querySelector('.contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
    });
  }

  // --- A/B test: About-page CTA button (Data-driven Design assignment) ---
  // Hypothesis: a direct "View my work" CTA in the About hero increases
  // click-through to the Projects page, compared to relying on the nav only.
  // Visitors are split 50/50 client-side and the split is remembered in
  // localStorage so a returning visitor always sees the same variant.
  (function () {
    var ctaRow = document.getElementById('about-cta-row');
    if (!ctaRow) return; // only runs on the About page

    var STORAGE_KEY = 'ab_about_cta_variant';
    var variant = localStorage.getItem(STORAGE_KEY);
    if (!variant) {
      variant = Math.random() < 0.5 ? 'control' : 'treatment';
      try { localStorage.setItem(STORAGE_KEY, variant); } catch (e) {}
    }

    if (window.posthog) {
      posthog.capture('ab_about_cta_exposure', { variant: variant });
    }

    if (variant === 'treatment') {
      ctaRow.style.display = '';
      var ctaLink = document.getElementById('about-cta-link');
      if (ctaLink) {
        ctaLink.addEventListener('click', function () {
          if (window.posthog) {
            posthog.capture('about_to_projects_click', { variant: variant, source: 'cta' });
          }
        });
      }
    }

    var navProjectsLink = document.querySelector('.nav-links a[href="projects.html"]');
    if (navProjectsLink) {
      navProjectsLink.addEventListener('click', function () {
        if (window.posthog) {
          posthog.capture('about_to_projects_click', { variant: variant, source: 'nav' });
        }
      });
    }
  })();

  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');

  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var isOpen = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.documentElement.classList.toggle('nav-open', isOpen);
    });

    // Close menu when a link is clicked (useful on mobile)
    links.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.documentElement.classList.remove('nav-open');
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

  // Typewriter-in effect, used for the Projects title: letters are typed
  // out in sequence with a blinking caret, like something being actively
  // worked on, rather than the About page's random-scramble settle.
  function typewriterReveal(el) {
    var finalText = el.textContent;
    el.setAttribute('aria-label', finalText);
    el.textContent = '';
    var caret = document.createElement('span');
    caret.className = 'typewriter-caret';
    caret.setAttribute('aria-hidden', 'true');
    el.appendChild(caret);
    var i = 0;
    function typeNext() {
      if (i < finalText.length) {
        caret.insertAdjacentText('beforebegin', finalText.charAt(i));
        i++;
        setTimeout(typeNext, 55 + Math.random() * 55);
      } else {
        setTimeout(function () { caret.classList.add('is-done'); }, 1200);
      }
    }
    typeNext();
  }

  // Letter-by-letter "build" effect for the Workflow title: each letter
  // lands in sequence, then a thin bar draws underneath once the last
  // one lands — a small nod to the step-by-step process line further
  // down the same page.
  function buildReveal(el) {
    var text = el.textContent;
    el.textContent = '';
    var letterCount = 0;
    text.split('').forEach(function (ch) {
      var span = document.createElement('span');
      span.className = 'wf-letter';
      span.style.transitionDelay = (letterCount * 0.045) + 's';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      el.appendChild(span);
      letterCount++;
    });
    var bar = document.createElement('span');
    bar.className = 'wf-title-bar';
    bar.setAttribute('aria-hidden', 'true');
    el.appendChild(bar);
    void el.offsetWidth; // force reflow so the transition actually runs
    el.classList.add('is-built');
    setTimeout(function () {
      bar.classList.add('is-drawn');
    }, letterCount * 45 + 500);
  }

  // Word-by-word "converge" effect for the Contact title: words slide in
  // alternately from left and right and meet in place — read as parts
  // coming together, fitting "let's work together".
  function convergeReveal(el) {
    var words = el.textContent.split(' ');
    el.textContent = '';
    words.forEach(function (word, i) {
      if (i > 0) el.appendChild(document.createTextNode(' '));
      var span = document.createElement('span');
      span.className = 'converge-word ' + (i % 2 === 0 ? 'from-left' : 'from-right');
      span.style.transitionDelay = (i * 0.16) + 's';
      span.textContent = word;
      el.appendChild(span);
    });
    void el.offsetWidth;
    el.classList.add('is-converged');
  }

  // Letter-by-letter "flip" effect for the Soft skills title: each
  // letter flips down into place like a card turning over, echoing the
  // cards that tilt and spin in the wheel below it.
  function flipReveal(el) {
    var text = el.textContent;
    el.textContent = '';
    var i = 0;
    text.split('').forEach(function (ch) {
      var span = document.createElement('span');
      span.className = 'flip-letter';
      span.style.transitionDelay = (i * 0.04) + 's';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      el.appendChild(span);
      i++;
    });
    void el.offsetWidth;
    el.classList.add('is-flipped');
  }

  // Scroll-triggered entrance: fade/slide for [.reveal], scramble for
  // [data-scramble], typewriter for [data-typewriter], letter-build for
  // [data-build], word-converge for [data-converge], letter-flip for
  // [data-flip]
  var revealEls = document.querySelectorAll('.reveal');
  var scrambleEls = document.querySelectorAll('[data-scramble]');
  var typewriterEls = document.querySelectorAll('[data-typewriter]');
  var buildEls = document.querySelectorAll('[data-build]');
  var convergeEls = document.querySelectorAll('[data-converge]');
  var flipEls = document.querySelectorAll('[data-flip]');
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
        if (el.hasAttribute('data-typewriter')) {
          typewriterReveal(el);
        }
        if (el.hasAttribute('data-build')) {
          buildReveal(el);
        }
        if (el.hasAttribute('data-converge')) {
          convergeReveal(el);
        }
        if (el.hasAttribute('data-flip')) {
          flipReveal(el);
        }
        obs.unobserve(el);
      });
    }, { threshold: 0.3, rootMargin: '0px 0px -10% 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
    scrambleEls.forEach(function (el) { revealObserver.observe(el); });
    typewriterEls.forEach(function (el) { revealObserver.observe(el); });
    buildEls.forEach(function (el) { revealObserver.observe(el); });
    convergeEls.forEach(function (el) { revealObserver.observe(el); });
    flipEls.forEach(function (el) { revealObserver.observe(el); });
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

  // Workflow page: a hand-drawn-feeling line connecting the step markers,
  // which "draws" itself as you scroll through the section
  var workflowSection = document.querySelector('.workflow-path-section');
  if (workflowSection) {
    var wfWrap = workflowSection.querySelector('.workflow-path-wrap');
    var wfSvg = workflowSection.querySelector('.workflow-path-svg');
    var wfPath = workflowSection.querySelector('.workflow-path-line');
    var wfMarkers = Array.prototype.slice.call(workflowSection.querySelectorAll('.workflow-step-marker'));
    var wfSteps = Array.prototype.slice.call(workflowSection.querySelectorAll('.workflow-step'));

    var wfDot = workflowSection.querySelector('.workflow-path-dot');

    if (wfWrap && wfSvg && wfPath && wfMarkers.length > 1) {
      var wfPathLength = 0;
      var wfStartTrigger = 0;
      var wfEndTrigger = 0;
      var wfMarkerLengths = [];

      // Binary search for the arc length at which the path reaches a given
      // y — safe because the path only ever travels downward (straight
      // through each step's own column, S-curving only within the gaps),
      // so y increases monotonically with length.
      function findLengthAtY(targetY) {
        var lo = 0;
        var hi = wfPathLength;
        for (var iter = 0; iter < 30; iter++) {
          var mid = (lo + hi) / 2;
          var pt = wfPath.getPointAtLength(mid);
          if (pt.y < targetY) {
            lo = mid;
          } else {
            hi = mid;
          }
        }
        return (lo + hi) / 2;
      }

      // Builds a path that runs straight down through each step's own marker
      // column (so it never crosses that step's text), then S-curves across
      // to the next marker only within the empty gap between steps.
      function buildStepsPath(points, boxes) {
        var d = 'M ' + points[0].x + ' ' + points[0].y + ' ';
        for (var i = 0; i < points.length - 1; i++) {
          var a = points[i];
          var b = points[i + 1];
          var gapStart = boxes[i].bottom;
          var gapEnd = boxes[i + 1].top;
          var midY = (gapStart + gapEnd) / 2;
          d += 'L ' + a.x + ' ' + gapStart + ' ';
          d += 'C ' + a.x + ' ' + midY + ', ' + b.x + ' ' + midY + ', ' + b.x + ' ' + gapEnd + ' ';
          d += 'L ' + b.x + ' ' + b.y + ' ';
        }
        return d;
      }

      function rebuildWfPath() {
        var wrapRect = wfWrap.getBoundingClientRect();
        wfSvg.setAttribute('width', wrapRect.width);
        wfSvg.setAttribute('height', wrapRect.height);
        wfSvg.setAttribute('viewBox', '0 0 ' + wrapRect.width + ' ' + wrapRect.height);

        var points = wfMarkers.map(function (marker) {
          var r = marker.getBoundingClientRect();
          return {
            x: r.left + r.width / 2 - wrapRect.left,
            y: r.top + r.height / 2 - wrapRect.top
          };
        });
        var boxes = wfSteps.map(function (step) {
          var r = step.getBoundingClientRect();
          return {
            top: r.top - wrapRect.top,
            bottom: r.bottom - wrapRect.top
          };
        });

        wfPath.setAttribute('d', buildStepsPath(points, boxes));
        wfPathLength = wfPath.getTotalLength();
        wfMarkerLengths = points.map(function (p) { return findLengthAtY(p.y); });

        // Tie progress to the first/last marker's own position instead of the
        // whole section's height, so the line finishes drawing once the last
        // step scrolls into a normal reading position — not only once the
        // entire section has scrolled out of view.
        var vh = window.innerHeight;
        var scrollYNow = window.scrollY || window.pageYOffset;
        var firstMarkerPageY = points[0].y + wrapRect.top + scrollYNow;
        var lastMarkerPageY = points[points.length - 1].y + wrapRect.top + scrollYNow;
        // Never let the start trigger fall before the current scroll
        // position — otherwise, if the first marker is already near the
        // top of a short page, the line would appear partially drawn
        // immediately on load instead of only once the user scrolls.
        wfStartTrigger = Math.max(firstMarkerPageY - vh * 0.82, scrollYNow);
        wfEndTrigger = lastMarkerPageY - vh * 0.4;

        if (prefersReducedMotion) {
          wfPath.style.strokeDasharray = 'none';
          wfPath.style.strokeDashoffset = '0';
          wfSteps.forEach(function (step) { step.classList.add('wf-active'); });
        } else {
          wfPath.style.strokeDasharray = String(wfPathLength);
          updateWfProgress();
        }
      }

      function updateWfProgress() {
        if (!wfPathLength || prefersReducedMotion) return;
        var scrollYNow = window.scrollY || window.pageYOffset;
        var range = wfEndTrigger - wfStartTrigger;
        var progress = range > 0 ? (scrollYNow - wfStartTrigger) / range : 1;
        progress = Math.max(0, Math.min(1, progress));
        wfPath.style.strokeDashoffset = String(wfPathLength * (1 - progress));

        var headLength = wfPathLength * progress;

        if (wfDot) {
          if (progress <= 0 || progress >= 1) {
            wfDot.style.opacity = '0';
          } else {
            var pt = wfPath.getPointAtLength(headLength);
            wfDot.setAttribute('cx', pt.x);
            wfDot.setAttribute('cy', pt.y);
            wfDot.style.opacity = '1';
          }
        }

        if (progress > 0) {
          for (var i = 0; i < wfSteps.length; i++) {
            if (headLength >= wfMarkerLengths[i] - 1) {
              wfSteps[i].classList.add('wf-active');
            }
          }
        }
      }

      var wfResizeTimer = null;
      function scheduleWfRebuild() {
        clearTimeout(wfResizeTimer);
        wfResizeTimer = setTimeout(rebuildWfPath, 150);
      }

      rebuildWfPath();
      window.addEventListener('load', rebuildWfPath);
      window.addEventListener('resize', scheduleWfRebuild);

      if (!prefersReducedMotion) {
        var wfTicking = false;
        window.addEventListener('scroll', function () {
          if (!wfTicking) {
            requestAnimationFrame(function () {
              updateWfProgress();
              wfTicking = false;
            });
            wfTicking = true;
          }
        }, { passive: true });
      }
    }
  }

  // Soft skills page: drag-to-spin card wheel. A half-circle "dial" — the
  // card closest to the bottom/front position is the biggest; dragging
  // left/right rotates the whole wheel, with momentum and a snap to the
  // nearest card on release.
  var skillsWheel = document.getElementById('skillsWheel');
  var skillsIsNarrow = window.matchMedia('(max-width: 860px)').matches;

  if (skillsWheel && !prefersReducedMotion && !skillsIsNarrow) {
    var wheelCards = Array.prototype.slice.call(skillsWheel.querySelectorAll('.skill-card'));
    var wheelTrackPath = skillsWheel.querySelector('.skills-wheel-arc');
    var wheelCount = wheelCards.length;

    if (wheelCount > 1) {
      var wheelAngleStep = 360 / wheelCount;
      var wheelBaseAngles = wheelCards.map(function (_, i) { return i * wheelAngleStep; });
      var wheelRadius = 240;
      var wheelDragSensitivity = 0.25; // degrees per pixel dragged
      var wheelRotation = 0;
      var wheelDragging = false;
      var wheelDragStartX = 0;
      var wheelDragStartRotation = 0;
      var wheelLastX = 0;
      var wheelLastT = 0;
      var wheelVelocity = 0; // degrees per ms
      var wheelRaf = null;

      function wheelNormalizeAngle(a) {
        a = a % 360;
        if (a > 180) a -= 360;
        if (a < -180) a += 360;
        return a;
      }

      function wheelDrawTrack(hubX, hubY, radius) {
        if (!wheelTrackPath) return;
        // Drawn close to the cards' own radius now (rather than a small
        // arc tucked near the hub) so it reads as the circle the cards
        // are travelling along, not a separate decoration.
        var trackR = radius * 1.15;
        var d = 'M ' + (hubX - trackR) + ' ' + hubY +
          ' A ' + trackR + ' ' + trackR + ' 0 0 1 ' + (hubX + trackR) + ' ' + hubY;
        wheelTrackPath.setAttribute('d', d);
      }

      function wheelLayout() {
        var w = skillsWheel.clientWidth;
        wheelRadius = Math.min(320, Math.max(170, w * 0.4));
        var hubX = w / 2;
        // The hub sits near the bottom of the wheel, with cards arcing
        // upward from it — the focused (front) card ends up highest, the
        // side cards lowest, so spinning the wheel moves cards bottom to
        // top rather than top to bottom.
        var hubY = Math.min(460, skillsWheel.clientHeight - 160);

        wheelDrawTrack(hubX, hubY, wheelRadius);

        wheelCards.forEach(function (card, i) {
          var angle = wheelNormalizeAngle(wheelBaseAngles[i] + wheelRotation);
          var rad = (angle * Math.PI) / 180;
          var x = hubX + wheelRadius * Math.sin(rad);
          var y = hubY - wheelRadius * Math.cos(rad);
          var closeness = Math.max(0, 1 - Math.abs(angle) / 90);
          var scale = 1 + closeness * 0.55;
          var visible = Math.max(0, 1 - Math.max(0, Math.abs(angle) - 70) / 45);
          // Side cards lean toward their own side, roughly following the
          // circle they sit on (like spokes), while the focused card
          // (angle 0) stays upright.
          var tilt = angle * 0.3;

          card.style.transform =
            'translate(-50%, -50%) translate(' + x + 'px, ' + y + 'px) scale(' + scale + ') rotate(' + tilt + 'deg)';
          // Capped well below the sticky nav's z-index (50) so the
          // focused card never ends up stacking above the nav bar while
          // scrolling.
          card.style.zIndex = String(Math.round(closeness * 30) + 1);
          card.style.opacity = String(visible);
          card.style.pointerEvents = visible > 0.05 ? 'auto' : 'none';

          if (closeness > 0.6) {
            card.style.background = 'var(--fg)';
            card.style.color = 'var(--bg)';
          } else {
            card.style.background = '';
            card.style.color = '';
          }
        });
      }

      function wheelSetRotation(v) {
        wheelRotation = v;
        wheelLayout();
      }

      function wheelCancelRaf() {
        if (wheelRaf) {
          cancelAnimationFrame(wheelRaf);
          wheelRaf = null;
        }
      }

      function wheelSnapToNearest() {
        var target = Math.round(wheelRotation / wheelAngleStep) * wheelAngleStep;
        var start = wheelRotation;
        var startTime = performance.now();
        var duration = 320;

        function ease(t) {
          return 1 - Math.pow(1 - t, 3);
        }

        function tick(now) {
          var t = Math.min(1, (now - startTime) / duration);
          wheelSetRotation(start + (target - start) * ease(t));
          if (t < 1) {
            wheelRaf = requestAnimationFrame(tick);
          }
        }

        wheelCancelRaf();
        wheelRaf = requestAnimationFrame(tick);
      }

      function wheelRunMomentum() {
        var v = wheelVelocity * 16; // degrees per ~frame, seeded from drag speed

        function step() {
          v *= 0.94;
          if (Math.abs(v) > 0.05) {
            wheelSetRotation(wheelRotation + v);
            wheelRaf = requestAnimationFrame(step);
          } else {
            wheelSnapToNearest();
          }
        }

        wheelCancelRaf();
        if (Math.abs(v) > 0.05) {
          wheelRaf = requestAnimationFrame(step);
        } else {
          wheelSnapToNearest();
        }
      }

      function wheelPointerDown(e) {
        wheelDragging = true;
        skillsWheel.classList.add('is-dragging');
        wheelDragStartX = e.clientX;
        wheelDragStartRotation = wheelRotation;
        wheelLastX = e.clientX;
        wheelLastT = performance.now();
        wheelVelocity = 0;
        wheelCancelRaf();
        if (skillsWheel.setPointerCapture) {
          skillsWheel.setPointerCapture(e.pointerId);
        }
      }

      function wheelPointerMove(e) {
        if (!wheelDragging) return;
        var now = performance.now();
        var dx = e.clientX - wheelDragStartX;
        wheelSetRotation(wheelDragStartRotation + dx * wheelDragSensitivity);

        var dt = now - wheelLastT;
        if (dt > 0) {
          wheelVelocity = ((e.clientX - wheelLastX) * wheelDragSensitivity) / dt;
        }
        wheelLastX = e.clientX;
        wheelLastT = now;
      }

      function wheelPointerUp() {
        if (!wheelDragging) return;
        wheelDragging = false;
        skillsWheel.classList.remove('is-dragging');
        wheelRunMomentum();
      }

      skillsWheel.addEventListener('pointerdown', wheelPointerDown);
      skillsWheel.addEventListener('pointermove', wheelPointerMove);
      skillsWheel.addEventListener('pointerup', wheelPointerUp);
      skillsWheel.addEventListener('pointercancel', wheelPointerUp);

      wheelLayout();
      window.addEventListener('resize', wheelLayout);
    }
  }
});
