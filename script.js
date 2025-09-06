// ======== USERS & LOGIN ========
let currentUser = null;
let users = JSON.parse(localStorage.getItem("ecoUsers")) || [];

const loginOverlay = document.getElementById("loginOverlay");
const loginBtn = document.getElementById("loginBtn");
const emailInput = document.getElementById("emailInput");
const usernameInput = document.getElementById("usernameInput");
const passwordInput = document.getElementById("passwordInput");
const logoutBtn = document.getElementById("logoutBtn");

function showLogin() {
  loginOverlay.style.display = "flex";
}
function hideLogin() {
  loginOverlay.style.display = "none";
}

loginBtn.onclick = () => {
  const email = emailInput.value.trim();
  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (!email || !username || !password) {
    alert("⚠️ Fill all fields!");
    return;
  }

  let user = users.find(u => u.email === email);

  if (user) {
    // ===== Login existing user =====
    if (user.password !== password) {
      alert("❌ Incorrect password!");
      return;
    }
    currentUser = user;
  } else {
    // ===== Signup new user =====
    currentUser = { email, username, password };
    users.push(currentUser);
    localStorage.setItem("ecoUsers", JSON.stringify(users));
  }

  hideLogin();
  logoutBtn.style.display = "inline-block";
  alert("🎉 Welcome, " + currentUser.username + "!");
  renderDashboard();
};

logoutBtn.onclick = () => {
  currentUser = null;
  logoutBtn.style.display = "none";
  alert("🚪 Logged out!");
  showLogin();
};

// ======== PRODUCTS ========
const categories = [
  "Clothing","Electronics","Home","Books","Toys",
  "Sports","Art","Furniture","Jewelry","Collectibles"
];

let products = JSON.parse(localStorage.getItem("ecoProducts")) || [
  {title:"👕 Vintage Denim Jacket",description:"Classic denim jacket.",category:"Clothing",price:1200,image:"https://source.unsplash.com/400x300/?clothing",owner:"demo@eco.com"},
  {title:"🎧 Wireless Headphones",description:"Noise cancelling.",category:"Electronics",price:3500,image:"https://source.unsplash.com/400x300/?headphones",owner:"demo@eco.com"},
  {title:"💡 Bamboo Lamp",description:"Eco-friendly lamp.",category:"Home",price:800,image:"https://source.unsplash.com/400x300/?lamp",owner:"demo@eco.com"}
];

const productGrid = document.getElementById("productGrid");
const categoryBar = document.getElementById("categoryBar");
const newCategory = document.getElementById("newCategory");

// Populate category select
categories.forEach(cat => {
  const opt = document.createElement("option");
  opt.textContent = cat;
  newCategory.appendChild(opt);
});

let visibleCount = 36;
let filterCategory = "", searchTerm = "";

function renderCategoryButtons() {
  categoryBar.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.textContent = "All";
  allBtn.className = (filterCategory === "" ? "active" : "");
  allBtn.onclick = () => { filterCategory = ""; renderProducts(); renderCategoryButtons(); };
  categoryBar.appendChild(allBtn);

  categories.forEach(cat => {
    const btn = document.createElement("button");
    btn.textContent = cat;
    btn.className = (filterCategory === cat ? "active" : "");
    btn.onclick = () => { filterCategory = cat; renderProducts(); renderCategoryButtons(); };
    categoryBar.appendChild(btn);
  });
}

function renderProducts() {
  productGrid.innerHTML = "";
  let filtered = products.filter(p =>
    (filterCategory === "" || p.category === filterCategory) &&
    (searchTerm === "" || p.title.toLowerCase().includes(searchTerm.toLowerCase()))
  ).slice(0, visibleCount);

  filtered.forEach(p => {
    const card = createProductCard(p);
    productGrid.appendChild(card);
  });
}

function createProductCard(product) {
  const card = document.createElement("div");
  card.className = "product-card";

  const img = document.createElement("img");
  img.src = product.image;
  img.alt = product.title;
  img.className = "product-image";

  const info = document.createElement("div");
  info.className = "product-info";

  const title = document.createElement("h3");
  title.className = "product-title";
  title.textContent = product.title;

  const desc = document.createElement("p");
  desc.className = "product-desc";
  desc.textContent = product.description;

  const meta = document.createElement("div");
  meta.className = "product-meta";

  const catBadge = document.createElement("span");
  catBadge.className = "category-badge";
  catBadge.textContent = product.category;

  const price = document.createElement("span");
  price.textContent = "₹" + product.price;

  meta.appendChild(catBadge);
  meta.appendChild(price);

  info.appendChild(title);
  info.appendChild(desc);
  info.appendChild(meta);

  card.appendChild(img);
  card.appendChild(info);

  return card;
}

// Search input
document.getElementById("searchInput").addEventListener("input", e => {
  searchTerm = e.target.value;
  renderProducts();
});

renderCategoryButtons();
renderProducts();

// ======== Dashboard / Product CRUD ========
const dashboardGrid = document.getElementById("dashboardGrid");
const addProductBtn = document.getElementById("addProductBtn");
const productOverlay = document.getElementById("productOverlay");
const submitProduct = document.getElementById("submitProduct");
const closeProductOverlay = document.getElementById("closeProductOverlay");

function renderDashboard() {
  if (!currentUser) { showLogin(); return; }

  dashboardGrid.innerHTML = "";

  // Show user info
  const userInfo = document.createElement("div");
  userInfo.className = "dashboard-section";
  const userProducts = products.filter(p => p.owner === currentUser.email);

  userInfo.innerHTML = `
    <h3>👤 ${currentUser.username}</h3>
    <p>📧 ${currentUser.email}</p>
    <p>📦 Total Products: ${userProducts.length}</p>
  `;
  dashboardGrid.appendChild(userInfo);

  // Show user products
  userProducts.forEach(p => {
    const div = document.createElement("div");
    div.className = "dashboard-section";
    div.innerHTML = `<strong>${p.title}</strong> <br> ₹${p.price} <br> Category: ${p.category}`;

    const del = document.createElement("button");
    del.className = "small-btn";
    del.textContent = "Delete ❌";
    del.onclick = () => {
      products = products.filter(prod => prod !== p);
      localStorage.setItem("ecoProducts", JSON.stringify(products));
      renderDashboard();
      renderProducts();
    };

    div.appendChild(del);
    dashboardGrid.appendChild(div);
  });
}

addProductBtn.onclick = () => {
  if (!currentUser) { showLogin(); return; }
  productOverlay.style.display = "flex";
};
closeProductOverlay.onclick = () => { productOverlay.style.display = "none"; };

submitProduct.onclick = () => {
  const t = document.getElementById("newTitle").value;
  const d = document.getElementById("newDesc").value;
  const p = parseFloat(document.getElementById("newPrice").value);
  const i = document.getElementById("newImage").value;
  const c = document.getElementById("newCategory").value;

  if (!t || !d || !p || !i) {
    alert("⚠️ Fill all fields!");
    return;
  }

  const prod = { title:t, description:d, price:p, image:i, category:c, owner:currentUser.email };
  products.push(prod);
  localStorage.setItem("ecoProducts", JSON.stringify(products));

  productOverlay.style.display = "none";
  renderDashboard();
  renderProducts();
};

// ======== Navigation ========
const navButtons = document.querySelectorAll(".nav-btn");
const sections = {
  home: document.getElementById("home"),
  cart: document.getElementById("cart"),
  wishlist: document.getElementById("wishlist"),
  orders: document.getElementById("orders"),
  dashboard: document.getElementById("dashboard")
};

navButtons.forEach(btn => {
  btn.onclick = () => {
    navButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const sec = btn.getAttribute("data-section");
    for (let s in sections) {
      sections[s].style.display = (s === sec) ? "block" : "none";
    }
    if (sec === "dashboard") renderDashboard();
  };
});

// ======== Show login initially ========
if (!currentUser) { showLogin(); }
