document.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (!id) {
        document.getElementById('product-detail').innerHTML =
            '<p class="placeholder-msg">Product not found.</p>';
        return;
    }

    try {
        const p = await api.getProduct(id);
        const image = p.images && p.images.length > 0
            ? 'http://localhost:5000' + p.images[0]
            : 'Images/placeholder.jpg';
        const stars = getStars(p.rating);

        document.getElementById('product-detail').innerHTML = `
            <div class="row" style="margin:50px 0;align-items:flex-start;">
                <div class="col-2">
                    <img src="${image}" alt="${p.name}" 
                         style="width:100%;max-width:450px;border-radius:12px;">
                    <div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap;">
                        ${p.images.map((img, i) => `
                            <img src="http://localhost:5000${img}" 
                                 onclick="document.querySelector('.col-2 img').src='http://localhost:5000${img}'"
                                 style="width:70px;height:70px;object-fit:cover;border-radius:8px;cursor:pointer;border:2px solid ${i === 0 ? '#e1436d' : '#ddd'};">
                        `).join('')}
                    </div>
                </div>
                <div class="col-2" style="padding-left:40px;">
                    <h2 style="font-size:28px;margin-bottom:10px;">${p.name}</h2>
                    <div class="rating" style="margin-bottom:10px;">${stars}</div>
                    <h3 style="color:#e1436d;font-size:24px;margin-bottom:15px;">EGP${p.price.toFixed(2)}</h3>
                    <p style="color:#666;line-height:1.8;margin-bottom:20px;">${p.description}</p>
                    <p style="margin-bottom:20px;">
                        <span style="font-weight:700;">Status:</span> 
                        <span style="color:${p.inStock ? '#28a745' : '#dc3545'}">
                            ${p.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                    </p>
                    <div style="display:flex;align-items:center;gap:15px;margin-bottom:20px;">
                        <label style="font-weight:700;">Quantity:</label>
                        <div style="display:flex;align-items:center;gap:10px;">
                            <button onclick="changeQty(-1)" 
                                    style="background:#e1436d;color:#fff;border:none;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:16px;">-</button>
                            <span id="qty" style="font-size:18px;font-weight:700;">1</span>
                            <button onclick="changeQty(1)" 
                                    style="background:#e1436d;color:#fff;border:none;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:16px;">+</button>
                        </div>
                    </div>
                    <button class="btn" id="add-btn" onclick="addToCart('${p._id}')" 
                            style="font-size:16px;padding:10px 40px;top:0;">
                        Add to Cart
                    </button>
                    <a href="products.html" style="display:block;margin-top:15px;color:#e1436d;">
                        &#8592; Back to Products
                    </a>
                </div>
            </div>
        `;
    } catch (err) {
        document.getElementById('product-detail').innerHTML =
            '<p class="placeholder-msg">Could not load product.</p>';
    }
});

function changeQty(change) {
    const qtyEl = document.getElementById('qty');
    let qty = parseInt(qtyEl.textContent);
    qty = Math.max(1, qty + change);
    qtyEl.textContent = qty;
}

function getStars(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) stars += '<i class="fa fa-star"></i>';
        else if (i - 0.5 <= rating) stars += '<i class="fa fa-star-half-o"></i>';
        else stars += '<i class="fa fa-star-o"></i>';
    }
    return stars;
}

async function addToCart(productId) {
    const qty = parseInt(document.getElementById('qty').textContent);
    const product = await api.getProduct(productId);
    cart.addItem(product, qty);

    const btn = document.getElementById('add-btn');
    btn.textContent = 'Added!';
    btn.style.background = '#28a745';
    setTimeout(() => {
        btn.textContent = 'Add to Cart';
        btn.style.background = '';
    }, 1500);
}