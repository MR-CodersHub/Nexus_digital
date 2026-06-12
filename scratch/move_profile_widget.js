const fs = require('fs');
const path = require('path');

const directoryPath = 'c:\\Users\\dines\\OneDrive\\Desktop\\may\\digital';

const filesToUpdate = [
    { name: 'user-dashboard.html', isAdmin: false, isSubpage: false },
    { name: 'admin-dashboard.html', isAdmin: true, isSubpage: false },
    { name: 'billing.html', isAdmin: false, isSubpage: true },
    { name: 'campaign-analytics.html', isAdmin: false, isSubpage: true },
    { name: 'content-approval.html', isAdmin: false, isSubpage: true },
    { name: 'settings.html', isAdmin: false, isSubpage: true },
    { name: 'support-tickets.html', isAdmin: false, isSubpage: true }
];

const sharedScript = `
    <!-- Dashboard Profile Dropdown & Dynamic Welcome Script -->
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            // 1. Dynamic Greeting & Name loading
            const isAdmin = window.location.pathname.includes('admin-dashboard.html');
            const defaultName = isAdmin ? 'Marcus Vance' : 'Alex Rivera';
            const defaultRole = isAdmin ? 'Administrator' : 'Client Account';
            
            // Retrieve logged-in user name
            let activeName = localStorage.getItem('activeUser') || localStorage.getItem('fullname') || defaultName;
            try {
                const currentUserStr = localStorage.getItem('currentUser');
                if (currentUserStr) {
                    const parsed = JSON.parse(currentUserStr);
                    if (parsed && (parsed.name || parsed.fullname)) {
                        activeName = parsed.name || parsed.fullname;
                    }
                }
            } catch(e) {}

            // Greeting text based on current hour
            const hour = new Date().getHours();
            let greetingPrefix = 'Good Evening';
            if (hour < 12) {
                greetingPrefix = 'Good Morning';
            } else if (hour < 18) {
                greetingPrefix = 'Good Afternoon';
            }
            
            // Update badge greeting on page
            const badgeGreeting = document.getElementById('dashGreeting');
            if (badgeGreeting) {
                badgeGreeting.textContent = greetingPrefix + ', ' + activeName + '!';
            }
            
            // Update dropdown name and role
            const dropdownName = document.getElementById('dashDropdownName');
            const dropdownRole = document.getElementById('dashDropdownRole');
            if (dropdownName) dropdownName.textContent = activeName;
            if (dropdownRole) dropdownRole.textContent = defaultRole;

            // Prefill full name in settings input if on settings.html
            const fullnameInput = document.getElementById('fullname');
            if (fullnameInput) {
                fullnameInput.value = activeName;
                const settingsForm = fullnameInput.closest('form');
                if (settingsForm) {
                    settingsForm.addEventListener('submit', function() {
                        localStorage.setItem('activeUser', fullnameInput.value);
                    });
                }
            }

            // 2. Toggle Dropdown Menu
            const toggleBtn = document.getElementById('dashProfileToggle');
            const dropdownMenu = document.getElementById('dashProfileDropdown');
            if (toggleBtn && dropdownMenu) {
                toggleBtn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    dropdownMenu.classList.toggle('active');
                });
                
                document.addEventListener('click', function(e) {
                    if (!toggleBtn.contains(e.target) && !dropdownMenu.contains(e.target)) {
                        dropdownMenu.classList.remove('active');
                    }
                });
                
                document.addEventListener('keydown', function(e) {
                    if (e.key === 'Escape') {
                        dropdownMenu.classList.remove('active');
                    }
                });
            }

            // 3. Admin specific Settings action
            const adminSettingsBtn = document.getElementById('adminDropdownSettings');
            if (adminSettingsBtn) {
                adminSettingsBtn.addEventListener('click', function(e) {
                    e.preventDefault();
                    dropdownMenu.classList.remove('active');
                    const sidebarSettingsLink = document.querySelector('.sidebar-link[data-section="settings"]');
                    if (sidebarSettingsLink) {
                        sidebarSettingsLink.click();
                    }
                });
            }
        });
    </script>
`;

filesToUpdate.forEach(fileInfo => {
    const filePath = path.join(directoryPath, fileInfo.name);
    if (!fs.existsSync(filePath)) {
        console.log(`File not found: ${filePath}`);
        return;
    }

    let content = fs.readFileSync(filePath, 'utf8');
    const original = content;

    // 1. Remove sidebar profile widget
    // Matches <!-- Profile Info Widget --> up to the next closing div before </aside>
    const widgetRegex = /<!-- Profile Info Widget -->[\s\S]*?<\/div>\s*(?=<\/aside>)/;
    if (widgetRegex.test(content)) {
        content = content.replace(widgetRegex, '');
        console.log(`Removed sidebar widget from: ${fileInfo.name}`);
    } else {
        console.log(`Sidebar widget not found in: ${fileInfo.name}`);
    }

    // 2. Add dashGreeting ID to welcome badge
    if (!fileInfo.isSubpage) {
        if (fileInfo.isAdmin) {
            content = content.replace(
                /<span class="badge">Systems Executive Console<\/span>/,
                '<span class="badge" id="dashGreeting">Systems Executive Console</span>'
            );
        } else {
            content = content.replace(
                /<span class="badge">Welcome back, Alex!<\/span>/,
                '<span class="badge" id="dashGreeting">Welcome back, Alex!</span>'
            );
        }
    }

    // 3. Add Profile Avatar and dropdown to header actions
    const defaultName = fileInfo.isAdmin ? 'Marcus Vance' : 'Alex Rivera';
    const defaultRole = fileInfo.isAdmin ? 'Administrator' : 'Client Account';
    const avatarUrl = fileInfo.isAdmin
        ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80'
        : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80';

    const dropdownActions = fileInfo.isAdmin
        ? `<a href="user-dashboard.html" class="dropdown-item"><i class="fa-solid fa-user"></i> Switch to Client</a>
                            <a href="#" class="dropdown-item" id="adminDropdownSettings"><i class="fa-solid fa-sliders"></i> Settings</a>
                            <a href="login.html" class="dropdown-item" style="color: #ef4444;" id="dashLogoutBtn"><i class="fa-solid fa-arrow-right-from-bracket"></i> Logout</a>`
        : `<a href="settings.html" class="dropdown-item"><i class="fa-solid fa-sliders"></i> Settings</a>
                            <a href="login.html" class="dropdown-item" style="color: #ef4444;" id="dashLogoutBtn"><i class="fa-solid fa-arrow-right-from-bracket"></i> Logout</a>`;

    const profileDropdownHtml = `
                    <!-- Profile / Account Dropdown -->
                    <div class="profile-dropdown-wrapper">
                        <button class="profile-btn" id="dashProfileToggle" style="padding:0; overflow:hidden;" aria-label="Account Settings">
                            <img id="dashAvatarImg" src="${avatarUrl}" alt="Profile" style="width:100%; height:100%; object-fit:cover;">
                        </button>
                        <div class="profile-dropdown-menu" id="dashProfileDropdown">
                            <div style="padding: 4px 8px 12px 8px; text-align: left;">
                                <h5 style="margin:0; font-size:0.9rem;" id="dashDropdownName">${defaultName}</h5>
                                <p style="margin:4px 0 0 0; font-size:0.75rem; color:var(--text-muted);" id="dashDropdownRole">${defaultRole}</p>
                            </div>
                            <div class="dropdown-menu-divider"></div>
                            ${dropdownActions}
                        </div>
                    </div>
                `;

    if (fileInfo.isSubpage) {
        // Find Back to Console block
        const subpageActionsPattern = /(<a\s+href="user-dashboard\.html"\s+class="btn\s+btn-outline"[\s\S]*?Back\s+to\s+Console<\/a>)\s*<\/div>/;
        if (subpageActionsPattern.test(content)) {
            content = content.replace(subpageActionsPattern, `$1\n${profileDropdownHtml}\n                </div>`);
            console.log(`Added header profile dropdown to subpage: ${fileInfo.name}`);
        } else {
            console.log(`Failed to find header actions block in subpage: ${fileInfo.name}`);
        }
    } else {
        // Main dashboards
        const mainHeaderActionsRegex = /(<button\s+class="btn\s+btn-outline"\s+id="dash-theme-toggle"[\s\S]*?<\/div>)\s*<\/div>/;
        if (mainHeaderActionsRegex.test(content)) {
            content = content.replace(mainHeaderActionsRegex, `$1\n${profileDropdownHtml}\n                </div>`);
            console.log(`Added header profile dropdown to main dashboard: ${fileInfo.name}`);
        } else {
            console.log(`Failed to find header actions block in main dashboard: ${fileInfo.name}`);
        }
    }

    // 4. Inject sharedScript right before </body>
    if (!content.includes('Dashboard Profile Dropdown')) {
        content = content.replace('</body>', `${sharedScript}\n</body>`);
        console.log(`Injected script block into: ${fileInfo.name}`);
    }

    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Successfully updated: ${fileInfo.name}`);
    } else {
        console.log(`No changes made to: ${fileInfo.name}`);
    }
});

// Update login.html and signup.html scripts
const authFiles = [
    {
        name: 'signup.html',
        script: `
    <!-- Signup state handler -->
    <script>
        document.querySelector('form')?.addEventListener('submit', function(e) {
            const fullnameVal = document.getElementById('fullname')?.value;
            if (fullnameVal) {
                localStorage.setItem('activeUser', fullnameVal);
            }
            const emailVal = document.getElementById('email')?.value;
            if (emailVal && emailVal.toLowerCase().includes('admin')) {
                e.preventDefault();
                window.location.href = 'admin-dashboard.html';
            }
        });
    </script>
`
    },
    {
        name: 'login.html',
        script: `
    <!-- Login state handler -->
    <script>
        document.querySelector('form')?.addEventListener('submit', function(e) {
            const emailVal = document.getElementById('email')?.value;
            if (emailVal && emailVal.toLowerCase().includes('admin')) {
                e.preventDefault();
                localStorage.setItem('activeUser', 'Marcus Vance');
                window.location.href = 'admin-dashboard.html';
            } else {
                // If we registered a client name, keep it, otherwise set default
                if (!localStorage.getItem('activeUser')) {
                    localStorage.setItem('activeUser', 'Alex Rivera');
                }
            }
        });
    </script>
`
    }
];

authFiles.forEach(fileInfo => {
    const filePath = path.join(directoryPath, fileInfo.name);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        if (!content.includes(fileInfo.name === 'signup.html' ? 'Signup state handler' : 'Login state handler')) {
            content = content.replace('</body>', `${fileInfo.script}\n</body>`);
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`Injected auth state handler into: ${fileInfo.name}`);
        }
    }
});
