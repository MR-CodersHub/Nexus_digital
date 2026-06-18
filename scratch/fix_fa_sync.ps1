# Fix: Restore FontAwesome to synchronous loading (it's used for visible header icons)
# Keep Google Fonts async (text fonts - layout stable with system fallback)
# Also restore components.css to synchronous only (no async swap)

$baseDir = "c:\Users\dines\OneDrive\Desktop\may\digital"
$files = Get-ChildItem $baseDir -Filter "*.html" | Where-Object { $_.Length -gt 5000 }

$changed = 0
foreach ($file in $files) {
    $content = [System.IO.File]::ReadAllText($file.FullName)
    
    if (-not $content.Contains('cdnjs.cloudflare.com')) { 
        Write-Host "SKIP (no FA): $($file.Name)"
        continue 
    }
    
    # Replace the async FontAwesome preload with synchronous stylesheet link
    $asyncFAPattern = '(?s)<!-- Performance: Non-blocking FontAwesome -->\s*<link rel="preload" as="style" onload="[^"]*"\s*href="https://cdnjs\.cloudflare\.com[^"]*">\s*<noscript>\s*<link rel="stylesheet" href="https://cdnjs\.cloudflare\.com[^"]*">\s*</noscript>'
    
    $syncFA = '<!-- FontAwesome (synchronous - used for visible header icons) -->' + "`r`n" + '    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">'
    
    $newContent = [System.Text.RegularExpressions.Regex]::Replace(
        $content,
        $asyncFAPattern,
        $syncFA,
        [System.Text.RegularExpressions.RegexOptions]::IgnoreCase
    )
    
    if ($newContent -ne $content) {
        [System.IO.File]::WriteAllText($file.FullName, $newContent, [System.Text.Encoding]::UTF8)
        Write-Host "FIXED FA sync: $($file.Name)"
        $changed++
    } else {
        Write-Host "NO MATCH: $($file.Name)"
    }
}

Write-Host "`nFixed $changed files."
