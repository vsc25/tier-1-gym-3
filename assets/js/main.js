/* ============================================
   CROSSCLOUDAI GYM T1 - MAIN.JS
   Pill Navbar, Scroll-to-Top, Smooth Scroll, Section Reveal
   ============================================ */

(function() {
    'use strict';

    // ============================================
    // PILL NAVBAR - Scroll-Lift Behavior
    // ============================================
    const pillNav = document.querySelector('.pill-nav');
    const pillToggle = document.querySelector('.pill-toggle');
    const pillLinks = document.querySelector('.pill-links');

    if (pillNav) {
        let lastScroll = 0;

        function handleNavScroll() {
            const currentScroll = window.pageYOffset || document.documentElement.scrollTop;

            // Scroll-lift: past 80px
            if (currentScroll > 80) {
                pillNav.classList.add('scrolled');
            } else {
                pillNav.classList.remove('scrolled');
            }

            lastScroll = currentScroll;
        }

        window.addEventListener('scroll', handleNavScroll, { passive: true });
        handleNavScroll(); // Initial check
    }

    // Mobile pill nav toggle
    if (pillToggle && pillLinks) {
        pillToggle.addEventListener('click', function() {
            const isExpanded = pillLinks.classList.toggle('active');
            this.setAttribute('aria-expanded', isExpanded);
            pillToggle.querySelector('i').classList.toggle('fa-bars');
            pillToggle.querySelector('i').classList.toggle('fa-times');
        });

        // Close menu when clicking a link
        pillLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                pillLinks.classList.remove('active');
                pillToggle.setAttribute('aria-expanded', 'false');
                pillToggle.querySelector('i').classList.add('fa-bars');
                pillToggle.querySelector('i').classList.remove('fa-times');
            });
        });

        // Close on outside click
        document.addEventListener('click', function(e) {
            if (!pillNav.contains(e.target) && pillLinks.classList.contains('active')) {
                pillLinks.classList.remove('active');
                pillToggle.setAttribute('aria-expanded', 'false');
                pillToggle.querySelector('i').classList.add('fa-bars');
                pillToggle.querySelector('i').classList.remove('fa-times');
            }
        });
    }

    // Set aria-current on active nav link
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.pill-links a').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.setAttribute('aria-current', 'page');
        }
    });

    // ============================================
    // SCROLL-TO-TOP BUTTON
    // Positioned on LEFT side (opposite of AI widget)
    // ============================================
    const scrollTopBtn = document.querySelector('.scroll-to-top');

    if (scrollTopBtn) {
        function toggleScrollTop() {
            const scrollY = window.pageYOffset || document.documentElement.scrollTop;
            if (scrollY > 300) {
                scrollTopBtn.classList.add('visible');
            } else {
                scrollTopBtn.classList.remove('visible');
            }
        }

        window.addEventListener('scroll', toggleScrollTop, { passive: true });

        scrollTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // ============================================
    // SMOOTH SCROLL for anchor links
    // ============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                const navHeight = pillNav ? pillNav.offsetHeight + 20 : 80;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ============================================
    // SECTION REVEAL ON SCROLL
    // ============================================
    const revealElements = document.querySelectorAll('.reveal');

    if (revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        revealElements.forEach(el => revealObserver.observe(el));
    }

    // ============================================
    // TRUST BAR COUNTER ANIMATION
    // ============================================
    const trustNumbers = document.querySelectorAll('.trust-number[data-count]');

    if (trustNumbers.length > 0) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const target = parseInt(el.getAttribute('data-count'));
                    const suffix = el.getAttribute('data-suffix') || '';
                    const duration = 2000;
                    const startTime = performance.now();

                    function updateCounter(currentTime) {
                        const elapsed = currentTime - startTime;
                        const progress = Math.min(elapsed / duration, 1);

                        // Ease out quad
                        const easeProgress = 1 - (1 - progress) * (1 - progress);
                        const current = Math.floor(easeProgress * target);

                        el.textContent = current.toLocaleString() + suffix;

                        if (progress < 1) {
                            requestAnimationFrame(updateCounter);
                        } else {
                            el.textContent = target.toLocaleString() + suffix;
                        }
                    }

                    requestAnimationFrame(updateCounter);
                    counterObserver.unobserve(el);
                }
            });
        }, { threshold: 0.5 });

        trustNumbers.forEach(el => counterObserver.observe(el));
    }

    // ============================================
    // LAZY LOADING IMAGES
    // ============================================
    const lazyImages = document.querySelectorAll('img[data-src]');

    if (lazyImages.length > 0 && 'IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    img.addEventListener('load', () => img.removeAttribute('data-src'));
                    imageObserver.unobserve(img);
                }
            });
        }, { rootMargin: '50px' });

        lazyImages.forEach(img => imageObserver.observe(img));
    }

    // ============================================
    // KEYBOARD NAVIGATION ENHANCEMENTS
    // ============================================
    document.addEventListener('keydown', function(e) {
        // Escape closes mobile nav
        if (e.key === 'Escape' && pillLinks && pillLinks.classList.contains('active')) {
            pillLinks.classList.remove('active');
            pillToggle.setAttribute('aria-expanded', 'false');
            pillToggle.querySelector('i').classList.add('fa-bars');
            pillToggle.querySelector('i').classList.remove('fa-times');
            pillToggle.focus();
        }
    });

    // ============================================
    // PARALLAX EFFECT - Hero & Page Headers
    // Replaces broken CSS background-attachment:fixed
    // (will-change:transform + fixed = broken; overflow:hidden + fixed = broken; iOS = no support)
    // JS transform:translateY is the reliable cross-browser fix.
    // ============================================
    const heroBg = document.querySelector('.hero-bg');
    const pageHeaders = document.querySelectorAll('.page-header');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reducedMotion && (heroBg || pageHeaders.length > 0)) {
        let rafPending = false;

        function updateParallax() {
            const scrollY = window.pageYOffset;

            // Index page: move the .hero-bg div
            // top:-30% + height:160% gives 30% of section height as parallax room.
            // translateY(scrollY * 0.3) lags the bg at 30% of scroll speed - visible parallax.
            if (heroBg) {
                heroBg.style.transform = 'translateY(' + (scrollY * 0.3) + 'px)';
            }

            // Sub-pages: drive the ::before via a CSS custom property
            // (pseudo-elements cannot be targeted directly in JS)
            if (pageHeaders.length > 0) {
                pageHeaders.forEach(function(header) {
                    header.style.setProperty('--parallax-offset', (scrollY * 0.3) + 'px');
                });
            }

            rafPending = false;
        }

        // Throttle to one rAF per frame for 60fps
        window.addEventListener('scroll', function() {
            if (!rafPending) {
                rafPending = true;
                requestAnimationFrame(updateParallax);
            }
        }, { passive: true });

        // Set initial position on load
        updateParallax();
    }

    console.log('Gym T1 main.js loaded successfully');
})();
