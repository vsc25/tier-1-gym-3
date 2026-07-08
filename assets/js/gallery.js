/* ============================================
   CROSSCLOUDAI GYM T1 - GALLERY.JS
   Lightbox2 Initialization + Gallery Grid
   ============================================ */

(function() {
    'use strict';

    // ============================================
    // LIGHTBOX2 INITIALIZATION
    // ============================================
    document.addEventListener('DOMContentLoaded', function() {

        // Check if Lightbox2 is loaded
        if (typeof lightbox !== 'undefined') {
            lightbox.option({
                'resizeDuration': 300,
                'wrapAround': true,
                'albumLabel': 'Image %1 of %2',
                'fadeDuration': 300,
                'imageFadeDuration': 300,
                'disableScrolling': true,
                'fitImagesInViewport': true,
                'maxWidth': 1200,
                'maxHeight': 900,
                'positionFromTop': 80,
                'showImageNumberLabel': true
            });
        }

        // ============================================
        // GALLERY FILTER
        // ============================================
        const filterBtns = document.querySelectorAll('.gallery-filter-btn');
        const galleryItems = document.querySelectorAll('.gallery-item');

        if (filterBtns.length > 0) {
            filterBtns.forEach(btn => {
                btn.addEventListener('click', function() {
                    const filter = this.dataset.filter;

                    // Update active state
                    filterBtns.forEach(b => b.classList.remove('active'));
                    this.classList.add('active');

                    // Filter items
                    galleryItems.forEach(item => {
                        const category = item.dataset.category;

                        if (filter === 'all' || category === filter) {
                            item.style.display = 'block';
                            item.style.opacity = '0';
                            item.style.transform = 'scale(0.9)';

                            setTimeout(() => {
                                item.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                                item.style.opacity = '1';
                                item.style.transform = 'scale(1)';
                            }, 50);
                        } else {
                            item.style.opacity = '0';
                            item.style.transform = 'scale(0.9)';
                            setTimeout(() => {
                                item.style.display = 'none';
                            }, 300);
                        }
                    });
                });
            });
        }

        // ============================================
        // LAZY LOAD GALLERY IMAGES
        // ============================================
        const galleryImages = document.querySelectorAll('.gallery-item img[data-src]');

        if ('IntersectionObserver' in window && galleryImages.length > 0) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        const src = img.dataset.src;

                        if (src) {
                            const tempImg = new Image();
                            tempImg.onload = function() {
                                img.src = src;
                                img.removeAttribute('data-src');
                                img.classList.add('loaded');
                            };
                            tempImg.src = src;
                        }

                        imageObserver.unobserve(img);
                    }
                });
            }, {
                rootMargin: '100px',
                threshold: 0.1
            });

            galleryImages.forEach(img => imageObserver.observe(img));
        }

        // ============================================
        // GALLERY MASONRY LAYOUT (CSS Grid fallback)
        // ============================================
        function adjustGalleryLayout() {
            const grid = document.querySelector('.gallery-grid');
            if (!grid) return;

            // CSS Grid handles most, but we can add any JS adjustments here
            const items = grid.querySelectorAll('.gallery-item');
            items.forEach((item, index) => {
                item.style.animationDelay = `${index * 0.05}s`;
            });
        }

        adjustGalleryLayout();

        console.log('Gym T1 gallery.js loaded successfully');
    });
})();
