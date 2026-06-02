function convertToBase64(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.readAsDataURL(file);

                reader.onload = () => resolve(reader.result);

                reader.onerror = error => reject(error);
            });
        }
        async function renderForumCards() {
            const forums = await db.getForums();
            const container = document.getElementById('forum-list');

            if (!container) return;

            container.innerHTML = forums.map(forum => `
                <div class="forum-card forum-item" onclick="window.location.href='forum-detail.html?id=${forum.id}'" data-title="${forum.title.toLowerCase()}" data-category="${forum.category || 'Kuliner'}" style="cursor:pointer;">
                    <div class="forum-content d-flex flex-column justify-content-center">
                        <h4 class="fw-light mb-3">${forum.title}</h4>
                        <p class="text-muted small">${forum.description}</p>
                        <div class="d-flex gap-4 small text-muted mt-3">
                            <span><i class="fa-solid fa-user"></i> ${forum.author}</span>
                            <span><i class="fa-solid fa-calendar"></i> ${forum.date}</span>
                            <span><i class="fa-solid fa-comment"></i> ${forum.replies} balasan</span>
                            <span><i class="fa-solid fa-eye"></i> ${forum.views} view</span>
                        </div>
                    </div>
                    <img src="${forum.image}" alt="Image" class="forum-img">
                </div>
            `).join('');
        }

        function filterForumsByCategory(btn, category) {
            document.querySelectorAll('.tag').forEach(t => t.classList.remove('active'));
            btn.classList.add('active');
            
            document.querySelectorAll('.forum-item').forEach(card => {
                if (category === 'Semua') {
                    card.style.display = '';
                } else {
                    card.style.display = card.dataset.category === category ? '' : 'none';
                }
            });
        }

        document.addEventListener('DOMContentLoaded', async () => {
            await renderForumCards();

            const addForm = document.getElementById('addForumForm');
            if (addForm) {
                addForm.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const user = JSON.parse(localStorage.getItem('foodie_currentUser'));
                    if (!user) {
                        alert('Silakan login terlebih dahulu untuk membuat topik.');
                        window.location.href = 'login.html';
                        return;
                    }

                    const selectedImage = document.getElementById('forumImage').files[0];
                    const newForum = {
                        id: Date.now(),
                        title: document.getElementById('forumTitle').value,
                        category: document.getElementById('forumCategory').value,
                        description: document.getElementById('forumDesc').value,
                        author: user.username,
                        date: 'Hari ini',
                        replies: 0,
                        views: 0,
                        image: selectedImage ? await convertToBase64(selectedImage) : 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80'
                    };

                    const forums = await db.getForums();
                    forums.unshift(newForum); // Add to top
                    localStorage.setItem('foodie_forums', JSON.stringify(forums));

                    alert('Topik berhasil diposting!');
                    await renderForumCards();
                    addForm.reset();
                });
            }

            window.addEventListener('storage', async (event) => {
                if (event.key === 'foodie_forums' || (event.key && event.key.startsWith('foodie_comments_forum_'))) {
                    await renderForumCards();
                }
            });

        });