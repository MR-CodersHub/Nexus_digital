# Fix header structure in all restored HTML files
# Uses regex to replace old profile dropdown + Get Started CTA with new Login button

$files = @(
    "about.html",
    "blog-seo-guide.html",
    "blog-viral-marketing.html", 
    "blog-web-vitals.html",
    "blog.html",
    "contact.html",
    "faq.html",
    "index-2.html",
    "portfolio.html",
    "pricing.html",
    "service-analytics.html",
    "service-branding.html",
    "service-content.html",
    "service-details.html",
    "service-funnel.html",
    "service-ppc.html",
    "service-seo.html",
    "service-social.html",
    "service-web-dev.html",
    "services.html",
    "team.html"
)

$baseDir = "c:\Users\dines\OneDrive\Desktop\may\digital"

# Regex that matches the old header-actions block with profile dropdown through </header>
# This matches the section from <div class="header-actions"> to </header>
$oldPattern = '(?s)<div class="header-actions">.*?</header>'

# New replacement block
$newBlock = @'
      <div class="header-actions">
        <button id="theme-toggle" class="theme-btn" aria-label="Toggle Theme">
          <i class="fa-solid fa-sun"></i>
        </button>
      </div>
      <a href="login.html" class="header-login-btn d-none-mobile" aria-label="Login to NexusDigital">
        <i class="fa-solid fa-right-to-bracket"></i> Login
      </a>
      <button class="hamburger" id="hamburger" aria-label="Toggle Menu">
        <span class="bar"></span>
        <span class="bar"></span>
        <span class="bar"></span>
      </button>
    </div>
  </header>
'@

foreach ($file in $files) {
    $path = Join-Path $baseDir $file
    if (-not (Test-Path $path)) {
        Write-Host "SKIP (not found): $file"
        continue
    }
    
    $content = [System.IO.File]::ReadAllText($path)
    
    if ($content.Length -lt 1000) {
        Write-Host "SKIP (too small, might be corrupted): $file ($($content.Length) bytes)"
        continue
    }
    
    # Check if it already has the new login button
    if ($content.Contains('header-login-btn')) {
        Write-Host "ALREADY UPDATED: $file"
        continue
    }
    
    # Check if it has the old profile dropdown to replace
    if (-not $content.Contains('profile-dropdown-wrapper')) {
        Write-Host "NO OLD PROFILE DROPDOWN: $file"
        continue
    }
    
    # Apply regex replacement
    $newContent = [System.Text.RegularExpressions.Regex]::Replace($content, $oldPattern, $newBlock)
    
    if ($newContent -eq $content) {
        Write-Host "NO CHANGE (regex didn't match): $file"
    } else {
        [System.IO.File]::WriteAllText($path, $newContent, [System.Text.Encoding]::UTF8)
        Write-Host "FIXED: $file"
    }
}

Write-Host "`nDone!"
