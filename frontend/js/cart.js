const cart = {
    getItems: () => {
        return JSON.parse(localStorage.getItem('cart')) || [];
    },

    addItem: (product, quantity = 1) => {
        const items = cart.getItems();
        const existing = items.find(i => i._id === product._id);

        if (existing) {
            existing.quantity += quantity;
        } else {
            items.push({ ...product, quantity });
        }

        localStorage.setItem('cart', JSON.stringify(items));
        cart.updateCount();
    },

    removeItem: (id) => {
        let items = cart.getItems();
        items = items.filter(i => i._id !== id);
        localStorage.setItem('cart', JSON.stringify(items));
        cart.updateCount();
    },

    updateQuantity: (id, quantity) => {
        const items = cart.getItems();
        const item = items.find(i => i._id === id);
        if (item) item.quantity = quantity;
        localStorage.setItem('cart', JSON.stringify(items));
        cart.updateCount();
    },

    clear: () => {
        localStorage.removeItem('cart');
        cart.updateCount();
    },

    getTotal: () => {
        const items = cart.getItems();
        return items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    },

    updateCount: () => {
        const count = cart.getItems().reduce((sum, i) => sum + i.quantity, 0);
        const badge = document.getElementById('cart-count');
        if (badge) badge.textContent = count;
    }
};

document.addEventListener('DOMContentLoaded', cart.updateCount);