const STORAGE_KEYS = {
  products: "hot_store_products_v1",
  orders: "hot_store_orders_v1"
};

const HOT_WHATSAPP_NUMBER = "2349014551954";

const DEFAULT_PRODUCTS = [
  {
    id: "p1",
    name: "Smart Fitness Watch Series 5",
    category: "Electronics & Gadgets",
    price: 38000,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    description: "Imported smartwatch with heart-rate & sleep tracking, water-resistant casing, and multi-day battery."
  },
  {
    id: "p2",
    name: "Portable Burr Coffee Grinder",
    category: "Home & Kitchen",
    price: 22500,
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
    description: "Compact stainless-steel burr grinder with adjustable coarseness for fresh home or office brewing."
  },
  {
    id: "p3",
    name: "Minimalist Leather Crossbody Bag",
    category: "Fashion & Accessories",
    price: 29000,
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
    description: "Structured everyday imported bag with zippered compartments and adjustable shoulder strap."
  },
  {
    id: "p4",
    name: "Wireless Studio Earbuds",
    category: "Electronics & Gadgets",
    price: 31000,
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
    description: "Clear call microphones, low-latency wireless pairing, and pocket charging case."
  }
];

function loadProducts() {
  const saved = localStorage.getItem(STORAGE_KEYS.products);
  if (!saved) {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(DEFAULT_PRODUCTS));
    return [...DEFAULT_PRODUCTS];
  }
  return JSON.parse(saved);
}

function saveProducts(list) {
  localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(list));
}

function loadOrders() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.orders) || "[]");
}

function saveOrders(list) {
  localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(list));
}

function formatNaira(amount) {
  return "₦" + Number(amount).toLocaleString("en-NG");
}

let products = loadProducts();
let orders = loadOrders();
let cart = [];
let activeCategory = "All";
let searchQuery = "";

// Elements
const productGrid = document.getElementById("productGrid");
const categoryTabs = document.getElementById("categoryTabs");
const searchInput = document.getElementById("searchInput");

// Mobile nav
const hamburgerBtn = document.getElementById("hamburgerBtn");
const navLinks = document.getElementById("navLinks");
hamburgerBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => navLinks.classList.remove("open")));

// Scroll reveal
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Render catalogue
function renderCatalogue() {
  const filtered = products.filter((p) => {
    const catMatch = activeCategory === "All" || p.category === activeCategory;
    const textMatch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return catMatch && textMatch;
  });

  if (filtered.length === 0) {
    productGrid.innerHTML = `<p class="muted">No products match your filter.</p>`;
    return;
  }

  productGrid.innerHTML = filtered
    .map(
      (p) => `
      <article class="product-card visible">
        <div class="product-img-wrap">
          <img src="${p.image}" alt="${p.name}" loading="lazy" />
        </div>
        <div class="product-body">
          <span class="product-cat">${p.category}</span>
          <h3 class="product-title">${p.name}</h3>
          <p class="product-desc">${p.description}</p>
          <div class="product-price">${formatNaira(p.price)}</div>
          <div class="product-actions">
            <button class="btn-sm btn-soft" onclick="openProductDetail('${p.id}')">Details</button>
            <button class="btn-sm btn-add" onclick="addToCart('${p.id}')">Add to Cart</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

categoryTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".tab-btn");
  if (!btn) return;
  categoryTabs.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  activeCategory = btn.dataset.category;
  renderCatalogue();
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.trim();
  renderCatalogue();
});

// Product detail modal
const detailModal = document.getElementById("detailModal");
const detailBackdrop = document.getElementById("detailModalBackdrop");
const detailModalBody = document.getElementById("detailModalBody");
const closeDetailBtn = document.getElementById("closeDetailBtn");

function openProductDetail(id) {
  const p = products.find((item) => item.id === id);
  if (!p) return;

  detailModalBody.innerHTML = `
    <div class="detail-layout">
      <img src="${p.image}" alt="${p.name}" />
      <div>
        <span class="product-cat">${p.category}</span>
        <h3 id="detailTitle" style="font-size:1.35rem; margin:6px 0 10px;">${p.name}</h3>
        <p style="color:var(--muted); margin-bottom:14px;">${p.description}</p>
        <p style="font-size:1.25rem; font-weight:800; margin-bottom:16px;">${formatNaira(p.price)}</p>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="btn btn-primary" onclick="addToCart('${p.id}'); closeDetailModal();">Add to Cart</button>
          <button class="btn btn-outline" onclick="startEditProduct('${p.id}'); closeDetailModal();">Edit Item</button>
        </div>
      </div>
    </div>
  `;
  detailModal.classList.add("open");
  detailBackdrop.classList.add("open");
}

function closeDetailModal() {
  detailModal.classList.remove("open");
  detailBackdrop.classList.remove("open");
}

closeDetailBtn.addEventListener("click", closeDetailModal);
detailBackdrop.addEventListener("click", closeDetailModal);

// Cart & checkout
const cartDrawer = document.getElementById("cartDrawer");
const cartBackdrop = document.getElementById("cartBackdrop");
const openBagBtn = document.getElementById("openBagBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartItemsList = document.getElementById("cartItemsList");
const bagCount = document.getElementById("bagCount");
const shippingMethod = document.getElementById("shippingMethod");
const subtotalText = document.getElementById("subtotalText");
const shippingText = document.getElementById("shippingText");
const totalText = document.getElementById("totalText");
const checkoutSection = document.getElementById("checkoutSection");
const orderConfirmation = document.getElementById("orderConfirmation");

function openCartDrawer() {
  orderConfirmation.style.display = "none";
  checkoutSection.style.display = "block";
  cartDrawer.classList.add("open");
  cartBackdrop.classList.add("open");
}

function closeCartDrawer() {
  cartDrawer.classList.remove("open");
  cartBackdrop.classList.remove("open");
}

openBagBtn.addEventListener("click", openCartDrawer);
closeCartBtn.addEventListener("click", closeCartDrawer);
cartBackdrop.addEventListener("click", closeCartDrawer);

function addToCart(id) {
  const prod = products.find((p) => p.id === id);
  if (!prod) return;
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: prod.id, name: prod.name, price: prod.price, qty: 1 });
  }
  renderCart();
  openCartDrawer();
}

function changeQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== id);
  }
  renderCart();
}

function getShippingFee() {
  const [, fee] = shippingMethod.value.split("|");
  return Number(fee) || 0;
}

function renderCart() {
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  bagCount.textContent = totalQty;

  if (cart.length === 0) {
    cartItemsList.innerHTML = `<li class="muted">Your cart is empty.</li>`;
  } else {
    cartItemsList.innerHTML = cart
      .map(
        (item) => `
        <li class="cart-row">
          <div>
            <strong>${item.name}</strong><br />
            <span class="muted">${formatNaira(item.price)} each</span>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="changeQty('${item.id}', -1)">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
          </div>
        </li>
      `
      )
      .join("");
  }

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = cart.length === 0 ? 0 : getShippingFee();
  subtotalText.textContent = formatNaira(subtotal);
  shippingText.textContent = formatNaira(shipping);
  totalText.textContent = formatNaira(subtotal + shipping);
}

shippingMethod.addEventListener("change", renderCart);

// Checkout & Order Confirmation
document.getElementById("completeOrderBtn").addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Add at least one item to your cart before checking out.");
    return;
  }

  const name = document.getElementById("custFullName").value.trim();
  const phone = document.getElementById("custPhone").value.trim();
  const address = document.getElementById("custAddress").value.trim();
  const [shipLabel, shipFeeStr] = shippingMethod.value.split("|");
  const gateway = document.getElementById("paymentGateway").value;

  if (!name || !phone || !address) {
    alert("Please fill in your name, contact, and delivery address.");
    return;
  }

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shippingFee = Number(shipFeeStr) || 0;
  const total = subtotal + shippingFee;
  const orderId = "HOT-" + Math.floor(100000 + Math.random() * 900000);

  const newOrder = {
    id: orderId,
    customer: name,
    phone,
    address,
    shipping: shipLabel,
    gateway,
    items: cart.map((i) => `${i.name} (x${i.qty})`),
    total,
    status: "Confirmed",
    date: new Date().toLocaleString()
  };

  orders.unshift(newOrder);
  saveOrders(orders);
  renderOrders();

  cart = [];
  renderCart();
  checkoutSection.style.display = "none";
  orderConfirmation.style.display = "block";
  orderConfirmation.innerHTML = `
    <h4>Order Confirmed (${orderId})</h4>
    <p style="margin-bottom:8px;">Thank you, <strong>${name}</strong>. Your order via <strong>${gateway}</strong> (${shipLabel}) has been recorded.</p>
    <p style="font-weight:700;">Total Paid/Reserved: ${formatNaira(total)}</p>
  `;
});

// Send Order via WhatsApp + Record in Admin Orders
document.getElementById("whatsappCheckoutBtn").addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Add at least one item to your cart before sending via WhatsApp.");
    return;
  }

  const name = document.getElementById("custFullName").value.trim() || "Not provided";
  const phone = document.getElementById("custPhone").value.trim() || "Not provided";
  const address = document.getElementById("custAddress").value.trim() || "Not provided";
  const [shipLabel, shipFeeStr] = shippingMethod.value.split("|");
  const gateway = document.getElementById("paymentGateway").value;

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shippingFee = Number(shipFeeStr) || 0;
  const total = subtotal + shippingFee;
  const orderId = "HOT-WA-" + Math.floor(100000 + Math.random() * 900000);

  const waOrder = {
    id: orderId,
    customer: name,
    phone,
    address,
    shipping: shipLabel,
    gateway: "WhatsApp (" + gateway + ")",
    items: cart.map((i) => `${i.name} (x${i.qty})`),
    total,
    status: "Sent via WhatsApp",
    date: new Date().toLocaleString()
  };

  orders.unshift(waOrder);
  saveOrders(orders);
  renderOrders();

  const itemsText = cart
    .map((item, idx) => `${idx + 1}. ${item.name} (x${item.qty}) — ${formatNaira(item.price * item.qty)}`)
    .join("\n");

  const message =
    `Hello *H.O.T Store*! Order *${orderId}*:\n\n` +
    `*Items:*\n${itemsText}\n\n` +
    `Subtotal: ${formatNaira(subtotal)}\n` +
    `Shipping (${shipLabel}): ${formatNaira(shippingFee)}\n` +
    `*Total: ${formatNaira(total)}*\n\n` +
    `*Customer:* ${name}\n` +
    `*Contact:* ${phone}\n` +
    `*Address:* ${address}\n` +
    `*Preferred Payment:* ${gateway}`;

  const url = `https://wa.me/${HOT_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");

  cart = [];
  renderCart();
  checkoutSection.style.display = "none";
  orderConfirmation.style.display = "block";
  orderConfirmation.innerHTML = `
    <h4>WhatsApp Order Prepared (${orderId})</h4>
    <p style="margin-bottom:8px;">Your order details opened in WhatsApp and were logged under <strong>Recent Customer Orders</strong>.</p>
    <p style="font-weight:700;">Order Total: ${formatNaira(total)}</p>
  `;
});

// Admin Panel: Add / Edit Products & View Orders
const productForm = document.getElementById("productForm");
const formTitle = document.getElementById("formTitle");
const editProductId = document.getElementById("editProductId");
const prodName = document.getElementById("prodName");
const prodCategory = document.getElementById("prodCategory");
const prodPrice = document.getElementById("prodPrice");
const prodImage = document.getElementById("prodImage");
const prodDesc = document.getElementById("prodDesc");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const ordersList = document.getElementById("ordersList");

function startEditProduct(id) {
  const p = products.find((item) => item.id === id);
  if (!p) return;
  formTitle.textContent = "Edit Product";
  editProductId.value = p.id;
  prodName.value = p.name;
  prodCategory.value = p.category;
  prodPrice.value = p.price;
  prodImage.value = p.image;
  prodDesc.value = p.description;
  cancelEditBtn.style.display = "inline-flex";
  document.getElementById("admin").scrollIntoView({ behavior: "smooth" });
}

cancelEditBtn.addEventListener("click", () => {
  productForm.reset();
  editProductId.value = "";
  formTitle.textContent = "Add New Product";
  cancelEditBtn.style.display = "none";
});

productForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const idVal = editProductId.value;
  const payload = {
    id: idVal || "p_" + Date.now(),
    name: prodName.value.trim(),
    category: prodCategory.value,
    price: Number(prodPrice.value),
    image: prodImage.value.trim(),
    description: prodDesc.value.trim()
  };

  if (idVal) {
    products = products.map((item) => (item.id === idVal ? payload : item));
  } else {
    products.unshift(payload);
  }

  saveProducts(products);
  renderCatalogue();
  cancelEditBtn.click();
});

function renderOrders() {
  if (orders.length === 0) {
    ordersList.innerHTML = `<p class="muted">No orders placed yet. Complete a checkout to see an order here.</p>`;
    return;
  }

  ordersList.innerHTML = orders
    .map(
      (o) => `
      <div class="order-card">
        <div class="order-top">
          <span>${o.id} &mdash; ${o.customer}</span>
          <span class="status-pill">${o.status}</span>
        </div>
        <div class="muted" style="margin-bottom:6px;">${o.items.join(", ")}</div>
        <div><strong>Total:</strong> ${formatNaira(o.total)} &bull; <strong>Via:</strong> ${o.gateway} &bull; <strong>Shipping:</strong> ${o.shipping}</div>
        <div class="muted" style="margin-top:4px;">${o.address} (${o.phone})</div>
      </div>
    `
    )
    .join("");
}

document.getElementById("yearSpan").textContent = new Date().getFullYear();

renderCatalogue();
renderCart();
renderOrders();