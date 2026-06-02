function starsHtml(rating) {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5 ? 1 : 0;
    let s = '';
    for (let i = 0; i < full; i++) s += '<i class="fa-solid fa-star"></i>';
    if (half) s += '<i class="fa-solid fa-star-half-stroke"></i>';
    for (let i = full + half; i < 5; i++) s += '<i class="fa-regular fa-star"></i>';
    return s;
}

function renderReviews(reviews) {
    const container = document.getElementById('review-list');
    const approved = reviews.filter(r => r.status === 'approved');
    document.getElementById('review-count').innerText = `Menampilkan ${approved.length} ulasan restoran`;

    if (approved.length === 0) {
        container.innerHTML = `<div class="col-12 text-center py-5 text-muted"><i class="fa-solid fa-utensils fa-3x mb-3 text-warning"></i><p>Belum ada ulasan yang disetujui.</p></div>`;
        return;
    }

    container.innerHTML = approved.map(review => `
                <div class="col-md-4 mb-4 review-card-item" data-name="${review.restaurant.toLowerCase()}" data-category="${review.category || 'Restoran'}">

    <div class="review-card card h-100"
        onclick="window.location.href='review-detail.html?id=${review.id}'"
        style="cursor:pointer;">

        <div class="overflow-hidden" style="height:220px;">
            <img src="${review.image}" class="w-100 h-100"
                alt="${review.restaurant}"
                style="object-fit:cover;transition:transform 0.4s ease;">
        </div>

        <div class="card-body d-flex flex-column p-4">

            <h5 class="fw-bold text-dark mb-1">
                ${review.restaurant}
            </h5>

            <p class="text-muted small mb-2">
                <i class="fa-solid fa-location-dot text-warning me-1"></i>
                ${review.location}
            </p>

            <div class="stars-display mb-2" style="font-size:0.9rem;">
                ${starsHtml(review.rating)}
            </div>

            <div class="d-flex justify-content-between align-items-center mt-auto pt-3 border-top">

                <div>
                    <i class="fa-solid fa-star text-warning me-1"></i>
                    <strong>${review.rating}</strong>
                    <span class="text-muted small">/ 5.0</span>
                </div>

                <span class="badge rounded-pill"
                    style="background-color:var(--primary-color);color:white;padding:6px 14px;">

                    <i class="fa-solid fa-user me-1"></i>
                    ${review.author}

                </span>

            </div>

        </div>
    </div>
</div>
            `).join('');
}

function filterReviews(query) {
    document.querySelectorAll('.review-card-item').forEach(card => {
        card.style.display = card.dataset.name.includes(query.toLowerCase()) ? '' : 'none';
    });
}

function filterReviewsByCategory(btn, category) {
    document.querySelectorAll('.tag').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    
    document.querySelectorAll('.review-card-item').forEach(card => {
        if (category === 'Semua') {
            card.style.display = '';
        } else {
            card.style.display = card.dataset.category === category ? '' : 'none';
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
    const reviews = await db.getReviews();
    renderReviews(reviews);

    const addForm = document.getElementById('addReviewForm');
    if (addForm) {
        addForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const user = JSON.parse(localStorage.getItem('foodie_currentUser'));
            if (!user) {
                alert('Silakan login terlebih dahulu untuk menulis review.');
                window.location.href = 'login.html';
                return;
            }

            const submitBtn = document.getElementById('submitReviewBtn');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-1"></i> Mengirim...';

            const newReview = {
                id: Date.now(),
                restaurant: document.getElementById('reviewRestaurant').value,
                category: document.getElementById('reviewCategory').value,
                location: document.getElementById('reviewLocation').value,
                rating: parseFloat(document.getElementById('reviewRating').value),
                author: user.username,
                image: await convertToBase64(
                    document.getElementById('reviewImage').files[0]
                ),
                status: 'pending'
            };

            try {
                await db.addReview(newReview);
                alert('Review berhasil dikirim! Menunggu persetujuan admin.');
                const modal = bootstrap.Modal.getInstance(document.getElementById('addReviewModal'));
                modal.hide();
                addForm.reset();
                const updated = await db.getReviews();
                renderReviews(updated);
            } catch (err) {
                alert('Gagal menyimpan review: ' + err.message);
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane me-1"></i> Kirim Review';
            }
        });
    }

    window.addEventListener('storage', async (event) => {
        if (event.key === 'foodie_reviews') {
            const reviews = await db.getReviews();
            renderReviews(reviews);
        }
    });
});