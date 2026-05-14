function showAuthError(msg) {
    let err = document.getElementById('authError');
    if (!err) {
        err = document.createElement('div');
        err.id = 'authError';
        err.style.cssText = 'background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.4);color:#f87171;border-radius:10px;padding:10px 14px;margin-bottom:12px;font-size:14px;';
        const box = document.querySelector('.auth-box');
        if (box) { const fi = box.querySelector('input'); if (fi) box.insertBefore(err, fi); else box.prepend(err); }
    }
    err.textContent = msg;
}

async function register() {
    const username = document.getElementById('regUser').value.trim();
    const password = document.getElementById('regPass').value.trim();
    if (!username || !password) return showAuthError('Please fill in all fields.');
    const res = await fetch('api/register.php', {
        method:'POST', headers:{'Content-Type':'application/json'},
        credentials:'include', body: JSON.stringify({username, password}),
    });
    const data = await res.json();
    if (!res.ok) return showAuthError(data.error || 'Registration failed.');
    // Go to login with success message
    window.location.href = 'login.html?registered=1';
}

async function login() {
    const username = document.getElementById('logUser').value.trim();
    const password = document.getElementById('logPass').value.trim();
    if (!username || !password) return showAuthError('Please fill in all fields.');
    const res = await fetch('api/login.php', {
        method:'POST', headers:{'Content-Type':'application/json'},
        credentials:'include', body: JSON.stringify({username, password}),
    });
    const data = await res.json();
    if (!res.ok) return showAuthError(data.error || 'Login failed. Check your username and password.');
    if (!data.nickname) {
        window.location.href = 'nickname.html';
    } else {
        // Go to profile setup page after login
        window.location.href = 'profile.html?user=' + encodeURIComponent(data.username) + '&setup=1';
    }
}

async function logout() {
    await fetch('api/logout.php', { credentials:'include' });
    window.location.href = 'index.html';
}

async function getSession() {
    try {
        const res  = await fetch('api/session.php', { credentials:'include' });
        const text = await res.text();
        if (!text || text === 'null' || text === '') return null;
        return JSON.parse(text);
    } catch(e) { return null; }
}
