// data.js - Mock data and universal cloud database handler for FoodieID

// --- SUPABASE CONFIGURATION ---
const supabaseUrl =
    localStorage.getItem('foodie_supabaseClient_url') || '';

const supabaseKey =
    localStorage.getItem('foodie_supabaseClient_key') || '';

const dbMode =
    localStorage.getItem('foodie_db_mode') || 'local';

let supabaseClient = null;

function initSupabase() {
    if (
        dbMode === 'supabaseClient' &&
        supabaseUrl &&
        supabaseKey &&
        typeof window.supabase !== 'undefined'
    ) {
        try {
            supabaseClient = window.supabase.createClient(
                supabaseUrl,
                supabaseKey
            );

            console.log('Supabase connected');
        } catch (e) {
            console.error(
                'Gagal menginisialisasi client Supabase:',
                e
            );
        }
    }
}

// Inisialisasi awal klien
initSupabase();

// --- DATA INITIALIZATION (LOCAL MOCK) ---
function initData() {
    if (!localStorage.getItem('foodie_users')) {
        const users = [
            { id: 1, username: 'admin', password: 'password', role: 'admin' },
            { id: 2, username: 'user123', password: 'password', role: 'user' }
        ];
        localStorage.setItem('foodie_users', JSON.stringify(users));
    }

    if (!localStorage.getItem('foodie_recipes')) {
        const recipes = [
            {
                id: 1,
                title: 'Nasi Goreng Seafood Pedas',
                category: 'Makanan Utama',
                author: 'Chef Juna',
                rating: 4.93,
                likes: 989,
                views: 80,
                image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80',
                status: 'approved',
                ingredients: [
                    '2 piring nasi putih (dingin lebih baik)',
                    '100 gram udang kupas segar',
                    '100 gram cumi, potong cincin',
                    '2 butir telur ayam, kocok lepas',
                    '3 siung bawang putih, cincang halus',
                    '5 buah cabai rawit merah, iris tipis',
                    '2 sendok makan kecap manis',
                    '1 sendok makan saus tiram',
                    'Garam, merica bubuk, dan kaldu bubuk secukupnya'
                ],
                instructions: [
                    'Panaskan sedikit minyak goreng di dalam wajan. Tumis bawang putih dan cabai rawit hingga harum.',
                    'Masukkan udang kupas dan cumi, tumis hingga seafood berubah warna dan matang.',
                    'Sisihkan seafood ke pinggir, tuang telur kocok lalu buat orak-arik hingga matang.',
                    'Masukkan nasi putih dingin, besarkan api kompor.',
                    'Tambahkan kecap manis, saus tiram, garam, merica, dan kaldu bubuk. Aduk cepat hingga merata.',
                    'Angkat dan sajikan Nasi Goreng Seafood Pedas selagi hangat.'
                ]
            },
            {
                id: 2,
                title: 'Soto Betawi',
                category: 'Sup',
                author: 'User123',
                rating: 4.5,
                likes: 500,
                views: 120,
                image: 'https://images.unsplash.com/photo-1548943487-a2e4f43b4850?auto=format&fit=crop&w=800&q=80',
                status: 'pending',
                ingredients: [
                    '500 gram daging sapi (sandung lamur), potong dadu',
                    '250 ml santan kental instan',
                    '250 ml susu cair full cream',
                    '1 liter air',
                    '2 lembar daun salam',
                    '3 lembar daun jeruk purut',
                    '1 batang serai dan memarkan',
                    'Bumbu Halus: 8 bawang merah, 4 bawang putih, 3 kemiri, ketumbar, jinten, garam dan gula secukupnya'
                ],
                instructions: [
                    'Rebus daging sapi hingga empuk. Angkat daging, saring kuah kaldunya.',
                    'Tumis bumbu halus bersama serai, daun salam, daun jeruk hingga matang dan harum.',
                    'Masukkan bumbu tumis ke dalam air kaldu berisi daging sapi. Didihkan.',
                    'Tuangkan susu cair dan santan kental perlahan sambil diaduk agar tidak pecah.',
                    'Bumbui dengan garam dan gula secukupnya, sajikan hangat dengan tomat dan emping.'
                ]
            },
            {
                id: 3,
                title: 'Resep Daging Rendang',
                category: 'Makanan Utama',
                author: 'Ibu Ani',
                rating: 5.0,
                likes: 1200,
                views: 300,
                image: 'https://images.unsplash.com/photo-1574484284002-952d92456975?auto=format&fit=crop&w=800&q=80',
                status: 'approved',
                ingredients: [
                    '1 kg daging sapi, potong menjadi 20-24 bagian',
                    '1.000 ml santan kental kelapa tua',
                    '1.000 ml santan encer',
                    '2 lembar daun kunyit, ikat simpul',
                    '4 lembar daun jeruk',
                    'Bumbu Halus: 150 gram cabai merah, 15 bawang merah, 8 bawang putih, jahe, lengkuas, pala bubuk, garam'
                ],
                instructions: [
                    'Didihkan santan encer, santan kental, bumbu halus, dan daun-daun di wajan besar sambil terus diaduk.',
                    'Masukkan potongan daging sapi, kecilkan api kompor.',
                    'Masak terus sambil diaduk sesekali hingga kuah menyusut, mengeluarkan minyak, dan berwarna cokelat gelap (3-4 jam).',
                    'Setelah kering dan daging empuk, matikan api. Rendang siap disajikan.'
                ]
            }
        ];
        localStorage.setItem('foodie_recipes', JSON.stringify(recipes));
    }

    if (!localStorage.getItem('foodie_events')) {
        const events = [
            { id: 1, title: 'Workshop bu Rusdi', category: 'Workshop', location: 'Lapangan Merah PENS', date: '17 Apr - 18 Apr', time: '10:00 - 22:00 WIB', attendees: 5000, price: 'Gratis', image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80', description: 'Bergabunglah dalam workshop kuliner eksklusif bersama Chef Rusdi. Pelajari teknik memasak tradisional dan modern yang akan meningkatkan skill kuliner Anda. Event ini akan menghadirkan demonstrasi langsung, sesi tanya jawab, dan kesempatan networking dengan chef profesional dan food enthusiast lainnya.', status: 'approved' },
            { id: 2, title: 'Masak Bareng Chef Juna', category: 'Workshop', location: 'Surabaya Town Square', date: '20 Mei', time: '15:00 - 18:00 WIB', attendees: 200, price: 'Rp 50.000', image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=800&q=80', description: 'Acara seru masak bersama Chef Juna yang terkenal dengan kreativitasnya dalam menciptakan resep fusion. Peserta akan diajarkan cara membuat hidangan spesial yang mudah diikuti namun tetap mengesankan. Termasuk live cooking demo, tasting session, dan goodie bag.', status: 'pending' }
        ];
        localStorage.setItem('foodie_events', JSON.stringify(events));
    }

    if (!localStorage.getItem('foodie_forums')) {
        const forums = [
            { id: 1, title: 'Makanan paling enak di daerah surabaya', category: 'Kuliner', description: 'Tips makanan yang enak di surabaya dong', author: 'Chef dio', date: '17 Apr - 18 Apr', replies: 250, views: 32, image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=80' },
            { id: 2, title: 'Rekomendasi tempat makan murah di Jakarta', category: 'Restoran', description: 'Ada yang tau?', author: 'user123', date: '20 Mei - 21 Mei', replies: 50, views: 120, image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80' }
        ];
        localStorage.setItem('foodie_forums', JSON.stringify(forums));
    }

    const existingForums = JSON.parse(localStorage.getItem('foodie_forums')) || [];
    existingForums.forEach(forum => {
        const commentsKey = `foodie_comments_forum_${forum.id}`;
        if (!localStorage.getItem(commentsKey)) {
            localStorage.setItem(commentsKey, JSON.stringify([]));
        }
    });

    if (!localStorage.getItem('foodie_reviews')) {
        const reviews = [
            { id: 1, restaurant: 'Warung Bu Nani', category: 'Restoran', location: 'Surabaya Timur', rating: 4.9, author: 'Chef dio', status: 'approved', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80' },
            { id: 2, restaurant: 'Sate Pak Kumis', category: 'Kaki Lima', location: 'Jakarta Selatan', rating: 4.5, author: 'user123', status: 'pending', image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80' }
        ];
        localStorage.setItem('foodie_reviews', JSON.stringify(reviews));
    }
}

// --- UNIVERSAL DATA ACCESS LAYER (db) ---
const db = {
    // Check if live supabaseClient mode is configured and loaded
    isCloud() {
        return dbMode === 'supabaseClient' && supabaseClient !== null;
    },

    // --- RECIPES ---
    async getRecipes() {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('recipes').select('*').order('id', { ascending: false });
            if (!error && data) return data;
            console.warn('Fallback ke LocalStorage karena error supabaseClient:', error);
        }
        return JSON.parse(localStorage.getItem('foodie_recipes')) || [];
    },

    async addRecipe(recipe) {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('recipes').insert([recipe]);
            if (error) throw new Error(error.message);
            return true;
        }
        const recipes = JSON.parse(localStorage.getItem('foodie_recipes')) || [];
        recipes.push(recipe);
        localStorage.setItem('foodie_recipes', JSON.stringify(recipes));
        return true;
    },

    async updateRecipe(id, updatedFields) {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('recipes').update(updatedFields).eq('id', id);
            if (error) throw new Error(error.message);
            return true;
        }
        const recipes = JSON.parse(localStorage.getItem('foodie_recipes')) || [];
        const idx = recipes.findIndex(r => r.id == id);
        if (idx !== -1) {
            recipes[idx] = { ...recipes[idx], ...updatedFields };
            localStorage.setItem('foodie_recipes', JSON.stringify(recipes));
        }
        return true;
    },

    // --- REVIEWS ---
    async getReviews() {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('reviews').select('*').order('id', { ascending: false });
            if (!error && data) return data;
        }
        return JSON.parse(localStorage.getItem('foodie_reviews')) || [];
    },

    async addReview(review) {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('reviews').insert([review]);
            if (error) throw new Error(error.message);
            return true;
        }
        const reviews = JSON.parse(localStorage.getItem('foodie_reviews')) || [];
        reviews.push(review);
        localStorage.setItem('foodie_reviews', JSON.stringify(reviews));
        return true;
    },

    async updateReview(id, updatedFields) {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('reviews').update(updatedFields).eq('id', id);
            if (error) throw new Error(error.message);
            return true;
        }
        const reviews = JSON.parse(localStorage.getItem('foodie_reviews')) || [];
        const idx = reviews.findIndex(r => r.id == id);
        if (idx !== -1) {
            reviews[idx] = { ...reviews[idx], ...updatedFields };
            localStorage.setItem('foodie_reviews', JSON.stringify(reviews));
        }
        return true;
    },

    // --- EVENTS ---
    async getEvents() {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('events').select('*').order('id', { ascending: false });
            if (!error && data) return data;
        }
        return JSON.parse(localStorage.getItem('foodie_events')) || [];
    },

    async addEvent(event) {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('events').insert([event]);
            if (error) throw new Error(error.message);
            return true;
        }
        const events = JSON.parse(localStorage.getItem('foodie_events')) || [];
        events.push(event);
        localStorage.setItem('foodie_events', JSON.stringify(events));
        return true;
    },

    async updateEvent(id, updatedFields) {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('events').update(updatedFields).eq('id', id);
            if (error) throw new Error(error.message);
            return true;
        }
        const events = JSON.parse(localStorage.getItem('foodie_events')) || [];
        const idx = events.findIndex(e => e.id == id);
        if (idx !== -1) {
            events[idx] = { ...events[idx], ...updatedFields };
            localStorage.setItem('foodie_events', JSON.stringify(events));
        }
        return true;
    },

    // --- FORUMS ---
    async getForums() {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('forums').select('*').order('id', { ascending: false });
            if (!error && data) return data;
        }
        return JSON.parse(localStorage.getItem('foodie_forums')) || [];
    },

    async addForum(forum) {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('forums').insert([forum]);
            if (error) throw new Error(error.message);
            return true;
        }
        const forums = JSON.parse(localStorage.getItem('foodie_forums')) || [];
        forums.unshift(forum);
        localStorage.setItem('foodie_forums', JSON.stringify(forums));
        return true;
    },

    async updateForum(id, updatedFields) {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('forums').update(updatedFields).eq('id', id);
            if (error) throw new Error(error.message);
            return true;
        }
        const forums = JSON.parse(localStorage.getItem('foodie_forums')) || [];
        const idx = forums.findIndex(f => f.id == id);
        if (idx !== -1) {
            forums[idx] = { ...forums[idx], ...updatedFields };
            localStorage.setItem('foodie_forums', JSON.stringify(forums));
        }
        return true;
    },

    async getForumComments(forumId) {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('forum_comments').select('*').eq('forum_id', forumId).order('id', { ascending: true });
            if (!error && data) return data;
        }
        return JSON.parse(localStorage.getItem(`foodie_comments_forum_${forumId}`)) || [];
    },

    async addForumComment(forumId, comment) {
        if (db.isCloud()) {
            const supabaseClientComment = {
                forum_id: forumId,
                username: comment.username,
                text: comment.text,
                date: comment.date
            };
            const { data, error } = await supabaseClient.from('forum_comments').insert([supabaseClientComment]);
            if (error) throw new Error(error.message);
            return true;
        }
        const commentsKey = `foodie_comments_forum_${forumId}`;
        const comments = JSON.parse(localStorage.getItem(commentsKey)) || [];
        comment.id = comments.length ? comments[comments.length - 1].id + 1 : 1;
        comments.push(comment);
        localStorage.setItem(commentsKey, JSON.stringify(comments));
        return true;
    },

    // --- USERS ---
    // --- USERS ---
    async getUsers() {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient
                .from('users')
                .select('*');

            if (!error && data) return data;
        }

        return JSON.parse(localStorage.getItem('foodie_users')) || [];
    },

    async registerUser(user) {
        if (db.isCloud()) {
            const { error } = await supabaseClient
                .from('users')
                .insert([user]);

            if (error) throw new Error(error.message);

            return true;
        }

        const users = JSON.parse(localStorage.getItem('foodie_users')) || [];

        const existingUser = users.find(
            u => u.username.toLowerCase() === user.username.toLowerCase()
        );

        if (existingUser) {
            throw new Error('Username sudah digunakan');
        }

        users.push(user);

        localStorage.setItem('foodie_users', JSON.stringify(users));

        return true;
    },

    // --- COMMENTS (For Recipes) ---
    async getComments(recipeId) {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('comments').select('*').eq('recipe_id', recipeId).order('id', { ascending: true });
            if (!error && data) return data;
        }
        return JSON.parse(localStorage.getItem(`foodie_comments_recipe_${recipeId}`)) || [];
    },

    async addComment(recipeId, comment) {
        if (db.isCloud()) {
            const supabaseClientComment = {
                recipe_id: recipeId,
                username: comment.username,
                text: comment.text,
                date: comment.date
            };
            const { data, error } = await supabaseClient.from('comments').insert([supabaseClientComment]);
            if (error) throw new Error(error.message);
            return true;
        }
        const commentsKey = `foodie_comments_recipe_${recipeId}`;
        const comments = JSON.parse(localStorage.getItem(commentsKey)) || [];
        comments.push(comment);
        localStorage.setItem(commentsKey, JSON.stringify(comments));
        return true;
    },

    // --- UPDATE USER PROFILE ---
    async updateUser(id, updatedFields) {
        if (db.isCloud()) {
            const { data, error } = await supabaseClient.from('users').update(updatedFields).eq('id', id);
            if (error) throw new Error(error.message);
            return true;
        }
        const users = JSON.parse(localStorage.getItem('foodie_users')) || [];
        const idx = users.findIndex(u => u.id == id);
        if (idx !== -1) {
            users[idx] = { ...users[idx], ...updatedFields };
            localStorage.setItem('foodie_users', JSON.stringify(users));
            // Also update currentUser session if it's the same user
            const currentUser = JSON.parse(localStorage.getItem('foodie_currentUser'));
            if (currentUser && currentUser.id == id) {
                localStorage.setItem('foodie_currentUser', JSON.stringify({ ...currentUser, ...updatedFields }));
            }
        }
        return true;
    },

    // --- DELETE (For Admin) ---
    async deleteItem(type, id) {
        if (db.isCloud()) {
            const table = type === 'pengguna' ? 'users' : type === 'resep' ? 'recipes' : type === 'review' ? 'reviews' : 'events';
            const { data, error } = await supabaseClient.from(table).delete().eq('id', id);
            if (error) throw new Error(error.message);
            return true;
        }
        const dataKey = `foodie_${type === 'pengguna' ? 'users' : type === 'resep' ? 'recipes' : type === 'review' ? 'reviews' : 'events'}`;
        let items = JSON.parse(localStorage.getItem(dataKey)) || [];
        items = items.filter(i => i.id != id);
        localStorage.setItem(dataKey, JSON.stringify(items));
        return true;
    }
};

// --- AUTH HELPERS ---
function checkAuth() {
    const currentUser = JSON.parse(localStorage.getItem('foodie_currentUser'));
    const authLinks = document.getElementById('auth-links');

    if (currentUser) {
        let links = ``;
        if (currentUser.role === 'admin') {
            links += `<li class="nav-item"><a class="nav-link" href="admin.html">Dashboard</a></li>`;
        }
        links += `<li class="nav-item"><a class="nav-link" href="profile.html"><i class="fa-solid fa-circle-user me-1"></i>${currentUser.username}</a></li>`;
        links += `<li class="nav-item"><a class="nav-link" href="#" onclick="logout()">Logout</a></li>`;
        if (authLinks) authLinks.innerHTML = links;
    } else {
        if (authLinks) {
            authLinks.innerHTML = `<li class="nav-item"><a class="btn btn-auth" href="login.html">Login / Register</a></li>`;
        }
        // Redirect if trying to access admin
        if (window.location.pathname.includes('admin.html')) {
            window.location.href = 'login.html';
        }
    }
}

function logout() {
    localStorage.removeItem('foodie_currentUser');
    window.location.href = 'index.html';
}



// --- INITIALIZE SYSTEM ON LOAD ---
document.addEventListener('DOMContentLoaded', () => {
    initData();
    checkAuth();
});
