function renderUserPanel(user) {
    const panel = document.getElementById('userPanel');
    if (!panel) return;
    while (panel.firstChild) panel.removeChild(panel.firstChild);

    const circle = document.createElement('button');
    circle.id = 'profileCircle';

    const pfp = document.createElement('div');
    pfp.className = 'pfp-circle';
    if (user && user.avatar) {
        const img = document.createElement('img');
        img.src = user.avatar;
        img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:50%;';
        pfp.appendChild(img);
    } else if (user) {
        pfp.textContent = (user.nickname || user.username)[0].toUpperCase();
    } else {
        pfp.textContent = '👤';
        pfp.style.fontSize = '18px';
    }
    circle.appendChild(pfp);

    const menu = document.createElement('div');
    menu.id = 'profileMenu';
    menu.className = 'profile-menu hidden';

    if (user) {
        const name = document.createElement('div');
        name.className = 'profile-menu-name';
        name.textContent = user.nickname || user.username;
        menu.appendChild(name);

        [
            { icon:'👤', label:'My Profile',    href:'profile.html?user=' + encodeURIComponent(user.username) },
            { icon:'📖', label:'My Characters', href:'account.html' },
            { icon:'ℹ️', label:'About MyWiki',  href:'info.html' },
            { icon:'🚪', label:'Log out', action: async () => {
                await fetch('api/logout.php', { credentials:'include' });
                window.location.href = 'index.html';
            }},
        ].forEach(item => {
            const el = document.createElement(item.href ? 'a' : 'button');
            el.className = 'profile-menu-item';
            if (item.href) el.href = item.href;
            if (item.action) el.addEventListener('click', item.action);
            const i = document.createElement('span'); i.textContent = item.icon;
            const l = document.createElement('span'); l.textContent = item.label;
            el.appendChild(i); el.appendChild(l);
            menu.appendChild(el);
        });
    } else {
        [
            { icon:'✏️', label:'Register',     href:'register.html' },
            { icon:'🔑', label:'Log in',       href:'login.html' },
            { icon:'ℹ️', label:'About MyWiki', href:'info.html' },
        ].forEach(item => {
            const a = document.createElement('a'); a.className='profile-menu-item'; a.href=item.href;
            const i = document.createElement('span'); i.textContent=item.icon;
            const l = document.createElement('span'); l.textContent=item.label;
            a.appendChild(i); a.appendChild(l); menu.appendChild(a);
        });
    }

    circle.addEventListener('click', e => { e.stopPropagation(); menu.classList.toggle('hidden'); });
    document.addEventListener('click', () => menu.classList.add('hidden'));

    panel.appendChild(circle);
    panel.appendChild(menu);
}

async function initUserPanel() {
    let user = null;
    try {
        const res = await fetch('api/session.php', { credentials:'include' });
        const text = await res.text();
        user = text && text !== 'null' ? JSON.parse(text) : null;
    } catch(e) {}
    renderUserPanel(user);
}
