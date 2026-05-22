document.getElementById('registerForm').addEventListener('submit', async function (e) {
    e.preventDefault();

    const username = document.getElementById('registerUsername').value.trim();
    const password = document.getElementById('registerPassword').value.trim();
    const confirmPassword = document.getElementById('registerConfirmPassword').value.trim();

    const msg = document.getElementById('register-msg');

    msg.className = 'mt-3 text-center';
    msg.innerHTML = '';

    if (password !== confirmPassword) {
        msg.classList.add('text-danger');
        msg.innerHTML = 'Konfirmasi password tidak cocok';
        return;
    }

    try {
        const users = await db.getUsers();

        const exists = users.find(
            u => u.username.toLowerCase() === username.toLowerCase()
        );

        if (exists) {
            msg.classList.add('text-danger');
            msg.innerHTML = 'Username sudah digunakan';
            return;
        }

        const newUser = {
            id: Date.now(),
            username,
            password,
            role: 'user'
        };

        await db.registerUser(newUser);

        msg.classList.add('text-success');
        msg.innerHTML = 'Registrasi berhasil! Silakan login.';

        document.getElementById('registerForm').reset();

        setTimeout(() => {
            const modal = bootstrap.Modal.getInstance(document.getElementById('registerModal'));
            modal.hide();
        }, 1500);

    } catch (err) {
        msg.classList.add('text-danger');
        msg.innerHTML = err.message;
    }
});