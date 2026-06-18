# Fix corrupted box-drawing characters in HTML comments
$baseDir = "c:\Users\dines\OneDrive\Desktop\may\digital"

$files = Get-ChildItem $baseDir -Filter "*.html" | Where-Object { $_.Length -gt 5000 }

foreach ($file in $files) {
    $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
    $content = [System.Text.Encoding]::UTF8.GetString($bytes)

    if ($content -match '&#x2550;|Performance: Resource Hints') {
        # Replace corrupted box chars with clean ASCII dashes
        $content = $content -replace '<!--\s*[^\x00-\x7F]+\s*Performance: Resource Hints\s*[^\x00-\x7F]+\s*-->', '<!-- Performance: Resource Hints -->'
        $content = $content -replace '<!--\s*[^\x00-\x7F]+\s*Performance: Critical CSS preload\s*[^\x00-\x7F]+\s*-->', '<!-- Performance: Critical CSS preload -->'
        $content = $content -replace '<!--\s*[^\x00-\x7F]+\s*Performance: Non-blocking Google Fonts\s*[^\x00-\x7F]+\s*-->', '<!-- Performance: Non-blocking Google Fonts -->'
        $content = $content -replace '<!--\s*[^\x00-\x7F]+\s*Performance: Non-blocking FontAwesome\s*[^\x00-\x7F]+\s*-->', '<!-- Performance: Non-blocking FontAwesome -->'
        $content = $content -replace '<!--\s*[^\x00-\x7F]+\s*Local CSS[^>]*-->', '<!-- Local CSS (render-critical) -->'
        $content = $content -replace '<!--\s*[^\x00-\x7F]+\s*Performance: Theme[^>]*-->', '<!-- Performance: Theme + Direction (prevents FOUC/FOT) -->'
        
        [System.IO.File]::WriteAllText($file.FullName, $content, [System.Text.Encoding]::UTF8)
        Write-Host "Fixed encoding: $($file.Name)"
    } else {
        Write-Host "No fix needed: $($file.Name)"
    }
}
Write-Host "`nDone!"
