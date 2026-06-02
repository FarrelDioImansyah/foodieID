let allRecipes = [];

function toggleBookmark(id, element) {
    let bookmarks = JSON.parse(localStorage.getItem('foodie_bookmarks')) || [];
    if (bookmarks.includes(id)) {
        bookmarks = bookmarks.filter(bId => bId !== id);
        element.classList.replace('fa-solid', 'fa-regular');
        element.style.color = '';
    } else {
        bookmarks.push(id);
        element.classList.replace('fa-regular', 'fa-solid');
        element.style.color = '#ff9f29';
    }
    localStorage.setItem('foodie_bookmarks', JSON.stringify(bookmarks));
}

function renderRecipes(recipes) {
    const container = document.getElementById('recipe-list');
    const bookmarks = JSON.parse(localStorage.getItem('foodie_bookmarks')) || [];
    const approvedRecipes = recipes.filter(r => r.status === 'approved');

    document.getElementById('recipe-count').innerText = `Menampilkan ${approvedRecipes.length} resep`;

    if (approvedRecipes.length === 0) {
        container.innerHTML = `<div class="col-12 text-center py-5 text-muted"><i class="fa-solid fa-bowl-food fa-3x mb-3 text-warning"></i><p>Belum ada resep yang disetujui.</p></div>`;
        return;
    }

    container.innerHTML = approvedRecipes.map(recipe => {
        const isBookmarked = bookmarks.includes(recipe.id);
        const bkClass = isBookmarked ? 'fa-solid' : 'fa-regular';
        const bkStyle = isBookmarked ? 'style="color: #ff9f29;"' : '';
        return `
                <div class="col-md-4 mb-4 recipe-card-item" data-title="${recipe.title.toLowerCase()}" data-category="${recipe.category || 'Makanan Utama'}">
                    <div class="card h-100 position-relative border-0 shadow-sm rounded-4 overflow-hidden" style="transition: all 0.3s ease; cursor: pointer;" onclick="window.location.href='resep-detail.html?id=${recipe.id}'">
                        <div class="position-absolute" style="top:15px;right:15px;color:rgba(255,255,255,0.9);font-size:1.3rem;text-shadow:0 2px 4px rgba(0,0,0,0.3);z-index:10;">
                            <i class="${bkClass} fa-bookmark" ${bkStyle} onclick="event.stopPropagation();toggleBookmark(${recipe.id}, this)"></i>
                        </div>
                        <div class="overflow-hidden" style="height: 220px;">
                            <img src="${recipe.image}" class="card-img-top w-100 h-100" alt="${recipe.title}" style="object-fit:cover;transition:transform 0.5s ease;">
                        </div>
                        <div class="card-body d-flex flex-column p-4">
                            <h5 class="card-title fw-bold text-dark mb-2" style="font-size:1.1rem;line-height:1.4;">${recipe.title}</h5>
                            <p class="card-text text-muted small mb-3"><i class="fa-solid fa-circle-user text-warning me-1"></i> ${recipe.author} • Rekomendasi</p>
                            <div class="d-flex justify-content-between text-muted small mt-auto pt-3 border-top">
                                <span><i class="fa-solid fa-star text-warning me-1"></i><strong>${recipe.rating || 0}</strong></span>
                                <span><i class="fa-solid fa-heart text-danger me-1"></i><strong>${recipe.likes || 0}</strong></span>
                                <span><i class="fa-solid fa-eye text-primary me-1"></i><strong>${recipe.views || 0}</strong></span>
                            </div>
                        </div>
                    </div>
                </div>`;
    }).join('');
}

function filterRecipes(query) {
    const cards = document.querySelectorAll('.recipe-card-item');
    const q = query.toLowerCase();
    cards.forEach(card => {
        card.style.display = card.dataset.title.includes(q) ? '' : 'none';
    });
}

function filterByTag(btn, tag) {
    document.querySelectorAll('.tag').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    
    const cards = document.querySelectorAll('.recipe-card-item');
    cards.forEach(card => {
        if (tag === 'semua') {
            card.style.display = '';
        } else {
            const category = card.dataset.category;
            card.style.display = category === tag ? '' : 'none';
        }
    });
}
function convertToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.readAsDataURL(file);

        reader.onload = () => resolve(reader.result);

        reader.onerror = error => reject(error);
    });
}
document.addEventListener('DOMContentLoaded', async () => {
    allRecipes = await db.getRecipes();
    renderRecipes(allRecipes);

    const addForm = document.getElementById('addRecipeForm');
    if (addForm) {
        addForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const user = JSON.parse(localStorage.getItem('foodie_currentUser'));
            if (!user) {
                alert('Silakan login terlebih dahulu untuk menulis resep.');
                window.location.href = 'login.html';
                return;
            }

            const submitBtn = document.getElementById('submitRecipeBtn');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-1"></i> Mengirim...';

            const ingredientsRaw = document.getElementById('recipeIngredients').value;
            const instructionsRaw = document.getElementById('recipeInstructions').value;

            const newRecipe = {
                id: Date.now(),
                title: document.getElementById('recipeTitle').value,
                category: document.getElementById('recipeCategory').value,
                author: user.username,
                rating: 0,
                likes: 0,
                views: 0,

                image: await convertToBase64(
                    document.getElementById('recipeImage').files[0]
                ),

                status: 'pending',

                ingredients: ingredientsRaw
                    ? ingredientsRaw.split('\n')
                        .map(s => s.trim())
                        .filter(s => s)
                    : ['Bahan-bahan pilihan segar'],

                instructions: instructionsRaw
                    ? instructionsRaw.split('\n')
                        .map(s => s.trim())
                        .filter(s => s)
                    : ['Masak sesuai selera dan sajikan hangat.']
            };

            try {
                await db.addRecipe(newRecipe);
                alert('Resep berhasil dikirim! Menunggu persetujuan admin.');
                const modal = bootstrap.Modal.getInstance(document.getElementById('addRecipeModal'));
                modal.hide();
                addForm.reset();
                allRecipes = await db.getRecipes();
                renderRecipes(allRecipes);
            } catch (err) {
                alert('Gagal menyimpan resep: ' + err.message);
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Kirim Resep (Butuh Persetujuan)';
            }
        });
    }

    window.addEventListener('storage', async (event) => {
        if (event.key === 'foodie_recipes') {
            allRecipes = await db.getRecipes();
            renderRecipes(allRecipes);
        }
    });
});