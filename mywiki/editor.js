const params  = new URLSearchParams(window.location.search);
const editId  = params.get('edit');

let gallery     = [];
let currentUser = null;

function toggleTheme() {
    document.body.classList.toggle('light');
    localStorage.setItem('theme', document.body.classList.contains('light') ? 'light' : 'dark');
}
if (localStorage.getItem('theme') === 'light') document.body.classList.add('light');

// ── Fixed Image Extraction ──────────────────────────
function extractImages(content) {
    const images = [];
    const regex = /!\[.*?\]\s*\((data:image\/[^)]+)\)/gs;
    let match;
    while ((match = regex.exec(content)) !== null) {
        images.push(match[1]);
    }
    return { cleanText: content.replace(regex, '').trim(), images };
}

function addThumbnailToRow(row, src) {
    const img = document.createElement('img');
    img.src = src; img.className = 'gallery-preview-img';
    img.style.cssText = 'width:60px; height:60px; object-fit:cover; border-radius:6px; cursor:pointer; margin-right:5px; border:2px solid transparent;';
    img.onclick = () => { img.remove(); updatePreview(); };
    row.appendChild(img);
}

// ── Editor Functions ─────────────────────────────────
function addSection(title = '', content = '') {
    const container = document.getElementById('sections');
    const div = document.createElement('div'); div.className = 'editor-section-row dynamic-row';
    const data = extractImages(content);
    div.innerHTML = `<div class="section-header" style="display:flex;gap:10px;margin-bottom:10px">
        <input type="text" placeholder="Section title" value="${title}" style="flex:1;margin:0">
        <button class="btn-remove" onclick="this.parentElement.parentElement.remove();updatePreview();">✕</button>
    </div>
    <textarea class="editor-box" placeholder="Content...">${data.cleanText}</textarea>
    <div class="gallery-preview-row section-images"></div>
    <label class="upload-label" style="width:fit-content;padding:5px 10px;font-size:12px">📷 Add Image
        <input type="file" accept="image/*" style="display:none" onchange="handleInlineUpload(this)">
    </label>`;
    const imgRow = div.querySelector('.section-images');
    data.images.forEach(src => addThumbnailToRow(imgRow, src));
    container.appendChild(div);
}

function handleInlineUpload(input) {
    const file = input.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = e => { addThumbnailToRow(input.parentElement.previousElementSibling, e.target.result); updatePreview(); };
    reader.readAsDataURL(file);
}

function addInfo(label = '', value = '') {
    const div = document.createElement('div'); div.className = 'inforow';
    div.innerHTML = `<div class="inforow-inputs"><input placeholder="Label" value="${label}"><input placeholder="Value" value="${value}"><button class="btn-remove-inline" onclick="this.parentElement.parentElement.remove()">✕</button></div>`;
    document.getElementById('infoboxFields').appendChild(div);
}

function addTab(title = '', content = '') {
    const container = document.getElementById('tabs');
    const div = document.createElement('div'); div.className = 'tab-row dynamic-row';
    const data = extractImages(content);
    div.innerHTML = `<div class="section-header" style="display:flex;gap:10px;margin-bottom:10px">
        <input type="text" placeholder="Tab name" value="${title}" style="flex:1;margin:0">
        <button class="btn-remove-inline" onclick="this.parentElement.parentElement.remove()">✕</button>
    </div>
    <textarea class="editor-box">${data.cleanText}</textarea>
    <div class="gallery-preview-row tab-images"></div>
    <label class="upload-label" style="width:fit-content;padding:5px 10px;font-size:12px">📷 Add Image
        <input type="file" accept="image/*" style="display:none" onchange="handleInlineUpload(this)">
    </label>`;
    const imgRow = div.querySelector('.tab-images');
    data.images.forEach(src => addThumbnailToRow(imgRow, src));
    container.appendChild(div);
}

function updatePreview() {
    const name = document.getElementById('name').value;
    const desc = document.getElementById('desc').value;
    let html = `<h1>${name || 'Character Name'}</h1><p>${desc}</p>`;
    document.querySelectorAll('#sections .editor-section-row').forEach(s => {
        html += `<h2>${s.querySelector('input').value}</h2><p>${s.querySelector('textarea').value}</p>`;
    });
    document.getElementById('previewBox').innerHTML = html;
}

// ── Fixed Main Image Upload ──────────────────────────
const imageUpload = document.getElementById('imageUpload');
if (imageUpload) {
    imageUpload.addEventListener('change', function () {
        const file = this.files[0]; if (!file) return;
        const reader = new FileReader();
        reader.onload = e => { 
            const base64 = e.target.result;
            document.getElementById('image').value = base64; 
            // Show the preview in the infobox card
            document.getElementById('imagePreview').innerHTML = `<img src="${base64}" style="width:100%; border-radius:10px; border:2px solid var(--accent-violet);">`;
        };
        reader.readAsDataURL(file);
    });
}

async function saveCharacter() {
    const sections = [];
    document.querySelectorAll('#sections .editor-section-row').forEach(div => {
        let txt = div.querySelector('textarea').value;
        div.querySelectorAll('.section-images img').forEach(img => txt += `\n![img](${img.src})`);
        sections.push({ title: div.querySelector('input').value, content: txt });
    });
    const tabs = [];
    document.querySelectorAll('#tabs .tab-row').forEach(div => {
        let txt = div.querySelector('textarea').value;
        div.querySelectorAll('.tab-images img').forEach(img => txt += `\n![img](${img.src})`);
        tabs.push({ title: div.querySelector('input').value, content: txt });
    });
    const infobox = [];
    document.querySelectorAll('#infoboxFields .inforow').forEach(div => {
        const ins = div.querySelectorAll('input');
        infobox.push({ label: ins[0].value, value: ins[1].value });
    });

    const body = {
        name: document.getElementById('name').value,
        description: document.getElementById('desc').value,
        image: document.getElementById('image').value,
        visibility: document.getElementById('visibility').value,
        sections, tabs, infobox, gallery,
        theme_main: document.getElementById('mainColor').value,
        theme_accent: document.getElementById('accentColor').value,
        categories: document.getElementById('categories').value.split(',').map(c=>c.trim()),
        id: editId ? Number(editId) : undefined
    };

    const res = await fetch('api/character_save.php', { method:'POST', headers:{'Content-Type':'application/json'}, credentials:'include', body: JSON.stringify(body) });
    const data = await res.json();
    if (res.ok) window.location.href = 'view.html?id=' + data.id;
}

async function loadEditData() {
    if (!editId) return;
    const res = await fetch('api/character_get.php?id=' + editId, { credentials: 'include' });
    const data = await res.json();
    document.getElementById('name').value = data.name;
    document.getElementById('desc').value = data.description;
    document.getElementById('image').value = data.image;
    if (data.image) document.getElementById('imagePreview').innerHTML = `<img src="${data.image}" style="width:100%; border-radius:10px; border:2px solid var(--accent-violet);">`;
    (data.sections || []).forEach(s => addSection(s.title, s.content));
    (data.infobox || []).forEach(i => addInfo(i.label, i.value));
    (data.tabs || []).forEach(t => addTab(t.title, t.content));
}

(async () => {
    const res = await fetch('api/session.php', { credentials: 'include' });
    currentUser = JSON.parse(await res.text());
    renderUserPanel(currentUser);
    await loadEditData();
})();