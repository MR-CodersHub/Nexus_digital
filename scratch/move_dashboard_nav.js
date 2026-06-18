const fs = require('fs');
const path = require('path');

const dir = 'c:\\Users\\dines\\OneDrive\\Desktop\\may\\digital';

// Files to update (excluding dashboards, auth, and subpages/misc files that don't have header)
const publicHtmlFiles = [
    'index.html',
    'index-2.html',
    'about.html',
    'services.html',
    'portfolio.html',
    'team.html',
    'blog.html',
    'contact.html',
    'faq.html',
    'pricing.html',
    'blog-seo-guide.html',
    'blog-viral-marketing.html',
    'blog-web-vitals.html',
    'service-seo.html',
    'service-social.html',
    'service-content.html',
    'service-branding.html',
    'service-ppc.html',
    'service-web-dev.html',
    'service-details.html',
    'service-funnel.html',
    'service-analytics.html'
];

// 1. Update public HTML files
publicHtmlFiles.forEach(file => {
    const filePath = path.join(dir, file);
    if (!fs.existsSync(filePath)) {
        console.log(`Skipping (not found): ${file}`);
        return;
    }
    
    let content = fs.readFileSync(filePath, 'utf8');
    const original = content;

    // A. Insert Dashboard dropdown into .nav-links (typically right after contact.html item)
    // Matches <li><a href="contact.html">Contact</a></li> with optional spaces
    const contactRegex = /(<li><a href="contact\.html">Contact<\/a><\/li>)/g;
    if (contactRegex.test(content)) {
        content = content.replace(contactRegex, `$1
                    <li class="nav-dropdown">
                        <a href="#" class="dropdown-trigger">Dashboard <i class="fa-solid fa-chevron-down"></i></a>
                        <ul class="dropdown-menu">
                            <li><a href="user-dashboard.html">User Dashboard</a></li>
                            <li><a href="admin-dashboard.html">Admin Dashboard</a></li>
                        </ul>
                    </li>`);
        console.log(`Updated nav-links in: ${file}`);
    } else {
        console.log(`Warning: contact.html link not found in nav-links for: ${file}`);
    }

    // B. Remove Dashboard links and divider from profile dropdown
    // Matches the comment up to Admin Dashboard
    const dropdownRegex = /<!-- Dashboard Menu Items -->\s*<div class="dropdown-menu-divider"><\/div>\s*<a href="user-dashboard\.html"[^>]*>User Dashboard<\/a>\s*<a href="admin-dashboard\.html"[^>]*>Admin Dashboard<\/a>/g;
    if (dropdownRegex.test(content)) {
        content = content.replace(dropdownRegex, '');
        console.log(`Removed dashboard links from profile menu in: ${file}`);
    } else {
        // Fallback matching for slight variations in spaces/newlines
        const alternateDropdownRegex = /<div class="dropdown-menu-divider"><\/div>\s*<a href="user-dashboard\.html"[\s\S]*?<\/a>\s*<a href="admin-dashboard\.html"[\s\S]*?<\/a>/g;
        if (alternateDropdownRegex.test(content)) {
            content = content.replace(alternateDropdownRegex, '');
            console.log(`Removed dashboard links (alt) from profile menu in: ${file}`);
        } else {
            console.log(`Warning: dashboard dropdown links not found in: ${file}`);
        }
    }

    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Successfully saved: ${file}`);
    }
});

// 2. Update js/common.js
const commonJsPath = path.join(dir, 'js', 'common.js');
if (fs.existsSync(commonJsPath)) {
    let jsContent = fs.readFileSync(commonJsPath, 'utf8');
    const originalJs = jsContent;

    // Remove User Dashboard and Admin Dashboard links from mobile account section innerHTML
    const mobileLinksRegex = /<a href="user-dashboard\.html" class="dropdown-item"><i class="fa-solid fa-gauge"><\/i> User Dashboard<\/a>\s*<a href="admin-dashboard\.html" class="dropdown-item"><i class="fa-solid fa-user-shield"><\/i> Admin Dashboard<\/a>\s*/g;
    if (mobileLinksRegex.test(jsContent)) {
        jsContent = jsContent.replace(mobileLinksRegex, '');
        console.log(`Successfully removed dashboard links from mobile navigation in common.js`);
    } else {
        console.log(`Warning: Mobile dashboard links pattern not found in common.js`);
    }

    if (jsContent !== originalJs) {
        fs.writeFileSync(commonJsPath, jsContent, 'utf8');
        console.log(`Successfully saved updated common.js`);
    }
} else {
    console.log(`Error: common.js not found at ${commonJsPath}`);
}
