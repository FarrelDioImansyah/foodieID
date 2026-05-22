// Initialize admin page with Supabase‑backed data
    document.addEventListener('DOMContentLoaded', async () => {
        await updateStats();
        await renderTable();
    });

    // Check admin authentication
    const currentUser = JSON.parse(localStorage.getItem('foodie_currentUser'));
    if (!currentUser || currentUser.role !== 'admin') {
        window.location.href = 'login.html';
    }

    let currentTab = 'resep';

    // Fetch counts from Supabase (fallback to localStorage)
    async function updateStats() {
        const [recipes, reviews, events, users] = await Promise.all([
            db.getRecipes(),
            db.getReviews(),
            db.getEvents(),
            db.getUsers()
        ]);
        document.getElementById('stat-resep').innerText = recipes.filter(r => r.status === 'pending').length;
        document.getElementById('stat-review').innerText = reviews.filter(r => r.status === 'pending').length;
        document.getElementById('stat-event').innerText = events.filter(e => e.status === 'pending').length;
        document.getElementById('stat-member').innerText = users.length;
    }

    function switchTab(tab) {
        currentTab = tab;
        document.querySelectorAll('.admin-tab').forEach(el => el.classList.remove('active'));
        document.querySelector(`.admin-tab[data-tab="${tab}"]`).classList.add('active');
        const colName = document.getElementById('col-name');
        if (tab === 'resep') colName.innerText = 'Resep';
        else if (tab === 'review') colName.innerText = 'Restoran';
        else if (tab === 'event') colName.innerText = 'Event';
        else if (tab === 'pengguna') colName.innerText = 'Username';
        renderTable();
    }

    // Centralised action handler using db manager
    async function handleAction(type, id, action) {
        if (action === 'delete') {
            await db.deleteItem(type, id);
        } else if (action === 'approve' || action === 'reject') {
            const status = action === 'approve' ? 'approved' : 'rejected';
            const updateFn = {
                resep: db.updateRecipe,
                review: db.updateReview,
                event: db.updateEvent,
                pengguna: null // users are not approved/rejected
            }[type];
            if (updateFn) await updateFn(id, { status });
        }
        await updateStats();
        await renderTable();
    }

    // Render table based on current tab
    async function renderTable() {
        const tbody = document.getElementById('admin-table-body');
        let data = [];
        let html = '';
        if (currentTab === 'resep') {
            data = await db.getRecipes();
            html = data.map(item => `
                <tr>
                    <td>${item.title}</td>
                    <td>${item.author}</td>
                    <td>Hari Ini</td>
                    <td><span class="badge border border-secondary text-secondary rounded-pill"><i class="fa-regular fa-clock"></i> ${item.status}</span></td>
                    <td class="text-end">
                        ${item.status === 'pending' ? `
                            <button class="btn btn-sm btn-outline-success rounded-pill px-3" onclick="handleAction('resep', ${item.id}, 'approve')">Setujui</button>
                            <button class="btn btn-sm btn-outline-danger rounded-pill px-3" onclick="handleAction('resep', ${item.id}, 'reject')">Tolak</button>
                        ` : `
                            <button class="btn btn-sm btn-outline-danger rounded-pill px-3" onclick="handleAction('resep', ${item.id}, 'delete')">Hapus</button>
                            <button class="btn btn-sm btn-warning rounded-pill px-3"
onclick="setRecipeOfDay(${item.id})">
    Jadikan ROTD
</button>
                        `}
                    </td>
                </tr>`).join('');
        } else if (currentTab === 'review') {
            data = await db.getReviews();
            html = data.map(item => `
                <tr>
                    <td>${item.restaurant}</td>
                    <td>${item.author}</td>
                    <td>Hari Ini</td>
                    <td><span class="badge border border-secondary text-secondary rounded-pill"><i class="fa-regular fa-clock"></i> ${item.status}</span></td>
                    <td class="text-end">
                        ${item.status === 'pending' ? `
                            <button class="btn btn-sm btn-outline-success rounded-pill px-3" onclick="handleAction('review', ${item.id}, 'approve')">Setujui</button>
                            <button class="btn btn-sm btn-outline-danger rounded-pill px-3" onclick="handleAction('review', ${item.id}, 'reject')">Tolak</button>
                        ` : `
                            <button class="btn btn-sm btn-outline-danger rounded-pill px-3" onclick="handleAction('review', ${item.id}, 'delete')">Hapus</button>
                        `}
                    </td>
                </tr>`).join('');
        } else if (currentTab === 'event') {
            data = await db.getEvents();
            html = data.map(item => `
                <tr>
                    <td>${item.title}</td>
                    <td>Admin</td>
                    <td>${item.date}</td>
                    <td><span class="badge border border-secondary text-secondary rounded-pill"><i class="fa-regular fa-clock"></i> ${item.status}</span></td>
                    <td class="text-end">
                        ${item.status === 'pending' ? `
                            <button class="btn btn-sm btn-outline-success rounded-pill px-3" onclick="handleAction('event', ${item.id}, 'approve')">Setujui</button>
                            <button class="btn btn-sm btn-outline-danger rounded-pill px-3" onclick="handleAction('event', ${item.id}, 'reject')">Tolak</button>
                        ` : `
                            <button class="btn btn-sm btn-outline-danger rounded-pill px-3" onclick="handleAction('event', ${item.id}, 'delete')">Hapus</button>
                        `}
                    </td>
                </tr>`).join('');
        } else if (currentTab === 'pengguna') {
            data = await db.getUsers();
            html = data.map(item => `
                <tr>
                    <td>${item.username}</td>
                    <td>-</td>
                    <td>-</td>
                    <td><span class="badge border border-secondary text-secondary rounded-pill">${item.role}</span></td>
                    <td class="text-end">
                        ${item.role !== 'admin' ? `<button class="btn btn-sm btn-outline-danger rounded-pill px-3" onclick="handleAction('pengguna', ${item.id}, 'delete')">Hapus</button>` : ''}
                    </td>
                </tr>`).join('');
        }
        tbody.innerHTML = html || '<tr><td colspan="5" class="text-center py-4 text-muted">Tidak ada data</td></tr>';
    }
    async function setRecipeOfDay(id) {

    localStorage.setItem('foodie_recipe_of_day', id);

    alert('Recipe of The Day berhasil diubah!');
}