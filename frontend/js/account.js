document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    if (token && user) {
        showUserSection(user);
    } else {
        showAuthSection();
    }
});

function showTab(tab) {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const loginTab = document.getElementById('login-tab');
    const registerTab = document.getElementById('register-tab');

    if (tab === 'login') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        loginTab.style.background = '#e1436d';
        loginTab.style.color = '#fff';
        registerTab.style.background = '#f0f0f0';
        registerTab.style.color = '#333';
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        registerTab.style.background = '#e1436d';
        registerTab.style.color = '#fff';
        loginTab.style.background = '#f0f0f0';
        loginTab.style.color = '#333';
    }
}

function showAuthSection() {
    document.getElementById('auth-section').style.display = 'block';
    document.getElementById('user-section').style.display = 'none';
}

async function showUserSection(user) {
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('user-section').style.display = 'block';
    document.getElementById('user-name').textContent = user.name;
    
    // Load user orders
    try {
        const orders = await api.getMyOrders(user.id);
        const ordersDiv = document.getElementById('user-orders');

        if (orders.length === 0) {
            ordersDiv.innerHTML = '<p class="placeholder-msg">You have no orders yet.</p>';
            return;
        }

        ordersDiv.innerHTML = `
            <table style="width:100%;border-collapse:collapse;">
                <thead>
                    <tr style="border-bottom:2px solid #e1436d;">
                        <th style="padding:10px;text-align:left;">Order ID</th>
                        <th style="padding:10px;text-align:left;">Date</th>
                        <th style="padding:10px;text-align:left;">Total</th>
                        <th style="padding:10px;text-align:left;">Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${orders.map(o => `
                        <tr style="border-bottom:1px solid #eee;">
                            <td style="padding:10px;font-size:12px;color:#999;">${o._id}</td>
                            <td style="padding:10px;">${new Date(o.createdAt).toLocaleDateString()}</td>
                            <td style="padding:10px;color:#e1436d;font-weight:700;">EGP${o.totalPrice.toFixed(2)}</td>
                            <td style="padding:10px;">
                                <span style="padding:4px 12px;border-radius:20px;font-size:12px;font-weight:700;
                                    background:${getStatusColor(o.status).bg};
                                    color:${getStatusColor(o.status).text};">
                                    ${o.status}
                                </span>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (err) {
        document.getElementById('user-orders').innerHTML = 
            '<p class="placeholder-msg">Could not load orders.</p>';
    }
}

function getStatusColor(status) {
    const colors = {
        pending:   { bg: '#fff3cd', text: '#856404' },
        confirmed: { bg: '#d1ecf1', text: '#0c5460' },
        shipped:   { bg: '#d4edda', text: '#155724' },
        delivered: { bg: '#c3e6cb', text: '#155724' },
        cancelled: { bg: '#f8d7da', text: '#721c24' }
    };
    return colors[status] || { bg: '#eee', text: '#333' };
}

async function handleLogin() {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value.trim();
    const errorMsg = document.getElementById('login-error');

    if (!email || !password) {
        errorMsg.textContent = 'Please fill in all fields.';
        errorMsg.style.display = 'block';
        return;
    }

    try {
        const res = await api.login({ email, password });

        if (res.token) {
            localStorage.setItem('token', res.token);
            localStorage.setItem('user', JSON.stringify(res.user));

            if (res.user.isAdmin) {
                window.location = 'admin/index.html';
            } else {
                showUserSection(res.user);
            }
        } else {
            errorMsg.textContent = res.message || 'Invalid credentials.';
            errorMsg.style.display = 'block';
        }
    } catch (err) {
        errorMsg.textContent = 'Could not login. Please try again.';
        errorMsg.style.display = 'block';
    }
}

async function handleRegister() {
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value.trim();
    const errorMsg = document.getElementById('reg-error');

    if (!name || !email || !password) {
        errorMsg.textContent = 'Please fill in all fields.';
        errorMsg.style.display = 'block';
        return;
    }

    try {
        const res = await api.register({ name, email, password });

        if (res.token) {
            localStorage.setItem('token', res.token);
            localStorage.setItem('user', JSON.stringify(res.user));
            showUserSection(res.user);
        } else {
            errorMsg.textContent = res.message || 'Could not register.';
            errorMsg.style.display = 'block';
        }
    } catch (err) {
        errorMsg.textContent = 'Could not register. Please try again.';
        errorMsg.style.display = 'block';
    }
}

function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    showAuthSection();
}