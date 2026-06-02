const params =
    new URLSearchParams(window.location.search);

const eventId =
    parseInt(params.get('id'));

async function loadEventDetail() {

    let events =
        JSON.parse(localStorage.getItem('foodie_events'));

    if (!events) {
        events = await db.getEvents();
        localStorage.setItem(
            'foodie_events',
            JSON.stringify(events)
        );
    }

    const event =
        events.find(e => e.id === eventId);

    if (!event) {
        document.body.innerHTML =
            '<h1 class="text-center mt-5">Event tidak ditemukan</h1>';
        return;
    }

    document.title =
        `${event.title} - FoodieID`;

    document.getElementById('heroImage')
        .style.backgroundImage =
        `url('${event.image}')`;

    document.getElementById('eventTitle')
        .innerText =
        event.title;

    document.getElementById('eventLocation')
        .innerText =
        event.location || 'Indonesia';

    document.getElementById('eventDate')
        .innerText =
        event.date || 'Tanggal';

    document.getElementById('eventDescription')
        .innerText =
        event.description ||
        'Event kuliner menarik yang tidak boleh dilewatkan.';

    document.getElementById('eventDateDetail')
        .innerText =
        event.date || 'Tanggal tidak tersedia';

    document.getElementById('eventTimeDetail')
        .innerText =
        event.time || 'Jam tidak tersedia';

    document.getElementById('eventLocationDetail')
        .innerText =
        event.location || 'Indonesia';

    document.getElementById('eventAttendees')
        .innerText =
        (event.attendees || 0).toLocaleString();

    document.getElementById('eventPrice')
        .innerText =
        event.price || 'Gratis';

    const highlightContainer =
        document.getElementById('highlightContainer');

    const highlights = [
        'Live Cooking Demo',
        'Sesi Tanya Jawab',
        'Networking Session',
        'Goodie Bag'
    ];

    highlightContainer.innerHTML =
        highlights.map(highlight => `
            <div class="col-md-6 mb-3">
                <div class="border rounded-4 p-3 h-100 text-center">
                    <i class="fa-solid fa-star text-warning mb-2" style="font-size:1.5rem;"></i>
                    <h6 class="fw-bold mb-1">${highlight}</h6>
                    <small class="text-muted">
                        Fitur event
                    </small>
                </div>
            </div>
        `).join('');

    initEventRegistration(event);
}

function initEventRegistration(event) {

    const user =
        JSON.parse(localStorage.getItem('foodie_currentUser'));

    const registerBtn =
        document.getElementById('registerBtn');

    const registrationStatus =
        document.getElementById('registrationStatus');

    if (!user) {
        registerBtn.innerText =
            'Login untuk mendaftar';
        registerBtn.disabled = true;
        registrationStatus.innerText =
            'Silakan login terlebih dahulu untuk mendaftar event.';
        return;
    }

    let events =
        JSON.parse(localStorage.getItem('foodie_events')) || [];

    const currentEvent =
        events.find(e => e.id === event.id);

    if (!currentEvent) return;

    if (!currentEvent.registrations) {
        currentEvent.registrations = [];
    }

    const isRegistered =
        currentEvent.registrations.includes(user.username);

    if (isRegistered) {
        registerBtn.innerText =
            'Sudah Terdaftar';
        registerBtn.disabled = true;
        registrationStatus.innerText =
            `Kamu sudah terdaftar di event ini. Total peserta: ${currentEvent.registrations.length}`;
    } else {
        registerBtn.addEventListener('click', () => {

            if (!currentEvent.registrations) {
                currentEvent.registrations = [];
            }

            currentEvent.registrations.push(user.username);

            const index =
                events.findIndex(e => e.id === event.id);

            if (index !== -1) {
                events[index] = currentEvent;
            }

            localStorage.setItem(
                'foodie_events',
                JSON.stringify(events)
            );

            registerBtn.innerText =
                'Sudah Terdaftar';
            registerBtn.disabled = true;
            registrationStatus.innerText =
                `Terima kasih telah mendaftar! Total peserta: ${currentEvent.registrations.length}`;

            alert('Pendaftaran berhasil! Terima kasih telah mendaftar event ini.');
        });
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    await loadEventDetail();
});
