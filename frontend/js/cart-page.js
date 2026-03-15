document.addEventListener('DOMContentLoaded', () => {
    renderCart();
});

function renderCart() {
    const items = cart.getItems();
    const content = document.getElementById('cart-content');

    if (items.length === 0) {
        content.innerHTML = `
            <div style="text-align:center;padding:60px 0;">
                <i class="fa fa-shopping-cart" style="font-size:60px;color:#ddd;"></i>
                <p style="color:#999;font-size:18px;margin-top:20px;">Your cart is empty.</p>
                <a href="products.html" class="btn" style="top:0;margin-top:20px;display:inline-block;">
                    Shop Now
                </a>
            </div>
        `;
        return;
    }

    content.innerHTML = `
        <table style="width:100%;border-collapse:collapse;margin-bottom:30px;">
            <thead>
                <tr style="border-bottom:2px solid #e1436d;">
                    <th style="padding:10px;text-align:left;">Product</th>
                    <th style="padding:10px;text-align:center;">Price</th>
                    <th style="padding:10px;text-align:center;">Quantity</th>
                    <th style="padding:10px;text-align:center;">Subtotal</th>
                    <th style="padding:10px;text-align:center;">Remove</th>
                </tr>
            </thead>
            <tbody id="cart-items">
                ${items.map(item => `
                    <tr style="border-bottom:1px solid #eee;">
                        <td style="padding:15px;display:flex;align-items:center;gap:15px;">
                            <img src="${item.images && item.images.length > 0 
                                ? 'http://localhost:5000' + item.images[0] 
                                : 'Images/placeholder.jpg'}" 
                                style="width:70px;height:70px;object-fit:cover;border-radius:8px;">
                            <span style="font-weight:600;">${item.name}</span>
                        </td>
                        <td style="padding:15px;text-align:center;color:#e1436d;font-weight:700;">
                            EGP${item.price.toFixed(2)}
                        </td>
                        <td style="padding:15px;text-align:center;">
                            <div style="display:flex;align-items:center;justify-content:center;gap:10px;">
                                <button onclick="updateQty('${item._id}', ${item.quantity - 1})"
                                        style="background:#e1436d;color:#fff;border:none;width:25px;height:25px;border-radius:50%;cursor:pointer;">-</button>
                                <span>${item.quantity}</span>
                                <button onclick="updateQty('${item._id}', ${item.quantity + 1})"
                                        style="background:#e1436d;color:#fff;border:none;width:25px;height:25px;border-radius:50%;cursor:pointer;">+</button>
                            </div>
                        </td>
                        <td style="padding:15px;text-align:center;font-weight:700;">
                            EGP${(item.price * item.quantity).toFixed(2)}
                        </td>
                        <td style="padding:15px;text-align:center;">
                            <button onclick="removeItem('${item._id}')"
                                    style="background:none;border:none;color:#dc3545;cursor:pointer;font-size:18px;">
                                <i class="fa fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

        <div style="text-align:right;margin-bottom:30px;">
            <h3>Total: <span style="color:#e1436d;">EGP${cart.getTotal().toFixed(2)}</span></h3>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;">
            <button onclick="clearCart()" 
                    style="background:none;border:1px solid #dc3545;color:#dc3545;padding:8px 20px;border-radius:20px;cursor:pointer;font-family:Nunito;">
                Clear Cart
            </button>
            <a href="checkout.html" class="btn" style="top:0;">
                Proceed to Checkout &#8594;
            </a>
        </div>
    `;
}

function updateQty(id, qty) {
    if (qty < 1) {
        cart.removeItem(id);
    } else {
        cart.updateQuantity(id, qty);
    }
    renderCart();
}

function removeItem(id) {
    cart.removeItem(id);
    renderCart();
}

function clearCart() {
    if (confirm('Are you sure you want to clear your cart?')) {
        cart.clear();
        renderCart();
    }
}