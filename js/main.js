/**
 * AI CONFERENCE — Main JavaScript
 * Handles: animations, navigation, search, theme toggle, ToC, charts, progress bar, mobile menu
 */

(function () {
    'use strict';

    // ========================================
    // DOM ELEMENTS
    // ========================================
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    const progressBar = document.getElementById('progressBar');
    const backToTop = document.getElementById('backToTop');
    const themeToggle = document.getElementById('themeToggle');
    const searchToggle = document.getElementById('searchToggle');
    const searchOverlay = document.getElementById('searchOverlay');
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    const searchClose = document.getElementById('searchClose');
    const tocToggle = document.getElementById('tocToggle');
    const tocSidebar = document.getElementById('tocSidebar');
    const tocNav = document.getElementById('tocNav');
    const tocClose = document.getElementById('tocClose');
    const tocOverlay = document.getElementById('tocOverlay');
    const heroParticles = document.getElementById('heroParticles');
    const newsletterForm = document.getElementById('newsletterForm');

    // ========================================
    // THEME TOGGLE
    // ========================================
    function initTheme() {
        const savedTheme = localStorage.getItem('ai-conf-theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        updateThemeIcon(savedTheme);

        themeToggle.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('ai-conf-theme', next);
            updateThemeIcon(next);
        });
    }

    function updateThemeIcon(theme) {
        const icon = themeToggle.querySelector('i');
        if (theme === 'dark') {
            icon.className = 'fas fa-sun';
        } else {
            icon.className = 'fas fa-moon';
        }
    }

    // ========================================
    // MOBILE NAVIGATION
    // ========================================
    function initMobileNav() {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close mobile menu on link click
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }

    // ========================================
    // NAVBAR SCROLL EFFECT
    // ========================================
    function initNavbarScroll() {
        let lastScroll = 0;

        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;

            if (scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }

            lastScroll = scrollY;
        });
    }

    // ========================================
    // PROGRESS BAR
    // ========================================
    function initProgressBar() {
        window.addEventListener('scroll', () => {
            const winScroll = document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
            progressBar.style.width = scrolled + '%';
        });
    }

    // ========================================
    // BACK TO TOP
    // ========================================
    function initBackToTop() {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 600) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        });

        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ========================================
    // SCROLL REVEAL ANIMATIONS
    // ========================================
    function initScrollReveal() {
        const revealElements = document.querySelectorAll('.reveal');

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.15,
                rootMargin: '0px 0px -50px 0px',
            }
        );

        revealElements.forEach((el) => observer.observe(el));
    }

    // ========================================
    // ACTIVE NAV LINK
    // ========================================
    function initActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = entry.target.getAttribute('id');
                        navLinks.querySelectorAll('a').forEach((link) => {
                            link.classList.toggle('active', link.getAttribute('href') === '#' + id);
                        });
                        // Also update ToC
                        tocNav.querySelectorAll('a').forEach((link) => {
                            link.classList.toggle('active', link.getAttribute('href') === '#' + id);
                        });
                    }
                });
            },
            { threshold: 0.3 }
        );

        sections.forEach((sec) => observer.observe(sec));
    }

    // ========================================
    // TABLE OF CONTENTS
    // ========================================
    function initToc() {
        const sections = document.querySelectorAll('section[id]');
        const fragment = document.createDocumentFragment();

        sections.forEach((section) => {
            const id = section.getAttribute('id');
            const titleEl = section.querySelector('h2');
            if (!titleEl) return;
            const title = titleEl.textContent;

            const a = document.createElement('a');
            a.href = '#' + id;
            a.textContent = title;
            a.addEventListener('click', (e) => {
                e.preventDefault();
                document.querySelector(a.getAttribute('href')).scrollIntoView({ behavior: 'smooth' });
                closeToc();
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            });
            fragment.appendChild(a);
        });

        tocNav.appendChild(fragment);

        tocToggle.addEventListener('click', openToc);
        tocClose.addEventListener('click', closeToc);
        tocOverlay.addEventListener('click', closeToc);

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeToc();
                closeSearch();
            }
        });
    }

    function openToc() {
        tocSidebar.classList.add('active');
        tocOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeToc() {
        tocSidebar.classList.remove('active');
        tocOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    // ========================================
    // SEARCH
    // ========================================
    let searchIndex = [];

    function buildSearchIndex() {
        const sections = document.querySelectorAll('section[id]');
        searchIndex = [];

        sections.forEach((section) => {
            const id = section.getAttribute('id');
            const titleEl = section.querySelector('h2');
            const title = titleEl ? titleEl.textContent : '';
            const paragraphs = section.querySelectorAll('p, li');
            paragraphs.forEach((p) => {
                const text = p.textContent.trim();
                if (text.length > 20) {
                    searchIndex.push({ id, title, text });
                }
            });
        });
    }

    function searchContent(query) {
        if (!query || query.length < 2) {
            searchResults.innerHTML = '';
            return;
        }

        const lowerQuery = query.toLowerCase();
        const results = [];

        searchIndex.forEach((item) => {
            const textLower = item.text.toLowerCase();
            const titleLower = item.title.toLowerCase();
            if (textLower.includes(lowerQuery) || titleLower.includes(lowerQuery)) {
                // Avoid duplicates from same section
                if (!results.find((r) => r.id === item.id)) {
                    results.push(item);
                }
            }
        });

        renderSearchResults(results.slice(0, 10), query);
    }

    function renderSearchResults(results, query) {
        if (results.length === 0) {
            searchResults.innerHTML =
                '<div class="search-no-results">No results found for "' +
                escapeHtml(query) +
                '"</div>';
            return;
        }

        const fragment = document.createDocumentFragment();
        results.forEach((result) => {
            const div = document.createElement('div');
            div.className = 'search-result-item';
            div.innerHTML =
                '<h4>' +
                highlightText(result.title, query) +
                '</h4><p>' +
                highlightText(truncateText(result.text, 150), query) +
                '</p>';

            div.addEventListener('click', () => {
                closeSearch();
                document.getElementById(result.id).scrollIntoView({ behavior: 'smooth' });
            });

            fragment.appendChild(div);
        });

        searchResults.innerHTML = '';
        searchResults.appendChild(fragment);

        // Keyboard navigation
        const items = searchResults.querySelectorAll('.search-result-item');
        let activeIndex = -1;

        searchInput.addEventListener('keydown', function handler(e) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                activeIndex = Math.min(activeIndex + 1, items.length - 1);
                updateActiveItem(items, activeIndex);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                activeIndex = Math.max(activeIndex - 1, -1);
                updateActiveItem(items, activeIndex);
            } else if (e.key === 'Enter' && activeIndex >= 0) {
                e.preventDefault();
                items[activeIndex].click();
            }
        });
    }

    function updateActiveItem(items, index) {
        items.forEach((item) => item.classList.remove('active'));
        if (index >= 0 && index < items.length) {
            items[index].classList.add('active');
            items[index].scrollIntoView({ block: 'nearest' });
        }
    }

    function highlightText(text, query) {
        const regex = new RegExp('(' + escapeRegex(query) + ')', 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }

    function truncateText(text, maxLen) {
        return text.length > maxLen ? text.slice(0, maxLen) + '...' : text;
    }

    function escapeRegex(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function initSearch() {
        buildSearchIndex();

        searchToggle.addEventListener('click', () => {
            searchOverlay.classList.add('active');
            searchInput.focus();
            document.body.style.overflow = 'hidden';
        });

        searchClose.addEventListener('click', closeSearch);

        searchOverlay.addEventListener('click', (e) => {
            if (e.target === searchOverlay) {
                closeSearch();
            }
        });

        searchInput.addEventListener('input', () => {
            searchContent(searchInput.value.trim());
        });
    }

    function closeSearch() {
        searchOverlay.classList.remove('active');
        searchInput.value = '';
        searchResults.innerHTML = '';
        document.body.style.overflow = '';
    }

    // ========================================
    // HERO PARTICLES
    // ========================================
    function initHeroParticles() {
        const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#60a5fa', '#a78bfa'];
        const fragment = document.createDocumentFragment();

        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            const size = Math.random() * 6 + 2;
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            particle.style.background = colors[Math.floor(Math.random() * colors.length)];
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 6 + 's';
            particle.style.animationDuration = (Math.random() * 6 + 4) + 's';
            fragment.appendChild(particle);
        }

        heroParticles.appendChild(fragment);
    }

    // ========================================
    // COUNTER ANIMATION
    // ========================================
    function initCounters() {
        const statNumbers = document.querySelectorAll('.stat-number[data-count]');

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const el = entry.target;
                        const target = parseFloat(el.getAttribute('data-count'));
                        animateCounter(el, target);
                        observer.unobserve(el);
                    }
                });
            },
            { threshold: 0.5 }
        );

        statNumbers.forEach((el) => observer.observe(el));
    }

    function animateCounter(el, target) {
        const duration = 2000;
        const startTime = performance.now();
        const isInt = Number.isInteger(target);

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = target * eased;

            el.textContent = isInt
                ? Math.floor(current).toLocaleString()
                : current.toFixed(1).replace('.', ',');
            el.textContent += '';

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = isInt ? target.toLocaleString() : target.toFixed(1).replace('.', ',');
            }
        }

        requestAnimationFrame(update);
    }

    // ========================================
    // CHARTS
    // ========================================
    function initCharts() {
        // Only draw charts when they become visible
        const chartObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const canvasId = entry.target.id;
                        if (canvasId === 'scalingCanvas') {
                            drawScalingChart(entry.target);
                        } else if (canvasId === 'economicChart') {
                            drawEconomicChart(entry.target);
                        }
                        chartObserver.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.3 }
        );

        const scalingCanvas = document.getElementById('scalingCanvas');
        const economicCanvas = document.getElementById('economicChart');
        if (scalingCanvas) chartObserver.observe(scalingCanvas);
        if (economicCanvas) chartObserver.observe(economicCanvas);
    }

    function drawScalingChart(canvas) {
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = 150 * dpr;
        canvas.style.width = rect.width + 'px';
        canvas.style.height = '150px';
        ctx.scale(dpr, dpr);

        const w = rect.width;
        const h = 150;
        const padding = { top: 10, right: 20, bottom: 30, left: 50 };
        const chartW = w - padding.left - padding.right;
        const chartH = h - padding.top - padding.bottom;

        // Data
        const data = [
            { x: 0, y: 10 },
            { x: 1, y: 12 },
            { x: 2, y: 18 },
            { x: 3, y: 30 },
            { x: 4, y: 55 },
            { x: 5, y: 80 },
        ];
        const labels = ['1M', '10M', '100M', '1B', '10B', '100B+'];
        const maxY = 100;

        // Draw grid lines
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-border').trim() || '#e2e8f0';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
            const y = padding.top + (chartH / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(w - padding.right, y);
            ctx.stroke();
        }

        // Draw Y labels
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-text-muted').trim() || '#94a3b8';
        ctx.font = '10px Inter, sans-serif';
        ctx.textAlign = 'right';
        for (let i = 0; i <= 4; i++) {
            const val = Math.round(maxY - (maxY / 4) * i);
            const y = padding.top + (chartH / 4) * i + 3;
            ctx.fillText(val, padding.left - 8, y);
        }

        // Draw line
        ctx.beginPath();
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        const points = data.map((d, i) => ({
            x: padding.left + (chartW / (data.length - 1)) * i,
            y: padding.top + chartH - (d.y / maxY) * chartH,
        }));

        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) {
            const cp1x = points[i - 1].x + (points[i].x - points[i - 1].x) / 3;
            const cp2x = points[i].x - (points[i].x - points[i - 1].x) / 3;
            ctx.bezierCurveTo(cp1x, points[i - 1].y, cp2x, points[i].y, points[i].x, points[i].y);
        }
        ctx.stroke();

        // Fill area
        ctx.lineTo(points[points.length - 1].x, padding.top + chartH);
        ctx.lineTo(points[0].x, padding.top + chartH);
        ctx.closePath();
        const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH);
        gradient.addColorStop(0, 'rgba(59,130,246,0.2)');
        gradient.addColorStop(1, 'rgba(59,130,246,0.0)');
        ctx.fillStyle = gradient;
        ctx.fill();

        // Draw dots
        points.forEach((p) => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#3b82f6';
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
        });

        // Draw X labels
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-text-muted').trim() || '#94a3b8';
        ctx.textAlign = 'center';
        points.forEach((p, i) => {
            ctx.fillText(labels[i], p.x, padding.top + chartH + 16);
        });

        // Title
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-text-secondary').trim() || '#475569';
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Performance vs Parameters', w / 2, padding.top - 2);
    }

    function drawEconomicChart(canvas) {
        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = 250 * dpr;
        canvas.style.width = rect.width + 'px';
        canvas.style.height = '250px';
        ctx.scale(dpr, dpr);

        const w = rect.width;
        const h = 250;
        const padding = { top: 30, right: 30, bottom: 50, left: 55 };
        const chartW = w - padding.left - padding.right;
        const chartH = h - padding.top - padding.bottom;

        const data = [
            { label: 'China', value: 7.0, color: '#ef4444' },
            { label: 'North\nAmerica', value: 3.7, color: '#3b82f6' },
            { label: 'Europe', value: 2.4, color: '#8b5cf6' },
            { label: 'Asia\nPacific', value: 1.2, color: '#f59e0b' },
            { label: 'Rest of\nthe World', value: 1.4, color: '#10b981' },
        ];
        const maxValue = 8;
        const barWidth = Math.min(60, chartW / data.length - 30);
        const gap = chartW / data.length;

        // Grid
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-border').trim() || '#e2e8f0';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
            const y = padding.top + (chartH / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(w - padding.right, y);
            ctx.stroke();
        }

        // Y labels
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-text-muted').trim() || '#94a3b8';
        ctx.font = '11px Inter, sans-serif';
        ctx.textAlign = 'right';
        for (let i = 0; i <= 4; i++) {
            const val = ((maxValue / 4) * (4 - i)).toFixed(1) + ' T$';
            ctx.fillText(val, padding.left - 8, padding.top + (chartH / 4) * i + 4);
        }

        // Bars
        data.forEach((d, i) => {
            const barH = (d.value / maxValue) * chartH;
            const x = padding.left + gap * i + (gap - barWidth) / 2;
            const y = padding.top + chartH - barH;

            // Bar gradient
            const grad = ctx.createLinearGradient(x, y, x, padding.top + chartH);
            grad.addColorStop(0, d.color);
            grad.addColorStop(1, d.color + '40');
            ctx.fillStyle = grad;

            // Rounded top bar
            const radius = 6;
            ctx.beginPath();
            ctx.moveTo(x + radius, y);
            ctx.lineTo(x + barWidth - radius, y);
            ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + radius);
            ctx.lineTo(x + barWidth, padding.top + chartH);
            ctx.lineTo(x, padding.top + chartH);
            ctx.lineTo(x, y + radius);
            ctx.quadraticCurveTo(x, y, x + radius, y);
            ctx.closePath();
            ctx.fill();

            // Value on top
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-text').trim() || '#0f172a';
            ctx.font = 'bold 12px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(d.value.toFixed(1) + ' T$', x + barWidth / 2, y - 8);

            // Label
            const labelLines = d.label.split('\n');
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-text-secondary').trim() || '#475569';
            ctx.font = '11px Inter, sans-serif';
            labelLines.forEach((line, li) => {
                ctx.fillText(line, x + barWidth / 2, padding.top + chartH + 16 + li * 14);
            });
        });

        // Title
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-text-secondary').trim() || '#475569';
        ctx.font = '12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Contribution to GDP (trillions $)', w / 2, 16);
    }

    // Redraw charts on resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            const scalingCanvas = document.getElementById('scalingCanvas');
            const economicCanvas = document.getElementById('economicChart');
            if (scalingCanvas && isVisible(scalingCanvas)) drawScalingChart(scalingCanvas);
            if (economicCanvas && isVisible(economicCanvas)) drawEconomicChart(economicCanvas);
        }, 250);
    });

    function isVisible(el) {
        const rect = el.getBoundingClientRect();
        return rect.top < window.innerHeight && rect.bottom > 0;
    }

    // ========================================
    // NEWSLETTER FORM
    // ========================================
    function initNewsletter() {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = newsletterForm.querySelector('input');
            const email = input.value.trim();

            if (email && isValidEmail(email)) {
                // Simulate subscription
                const btn = newsletterForm.querySelector('button');
                const originalHTML = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check"></i>';
                btn.style.background = 'var(--color-success)';
                input.disabled = true;
                input.value = '';

                setTimeout(() => {
                    btn.innerHTML = originalHTML;
                    btn.style.background = '';
                    input.disabled = false;
                }, 2000);
            }
        });
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // ========================================
    // SMOOTH SCROLL FOR NAV LINKS (non-ToC)
    // ========================================
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', function (e) {
                // Skip if already handled by ToC
                if (this.closest('#tocNav')) return;

                const href = this.getAttribute('href');
                if (href === '#') return;

                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    }

    // ========================================
    // PARALLAX ON HERO (subtle)
    // ========================================
    function initParallax() {
        window.addEventListener('scroll', () => {
            const hero = document.querySelector('.hero-section');
            if (!hero) return;
            const scrollY = window.scrollY;
            const heroHeight = hero.offsetHeight;
            if (scrollY <= heroHeight) {
                const grids = hero.querySelector('.hero-grid');
                if (grids) {
                    grids.style.transform = 'translateY(' + scrollY * 0.3 + 'px)';
                }
            }
        });
    }

    // ========================================
    // INITIALIZATION
    // ========================================
    function init() {
        initTheme();
        initMobileNav();
        initNavbarScroll();
        initProgressBar();
        initBackToTop();
        initScrollReveal();
        initActiveNavLink();
        initToc();
        initSearch();
        initHeroParticles();
        initCounters();
        initCharts();
        initNewsletter();
        initSmoothScroll();
        initParallax();

        console.log('%c🚀 AI Conf %c— Site ready',
            'font-weight:bold;color:#3b82f6;font-size:1.2em;',
            'color:#64748b;');
    }

    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
