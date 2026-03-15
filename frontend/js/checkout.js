document.addEventListener('DOMContentLoaded', () => {
    renderSummary();
});

function renderSummary() {
    const items = cart.getItems();
    const summary = document.getElementById('order-summary');

    if (items.length === 0) {
        summary.innerHTML = '<p class="placeholder-msg">Your cart is empty.</p>';
        return;
    }

    summary.innerHTML = `
        ${items.map(item => `
            <div style="display:flex;justify-content:space-between;align-items:center;
                        padding:10px 0;border-bottom:1px solid #eee;">
                <div style="display:flex;align-items:center;gap:10px;">
                    <img src="${item.images && item.images.length > 0
                        ? 'http://localhost:5000' + item.images[0]
                        : 'Images/placeholder.jpg'}"
                        style="width:50px;height:50px;object-fit:cover;border-radius:6px;">
                    <div>
                        <p style="margin:0;font-weight:700;">${item.name}</p>
                        <p style="margin:0;color:#999;font-size:13px;">x${item.quantity}</p>
                    </div>
                </div>
                <span style="font-weight:700;color:#e1436d;">
                    EGP${(item.price * item.quantity).toFixed(2)}
                </span>
            </div>
        `).join('')}

        <div style="display:flex;justify-content:space-between;margin-top:20px;">
            <span style="font-weight:700;font-size:18px;">Total</span>
            <span style="font-weight:700;font-size:18px;color:#e1436d;">
                EGP${cart.getTotal().toFixed(2)}
            </span>
        </div>
    `;
}

async function placeOrder() {
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const errorMsg = document.getElementById('error-msg');
    const items = cart.getItems();

    // Validation
    if (!name || !phone || !address) {
        errorMsg.textContent = 'Please fill in all fields.';
        errorMsg.style.display = 'block';
        return;
    }

    if (items.length === 0) {
        errorMsg.textContent = 'Your cart is empty.';
        errorMsg.style.display = 'block';
        return;
    }

    errorMsg.style.display = 'none';

    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const orderData = {
        customer: { 
            userId: user ? user.id : null,
            name, phone, address 
        },
        items: items.map(i => ({
            product: i._id,
            name: i.name,
            price: i.price,
            quantity: i.quantity
        })),
        totalPrice: cart.getTotal()
    };

    try {
        const btn = document.querySelector('button[onclick="placeOrder()"]');
        btn.textContent = 'Placing order...';
        btn.disabled = true;

        const order = await api.placeOrder(orderData);

        if (order._id) {
            cart.clear();
            window.location = `order-confirmed.html?id=${order._id}`;
        } else {
            errorMsg.textContent = 'Something went wrong. Please try again.';
            errorMsg.style.display = 'block';
            btn.textContent = 'Place Order →';
            btn.disabled = false;
        }
    } catch (err) {
        errorMsg.textContent = 'Could not place order. Please try again.';
        errorMsg.style.display = 'block';
    }
}