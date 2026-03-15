let allProducts = [];
let currentPage = 1;
const perPage = 8;

document.addEventListener('DOMContentLoaded', async () => {

    // Load categories into filter
    try {
        const categories = await api.getCategories();
        const filter = document.getElementById('category-filter');
        categories.forEach(cat => {
            filter.innerHTML += `<option value="${cat._id}">${cat.name}</option>`;
        });

        // Check if category param in URL
        const params = new URLSearchParams(window.location.search);
        if (params.get('category')) {
            filter.value = params.get('category');
        }
    } catch (err) {
        console.log('Could not load categories');
    }

    // Load products
    await loadProducts();

    // Search
    document.getElementById('search-input').addEventListener('input', async () => {
        currentPage = 1;
        await loadProducts();
    });

    // Category filter
    document.getElementById('category-filter').addEventListener('change', async () => {
        currentPage = 1;
        await loadProducts();
    });
});

async function loadProducts() {
    const search = document.getElementById('search-input').value;
    const category = document.getElementById('category-filter').value;

    const filters = {};
    if (search) filters.search = search;
    if (category) filters.category = category;

    try {
        allProducts = await api.getProducts(filters);
        renderProducts();
        renderPagination();
    } catch (err) {
        document.getElementById('products-grid').innerHTML =
            '<p class="placeholder-msg">Could not load products.</p>';
    }
}

function renderProducts() {
    const grid = document.getElementById('products-grid');

    if (allProducts.length === 0) {
        grid.innerHTML = '<p class="placeholder-msg">No products found.</p>';
        return;
    }

    const start = (currentPage - 1) * perPage;
    const end = start + perPage;
    const pageProducts = allProducts.slice(start, end);

    grid.innerHTML = pageProducts.map(p => {
        const image = p.images && p.images.length > 0
            ? 'http://localhost:5000' + p.images[0]
            : 'Images/placeholder.jpg';
        const stars = getStars(p.rating);

        return `
            <div class="col-4" onclick="window.location='product.html?id=${p._id}'" style="cursor:pointer;">
                <img src="${image}" alt="${p.name}" width="250px" style="border-radius:8px;">
                <h4>${p.name}</h4>
                <div class="rating">${stars}</div>
                <h5>EGP${p.price.toFixed(2)}</h5>
                <button class="btn" onclick="event.stopPropagation(); addToCart('${p._id}')">Add to Cart</button>
            </div>
        `;
    }).join('');
}

function renderPagination() {
    const total = Math.ceil(allProducts.length / perPage);
    const pagination = document.getElementById('pagination');

    if (total <= 1) {
        pagination.innerHTML = '';
        return;
    }

    let html = '';
    for (let i = 1; i <= total; i++) {
        html += `<span onclick="goToPage(${i})" 
                 style="${i === currentPage ? 'background:#e1436d;color:#fff;' : ''}">${i}</span>`;
    }
    pagination.innerHTML = html;
}

function goToPage(page) {
    currentPage = page;
    renderProducts();
    renderPagination();
    window.scrollTo(0, 0);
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