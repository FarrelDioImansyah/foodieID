let currentUser = null;
let isEditing = false;

// Redirect if not logged in
currentUser = JSON.parse(localStorage.getItem('foodie_currentUser'));
if (!currentUser) {
    window.location.href = 'login.html';
}

function switchSection(name, btn) {
    ['profil', 'disimpan', 'ditulis'].forEach(s => {
        document.getElementById('section-' + s).style.display = 'none';
    });
    document.querySelectorAll('.section-tab').forEach(t => t.classList.remove('active'));
    document.getElementById('section-' + name).style.display = 'block';
    btn.classList.add('active');

    if (name === 'disimpan') loadSavedRecipes();
    if (name === 'ditulis') loadMyRecipes();
}

function toggleEdit() {
    isEditing = true;
    ['field-nama', 'field-bio'].forEach(id => {
        document.getElementById(id).removeAttribute('disabled');
    });
    document.getElementById('save-btn-wrapper').style.display = 'flex';
    document.getElementById('editBtn').style.display = 'none';
}

function cancelEdit() {
    isEditing = false;
    ['field-nama', 'field-bio'].forEach(id => {
        document.getElementById(id).setAttribute('disabled', true);
    });
    document.getElementById('save-btn-wrapper').style.display = 'none';
    document.getElementById('editBtn').style.display = '';
    loadProfile(); // Reset to saved values
}

async function saveProfile() {
    const updatedFields = {
        nama: document.getElementById('field-nama').value.trim(),
        bio: document.getElementById('field-bio').value.trim(),
    };

    try {
        await db.updateUser(currentUser.id, updatedFields);
        currentUser = JSON.parse(localStorage.getItem('foodie_currentUser'));

        // Update header
        document.getElementById('header-username').textContent = updatedFields.nama || currentUser.username;

        isEditing = false;
        ['field-nama', 'field-bio'].forEach(id => {
            document.getElementById(id).setAttribute('disabled', true);
        });
        document.getElementById('save-btn-wrapper').style.display = 'none';
        document.getElementById('editBtn').style.display = '';

        // Toast feedback
        showToast('Profil berhasil disimpan!', 'success');
    } catch (err) {
        showToast('Gagal menyimpan: ' + err.message, 'danger');
    }
}

function handleAvatarChange(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
        const base64 = e.target.result;
        const imgEl = document.getElementById('avatar-img');
        const iconEl = document.getElementById('avatar-icon');
        imgEl.src = base64;
        imgEl.style.display = 'block';
        iconEl.style.display = 'none';
        await db.updateUser(currentUser.id, { avatar: base64 });
        currentUser = JSON.parse(localStorage.getItem('foodie_currentUser'));
        showToast('Foto profil diperbarui!', 'success');
    };
    reader.readAsDataURL(file);
}

function loadProfile() {
    currentUser = JSON.parse(localStorage.getItem('foodie_currentUser'));
    if (!currentUser) return;

    document.getElementById('header-username').textContent = currentUser.nama || currentUser.username;
    document.getElementById('header-role').textContent = currentUser.role === 'admin' ? 'Admin' : 'Member';

    document.getElementById('field-username').value = currentUser.username || '';
    document.getElementById('field-nama').value = currentUser.nama || '';
    document.getElementById('field-bio').value = currentUser.bio || '';

    // Avatar
    if (currentUser.avatar) {
        document.getElementById('avatar-img').src = currentUser.avatar;
        document.getElementById('avatar-img').style.display = 'block';
        document.getElementById('avatar-icon').style.display = 'none';
    }

    // Bergabung stat (use id as proxy if no join date)
    document.getElementById('stat-bergabung').textContent = currentUser.joinYear || '2026';
}

async function loadSavedRecipes() {
    const container = document.getElementById('saved-recipes-list');
    const bookmarks = JSON.parse(localStorage.getItem('foodie_bookmarks')) || [];
    const allRecipes = await db.getRecipes();
    const saved = allRecipes.filter(r => bookmarks.includes(r.id));

    document.getElementById('stat-resep-disimpan').textContent = saved.length;

    if (saved.length === 0) {
        container.innerHTML = `
                    <div class="col-12 text-center py-5 text-muted">
                        <i class="fa-regular fa-bookmark fa-3x mb-3 text-warning"></i>
                        <p class="mb-0">Belum ada resep yang disimpan.</p>
                        <a href="resep.html" class="btn btn-sm btn-outline-warning rounded-pill mt-3 px-4">Jelajahi Resep</a>
                    </div>`;
        return;
    }

    container.innerHTML = saved.map(recipe => `
                <div class="col-md-6 mb-3">
                    <div class="recipe-saved-card card h-100" onclick="window.location.href='resep-detail.html?id=${recipe.id}'">
                        <div style="height:160px;overflow:hidden;">
                            <img src="${recipe.image}" class="w-100 h-100" style="object-fit:cover;" alt="${recipe.title}">
                        </div>
                        <div class="card-body p-3">
                            <h6 class="fw-bold text-dark mb-1 text-truncate">${recipe.title}</h6>
                            <p class="text-muted small mb-2"><i class="fa-solid fa-circle-user text-warning me-1"></i>${recipe.author}</p>
                            <div class="d-flex justify-content-between small text-muted pt-2 border-top">
                                <span><i class="fa-solid fa-star text-warning me-1"></i>${recipe.rating}</span>
                                <span><i class="fa-solid fa-heart text-danger me-1"></i>${recipe.likes}</span>
                                <span class="badge rounded-pill px-2" style="background:#fff3e0;color:var(--primary-color);font-size:0.7rem;">
                                    ${recipe.status === 'approved' ? 'Disetujui' : recipe.status === 'pending' ? 'Menunggu' : 'Ditolak'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');
}

async function loadMyRecipes() {
    const container = document.getElementById('my-recipes-list');
    const allRecipes = await db.getRecipes();
    const mine = allRecipes.filter(r => r.author === currentUser.username);

    document.getElementById('stat-resep-ditulis').textContent = mine.length;

    if (mine.length === 0) {
        container.innerHTML = `
                    <div class="col-12 text-center py-5 text-muted">
                        <i class="fa-solid fa-bowl-food fa-3x mb-3 text-warning"></i>
                        <p class="mb-0">Belum ada resep yang ditulis.</p>
                        <a href="resep.html" class="btn btn-sm btn-outline-warning rounded-pill mt-3 px-4">Tulis Resep</a>
                    </div>`;
        return;
    }

    const statusBadge = {
        approved: ['bg-success-subtle text-success', 'Disetujui'],
        pending: ['bg-warning-subtle text-warning', 'Menunggu'],
        rejected: ['bg-danger-subtle text-danger', 'Ditolak'],
    };

    container.innerHTML = mine.map(recipe => {
        const [badgeClass, badgeText] = statusBadge[recipe.status] || statusBadge.pending;
        return `
                <div class="col-md-6 mb-3">
                    <div class="recipe-saved-card card h-100" onclick="window.location.href='resep-detail.html?id=${recipe.id}'">
                        <div style="height:160px;overflow:hidden;position:relative;">
                            <img src="${recipe.image}" class="w-100 h-100" style="object-fit:cover;" alt="${recipe.title}">
                            <span class="badge position-absolute top-0 end-0 m-2 rounded-pill ${badgeClass}" style="font-size:0.72rem;">${badgeText}</span>
                        </div>
                        <div class="card-body p-3">
                            <h6 class="fw-bold text-dark mb-1 text-truncate">${recipe.title}</h6>
                            <div class="d-flex justify-content-between small text-muted pt-2 border-top mt-2">
                                <span><i class="fa-solid fa-star text-warning me-1"></i>${recipe.rating}</span>
                                <span><i class="fa-solid fa-heart text-danger me-1"></i>${recipe.likes}</span>
                                <span><i class="fa-solid fa-eye text-primary me-1"></i>${recipe.views}</span>
                            </div>
                        </div>
                    </div>
                </div>`;
    }).join('');
}

function showToast(msg, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `alert alert-${type} position-fixed shadow`;
    toast.style.cssText = 'bottom:30px;right:30px;z-index:9999;padding:14px 22px;border-radius:12px;font-weight:500;min-width:240px;';
    toast.innerHTML = `<i class="fa-solid fa-${type === 'success' ? 'circle-check' : 'circle-exclamation'} me-2"></i>${msg}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

document.addEventListener('DOMContentLoaded', async () => {
    loadProfile();
    // Pre-load stats
    const allRecipes = await db.getRecipes();
    const bookmarks = JSON.parse(localStorage.getItem('foodie_bookmarks')) || [];
    document.getElementById('stat-resep-disimpan').textContent = allRecipes.filter(r => bookmarks.includes(r.id)).length;
    document.getElementById('stat-resep-ditulis').textContent = allRecipes.filter(r => r.author === currentUser.username).length;
});