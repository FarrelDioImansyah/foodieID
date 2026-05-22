// Login handling using the universal db manager
document.getElementById('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    const uname = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value.trim();

    try {
        const users = await db.getUsers();
        const user = users.find(u => u.username === uname && u.password === pass);
        if (user) {
            // Store current user in localStorage (still used for UI state)
            localStorage.setItem('foodie_currentUser', JSON.stringify(user));
            if (user.role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'index.html';
            }
        } else {
            document.getElementById('error-msg').style.display = 'block';
        }
    } catch (err) {
        console.error('Login error:', err);
        alert('Terjadi kesalahan saat login. Silakan coba lagi.');
    }
});