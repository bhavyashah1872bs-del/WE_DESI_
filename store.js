// store.js - Emulating backend database with Vercel API and local fallback for cart

export const Store = {
  productsCache: [],
  
  async init() {
    if (!localStorage.getItem('wedesi_cart')) {
      localStorage.setItem('wedesi_cart', JSON.stringify([]));
    }
    // Pre-fetch products
    await this.fetchProducts();
  },
  
  async fetchProducts() {
    try {
      const res = await fetch('/api/inventory');
      if (res.ok) {
        this.productsCache = await res.json();
      }
    } catch (e) {
      console.error('Failed to fetch from Vercel API', e);
    }
  },

  getProducts() {
    return this.productsCache;
  },
  
  getProduct(id) {
    return this.productsCache.find(p => p.id === id);
  },
  
  getCart() {
    return JSON.parse(localStorage.getItem('wedesi_cart')) || [];
  },
  
  addToCart(product, quantity = 1, size = null, color = null) {
    const cart = this.getCart();
    const existing = cart.find(item => item.id === product.id && item.size === size && item.color === color);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ ...product, quantity, size, color });
    }
    localStorage.setItem('wedesi_cart', JSON.stringify(cart));
  },
  
  removeFromCart(index) {
    const cart = this.getCart();
    cart.splice(index, 1);
    localStorage.setItem('wedesi_cart', JSON.stringify(cart));
  },
  
  clearCart() {
    localStorage.setItem('wedesi_cart', JSON.stringify([]));
  },

  async placeOrder(orderData) {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      return await res.json();
    } catch (e) {
      console.error(e);
      return { success: false };
    }
  },

  async authenticateAdmin(email, password) {
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      return await res.json();
    } catch (e) {
      return { error: 'Network Error' };
    }
  },

  async fetchOrdersAdmin() {
    try {
      const res = await fetch('/api/orders');
      if (!res.ok) return [];
      return await res.json();
    } catch (e) {
      return [];
    }
  }
};
