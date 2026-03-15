const API_URL = 'https://pinkdiamonds-production.up.railway.app/api';

const api = {
    // Products
    getProducts: async (filters = {}) => {
        const query = new URLSearchParams(filters).toString();
        const res = await fetch(`${API_URL}/products?${query}`);
        return res.json();
    },

    getProduct: async (id) => {
        const res = await fetch(`${API_URL}/products/${id}`);
        return res.json();
    },

    // Categories
    getCategories: async () => {
        const res = await fetch(`${API_URL}/categories`);
        return res.json();
    },

    // Orders
    placeOrder: async (orderData) => {
        const res = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
        return res.json();
    },

    getMyOrders: async (userId) => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/orders/myorders/${userId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return res.json();
    },

    // Auth
    register: async (userData) => {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        return res.json();
    },

    login: async (userData) => {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        return res.json();
    },

    // Admin
    adminGetOrders: async () => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/orders`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return res.json();
    },

    adminUpdateOrderStatus: async (id, status) => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/orders/${id}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });
        return res.json();
    },

    adminCreateProduct: async (formData) => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/products`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });
        return res.json();
    },

    adminDeleteProduct: async (id) => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/products/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return res.json();
    },

    adminUpdateProduct: async (id, formData) => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/products/${id}`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });
        return res.json();
    },

    adminCreateCategory: async (data) => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/categories`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(data)
        });
        return res.json();
    },

    adminDeleteCategory: async (id) => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/categories/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return res.json();
    }
};