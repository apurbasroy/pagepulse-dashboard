/* ============================================
   PagePulse — app.js
   Dark mode, counters, tabs, scroll animations
   ============================================ */

(function () {
  'use strict';

  /* --------------------------------------------------
     1. THEME TOGGLE (Dark / Light mode)
  -------------------------------------------------- */
  const themeToggle = document.getElementById('themeToggle');
  const html = document.documentElement;

  // Persist preference across sessions
  const savedTheme = localStorage.getItem('pagepulse-theme') || 'light';
  applyTheme(savedTheme);

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
    localStorage.setItem('pagepulse-theme', theme);
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const current = html.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* --------------------------------------------------
     2. MOBILE HAMBURGER MENU
  -------------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });

    // Close menu on outside click
    document.addEventListener('click', function (e) {
      if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* --------------------------------------------------
     3. SMOOTH SCROLL (for browsers that don't support CSS smooth scroll)
  -------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 64; // navbar height (matches CSS .navbar height: 64px)
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* --------------------------------------------------
     4. INTERSECTION OBSERVER — Scroll Reveal Animations
  -------------------------------------------------- */
  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach(function (el) {
    revealObserver.observe(el);
  });

  /* --------------------------------------------------
     5. ANIMATED COUNTERS
  -------------------------------------------------- */
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1800;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  const counterObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && entry.target.hasAttribute('data-count')) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll('[data-count]').forEach(function (el) {
    counterObserver.observe(el);
  });

  /* --------------------------------------------------
     6. CSS BAR CHART ANIMATION
  -------------------------------------------------- */
  const barObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.bar-fill').forEach(function (bar) {
            const targetWidth = bar.getAttribute('data-width') + '%';
            // Slight delay for stagger effect
            setTimeout(function () {
              bar.style.width = targetWidth;
            }, 100);
          });
          barObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  const barChart = document.querySelector('.bar-chart');
  if (barChart) barObserver.observe(barChart);

  /* --------------------------------------------------
     7. TAB SWITCHING
  -------------------------------------------------- */
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const targetTab = this.getAttribute('data-tab');

      // Update buttons
      tabButtons.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      this.classList.add('active');
      this.setAttribute('aria-selected', 'true');

      // Update panels
      tabPanels.forEach(function (panel) {
        panel.classList.remove('active');
      });

      const targetPanel = document.getElementById('panel-' + targetTab);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
    });

    // Keyboard navigation for tabs
    btn.addEventListener('keydown', function (e) {
      const tabs = Array.from(tabButtons);
      const index = tabs.indexOf(this);
      let newIndex = index;

      if (e.key === 'ArrowRight') {
        newIndex = (index + 1) % tabs.length;
      } else if (e.key === 'ArrowLeft') {
        newIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (e.key === 'Home') {
        newIndex = 0;
      } else if (e.key === 'End') {
        newIndex = tabs.length - 1;
      } else {
        return;
      }

      e.preventDefault();
      tabs[newIndex].focus();
      tabs[newIndex].click();
    });
  });

  /* --------------------------------------------------
     8. NAVBAR — Active link highlight on scroll
  -------------------------------------------------- */
  const sections = document.querySelectorAll('section[id]');
  const navLinkEls = document.querySelectorAll('.nav-links a');

  const navObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinkEls.forEach(function (link) {
            link.classList.remove('active-nav');
            if (link.getAttribute('href') === '#' + id) {
              link.classList.add('active-nav');
            }
          });
        }
      });
    },
    { threshold: 0.4 }
  );

  sections.forEach(function (section) {
    navObserver.observe(section);
  });

  // Add active-nav style dynamically
  const style = document.createElement('style');
  style.textContent = '.nav-links a.active-nav { color: var(--primary); font-weight: 600; }';
  document.head.appendChild(style);

  /* --------------------------------------------------
     9. NAVBAR — Scroll shadow
  -------------------------------------------------- */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 20) {
        navbar.style.boxShadow = '0 4px 24px rgba(0,0,0,0.12)';
      } else {
        navbar.style.boxShadow = 'none';
      }
    }, { passive: true });
  }

  /* --------------------------------------------------
     10. FEEDBACK FEED FILTER PILLS
  -------------------------------------------------- */
  const filterPills = document.querySelectorAll('.filter-pill');
  const feedCards = document.querySelectorAll('.feed-card');
  const feedNoResults = document.getElementById('feedNoResults');

  function applyFeedFilter(activeFilter) {
    var visibleCount = 0;

    feedCards.forEach(function (card) {
      var sentiment = card.getAttribute('data-sentiment');
      var source = card.getAttribute('data-source');
      var show = false;

      if (activeFilter === 'all') {
        show = true;
      } else if (activeFilter === 'pain' && sentiment === 'pain') {
        show = true;
      } else if (activeFilter === 'feature' && sentiment === 'feature') {
        show = true;
      } else if (activeFilter === 'positive' && sentiment === 'positive') {
        show = true;
      } else if (source === activeFilter) {
        show = true;
      }

      if (show) {
        card.classList.remove('feed-hidden');
        visibleCount++;
      } else {
        card.classList.add('feed-hidden');
      }
    });

    if (feedNoResults) {
      feedNoResults.style.display = visibleCount === 0 ? 'block' : 'none';
    }
  }

  filterPills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      filterPills.forEach(function (p) { p.classList.remove('active'); });
      this.classList.add('active');
      applyFeedFilter(this.getAttribute('data-filter'));
    });
  });

})();
