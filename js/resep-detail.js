let currentRecipe = null;
let recipeId = null;

document.addEventListener('DOMContentLoaded', () => {
    // 1. Get Recipe ID from URL Parameter
    const urlParams = new URLSearchParams(window.location.search);
    recipeId = parseInt(urlParams.get('id'));

    if (!recipeId) {
        alert('Pilih resep terlebih dahulu!');
        window.location.href = 'resep.html';
        return;
    }

    // 2. Load recipes data from LocalStorage
    const recipes = JSON.parse(localStorage.getItem('foodie_recipes')) || [];
    currentRecipe = recipes.find(r => r.id === recipeId);

    if (!currentRecipe) {
        alert('Resep tidak ditemukan!');
        window.location.href = 'resep.html';
        return;
    }

    // 3. Increment Views Locally
    let viewedRecipes =
        JSON.parse(localStorage.getItem('foodie_viewed_recipes')) || [];

    // cek apakah resep sudah pernah dibuka
    if (!viewedRecipes.includes(recipeId)) {

        currentRecipe.views =
            (currentRecipe.views || 0) + 1;

        // simpan id resep yang sudah dilihat
        viewedRecipes.push(recipeId);

        localStorage.setItem(
            'foodie_viewed_recipes',
            JSON.stringify(viewedRecipes)
        );

        localStorage.setItem(
            'foodie_recipes',
            JSON.stringify(recipes)
        );
    }

    // 4. Populate Page with Recipe Info
    document.title = `${currentRecipe.title} - FoodieID`;
    document.getElementById('recipeTitle').innerText = currentRecipe.title;
    document.getElementById('recipeHeroImage').style.backgroundImage = `url('${currentRecipe.image}')`;
    document.getElementById('recipeRatingBadge').innerHTML = currentRecipe.rating ?? 0;
    document.getElementById('recipeAuthorBadge').innerHTML = `<i class="fa-solid fa-circle-user me-1 text-white"></i> ${currentRecipe.author || 'Anonim'}`;

    document.getElementById('metaViews').innerText = currentRecipe.views;
    document.getElementById('metaLikes').innerText = currentRecipe.likes || 0;
    document.getElementById('metaPortion').innerText = (currentRecipe.id === 1) ? '2-3 Porsi' : (currentRecipe.id === 2) ? '4 Porsi' : '6-8 Porsi';

    // 5. Load Ingredients
    const ingredientsList = document.getElementById('ingredientsList');
    const defaultIngredients = [
        'Bahan-bahan pilihan segar',
        'Bumbu dapur pelengkap sesuai selera',
        'Air dan minyak secukupnya'
    ];
    const ingredients = currentRecipe.ingredients || defaultIngredients;
    ingredientsList.innerHTML = ingredients.map((ing, idx) => `
                <label class="ingredient-item w-100" for="ing-${idx}">
                    <input type="checkbox" class="ingredient-checkbox" id="ing-${idx}">
                    <span class="ingredient-text fw-medium text-dark">${ing}</span>
                </label>
            `).join('');

    // 6. Load Instructions
    const instructionsList = document.getElementById('instructionsList');
    const defaultInstructions = [
        'Persiapkan semua bahan di atas meja masak.',
        'Panaskan wajan, tumis bahan dan bumbu hingga harum.',
        'Sajikan hangat selagi lezat.'
    ];
    const instructions = currentRecipe.instructions || defaultInstructions;
    instructionsList.innerHTML = instructions.map((step, idx) => `
                <div class="instruction-step">
                    <div class="instruction-number">${idx + 1}</div>
                    <div class="instruction-content p-3 bg-white border border-light shadow-sm rounded-3">
                        <p class="mb-0 text-dark" style="line-height: 1.6;">${step}</p>
                    </div>
                </div>
            `).join('');

    // 7. Load Bookmarks button state
    updateBookmarkButtonState();
    updateLikeButtonState();
    initRatingSystem();
    // 8. Load user profile for comments
    const currentUser = JSON.parse(localStorage.getItem('foodie_currentUser'));
    const userAvatar = document.getElementById('userAvatar');
    if (currentUser) {

        if (currentUser.avatar) {

            userAvatar.innerHTML = `
            <img src="${currentUser.avatar}"
                 style="
                    width:100%;
                    height:100%;
                    object-fit:cover;
                    border-radius:50%;
                 ">
        `;

            userAvatar.style.background = 'transparent';

        } else {

            userAvatar.innerText =
                currentUser.username.charAt(0).toUpperCase();

            userAvatar.style.backgroundColor =
                'var(--primary-color)';
        }

    } else {

        userAvatar.innerText = '?';
        userAvatar.style.backgroundColor = '#6c757d';
    }

    // 9. Load Comments
    loadComments();

    // 10. Handle Comment Submission
    const commentForm = document.getElementById('commentForm');
    commentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = JSON.parse(localStorage.getItem('foodie_currentUser'));
        if (!user) {
            alert('Silakan login terlebih dahulu untuk menulis ulasan.');
            window.location.href = 'login.html';
            return;
        }

        const commentText = document.getElementById('commentText').value.trim();
        if (!commentText) return;

        const commentsKey = `foodie_comments_recipe_${recipeId}`;
        const comments = JSON.parse(localStorage.getItem(commentsKey)) || [];

        const newComment = {
            id: Date.now(),
            username: user.username,
            avatar: user.avatar || null,
            text: commentText,
            date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

        };

        comments.push(newComment);
        localStorage.setItem(commentsKey, JSON.stringify(comments));

        document.getElementById('commentText').value = '';
        loadComments();
    });
});

// Like recipe interaction
function likeRecipe() {

    const currentUser = JSON.parse(localStorage.getItem('foodie_currentUser'));

    if (!currentUser) {
        alert('Silakan login terlebih dahulu');
        window.location.href = 'login.html';
        return;
    }

    const recipes = JSON.parse(localStorage.getItem('foodie_recipes')) || [];
    const rIndex = recipes.findIndex(r => r.id === recipeId);

    if (rIndex === -1) return;

    // buat array likedBy kalau belum ada
    if (!recipes[rIndex].likedBy) {
        recipes[rIndex].likedBy = [];
    }

    // cek apakah user sudah like
    const alreadyLiked =
        recipes[rIndex].likedBy.includes(currentUser.username);

    if (alreadyLiked) {
        const btnLike = document.getElementById('btnLike');

        btnLike.classList.remove('btn-warning');
        btnLike.classList.add('btn-success');

        btnLike.innerHTML =
            `<i class="fa-solid fa-circle-check me-2"></i> Sudah Memberikan Suka`;

        btnLike.disabled = true;

        return;

    }

    // tambah like
    recipes[rIndex].likes = (recipes[rIndex].likes || 0) + 1;

    // simpan username yang like
    recipes[rIndex].likedBy.push(currentUser.username);

    localStorage.setItem('foodie_recipes', JSON.stringify(recipes));

    currentRecipe = recipes[rIndex];

    // update tampilan
    document.getElementById('metaLikes').innerText =
        recipes[rIndex].likes;

    // ubah tombol
    const btnLike = document.getElementById('btnLike');

    btnLike.classList.remove('btn-warning');
    btnLike.classList.add('btn-success');

    btnLike.innerHTML =
        `<i class="fa-solid fa-circle-check me-2"></i> Disukai!`;

    btnLike.disabled = true;
}

// Bookmark recipe interaction
function bookmarkRecipe() {
    let bookmarks = JSON.parse(localStorage.getItem('foodie_bookmarks')) || [];
    const btnBookmark = document.getElementById('btnBookmark');

    if (bookmarks.includes(recipeId)) {
        // Remove bookmark
        bookmarks = bookmarks.filter(id => id !== recipeId);
        btnBookmark.innerHTML = `<i class="fa-regular fa-bookmark me-2"></i> Simpan Resep`;
        btnBookmark.classList.add('action-btn-outline');
        btnBookmark.classList.remove('btn-warning', 'text-white');
    } else {
        // Add bookmark
        bookmarks.push(recipeId);
        btnBookmark.innerHTML = `<i class="fa-solid fa-bookmark me-2"></i> Tersimpan!`;
        btnBookmark.classList.remove('action-btn-outline');
        btnBookmark.classList.add('btn-warning', 'text-white');
    }
    localStorage.setItem('foodie_bookmarks', JSON.stringify(bookmarks));
}

function updateBookmarkButtonState() {
    const bookmarks = JSON.parse(localStorage.getItem('foodie_bookmarks')) || [];
    const btnBookmark = document.getElementById('btnBookmark');
    if (bookmarks.includes(recipeId)) {
        btnBookmark.innerHTML = `<i class="fa-solid fa-bookmark me-2"></i> Tersimpan!`;
        btnBookmark.classList.remove('action-btn-outline');
        btnBookmark.classList.add('btn-warning', 'text-white');
    }
}
function updateLikeButtonState() {

    const currentUser =
        JSON.parse(localStorage.getItem('foodie_currentUser'));

    if (!currentUser) return;

    const recipes =
        JSON.parse(localStorage.getItem('foodie_recipes')) || [];

    const recipe =
        recipes.find(r => r.id === recipeId);

    if (!recipe) return;

    // kalau belum ada likedBy
    if (!recipe.likedBy) {
        recipe.likedBy = [];
    }

    const btnLike =
        document.getElementById('btnLike');

    // cek apakah user sudah like
    if (recipe.likedBy.includes(currentUser.username)) {

        btnLike.classList.remove('btn-warning');

        btnLike.classList.add('btn-success');

        btnLike.innerHTML =
            `<i class="fa-solid fa-circle-check me-2"></i> Sudah Memberikan Suka`;

        btnLike.disabled = true;

    } else {

        btnLike.classList.remove('btn-success');

        btnLike.classList.add('btn-warning');

        btnLike.innerHTML =
            `<i class="fa-solid fa-heart me-2"></i> Beri Suka`;

        btnLike.disabled = false;
    }
}

// Load comments
function loadComments() {
    const commentsKey = `foodie_comments_recipe_${recipeId}`;
    const comments = JSON.parse(localStorage.getItem(commentsKey)) || [];

    // Add some default mock comments if none exists
    if (comments.length === 0) {
        const defaultComments = [
            { id: 101, username: 'Andi123', text: 'Resepnya gampang banget dipraktikkin! Rasanya enak pas buat makan keluarga.', date: '21 Mei 2026' },
            { id: 102, username: 'Siti_Kitchen', text: 'Langkah-langkahnya jelas banget. Anak-anak saya suka masakan ini.', date: '19 Mei 2026' }
        ];
        localStorage.setItem(commentsKey, JSON.stringify(defaultComments));
        comments.push(...defaultComments);
    }

    document.getElementById('commentsCount').innerText = comments.length;

    const commentsList = document.getElementById('commentsList');
    commentsList.innerHTML = comments.map(c => `
                <div class="d-flex gap-3 p-3 bg-light rounded-3 border-light align-items-start">
                    <div class="comment-avatar" 
     style="width:40px; height:40px; font-size:1rem; background-color: #ffca28; color: #333; overflow:hidden;">

    ${c.avatar
            ? `<img src="${c.avatar}" 
            style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`
            : c.username.charAt(0).toUpperCase()
        }

</div>
                    <div class="flex-grow-1">
                        <div class="d-flex justify-content-between mb-1">
                            <span class="fw-bold text-dark text-decoration-none small">${c.username}</span>
                            <span class="text-muted" style="font-size: 0.75rem;">${c.date}</span>
                        </div>
                        <p class="mb-0 text-muted small" style="line-height: 1.5;">${c.text}</p>
                    </div>
                </div>
            `).reverse().join(''); // Show latest comments first
}

// Share recipe
function shareRecipe() {
    const tempUrl = window.location.href;
    navigator.clipboard.writeText(tempUrl).then(() => {
        alert('Link resep berhasil disalin ke clipboard! Bagikan ke teman-temanmu.');
    }).catch(err => {
        alert('Gagal menyalin link.');
    });
}
// ===== RATING BINTANG =====

function initRatingSystem() {

    const currentUser =
        JSON.parse(localStorage.getItem('foodie_currentUser'));

    if (!currentUser) return;

    const stars =
        document.querySelectorAll('.rating-star');

    const ratingKey =
        `foodie_rating_${recipeId}_${currentUser.username}`;

    const savedRating =
        localStorage.getItem(ratingKey);

    // tampilkan rating lama kalau ada
    if (savedRating) {
        updateStars(parseInt(savedRating));
    }

    stars.forEach(star => {

        star.addEventListener('click', () => {

            const rating =
                parseInt(star.dataset.rating);

            // simpan rating user
            localStorage.setItem(ratingKey, rating);

            updateStars(rating);
            let recipes =
                JSON.parse(localStorage.getItem('foodie_recipes')) || [];

            const recipeIndex =
                recipes.findIndex(r => r.id === recipeId);

            if (recipeIndex !== -1) {

                // simpan semua rating user
                if (!recipes[recipeIndex].ratings) {
                    recipes[recipeIndex].ratings = {};
                }

                // simpan rating berdasarkan username
                recipes[recipeIndex].ratings[currentUser.username] = rating;

                // hitung rata-rata
                const ratingValues =
                    Object.values(recipes[recipeIndex].ratings);

                const totalRating =
                    ratingValues.reduce((a, b) => a + b, 0);

                const averageRating =
                    totalRating / ratingValues.length;

                // simpan rata-rata
                recipes[recipeIndex].rating =
                    averageRating.toFixed(1);

                localStorage.setItem(
                    'foodie_recipes',
                    JSON.stringify(recipes)
                );

                // update badge atas
                const ratingBadge =
                    document.getElementById('recipeRatingBadge');

                if (ratingBadge) {
                    ratingBadge.innerText = averageRating.toFixed(1);
                }
            }

            document.getElementById('ratingText')
                .innerText = `Kamu memberi ${rating} bintang`;
        });
    });
}

function updateStars(rating) {

    const stars =
        document.querySelectorAll('.rating-star');

    stars.forEach(star => {

        const starValue =
            parseInt(star.dataset.rating);

        if (starValue <= rating) {

            star.classList.remove('fa-regular');

            star.classList.add('fa-solid');

        } else {

            star.classList.remove('fa-solid');

            star.classList.add('fa-regular');
        }
    });
}