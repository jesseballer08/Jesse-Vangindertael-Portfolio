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
});
