document.addEventListener('DOMContentLoaded', async () => {

    // Load categories
    try {
        const categories = await api.getCategories();
        const categoriesRow = document.getElementById('categories-row');

        if (categories.length === 0) {
            categoriesRow.innerHTML = '<p style="text-align:center;color:#fff;padding:20px;">No categories yet.</p>';
        } else {
            categoriesRow.innerHTML = categories.map(cat => `
                <div class="col3">
                    <a href="products.html?category=${cat._id}">
                        <img src="${cat.image ? 'http://localhost:5000' + cat.image : 'Images/placeholder.jpg'}" 
                             alt="${cat.name}" style="width:100%;border-radius:10px;">
                        <h3 style="text-align:center;color:#fff;margin-top:10px;">${cat.name}</h3>
                    </a>
                </div>
            `).join('');
        }
    } catch (err) {
        console.log('Could not load categories');
    }

    // Load featured products (first 4)
    try {
        const products = await api.getProducts();
        const featuredRow = document.getElementById('featured-products');
        const latestRow = document.getElementById('latest-products');

        if (products.length === 0) {
            featuredRow.innerHTML = '<p style="text-align:center;padding:20px;">No products yet.</p>';
            latestRow.innerHTML = '';
        } else {
            const featured = products.slice(0, 4);
            const latest = products.slice(4, 12);

            featuredRow.innerHTML = featured.map(p => productCard(p)).join('');
            latestRow.innerHTML = latest.map(p => productCard(p)).join('');
        }
    } catch (err) {
        console.log('Could not load products');
    }
});

function productCard(p) {
    const stars = getStars(p.rating);
    const image = p.images && p.images.length > 0
        ? 'http://localhost:5000' + p.images[0]
        : 'Images/placeholder.jpg';

    return `
        <div class="col-4" onclick="window.location='product.html?id=${p._id}'" style="cursor:pointer;">
            <img src="${image}" alt="${p.name}" width="250px" style="border-radius:8px;">
            <h4>${p.name}</h4>
            <div class="rating">${stars}</div>
            <h5>EGP${p.price.toFixed(2)}</h5>
            <button class="btn" onclick="event.stopPropagation(); addToCart('${p._id}')">Add to Cart</button>
        </div>
    `;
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
    const product = await api.getProduct(productId);
    cart.addItem(product);

    const btn = event.target;
    btn.textContent = 'Added!';
    btn.style.background = '#28a745';
    setTimeout(() => {
        btn.textContent = 'Add to Cart';
        btn.style.background = '';
    }, 1500);
}