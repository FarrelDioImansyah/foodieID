const params =
    new URLSearchParams(window.location.search);

const reviewId =
    parseInt(params.get('id'));

async function loadStoreDetail() {

    let reviews =
        JSON.parse(localStorage.getItem('foodie_reviews'));

    if (!reviews) {
        reviews = await db.getReviews();
        localStorage.setItem(
            'foodie_reviews',
            JSON.stringify(reviews)
        );
    }

    const store =
        reviews.find(r => r.id === reviewId);

    if (!store) {
        document.body.innerHTML =
            '<h1 class="text-center mt-5">Restoran tidak ditemukan</h1>';
        return;
    }

    document.title =
        `${store.restaurant} - FoodieID`;

    document.getElementById('heroImage')
        .style.backgroundImage =
        `url('${store.image}')`;

    document.getElementById('storeName')
        .innerText =
        store.restaurant;

    document.getElementById('storeLocation')
        .innerText =
        store.location || 'Indonesia';

    document.getElementById('storeRating')
        .innerText =
        store.rating || '0';

    document.getElementById('storeDescription')
        .innerText =
        store.description ||
        'Restoran populer dengan makanan lezat dan suasana nyaman.';

    document.getElementById('storeAuthor')
        .innerText =
        store.author || 'Anonim';

    document.getElementById('storeRatingText')
        .innerText =
        store.rating || '0';

    document.getElementById('storeLocationText')
        .innerText =
        store.location || 'Indonesia';

    const menuContainer =
        document.getElementById('menuContainer');

    const menus = [
        'Nasi Goreng',
        'Sate Ayam',
        'Es Teh Manis',
        'Mie Goreng'
    ];

    menuContainer.innerHTML =
        menus.map(menu => `
            <div class="col-md-6 mb-3">
                <div class="border rounded-4 p-3 h-100">
                    <h6 class="fw-bold mb-1">${menu}</h6>
                    <small class="text-muted">
                        Menu favorit pelanggan
                    </small>
                </div>
            </div>
        `).join('');

    initRestaurantRating(store);
}

function initRestaurantRating(store) {

    const user =
        JSON.parse(localStorage.getItem('foodie_currentUser'));

    if (!user) return;

    let reviews =
        JSON.parse(localStorage.getItem('foodie_reviews')) || [];

    const currentReview =
        reviews.find(r => r.id === store.id);

    if (
        currentReview &&
        currentReview.ratings &&
        currentReview.ratings[user.username]
    ) {

        const myRating =
            currentReview.ratings[user.username];

        updateStars(myRating);

        document.getElementById('ratingText').innerText =
            `Kamu memberi ${myRating} bintang`;
    }

    const stars =
        document.querySelectorAll('.rating-star');

    stars.forEach(star => {

        star.addEventListener('click', () => {

            const rating =
                parseInt(star.dataset.rating);

            let reviews =
                JSON.parse(localStorage.getItem('foodie_reviews')) || [];

            const index =
                reviews.findIndex(r => r.id === store.id);

            if (index === -1) return;

            if (!reviews[index].ratings) {
                reviews[index].ratings = {};
            }

            reviews[index].ratings[user.username] =
                rating;

            const values =
                Object.values(reviews[index].ratings);

            const avg =
                values.reduce((a, b) => a + b, 0) /
                values.length;

            reviews[index].rating =
                Number(avg.toFixed(1));

            localStorage.setItem(
                'foodie_reviews',
                JSON.stringify(reviews)
            );

            updateStars(rating);

            document.getElementById('ratingText').innerText =
                `Kamu memberi ${rating} bintang`;

            document.getElementById('storeRating').innerText =
                avg.toFixed(1);

            document.getElementById('storeRatingText').innerText =
                avg.toFixed(1);
        });
    });
}

function updateStars(rating) {

    document
        .querySelectorAll('.rating-star')
        .forEach(star => {

            const value =
                parseInt(star.dataset.rating);

            if (value <= rating) {

                star.classList.remove('fa-regular');
                star.classList.add('fa-solid');

            } else {

                star.classList.remove('fa-solid');
                star.classList.add('fa-regular');
            }
        });
}

loadStoreDetail();