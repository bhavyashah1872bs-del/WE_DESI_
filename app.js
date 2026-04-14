import { Store } from './store.js';

// Simple Router
const routes = {
  home: renderHome,
  shop: renderShop,
  product: renderProduct,
  admin: renderAdmin,
  checkout: renderCheckout
};

// State
let currentRoute = 'home';
let routeParams = {};
let isAdminAuthenticated = false; // session state

// UI Elements
const appRoot = document.getElementById('app-root');
const navbar = document.getElementById('navbar');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('drawer-overlay');
const openCartBtn = document.getElementById('open-cart');
const closeCartBtn = document.getElementById('close-cart');
const cartCount = document.getElementById('cart-count');

// Navigation
document.addEventListener('click', e => {
  const link = e.target.closest('[data-route]');
  if (link) {
    e.preventDefault();
    const route = link.dataset.route;
    const id = link.dataset.id;
    navigate(route, id ? { id } : {});
    window.scrollTo(0, 0);
  }
});

async function navigate(route, params = {}) {
  currentRoute = route;
  routeParams = params;
  
  if (routes[route]) {
    // Show Loader briefly
    const loader = document.getElementById('loader');
    loader.classList.add('active');
    
    // Ensure store is initialized before first render
    if(Store.productsCache.length === 0) {
      await Store.init();
    }

    appRoot.innerHTML = '';
    await routes[route]();
    loader.classList.remove('active');
  }
}

// Navbar Scroll Effect
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// Cart Logic
function updateCartUI() {
  const cart = Store.getCart();
  const cartItemsContainer = document.getElementById('cart-items');
  const cartSubtotal = document.getElementById('cart-subtotal');
  
  cartCount.innerText = cart.length;
  
  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p style="text-align:center; margin-top:2rem;">Your cart is empty.</p>';
    cartSubtotal.innerText = '$0.00';
    return;
  }
  
  let total = 0;
  cartItemsContainer.innerHTML = cart.map((item, idx) => {
    total += item.price * item.quantity;
    return `
      <div style="display:flex; gap:1rem; margin-bottom:1rem; border-bottom:1px solid var(--border-color); padding-bottom:1rem;">
        <img src="${item.images[0]}" style="width:80px; height:80px; object-fit:cover;">
        <div style="flex:1;">
          <h4 style="font-size:0.9rem; font-weight:500;">${item.name}</h4>
          <p style="font-size:0.8rem; color:var(--text-secondary)">${item.size ? 'Size: ' + item.size : ''}</p>
          <div style="display:flex; justify-content:space-between; margin-top:0.5rem; align-items:center;">
            <span style="font-weight:600;">$${item.price.toFixed(2)} x ${item.quantity}</span>
            <button class="icon-btn" onclick="window.removeFromCart(${idx})" style="font-size:1rem;"><i class="ph ph-trash"></i></button>
          </div>
        </div>
      </div>
    `;
  }).join('');
  
  cartSubtotal.innerText = '$' + total.toFixed(2);
}

window.removeFromCart = function(index) {
  Store.removeFromCart(index);
  updateCartUI();
};

openCartBtn.addEventListener('click', () => {
  cartDrawer.classList.add('active');
  cartOverlay.classList.add('active');
  updateCartUI();
});

closeCartBtn.addEventListener('click', () => {
  cartDrawer.classList.remove('active');
  cartOverlay.classList.remove('active');
});

cartOverlay.addEventListener('click', () => {
  cartDrawer.classList.remove('active');
  cartOverlay.classList.remove('active');
});

const checkoutBtn = document.querySelector('.drawer-footer .btn-primary');
checkoutBtn.addEventListener('click', () => {
  cartDrawer.classList.remove('active');
  cartOverlay.classList.remove('active');
  navigate('checkout');
});

// ==================================
// VIEWS
// ==================================

async function renderHome() {
  appRoot.innerHTML = `
    <div class="view">
      <section class="hero">
        <img src="assets/hero_banner_1776151974938.png" alt="Luxury Fashion" class="hero-img">
        <div class="hero-overlay"></div>
        <div class="hero-content">
          <h1>Elegance Redefined</h1>
          <p>Discover the Minimalist Collection</p>
          <button class="btn btn-primary glass" data-route="shop">Shop The Collection <i class="ph ph-arrow-right"></i></button>
        </div>
      </section>

      <section class="section container">
        <div class="section-header">
          <h2 class="section-title">Trending Now</h2>
          <p style="color:var(--text-secondary)">Curated pieces for the modern wardrobe</p>
        </div>
        <div class="grid-4" id="trending-grid">
          <!-- Populated dynamically -->
        </div>
      </section>

      <section class="section container">
        <div class="grid-2">
          <div>
            <img src="assets/product_suit_1776152029935.png" style="width:100%; aspect-ratio:3/4; object-fit:cover;">
          </div>
          <div style="padding: var(--space-xl);">
            <h2 class="section-title">The Foundation</h2>
            <p style="margin-bottom:var(--space-lg); font-size:1.1rem; color:var(--text-secondary);">Our philosophy merges meticulous craftsmanship with understated design. Every garment is an exploration of form and function.</p>
            <button class="btn btn-secondary" data-route="shop">Read Our Story</button>
          </div>
        </div>
      </section>
    </div>
  `;

  const products = Store.getProducts().slice(0, 4);
  document.getElementById('trending-grid').innerHTML = products.map(renderProductCard).join('');
}

async function renderShop() {
  const products = Store.getProducts();
  appRoot.innerHTML = `
    <div class="view container">
      <div class="section-header" style="margin-top: calc(var(--nav-height) + var(--space-lg));">
        <h1 class="section-title">All Collections</h1>
      </div>
      <div class="shop-layout">
        <aside class="sidebar">
          <h3 style="margin-bottom:var(--space-md); font-family:var(--font-body); font-weight:600; text-transform:uppercase;">Filters</h3>
          <div style="margin-bottom:var(--space-lg);">
            <h4 style="margin-bottom:var(--space-sm); font-size:0.9rem;">Category</h4>
            <div style="color:var(--text-secondary); line-height:2;"><input type="checkbox"> Men's</div>
            <div style="color:var(--text-secondary); line-height:2;"><input type="checkbox"> Women's</div>
            <div style="color:var(--text-secondary); line-height:2;"><input type="checkbox"> Accessories</div>
          </div>
        </aside>
        <div class="shop-grid">
          <div class="grid-3">
            ${products.map(renderProductCard).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

async function renderProduct() {
  const product = Store.getProduct(routeParams.id);
  if (!product) return navigate('home');

  const stockBadge = product.stock === 0 
    ? '<span style="color:red; font-size:0.8rem; font-weight:600; background:rgba(255,0,0,0.1); padding:0.2rem 0.6rem; border-radius:4px;">OUT OF STOCK</span>'
    : (product.stock < 5 ? '<span style="color:var(--accent-gold); font-size:0.8rem; font-weight:600;">ONLY ' + product.stock + ' LEFT</span>' : '<span style="color:green; font-size:0.8rem; font-weight:600;">IN STOCK</span>');

  const starRating = '<i class="ph-fill ph-star" style="color:var(--accent-gold);"></i>'.repeat(Math.round(product.rating));

  appRoot.innerHTML = `
    <div class="view container product-detail">
      <div class="grid-2" style="align-items:start;">
        <div class="pd-images">
          <div class="pd-thumbnails">
            ${product.images.map((img, i) => `<img src="${img}" class="pd-thumb ${i===0?'active':''}" onclick="document.getElementById('main-img').src='${img}'">`).join('')}
          </div>
          <div>
            <img src="${product.images[0]}" id="main-img" class="pd-main-img">
          </div>
        </div>
        
        <div class="pd-info">
          <div style="margin-bottom:var(--space-md);">${stockBadge}</div>
          <h1 class="pd-title">${product.name}</h1>
          <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:var(--space-md);">
            <div style="display:flex;">${starRating}</div>
            <span style="color:var(--text-secondary); font-size:0.9rem;">(${product.reviews} reviews)</span>
          </div>
          <div class="pd-price">$${product.price.toFixed(2)}</div>
          
          <p style="color:var(--text-secondary); margin-bottom:var(--space-lg); line-height:1.8;">${product.description}</p>
          
          ${product.sizes.length ? `
          <div class="pd-options">
            <span class="pd-label">Select Size</span>
            <div class="size-selector">
              ${product.sizes.map(s => `<button class="size-btn">${s}</button>`).join('')}
            </div>
          </div>
          ` : ''}

          <div style="display:flex; gap:1rem; margin-top:var(--space-xl); margin-bottom:var(--space-lg);">
            <button id="add-btn" class="btn btn-primary" style="flex:1;" ${product.stock===0?'disabled':''}>
              ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart <i class="ph ph-shopping-cart"></i>'}
            </button>
            <button class="btn btn-secondary icon-btn" style="padding: 1rem;"><i class="ph ph-heart"></i></button>
          </div>
        </div>
      </div>
    </div>
  `;

  let selectedSize = product.sizes.length ? product.sizes[0] : null;

  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      selectedSize = e.target.innerText;
    });
  });

  const addBtn = document.getElementById('add-btn');
  if (addBtn && product.stock > 0) {
    addBtn.addEventListener('click', () => {
      Store.addToCart(product, 1, selectedSize, product.colors[0]);
      updateCartUI();
      document.getElementById('open-cart').click();
    });
  }
}

async function renderCheckout() {
  appRoot.innerHTML = `
    <div class="view container" style="margin-top: calc(var(--nav-height) + var(--space-xl)); max-width:800px; padding-bottom:var(--space-xxl);">
      <h1 class="section-title" style="text-align:center;">Secure Checkout</h1>
      <div class="card" style="margin-top:var(--space-lg);">
        <h3 style="margin-bottom:var(--space-md);">Contact Information</h3>
        <input type="email" placeholder="Email Address" style="width:100%; padding:0.8rem; border:1px solid var(--border-color); margin-bottom:var(--space-lg);">
        
        <h3 style="margin-bottom:var(--space-md);">Shipping Address</h3>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem; margin-bottom:1rem;">
          <input type="text" placeholder="First Name" style="width:100%; padding:0.8rem; border:1px solid var(--border-color);">
          <input type="text" placeholder="Last Name" style="width:100%; padding:0.8rem; border:1px solid var(--border-color);">
        </div>
        <input type="text" placeholder="Address" style="width:100%; padding:0.8rem; border:1px solid var(--border-color); margin-bottom:1rem;">

        <button id="pay-btn" class="btn btn-primary btn-full">Submit Payment</button>
      </div>
    </div>
  `;

  document.getElementById('pay-btn').addEventListener('click', async () => {
     const orderData = {
        items: Store.getCart(),
        total: document.getElementById('cart-subtotal').innerText
     };
     
     document.getElementById('pay-btn').innerText = "Processing...";
     const res = await Store.placeOrder(orderData);
     
     if (res.success) {
       alert("Order Placed! ID: " + res.orderId);
       Store.clearCart();
       updateCartUI();
       navigate('home');
     } else {
       alert("Payment Failed. Retry.");
       document.getElementById('pay-btn').innerText = "Submit Payment";
     }
  });
}

function renderAdminLogin() {
  appRoot.innerHTML = `
    <div class="view container" style="display:flex; justify-content:center; align-items:center; min-height:80vh;">
       <div class="card" style="width:100%; max-width:400px; padding:2rem;">
          <h2 style="font-family:var(--font-heading); text-align:center; margin-bottom:1.5rem;">Admin Login</h2>
          <div id="login-error" style="color:red; font-size:0.8rem; margin-bottom:1rem;"></div>
          <input id="admin-email" type="email" placeholder="Email Address" style="width:100%; padding:0.8rem; margin-bottom:1rem; border:1px solid var(--border-color);">
          <input id="admin-pass" type="password" placeholder="Password" style="width:100%; padding:0.8rem; margin-bottom:1.5rem; border:1px solid var(--border-color);">
          <button id="login-btn" class="btn btn-primary btn-full">Login</button>
       </div>
    </div>
  `;

  document.getElementById('login-btn').addEventListener('click', async () => {
     const email = document.getElementById('admin-email').value;
     const pass = document.getElementById('admin-pass').value;
     const res = await Store.authenticateAdmin(email, pass);
     if (res.success) {
       isAdminAuthenticated = true;
       navigate('admin');
     } else {
       document.getElementById('login-error').innerText = res.error || "Authentication failed.";
     }
  });
}

async function renderAdmin() {
  if (!isAdminAuthenticated) return renderAdminLogin();

  const products = Store.getProducts();
  const orders = await Store.fetchOrdersAdmin();
  
  appRoot.innerHTML = `
    <div class="view admin-layout" style="margin-top: var(--nav-height);">
      <aside class="admin-sidebar admin-nav">
        <h2 style="font-family:var(--font-heading); margin-bottom:var(--space-xl);">WD Admin</h2>
        <a href="#" class="nav-link active" onclick="document.getElementById('admin-orders').style.display='none'; document.getElementById('admin-products').style.display='block'; return false;"><i class="ph ph-box-arrow-down"></i> Inventory</a>
        <a href="#" class="nav-link" onclick="document.getElementById('admin-products').style.display='none'; document.getElementById('admin-orders').style.display='block'; return false;"><i class="ph ph-receipt"></i> Orders</a>
        <a href="#" class="nav-link" data-route="home"><i class="ph ph-storefront"></i> Exit Admin</a>
      </aside>
      
      <main class="admin-main">
        <h1 class="section-title" style="font-size:2rem; margin-bottom:var(--space-xl);">Dashboard Overview</h1>

        <div id="admin-products" class="card">
          <div style="display:flex; justify-content:space-between; margin-bottom:var(--space-md); align-items:center;">
             <h3 style="font-family:var(--font-heading);">Inventory Management</h3>
             <button class="btn btn-primary" onclick="alert('Manage Products capability online')">Add Product</button>
          </div>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              ${products.map(p => `
                <tr>
                  <td>
                    <div style="display:flex; align-items:center; gap:0.5rem;">
                       <img src="${p.images[0]}" style="width:40px; height:40px; object-fit:cover; border-radius:4px;">
                       <span>${p.name}</span>
                    </div>
                  </td>
                  <td>${p.category}</td>
                  <td>$${p.price.toFixed(2)}</td>
                  <td>${p.stock === 0 ? '<span style="color:red; font-weight:600;">0</style>' : p.stock}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div id="admin-orders" class="card" style="display:none;">
          <h3 style="font-family:var(--font-heading); margin-bottom:var(--space-md);">Recent Orders</h3>
          ${orders.length === 0 ? '<p>No orders yet.</p>' : `
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${orders.map(o => `
                <tr>
                  <td><strong>${o.id}</strong></td>
                  <td>${o.date}</td>
                  <td><span style="background:rgba(200,160,100,0.2); color:var(--accent-gold); padding:0.2rem 0.5rem; border-radius:4px;">${o.status}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          `}
        </div>
      </main>
    </div>
  `;
}

// Helpers
function renderProductCard(product) {
  const isOutOfStock = product.stock === 0;
  return `
    <div class="product-card" data-route="product" data-id="${product.id}">
      <div class="product-img-wrapper">
        <img src="${product.images[0]}" alt="${product.name}" class="product-img">
        ${isOutOfStock ? '<div style="position:absolute; top:1rem; right:1rem; background:white; color:red; padding: 0.2rem 0.5rem; font-size:0.7rem; font-weight:600;">Out of Stock</div>' : ''}
        <div class="add-to-cart-overlay">
           <button class="btn btn-primary glass btn-full" ${isOutOfStock?'disabled':''} onclick="event.stopPropagation(); window.quickAdd('${product.id}')">
             ${isOutOfStock ? 'Sold Out' : 'Quick Add +'}
           </button>
        </div>
      </div>
      <div class="product-info">
        <div>
          <h3 class="product-title">${product.name}</h3>
          <span style="font-size:0.8rem; color:var(--text-secondary);">${product.category}</span>
        </div>
        <div class="product-price">$${product.price.toFixed(2)}</div>
      </div>
    </div>
  `;
}

window.quickAdd = function(id) {
  const p = Store.getProduct(id);
  if(p && p.stock > 0) {
     Store.addToCart(p, 1, p.sizes[0], p.colors[0]);
     openCartBtn.click();
  }
};

// Initialize App
updateCartUI();
navigate('home');
