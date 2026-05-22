const params =
    new URLSearchParams(window.location.search);

const reviewId =
    parseInt(params.get('id'));

async function loadStoreDetail() {

    const reviews =
        await db.getReviews();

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

    // menu dummy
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

                            <h6 class="fw-bold mb-1">
                                ${menu}
                            </h6>

                            <small class="text-muted">
                                Menu favorit pelanggan
                            </small>

                        </div>

                    </div>
                `).join('');
}

loadStoreDetail();