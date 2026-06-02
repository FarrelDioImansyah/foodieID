const params = new URLSearchParams(window.location.search);
const forumId = parseInt(params.get('id'));

async function loadForumDetail() {
    const forums = await db.getForums();
    const forum = forums.find(f => f.id === forumId);

    if (!forum) {
        document.body.innerHTML = '<h1 class="text-center mt-5">Topik forum tidak ditemukan</h1>';
        return;
    }

    document.title = `${forum.title} - FoodieID`;
    const forumImage = document.getElementById('forumImage');
    forumImage.src = forum.image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80';
    forumImage.alt = forum.title;

    document.getElementById('forumTitle').innerText = forum.title;
    document.getElementById('forumSubtitle').innerText = 'Lihat dan berkomentar pada diskusi kuliner ini.';
    document.getElementById('forumAuthor').innerText = forum.author;
    document.getElementById('forumDate').innerText = forum.date;
    document.getElementById('forumReplies').innerText = forum.replies || 0;
    document.getElementById('forumViews').innerText = forum.views || 0;
    document.getElementById('forumDescription').innerText = forum.description;

    document.getElementById('infoTitle').innerText = forum.title;
    document.getElementById('infoAuthor').innerText = forum.author;
    document.getElementById('infoDate').innerText = forum.date;
    document.getElementById('infoReplies').innerText = forum.replies || 0;
    document.getElementById('infoViews').innerText = forum.views || 0;

    await incrementForumViews(forum, forums);
    await renderComments();
    setupCommentForm(forum, forums);
}

async function incrementForumViews(forum, forums) {
    forum.views = (forum.views || 0) + 1;
    await db.updateForum(forumId, { views: forum.views });
    document.getElementById('forumViews').innerText = forum.views;
    document.getElementById('infoViews').innerText = forum.views;
}

async function renderComments() {
    const comments = await db.getForumComments(forumId);
    const section = document.getElementById('commentSection');

    if (!comments.length) {
        section.innerHTML = '<p class="text-muted">Belum ada komentar. Jadilah yang pertama berkontribusi.</p>';
        return;
    }

    section.innerHTML = comments.map(comment => `
        <div class="card border-0 shadow-sm rounded-4 mb-3">
            <div class="card-body p-4">
                <div class="d-flex justify-content-between align-items-start mb-2">
                    <div>
                        <h6 class="fw-bold mb-1">${comment.username}</h6>
                        <small class="text-muted">${comment.date}</small>
                    </div>
                </div>
                <p class="text-muted mb-0">${comment.text}</p>
            </div>
        </div>
    `).join('');
}

function setupCommentForm(forum, forums) {
    const user = JSON.parse(localStorage.getItem('foodie_currentUser'));
    const commentForm = document.getElementById('commentForm');
    const commentText = document.getElementById('commentText');
    const commentInfo = document.getElementById('commentInfo');
    const submitButton = commentForm.querySelector('button[type="submit"]');

    if (!user) {
        submitButton.disabled = true;
        commentText.disabled = true;
        commentInfo.innerText = 'Silakan login terlebih dahulu untuk menulis komentar.';
        commentInfo.classList.add('text-danger');
        return;
    }

    commentForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const text = commentText.value.trim();
        if (!text) return;

        const now = new Date();
        const comment = {
            username: user.username,
            text,
            date: now.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            })
        };

        await db.addForumComment(forumId, comment);
        forum.replies = (forum.replies || 0) + 1;
        await db.updateForum(forumId, { replies: forum.replies });

        document.getElementById('forumReplies').innerText = forum.replies;
        document.getElementById('infoReplies').innerText = forum.replies;

        commentText.value = '';
        commentInfo.innerText = 'Komentar Anda berhasil dikirim.';
        commentInfo.classList.remove('text-danger');
        commentInfo.classList.add('text-success');

        await renderComments();
    });
}

window.addEventListener('storage', async (event) => {
    if (event.key === 'foodie_forums' || (event.key && event.key.startsWith('foodie_comments_forum_'))) {
        await loadForumDetail();
    }
});

document.addEventListener('DOMContentLoaded', async () => {
    await loadForumDetail();
});
