/**
 * update_header_login.js
 * Removes the profile/user icon dropdown + "Get Started" CTA from all public
 * HTML pages, and inserts a single clean Login button in their place.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const PUBLIC_PAGES = [
    'index.html', 'index-2.html', 'about.html', 'services.html',
    'portfolio.html', 'team.html', 'blog.html', 'blog-seo-guide.html',
    'blog-viral-marketing.html', 'blog-web-vitals.html', 'contact.html',
    'faq.html', 'pricing.html', 'service-seo.html', 'service-social.html',
    'service-content.html', 'service-branding.html', 'service-ppc.html',
    'service-web-dev.html', 'service-details.html', 'service-funnel.html',
    'service-analytics.html'
];

// The new single Login button to insert before hamburger
const LOGIN_BTN = `                <a href="login.html" class="header-login-btn d-none-mobile" aria-label="Login to NexusDigital">
                    <i class="fa-solid fa-right-to-bracket"></i> Login
                </a>`;

let totalChanged = 0;

PUBLIC_PAGES.forEach(page => {
    const filePath = path.join(ROOT, page);
    if (!fs.existsSync(filePath)) {
        console.log(`SKIP (not found): ${page}`);
        return;
    }

    let html = fs.readFileSync(filePath, 'utf8');
    let changed = false;

    // ── Step 1: Remove the profile-dropdown-wrapper block ──────────────────
    // Match from the comment through the outer closing </div> of the wrapper.
    // The wrapper always contains: button + .profile-dropdown-menu div.
    const profileBlockRe = /[ \t]*<!--\s*Profile \/ Account Button\s*-->\s*\r?\n\s*<div class="profile-dropdown-wrapper">[\s\S]*?<\/div>\s*\r?\n\s*<\/div>\s*\r?\n/g;
    if (profileBlockRe.test(html)) {
        html = html.replace(profileBlockRe, '\n');
        changed = true;
        console.log(`  ✓ Removed profile dropdown from: ${page}`);
    } else {
        console.log(`  - Profile dropdown not found in: ${page}`);
    }

    // ── Step 2: Remove the "Get Started" CTA button (desktop only) ─────────
    // This element is: <a href="contact.html" class="header-cta d-none-mobile">Get Started ...</a>
    const ctaRe = /[ \t]*<a href="contact\.html" class="header-cta d-none-mobile">[\s\S]*?<\/a>\s*\r?\n/g;
    if (ctaRe.test(html)) {
        html = html.replace(ctaRe, '');
        changed = true;
        console.log(`  ✓ Removed Get Started CTA from: ${page}`);
    } else {
        console.log(`  - Get Started CTA not found in: ${page}`);
    }

    // ── Step 3: Insert Login button before the hamburger button ───────────
    const hamburgerRe = /(\s*<button class="hamburger")/;
    if (hamburgerRe.test(html) && !html.includes('class="header-login-btn')) {
        html = html.replace(hamburgerRe, `\n${LOGIN_BTN}\n$1`);
        changed = true;
        console.log(`  ✓ Inserted Login button into: ${page}`);
    } else if (html.includes('class="header-login-btn')) {
        console.log(`  - Login button already present in: ${page}`);
    } else {
        console.log(`  - Hamburger not found in: ${page}`);
    }

    if (changed) {
        fs.writeFileSync(filePath, html, 'utf8');
        totalChanged++;
    }
});

console.log(`\nDone. Updated ${totalChanged} files.`);
