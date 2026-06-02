function renderEvents(events) {
    const container = document.getElementById('event-list');
    const approved = events.filter(e => e.status === 'approved');
    document.getElementById('event-count').innerText = `Menampilkan ${approved.length} event`;

    if (approved.length === 0) {
        container.innerHTML = `<div class="text-center py-5 text-muted"><i class="fa-solid fa-calendar-xmark fa-3x mb-3 text-warning"></i><p>Belum ada event yang tersedia.</p></div>`;
        return;
    }

    container.innerHTML = approved.map(event => `
                <div class="event-card event-item" data-title="${event.title.toLowerCase()}" data-category="${event.category || 'Workshop'}">
                    <img src="${event.image}" alt="${event.title}" class="event-img-left">
                    <div class="event-body">
                        <div>
                            <div class="d-flex justify-content-between align-items-start mb-2">
                                <h4 class="fw-bold mb-0 text-dark">${event.title}</h4>
                                <span class="badge rounded-pill px-3 py-2" style="background-color:#fff3e0;color:var(--primary-color);font-weight:600;">Event</span>
                            </div>
                            <p class="text-muted small mb-0">Bergabunglah dalam event kuliner eksklusif bersama para pecinta makanan di seluruh Indonesia!</p>
                            <hr class="my-3">
                            <div class="event-info-grid">
                                <div class="info-item">
                                    <strong>Lokasi</strong>
                                    <span><i class="fa-solid fa-location-dot text-warning me-1"></i>${event.location}</span>
                                </div>
                                <div class="info-item">
                                    <strong>Jam Event</strong>
                                    <span><i class="fa-regular fa-clock text-warning me-1"></i>${event.time}</span>
                                </div>
                                <div class="info-item">
                                    <strong>Tanggal</strong>
                                    <span><i class="fa-regular fa-calendar text-warning me-1"></i>${event.date}</span>
                                </div>
                                <div class="info-item">
                                    <strong>Estimasi Pengunjung</strong>
                                    <span><i class="fa-solid fa-users text-warning me-1"></i>${event.attendees.toLocaleString()} orang</span>
                                </div>
                            </div>
                        </div>
                        <div class="d-flex justify-content-between align-items-end mt-4">
                            <div>
                                <small class="text-muted d-block mb-1">Harga Tiket</small>
                                <span class="price-badge">${event.price}</span>
                            </div>
                            <button class="btn text-white fw-bold px-4 py-2 rounded-pill" style="background-color:var(--secondary-color);" onclick="window.location.href='event-detail.html?id=${event.id}'">
                                <i class="fa-solid fa-ticket me-1"></i> Lihat Detail
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
}

function filterEvents(query) {
    document.querySelectorAll('.event-item').forEach(card => {
        card.style.display = card.dataset.title.includes(query.toLowerCase()) ? '' : 'none';
    });
}

function filterEventsByCategory(btn, category) {
    document.querySelectorAll('.tag').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    
    document.querySelectorAll('.event-item').forEach(card => {
        if (category === 'Semua') {
            card.style.display = '';
        } else {
            card.style.display = card.dataset.category === category ? '' : 'none';
        }
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    const events = await db.getEvents();
    renderEvents(events);
});