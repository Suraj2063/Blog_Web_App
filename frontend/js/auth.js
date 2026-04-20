// js/auth.js

// Login Form
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        try {
            const res = await API.login({ username, password });
            const data = await res.json();

            if (res.ok) {
                window.location.href = 'index.html';
            } else {
                showError(getErrorMessage(data, 'Login failed. Please try again.'));
            }
        } catch (err) {
            showError('Something went wrong');
        }
    });
}

// Register Form
const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const res = await API.register({ username, email, password });
            const data = await res.json();

            if (res.ok) {
                showSuccess('Registered successfully. Redirecting to login...');
                setTimeout(() => window.location.href = 'login.html', 2000);
            } else {
                showError(getErrorMessage(data, 'Registration failed. Please check the form and try again.'));
            }
        } catch (err) {
            showError('Something went wrong');
        }
    });
}

function showError(msg) {
    const errorEl = document.getElementById('error-msg');
    if (!errorEl) return;
    errorEl.style.display = 'block';
    errorEl.textContent = msg;
}

function showSuccess(msg) {
    const successEl = document.getElementById('success-msg');
    if (!successEl) return;
    successEl.style.display = 'block';
    successEl.textContent = msg;
}

function getErrorMessage(data, fallback) {
    if (!data) {
        return fallback;
    }

    if (typeof data.error === 'string') {
        return data.error;
    }

    if (typeof data.detail === 'string') {
        return data.detail;
    }

    return fallback;
}