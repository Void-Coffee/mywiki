const params      = new URLSearchParams(window.location.search);
const id          = params.get('id');
const content     = document.getElementById('content');
const infobox     = document.getElementById('infobox');
const contentsBox = document.getElementById('contentsBox');

function toggleTheme() {
    document.body.classList.toggle('light');
    localStorage.setItem('theme', document.body.classList.contains('light') ? 'light' : 'dark');
}
if (localStorage.getItem('theme') === 'light') document.body.classList.add('light');

function showToast(msg, color) {
    const t = document.getElementById('viewToast');
    if (!t) return;
    t.textContent = msg;
    t.style.background = color || 'rgba(239,68,68,0.9)';
    t.style.opacity = '1';
    clearTimeout(t._t);
    t._t = setTimeout(() => t.style.opacity = '0', 3000);
}

// ── Fixed Markdown Parser ──────────────────────────
function parseMarkdown(text) {
    if (!text) return '';
    
    // Fix: Better regex to catch images even with spaces or newlines
    let processedText = text.replace(/!\[.*?\]\s*\((data:image\/[^)]+)\)/gs, '<img src="$1" class="inline-img">');

    const lines = processedText.split('\n');
    let html = '', inList = false;
    lines.forEach(line => {
        if (/^\* /.test(line) && !/^\*\*/.test(line)) {
            if (!inList) { html += '<ul>'; inList = true; }
            html += '<li>' + inlineMd(line.slice(2)) + '</li>';
        } else {
            if (inList) { html += '</ul>'; inList = false; }
            if (line.trim() === '') {
                html += '<br>';
            } else if (line.includes('<img')) {
                html += line; // Don't wrap images in <p>
            } else {
                html += '<p>' + inlineMd(line) + '</p>';
            }
        }
    });
    if (inList) html += '</ul>';
    return html;
}

function inlineMd(t) {
    return t.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>');
}

// ── Tab system ─────────────────────────────────
let tabData    = [];
let charData   = null;
let currentUser = null;

function renderTab(index) {
    document.querySelectorAll('.wiki-tab-btn').forEach((b,i) => b.classList.toggle('active', i===index));
    const tc = document.getElementById('tabContent');
    if (!tc) return;
    while (tc.firstChild) tc.removeChild(tc.firstChild);

    if (index === 0) {
        renderMainContent(tc);
    } else {
        const tab = tabData[index - 1];
        if (!tab) return;
        const d = document.createElement('div');
        d.innerHTML = parseMarkdown(tab.content || '');
        tc.appendChild(d);
    }
}

function buildTabBar(data) {
    const bar = document.createElement('div');
    bar.className = 'wiki-tab-bar';
    const mainBtn = document.createElement('button');
    mainBtn.className = 'wiki-tab-btn active';
    mainBtn.textContent = data.name || 'Main';
    mainBtn.onclick = () => renderTab(0);
    bar.appendChild(mainBtn);

    (data.tabs || []).forEach((tab, i) => {
        const btn = document.createElement('button');
        btn.className = 'wiki-tab-btn';
        btn.textContent = tab.title;
        btn.onclick = () => renderTab(i + 1);
        bar.appendChild(btn);
    });
    return bar;
}

function renderMainContent(container) {
    const data = charData;
    const descDiv = document.createElement('div');
    descDiv.innerHTML = parseMarkdown(data.description || '');
    container.appendChild(descDiv);

    if (data.quote) {
        const q = document.createElement('div');
        q.className = 'quote';
        q.textContent = '❝ ' + data.quote + ' ❞';
        container.appendChild(q);
    }

    let tocHTML = '';
    (data.sections || []).forEach((sec, i) => {
        const sid = 'sec-' + i;
        tocHTML += '<a href="#' + sid + '">' + (i+1) + '. ' + sec.title + '</a>';
        const h2 = document.createElement('h2'); h2.id = sid; h2.textContent = sec.title;
        const sd = document.createElement('div'); sd.innerHTML = parseMarkdown(sec.content || '');
        container.appendChild(h2);
        container.appendChild(sd);
    });
    if (tocHTML && contentsBox) contentsBox.innerHTML = tocHTML;

    if (data.categories?.length) {
        const ch = document.createElement('h2'); ch.textContent = 'Categories';
        const cd = document.createElement('div');
        data.categories.forEach(cat => {
            const a = document.createElement('a');
            a.className = 'category';
            a.href = 'index.html?category=' + encodeURIComponent(cat);
            a.textContent = cat;
            cd.appendChild(a);
        });
        container.appendChild(ch);
        container.appendChild(cd);
    }

    const hasGalleryTab = (data.tabs||[]).some(t => t.title.toLowerCase().includes('gallery'));
    if (!hasGalleryTab && data.gallery?.length) {
        const gh = document.createElement('h2'); gh.textContent = 'Gallery';
        const gd = document.createElement('div'); gd.className = 'gallery';
        data.gallery.forEach(img => {
            const el = document.createElement('img');
            el.src = img; el.className = 'gallery-img';
            el.onclick = () => openLightbox(img);
            gd.appendChild(el);
        });
        container.appendChild(gh);
        container.appendChild(gd);
    }
}

function openLightbox(src) {
    const o = document.createElement('div'); o.className = 'lightbox';
    const img = document.createElement('img'); img.src = src;
    o.appendChild(img); o.onclick = () => o.remove();
    document.body.appendChild(o);
}

// ── Actions & Comments ──────────────────────────────────
function showDeleteConfirm() {
    if (document.getElementById('deleteConfirmBar')) return;
    const bar = document.createElement('div');
    bar.id = 'deleteConfirmBar'; bar.className = 'delete-confirm-bar';
    const sp = document.createElement('span'); sp.textContent = 'Delete this character?';
    const yes = document.createElement('button'); yes.className = 'btn-confirm-yes'; yes.textContent = 'Delete'; yes.onclick = confirmDelete;
    const no  = document.createElement('button'); no.className  = 'btn-confirm-no';  no.textContent  = 'Cancel';     no.onclick  = () => bar.remove();
    bar.appendChild(sp); bar.appendChild(yes); bar.appendChild(no);
    content.prepend(bar);
}
async function confirmDelete() {
    await fetch('api/character_delete.php', { method:'POST', headers:{'Content-Type':'application/json'}, credentials:'include', body: JSON.stringify({id: Number(id)}) });
    window.location.href = 'index.html';
}

async function toggleLike() {
    const res = await fetch('api/like_toggle.php', { method:'POST', headers:{'Content-Type':'application/json'}, credentials:'include', body: JSON.stringify({character_id: Number(id)}) });
    const data = await res.json();
    const btn = document.getElementById('likeBtn');
    if (btn) btn.innerHTML = (data.liked ? '❤️' : '🤍') + ' Like (' + data.count + ')';
}

function buildComment(c, isReply) {
    const div = document.createElement('div');
    div.className = isReply ? 'comment comment-reply' : 'comment';
    div.id = 'comment-' + c.id;
    const displayName = c.nickname || c.username;
    div.innerHTML = `<div class="comment-header"><a class="comment-author" href="profile.html?user=${encodeURIComponent(c.username)}">${displayName}</a> <small>• ${new Date(c.created_at).toLocaleString()}</small></div>
    <p class="comment-body">${c.text}</p>
    <div class="comment-actions">
        <button class="comment-vote-btn ${c.myVote===1?'active-like':''}" onclick="voteComment(${c.id}, 1)">👍 <span class="vote-count">${c.likes||0}</span></button>
        <button class="comment-vote-btn ${c.myVote===-1?'active-dislike':''}" onclick="voteComment(${c.id}, -1)">👎 <span class="vote-count">${c.dislikes||0}</span></button>
        ${currentUser && !isReply ? `<button class="comment-reply-btn" onclick="toggleReplyForm(${c.id}, '${displayName}')">↩ Reply</button>` : ''}
    </div>`;
    if (!isReply && c.replies?.length) {
        const rd = document.createElement('div'); rd.className = 'comment-replies';
        c.replies.forEach(r => rd.appendChild(buildComment(r, true)));
        div.appendChild(rd);
    }
    return div;
}

function renderComments(comments) {
    const box = document.getElementById('commentsBox');
    if (!box) return;
    box.innerHTML = '';
    if (!comments.length) box.innerHTML = '<p style="color:var(--text-soft);font-size:14px;">No comments yet.</p>';
    else comments.forEach(c => box.appendChild(buildComment(c, false)));
    document.getElementById('commentForm').style.display = currentUser ? 'block' : 'none';
    document.getElementById('commentLoginNote').style.display = currentUser ? 'none' : 'block';
}

async function addComment() {
    const input = document.getElementById('commentInput');
    const text  = input.value.trim(); if (!text) return;
    const res = await fetch('api/comment_add.php', { method:'POST', headers:{'Content-Type':'application/json'}, credentials:'include', body: JSON.stringify({character_id: Number(id), text}) });
    if (res.ok) { input.value = ''; loadPage(); }
}

async function loadPage() {
    if (!id) return;
    const sr = await fetch('api/session.php', {credentials:'include'});
    const st = await sr.text();
    currentUser = st && st !== 'null' ? JSON.parse(st) : null;
    renderUserPanel(currentUser);

    const charRes = await fetch('api/character_get.php?id=' + id, {credentials:'include'});
    charData = await charRes.json();
    tabData  = charData.tabs || [];

    const contentArea = document.querySelector('.char-theme-scope') || content;
    if (charData.theme_main) contentArea.style.setProperty('--accent-violet', charData.theme_main);
    if (charData.theme_accent) contentArea.style.setProperty('--accent-blue', charData.theme_accent);
    if (charData.theme_main && infobox) infobox.style.borderColor = charData.theme_main;

    content.innerHTML = '';
    const bar = document.createElement('div'); bar.className = 'action-bar';
    if (currentUser) bar.innerHTML = `<button id="likeBtn" class="btn-like" onclick="toggleLike()">${charData.likedByMe?'❤️':'🤍'} Like (${charData.likeCount})</button>`;
    if (currentUser?.id === charData.author_id) bar.innerHTML += `<a href="editor.html?edit=${id}" class="btn-edit">✏️ Edit</a><button class="btn-delete" onclick="showDeleteConfirm()">🗑 Delete</button>`;
    content.appendChild(bar);

    content.innerHTML += `<h1>${charData.name}</h1>
    <div class="char-author-row"><a href="profile.html?user=${encodeURIComponent(charData.author)}" class="char-author-link"><span>${charData.author_nickname || charData.author}</span></a></div>`;
    
    if (tabData.length > 0) content.appendChild(buildTabBar(charData));
    const tc = document.createElement('div'); tc.id = 'tabContent'; content.appendChild(tc);
    renderTab(0);

    infobox.innerHTML = '';
    if (charData.image) infobox.innerHTML += `<img src="${charData.image}" style="width:100%;border-radius:10px;margin-bottom:10px;border:2px solid var(--accent-violet);">`;
    if (charData.infobox_desc) infobox.innerHTML += `<p style="font-size:13px;color:var(--text-soft);margin-bottom:10px;">${charData.infobox_desc}</p>`;
    if (charData.infobox?.length) {
        let tbl = '<table class="infobox-table">';
        charData.infobox.forEach(i => tbl += `<tr><td>${i.label}</td><td>${i.value}</td></tr>`);
        infobox.innerHTML += tbl + '</table>';
    }
    renderComments(charData.comments || []);
}
loadPage();