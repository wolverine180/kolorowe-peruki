const products = [
  {
    id: "wig-rose",
    name: "Peruka Różowa Neon",
    color: "różowa",
    length: "długa",
    style: "prosta",
    price: 149.99,
    tags: ["Neon", "Długa", "Prosta"],
    gradient: ["#ec4899", "#8b5cf6"],
  },
  {
    id: "wig-blue",
    name: "Peruka Niebieska Ocean",
    color: "niebieska",
    length: "średnia",
    style: "falowana",
    price: 139.99,
    tags: ["Ocean", "Falowana", "Średnia"],
    gradient: ["#22d3ee", "#3b82f6"],
  },
  {
    id: "wig-purple",
    name: "Peruka Fioletowa Galaxy",
    color: "fioletowa",
    length: "długa",
    style: "falowana",
    price: 169.99,
    tags: ["Galaxy", "Falowana", "Długa"],
    gradient: ["#8b5cf6", "#ec4899"],
  },
  {
    id: "wig-green",
    name: "Peruka Zielona Lime",
    color: "zielona",
    length: "krótka",
    style: "bob",
    price: 119.99,
    tags: ["Lime", "Bob", "Krótka"],
    gradient: ["#84cc16", "#22c55e"],
  },
  {
    id: "wig-ombre",
    name: "Peruka Ombre Pink → Blonde",
    color: "ombre",
    length: "długa",
    style: "prosta",
    price: 189.99,
    tags: ["Ombre", "Długa", "Hit"],
    gradient: ["#ec4899", "#fbbf24"],
  },
  {
    id: "wig-red",
    name: "Peruka Czerwona Cherry",
    color: "czerwona",
    length: "średnia",
    style: "prosta",
    price: 129.99,
    tags: ["Cherry", "Prosta", "Średnia"],
    gradient: ["#ef4444", "#ec4899"],
  },
];

const els = {
  grid: document.getElementById("productGrid"),
  year: document.getElementById("year"),
  search: document.getElementById("search"),
  filterColor: document.getElementById("filterColor"),
  sort: document.getElementById("sort"),
  cartCount: document.getElementById("cartCount"),
  openCartBtn: document.getElementById("openCartBtn"),
  closeCartBtn: document.getElementById("closeCartBtn"),
  drawer: document.getElementById("cartDrawer"),
  backdrop: document.getElementById("backdrop"),
  cartItems: document.getElementById("cartItems"),
  cartTotal: document.getElementById("cartTotal"),
  checkoutForm: document.getElementById("checkoutForm"),
  orderMsg: document.getElementById("orderMsg"),
};

function pln(value) {
  return value.toLocaleString("pl-PL", { style: "currency", currency: "PLN" });
}

// --- Koszyk (localStorage) ---
const CART_KEY = "wigshop_cart_v1";
function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}
let cart = loadCart(); // { [id]: qty }

function cartItemCount() {
  return Object.values(cart).reduce((a, b) => a + b, 0);
}
function cartTotal() {
  let total = 0;
  for (const [id, qty] of Object.entries(cart)) {
    const p = products.find(x => x.id === id);
    if (p) total += p.price * qty;
  }
  return total;
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart(cart);
  renderCartBadge();
  renderCart();
}
function removeFromCart(id) {
  if (!cart[id]) return;
  cart[id] -= 1;
  if (cart[id] <= 0) delete cart[id];
  saveCart(cart);
  renderCartBadge();
  renderCart();
}
function deleteFromCart(id) {
  delete cart[id];
  saveCart(cart);
  renderCartBadge();
  renderCart();
}
function clearCart() {
  cart = {};
  saveCart(cart);
  renderCartBadge();
  renderCart();
}

function openDrawer() {
  els.drawer.classList.add("open");
  els.drawer.setAttribute("aria-hidden", "false");
  els.backdrop.hidden = false;
}
function closeDrawer() {
  els.drawer.classList.remove("open");
  els.drawer.setAttribute("aria-hidden", "true");
  els.backdrop.hidden = true;
}

// --- Produkty: filtrowanie / sortowanie ---
function uniqueColors() {
  const set = new Set(products.map(p => p.color));
  return Array.from(set).sort((a, b) => a.localeCompare(b, "pl"));
}

function getVisibleProducts() {
  const q = (els.search.value || "").trim().toLowerCase();
  const color = els.filterColor.value;

  let list = products.filter(p => {
    const hay = `${p.name} ${p.color} ${p.length} ${p.style} ${p.tags.join(" ")}`.toLowerCase();
    const matchQ = !q || hay.includes(q);
    const matchColor = (color === "all") || (p.color === color);
    return matchQ && matchColor;
  });

  const sort = els.sort.value;
  if (sort === "priceAsc") list.sort((a, b) => a.price - b.price);
  if (sort === "priceDesc") list.sort((a, b) => b.price - a.price);
  if (sort === "nameAsc") list.sort((a, b) => a.name.localeCompare(b.name, "pl"));
  // featured: bez zmian

  return list;
}

function renderProducts() {
  const list = getVisibleProducts();
  els.grid.innerHTML = "";

  for (const p of list) {
    const card = document.createElement("article");
    card.className = "card";

    const thumb = document.createElement("div");
    thumb.className = "thumb";
    thumb.style.background = `
      radial-gradient(420px 220px at 20% 25%, rgba(255,255,255,.14), transparent 65%),
      linear-gradient(135deg, ${p.gradient[0]}, ${p.gradient[1]})
    `;

    const badges = document.createElement("div");
    badges.className = "badges";
    for (const t of p.tags) {
      const b = document.createElement("span");
      b.className = "badge";
      b.textContent = t;
      badges.appendChild(b);
    }
    thumb.appendChild(badges);

    const body = document.createElement("div");
    body.className = "card__body";

    body.innerHTML = `
      <h3 class="card__title">${p.name}</h3>
      <div class="card__meta">Kolor: <strong>${p.color}</strong> • Długość: <strong>${p.length}</strong> • Styl: <strong>${p.style}</strong></div>
      <div class="price">${pln(p.price)}</div>
      <div class="actions">
        <button class="btn" data-add="${p.id}">Dodaj do koszyka</button>
        <button class="ghost" title="Szybki podgląd" data-preview="${p.id}">👁️</button>
      </div>
    `;

    card.appendChild(thumb);
    card.appendChild(body);
    els.grid.appendChild(card);
  }

  // eventy w gridzie (delegacja)
  els.grid.querySelectorAll("[data-add]").forEach(btn => {
    btn.addEventListener("click", () => addToCart(btn.dataset.add));
  });
  els.grid.querySelectorAll("[data-preview]").forEach(btn => {
    btn.addEventListener("click", () => preview(btn.dataset.preview));
  });
}

function preview(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  alert(
    `${p.name}\n\n` +
    `Kolor: ${p.color}\nDługość: ${p.length}\nStyl: ${p.style}\n` +
    `Cena: ${pln(p.price)}\n\n` +
    `To demo — możesz rozbudować o prawdziwe zdjęcia i opis produktu.`
  );
}

// --- Render koszyka ---
function renderCartBadge() {
  els.cartCount.textContent = String(cartItemCount());
}

function renderCart() {
  els.cartItems.innerHTML = "";

  const entries = Object.entries(cart);
  if (entries.length === 0) {
    els.cartItems.innerHTML = `
      <div class="muted">Koszyk jest pusty. Dodaj perukę z listy produktów 🙂</div>
    `;
    els.cartTotal.textContent = pln(0);
    return;
  }

  for (const [id, qty] of entries) {
    const p = products.find(x => x.id === id);
    if (!p) continue;

    const item = document.createElement("div");
    item.className = "cart-item";
    item.innerHTML = `
      <div>
        <strong>${p.name}</strong>
        <div class="meta">${p.color} • ${p.length} • ${p.style}</div>
        <div class="meta">Cena: ${pln(p.price)} • Razem: <strong>${pln(p.price * qty)}</strong></div>
      </div>
      <div class="qty">
        <button data-dec="${id}" aria-label="Zmniejsz">−</button>
        <span>${qty}</span>
        <button data-inc="${id}" aria-label="Zwiększ">+</button>
        <button data-del="${id}" aria-label="Usuń" title="Usuń">🗑️</button>
      </div>
    `;
    els.cartItems.appendChild(item);
  }

  els.cartTotal.textContent = pln(cartTotal());

  els.cartItems.querySelectorAll("[data-inc]").forEach(b =>
    b.addEventListener("click", () => addToCart(b.dataset.inc))
  );
  els.cartItems.querySelectorAll("[data-dec]").forEach(b =>
    b.addEventListener("click", () => removeFromCart(b.dataset.dec))
  );
  els.cartItems.querySelectorAll("[data-del]").forEach(b =>
    b.addEventListener("click", () => deleteFromCart(b.dataset.del))
  );
}

// --- UI: drawer + checkout ---
els.openCartBtn.addEventListener("click", () => {
  renderCart();
  openDrawer();
});
els.closeCartBtn.addEventListener("click", closeDrawer);
els.backdrop.addEventListener("click", closeDrawer);

els.checkoutForm.addEventListener("submit", (e) => {
  e.preventDefault();

  if (cartItemCount() === 0) {
    els.orderMsg.textContent = "Dodaj coś do koszyka, zanim złożysz zamówienie 🙂";
    return;
  }

  const formData = new FormData(els.checkoutForm);
  const name = String(formData.get("name") || "").trim();

  // Demo: pokazujemy potwierdzenie i czyścimy koszyk
  const orderId = Math.random().toString(16).slice(2, 10).toUpperCase();
  els.orderMsg.textContent = `Dziękujemy${name ? ", " + name : ""}! Zamówienie demo: #${orderId}. (Bez płatności)`;

  clearCart();
});

function initFilters() {
  // Rok w stopce
  els.year.textContent = String(new Date().getFullYear());

  // Filtr kolorów
  const colors = uniqueColors();
  for (const c of colors) {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c[0].toUpperCase() + c.slice(1);
    els.filterColor.appendChild(opt);
  }

  // Odświeżanie listy
  const rerender = () => renderProducts();
  els.search.addEventListener("input", rerender);
  els.filterColor.addEventListener("change", rerender);
  els.sort.addEventListener("change", rerender);
}

// Start
initFilters();
renderCartBadge();
renderProducts();
renderCart();
