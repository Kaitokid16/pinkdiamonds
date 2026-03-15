// Check admin access
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');

    if (!token || !user || !user.isAdmin) {
        window.location = '../account.html';
        return;
    }

    loadDashboard();
});

// Navigation
function showSection(section) {
    document.querySelectorAll('.section').forEach(s => s.style.display = 'none');
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

    document.getElementById(`section-${section}`).style.display = 'block';
    document.getElementById(`nav-${section}`).classList.add('active');

    if (section === 'dashboard') loadDashboard();
    if (section === 'products') loadProducts();
    if (section === 'orders') loadOrders();
    if (section === 'categories') loadCategories();
}

function adminLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location = '../account.html';
}

// ===== DASHBOARD =====
async function loadDashboard() {
    try {
        const [orders, products] = await Promise.all([
            api.adminGetOrders(),
            api.getProducts()
        ]);

        document.getElementById('total-orders').textContent = orders.length;
        document.getElementById('pending-orders').textContent =
            orders.filter(o => o.status === 'pending').length;
        document.getElementById('total-products').textContent = products.length;

        const revenue = orders
            .filter(o => o.status !== 'cancelled')
            .reduce((sum, o) => sum + o.totalPrice, 0);
        document.getElementById('total-revenue').textContent = `EGP${revenue.toFixed(2)}`;

        const recent = orders.slice(0, 5);
        document.getElementById('recent-orders-list').innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Phone</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody>
                    ${recent.map(o => `
                        <tr>
                            <td style="font-size:12px;">${o._id}</td>
                            <td>${o.customer.name}</td>
                            <td>${o.customer.phone}</td>
                            <td style="color:#e1436d;font-weight:700;">EGP${o.totalPrice.toFixed(2)}</td>
                            <td><span class="status-badge status-${o.status}">${o.status}</span></td>
                            <td>${new Date(o.createdAt).toLocaleDateString()}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (err) {
        console.log('Could not load dashboard');
    }
}

// ===== PRODUCTS =====
async function loadProducts() {
    try {
        const [products, categories] = await Promise.all([
            api.getProducts(),
            api.getCategories()
        ]);

        // Populate category dropdown
        const select = document.getElementById('p-category');
        select.innerHTML = '<option value="">Select category</option>';
        categories.forEach(cat => {
            select.innerHTML += `<option value="${cat._id}">${cat.name}</option>`;
        });

        if (products.length === 0) {
            document.getElementById('products-list').innerHTML =
                '<p style="text-align:center;padding:40px;color:#999;">No products yet. Add your first product!</p>';
            return;
        }

        document.getElementById('products-list').innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Image</th>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Category</th>
                        <th>Stock</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${products.map(p => `
                        <tr>
                            <td>
                                <img src="${p.images && p.images.length > 0
                                    ? 'http://localhost:5000' + p.images[0]
                                    : '../Images/placeholder.jpg'}"
                                    style="width:50px;height:50px;object-fit:cover;border-radius:6px;">
                            </td>
                            <td>${p.name}</td>
                            <td style="color:#e1436d;font-weight:700;">EGP${p.price.toFixed(2)}</td>
                            <td>${p.category ? p.category.name : '-'}</td>
                            <td>
                                <span class="status-badge ${p.inStock ? 'status-delivered' : 'status-cancelled'}">
                                    ${p.inStock ? 'In Stock' : 'Out of Stock'}
                                </span>
                            </td>
                            <td>
                                <button class="edit-btn" onclick="editProduct('${p._id}')">
                                    <i class="fa fa-edit"></i>
                                </button>
                                <button class="delete-btn" onclick="deleteProduct('${p._id}')">
                                    <i class="fa fa-trash"></i>
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (err) {
        console.log('Could not load products');
    }
}

function showAddProduct() {
    document.getElementById('product-form').style.display = 'block';
    document.getElementById('form-title').textContent = 'Add New Product';
    document.getElementById('product-id').value = '';
    document.getElementById('p-name').value = '';
    document.getElementById('p-price').value = '';
    document.getElementById('p-description').value = '';
    document.getElementById('p-instock').value = 'true';
    document.getElementById('p-category').value = '';
}

function hideProductForm() {
    document.getElementById('product-form').style.display = 'none';
}

async function saveProduct() {
    const id = document.getElementById('product-id').value;
    const name = document.getElementById('p-name').value.trim();
    const price = document.getElementById('p-price').value;
    const description = document.getElementById('p-description').value.trim();
    const category = document.getElementById('p-category').value;
    const inStock = document.getElementById('p-instock').value;
    const images = document.getElementById('p-images').files;

    if (!name || !price || !description) {
        alert('Please fill in name, price and description.');
        return;
    }

    const formData = new FormData();
    formData.append('name', name);
    formData.append('price', price);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('inStock', inStock);
    for (let img of images) formData.append('images', img);

    try {
        if (id) {
            await api.adminUpdateProduct(id, formData);
        } else {
            await api.adminCreateProduct(formData);
        }
        hideProductForm();
        loadProducts();
    } catch (err) {
        alert('Could not save product.');
    }
}

async function editProduct(id) {
    try {
        const p = await api.getProduct(id);
        document.getElementById('product-form').style.display = 'block';
        document.getElementById('form-title').textContent = 'Edit Product';
        document.getElementById('product-id').value = p._id;
        document.getElementById('p-name').value = p.name;
        document.getElementById('p-price').value = p.price;
        document.getElementById('p-description').value = p.description;
        document.getElementById('p-instock').value = p.inStock;
        if (p.category) document.getElementById('p-category').value = p.category._id;
    } catch (err) {
        alert('Could not load product.');
    }
}

async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
        await api.adminDeleteProduct(id);
        loadProducts();
    } catch (err) {
        alert('Could not delete product.');
    }
}

// ===== ORDERS =====
async function loadOrders() {
    try {
        const orders = await api.adminGetOrders();

        if (orders.length === 0) {
            document.getElementById('orders-list').innerHTML =
                '<p style="text-align:center;padding:40px;color:#999;">No orders yet.</p>';
            return;
        }

        document.getElementById('orders-list').innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Phone</th>
                        <th>Address</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Update</th>
                    </tr>
                </thead>
                <tbody>
                    ${orders.map(o => `
                        <tr>
                            <td style="font-size:11px;">${o._id}</td>
                            <td>${o.customer.name}</td>
                            <td>${o.customer.phone}</td>
                            <td style="max-width:150px;font-size:13px;">${o.customer.address}</td>
                            <td style="color:#e1436d;font-weight:700;">EGP${o.totalPrice.toFixed(2)}</td>
                            <td><span class="status-badge status-${o.status}">${o.status}</span></td>
                            <td>${new Date(o.createdAt).toLocaleDateString()}</td>
                            <td>
                                <select onchange="updateStatus('${o._id}', this.value)"
                                        style="border:1px solid #e1436d;padding:5px;border-radius:6px;
                                               font-family:Nunito;font-size:13px;outline:none;">
                                    <option value="pending"    ${o.status === 'pending'    ? 'selected' : ''}>Pending</option>
                                    <option value="confirmed"  ${o.status === 'confirmed'  ? 'selected' : ''}>Confirmed</option>
                                    <option value="shipped"    ${o.status === 'shipped'    ? 'selected' : ''}>Shipped</option>
                                    <option value="delivered"  ${o.status === 'delivered'  ? 'selected' : ''}>Delivered</option>
                                    <option value="cancelled"  ${o.status === 'cancelled'  ? 'selected' : ''}>Cancelled</option>
                                </select>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (err) {
        console.log('Could not load orders');
    }
}

async function updateStatus(id, status) {
    try {
        await api.adminUpdateOrderStatus(id, status);
        loadOrders();
    } catch (err) {
        alert('Could not update order status.');
    }
}

// ===== CATEGORIES =====
async function loadCategories() {
    try {
        const categories = await api.getCategories();

        if (categories.length === 0) {
            document.getElementById('categories-list').innerHTML =
                '<p style="text-align:center;padding:40px;color:#999;">No categories yet. Add your first category!</p>';
            return;
        }

        document.getElementById('categories-list').innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Slug</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${categories.map(cat => `
                        <tr>
                            <td>${cat.name}</td>
                            <td>${cat.slug}</td>
                            <td>
                                <button class="delete-btn" onclick="deleteCategory('${cat._id}')">
                                    <i class="fa fa-trash"></i>
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (err) {
        console.log('Could not load categories');
    }
}

function showAddCategory() {
    document.getElementById('category-form').style.display = 'block';
}

function hideCategoryForm() {
    document.getElementById('category-form').style.display = 'none';
}

async function saveCategory() {
    const name = document.getElementById('cat-name').value.trim();
    const slug = document.getElementById('cat-slug').value.trim();
    const image = document.getElementById('cat-image').value.trim();

    if (!name || !slug) {
        alert('Please fill in name and slug.');
        return;
    }

    try {
        await api.adminCreateCategory({ name, slug, image });
        hideCategoryForm();
        loadCategories();
    } catch (err) {
        alert('Could not save category.');
    }
}

async function deleteCategory(id) {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
        await api.adminDeleteCategory(id);
        loadCategories();
    } catch (err) {
        alert('Could not delete category.');
    }
}