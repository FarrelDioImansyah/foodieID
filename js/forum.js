function convertToBase64(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.readAsDataURL(file);

                reader.onload = () => resolve(reader.result);

                reader.onerror = error => reject(error);
            });
        }
        document.addEventListener('DOMContentLoaded', () => {
            const forums = JSON.parse(localStorage.getItem('foodie_forums')) || [];
            const container = document.getElementById('forum-list');

            const html = forums.map(forum => `
                <div class="forum-card">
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

            if (container) container.innerHTML = html;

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

                    const newForum = {
                        id: Date.now(),
                        title: document.getElementById('forumTitle').value,
                        description: document.getElementById('forumDesc').value,
                        author: user.username,
                        date: 'Hari ini',
                        replies: 0,
                        views: 0,
                        image: await convertToBase64(
                            document.getElementById('forumImage').files[0]
                        )
                    };

                    forums.unshift(newForum); // Add to top
                    localStorage.setItem('foodie_forums', JSON.stringify(forums));

                    alert('Topik berhasil diposting!');
                    window.location.reload(); // Reload to show immediately
                });
            }

        });