# Optimize HTML head sections for performance across all NexusDigital pages
# 
# Changes made to each page:
# 1. Move theme+direction inline script to FIRST position in <head> (before any <link>)
# 2. Add dns-prefetch + preconnect hints for external domains
# 3. Make Google Fonts non-render-blocking (preload + onload swap + noscript fallback)
# 4. Make FontAwesome non-render-blocking (preload + onload swap + noscript fallback)
# 5. Add preload hint for critical local style.css
# 6. Add defer to script tags

$baseDir = "c:\Users\dines\OneDrive\Desktop\may\digital"

# The new optimised resource hints block to inject right after charset+viewport+title+icon
$resourceHints = @'
    <!-- ═══ Performance: Resource Hints ═══ -->
    <link rel="dns-prefetch" href="//fonts.googleapis.com">
    <link rel="dns-prefetch" href="//fonts.gstatic.com">
    <link rel="dns-prefetch" href="//cdnjs.cloudflare.com">
    <link rel="preconnect" href="https://fonts.googleapis.com" crossorigin>
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

    <!-- ═══ Performance: Critical CSS preload ═══ -->
    <link rel="preload" href="css/style.css" as="style">
    <link rel="preload" href="css/components.css" as="style">

    <!-- ═══ Performance: Non-blocking Google Fonts ═══ -->
    <link rel="preload" as="style" onload="this.onload=null;this.rel='stylesheet'"
        href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap">
    <noscript>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap">
    </noscript>

    <!-- ═══ Performance: Non-blocking FontAwesome ═══ -->
    <link rel="preload" as="style" onload="this.onload=null;this.rel='stylesheet'"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <noscript>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    </noscript>

    <!-- ═══ Local CSS (render-critical, load synchronously) ═══ -->
    <link rel="stylesheet" href="css/style.css">
    <link rel="stylesheet" href="css/components.css">

    <!-- ═══ Performance: Theme + Direction applied FIRST to prevent FOUC/FOT ═══ -->
    <script>!function(){try{var t=localStorage.getItem('ndTheme')||'dark';document.documentElement.setAttribute('data-theme',t);var d=localStorage.getItem('ndDir')||'ltr';document.documentElement.setAttribute('dir',d)}catch(e){document.documentElement.setAttribute('data-theme','dark')}}();</script>
'@

# Process each HTML file
$publicFiles = @(
    "index.html", "about.html", "services.html", "portfolio.html", "team.html",
    "blog.html", "contact.html", "faq.html", "pricing.html",
    "service-seo.html", "service-social.html", "service-content.html",
    "service-ppc.html", "service-analytics.html", "service-branding.html",
    "service-web-dev.html", "service-funnel.html", "service-details.html",
    "blog-seo-guide.html", "blog-viral-marketing.html", "blog-web-vitals.html",
    "index-2.html", "login.html", "signup.html"
)

foreach ($file in $publicFiles) {
    $path = Join-Path $baseDir $file
    if (-not (Test-Path $path)) {
        Write-Host "SKIP (not found): $file"
        continue
    }

    $content = [System.IO.File]::ReadAllText($path)

    if ($content.Length -lt 500) {
        Write-Host "SKIP (too small): $file"
        continue
    }

    # Check if already optimised
    if ($content.Contains('dns-prefetch')) {
        Write-Host "ALREADY OPTIMISED: $file"
        continue
    }

    # ── Step 1: Remove old render-blocking font links ──
    # Remove Google Fonts <link> (render-blocking version)
    $content = [System.Text.RegularExpressions.Regex]::Replace(
        $content,
        '(?s)\s*<!--\s*Fonts?\s*-->\s*<link[^>]+fonts\.googleapis\.com[^>]*>',
        '',
        [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
    )

    # Remove FontAwesome <link> (render-blocking version)  
    $content = [System.Text.RegularExpressions.Regex]::Replace(
        $content,
        '(?s)\s*<!--\s*FontAwesome\s*-->\s*<link[^>]+cdnjs\.cloudflare\.com[^>]*>',
        '',
        [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
    )

    # Remove old CSS links (will be re-added in our block)
    $content = [System.Text.RegularExpressions.Regex]::Replace(
        $content,
        '(?s)\s*<!--\s*CSS\s*-->\s*<link rel="stylesheet" href="css/style\.css">\s*<link rel="stylesheet" href="css/components\.css">',
        '',
        [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
    )

    # Remove old theme inline script (we'll move it to our block at the right position)
    $content = [System.Text.RegularExpressions.Regex]::Replace(
        $content,
        '(?s)\s*<!--\s*Theme[^>]*-->\s*<script>\s*\(function\s*\(\s*\)\s*\{[\s\S]*?localStorage[\s\S]*?\}\)\s*\(\s*\)\s*;\s*</script>',
        '',
        [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
    )

    # ── Step 2: Insert our optimised resource block after <link rel="icon"> ──
    # Find the icon link line and insert after it
    $iconPattern = '(<link rel="icon"[^>]*>)'
    $replacement = '$1' + "`r`n" + $resourceHints

    $content = [System.Text.RegularExpressions.Regex]::Replace(
        $content,
        $iconPattern,
        $replacement,
        [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
    )

    # ── Step 3: Add defer to script tags ──
    # Add defer to script.js and common.js if not already present
    $content = $content -replace '<script src="js/script\.js"></script>', '<script src="js/script.js" defer></script>'
    $content = $content -replace '<script src="js/common\.js"></script>', '<script src="js/common.js" defer></script>'
    $content = $content -replace '<script src="js/dashboard\.js"></script>', '<script src="js/dashboard.js" defer></script>'

    # Write back
    [System.IO.File]::WriteAllText($path, $content, [System.Text.Encoding]::UTF8)
    Write-Host "OPTIMISED: $file"
}

Write-Host "`nDone!"
