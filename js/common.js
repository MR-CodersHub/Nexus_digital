/* =========================================
   common.js — Shared across all pages
   ========================================= */

'use strict';

// Early direction apply to prevent layout flicker
(function () {
    try {
        const savedDir = localStorage.getItem('ndDir') || 'ltr';
        document.documentElement.setAttribute('dir', savedDir);
    } catch (e) {}
})();

// Safe localStorage wrappers to prevent exceptions when blocked
function safeGet(key) {
    try {
        return localStorage.getItem(key);
    } catch (e) {
        return null;
    }
}

function safeSet(key, value) {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch (e) {
        return false;
    }
}

/* ── 1. Detect active nav page ── */
function setActiveNavPage() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        const href = link.getAttribute('href') || '';
        const linkPage = href.split('/').pop();
        link.classList.remove('active');
        if (linkPage === path || (path === '' && linkPage === 'index.html')) {
            link.classList.add('active');
            // Also highlight parent dropdown trigger if it exists
            const parentDropdown = link.closest('.nav-dropdown');
            if (parentDropdown) {
                parentDropdown.querySelector('.dropdown-trigger')?.classList.add('active');
            }
        }
    });
}

/* ── 1.5. Mobile Dropdowns ── */
function initDropdowns() {
    document.querySelectorAll('.nav-dropdown').forEach(dropdown => {
        const trigger = dropdown.querySelector('.dropdown-trigger');
        if (!trigger) return;
        trigger.addEventListener('click', e => {
            if (window.innerWidth <= 1024) {
                e.preventDefault();
                dropdown.classList.toggle('active');
            }
        });
    });
}

/* ── 2. Sticky Header ── */
function initStickyHeader() {
    const header = document.querySelector('.header');
    if (!header) return;
    let ticking = false;
    const onScroll = () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                header.classList.toggle('sticky', window.scrollY > 80);
                ticking = false;
            });
            ticking = true;
        }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
}

/* ── 3. Hamburger Menu ── */
function initHamburger() {
    const hamburger = document.getElementById('hamburger') || document.querySelector('.hamburger');
    const nav = document.getElementById('mainNav') || document.querySelector('.nav');
    if (!hamburger || !nav) return;

    // backdrop
    let overlay = document.getElementById('nav-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'nav-overlay';
        overlay.style.cssText = `
            display:none;position:fixed;inset:0;
            background:rgba(0,0,0,.5);backdrop-filter:blur(2px);
            z-index:999;opacity:0;transition:opacity .3s ease;
        `;
        document.body.appendChild(overlay);
    }

    function openNav() {
        hamburger.classList.add('active');
        nav.classList.add('active');
        overlay.style.display = 'block';
        requestAnimationFrame(() => overlay.style.opacity = '1');
        document.body.style.overflow = 'hidden';
    }

    function closeNav() {
        hamburger.classList.remove('active');
        nav.classList.remove('active');
        overlay.style.opacity = '0';
        setTimeout(() => overlay.style.display = 'none', 300);
        document.body.style.overflow = '';
    }

    hamburger.addEventListener('click', () =>
        nav.classList.contains('active') ? closeNav() : openNav()
    );
    overlay.addEventListener('click', closeNav);
    document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', closeNav));
    document.querySelectorAll('.mobile-nav-cta').forEach(b => b.addEventListener('click', closeNav));
}

/* ── 4. [Removed] refreshSharedStylesheets — was defeating HTTP caching on every load. CSS versioning is now handled by cache headers. ── */
function refreshSharedStylesheets() { /* no-op: preserved for call-site compatibility */ }

/* ── 5. Dark / Light Mode ── */

function initTheme() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;

    // Build the futuristic animated toggle capsule
    btn.className = 'theme-toggle-capsule';
    btn.innerHTML = `
        <div class="toggle-track">
            <div class="toggle-thumb">
                <i class="fa-solid fa-sun icon-sun"></i>
                <i class="fa-solid fa-moon icon-moon"></i>
            </div>
        </div>
    `;

    // NOTE: data-theme is already set by the inline script in <head> before
    // any CSS loads. We do NOT re-apply it here to avoid a style flash.

    btn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        safeSet('ndTheme', newTheme);
        window.dispatchEvent(new Event('themechange'));
    });
}

/* ── 5. Scroll Reveal ── */
function initScrollReveal() {
    const els = document.querySelectorAll('[data-reveal]');
    const obs = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('revealed');
                obs.unobserve(e.target);
            }
        });
    }, { threshold: 0.1 });
    els.forEach(el => obs.observe(el));
}

/* ── 6. Back to Top ── */
function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;
    let bttTicking = false;
    window.addEventListener('scroll', () => {
        if (!bttTicking) {
            requestAnimationFrame(() => {
                btn.classList.toggle('active', window.scrollY > 400);
                bttTicking = false;
            });
            bttTicking = true;
        }
    }, { passive: true });
    btn.addEventListener('click', e => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* ── 7. Animated Counters ── */
function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'));
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = Math.floor(current);
        if (current >= target) clearInterval(timer);
    }, 16);
}

function initCounters() {
    const wrappers = document.querySelectorAll('.counters-section');
    wrappers.forEach(wrap => {
        const obs = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) {
                wrap.querySelectorAll('.counter').forEach(animateCounter);
                obs.unobserve(wrap);
            }
        }, { threshold: 0.4 });
        obs.observe(wrap);
    });
}

/* ── 8. Progress / Skill Bars ── */
function initSkillBars() {
    const wrapper = document.querySelector('.skills-section');
    if (!wrapper) return;
    const obs = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) {
            wrapper.querySelectorAll('.skill-fill').forEach(bar => {
                const w = bar.getAttribute('data-width');
                setTimeout(() => bar.style.width = w, 150);
            });
            obs.unobserve(wrapper);
        }
    }, { threshold: 0.3 });
    obs.observe(wrapper);
}

/* ── 9. FAQ Accordion ── */
function initAccordion() {
    document.querySelectorAll('.accordion-item').forEach(item => {
        const header = item.querySelector('.accordion-header');
        if (!header) return;
        header.addEventListener('click', () => {
            const isOpen = item.classList.contains('active');
            document.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('active'));
            if (!isOpen) item.classList.add('active');
        });
    });
}

/* ── 10. Portfolio Filter ── */
function initPortfolioFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const items = document.querySelectorAll('.portfolio-item');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.getAttribute('data-filter');
            items.forEach(item => {
                const show = filter === 'all' || item.getAttribute('data-category') === filter;
                item.style.display = show ? 'block' : 'none';
                if (show) item.style.animation = 'fadeInUp .4s ease forwards';
            });
        });
    });
}

/* ── 11. Testimonial Slider ── */
function initSlider(sliderSelector) {
    const slides = document.querySelectorAll(`${sliderSelector} .testimonial-slide`);
    const dotsWrap = document.querySelector(`${sliderSelector} + .slider-dots`) ||
                     document.querySelector('.slider-dots');
    if (!slides.length) return;
    let cur = 0;
    let interval;

    if (dotsWrap) {
        slides.forEach((_, i) => {
            const d = document.createElement('span');
            d.className = 'dot' + (i === 0 ? ' active' : '');
            d.addEventListener('click', () => goTo(i));
            dotsWrap.appendChild(d);
        });
    }

    function goTo(idx) {
        slides[cur].classList.remove('active');
        dotsWrap && dotsWrap.querySelectorAll('.dot')[cur]?.classList.remove('active');
        cur = (idx + slides.length) % slides.length;
        slides[cur].classList.add('active');
        dotsWrap && dotsWrap.querySelectorAll('.dot')[cur]?.classList.add('active');
    }

    function start() { interval = setInterval(() => goTo(cur + 1), 5000); }
    function stop() { clearInterval(interval); }

    start();
    document.querySelector(sliderSelector)?.addEventListener('mouseenter', stop);
    document.querySelector(sliderSelector)?.addEventListener('mouseleave', start);
}

/* ── 12. Contact Form Validation ── */
function initContactForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener('submit', e => {
        e.preventDefault();
        let valid = true;
        form.querySelectorAll('[required]').forEach(field => {
            const group = field.closest('.form-group');
            if (!field.value.trim() ||
                (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value))) {
                group?.classList.add('error');
                valid = false;
            } else {
                group?.classList.remove('error');
            }
        });
        if (valid) {
            const btn = form.querySelector('button[type="submit"]');
            const msg = form.querySelector('.success-msg');
            if (btn) { btn.textContent = 'Sending…'; btn.disabled = true; }
            setTimeout(() => {
                form.reset();
                if (btn) { btn.innerHTML = 'Send Message <i class="fa-solid fa-paper-plane"></i>'; btn.disabled = false; }
                if (msg) { msg.style.display = 'block'; setTimeout(() => msg.style.display = 'none', 5000); }
            }, 1500);
        }
    });
    form.querySelectorAll('[required]').forEach(field => {
        field.addEventListener('input', () => field.closest('.form-group')?.classList.remove('error'));
    });
}

/* ── 13. Loader ── */
function initLoader() {
    const loader = document.querySelector('.loader');
    if (!loader) return;

    const hideLoader = () => {
        // Small delay so the loader doesn't flash on fast connections
        const delay = performance.now() < 300 ? 100 : 0;
        setTimeout(() => {
            loader.classList.add('loader--hidden');
            // Remove from DOM after transition completes
            setTimeout(() => { loader.style.display = 'none'; }, 300);
        }, delay);
    };

    if (document.readyState === 'complete') {
        hideLoader();
    } else {
        window.addEventListener('load', hideLoader, { once: true });
    }
}

/* ── 14. Newsletter ── */
function initNewsletter() {
    document.querySelectorAll('.newsletter-form').forEach(form => {
        form.addEventListener('submit', e => {
            e.preventDefault();
            const btn = form.querySelector('button');
            if (btn) { btn.innerHTML = '<i class="fa-solid fa-check"></i>'; btn.style.background = '#10b981'; }
            setTimeout(() => {
                form.reset();
                if (btn) { btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i>'; btn.style.background = ''; }
            }, 3000);
        });
    });
}

/* ── 15. [Moved to CSS] Scroll-reveal keyframes & [data-reveal] transitions are now
   defined in style.css to avoid a runtime style-inject flash. This IIFE is kept as
   a no-op for safety in case any external code references it. ── */
(function injectKf() { /* no-op: styles moved to style.css */ })();

/* ── 4.5. Profile / Account Dropdown Toggle ── */
function initProfileDropdown() {
    const toggleBtn = document.getElementById('profile-toggle');
    const dropdownMenu = document.getElementById('profileDropdown');
    if (!toggleBtn || !dropdownMenu) return;

    const updateMenuPosition = () => {
        if (!dropdownMenu.classList.contains('active')) return;

        const rect = toggleBtn.getBoundingClientRect();
        const menuWidth = Math.min(dropdownMenu.offsetWidth || 280, window.innerWidth - 24);
        const availableHeight = window.innerHeight - 24;
        const isRtl = document.documentElement.dir === 'rtl' || document.documentElement.getAttribute('dir') === 'rtl';
        const left = isRtl
            ? Math.max(12, Math.min(rect.left, window.innerWidth - menuWidth - 12))
            : Math.max(12, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12));
        const top = Math.max(12, Math.min(rect.bottom + 10, availableHeight - (dropdownMenu.offsetHeight || 0) - 12));

        dropdownMenu.style.position = 'fixed';
        dropdownMenu.style.top = `${top}px`;
        dropdownMenu.style.left = `${left}px`;
        dropdownMenu.style.right = 'auto';
        dropdownMenu.style.maxWidth = `${Math.min(320, window.innerWidth - 24)}px`;
    };

    toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !dropdownMenu.classList.contains('active');

        dropdownMenu.classList.toggle('active', willOpen);

        if (willOpen) {
            requestAnimationFrame(() => {
                updateMenuPosition();
            });
        }
    });

    document.addEventListener('click', (e) => {
        if (!toggleBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
            dropdownMenu.classList.remove('active');
        }
    });

    window.addEventListener('resize', () => {
        if (dropdownMenu.classList.contains('active')) {
            updateMenuPosition();
        }
    });

    window.addEventListener('scroll', () => {
        if (dropdownMenu.classList.contains('active')) {
            updateMenuPosition();
        }
    }, true);

    // Close on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            dropdownMenu.classList.remove('active');
        }
    });
}

/* ── 4.8. Layout Direction (LTR / RTL) ── */
function initDirection() {
    const savedDir = safeGet('ndDir') || 'ltr';
    document.documentElement.setAttribute('dir', savedDir);
    
    const updateRtlButtons = (dir) => {
        document.querySelectorAll('.rtl-toggle-btn').forEach(btn => {
            const badge = btn.querySelector('.rtl-badge');
            if (badge) {
                badge.textContent = dir === 'rtl' ? 'RTL' : 'LTR';
            } else {
                btn.textContent = dir === 'rtl' ? 'RTL' : 'LTR';
            }
            if (dir === 'rtl') {
                btn.classList.add('rtl-active');
            } else {
                btn.classList.remove('rtl-active');
            }
        });
    };

    // 1. Inject into standard headers
    const headerActions = document.querySelector('.header-actions');
    if (headerActions && !document.getElementById('rtl-toggle')) {
        const rtlBtn = document.createElement('button');
        rtlBtn.id = 'rtl-toggle';
        rtlBtn.className = 'theme-btn rtl-toggle-btn';
        rtlBtn.setAttribute('aria-label', 'Toggle Layout Direction');
        rtlBtn.innerHTML = `
            <i class="fa-solid fa-language"></i>
            <span class="rtl-badge" style="font-size:0.65rem; font-weight:700; margin-left:4px; text-transform:uppercase;">LTR</span>
        `;
        headerActions.insertBefore(rtlBtn, headerActions.firstChild);
    }

    // 2. Inject into dashboard headers
    const dashThemeToggle = document.getElementById('dash-theme-toggle');
    if (dashThemeToggle && !document.getElementById('rtl-toggle-dash')) {
        const parent = dashThemeToggle.parentElement;
        const rtlBtn = document.createElement('button');
        rtlBtn.id = 'rtl-toggle-dash';
        rtlBtn.className = 'btn btn-outline rtl-toggle-btn';
        rtlBtn.style.cssText = 'width:42px; height:42px; padding:0; border-radius:12px; display:flex; justify-content:center; align-items:center; font-size:0.75rem; font-weight:700; color:var(--text-main); cursor:pointer; text-transform:uppercase;';
        rtlBtn.innerHTML = savedDir === 'rtl' ? 'RTL' : 'LTR';
        parent.insertBefore(rtlBtn, dashThemeToggle);
    } 
    // 3. Inject next to profile menu on independent dashboards
    else if (!document.getElementById('rtl-toggle') && !document.getElementById('rtl-toggle-dash')) {
        const profileWrapper = document.querySelector('.profile-dropdown-wrapper');
        if (profileWrapper) {
            const parent = profileWrapper.parentElement;
            const rtlBtn = document.createElement('button');
            rtlBtn.id = 'rtl-toggle-dash';
            rtlBtn.className = 'btn btn-outline rtl-toggle-btn';
            rtlBtn.style.cssText = 'width:42px; height:42px; padding:0; border-radius:12px; display:flex; justify-content:center; align-items:center; font-size:0.75rem; font-weight:700; color:var(--text-main); cursor:pointer; text-transform:uppercase;';
            rtlBtn.innerHTML = savedDir === 'rtl' ? 'RTL' : 'LTR';
            parent.insertBefore(rtlBtn, profileWrapper);
        }
    }

    // 4. Inject floating controls capsule on auth split screens
    const authContainer = document.querySelector('.auth-container');
    if (authContainer && !document.getElementById('rtl-toggle-auth')) {
        const controls = document.createElement('div');
        controls.className = 'auth-floating-controls';
        controls.style.cssText = 'position:absolute; top:24px; right:24px; display:flex; gap:10px; z-index:1000;';
        
        const themeBtn = document.createElement('button');
        themeBtn.id = 'auth-theme-toggle';
        themeBtn.className = 'theme-btn';
        themeBtn.setAttribute('aria-label', 'Toggle Theme');
        themeBtn.style.cssText = 'width:36px; height:36px; border-radius:50%; display:flex; align-items:center; justify-content:center; cursor:pointer;';
        const curTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        themeBtn.innerHTML = curTheme === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
        
        const rtlBtn = document.createElement('button');
        rtlBtn.id = 'rtl-toggle-auth';
        rtlBtn.className = 'theme-btn rtl-toggle-btn';
        rtlBtn.setAttribute('aria-label', 'Toggle Layout Direction');
        rtlBtn.style.cssText = 'width:auto; padding:0 10px; border-radius:18px; display:inline-flex; align-items:center; justify-content:center; gap:4px; height:36px; cursor:pointer;';
        rtlBtn.innerHTML = `
            <i class="fa-solid fa-language"></i>
            <span class="rtl-badge" style="font-size:0.65rem; font-weight:700; text-transform:uppercase;">${savedDir === 'rtl' ? 'RTL' : 'LTR'}</span>
        `;
        
        controls.appendChild(rtlBtn);
        controls.appendChild(themeBtn);
        authContainer.appendChild(controls);
        
        themeBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            safeSet('ndTheme', newTheme);
            themeBtn.innerHTML = newTheme === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
        });
    }

    updateRtlButtons(savedDir);

    // Click handler with event delegation
    document.addEventListener('click', (e) => {
        const toggleBtn = e.target.closest('.rtl-toggle-btn');
        if (!toggleBtn) return;

        e.preventDefault();
        const currentDir = document.documentElement.getAttribute('dir') || 'ltr';
        const newDir = currentDir === 'ltr' ? 'rtl' : 'ltr';

        document.documentElement.setAttribute('dir', newDir);
        safeSet('ndDir', newDir);
        updateRtlButtons(newDir);

        window.dispatchEvent(new Event('dirchange'));
    });
}

/* ── 4.9. Mobile Hamburger Account Section Injection ── */
function initMobileAccountSection() {
    const nav = document.getElementById('nav') || document.querySelector('.nav');
    if (!nav) return;
    if (nav.querySelector('.mobile-account-section')) return;

    const accountSection = document.createElement('div');
    accountSection.className = 'mobile-account-section';
    accountSection.innerHTML = `
        <h4 class="mobile-account-title">Account</h4>
        <div class="mobile-account-links">
            <a href="login.html" class="dropdown-item"><i class="fa-solid fa-right-to-bracket"></i> Login</a>
            <a href="signup.html" class="dropdown-item"><i class="fa-solid fa-user-plus"></i> Sign Up</a>
            <div class="dropdown-menu-divider" style="margin: 8px 0; height: 1px; background: rgba(255,255,255,0.08);"></div>
            <a href="settings.html" class="dropdown-item"><i class="fa-solid fa-gear"></i> Account Settings</a>
            <a href="login.html" class="dropdown-item" style="color: #ef4444;"><i class="fa-solid fa-arrow-right-from-bracket"></i> Logout</a>
        </div>
    `;
    nav.appendChild(accountSection);

    // Close mobile nav when clicking any link inside the mobile account section
    accountSection.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
            const hamburger = document.getElementById('hamburger') || document.querySelector('.hamburger');
            if (hamburger && hamburger.classList.contains('active')) {
                hamburger.classList.remove('active');
                nav.classList.remove('active');
                const overlay = document.getElementById('nav-overlay');
                if (overlay) {
                    overlay.style.opacity = '0';
                    setTimeout(() => overlay.style.display = 'none', 300);
                }
                document.body.style.overflow = '';
            }
        });
    });
}

/* ── 4.9.5. Auth Toast Notification Manager ── */
function showAuthToast(message, type = 'success') {
    let container = document.getElementById('auth-toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'auth-toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `auth-toast ${type}`;

    const title = type.charAt(0).toUpperCase() + type.slice(1);
    const iconClass = type === 'success' ? 'fa-circle-check' : (type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info');

    toast.innerHTML = `
        <div class="auth-toast-icon">
            <i class="fa-solid ${iconClass}"></i>
        </div>
        <div class="auth-toast-content">
            <h4 class="auth-toast-title">${title}</h4>
            <p class="auth-toast-message">${message}</p>
        </div>
        <button class="auth-toast-close" aria-label="Close Notification">&times;</button>
    `;

    container.appendChild(toast);

    // Force reflow and show
    toast.offsetHeight;
    toast.classList.add('show');

    const closeBtn = toast.querySelector('.auth-toast-close');
    closeBtn.addEventListener('click', () => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    });

    setTimeout(() => {
        if (toast.parentNode) {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }
    }, 4000);
}

/* ── 4.9.6. Password Visibility Toggle ── */
function initPasswordVisibility() {
    const toggles = document.querySelectorAll('.password-toggle');
    toggles.forEach(toggle => {
        const wrapper = toggle.closest('.auth-input-wrapper');
        const input = wrapper ? wrapper.querySelector('input') : null;
        if (!input) return;

        toggle.addEventListener('click', () => {
            const isPassword = input.getAttribute('type') === 'password';
            input.setAttribute('type', isPassword ? 'text' : 'password');
            
            if (isPassword) {
                toggle.classList.remove('fa-eye');
                toggle.classList.add('fa-eye-slash');
            } else {
                toggle.classList.remove('fa-eye-slash');
                toggle.classList.add('fa-eye');
            }
        });
    });
}

/* ── 4.9.7. Forgot Password Link Verification ── */
function initForgotPassword() {
    const link = document.getElementById('forgot-password-link');
    if (!link) return;

    link.addEventListener('click', (e) => {
        e.preventDefault();
        
        const emailInput = document.getElementById('email');
        if (!emailInput) return;

        const email = emailInput.value.trim();
        
        if (!email) {
            showAuthToast('Please enter your work email to reset your password.', 'error');
            emailInput.focus();
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showAuthToast('Please enter a valid work email address.', 'error');
            emailInput.focus();
            return;
        }

        showAuthToast(`Password reset link sent to ${email}! Please check your inbox.`, 'success');
    });
}

/* ── 16. Graceful Image Loading Fallback ── */
(function initImageFallback() {
    window.addEventListener('error', function (e) {
        if (e.target && e.target.tagName === 'IMG') {
            if (!e.target.dataset.fallbackApplied) {
                e.target.dataset.fallbackApplied = 'true';
                e.target.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%231e293b"/><stop offset="100%" stop-color="%230f172a"/></linearGradient></defs><rect width="800" height="600" fill="url(%23g)"/><circle cx="400" cy="270" r="60" fill="%237c3aed" opacity="0.15"/><path d="M385 245 L425 270 L385 295 Z" fill="%237c3aed" opacity="0.6"/><text x="400" y="380" font-family="system-ui, -apple-system, sans-serif" font-weight="bold" font-size="22" fill="%2394a3b8" text-anchor="middle">Image Unavailable</text><text x="400" y="415" font-family="system-ui, -apple-system, sans-serif" font-size="15" fill="%2364748b" text-anchor="middle">NexusDigital Premium Services</text></svg>';
                e.target.classList.add('img-fallback-applied');
            }
        }
    }, true);
})();

/* ── 17. Premium Interactive Leaflet Map ── */
function initMap() {
    const mapContainer = document.getElementById('map');
    if (!mapContainer || typeof L === 'undefined') return;

    // Office coordinates mapping
    const offices = {
        nyc: { coords: [40.7465, -74.0014], title: "New York Headquarters", desc: "123 Digital Avenue, Chelsea, NY 10001" },
        london: { coords: [51.5246, -0.0802], title: "London Office", desc: "45 Innovation Way, Shoreditch, EC1A 1BB" },
        sg: { coords: [1.2789, 103.8543], title: "Singapore Hub", desc: "8 Marina Boulevard, Tower 1, 018981" }
    };

    // Initialize map centered at NYC Headquarters by default
    const map = L.map('map', {
        center: offices.nyc.coords,
        zoom: 14,
        zoomControl: true,
        attributionControl: false
    });

    // Dark & Light Map Tile Providers
    const darkTiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
    });

    const lightTiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
    });

    // Determine current theme
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    let activeTiles = currentTheme === 'dark' ? darkTiles : lightTiles;
    activeTiles.addTo(map);

    // Watch for themechange events
    window.addEventListener('themechange', () => {
        const theme = document.documentElement.getAttribute('data-theme') || 'dark';
        map.removeLayer(activeTiles);
        activeTiles = theme === 'dark' ? darkTiles : lightTiles;
        activeTiles.addTo(map);
    });

    // Custom marker icon design
    const customIcon = L.divIcon({
        className: 'custom-map-pin',
        html: `<div class="pin-pulse"></div><div class="pin-core"><i class="fa-solid fa-location-dot"></i></div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -35]
    });

    // Add markers for all locations
    const markers = {};
    Object.keys(offices).forEach(key => {
        const office = offices[key];
        const marker = L.marker(office.coords, { icon: customIcon }).addTo(map);
        marker.bindPopup(`
            <div class="map-popup-card">
                <h5>${office.title}</h5>
                <p>${office.desc}</p>
                <a href="https://maps.google.com/?q=${encodeURIComponent(office.desc)}" target="_blank" class="popup-directions-btn"><i class="fa-solid fa-directions"></i> Directions</a>
            </div>
        `);
        markers[key] = marker;
    });

    // Open NYC popup by default
    markers.nyc.openPopup();

    // Map fly-to controls logic
    const controls = document.querySelectorAll('.map-control-btn');
    if (controls.length > 0) {
        controls.forEach(btn => {
            btn.addEventListener('click', () => {
                const locKey = btn.getAttribute('data-loc');
                if (offices[locKey]) {
                    controls.forEach(c => c.classList.remove('active'));
                    btn.classList.add('active');
                    
                    // Fly to location smoothly
                    map.flyTo(offices[locKey].coords, 14, {
                        animate: true,
                        duration: 1.5
                    });
                    
                    // Open popup after animation completes
                    setTimeout(() => {
                        markers[locKey].openPopup();
                    }, 1500);
                }
            });
        });
    }
}

/* ── Boot All ── */
document.addEventListener('DOMContentLoaded', () => {
    // Perf note: refreshSharedStylesheets() is now a no-op — CSS caching is preserved
    initLoader();
    initStickyHeader();
    initHamburger();
    initDropdowns();
    initTheme();
    initProfileDropdown();
    initDirection();
    setActiveNavPage();
    initMobileAccountSection();
    initScrollReveal();
    initBackToTop();
    initCounters();
    initSkillBars();
    initAccordion();
    initPortfolioFilter();
    initSlider('#testimonialSlider');
    initContactForm('contact-form');
    initNewsletter();
    initPasswordVisibility();
    initForgotPassword();
    initMap();
});

