const params          = new URLSearchParams(window.location.search);
const selectedCategory = params.get('category');
const searchQuery     = params.get('search');

const list           = document.getElementById('charactersList');
const categoriesBox  = document.getElementById('categoriesList');
const searchInput    = document.getElementById('searchInput');

// ── Theme ────────────────────────────────────────────────────
function toggleTheme() {
    document.body.classList.toggle('light');
    localStorage.setItem('theme', document.body.classList.contains('light') ? 'light' : 'dark');
}
if (localStorage.getItem('theme') === 'light') document.body.classList.add('light');

// ── Search wiring ────────────────────────────────────────────
if (searchInput) {
    if (searchQuery) searchInput.value = searchQuery;

    searchInput.addEventListener('input', () => {
        const val = searchInput.value.toLowerCase();
        document.querySelectorAll('.character-card').forEach(card => {
            card.style.display = card.innerText.toLowerCase().includes(val) ? '' : 'none';
        });
    });
}

// ── Load data ────────────────────────────────────────────────
async function loadCharacters() {
    const qs = new URLSearchParams();
    if (selectedCategory) qs.set('category', selectedCategory);
    if (searchQuery)       qs.set('search',   searchQuery);

    const res  = await fetch('api/characters_list.php?' + qs, { credentials: 'include' });
    const data = await res.json();

    // Sidebar categories
    if (categoriesBox) {
        data.allCategories.forEach(cat => {
            const a = document.createElement('a');
            a.href      = 'index.html?category=' + encodeURIComponent(cat);
            a.textContent = cat;
            categoriesBox.appendChild(a);
        });
    }

    // Character cards
    data.characters.forEach(char => {
        const card = document.createElement('a');
        card.href      = 'view.html?id=' + char.id;
        card.className = 'character-card';
        card.innerHTML = `
            <img src="${char.image || 'placeholder.gif'}" alt="${char.name}">
            <h3>${char.name}</h3>
            <p>${char.description || ''}</p>
        `;
        list.appendChild(card);
    });

    // Re-apply live search if there's a query
    if (searchQuery && searchInput) {
        searchInput.dispatchEvent(new Event('input'));
    }
}

loadCharacters();
