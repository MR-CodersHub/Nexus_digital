import os
import re

directory = r"c:\Users\dines\OneDrive\Desktop\may\digital"

html_files = [f for f in os.listdir(directory) if f.endswith(".html")]

dashboard_dropdown = """                    <li class="nav-dropdown">
                        <a href="#" class="dropdown-trigger">Dashboard <i class="fa-solid fa-chevron-down"></i></a>
                        <ul class="dropdown-menu">
                            <li><a href="user-dashboard.html">User Dashboard</a></li>
                            <li><a href="admin-dashboard.html">Admin Dashboard</a></li>
                        </ul>
                    </li>"""

updated_files = []
already_have = []
skipped_files = []

for filename in html_files:
    filepath = os.path.join(directory, filename)
    
    # Try reading as UTF-8 (handle BOM if present)
    try:
        with open(filepath, "r", encoding="utf-8-sig") as f:
            content = f.read()
    except Exception as e:
        print(f"Error reading {filename}: {e}")
        continue
        
    # Check if this page has navigation links at all
    if 'class="nav-links"' not in content and "class='nav-links'" not in content:
        skipped_files.append(filename)
        continue
        
    # Check if the page already has user-dashboard.html or admin-dashboard.html inside the nav-links
    # To be safe, check if "user-dashboard.html" or "admin-dashboard.html" is in the document
    if "user-dashboard.html" in content or "admin-dashboard.html" in content:
        # In case of signup.html or login.html, they might not have class="nav-links" so they would be skipped anyway,
        # but let's log if it's already present in a nav-links page
        already_have.append(filename)
        continue

    # Find the contact.html list item and replace it
    # We want to match: <li><a href="contact.html">Contact</a></li>
    # allowing for optional whitespace, quotes variation, etc.
    # Pattern: <li[^>]*>\s*<a[^>]*href=["']contact\.html["'][^>]*>Contact</a>\s*</li>
    pattern = r'(<li[^>]*>\s*<a[^>]*href=["\']contact\.html["\'][^>]*>Contact</a>\s*</li>)'
    
    match = re.search(pattern, content, re.IGNORECASE)
    if match:
        matched_str = match.group(1)
        # Determine the indentation of the matched line
        lines = content[:match.start()].split('\n')
        last_line = lines[-1] if lines else ""
        indent = last_line[:len(last_line) - len(last_line.lstrip())]
        
        # Build the replacement dropdown with matching indent
        indented_dropdown = (
            f"\n{indent}<li class=\"nav-dropdown\">\n"
            f"{indent}    <a href=\"#\" class=\"dropdown-trigger\">Dashboard <i class=\"fa-solid fa-chevron-down\"></i></a>\n"
            f"{indent}    <ul class=\"dropdown-menu\">\n"
            f"{indent}        <li><a href=\"user-dashboard.html\">User Dashboard</a></li>\n"
            f"{indent}        <li><a href=\"admin-dashboard.html\">Admin Dashboard</a></li>\n"
            f"{indent}    </ul>\n"
            f"{indent}</li>"
        )
        
        new_content = content.replace(matched_str, matched_str + indented_dropdown, 1)
        
        # Save back the file
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(new_content)
        updated_files.append(filename)
    else:
        print(f"Warning: Could not find contact.html link in {filename} despite having nav-links.")

print("\n--- RESULTS ---")
print(f"Updated pages ({len(updated_files)}): {', '.join(updated_files)}")
print(f"Already have Dashboard ({len(already_have)}): {', '.join(already_have)}")
print(f"Skipped (no nav links) ({len(skipped_files)}): {', '.join(skipped_files)}")
