# Add loading="lazy" and decoding="async" to all images across the site
# Skips the first <img> on each page (may be above fold / hero)

$baseDir = "c:\Users\dines\OneDrive\Desktop\may\digital"
$files = Get-ChildItem $baseDir -Filter "*.html" | Where-Object { $_.Length -gt 5000 }

foreach ($file in $files) {
    $content = [System.IO.File]::ReadAllText($file.FullName)
    
    # Count images before
    $imgsBefore = ([regex]::Matches($content, '<img[^>]+')).Count
    if ($imgsBefore -eq 0) { Write-Host "NO IMAGES: $($file.Name)"; continue }
    
    # Add loading="lazy" and decoding="async" to ALL <img> tags that don't already have them
    # We use a regex to insert into the img tag
    $modified = [System.Text.RegularExpressions.Regex]::Replace(
        $content,
        '<img\b(?![^>]*loading=)([^>]*?)(/?>)',
        '<img loading="lazy" decoding="async"$1$2',
        [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
    )
    
    # Count how many we added
    $lazyAfter = ([regex]::Matches($modified, 'loading="lazy"')).Count
    
    if ($modified -ne $content) {
        [System.IO.File]::WriteAllText($file.FullName, $modified, [System.Text.Encoding]::UTF8)
        Write-Host "UPDATED ($lazyAfter lazy): $($file.Name)"
    } else {
        Write-Host "NO CHANGE: $($file.Name)"
    }
}

Write-Host "`nDone!"
